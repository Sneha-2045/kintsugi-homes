import { Router } from "express";
import { z } from "zod";
import {
  authenticate,
  requireRole,
  resolveAuthUser,
  type AuthenticatedRequest,
} from "./auth-router.ts";
import { Blog, BlogAutomationRun, BlogAutomationSettings } from "./models.ts";
import {
  BlogDailyLimitReachedError,
  BlogGenerationInProgressError,
  publishExistingBlog,
  blogAutomationCategories,
  checkBlogLlmConnection,
  getBlogSchedulerStatus,
  generateManualBlogs,
  localDateTimeToInstant,
} from "./blog-automation.service.ts";
import { isBlogLlmConfigured } from "./blog-llm.service.ts";
import { isGitHubConfigured } from "./blog-github.service.ts";
import { checkBlogImageReadiness } from "./blog-images.service.ts";
import { checkVercelDeploymentStatus } from "./blog-deployment.service.ts";

const router = Router();
const admin = [authenticate, requireRole("admin")];
const editSchema = z
  .object({
    title: z.string().trim().min(5).max(180).optional(),
    slug: z
      .string()
      .trim()
      .min(3)
      .max(180)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      .optional(),
    content: z.string().trim().min(800).max(40000).optional(),
    excerpt: z.string().trim().min(20).max(320).optional(),
    category: z.enum(blogAutomationCategories).optional(),
    metaTitle: z.string().trim().min(5).max(70).optional(),
    metaDescription: z.string().trim().min(20).max(170).optional(),
    featuredImage: z.string().url().max(2000).optional(),
    featuredImageDescription: z.string().trim().max(500).optional(),
    imageAlt: z.string().trim().min(5).max(300).optional(),
    keywords: z.array(z.string().trim().min(1).max(80)).max(12).optional(),
  })
  .strict();

function publicBlog(blog: Record<string, unknown>, includeAdminFields = false) {
  return {
    ...(includeAdminFields ? { id: String(blog["_id"]) } : {}),
    title: blog["title"],
    slug: blog["slug"],
    content: blog["content"],
    excerpt: blog["excerpt"],
    category: blog["category"],
    tags: blog["tags"] ?? [],
    metaTitle: blog["metaTitle"],
    metaDescription: blog["metaDescription"],
    keywords: blog["keywords"] ?? [],
    featuredImage: blog["featuredImage"],
    featuredImageDescription: blog["featuredImageDescription"],
    imageAlt: blog["imageAlt"],
    imageStatus: blog["imageStatus"] ?? "legacy",
    featuredImageProvider: blog["featuredImageProvider"],
    featuredImageAttribution: blog["featuredImageAttribution"] ?? null,
    featuredImagePublicId: blog["featuredImagePublicId"],
    featuredImageAssetId: blog["featuredImageAssetId"],
    featuredImageWidth: blog["featuredImageWidth"],
    featuredImageHeight: blog["featuredImageHeight"],
    featuredImageBytes: blog["featuredImageBytes"],
    featuredImageFormat: blog["featuredImageFormat"],
    faqs: blog["faqs"] ?? [],
    schema: blog["schema"] ?? {},
    sources: blog["sources"] ?? [],
    status: blog["status"],
    publishedAt: blog["publishedAt"],
    updatedAt: blog["updatedAt"],
    ...(includeAdminFields
      ? {
          generationMethod: blog["generationMethod"],
          generationAttempts: blog["generationAttempts"],
          generationError: blog["generationError"],
          generationLog: blog["generationLog"] ?? [],
          githubCommitStatus: blog["githubCommitStatus"] ?? "not-started",
          githubCommitSha: blog["githubCommitSha"],
          githubCommitUrl: blog["githubCommitUrl"],
          githubCommitPath: blog["githubCommitPath"],
          githubCommitError: blog["githubCommitError"],
          githubCommitAttempts: blog["githubCommitAttempts"] ?? 0,
          githubCommitLastAttemptAt: blog["githubCommitLastAttemptAt"],
          githubNextAttemptAt: blog["githubNextAttemptAt"],
          githubCommittedAt: blog["githubCommittedAt"],
        }
      : {}),
  };
}

