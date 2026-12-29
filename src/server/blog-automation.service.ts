import { randomUUID } from "node:crypto";
import cron, { type ScheduledTask } from "node-cron";
import {
  BlogLlmTransientError,
  checkBlogLlmReadiness,
  generateBlogJson,
  isBlogLlmConfigured,
} from "./blog-llm.service.ts";
import {
  BLOG_RETRY_POLICY_VERSION,
  blogRetryDeadline,
  nextBlogRetryAt,
  isBlogRetryDue,
  isLeaseAvailable,
  createBlogScheduleJobs,
} from "./blog-retry-policy.ts";
export { checkBlogLlmReadiness as checkBlogLlmConnection } from "./blog-llm.service.ts";
import { Blog, BlogAutomationRun, BlogAutomationSettings, JobLease } from "./models.ts";
import { connectMongo } from "./mongo.ts";
import {
  assertBlogImageConfiguration,
  BlogImageFallbackError,
  BlogImageTransientError,
  checkBlogImageReadiness,
  generateAndStoreBlogImage,
  type ImageAttribution,
} from "./blog-images.service.ts";
import {
  isGitHubConfigured,
  processPendingBlogGithubCommits,
  syncPublishedBlogToGitHub,
} from "./blog-github.service.ts";

const categories = [
  "Renting & Lifestyle",
  "Property Guides",
  "Renting Guides",
  "Real Estate News",
  "Real Estate",
  "Home Improvement",
  "Rental Tips",
  "Housing Insights",
  "Property Investment",
  "Rental Market Trends",
  "Landlord Guides",
  "Tenant Guides",
  "Property Management",
  "Rental Affordability",
  "Mortgage and Financial Guides",
  "Rental Rewards",
  "City and Neighbourhood Guides",
  "Property Technology",
] as const;

const topicIdeas: Record<string, string[]> = {
  "Renting & Lifestyle": [
    "How renters can balance home comfort with a practical monthly budget",
    "A renter's guide to choosing a home that fits everyday routines",
  ],
  "Property Guides": [
    "A practical guide to comparing property details before making a decision",
    "How to organize property research from listing to walkthrough",
  ],
  "Real Estate": [
    "How to evaluate real estate information before making a housing decision",
    "A guide to comparing property options with clear assumptions",
  ],
  "Home Improvement": [
    "A renter-friendly guide to planning small home improvements",
    "How to prioritize maintenance questions during a property walkthrough",
  ],
  "Rental Tips": [
    "Questions renters can ask before signing a lease",
    "A step-by-step checklist for comparing rental homes",
  ],
  "Housing Insights": [
    "How to research housing options without relying on broad market claims",
    "A practical framework for comparing housing needs and trade-offs",
  ],
  "Renting Guides": [
    "How to compare rental listings before you apply",
    "A renter's checklist for evaluating a new home",
  ],
  "Real Estate News": [
    "How to read real estate news without confusing headlines for local facts",
    "A practical guide to checking housing claims and sources",
  ],
  "Property Investment": [
    "How to evaluate a rental property with transparent assumptions",
    "A first-pass checklist for comparing rental investments",
  ],
  "Rental Market Trends": [
    "Which signals can help renters understand a changing market",
    "How to compare asking rents while accounting for listing differences",
  ],
  "Landlord Guides": [
    "A clear process for preparing a rental listing",
    "How landlords can organize property information for applicants",
  ],
  "Tenant Guides": [
    "What renters can prepare before submitting an application",
    "How tenants can compare lease terms and ask useful questions",
  ],
  "Property Management": [
    "A practical maintenance communication workflow for rental homes",
    "How property managers can keep listing details accurate",
  ],
  "Rental Affordability": [
    "How to build a rental budget around total monthly housing costs",
    "Ways to compare rent with utilities, transport, and savings goals",
  ],
  "Mortgage and Financial Guides": [
    "How to compare mortgage estimates and lender quotes",
    "What borrowers should review in a home-loan estimate",
  ],
  "Rental Rewards": [
    "How renters can evaluate rewards programs and their terms",
    "A renter's guide to understanding housing rewards",
  ],
  "City and Neighbourhood Guides": [
    "A renter's framework for researching an unfamiliar neighbourhood",
    "How to compare neighbourhood priorities before moving",
  ],
  "Property Technology": [
    "How property technology can make listing research easier",
    "Questions to ask when using AI for property research",
  ],
};

type GeneratedArticle = {
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  category: string;
  tags: string[];
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  featuredImageDescription: string;
  imageAlt: string;
  faqs: Array<{ question: string; answer: string }>;
  sources: string[];
};

function setting(name: string, fallback: string) {
  return process.env[name]?.trim() || fallback;
}

function safeErrorMessage(error: unknown, limit = 500) {
  const raw = error instanceof Error ? error.message : "Unknown error";
  return [
    "GEMINI_API_KEY",
    "PEXELS_API_KEY",
    "PIXABAY_API_KEY",
    "OLLAMA_PROXY_TOKEN",
    "GITHUB_TOKEN",
    "REPLICATE_API_TOKEN",
    "CLOUDINARY_API_KEY",
    "CLOUDINARY_API_SECRET",
    "VERCEL_API_TOKEN",
  ]
    .reduce((message, name) => {
      const token = process.env[name]?.trim();
      return token ? message.replaceAll(token, "[redacted]") : message;
    }, raw)
    .replace(/Bearer\s+\S+/gi, "Bearer [redacted]")
    .slice(0, limit);
}

function safeSlug(value: string) {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 180);
}

export function scheduledBlogSlug(value: string, scheduledKey: string) {
  const match = /^(\d{4}-\d{2}-\d{2}):(\d{2}):(\d{2})$/.exec(scheduledKey);
  if (!match) throw new Error("Invalid scheduled blog key for slug generation.");
  return `${safeSlug(value).slice(0, 160)}-${match[1]}-${match[2]}${match[3]}`;
}

function wordCount(value: string) {
  return value.trim().split(/\s+/).filter(Boolean).length;
}

function topicKey(value: string) {
  return safeSlug(value)
    .split("-")
    .filter((word) => word.length > 2)
    .sort()
    .join("-");
}

function similarTopic(left: string, right: string) {
  const a = new Set(left.split("-").filter(Boolean));
  const b = new Set(right.split("-").filter(Boolean));
  if (!a.size || !b.size) return false;
  const overlap = [...a].filter((word) => b.has(word)).length;
  return overlap / Math.min(a.size, b.size) >= 0.72;
}

export function hasSimilarPublishedTopic(
  title: string,
  published: Array<{ title: string; topicKey?: string }>,
) {
  const normalized = topicKey(title);
  return published.some((item) => similarTopic(normalized, item.topicKey ?? topicKey(item.title)));
}

