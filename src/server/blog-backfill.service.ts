import {
  BlogBackfillControl,
  BlogBackfillJob,
  Blog,
  BlogAutomationRun,
  JobLease,
} from "./models.ts";
import { connectMongo } from "./mongo.ts";
import {
  checkBlogLlmConnection,
  generateBackfillBlog,
  localDateTimeToInstant,
} from "./blog-automation.service.ts";
import { checkBlogImageReadiness } from "./blog-images.service.ts";
import { checkGitHubBlogReadiness, inspectGitHubBlogFiles } from "./blog-github.service.ts";

export const BACKFILL_FROM = "2026-12-18";
export const BACKFILL_TO = "2026-12-28";
export const BACKFILL_TIMES = ["09:00", "14:00", "19:00"] as const;
const CONTROL_ID = "historical-2026-12-18-28";

export type BackfillSlot = {
  scheduledKey: string;
  scheduledAt: Date;
  slotStatus: "published" | "recoverable" | "failed" | "missing" | "queued";
  blogId: string | null;
  blogSlug: string | null;
  blogStatus: string | null;
  runStatus: string | null;
  contentAvailable: boolean;
  imageUrl: string | null;
  githubFile: string | null;
  githubCommitSha: string | null;
  backfillStatus: string | null;
  error: string | null;
};

export type BackfillInventory = {
  fromDate: string;
  toDate: string;
  expected: number;
  published: number;
  recoverable: number;
  missing: number;
  queued: number;
  failed: number;
  githubFilesInRange: Array<{
    path: string;
    slug: string;
    title: string | null;
    publishedAt: string | null;
    scheduledKey: string | null;
  }>;
  slots: BackfillSlot[];
};

function dateKeyStep(date: string, offset: number) {
  const [year, month, day] = date.split("-").map(Number);
  const value = new Date(Date.UTC(year!, month! - 1, day! + offset));
  return `${value.getUTCFullYear()}-${String(value.getUTCMonth() + 1).padStart(2, "0")}-${String(value.getUTCDate()).padStart(2, "0")}`;
}

export function buildBackfillSlotKeys(fromDate = BACKFILL_FROM, toDate = BACKFILL_TO) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fromDate) || !/^\d{4}-\d{2}-\d{2}$/.test(toDate))
    throw new Error("Backfill dates must use YYYY-MM-DD format.");
  if (fromDate > toDate) throw new Error("Backfill start date must precede its end date.");
  const slots: Array<{ scheduledKey: string; scheduledAt: Date }> = [];
  for (let index = 0; ; index += 1) {
    const date = dateKeyStep(fromDate, index);
    if (date > toDate) break;
    for (const time of BACKFILL_TIMES) {
      slots.push({
        scheduledKey: `${date}:${time}`,
        scheduledAt: localDateTimeToInstant(date, time, "Asia/Kolkata"),
      });
    }
  }
  return slots;
}

