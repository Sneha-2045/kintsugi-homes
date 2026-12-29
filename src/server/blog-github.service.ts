import { randomUUID } from "node:crypto";
import { Blog, BlogAutomationRun, JobLease } from "./models.ts";
import { connectMongo } from "./mongo.ts";

type GitHubBlog = {
  _id: unknown;
  status: string;
  title: string;
  slug: string;
  excerpt: string;
  metaDescription: string;
  metaTitle?: string;
  keywords?: string[];
  category: string;
  publishedAt?: Date | string;
  content: string;
  featuredImage?: string;
  featuredImageDescription?: string;
  imageAlt?: string;
  featuredImageAttribution?: {
    provider: string;
    photographer: string;
    photographerUrl: string;
    sourceUrl: string;
    license: string;
    licenseUrl: string;
  } | null;
  scheduledKey?: string;
  githubCommitStatus?: string;
  githubCommitAttempts?: number;
  githubNextAttemptAt?: Date;
};

export type GitHubCommitResult = { path: string; sha: string; url: string };
type GitHubConfig = { token: string; owner: string; repo: string; branch: string };
type BlogUpdate = (id: unknown, update: Record<string, unknown>) => Promise<unknown>;
type CommitFile = (blog: GitHubBlog) => Promise<GitHubCommitResult>;

function safeGitHubError(error: unknown) {
  let message = error instanceof Error ? error.message : "Unknown GitHub error.";
  for (const name of ["GITHUB_TOKEN", "GEMINI_API_KEY", "OLLAMA_PROXY_TOKEN"]) {
    const token = process.env[name]?.trim();
    if (token) message = message.replaceAll(token, "[redacted]");
  }
  return message.replace(/Bearer\s+\S+/gi, "Bearer [redacted]").slice(0, 700);
}

function githubConfig(env: NodeJS.ProcessEnv = process.env): GitHubConfig {
  const token = env["GITHUB_TOKEN"]?.trim();
  const owner = env["GITHUB_OWNER"]?.trim();
  const repo = env["GITHUB_REPO"]?.trim();
  const branch = env["GITHUB_BRANCH"]?.trim();
  if (!token || !owner || !repo || !branch)
    throw new Error(
      "GitHub sync is not configured. Set GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO, and GITHUB_BRANCH.",
    );
  return { token, owner, repo, branch };
}

export function isGitHubConfigured(env: NodeJS.ProcessEnv = process.env) {
  return Boolean(
    env["GITHUB_TOKEN"]?.trim() &&
    env["GITHUB_OWNER"]?.trim() &&
    env["GITHUB_REPO"]?.trim() &&
    env["GITHUB_BRANCH"]?.trim(),
  );
}

function yamlString(value: string) {
  return JSON.stringify(value);
}

