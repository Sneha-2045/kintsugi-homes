import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildBlogMarkdownFile,
  commitBlogMarkdownToGitHub,
  nextGitHubRetryAt,
  runGitHubCommitForPublishedBlog,
} from "./blog-github.service.ts";
import { getScheduledBlogSlot } from "./blog-automation.service.ts";

const sampleBlog = {
  _id: "blog-1",
  status: "published",
  title: "A Practical Rental Guide",
  slug: "a-practical-rental-guide",
  excerpt: "A useful guide to comparing rental choices.",
  metaDescription: "A practical guide to compare rental choices with clear information.",
  metaTitle: "A Practical Rental Guide | Rylestate",
  keywords: ["rental guide", "housing"],
  category: "Renting Guides",
  publishedAt: new Date("2026-12-17T03:30:00Z"),
  content: "# Rental guide\n\nCompare the written details carefully.",
  featuredImage: "https://res.cloudinary.com/test-cloud/image/upload/rylestate/blog/blog-1.webp",
  featuredImageDescription: "A renter comparing home details in a bright living space.",
  imageAlt: "A renter comparing home details in a bright living space.",
  featuredImageAttribution: {
    provider: "Pexels",
    photographer: "A. Photographer",
    photographerUrl: "https://www.pexels.com/@a-photographer/",
    sourceUrl: "https://www.pexels.com/photo/sample-home-123/",
    license: "Pexels License",
    licenseUrl: "https://www.pexels.com/license/",
  },
};

test("scheduled slots use the Asia/Kolkata wall clock at all three times", () => {
  assert.equal(getScheduledBlogSlot(new Date("2026-12-17T03:30:00.000Z")), "2026-12-17:09:00");
  assert.equal(getScheduledBlogSlot(new Date("2026-12-17T08:30:00.000Z")), "2026-12-17:14:00");
  assert.equal(getScheduledBlogSlot(new Date("2026-12-17T13:30:00.000Z")), "2026-12-17:19:00");
  assert.equal(getScheduledBlogSlot(new Date("2026-12-17T03:29:00.000Z")), null);
});

test("GitHub Markdown includes SEO and existing static blog frontmatter", () => {
  const content = buildBlogMarkdownFile(sampleBlog);
  for (const field of [
    "title:",
    "slug:",
    "description:",
    "keywords:",
    "publishedAt:",
    "canonicalUrl:",
    "order:",
    "image:",
    "imageAlt:",
    "featuredImageDescription:",
    "featuredImageAttribution:",
    "readMinutes:",
  ])
    assert.ok(content.includes(field));
  assert.ok(content.includes(sampleBlog.content));
  assert.ok(content.includes(sampleBlog.featuredImage));
  assert.ok(content.includes(sampleBlog.imageAlt));
  assert.ok(content.includes("A. Photographer"));
  assert.ok(content.includes(sampleBlog.featuredImageAttribution.sourceUrl));
});

test("GitHub Markdown refuses missing or non-HTTPS images", () => {
  const withoutImage = { ...sampleBlog } as Record<string, unknown>;
  delete withoutImage["featuredImage"];
  assert.throws(
    () => buildBlogMarkdownFile(withoutImage as Parameters<typeof buildBlogMarkdownFile>[0]),
    /public HTTPS featured image/,
  );
  assert.throws(
    () => buildBlogMarkdownFile({ ...sampleBlog, featuredImage: "/image.webp" }),
    /public HTTPS featured image/,
  );
});

test("GitHub sync creates a new file and one commit with a meaningful message", async () => {
  const calls: Array<{
    method: string;
    url: string;
    body?: string;
    authorization?: string | null;
  }> = [];
  const fetcher = (async (input, init) => {
    const method = init?.method ?? "GET";
    calls.push({
      method,
      url: String(input),
      ...(typeof init?.body === "string" ? { body: init.body } : {}),
      authorization: new Headers(init?.headers).get("Authorization"),
    });
    if (method === "GET") return new Response("Not found", { status: 404 });
    return Response.json({
      commit: {
        sha: "commit-sha",
        html_url: "https://github.com/Sneha-2045/kintsugi-homes/commit/commit-sha",
      },
    });
  }) as typeof fetch;
  const env = {
    GITHUB_TOKEN: "test-token",
    GITHUB_OWNER: "Sneha-2045",
    GITHUB_REPO: "kintsugi-homes",
    GITHUB_BRANCH: "main",
  } as NodeJS.ProcessEnv;
  const result = await commitBlogMarkdownToGitHub(sampleBlog, { env, fetcher });
  assert.equal(result.sha, "commit-sha");
  assert.equal(result.path, "src/content/blogs/a-practical-rental-guide.md");
  assert.equal(calls.length, 2);
  assert.equal(calls[1]?.method, "PUT");
  assert.equal(calls[0]?.authorization, "Bearer test-token");
  const payload = JSON.parse(calls[1]?.body ?? "{}") as {
    message: string;
    branch: string;
    sha?: string;
  };
  assert.equal(payload.message, "Add automated blog: A Practical Rental Guide");
  assert.equal(payload.branch, "main");
  assert.equal(payload.sha, undefined);
  assert.equal(calls[0]?.url.includes("test-token"), false);
});

