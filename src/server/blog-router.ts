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
  blogAutomationCategories,
  checkOllamaConnection,
  getBlogSchedulerStatus,
  generateManualBlogs,
} from "./blog-automation.service.ts";
import { isGitHubConfigured } from "./blog-github.service.ts";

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
    const [counts, today, recent, settings, lastExecution] = await Promise.all([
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
    ]);
    const totals = Object.fromEntries(counts.map((item) => [item._id, item.count]));
    return response.json({
      total: Object.values(totals).reduce<number>((sum, count) => sum + Number(count), 0),
      published: totals["published"] ?? 0,
      failed: totals["failed"] ?? 0,
      generating: totals["generating"] ?? 0,
      today,
      dailyTarget: Number(process.env["BLOG_DAILY_LIMIT"] ?? 3),
      enabled: settings?.enabled ?? process.env["BLOG_AUTOMATION_ENABLED"] === "true",
      timezone,
      scheduleTimes: (process.env["BLOG_SCHEDULE_TIMES"] ?? "09:00,14:00,19:00").split(","),
      modelConfigured: Boolean(
        process.env["OLLAMA_BASE_URL"] &&
        process.env["OLLAMA_MODEL"] &&
        process.env["OLLAMA_PROXY_TOKEN"]?.trim(),
      ),
      ollama: {
        configured: Boolean(
          process.env["OLLAMA_BASE_URL"] &&
          process.env["OLLAMA_MODEL"] &&
          process.env["OLLAMA_PROXY_TOKEN"]?.trim(),
        ),
        lastCheckAt: settings?.lastOllamaCheckAt,
        lastCheckStatus: settings?.lastOllamaCheckStatus ?? "unknown",
        lastCheckError: settings?.lastOllamaCheckError,
        lastCheckLatencyMs: settings?.lastOllamaLatencyMs,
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
      recent: recent.map((blog) => publicBlog(blog as Record<string, unknown>, true)),
    });
  } catch (error) {
    return next(error);
  }
});

router.post("/admin/test-ollama", ...admin, async (_request, response, next) => {
  try {
    const result = await checkOllamaConnection();
    await BlogAutomationSettings.findByIdAndUpdate(
      "global",
      {
        $set: {
          lastOllamaCheckAt: result.checkedAt,
          lastOllamaCheckStatus: result.ok ? "reachable" : "unreachable",
          lastOllamaCheckError: result.error,
          lastOllamaLatencyMs: result.latencyMs,
        },
        $setOnInsert: {
          enabled: process.env["BLOG_AUTOMATION_ENABLED"] === "true",
        },
      },
      { upsert: true, new: true },
    );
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
    const blog = await Blog.findById(request.params["id"]);
    if (!blog) return response.status(404).json({ error: "Blog not found." });
    if (body.published && (!blog["title"] || !blog["content"] || !blog["metaDescription"]))
      return response
        .status(400)
        .json({ error: "Complete and validate article content before publishing." });
    blog["status"] = body.published ? "published" : "draft";
    blog["publishedAt"] = body.published ? (blog["publishedAt"] ?? new Date()) : undefined;
    await blog.save();
    return response.json({ blog: publicBlog(blog.toObject() as Record<string, unknown>, true) });
  } catch (error) {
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