export function buildBlogMarkdownFile(blog: GitHubBlog) {
  if (typeof blog.featuredImage !== "string" || !/^https:\/\//i.test(blog.featuredImage))
    throw new Error(
      "Published blog must have a public HTTPS featured image before GitHub synchronization.",
    );
  if (typeof blog.imageAlt !== "string" || !blog.imageAlt.trim())
    throw new Error(
      "Published blog must have featured image alt text before GitHub synchronization.",
    );
  const publishedDate = blog.publishedAt
    ? new Date(blog.publishedAt).toISOString().slice(0, 10)
    : new Date().toISOString().slice(0, 10);
  const canonicalUrl = `https://rylestate.com/articles/${encodeURIComponent(blog.slug)}`;
  const keywords = (blog.keywords ?? []).map((keyword) => `  - ${yamlString(keyword)}`);
  const readMinutes = Math.max(
    1,
    Math.ceil(blog.content.split(/\s+/).filter(Boolean).length / 220),
  );
  return [
    "---",
    "order: 0",
    `title: ${yamlString(blog.title)}`,
    `metaTitle: ${yamlString(blog.metaTitle || blog.title)}`,
    `slug: ${yamlString(blog.slug)}`,
    `description: ${yamlString(blog.metaDescription || blog.excerpt)}`,
    "keywords:",
    ...(keywords.length ? keywords : ['  - ""']),
    `publishedAt: ${yamlString(publishedDate)}`,
    `canonicalUrl: ${yamlString(canonicalUrl)}`,
    `category: ${yamlString(blog.category)}`,
    `excerpt: ${yamlString(blog.excerpt)}`,
    `image: ${yamlString(blog.featuredImage)}`,
    `imageAlt: ${yamlString(blog.imageAlt)}`,
    `featuredImageDescription: ${yamlString(blog.featuredImageDescription || "")}`,
    `featuredImageAttribution: ${yamlString(JSON.stringify(blog.featuredImageAttribution ?? null))}`,
    `readMinutes: ${readMinutes}`,
    "---",
    "",
    blog.content.trim(),
    "",
  ].join("\n");
}

function githubHeaders(token: string): HeadersInit {
  return {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
}

function githubBase(owner: string, repo: string) {
  return `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
}

function fileApiUrl(config: GitHubConfig, path: string) {
  const encodedPath = path.split("/").map(encodeURIComponent).join("/");
  return `${githubBase(config.owner, config.repo)}/contents/${encodedPath}?ref=${encodeURIComponent(config.branch)}`;
}

async function recoverExistingCommit(
  config: GitHubConfig,
  path: string,
  expectedContent: string,
  fetcher: typeof fetch,
): Promise<GitHubCommitResult | null> {
  const fileResponse = await fetcher(fileApiUrl(config, path), {
    headers: githubHeaders(config.token),
    signal: AbortSignal.timeout(20_000),
  });
  if (fileResponse.status === 404) return null;
  if (!fileResponse.ok) throw new Error(`GitHub file lookup returned HTTP ${fileResponse.status}.`);
  const file = (await fileResponse.json()) as { content?: unknown; encoding?: unknown };
  if (typeof file.content !== "string" || file.encoding !== "base64")
    throw new Error("GitHub returned an unreadable blog file.");
  const existingContent = Buffer.from(file.content.replace(/\s/g, ""), "base64").toString("utf8");
  if (existingContent !== expectedContent)
    throw new Error(
      `GitHub path ${path} already exists with different content; refusing to overwrite it.`,
    );

  const commitsUrl = `${githubBase(config.owner, config.repo)}/commits?path=${encodeURIComponent(path)}&per_page=1&sha=${encodeURIComponent(config.branch)}`;
  const commitResponse = await fetcher(commitsUrl, {
    headers: githubHeaders(config.token),
    signal: AbortSignal.timeout(20_000),
  });
  if (!commitResponse.ok)
    throw new Error(`GitHub commit lookup returned HTTP ${commitResponse.status}.`);
  const commits = (await commitResponse.json()) as Array<{
    sha?: unknown;
    html_url?: unknown;
  }>;
  const commit = commits[0];
  if (typeof commit?.sha !== "string" || typeof commit.html_url !== "string")
    throw new Error("GitHub did not return commit details for the existing blog file.");
  return { path, sha: commit.sha, url: commit.html_url };
}

export async function commitBlogMarkdownToGitHub(
  blog: GitHubBlog,
  options: {
    env?: NodeJS.ProcessEnv;
    fetcher?: typeof fetch;
  } = {},
): Promise<GitHubCommitResult> {
  const config = githubConfig(options.env);
  const fetcher = options.fetcher ?? fetch;
  const path = `src/content/blogs/${blog.slug}.md`;
  const content = buildBlogMarkdownFile(blog);
  const existing = await recoverExistingCommit(config, path, content, fetcher);
  if (existing) return existing;

  const url = fileApiUrl(config, path).split("?")[0]!;
  const commitMessage = `Add automated blog: ${blog.title.replace(/[\r\n]+/g, " ").slice(0, 150)}`;
  const response = await fetcher(url, {
    method: "PUT",
    headers: githubHeaders(config.token),
    body: JSON.stringify({
      message: commitMessage,
      content: Buffer.from(content, "utf8").toString("base64"),
      branch: config.branch,
    }),
    signal: AbortSignal.timeout(30_000),
  });
  if (response.status === 409 || response.status === 422) {
    const raced = await recoverExistingCommit(config, path, content, fetcher);
    if (raced) return raced;
  }
  if (!response.ok) throw new Error(`GitHub file commit returned HTTP ${response.status}.`);
  const result = (await response.json()) as {
    commit?: { sha?: unknown; html_url?: unknown };
  };
  if (typeof result.commit?.sha !== "string" || typeof result.commit.html_url !== "string")
    throw new Error("GitHub committed the file but returned no commit details.");
  return { path, sha: result.commit.sha, url: result.commit.html_url };
}

export function nextGitHubRetryAt(attempt: number, now = new Date()) {
  const delayMinutes = Math.min(5 * 2 ** Math.max(0, attempt - 1), 360);
  return new Date(now.getTime() + delayMinutes * 60_000);
}

export async function runGitHubCommitForPublishedBlog(
  blog: GitHubBlog,
  dependencies: {
    updateBlog: BlogUpdate;
    commitFile: CommitFile;
    now?: () => Date;
  },
) {
  if (blog.status !== "published")
    throw new Error("Only published blogs can be committed to GitHub.");
  if (blog.githubCommitStatus === "committed")
    return { status: "committed" as const, sha: undefined, url: undefined, error: undefined };
  const now = dependencies.now?.() ?? new Date();
  const attempts = (blog.githubCommitAttempts ?? 0) + 1;
  await dependencies.updateBlog(blog._id, {
    $set: {
      // Keep interrupted requests eligible for recovery after their per-blog lease expires.
      githubCommitStatus: "pending",
      githubCommitAttempts: attempts,
      githubCommitLastAttemptAt: now,
      githubCommitError: null,
    },
    $push: { generationLog: `${now.toISOString()} GitHub commit attempt ${attempts} started` },
  });
  try {
    const commit = await dependencies.commitFile(blog);
    await dependencies.updateBlog(blog._id, {
      $set: {
        githubCommitStatus: "committed",
        githubCommitSha: commit.sha,
        githubCommitUrl: commit.url,
        githubCommitPath: commit.path,
        githubCommitError: null,
        githubNextAttemptAt: null,
        githubCommittedAt: now,
      },
      $push: { generationLog: `${now.toISOString()} GitHub commit created: ${commit.sha}` },
    });
    return { status: "committed" as const, ...commit, error: undefined };
  } catch (error) {
    const message = safeGitHubError(error);
    const nextAttemptAt = nextGitHubRetryAt(attempts, now);
    await dependencies.updateBlog(blog._id, {
      $set: {
        githubCommitStatus: "failed",
        githubCommitError: message,
        githubNextAttemptAt: nextAttemptAt,
      },
      $push: { generationLog: `${now.toISOString()} GitHub commit failed: ${message}` },
    });
    return { status: "failed" as const, error: message, nextAttemptAt };
  }
}

async function acquireGithubLease(key: string) {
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
  } catch {
    return null;
  }
}

export async function syncPublishedBlogToGitHub(
  blogId: string,
  options: { allowPrepublication?: boolean } = {},
) {
  await connectMongo();
  const leaseKey = `blog-github-commit-${blogId}`;
  const owner = await acquireGithubLease(leaseKey);
  if (!owner) return { status: "busy" as const };
  try {
    const blog = (await Blog.findById(blogId).lean()) as GitHubBlog | null;
    if (!blog) return { status: "missing" as const };
    if (
      blog.status !== "published" &&
      !(options.allowPrepublication && blog.status === "generating")
    )
      return { status: "not-published" as const };
    const commitRecord = blog.status === "published" ? blog : { ...blog, status: "published" };
    const result = await runGitHubCommitForPublishedBlog(commitRecord, {
      updateBlog: (id, update) => Blog.updateOne({ _id: id }, update),
      commitFile: (record) => commitBlogMarkdownToGitHub(record),
    });
    if (
      !options.allowPrepublication &&
      blog.scheduledKey &&
      (result.status === "committed" || result.status === "failed")
    ) {
      await BlogAutomationRun.updateOne(
        { scheduledKey: blog.scheduledKey },
        {
          $set: {
            status: "published",
            githubCommitStatus: result.status,
            githubCommitSha: result.status === "committed" ? result.sha : null,
            githubCommitUrl: result.status === "committed" ? result.url : null,
            error: result.status === "failed" ? result.error : null,
            finishedAt: new Date(),
          },
        },
      );
    }
    return result;
  } finally {
    await JobLease.updateOne(
      { _id: leaseKey, owner },
      { $set: { lockedUntil: new Date(0) }, $unset: { owner: 1 } },
    );
  }
}

export async function processPendingBlogGithubCommits(now = new Date()) {
  if (!isGitHubConfigured()) return { skipped: true, reason: "github-not-configured" };
  await connectMongo();
  const workerLeaseKey = "blog-github-sync-worker";
  const owner = await acquireGithubLease(workerLeaseKey);
  if (!owner) return { skipped: true, reason: "worker-already-running" };
  try {
    const blogs = await Blog.find({
      status: "published",
      $or: [
        {
          githubCommitStatus: { $in: ["pending", "failed"] },
          $or: [
            { githubNextAttemptAt: { $exists: false } },
            { githubNextAttemptAt: null },
            { githubNextAttemptAt: { $lte: now } },
          ],
        },
        {
          githubCommitStatus: "committing",
          githubCommitLastAttemptAt: { $lte: new Date(now.getTime() - 20 * 60_000) },
        },
      ],
    })
      .sort({ publishedAt: 1 })
      .limit(10)
      .select("_id")
      .lean();
    const results = [];
    for (const blog of blogs) results.push(await syncPublishedBlogToGitHub(String(blog._id)));
    return { skipped: false, processed: results.length, results };
  } finally {
    await JobLease.updateOne(
      { _id: workerLeaseKey, owner },
      { $set: { lockedUntil: new Date(0) }, $unset: { owner: 1 } },
    );
  }
}