router.get("/", async (request, response, next) => {
  try {
    const adminView = request.query["admin"] === "1";
    if (adminView) {
      const user = await resolveAuthUser(request);
      if (!user) return response.status(401).json({ error: "Sign in to continue." });
      if (!user.roles.includes("admin"))
        return response.status(403).json({ error: "Admin access required." });
    }
    const status = adminView ? undefined : "published";
    const [blogs, total] = await Promise.all([
      Blog.find(status ? { status } : {})
        .sort({ publishedAt: -1, createdAt: -1 })
        .limit(Math.min(Math.max(Number(request.query["limit"]) || 50, 1), 100))
        .lean(),
      Blog.countDocuments(status ? { status } : {}),
    ]);
    return response.json({
      blogs: blogs.map((blog) => publicBlog(blog as Record<string, unknown>, adminView)),
      total,
    });
  } catch (error) {
    return next(error);
  }
});

router.get("/admin/stats", ...admin, async (_request, response, next) => {
  try {
    const timezone = process.env["BLOG_TIMEZONE"]?.trim() || "Asia/Kolkata";
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date());
    const date = `${parts.find((part) => part.type === "year")?.value}-${parts.find((part) => part.type === "month")?.value}-${parts.find((part) => part.type === "day")?.value}`;
    const year = Number(parts.find((part) => part.type === "year")?.value);
    const month = Number(parts.find((part) => part.type === "month")?.value);
    const monthStartDate = new Date(Date.UTC(year, month - 1, 1));
    const monthEndDate = new Date(Date.UTC(year, month, 1));
    const monthStartKey = `${monthStartDate.getUTCFullYear()}-${String(monthStartDate.getUTCMonth() + 1).padStart(2, "0")}-01`;
    const monthEndKey = `${monthEndDate.getUTCFullYear()}-${String(monthEndDate.getUTCMonth() + 1).padStart(2, "0")}-01`;
    const times = (process.env["BLOG_SCHEDULE_TIMES"] ?? "09:00,14:00,19:00")
      .split(",")
      .map((time) => time.trim());
    const scheduleKeys = times.map((time) => `${date}:${time}`);
    const monthStart = localDateTimeToInstant(monthStartKey, "00:00", timezone);
    const monthEnd = localDateTimeToInstant(monthEndKey, "00:00", timezone);
    const [counts, today, recent, settings, lastExecution, monthlyPublished, todayRuns] =
      await Promise.all([
        Blog.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
        Blog.countDocuments({
          status: "published",
          $expr: {
            $eq: [{ $dateToString: { format: "%Y-%m-%d", date: "$publishedAt", timezone } }, date],
          },
        }),
        Blog.find().sort({ updatedAt: -1 }).limit(12).lean(),
        BlogAutomationSettings.findById("global").lean(),
        BlogAutomationRun.findOne().sort({ scheduledAt: -1, updatedAt: -1 }).lean(),
        Blog.countDocuments({
          status: "published",
          publishedAt: { $gte: monthStart, $lt: monthEnd },
        }),
        BlogAutomationRun.find({ scheduledKey: { $in: scheduleKeys } }).lean(),
      ]);
    const totals = Object.fromEntries(counts.map((item) => [item._id, item.count]));
    const runsByKey = new Map(todayRuns.map((run) => [run.scheduledKey, run]));
    return response.json({
      total: Object.values(totals).reduce<number>((sum, count) => sum + Number(count), 0),
      published: totals["published"] ?? 0,
      failed: totals["failed"] ?? 0,
      generating: totals["generating"] ?? 0,
      today,
      monthlyPublished,
      dailyTarget: Number(process.env["BLOG_DAILY_LIMIT"] ?? 3),
      enabled: settings?.enabled ?? process.env["BLOG_AUTOMATION_ENABLED"] === "true",
      timezone,
      scheduleTimes: times,
      todaySlots: times.map((time) => {
        const scheduledKey = `${date}:${time}`;
        const run = runsByKey.get(scheduledKey);
        return {
          time,
          scheduledKey,
          status: run?.status ?? "pending",
          attempts: run?.attempts ?? 0,
          nextRetryAt: run?.nextRetryAt ?? null,
          error: run?.error ?? null,
          blogSlug: run?.blogSlug ?? null,
          githubCommitStatus: run?.githubCommitStatus ?? null,
        };
      }),
      llm: {
        provider: "gemini",
        model: process.env["GEMINI_MODEL"]?.trim() || "not configured",
        configured: isBlogLlmConfigured(),
      },
      scheduler: {
        ...getBlogSchedulerStatus(),
        lastExecution: lastExecution
          ? {
              scheduledKey: lastExecution.scheduledKey,
              status: lastExecution.status,
              startedAt: lastExecution.startedAt,
              finishedAt: lastExecution.finishedAt,
              attempts: lastExecution.attempts,
              error: lastExecution.error,
              blogSlug: lastExecution.blogSlug,
              githubCommitStatus: lastExecution.githubCommitStatus,
              githubCommitSha: lastExecution.githubCommitSha,
              githubCommitUrl: lastExecution.githubCommitUrl,
            }
          : null,
      },
      githubConfigured: isGitHubConfigured(),
      image: {
        configured: Boolean(
          ((process.env["BLOG_IMAGE_PROVIDER"] ?? "pixabay") === "replicate"
            ? process.env["REPLICATE_API_TOKEN"]?.trim() && process.env["BLOG_IMAGE_MODEL"]?.trim()
            : process.env["BLOG_IMAGE_PROVIDER"] === "pixabay"
              ? process.env["PIXABAY_API_KEY"]?.trim()
              : false) &&
          (!process.env["BLOG_IMAGE_FALLBACK_PROVIDER"] ||
            (["pixabay", "pexels"].includes(process.env["BLOG_IMAGE_FALLBACK_PROVIDER"]) &&
              process.env["PIXABAY_API_KEY"]?.trim())) &&
          process.env["CLOUDINARY_CLOUD_NAME"]?.trim() &&
          process.env["CLOUDINARY_API_KEY"]?.trim() &&
          process.env["CLOUDINARY_API_SECRET"]?.trim(),
        ),
        provider: process.env["BLOG_IMAGE_PROVIDER"]?.trim() || "pixabay",
        model: process.env["BLOG_IMAGE_MODEL"]?.trim() || "black-forest-labs/flux-schnell",
        fallbackProvider:
          process.env["BLOG_IMAGE_PROVIDER"] === "pixabay"
            ? null
            : process.env["BLOG_IMAGE_FALLBACK_PROVIDER"]?.trim() === "pexels"
              ? "pixabay"
              : process.env["BLOG_IMAGE_FALLBACK_PROVIDER"]?.trim() || null,
      },
      vercel: {
        configured: Boolean(
          process.env["VERCEL_API_TOKEN"]?.trim() && process.env["VERCEL_PROJECT_ID"]?.trim(),
        ),
      },
      recent: recent.map((blog) => publicBlog(blog as Record<string, unknown>, true)),
    });
  } catch (error) {
    return next(error);
  }
});

