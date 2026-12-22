import { randomUUID } from "node:crypto";
import cron from "node-cron";
import { Blog, BlogAutomationRun, BlogAutomationSettings, JobLease } from "./models.ts";
import { connectMongo } from "./mongo.ts";
import {
  isGitHubConfigured,
  processPendingBlogGithubCommits,
  syncPublishedBlogToGitHub,
} from "./blog-github.service.ts";

const categories = [
  "Renting Guides",
  "Real Estate News",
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
  return ["OLLAMA_PROXY_TOKEN", "GITHUB_TOKEN"]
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

export function validateGeneratedArticle(value: unknown): GeneratedArticle {
  if (!value || typeof value !== "object")
    throw new Error("Ollama returned an invalid article object.");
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

class OllamaAuthenticationError extends Error {}
export class BlogGenerationInProgressError extends Error {}
export class BlogDailyLimitReachedError extends Error {}

let activeSchedulerJobs: cron.ScheduledTask[] | null = null;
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

export async function ollamaGenerate(
  topic: string,
  category: string,
  priorTopics: string[],
  logStage?: GenerationStageLogger,
) {
  const baseUrl = setting("OLLAMA_BASE_URL", "").replace(/\/$/, "");
  const model = setting("OLLAMA_MODEL", "");
  const proxyToken = process.env["OLLAMA_PROXY_TOKEN"]?.trim();
  if (!baseUrl || !model) {
    await logStage?.("Ollama request blocked: URL or model is not configured");
    throw new Error("Ollama is not configured. Set OLLAMA_BASE_URL and OLLAMA_MODEL.");
  }
  if (!proxyToken) {
    await logStage?.("Ollama request blocked: OLLAMA_PROXY_TOKEN is missing");
    throw new Error(
      "Ollama proxy authentication is not configured. Set OLLAMA_PROXY_TOKEN on the backend.",
    );
  }
  const payload = {
    model,
    stream: false,
    format: "json",
    options: { temperature: 0.55, num_ctx: 8192 },
    messages: [
      {
        role: "system",
        content:
          "You write careful, original, evergreen educational housing articles for Rylestate. Return only valid JSON. Never state rental statistics, property prices, market trends, mortgage rates, current events, laws, legal rules, deadlines, financial facts, or exact numerical requirements. Do not include digits, percentages, currency amounts, years, or external URLs. Do not present legal, tax, mortgage, or investment advice. Clearly label any hypothetical scenario as illustrative and assumption-based. No guaranteed savings or returns. Use Markdown with ## H2 and ### H3 headings, an introduction, detailed sections, practical tips, a conclusion, and 5 to 7 FAQs in the JSON field. Do not include an H1 in content because the page renders the title as H1. Aim for 1000 to 1300 article words.",
      },
      {
        role: "user",
        content: `Create a unique article. Category: ${category}. Topic: ${topic}. Avoid repeating these recent topics: ${priorTopics.join("; ")}. Contextual Rylestate routes may be linked only when useful and existing: /properties, /us-properties, /tools/rental-affordability-calculator, /tools/rental-yield-calculator, /tools/property-roi-calculator, /tools/mortgage-calculator, /rent-rewards, /articles. Return JSON with title, slug, content, excerpt, category, tags, metaTitle, metaDescription, keywords, featuredImageDescription, imageAlt, faqs [{question,answer}], sources [verified https URL]. Do not invent source URLs.`,
      },
    ],
  };
  let lastError: unknown;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      await logStage?.(`Ollama request started (attempt ${attempt})`);
      const response = await fetch(`${baseUrl}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${proxyToken}`,
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(300_000),
      });
      if (response.status === 401 || response.status === 403)
        throw new OllamaAuthenticationError(
          `Ollama proxy authentication failed (HTTP ${response.status}). Check OLLAMA_PROXY_TOKEN and proxy authorization configuration.`,
        );
      if (!response.ok) throw new Error(`Ollama returned HTTP ${response.status}.`);
      const envelope = (await response.json()) as { message?: { content?: unknown } };
      if (typeof envelope.message?.content !== "string" || !envelope.message.content.trim())
        throw new Error("Ollama returned no article content.");
      const article = validateGeneratedArticle(JSON.parse(envelope.message.content.trim()));
      await logStage?.(`Ollama request succeeded and response validated (attempt ${attempt})`);
      return article;
    } catch (error) {
      const safeMessage = safeErrorMessage(error);
      await logStage?.(`Ollama request failed (attempt ${attempt}): ${safeMessage}`);
      if (error instanceof OllamaAuthenticationError) throw error;
      lastError = error;
      if (attempt < 3) await new Promise((resolve) => setTimeout(resolve, attempt * 1500));
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Ollama article generation failed.");
}

export async function checkOllamaConnection(
  options: {
    env?: NodeJS.ProcessEnv;
    fetcher?: typeof fetch;
    now?: () => Date;
  } = {},
) {
  const env = options.env ?? process.env;
  const baseUrl = env["OLLAMA_BASE_URL"]?.trim().replace(/\/$/, "");
  const model = env["OLLAMA_MODEL"]?.trim();
  const token = env["OLLAMA_PROXY_TOKEN"]?.trim();
  const checkedAt = options.now?.() ?? new Date();
  const started = Date.now();
  const errorResult = (error: string) => ({
    ok: false as const,
    checkedAt,
    latencyMs: Date.now() - started,
    model: model || null,
    error: error.slice(0, 500),
  });
  if (!baseUrl) return errorResult("OLLAMA_BASE_URL is missing on the backend.");
  if (!model) return errorResult("OLLAMA_MODEL is missing on the backend.");
  if (!token) return errorResult("OLLAMA_PROXY_TOKEN is missing on the backend.");
  try {
    const response = await (options.fetcher ?? fetch)(`${baseUrl}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        model,
        stream: false,
        keep_alive: "0",
        options: { num_predict: 1 },
        messages: [{ role: "user", content: "Reply with OK." }],
      }),
      signal: AbortSignal.timeout(45_000),
    });
    if (response.status === 401 || response.status === 403)
      return errorResult(`Ollama proxy authentication failed (HTTP ${response.status}).`);
    if (!response.ok) return errorResult(`Ollama endpoint returned HTTP ${response.status}.`);
    const payload = (await response.json()) as { message?: { content?: unknown } };
    if (typeof payload.message?.content !== "string" || !payload.message.content.trim())
      return errorResult("Ollama returned an empty response to the connectivity check.");
    return {
      ok: true as const,
      checkedAt,
      latencyMs: Date.now() - started,
      model,
      error: null,
    };
  } catch (error) {
    let message = safeErrorMessage(error, 500);
    message = message.replaceAll(token, "[redacted]");
    return errorResult(`Ollama connection failed: ${message}`);
  }
}

async function chooseTopic(now: Date) {
  const history = await Blog.find({ status: { $in: ["published", "generating"] } })
    .sort({ createdAt: -1 })
    .limit(40)
    .select("title topicKey")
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
      return { category, topic, recentTopics: history.map((item) => item.title) };
    }
  }
  throw new Error("No sufficiently distinct blog topic is available from the current topic pool.");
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

function localDateTimeToInstant(date: string, time: string, timeZone: string) {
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
  if (!Number.isInteger(value) || value < 1 || value > 3)
    throw new Error("BLOG_DAILY_LIMIT must be an integer between 1 and 3.");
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

async function generateForSlotUnlocked(slotKey: string, createdBy?: string) {
  const scheduledKey = slotKey || undefined;
  if (scheduledKey) {
    const existing = await Blog.findOne({ scheduledKey }).lean();
    if (existing?.status === "published")
      return { skipped: true, reason: "slot-already-published", blog: existing };
  }
  const now = new Date();
  if ((await countPublishedBlogsToday(now)) >= dailyLimit()) {
    if (scheduledKey) return { skipped: true, reason: "daily-limit-reached" };
    throw new BlogDailyLimitReachedError(
      `The daily publishing limit of ${dailyLimit()} article(s) has been reached.`,
    );
  }
  console.info("[blog-automation] Topic selection started", { slotKey: scheduledKey ?? "manual" });
  const selected = await chooseTopic(now);
  console.info("[blog-automation] Topic selected", {
    slotKey: scheduledKey ?? "manual",
    category: selected.category,
    topic: selected.topic,
  });
  const key = topicKey(selected.topic);
  const draft = scheduledKey
    ? await Blog.findOneAndUpdate(
        { scheduledKey },
        {
          $set: {
            title: selected.topic,
            slug: `${safeSlug(selected.topic)}-${dateKey(now, setting("BLOG_TIMEZONE", "Asia/Kolkata"))}`,
            content: "Generation in progress.",
            excerpt: selected.topic,
            category: selected.category,
            metaTitle: selected.topic,
            metaDescription: selected.topic,
            imageAlt: selected.topic,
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
        status: "generating",
        topicKey: key,
        generationAttempts: 1,
        ...(createdBy ? { createdBy } : {}),
      });
  if (!draft) throw new Error("Could not reserve the blog generation slot.");
  await recordGenerationStage(
    draft._id,
    `Topic selected: ${selected.category} — ${selected.topic}`,
  );
  await recordGenerationStage(draft._id, "MongoDB generation record reserved");
  try {
    const article = await ollamaGenerate(
      selected.topic,
      selected.category,
      selected.recentTopics,
      (stage) => recordGenerationStage(draft._id, stage),
    );
    const duplicate = await Blog.findOne({
      _id: { $ne: draft._id },
      status: "published",
      $or: [{ slug: article.slug }, { topicKey: topicKey(article.title) }],
    }).lean();
    const similar = await Blog.find({ _id: { $ne: draft._id }, status: "published" })
      .sort({ publishedAt: -1 })
      .limit(40)
      .select("title topicKey")
      .lean();
    if (duplicate || hasSimilarPublishedTopic(article.title, similar))
      throw new Error(
        "Generated article duplicates or closely resembles a published topic or URL.",
      );
    await recordGenerationStage(draft._id, "Existing blog duplicate and topic checks passed");
    await recordGenerationStage(draft._id, "Article content validation passed");
    const publishedSlug = scheduledKey
      ? `${article.slug}-${dateKey(now, setting("BLOG_TIMEZONE", "Asia/Kolkata"))}`
      : article.slug;
    const canonicalUrl = `https://rylestate.com/articles/${publishedSlug}`;
    const publishedAt = new Date();
    const blog = await Blog.findByIdAndUpdate(
      draft._id,
      {
        $set: {
          ...article,
          content: withInternalLinks(article.content, article.category),
          schema: {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: article.title,
            description: article.excerpt,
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
          status: "published",
          publishedAt,
          generationMethod: `ollama:${setting("OLLAMA_MODEL", "llama3.1:8b")}`,
          generationError: null,
          githubCommitStatus: "pending",
          githubCommitAttempts: 0,
          githubCommitPath: `src/content/blogs/${publishedSlug}.md`,
          githubCommitError: null,
          githubNextAttemptAt: null,
          githubCommitSha: null,
          githubCommitUrl: null,
          githubCommittedAt: null,
        },
        $push: { generationLog: `${publishedAt.toISOString()} validated and published` },
      },
      { new: true, runValidators: true },
    ).lean();
    if (!blog) throw new Error("Published blog record could not be loaded after save.");
    await recordGenerationStage(blog._id, "MongoDB save and publishing complete");
    console.info("[blog-automation] Article generated and published", {
      blogId: String(blog._id),
      slug: blog.slug,
      scheduledKey,
    });
    try {
      const github = await syncPublishedBlogToGitHub(String(blog._id));
      if (github.status === "committed") {
        console.info("[blog-automation] GitHub publishing complete", {
          blogId: String(blog._id),
          sha: github.sha,
          url: github.url,
        });
      } else if (github.status === "failed") {
        console.error("[blog-automation] GitHub publishing failed; queued for retry", {
          blogId: String(blog._id),
          error: github.error,
        });
      }
    } catch (githubError) {
      const githubMessage = safeErrorMessage(githubError, 700);
      console.error("[blog-automation] GitHub sync deferred to retry worker", {
        blogId: String(blog._id),
        error: githubMessage,
      });
    }
    let finalBlog = blog;
    try {
      finalBlog = (await Blog.findById(blog._id).lean()) ?? blog;
    } catch {
      // Publishing is already durable; the GitHub retry worker can recover status later.
    }
    console.info("[blog-automation] MongoDB save and publishing complete", {
      blogId: String(blog._id),
      title: blog.title,
      slug: blog.slug,
      status: blog.status,
    });
    return { skipped: false, blog: finalBlog ?? blog };
  } catch (error) {
    const message = safeErrorMessage(error, 900);
    await Blog.updateOne(
      { _id: draft._id },
      {
        $set: { status: "failed", generationError: message },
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

async function runTrackedScheduledSlot(scheduledKey: string) {
  const scheduledAt = scheduledInstant(scheduledKey);
  const prior = await BlogAutomationRun.findOne({ scheduledKey }).lean();
  if (prior?.status === "published")
    return { skipped: true, reason: "slot-already-published" as const };
  if (prior?.status === "failed" && (prior.attempts ?? 0) >= 6)
    return { skipped: true, reason: "retry-limit-reached" as const };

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
      },
      $inc: { attempts: 1 },
    },
    { upsert: true, new: true },
  );
  try {
    if (!setting("OLLAMA_BASE_URL", ""))
      throw new Error("OLLAMA_BASE_URL is missing on the backend.");
    if (!setting("OLLAMA_MODEL", "")) throw new Error("OLLAMA_MODEL is missing on the backend.");
    if (!process.env["OLLAMA_PROXY_TOKEN"]?.trim())
      throw new Error("OLLAMA_PROXY_TOKEN is missing on the backend.");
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
    await BlogAutomationRun.updateOne(
      { scheduledKey },
      { $set: { status: "failed", finishedAt: new Date(), error: message, skipReason: null } },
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
  const leaseKey = `blog-generation-${scheduledKey}`;
  const owner = await acquireLease(leaseKey);
  if (!owner) return { skipped: true, reason: "slot-locked-or-complete" };
  try {
    return await runTrackedScheduledSlot(scheduledKey);
  } finally {
    await JobLease.updateOne(
      { _id: leaseKey, owner },
      { $set: { lockedUntil: new Date(0) }, $unset: { owner: 1 } },
    );
  }
}

async function processDueSlots() {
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
  for (const time of times.filter((slot) => slot <= currentTime)) {
    const scheduledKey = `${today}:${time}`;
    const [state, execution] = await Promise.all([
      Blog.findOne({ scheduledKey }).select("status generationAttempts updatedAt").lean(),
      BlogAutomationRun.findOne({ scheduledKey }).lean(),
    ]);
    if (state?.status === "published" || execution?.status === "published") {
      if (!execution && state) {
        const publishedBlog = await Blog.findOne({ scheduledKey }).lean();
        if (publishedBlog)
          await BlogAutomationRun.findOneAndUpdate(
            { scheduledKey },
            {
              $set: {
                scheduledAt: scheduledInstant(scheduledKey),
                status: "published",
                finishedAt: publishedBlog.publishedAt ?? new Date(),
                blogId: publishedBlog._id,
                blogSlug: publishedBlog.slug,
                githubCommitStatus: publishedBlog.githubCommitStatus,
                githubCommitSha: publishedBlog.githubCommitSha,
                githubCommitUrl: publishedBlog.githubCommitUrl,
              },
            },
            { upsert: true, new: true },
          );
      }
      continue;
    }
    if (
      execution?.skipReason === "daily-limit-reached" ||
      (execution?.status === "failed" && (execution.attempts ?? 0) >= 6) ||
      (state?.status === "failed" && (state.generationAttempts ?? 0) >= 6)
    )
      continue;
    if (state?.status === "generating" && Date.now() - state.updatedAt.getTime() < 15 * 60_000)
      continue;
    if (
      execution?.status === "running" &&
      execution.startedAt &&
      Date.now() - execution.startedAt.getTime() < 15 * 60_000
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

export async function startBlogAutomation() {
  if (activeSchedulerJobs) {
    console.warn("[blog-automation] Scheduler already started; duplicate initialization ignored.");
    return activeSchedulerJobs;
  }
  const times = setting("BLOG_SCHEDULE_TIMES", "09:00,14:00,19:00")
    .split(",")
    .map((value) => value.trim());
  const timeZone = setting("BLOG_TIMEZONE", "Asia/Kolkata");
  dailyLimit();
  if (times.length !== 3 || new Set(times).size !== 3)
    throw new Error("Configure exactly three unique BLOG_SCHEDULE_TIMES.");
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
  const jobs = times.map((time) => {
    const [hour = "0", minute = "0"] = time.split(":");
    const task = cron.schedule(
      `${minute} ${hour} * * *`,
      () => {
        void generateScheduledBlog().catch((error) =>
          console.error("[blog-automation] Scheduled execution error", safeErrorMessage(error)),
        );
      },
      { timezone: timeZone, noOverlap: true },
    );
    return task;
  });
  jobs.push(
    cron.schedule(
      "*/10 * * * *",
      () => {
        void processDueSlots().catch((error) =>
          console.error(
            "[blog-automation] Scheduled slot recovery failed",
            safeErrorMessage(error),
          ),
        );
      },
      { timezone: timeZone, noOverlap: true },
    ),
    cron.schedule(
      "*/10 * * * *",
      () => {
        void processPendingBlogGithubCommits().catch((error) =>
          console.error(
            "[blog-automation] GitHub commit retry worker failed",
            error instanceof Error ? safeErrorMessage(error) : "Unknown error",
          ),
        );
      },
      { timezone: timeZone, noOverlap: true },
    ),
  );
  void processDueSlots().catch((error) =>
    console.error("[blog-automation] Startup recovery failed", safeErrorMessage(error)),
  );
  void processPendingBlogGithubCommits().catch((error) =>
    console.error(
      "[blog-automation] GitHub startup retry failed",
      error instanceof Error ? safeErrorMessage(error) : "Unknown error",
    ),
  );
  console.info("[blog-automation] Scheduler started", {
    times,
    timeZone,
    model: setting("OLLAMA_MODEL", "not configured"),
    ollamaConfigured: Boolean(
      setting("OLLAMA_BASE_URL", "") &&
      setting("OLLAMA_MODEL", "") &&
      process.env["OLLAMA_PROXY_TOKEN"]?.trim(),
    ),
    githubConfigured: isGitHubConfigured(),
  });
  activeSchedulerJobs = jobs;
  schedulerStartedAt = new Date();
  return activeSchedulerJobs;
}

export const blogAutomationCategories = categories;