function todayIst(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

function retryTime(attempts: number, now = new Date()) {
  return new Date(now.getTime() + Math.min(10 * 2 ** Math.min(attempts - 1, 5), 360) * 60_000);
}

function safeBackfillError(error: unknown) {
  let message = error instanceof Error ? error.message : "Unknown backfill failure.";
  for (const name of [
    "GEMINI_API_KEY",
    "PEXELS_API_KEY",
    "PIXABAY_API_KEY",
    "OLLAMA_PROXY_TOKEN",
    "REPLICATE_API_TOKEN",
    "CLOUDINARY_API_KEY",
    "CLOUDINARY_API_SECRET",
    "GITHUB_TOKEN",
  ]) {
    const secret = process.env[name]?.trim();
    if (secret) message = message.replaceAll(secret, "[redacted]");
  }
  return message.replace(/Bearer\s+\S+/gi, "Bearer [redacted]").slice(0, 900);
}

export async function getBackfillInventory(): Promise<BackfillInventory> {
  await connectMongo();
  const slots = buildBackfillSlotKeys();
  const keys = slots.map((slot) => slot.scheduledKey);
  const [blogs, runs, jobs, githubFiles] = await Promise.all([
    Blog.find({ scheduledKey: { $in: keys } })
      .select(
        "_id title slug content contentValidatedAt status imageStatus featuredImage githubCommitPath githubCommitSha",
      )
      .lean(),
    BlogAutomationRun.find({ scheduledKey: { $in: keys } })
      .select("scheduledKey status error blogId blogSlug githubCommitSha")
      .lean(),
    BlogBackfillJob.find({ scheduledKey: { $in: keys } }).lean(),
    inspectGitHubBlogFiles(),
  ]);
  const blogByKey = new Map(blogs.map((blog) => [blog.scheduledKey, blog]));
  const runByKey = new Map(runs.map((run) => [run.scheduledKey, run]));
  const jobByKey = new Map(jobs.map((job) => [job.scheduledKey, job]));
  const githubByPath = new Map(githubFiles.map((file) => [file.path, file]));
  const inventory: BackfillSlot[] = slots.map(({ scheduledKey, scheduledAt }) => {
    const blog = blogByKey.get(scheduledKey);
    const run = runByKey.get(scheduledKey);
    const job = jobByKey.get(scheduledKey);
    const githubFile = blog?.githubCommitPath
      ? (githubByPath.get(blog.githubCommitPath)?.path ?? null)
      : blog?.slug
        ? (githubByPath.get(`src/content/blogs/${blog.slug}.md`)?.path ?? null)
        : (githubFiles.find(
            (file) =>
              file.scheduledKey === scheduledKey ||
              (!file.scheduledKey && file.publishedAt?.slice(0, 10) === scheduledKey.slice(0, 10)),
          )?.path ?? null);
    const contentAvailable = Boolean(
      blog?.contentValidatedAt && typeof blog.content === "string" && blog.content.length >= 800,
    );
    const slotStatus: BackfillSlot["slotStatus"] =
      blog?.status === "published"
        ? "published"
        : job && ["pending", "running", "failed"].includes(job.status)
          ? "queued"
          : contentAvailable ||
              run?.status === "failed" ||
              run?.status === "running" ||
              (contentAvailable && (blog?.status === "failed" || blog?.status === "generating"))
            ? "recoverable"
            : blog?.status === "failed" ||
                blog?.status === "generating" ||
                blog ||
                run ||
                githubFile
              ? "failed"
              : "missing";
    return {
      scheduledKey,
      scheduledAt,
      slotStatus,
      blogId: blog ? String(blog._id) : null,
      blogSlug: blog?.slug ?? run?.blogSlug ?? null,
      blogStatus: blog?.status ?? null,
      runStatus: run?.status ?? null,
      contentAvailable,
      imageUrl: typeof blog?.featuredImage === "string" ? blog.featuredImage : null,
      githubFile,
      githubCommitSha: blog?.githubCommitSha ?? run?.githubCommitSha ?? null,
      backfillStatus: job?.status ?? null,
      error:
        job?.error ??
        run?.error ??
        (blog?.status === "failed" ? "Existing failed blog record." : null),
    };
  });
  const filesInRange = githubFiles.filter((file) => {
    const date = file.publishedAt?.slice(0, 10);
    return Boolean(date && date >= BACKFILL_FROM && date <= BACKFILL_TO);
  });
  return {
    fromDate: BACKFILL_FROM,
    toDate: BACKFILL_TO,
    expected: inventory.length,
    published: inventory.filter((slot) => slot.slotStatus === "published").length,
    recoverable: inventory.filter((slot) => slot.slotStatus === "recoverable").length,
    missing: inventory.filter((slot) => slot.slotStatus === "missing").length,
    queued: inventory.filter((slot) => slot.slotStatus === "queued").length,
    failed: inventory.filter((slot) => slot.slotStatus === "failed").length,
    githubFilesInRange: filesInRange,
    slots: inventory,
  };
}

async function verifyPrerequisites() {
  const [llm, image, github] = await Promise.all([
    checkBlogLlmConnection(),
    checkBlogImageReadiness(),
    checkGitHubBlogReadiness(),
  ]);
  const errors = [
    !llm.ok ? `LLM: ${llm.error ?? llm.status}` : null,
    image.providerConnection !== "verified"
      ? `Gemini image model: ${image.error ?? image.providerConnection}`
      : null,
    image.storageConnection !== "verified"
      ? `Cloudinary: ${image.error ?? image.storageConnection}`
      : null,
    !github.canPush ? `GitHub: ${github.error ?? "write access not verified"}` : null,
  ].filter((item): item is string => Boolean(item));
  return { ready: errors.length === 0, errors };
}

export async function startBackfill(updatedBy: string) {
  await connectMongo();
  const prerequisites = await verifyPrerequisites();
  if (!prerequisites.ready)
    return { started: false, prerequisites, inventory: await getBackfillInventory() };
  const inventory = await getBackfillInventory();
  const eligible = inventory.slots.filter((slot) =>
    ["missing", "recoverable"].includes(slot.slotStatus),
  );
  for (const slot of eligible) {
    await BlogBackfillJob.updateOne(
      { scheduledKey: slot.scheduledKey },
      {
        $setOnInsert: {
          scheduledAt: slot.scheduledAt,
          status: "pending",
          attempts: 0,
          imageStatus: "pending",
          githubCommitStatus: "pending",
          deploymentStatus: "pending",
        },
      },
      { upsert: true },
    );
  }
  const dailyLimit = Math.max(
    1,
    Math.min(20, Number(process.env["BLOG_BACKFILL_DAILY_LIMIT"] ?? 3) || 3),
  );
  await BlogBackfillControl.findByIdAndUpdate(
    CONTROL_ID,
    {
      $set: { fromDate: BACKFILL_FROM, toDate: BACKFILL_TO, dailyLimit, enabled: true, updatedBy },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );
  return {
    started: true,
    prerequisites,
    inventory,
    dailyLimit,
    batch: await processBackfillBatch(),
  };
}

export async function setBackfillPaused(paused: boolean, updatedBy: string) {
  await connectMongo();
  const dailyLimit = Math.max(
    1,
    Math.min(20, Number(process.env["BLOG_BACKFILL_DAILY_LIMIT"] ?? 3) || 3),
  );
  return BlogBackfillControl.findByIdAndUpdate(
    CONTROL_ID,
    {
      $set: {
        fromDate: BACKFILL_FROM,
        toDate: BACKFILL_TO,
        dailyLimit,
        enabled: !paused,
        updatedBy,
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  ).lean();
}

export async function retryBackfillSlot(scheduledKey: string) {
  await connectMongo();
  if (!buildBackfillSlotKeys().some((slot) => slot.scheduledKey === scheduledKey))
    throw new Error("Backfill retry key is outside Dec 18–28, 2026.");
  const job = await BlogBackfillJob.findOneAndUpdate(
    { scheduledKey, status: "failed" },
    { $set: { status: "pending", nextRetryAt: null, error: null, finishedAt: null } },
    { new: true },
  ).lean();
  if (!job) throw new Error("Only a failed backfill slot can be retried.");
  return job;
}

export async function processBackfillBatch(now = new Date()) {
  await connectMongo();
  const control = await BlogBackfillControl.findById(CONTROL_ID).lean();
  if (!control?.enabled) return { processed: 0, skipped: "paused" as const };
  const prerequisites = await verifyPrerequisites();
  if (!prerequisites.ready)
    return { processed: 0, skipped: "provider-not-ready" as const, prerequisites };
  let owner;
  try {
    owner = await JobLease.findOneAndUpdate(
      {
        _id: "blog-backfill-worker",
        $or: [{ lockedUntil: { $lte: now } }, { lockedUntil: { $exists: false } }],
      },
      {
        $set: {
          owner: `backfill-${process.pid}-${now.getTime()}`,
          lockedUntil: new Date(now.getTime() + 20 * 60_000),
        },
      },
      { upsert: true, new: true },
    ).lean();
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      (error as { code?: unknown }).code === 11000
    )
      return { processed: 0, skipped: "worker-locked" as const };
    throw error;
  }
  if (!owner?.owner) return { processed: 0, skipped: "worker-locked" as const };
  const ownerId = owner.owner;
  try {
    const actualDate = todayIst(now);
    const dailyCap = control.dailyLimit;
    const usedToday = await BlogBackfillJob.countDocuments({
      actualBackfillDate: actualDate,
      status: { $in: ["running", "published"] },
    });
    let remaining = Math.max(0, dailyCap - usedToday);
    let processed = 0;
    const results: Array<{ scheduledKey: string; status: string; error?: string }> = [];
    while (remaining > 0 && processed < dailyCap) {
      const job = await BlogBackfillJob.findOneAndUpdate(
        {
          attempts: { $lt: 6 },
          $or: [
            { status: "pending" },
            { status: "failed", nextRetryAt: { $lte: now } },
            { status: "running", startedAt: { $lte: new Date(now.getTime() - 20 * 60_000) } },
          ],
        },
        {
          $set: { status: "running", startedAt: now, actualBackfillDate: actualDate, error: null },
          $inc: { attempts: 1 },
        },
        { sort: { scheduledAt: 1 }, new: true },
      ).lean();
      if (!job) break;
      processed += 1;
      try {
        const generated = await generateBackfillBlog(job.scheduledKey);
        const blog = generated.blog;
        if (!blog || blog.status !== "published") {
          await BlogBackfillJob.updateOne(
            { _id: job._id },
            {
              $set: {
                status: "skipped",
                finishedAt: new Date(),
                error: "Existing slot was already published.",
              },
            },
          );
          results.push({ scheduledKey: job.scheduledKey, status: "skipped" });
          continue;
        }
        await BlogBackfillJob.updateOne(
          { _id: job._id },
          {
            $set: {
              status: "published",
              finishedAt: new Date(),
              blogId: blog._id,
              blogSlug: blog.slug,
              imageUrl: blog.featuredImage,
              imageStatus: blog.imageStatus,
              githubCommitStatus: blog.githubCommitStatus,
              githubCommitSha: blog.githubCommitSha,
              githubCommitUrl: blog.githubCommitUrl,
              deploymentStatus: "pending",
              publicUrl: `https://www.rylestate.com/articles/${blog.slug}`,
            },
          },
        );
        remaining -= 1;
        results.push({ scheduledKey: job.scheduledKey, status: "published" });
      } catch (error) {
        const message = safeBackfillError(error);
        await BlogBackfillJob.updateOne(
          { _id: job._id },
          {
            $set: {
              status: "failed",
              finishedAt: new Date(),
              error: message,
              nextRetryAt: job.attempts + 1 < 6 ? retryTime(job.attempts + 1, now) : null,
            },
          },
        );
        results.push({ scheduledKey: job.scheduledKey, status: "failed", error: message });
      }
    }
    const remainingJobs = await BlogBackfillJob.countDocuments({
      status: { $in: ["pending", "running", "failed"] },
      attempts: { $lt: 6 },
    });
    if (!remainingJobs)
      await BlogBackfillControl.updateOne({ _id: CONTROL_ID }, { $set: { enabled: false } });
    return { processed, remainingToday: remaining, results };
  } finally {
    await JobLease.updateOne(
      { _id: "blog-backfill-worker", owner: ownerId },
      { $set: { lockedUntil: new Date(0) }, $unset: { owner: 1 } },
    );
  }
}

export async function verifyBackfillPublications(fetcher: typeof fetch = fetch) {
  await connectMongo();
  const jobs = await BlogBackfillJob.find({
    status: "published",
    deploymentStatus: "pending",
    publicUrl: { $type: "string" },
  })
    .limit(20)
    .lean();
  let verified = 0;
  for (const job of jobs) {
    if (!job.publicUrl || !job.imageUrl) continue;
    try {
      const [page, image] = await Promise.all([
        fetcher(job.publicUrl, { signal: AbortSignal.timeout(15_000) }),
        fetcher(job.imageUrl, { method: "HEAD", signal: AbortSignal.timeout(15_000) }),
      ]);
      const html = page.ok ? await page.text() : "";
      const ok = page.ok && image.ok && html.includes(job.imageUrl);
      await BlogBackfillJob.updateOne(
        { _id: job._id },
        {
          $set: {
            deploymentStatus: ok ? "verified" : "pending",
            deploymentCheckedAt: new Date(),
            ...(ok ? {} : {}),
          },
        },
      );
      if (ok) verified += 1;
    } catch {
      await BlogBackfillJob.updateOne(
        { _id: job._id },
        { $set: { deploymentCheckedAt: new Date() } },
      );
    }
  }
  return { checked: jobs.length, verified };
}