router.get("/admin/test-image", ...admin, async (_request, response) => {
  const result = await checkBlogImageReadiness();
  response.setHeader("Cache-Control", "no-store");
  return response.json(result);
});

router.get("/admin/deployment", ...admin, async (_request, response) => {
  const result = await checkVercelDeploymentStatus();
  response.setHeader("Cache-Control", "no-store");
  return response.json(result);
});

router.get("/admin/test-llm", ...admin, async (_request, response, next) => {
  try {
    const result = await checkBlogLlmConnection();
    response.setHeader("Cache-Control", "no-store");
    return response.json(result);
  } catch (error) {
    return next(error);
  }
});

router.put("/admin/automation", ...admin, async (request, response, next) => {
  try {
    const body = z.object({ enabled: z.boolean() }).strict().parse(request.body);
    const user = (request as AuthenticatedRequest).authUser!;
    const settings = await BlogAutomationSettings.findByIdAndUpdate(
      "global",
      { $set: { enabled: body.enabled, updatedBy: user.id } },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
    ).lean();
    return response.json({ enabled: settings?.enabled ?? body.enabled });
  } catch (error) {
    return next(error);
  }
});

router.post("/generate", ...admin, async (request, response, next) => {
  try {
    const user = (request as AuthenticatedRequest).authUser!;
    const results = await generateManualBlogs(1, user.id);
    const blog = results[0]?.blog;
    if (!blog) return response.status(500).json({ error: "Blog generation returned no result." });
    return response.status(201).json({
      blog: {
        id: String(blog._id),
        title: blog.title,
        slug: blog.slug,
        status: blog.status,
        publishedAt: blog.publishedAt,
        githubCommitStatus: blog.githubCommitStatus ?? "pending",
        githubCommitSha: blog.githubCommitSha,
        githubCommitUrl: blog.githubCommitUrl,
        githubCommitError: blog.githubCommitError,
      },
    });
  } catch (error) {
    if (error instanceof BlogGenerationInProgressError)
      return response.status(409).json({ error: error.message });
    if (error instanceof BlogDailyLimitReachedError)
      return response.status(429).json({ error: error.message });
    return next(error);
  }
});