export function assertRequiredBlogSchedule(
  timeZone: string,
  times: string[],
  dailyLimitValue: number,
) {
  if (timeZone !== "Asia/Kolkata")
    throw new Error(
      "BLOG_TIMEZONE must remain Asia/Kolkata for the required daily publishing schedule.",
    );
  if (times.length !== 3 || times[0] !== "09:00" || times[1] !== "14:00" || times[2] !== "19:00")
    throw new Error("BLOG_SCHEDULE_TIMES must remain 09:00,14:00,19:00 in that order.");
  if (dailyLimitValue !== 3)
    throw new Error("BLOG_DAILY_LIMIT must be 3 for the required daily publishing schedule.");
}

export function assertPublishableBlogImage(image: { url?: unknown; altText?: unknown }) {
  if (
    typeof image.url !== "string" ||
    !/^https:\/\//i.test(image.url) ||
    typeof image.altText !== "string" ||
    !image.altText.trim()
  )
    throw new Error(
      "A public HTTPS featured image and descriptive alt text are required before publishing.",
    );
}

export function validateGeneratedArticle(value: unknown): GeneratedArticle {
  if (!value || typeof value !== "object")
    throw new Error("The LLM returned an invalid article object.");
  const article = value as Record<string, unknown>;
  const requiredString = (key: string, max: number) => {
    const field = article[key];
    if (typeof field !== "string" || !field.trim() || field.length > max)
      throw new Error(`Generated article has invalid ${key}.`);
    return field.trim();
  };
  const title = requiredString("title", 180);
  const content = requiredString("content", 40000);
  const excerpt = requiredString("excerpt", 320);
  const category = requiredString("category", 80);
  const metaTitle = requiredString("metaTitle", 70);
  const metaDescription = requiredString("metaDescription", 170);
  const imageAlt = requiredString("imageAlt", 300);
  const featuredImageDescription = requiredString("featuredImageDescription", 500);
  const slug = safeSlug(requiredString("slug", 200));
  const faqs = Array.isArray(article["faqs"])
    ? article["faqs"].flatMap((item) => {
        if (!item || typeof item !== "object") return [];
        const faq = item as Record<string, unknown>;
        return typeof faq["question"] === "string" && typeof faq["answer"] === "string"
          ? [
              {
                question: faq["question"].trim().slice(0, 300),
                answer: faq["answer"].trim().slice(0, 3000),
              },
            ]
          : [];
      })
    : [];
  const stringArray = (key: string, limit: number) =>
    Array.isArray(article[key])
      ? article[key]
          .filter((entry): entry is string => typeof entry === "string" && entry.trim().length > 0)
          .map((entry) => entry.trim().slice(0, 200))
          .slice(0, limit)
      : [];
  if (!slug || !/^##\s+\S/m.test(content) || !/^###\s+\S/m.test(content))
    throw new Error("Generated article is missing a valid slug or structured H2/H3 sections.");
  if (!/^##\s+Conclusion\s*$/im.test(content))
    throw new Error("Generated article is missing its conclusion section.");
  if (wordCount(content) < 850 || wordCount(content) > 1800)
    throw new Error("Generated article word count must be between 850 and 1800 words.");
  if (faqs.length < 5 || faqs.length > 7)
    throw new Error("Generated article must contain 5 to 7 FAQs.");
  if (!categories.includes(category as (typeof categories)[number]))
    throw new Error("Generated article category is not supported.");
  if (/[<>]/.test(content)) throw new Error("Generated article contains unsupported markup.");
  if (/https?:\/\//i.test(content))
    throw new Error(
      "Generated article included an unchecked external URL; the article must stay evergreen and source-neutral.",
    );
  if (
    /\$\s*\d|\b\d+(?:\.\d+)?\s*%|\b(?:19|20)\d{2}\b|\b(?:law requires|legal requirement|statute|regulation mandates|must legally)\b/i.test(
      content,
    )
  )
    throw new Error("Generated article contains unverified market, financial, or legal claims.");
  return {
    title,
    slug,
    content,
    excerpt,
    category,
    metaTitle,
    metaDescription,
    imageAlt,
    featuredImageDescription,
    faqs,
    tags: stringArray("tags", 12),
    keywords: stringArray("keywords", 12),
    // Topics are constrained to evergreen guidance, so the model cannot pass unverified URLs through as citations.
    sources: [],
  };
}

export class BlogGenerationInProgressError extends Error {}
export class BlogGitHubSyncError extends Error {}
export class BlogDailyLimitReachedError extends Error {}

let activeSchedulerJobs: ScheduledTask[] | null = null;
let schedulerStartedAt: Date | null = null;

type GenerationStageLogger = (stage: string) => Promise<void>;

async function recordGenerationStage(blogId: unknown, stage: string) {
  const entry = `${new Date().toISOString()} ${stage}`;
  try {
    await Blog.updateOne({ _id: blogId }, { $push: { generationLog: entry } });
  } catch (error) {
    console.error("[blog-automation] Could not persist generation stage", {
      blogId: String(blogId),
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
  console.info("[blog-automation] Generation stage", { blogId: String(blogId), stage });
}

function withInternalLinks(content: string, category: string) {
  const byCategory: Record<string, Array<[string, string]>> = {
    "Renting Guides": [
      ["Browse current rental and sale listings", "/properties"],
      ["Estimate a rental budget", "/tools/rental-affordability-calculator"],
    ],
    "Rental Affordability": [
      ["Try the rental affordability calculator", "/tools/rental-affordability-calculator"],
      ["Browse current rentals", "/properties"],
    ],
    "Property Investment": [
      ["Explore rental yield calculations", "/tools/rental-yield-calculator"],
      ["Compare property returns", "/tools/property-roi-calculator"],
    ],
    "Mortgage and Financial Guides": [
      ["Estimate a mortgage payment", "/tools/mortgage-calculator"],
      ["Review published mortgage rates", "/mortgage-rates"],
    ],
    "Rental Rewards": [["Learn about Rylestate Rent Rewards", "/rent-rewards"]],
    "City and Neighbourhood Guides": [
      ["Explore property listings", "/properties"],
      ["Browse US housing opportunities", "/us-properties"],
    ],
    "Landlord Guides": [["Browse property management resources", "/articles"]],
    "Tenant Guides": [
      ["Explore current rentals", "/properties"],
      ["Plan a rental budget", "/tools/rental-affordability-calculator"],
    ],
  };
  const links = byCategory[category] ?? [
    ["Explore Rylestate property guides", "/articles"],
    ["Browse current properties", "/properties"],
  ];
  const safeContent = content.replace(
    /\[([^\]]+)\]\(([^)]+)\)/g,
    (match, label: string, href: string) =>
      href.startsWith("/") && links.some(([, path]) => path === href) ? match : label,
  );
  return `${safeContent.trim()}\n\n## Explore related Rylestate tools\n${links
    .slice(0, 2)
    .map(([label, href]) => `- [${label}](${href})`)
    .join("\n")}`;
}

export async function generateArticleWithLlm(
  topic: string,
  category: string,
  priorTopics: string[],
  logStage?: GenerationStageLogger,
  dependencies?: Parameters<typeof generateBlogJson>[2],
) {
  await logStage?.("Gemini article request started");
  const response = await generateBlogJson(
    "You write careful, original, evergreen educational housing articles for Rylestate. Return only valid JSON. Never state rental statistics, property prices, market trends, mortgage rates, current events, laws, legal rules, deadlines, financial facts, or exact numerical requirements. Do not include digits, percentages, currency amounts, years, or external URLs. Do not present legal, tax, mortgage, or investment advice. Clearly label hypothetical scenarios as illustrative and assumption-based. Do not promise savings or returns. Use Markdown with ## H2 and ### H3 headings, an introduction, detailed sections, practical tips, a conclusion, and 5 to 7 FAQs in the JSON field. Do not include an H1 because the page renders the title as H1. Aim for 1000 to 1300 article words.",
    `Create a unique article. Category: ${category}. Topic: ${topic}. Avoid repeating these recent topics: ${priorTopics.join("; ")}. Existing Rylestate routes may be linked only when useful: /properties, /us-properties, /tools/rental-affordability-calculator, /tools/rental-yield-calculator, /tools/property-roi-calculator, /tools/mortgage-calculator, /rent-rewards, /articles. Return JSON with title, slug, content, excerpt, category, tags, metaTitle, metaDescription, keywords, featuredImageDescription, imageAlt, faqs [{question,answer}], and sources. Do not invent source URLs.`,
    dependencies,
  );
  const article = validateGeneratedArticle(response);
  await logStage?.("Gemini article response validated");
  return article;
}

async function chooseTopic(now: Date) {
  // Failed topic reservations are history too: reselecting one can collide with
  // the unique slug index and make later slots fail before generation.
  const history = await Blog.find({})
    .sort({ createdAt: -1 })
    .select("title topicKey")
    .limit(300)
    .lean();
  const start = Math.floor(now.getTime() / (24 * 60 * 60 * 1000));
  for (let offset = 0; offset < categories.length; offset += 1) {
    const category = categories[(start + offset) % categories.length]!;
    const ideas = topicIdeas[category] ?? [];
    for (let index = 0; index < ideas.length; index += 1) {
      const topic = ideas[(Math.floor(now.getTime() / 3_600_000) + index) % ideas.length]!;
      if (
        history.some((item) => similarTopic(topicKey(topic), item.topicKey ?? topicKey(item.title)))
      )
        continue;
      return { category, topic, recentTopics: history.slice(0, 40).map((item) => item.title) };
    }
  }
  const category = categories[start % categories.length]!;
  return {
    category,
    topic: `Create a new, distinct evergreen article idea in ${category}; choose a practical angle not covered by the previous topics.`,
    recentTopics: history.slice(0, 40).map((item) => item.title),
  };
}

function dateKey(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function localDateTimeToInstant(date: string, time: string, timeZone: string) {
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  const target = Date.UTC(year!, month! - 1, day!, hour!, minute!);
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  let candidate = target;
  for (let iteration = 0; iteration < 3; iteration += 1) {
    const parts = formatter.formatToParts(new Date(candidate));
    const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
    const represented = Date.UTC(
      Number(values["year"]),
      Number(values["month"]) - 1,
      Number(values["day"]),
      Number(values["hour"]),
      Number(values["minute"]),
    );
    candidate = target - (represented - candidate);
  }
  return new Date(candidate);
}

export function getNextScheduledBlogAt(
  now = new Date(),
  timeZone = "Asia/Kolkata",
  times = ["09:00", "14:00", "19:00"],
) {
  const today = dateKey(now, timeZone);
  const [year, month, day] = today.split("-").map(Number);
  const candidates: Date[] = [];
  for (let offset = 0; offset < 8; offset += 1) {
    const dayDate = new Date(Date.UTC(year!, month! - 1, day! + offset));
    const localDate = `${dayDate.getUTCFullYear()}-${String(dayDate.getUTCMonth() + 1).padStart(2, "0")}-${String(dayDate.getUTCDate()).padStart(2, "0")}`;
    for (const time of times) {
      const candidate = localDateTimeToInstant(localDate, time, timeZone);
      if (candidate.getTime() > now.getTime()) candidates.push(candidate);
    }
    if (candidates.length) break;
  }
  return candidates.sort((left, right) => left.getTime() - right.getTime())[0] ?? null;
}

export function getBlogSchedulerStatus(now = new Date()) {
  const timeZone = setting("BLOG_TIMEZONE", "Asia/Kolkata");
  const times = setting("BLOG_SCHEDULE_TIMES", "09:00,14:00,19:00")
    .split(",")
    .map((value) => value.trim());
  return {
    running: activeSchedulerJobs !== null,
    startedAt: schedulerStartedAt,
    jobCount: activeSchedulerJobs?.length ?? 0,
    nextScheduledAt: getNextScheduledBlogAt(now, timeZone, times),
    timeZone,
    times,
  };
}

export function getScheduledBlogSlot(
  now: Date,
  timeZone = "Asia/Kolkata",
  times = ["09:00", "14:00", "19:00"],
) {
  const hourMinute = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(now);
  if (!times.includes(hourMinute)) return null;
  return `${dateKey(now, timeZone)}:${hourMinute}`;
}

async function acquireLease(key: string) {
  const owner = randomUUID();
  try {
    const lease = await JobLease.findOneAndUpdate(
      {
        _id: key,
        $or: [{ lockedUntil: { $lte: new Date() } }, { lockedUntil: { $exists: false } }],
      },
      { $set: { owner, lockedUntil: new Date(Date.now() + 20 * 60_000) } },
      { upsert: true, new: true },
    );
    return lease?.owner === owner ? owner : null;
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      (error as { code?: unknown }).code === 11000
    )
      return null;
    throw new Error(`Could not acquire MongoDB job lease '${key}': ${safeErrorMessage(error)}`);
  }
}

function dailyLimit() {
  const value = Number(setting("BLOG_DAILY_LIMIT", "3"));
  if (value !== 3)
    throw new Error("BLOG_DAILY_LIMIT must be 3 for the required daily publishing schedule.");
  return value;
}

export async function countPublishedBlogsToday(
  now = new Date(),
  timeZone = setting("BLOG_TIMEZONE", "Asia/Kolkata"),
) {
  const today = dateKey(now, timeZone);
  return Blog.countDocuments({
    status: "published",
    $expr: {
      $eq: [
        { $dateToString: { format: "%Y-%m-%d", date: "$publishedAt", timezone: timeZone } },
        today,
      ],
    },
  });
}

export function assertDailyPublicationCapacity(
  publishedToday: number,
  requested: number,
  limit = dailyLimit(),
) {
  if (publishedToday + requested > limit)
    throw new BlogDailyLimitReachedError(
      `Only ${Math.max(0, limit - publishedToday)} article(s) remain under today's publishing limit.`,
    );
}

export function hasResumableValidatedBlogContent(
  draft: { contentValidatedAt?: Date | null; content?: unknown } | null | undefined,
) {
  return Boolean(
    draft?.contentValidatedAt && typeof draft.content === "string" && draft.content.length >= 800,
  );
}

export function shouldPreferBlogImageFallback(
  draft:
    { imageFallbackProvider?: string | null; generationError?: string | null } | null | undefined,
) {
  return (
    draft?.imageFallbackProvider === "pixabay" ||
    draft?.imageFallbackProvider === "pexels" ||
    /Replicate image generation returned HTTP 402/i.test(draft?.generationError ?? "")
  );
}

async function generateForSlotUnlocked(slotKey: string, createdBy?: string) {
  const scheduledKey = slotKey || undefined;
  assertBlogImageConfiguration();
  const existingDraft = scheduledKey ? await Blog.findOne({ scheduledKey }).lean() : null;
  if (scheduledKey) {
    if (existingDraft?.status === "published")
      return { skipped: true, reason: "slot-already-published", blog: existingDraft };
  }
  const now = new Date();
  if ((await countPublishedBlogsToday(now)) >= dailyLimit()) {
    if (scheduledKey) return { skipped: true, reason: "daily-limit-reached" };
    throw new BlogDailyLimitReachedError(
      `The daily publishing limit of ${dailyLimit()} article(s) has been reached.`,
    );
  }
  const canResumeValidatedContent = hasResumableValidatedBlogContent(existingDraft);
  let storedImageReady = Boolean(
    existingDraft?.imageStatus === "ready" &&
    typeof existingDraft.featuredImage === "string" &&
    existingDraft.featuredImage.startsWith("https://"),
  );
  let selected: Awaited<ReturnType<typeof chooseTopic>> | null = null;
  let draft = existingDraft;
  const makeDraftSlug = (title: string) => {
    return scheduledKey
      ? scheduledBlogSlug(title, scheduledKey)
      : `${safeSlug(title).slice(0, 160)}-${Date.now()}`;
  };
  if (canResumeValidatedContent && existingDraft) {
    draft = await Blog.findByIdAndUpdate(
      existingDraft._id,
      {
        $set: { status: "generating", generationError: null },
        $inc: { generationAttempts: 1 },
        $push: { generationLog: `${new Date().toISOString()} resuming validated content` },
      },
      { new: true },
    ).lean();
  } else {
    console.info("[blog-automation] Topic selection started", {
      slotKey: scheduledKey ?? "manual",
    });
    selected = await chooseTopic(now);
    console.info("[blog-automation] Topic selected", {
      slotKey: scheduledKey ?? "manual",
      category: selected.category,
      topic: selected.topic,
    });
    const key = topicKey(selected.topic);
    draft = scheduledKey
      ? await Blog.findOneAndUpdate(
          { scheduledKey },
          {
            $set: {
              title: selected.topic,
              slug: makeDraftSlug(selected.topic),
              content: "Generation in progress.",
              excerpt: selected.topic,
              category: selected.category,
              metaTitle: selected.topic,
              metaDescription: selected.topic,
              imageAlt: selected.topic,
              featuredImage: null,
              featuredImageDescription: null,
              featuredImageProvider: null,
              featuredImageAttribution: null,
              featuredImagePublicId: null,
              imageFallbackProvider: null,
              featuredImageAssetId: null,
              imageStatus: "pending",
              contentValidatedAt: null,
              status: "generating",
              topicKey: key,
              generationError: null,
            },
            $inc: { generationAttempts: 1 },
            $push: { generationLog: `${new Date().toISOString()} generation started` },
          },
          { upsert: true, new: true, setDefaultsOnInsert: true },
        )
      : await Blog.create({
          title: selected.topic,
          slug: `${safeSlug(selected.topic)}-${Date.now()}`,
          content: "Generation in progress.",
          excerpt: selected.topic,
          category: selected.category,
          metaTitle: selected.topic,
          metaDescription: selected.topic,
          imageAlt: selected.topic,
          featuredImage: null,
          imageStatus: "pending",
          status: "generating",
          topicKey: key,
          generationAttempts: 1,
          ...(createdBy ? { createdBy } : {}),
        });
  }
  if (!draft) throw new Error("Could not reserve the blog generation slot.");
  if (selected)
    await recordGenerationStage(
      draft._id,
      `Topic selected: ${selected.category} — ${selected.topic}`,
    );
  await recordGenerationStage(draft._id, "MongoDB generation record reserved");
  try {
    let article: GeneratedArticle;
    if (canResumeValidatedContent && existingDraft) {
      article = validateGeneratedArticle({
        title: existingDraft.title,
        slug: existingDraft.slug,
        content: existingDraft.content,
        excerpt: existingDraft.excerpt,
        category: existingDraft.category,
        tags: existingDraft.tags,
        metaTitle: existingDraft.metaTitle,
        metaDescription: existingDraft.metaDescription,
        keywords: existingDraft.keywords,
        featuredImageDescription: existingDraft.featuredImageDescription,
        imageAlt: existingDraft.imageAlt,
        faqs: existingDraft.faqs,
        sources: existingDraft.sources,
      });
    } else {
      if (!selected) throw new Error("Topic selection did not complete.");
      article = await generateArticleWithLlm(
        selected.topic,
        selected.category,
        selected.recentTopics,
        (stage) => recordGenerationStage(draft._id, stage),
      );
    }
    const similar = await Blog.find({
      _id: { $ne: draft._id },
      $or: [
        { status: { $in: ["published", "generating"] } },
        { contentValidatedAt: { $ne: null } },
      ],
    })
      .sort({ publishedAt: -1 })
      .select("title topicKey")
      .lean();
    if (
      similar.some(
        (item) => item.slug === article.slug || item.topicKey === topicKey(article.title),
      ) ||
      hasSimilarPublishedTopic(article.title, similar)
    )
      throw new Error(
        "Generated article duplicates or closely resembles a published topic or URL.",
      );
    await recordGenerationStage(draft._id, "Existing blog duplicate and topic checks passed");
    await recordGenerationStage(draft._id, "Article content validation passed");
    if (!canResumeValidatedContent) {
      const savedContent = await Blog.findByIdAndUpdate(
        draft._id,
        {
          $set: {
            ...article,
            content: article.content,
            slug: article.slug,
            topicKey: topicKey(article.title),
            status: "generating",
            contentValidatedAt: new Date(),
            imageStatus: "pending",
            imageFallbackProvider: null,
            featuredImage: null,
            generationError: null,
          },
          $push: {
            generationLog: `${new Date().toISOString()} validated article content saved for image generation`,
          },
        },
        { new: true, runValidators: true },
      ).lean();
      if (!savedContent)
        throw new Error("Validated article content could not be saved before image generation.");
    }
    const persisted = canResumeValidatedContent ? existingDraft : null;
    let image =
      persisted?.imageStatus === "ready" && typeof persisted.featuredImage === "string"
        ? {
            provider: persisted.featuredImageProvider?.split(":", 1)[0] ?? "replicate",
            model:
              persisted.featuredImageProvider?.split(":").slice(1).join(":") ||
              process.env["BLOG_IMAGE_MODEL"]?.trim() ||
              "black-forest-labs/flux-schnell",
            storage: "cloudinary",
            publicId: persisted.featuredImagePublicId ?? "",
            ...(persisted.featuredImageAssetId ? { assetId: persisted.featuredImageAssetId } : {}),
            url: persisted.featuredImage,
            altText: persisted.imageAlt,
            width: persisted.featuredImageWidth ?? 0,
            height: persisted.featuredImageHeight ?? 0,
            bytes: persisted.featuredImageBytes ?? 0,
            format: persisted.featuredImageFormat ?? "webp",
            ...(persisted.featuredImageAttribution
              ? { attribution: persisted.featuredImageAttribution as ImageAttribution }
              : {}),
          }
        : null;
    if (!image) {
      await Blog.updateOne({ _id: draft._id }, { $set: { imageStatus: "generating" } });
      await recordGenerationStage(draft._id, "AI featured image generation started");
      image = await generateAndStoreBlogImage({
        blogId: String(draft._id),
        title: article.title,
        category: article.category,
        description: article.featuredImageDescription,
        altText: article.imageAlt,
        preferFallback: shouldPreferBlogImageFallback(existingDraft),
      });
      const imageSaved = await Blog.updateOne(
        { _id: draft._id },
        {
          $set: {
            featuredImage: image.url,
            featuredImageDescription: article.featuredImageDescription,
            imageAlt: image.altText,
            featuredImageProvider: `${image.provider}:${image.model}`,
            featuredImageAttribution: image.attribution ?? null,
            featuredImagePublicId: image.publicId,
            featuredImageAssetId: image.assetId,
            featuredImageWidth: image.width,
            featuredImageHeight: image.height,
            featuredImageBytes: image.bytes,
            featuredImageFormat: image.format,
            imageStatus: "ready",
          },
          $unset: { imageFallbackProvider: 1 },
          $push: {
            generationLog: `${new Date().toISOString()} unique featured image stored in Cloudinary`,
          },
        },
      );
      if (!imageSaved.matchedCount)
        throw new Error("Generated image metadata could not be saved to MongoDB.");
      storedImageReady = true;
    }
    if (
      !/^https:\/\//i.test(image.url) ||
      image.width < 1000 ||
      image.height < 560 ||
      !image.publicId
    )
      throw new Error("Generated featured image failed the publication requirements.");
    await recordGenerationStage(draft._id, "Featured image storage and metadata validation passed");
    const publishedSlug = scheduledKey
      ? scheduledBlogSlug(article.slug, scheduledKey)
      : article.slug;
    const canonicalUrl = `https://rylestate.com/articles/${publishedSlug}`;
    const publishedAt = scheduledKey ? scheduledInstant(scheduledKey) : new Date();
    const blog = await Blog.findByIdAndUpdate(
      draft._id,
      {
        $set: {
          ...article,
          content: withInternalLinks(article.content, article.category),
          topicKey: topicKey(article.title),
          featuredImage: image.url,
          featuredImageDescription: article.featuredImageDescription,
          imageAlt: image.altText,
          featuredImageProvider: `${image.provider}:${image.model}`,
          featuredImageAttribution: image.attribution ?? null,
          featuredImagePublicId: image.publicId,
          featuredImageAssetId: image.assetId,
          featuredImageWidth: image.width,
          featuredImageHeight: image.height,
          featuredImageBytes: image.bytes,
          featuredImageFormat: image.format,
          imageStatus: "ready",
          schema: {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: article.title,
            description: article.excerpt,
            image: image.url,
            datePublished: publishedAt.toISOString(),
            dateModified: publishedAt.toISOString(),
            mainEntityOfPage: canonicalUrl,
            author: { "@type": "Organization", name: "Rylestate" },
            publisher: { "@type": "Organization", name: "Rylestate" },
            ...(article["faqs"].length
              ? {
                  hasPart: {
                    "@type": "FAQPage",
                    mainEntity: article["faqs"].map((faq) => ({
                      "@type": "Question",
                      name: faq["question"],
                      acceptedAnswer: { "@type": "Answer", text: faq["answer"] },
                    })),
                  },
                }
              : {}),
          },
          slug: publishedSlug,
          status: "generating",
          publishedAt,
          generationMethod: `gemini:${setting("GEMINI_MODEL", "gemini-4-hydrogen")}`,
          generationError: null,
          githubCommitStatus: existingDraft?.githubCommitStatus ?? "pending",
          githubCommitAttempts: existingDraft?.githubCommitAttempts ?? 0,
          githubCommitPath: `src/content/blogs/${publishedSlug}.md`,
          githubCommitError: existingDraft?.githubCommitError ?? null,
          githubNextAttemptAt: existingDraft?.githubNextAttemptAt ?? null,
          githubCommitSha: existingDraft?.githubCommitSha ?? null,
          githubCommitUrl: existingDraft?.githubCommitUrl ?? null,
          githubCommittedAt: existingDraft?.githubCommittedAt ?? null,
        },
        $push: { generationLog: `${publishedAt.toISOString()} validated; awaiting GitHub sync` },
      },
      { new: true, runValidators: true },
    ).lean();
    if (!blog) throw new Error("Validated blog record could not be loaded after save.");
    await recordGenerationStage(
      blog._id,
      "MongoDB article and verified image saved before publication",
    );
    console.info("[blog-automation] Article and image ready; synchronizing before publication", {
      blogId: String(blog._id),
      slug: blog.slug,
      scheduledKey,
    });
    const github = await syncPublishedBlogToGitHub(String(blog._id), { allowPrepublication: true });
    if (github.status !== "committed")
      throw new BlogGitHubSyncError(
        github.status === "failed"
          ? `GitHub synchronization failed: ${github.error}`
          : `GitHub synchronization did not complete (${github.status}).`,
      );
    const published = await Blog.findByIdAndUpdate(
      blog._id,
      {
        $set: { status: "published", generationError: null },
        $push: { generationLog: `${new Date().toISOString()} GitHub synced; article published` },
      },
      { new: true, runValidators: true },
    ).lean();
    if (!published)
      throw new Error("MongoDB publication status could not be finalized after GitHub sync.");
    console.info("[blog-automation] GitHub publishing complete", {
      blogId: String(blog._id),
      sha: github.sha,
      url: github.url,
    });
    console.info("[blog-automation] MongoDB save and publishing complete", {
      blogId: String(published._id),
      title: published.title,
      slug: published.slug,
      status: published.status,
    });
    return { skipped: false, blog: published };
  } catch (error) {
    const message = safeErrorMessage(error, 900);
    const fallbackProvider =
      error instanceof BlogImageTransientError
        ? error.fallbackProvider
        : error instanceof BlogImageFallbackError
          ? error.fallbackProvider
          : undefined;
    await Blog.updateOne(
      { _id: draft._id },
      {
        $set: {
          status: "failed",
          generationError: message,
          ...(storedImageReady ? {} : { imageStatus: "failed" }),
          ...(fallbackProvider ? { imageFallbackProvider: fallbackProvider } : {}),
        },
        $unset: { publishedAt: 1 },
        $push: { generationLog: `${new Date().toISOString()} failed: ${message}` },
      },
    );
    console.error("[blog-automation] Article generation failed", { scheduledKey, error: message });
    throw error;
  }
}

async function generateForSlot(slotKey: string, createdBy?: string) {
  await connectMongo();
  const leaseKey = "blog-generation-global";
  const owner = await acquireLease(leaseKey);
  if (!owner) throw new BlogGenerationInProgressError("A blog generation is already in progress.");
  console.info("[blog-automation] Generation lock acquired", { slotKey: slotKey || "manual" });
  try {
    return await generateForSlotUnlocked(slotKey, createdBy);
  } finally {
    await JobLease.updateOne(
      { _id: leaseKey, owner },
      { $set: { lockedUntil: new Date(0) }, $unset: { owner: 1 } },
    );
  }
}

function scheduledInstant(scheduledKey: string) {
  const match = /^(\d{4}-\d{2}-\d{2}):(\d{2}:\d{2})$/.exec(scheduledKey);
  if (!match) throw new Error("Invalid persisted blog schedule key.");
  return localDateTimeToInstant(match[1]!, match[2]!, setting("BLOG_TIMEZONE", "Asia/Kolkata"));
}

export function canRecoverLegacyScheduledFailure(
  scheduledKey: string,
  error?: string | null,
  now = new Date(),
  env: NodeJS.ProcessEnv = process.env,
  fallbackProvider?: string | null,
) {
  let withinRetryWindow = false;
  try {
    withinRetryWindow = now.getTime() < scheduledInstant(scheduledKey).getTime() + 24 * 60 * 60_000;
  } catch {
    return false;
  }
  const replicatePaymentFailure = /Replicate image generation returned HTTP 402/i.test(error ?? "");
  const stockProviderConfigured =
    Boolean(env["PIXABAY_API_KEY"]?.trim()) &&
    (env["BLOG_IMAGE_PROVIDER"]?.trim().toLowerCase() === "pixabay" ||
      ["pixabay", "pexels"].includes(
        env["BLOG_IMAGE_FALLBACK_PROVIDER"]?.trim().toLowerCase() ?? "",
      ));
  return (
    withinRetryWindow &&
    ((replicatePaymentFailure || fallbackProvider === "pixabay" || fallbackProvider === "pexels") &&
    stockProviderConfigured
      ? true
      : /gemini|ollama|ENOTFOUND|duplicate key error collection: .*\.blogs index: slug_1/i.test(
          error ?? "",
        ))
  );
}

async function runTrackedScheduledSlot(scheduledKey: string) {
  const scheduledAt = scheduledInstant(scheduledKey);
  const prior = await BlogAutomationRun.findOne({ scheduledKey }).lean();
  const existingDraft = await Blog.findOne({ scheduledKey }).select("imageFallbackProvider").lean();
  if (prior?.status === "published")
    return { skipped: true, reason: "slot-already-published" as const };
  if (prior && prior.retryPolicyVersion !== BLOG_RETRY_POLICY_VERSION)
    return { skipped: true, reason: "historical-run-preserved" as const };
  if (!prior && (await Blog.exists({ scheduledKey })))
    return { skipped: true, reason: "historical-blog-preserved" as const };
  // Never retry historical failed runs that predate the new policy.
  if (
    prior &&
    (prior.status === "failed" || prior.status === "running") &&
    !isBlogRetryDue(prior) &&
    !canRecoverLegacyScheduledFailure(
      scheduledKey,
      prior.error,
      new Date(),
      process.env,
      existingDraft?.imageFallbackProvider,
    )
  )
    return { skipped: true, reason: "retry-not-due" as const };

  const settingDoc = await BlogAutomationSettings.findById("global").lean();
  const enabled = settingDoc?.enabled ?? setting("BLOG_AUTOMATION_ENABLED", "false") === "true";
  if (!enabled) {
    if (prior?.status === "skipped" && prior.skipReason === "automation-disabled")
      return { skipped: true, reason: "automation-disabled" as const };
    const existingBlog = await Blog.findOne({ scheduledKey, status: "published" }).lean();
    if (existingBlog) {
      await BlogAutomationRun.findOneAndUpdate(
        { scheduledKey },
        {
          $set: {
            scheduledAt,
            status: "published",
            blogId: existingBlog._id,
            blogSlug: existingBlog.slug,
            githubCommitStatus: existingBlog.githubCommitStatus,
            githubCommitSha: existingBlog.githubCommitSha,
            githubCommitUrl: existingBlog.githubCommitUrl,
            finishedAt: existingBlog.publishedAt ?? new Date(),
            error: null,
            skipReason: null,
          },
        },
        { upsert: true, new: true },
      );
      return { skipped: true, reason: "slot-already-published" as const, blog: existingBlog };
    }
    await BlogAutomationRun.findOneAndUpdate(
      { scheduledKey },
      {
        $set: {
          scheduledAt,
          status: "skipped",
          finishedAt: new Date(),
          skipReason: "automation-disabled",
          error: null,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    return { skipped: true, reason: "automation-disabled" as const };
  }

  const start = new Date();
  await BlogAutomationRun.findOneAndUpdate(
    { scheduledKey },
    {
      $set: {
        scheduledAt,
        status: "running",
        startedAt: start,
        finishedAt: null,
        error: null,
        skipReason: null,
        nextRetryAt: null,
      },
      $setOnInsert: {
        retryPolicyVersion: BLOG_RETRY_POLICY_VERSION,
        retryUntil: blogRetryDeadline(scheduledAt),
      },
      $inc: { attempts: 1 },
    },
    { upsert: true, new: true, setDefaultsOnInsert: false },
  );
  try {
    const result = await generateForSlot(scheduledKey);
    const blog = result.blog ?? (await Blog.findOne({ scheduledKey }).lean());
    const status = blog?.status === "published" ? "published" : "skipped";
    const skipReason = result.skipped ? result.reason : undefined;
    await BlogAutomationRun.updateOne(
      { scheduledKey },
      {
        $set: {
          status,
          finishedAt: new Date(),
          blogId: blog?._id,
          blogSlug: blog?.slug,
          githubCommitStatus: blog?.githubCommitStatus,
          githubCommitSha: blog?.githubCommitSha,
          githubCommitUrl: blog?.githubCommitUrl,
          skipReason: skipReason ?? null,
          error: blog?.githubCommitStatus === "failed" ? blog.githubCommitError : null,
        },
      },
    );
    return result;
  } catch (error) {
    const message = safeErrorMessage(error, 900);
    const current = await BlogAutomationRun.findOne({ scheduledKey }).lean();
    const nextRetryAt =
      (error instanceof BlogLlmTransientError ||
        error instanceof BlogImageTransientError ||
        error instanceof BlogGitHubSyncError ||
        error instanceof BlogGenerationInProgressError) &&
      current?.retryUntil
        ? nextBlogRetryAt(current.attempts ?? 1, current.retryUntil)
        : null;
    await BlogAutomationRun.updateOne(
      { scheduledKey },
      {
        $set: {
          status: "failed",
          finishedAt: new Date(),
          error: message,
          skipReason: null,
          nextRetryAt,
        },
      },
    );
    throw error;
  }
}

export async function generateScheduledBlog(now = new Date()) {
  const timeZone = setting("BLOG_TIMEZONE", "Asia/Kolkata");
  const times = setting("BLOG_SCHEDULE_TIMES", "09:00,14:00,19:00")
    .split(",")
    .map((value) => value.trim());
  const scheduledKey = getScheduledBlogSlot(now, timeZone, times);
  if (!scheduledKey) return { skipped: true, reason: "not-a-scheduled-slot" };
  const gated = await runScheduledBlogWhenReady(async () => {
    const leaseKey = `blog-generation-${scheduledKey}`;
    const owner = await acquireLease(leaseKey);
    if (!owner) return { skipped: true, reason: "slot-locked-or-complete" } as const;
    try {
      return await runTrackedScheduledSlot(scheduledKey);
    } finally {
      await JobLease.updateOne(
        { _id: leaseKey, owner },
        { $set: { lockedUntil: new Date(0) }, $unset: { owner: 1 } },
      );
    }
  });
  return gated.ready ? gated.result : { skipped: true, reason: "llm-not-ready" };
}

export async function runScheduledBlogWhenReady<T>(
  run: () => Promise<T>,
  dependencies: {
    checkLlm?: typeof checkBlogLlmReadiness;
    logError?: (detail: Awaited<ReturnType<typeof checkBlogLlmReadiness>>) => void;
  } = {},
): Promise<{ ready: false } | { ready: true; result: T }> {
  const llm = await (dependencies.checkLlm ?? checkBlogLlmReadiness)();
  if (!llm.ok) {
    (
      dependencies.logError ??
      ((detail) =>
        console.error("[blog-automation] Scheduled publication is blocked until Gemini is ready", {
          provider: detail.provider,
          model: detail.model,
          status: detail.status,
          error: detail.error,
        }))
    )(llm);
    return { ready: false };
  }
  return { ready: true, result: await run() };
}

type BlogRecoveryReadiness = {
  llmReady: boolean;
  llmStatus: string;
  llmError: string | null;
  imageProvider: string;
  imageFallback: string;
  imageStorage: string;
  imageUsable: boolean;
  imageError: string | null;
};

export async function runBlogSlotRecovery(
  trigger: "startup" | "scheduled",
  recover: () => Promise<void>,
  dependencies: {
    checkLlm?: typeof checkBlogLlmReadiness;
    checkImage?: typeof checkBlogImageReadiness;
    logError?: (message: string, detail: BlogRecoveryReadiness) => void;
  } = {},
) {
  const [llm, image] = await Promise.all([
    (dependencies.checkLlm ?? checkBlogLlmReadiness)(),
    (dependencies.checkImage ?? checkBlogImageReadiness)(),
  ]);
  const readiness: BlogRecoveryReadiness = {
    llmReady: llm.ok,
    llmStatus: llm.status,
    llmError: llm.error,
    imageProvider: image.providerConnection,
    imageFallback: image.fallbackConnection,
    imageStorage: image.storageConnection,
    imageUsable: image.usable,
    imageError: image.error,
  };
  if (!readiness.llmReady || !readiness.imageUsable) {
    (dependencies.logError ?? ((message, detail) => console.error(message, detail)))(
      `[blog-automation] ${trigger === "startup" ? "Startup recovery" : "Scheduled slot recovery"} is waiting for provider readiness`,
      readiness,
    );
    return { ready: false, recovered: false, readiness };
  }
  await recover();
  return { ready: true, recovered: true, readiness };
}

async function processDueSlots(trigger: "startup" | "scheduled") {
  const timeZone = setting("BLOG_TIMEZONE", "Asia/Kolkata");
  const currentTime = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date());
  const today = dateKey(new Date(), timeZone);
  const times = setting("BLOG_SCHEDULE_TIMES", "09:00,14:00,19:00")
    .split(",")
    .map((value) => value.trim());
  const now = new Date();
  const retries = await BlogAutomationRun.find({
    retryPolicyVersion: BLOG_RETRY_POLICY_VERSION,
    retryUntil: { $gt: now },
    $or: [
      { status: "failed", nextRetryAt: { $lte: now } },
      { status: "running", startedAt: { $lte: new Date(now.getTime() - 20 * 60_000) } },
    ],
  })
    .select("scheduledKey")
    .lean();
  const legacyFailures = await BlogAutomationRun.find({
    retryPolicyVersion: BLOG_RETRY_POLICY_VERSION,
    retryUntil: { $gt: now },
    status: "failed",
  })
    .select("scheduledKey error")
    .lean();
  const fallbackDrafts = await Blog.find({
    status: "failed",
    imageFallbackProvider: { $in: ["pixabay", "pexels"] },
    contentValidatedAt: { $ne: null },
  })
    .select("scheduledKey")
    .lean();
  const keys = new Set([
    ...times.filter((slot) => slot <= currentTime).map((time) => `${today}:${time}`),
    ...retries.map((run) => run.scheduledKey),
    ...legacyFailures
      .filter((run) => canRecoverLegacyScheduledFailure(run.scheduledKey, run.error, now))
      .map((run) => run.scheduledKey),
    ...fallbackDrafts.map((blog) => blog.scheduledKey).filter((key): key is string => !!key),
  ]);
  if (keys.size === 0) return;
  await runBlogSlotRecovery(trigger, async () => {
    for (const scheduledKey of keys) {
      const [state, execution] = await Promise.all([
        Blog.findOne({ scheduledKey })
          .select("status generationAttempts updatedAt imageFallbackProvider")
          .lean(),
        BlogAutomationRun.findOne({ scheduledKey }).lean(),
      ]);
      if (state?.status === "published" || execution?.status === "published") continue;
      if (!execution && state) continue;
      if (execution?.skipReason === "daily-limit-reached") continue;
      if (
        execution &&
        ["failed", "running"].includes(execution.status) &&
        !isBlogRetryDue(execution, now) &&
        !canRecoverLegacyScheduledFailure(
          scheduledKey,
          execution.error,
          now,
          process.env,
          state?.imageFallbackProvider,
        )
      )
        continue;
      // A legacy failed draft without a run must remain untouched.
      if (!execution && state?.status === "failed") continue;
      if (state?.status === "generating" && Date.now() - state.updatedAt.getTime() < 15 * 60_000)
        continue;
      if (
        execution?.status === "running" &&
        execution.startedAt &&
        Date.now() - execution.startedAt.getTime() < 15 * 60_000
      )
        continue;
      const [slotLease, globalLease] = await Promise.all([
        JobLease.findById(`blog-generation-${scheduledKey}`).select("lockedUntil").lean(),
        JobLease.findById("blog-generation-global").select("lockedUntil").lean(),
      ]);
      if (
        !isLeaseAvailable(slotLease?.lockedUntil, now) ||
        !isLeaseAvailable(globalLease?.lockedUntil, now)
      )
        continue;
      const owner = await acquireLease(`blog-generation-${scheduledKey}`);
      if (!owner) continue;
      try {
        await runTrackedScheduledSlot(scheduledKey);
      } catch (error) {
        console.error("[blog-automation] Retry of due slot failed", {
          scheduledKey,
          error: error instanceof Error ? error.message : "Unknown error",
        });
      } finally {
        await JobLease.updateOne(
          { _id: `blog-generation-${scheduledKey}`, owner },
          { $set: { lockedUntil: new Date(0) }, $unset: { owner: 1 } },
        );
      }
    }
  });
}

export async function generateManualBlogs(count: number, createdBy: string) {
  if (!Number.isInteger(count) || count < 1 || count > 3)
    throw new Error("Generate between one and three articles per manual request.");
  await connectMongo();
  const leaseKey = "blog-generation-global";
  const owner = await acquireLease(leaseKey);
  if (!owner) throw new BlogGenerationInProgressError("A blog generation is already in progress.");
  try {
    const limit = dailyLimit();
    const publishedToday = await countPublishedBlogsToday();
    assertDailyPublicationCapacity(publishedToday, count, limit);
    const results = [];
    for (let index = 0; index < count; index += 1) {
      results.push(await generateForSlotUnlocked("", createdBy));
    }
    return results;
  } finally {
    await JobLease.updateOne(
      { _id: leaseKey, owner },
      { $set: { lockedUntil: new Date(0) }, $unset: { owner: 1 } },
    );
  }
}

export async function publishExistingBlog(blogId: string, published: boolean) {
  await connectMongo();
  const owner = await acquireLease("blog-generation-global");
  if (!owner) throw new BlogGenerationInProgressError("A blog generation is already in progress.");
  try {
    const blog = await Blog.findById(blogId);
    if (!blog) return null;
    if (published) {
      if (!blog["title"] || !blog["content"] || !blog["metaDescription"])
        throw new Error(
          "A complete article with a public HTTPS featured image and alt text is required before publishing.",
        );
      assertPublishableBlogImage({ url: blog["featuredImage"], altText: blog["imageAlt"] });
      if (blog["status"] !== "published") {
        assertDailyPublicationCapacity(await countPublishedBlogsToday(), 1);
        blog["status"] = "published";
        blog["publishedAt"] = new Date();
        blog["githubCommitStatus"] = "pending";
        blog["githubCommitAttempts"] = 0;
        blog["githubCommitError"] = undefined;
        blog["githubNextAttemptAt"] = undefined;
        blog["githubCommitSha"] = undefined;
        blog["githubCommitUrl"] = undefined;
        blog["githubCommittedAt"] = undefined;
      }
    } else {
      blog["status"] = "draft";
      blog["publishedAt"] = undefined;
    }
    await blog.save();
    if (published && blog["status"] === "published")
      await syncPublishedBlogToGitHub(String(blog._id));
    return (await Blog.findById(blogId).lean()) ?? blog.toObject();
  } finally {
    await JobLease.updateOne(
      { _id: "blog-generation-global", owner },
      { $set: { lockedUntil: new Date(0) }, $unset: { owner: 1 } },
    );
  }
}

export async function startBlogAutomation() {
  if (activeSchedulerJobs) {
    console.warn("[blog-automation] Scheduler already started; duplicate initialization ignored.");
    return activeSchedulerJobs;
  }
  const times = setting("BLOG_SCHEDULE_TIMES", "09:00,14:00,19:00")
    .split(",")
    .map((value) => value.trim());
  const timeZone = setting("BLOG_TIMEZONE", "Asia/Kolkata");
  assertRequiredBlogSchedule(timeZone, times, dailyLimit());
  for (const time of times) {
    const match = /^(\d{2}):(\d{2})$/.exec(time);
    if (
      !match ||
      Number(match[1]) > 23 ||
      Number(match[2]) > 59 ||
      !cron.validate(`${match[2]} ${match[1]} * * *`)
    )
      throw new Error(`Invalid BLOG_SCHEDULE_TIMES entry: ${time}`);
  }
  if (
    !cron.validate("0 0 * * *") ||
    !Intl.DateTimeFormat(undefined, { timeZone }).format(new Date())
  )
    throw new Error("BLOG_TIMEZONE must be a valid IANA timezone.");
  const jobs = createBlogScheduleJobs(
    times,
    timeZone,
    (expression, callback, options) => cron.schedule(expression, callback, options),
    () => {
      void generateScheduledBlog().catch((error) =>
        console.error("[blog-automation] Scheduled execution error", safeErrorMessage(error)),
      );
    },
    () => {
      void processDueSlots("scheduled").catch((error) =>
        console.error("[blog-automation] Scheduled slot recovery failed", safeErrorMessage(error)),
      );
    },
    () => {
      void processPendingBlogGithubCommits().catch((error) =>
        console.error(
          "[blog-automation] GitHub commit retry worker failed",
          safeErrorMessage(error),
        ),
      );
    },
  );
  void processDueSlots("startup").catch((error) =>
    console.error("[blog-automation] Startup recovery failed", safeErrorMessage(error)),
  );
  void processPendingBlogGithubCommits().catch((error) =>
    console.error(
      "[blog-automation] GitHub startup retry failed",
      error instanceof Error ? safeErrorMessage(error) : "Unknown error",
    ),
  );
  const llmReadiness = await checkBlogLlmReadiness();
  console.info("[blog-automation] Scheduler started", {
    times,
    timeZone,
    provider: "gemini",
    model: setting("GEMINI_MODEL", "not configured"),
    llmConfigured: isBlogLlmConfigured(),
    llmReady: llmReadiness.ok,
    llmStatus: llmReadiness.status,
    llmError: llmReadiness.error,
    llmLatencyMs: llmReadiness.latencyMs,
    githubConfigured: isGitHubConfigured(),
  });
  activeSchedulerJobs = jobs;
  schedulerStartedAt = new Date();
  return activeSchedulerJobs;
}

export const blogAutomationCategories = categories;