test("GitHub retry recognizes the identical file and recovers its prior commit without another write", async () => {
  const expected = buildBlogMarkdownFile(sampleBlog);
  const encoded = Buffer.from(expected).toString("base64");
  let putRequests = 0;
  const fetcher = (async (input, init) => {
    const url = String(input);
    if (init?.method === "PUT") {
      putRequests += 1;
      throw new Error("retry must not write an existing file");
    }
    if (url.includes("/contents/")) return Response.json({ content: encoded, encoding: "base64" });
    return Response.json([
      { sha: "recovered-sha", html_url: "https://github.com/commit/recovered-sha" },
    ]);
  }) as typeof fetch;
  const result = await commitBlogMarkdownToGitHub(sampleBlog, {
    env: {
      GITHUB_TOKEN: "test-token",
      GITHUB_OWNER: "Sneha-2045",
      GITHUB_REPO: "kintsugi-homes",
      GITHUB_BRANCH: "main",
    } as NodeJS.ProcessEnv,
    fetcher,
  });
  assert.equal(result.sha, "recovered-sha");
  assert.equal(putRequests, 0);
});

test("different existing GitHub content is never overwritten", async () => {
  const fetcher = (async () =>
    Response.json({
      content: Buffer.from("unrelated article").toString("base64"),
      encoding: "base64",
    })) as typeof fetch;
  await assert.rejects(
    commitBlogMarkdownToGitHub(sampleBlog, {
      env: {
        GITHUB_TOKEN: "test-token",
        GITHUB_OWNER: "Sneha-2045",
        GITHUB_REPO: "kintsugi-homes",
        GITHUB_BRANCH: "main",
      } as NodeJS.ProcessEnv,
      fetcher,
    }),
    /refusing to overwrite/,
  );
});

test("published blog commit failures are stored and retried without regenerating content", async () => {
  const updates: Record<string, unknown>[] = [];
  const now = new Date("2026-12-17T10:00:00.000Z");
  const failed = await runGitHubCommitForPublishedBlog(sampleBlog, {
    now: () => now,
    updateBlog: async (_id, update) => void updates.push(update),
    commitFile: async () => {
      throw new Error("GitHub unavailable");
    },
  });
  assert.equal(failed.status, "failed");
  assert.equal(updates.length, 2);
  assert.equal(
    (updates[0]?.["$set"] as Record<string, unknown>)?.["githubCommitStatus"],
    "pending",
  );
  assert.equal((updates[1]?.["$set"] as Record<string, unknown>)?.["githubCommitStatus"], "failed");
  assert.equal(
    ((updates[1]?.["$set"] as Record<string, unknown>)?.["githubNextAttemptAt"] as Date).getTime(),
    nextGitHubRetryAt(1, now).getTime(),
  );

  const retryUpdates: Record<string, unknown>[] = [];
  const retried = await runGitHubCommitForPublishedBlog(
    { ...sampleBlog, githubCommitStatus: "failed", githubCommitAttempts: 1 },
    {
      now: () => new Date(now.getTime() + 5 * 60_000),
      updateBlog: async (_id, update) => void retryUpdates.push(update),
      commitFile: async () => ({
        path: "src/content/blogs/a-practical-rental-guide.md",
        sha: "retry-sha",
        url: "https://github.com/commit/retry-sha",
      }),
    },
  );
  assert.equal(retried.status, "committed");
  assert.equal(retryUpdates.length, 2);
  assert.equal(
    (retryUpdates[1]?.["$set"] as Record<string, unknown>)?.["githubCommitSha"],
    "retry-sha",
  );
});

test("GitHub publishing refuses to commit a draft blog", async () => {
  let commitCalls = 0;
  await assert.rejects(
    runGitHubCommitForPublishedBlog(
      { ...sampleBlog, status: "draft" },
      {
        updateBlog: async () => undefined,
        commitFile: async () => {
          commitCalls += 1;
          return { path: "", sha: "", url: "" };
        },
      },
    ),
    /Only published blogs/,
  );
  assert.equal(commitCalls, 0);
});