router.post("/generate-bulk", ...admin, async (request, response, next) => {
  try {
    const user = (request as AuthenticatedRequest).authUser!;
    const results = await generateManualBlogs(3, user.id);
    return response.status(201).json({ blogs: results.map((item) => item.blog) });
  } catch (error) {
    if (error instanceof BlogGenerationInProgressError)
      return response.status(409).json({ error: error.message });
    if (error instanceof BlogDailyLimitReachedError)
      return response.status(429).json({ error: error.message });
    return next(error);
  }
});

router.put("/:id", ...admin, async (request, response, next) => {
  try {
    const input = editSchema.parse(request.body);
    const blog = await Blog.findByIdAndUpdate(
      request.params["id"],
      { $set: input },
      { new: true, runValidators: true },
    ).lean();
    return blog
      ? response.json({ blog: publicBlog(blog as Record<string, unknown>, true) })
      : response.status(404).json({ error: "Blog not found." });
  } catch (error) {
    return next(error);
  }
});

router.delete("/:id", ...admin, async (request, response, next) => {
  try {
    const blog = await Blog.findByIdAndDelete(request.params["id"]);
    return blog
      ? response.status(204).end()
      : response.status(404).json({ error: "Blog not found." });
  } catch (error) {
    return next(error);
  }
});

router.post("/:id/publish", ...admin, async (request, response, next) => {
  try {
    const body = z.object({ published: z.boolean() }).strict().parse(request.body);
    const id = request.params["id"];
    if (typeof id !== "string") return response.status(400).json({ error: "Invalid blog ID." });
    const blog = await publishExistingBlog(id, body.published);
    return blog
      ? response.json({ blog: publicBlog(blog as Record<string, unknown>, true) })
      : response.status(404).json({ error: "Blog not found." });
  } catch (error) {
    if (error instanceof BlogGenerationInProgressError)
      return response.status(409).json({ error: error.message });
    if (error instanceof BlogDailyLimitReachedError)
      return response.status(429).json({ error: error.message });
    if (error instanceof Error && error.message.includes("public HTTPS featured image"))
      return response.status(400).json({ error: error.message });
    return next(error);
  }
});

router.get("/:slug", async (request, response, next) => {
  try {
    const blog = await Blog.findOne({ slug: request.params["slug"], status: "published" }).lean();
    return blog
      ? response.json({ blog: publicBlog(blog as Record<string, unknown>) })
      : response.status(404).json({ error: "Article not found." });
  } catch (error) {
    return next(error);
  }
});

export const blogRouter = router;
