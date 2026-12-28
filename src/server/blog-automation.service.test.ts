import assert from "node:assert/strict";
import { test } from "node:test";
import {
  assertRequiredBlogSchedule,
  assertDailyPublicationCapacity,
  assertPublishableBlogImage,
  checkOllamaConnection,
  getNextScheduledBlogAt,
  hasSimilarPublishedTopic,
  BlogDailyLimitReachedError,
  ollamaGenerate,
  validateGeneratedArticle,
} from "./blog-automation.service.ts";
import { BlogAutomationRun } from "./models.ts";

const longArticle = Array.from(
  { length: 30 },
  (_, index) =>
    `This educational section explains how to compare housing information carefully. Use written records, note assumptions, ask clear questions, and verify details directly with the relevant provider. Examples should be treated as illustrations rather than a prediction or guarantee.`,
).join(" ");

function validDraft() {
  return {
    title: "How to Compare Rental Listings Carefully",
    slug: "compare-rental-listings-carefully",
    content: `A short introduction for renters who want an organized comparison.\n\n## Compare the full listing\n\n### Check the written details\n\n${longArticle}\n\n## Conclusion\n\nReview source documents and ask for clarification.`,
    excerpt: "A practical way to compare listing details, costs, and questions before you apply.",
    category: "Renting Guides",
    tags: ["renting", "listings"],
    metaTitle: "Compare Rental Listings | Rylestate",
    metaDescription:
      "Use a clear checklist to compare rental listing details before making a decision.",
    keywords: ["rental listings", "renter checklist"],
    featuredImageDescription: "A renter reviewing a property listing and checklist at a desk.",
    imageAlt: "Renter comparing property listing details on a laptop.",
    faqs: Array.from({ length: 5 }, (_, index) => ({
      question: `Question ${index + 1}?`,
      answer: "Check the written information with the listing source and ask for clarification.",
    })),
    sources: [],
  };
}

test("generated articles pass the required content and metadata checks", () => {
  const article = validateGeneratedArticle(validDraft());
  assert.equal(article.slug, "compare-rental-listings-carefully");
  assert.equal(article.faqs.length, 5);
  assert.equal(article.category, "Renting Guides");
});

test("generated article validation blocks missing FAQs and malformed section hierarchy", () => {
  const noFaqs = validDraft();
  noFaqs.faqs = [];
  assert.throws(() => validateGeneratedArticle(noFaqs), /5 to 7 FAQs/);
  const noH3 = validDraft();
  noH3.content = noH3.content.replace(
    "### Check the written details",
    "#### Check the written details",
  );
  assert.throws(() => validateGeneratedArticle(noH3), /H2\/H3/);
});

test("topic selection duplicate guard rejects a previously published close topic", () => {
  assert.equal(
    hasSimilarPublishedTopic("How to Compare Rental Listings Before Applying", [
      { title: "How to Compare Rental Listings Before You Apply" },
    ]),
    true,
  );
  assert.equal(
    hasSimilarPublishedTopic("How to Compare Rental Listings Before Applying", [
      { title: "Mortgage questions for first-time homebuyers" },
    ]),
    false,
  );
});

test("manual and scheduled publishing honor the configured daily cap", () => {
  assert.doesNotThrow(() => assertDailyPublicationCapacity(1, 2, 3));
  assert.throws(
    () => assertDailyPublicationCapacity(2, 2, 3),
    (error: unknown) => error instanceof BlogDailyLimitReachedError,
  );
});

test("production schedule configuration remains three daily IST slots with a cap of three", () => {
  assert.doesNotThrow(() =>
    assertRequiredBlogSchedule("Asia/Kolkata", ["09:00", "14:00", "19:00"], 3),
  );
  assert.throws(
    () => assertRequiredBlogSchedule("UTC", ["09:00", "14:00", "19:00"], 3),
    /Asia\/Kolkata/,
  );
  assert.throws(
    () => assertRequiredBlogSchedule("Asia/Kolkata", ["09:00", "14:00", "20:00"], 3),
    /09:00,14:00,19:00/,
  );
  assert.throws(
    () => assertRequiredBlogSchedule("Asia/Kolkata", ["09:00", "14:00", "19:00"], 2),
    /must be 3/,
  );
});

test("publication requires a public HTTPS image and descriptive alt text", () => {
  assert.doesNotThrow(() =>
    assertPublishableBlogImage({
      url: "https://res.cloudinary.com/demo/image.webp",
      altText: "A bright rental home with a covered porch.",
    }),
  );
  assert.throws(
    () => assertPublishableBlogImage({ url: "/images/house-placeholder.svg", altText: "A home" }),
    /public HTTPS featured image/,
  );
  assert.throws(
    () =>
      assertPublishableBlogImage({
        url: "https://res.cloudinary.com/demo/image.webp",
        altText: "  ",
      }),
    /public HTTPS featured image/,
  );
});

test("next scheduled run reports the next Asia/Kolkata wall-clock slot", () => {
  const now = new Date("2026-12-18T03:30:00.000Z"); // 09:00 IST
  assert.equal(getNextScheduledBlogAt(now)?.toISOString(), "2026-12-18T08:30:00.000Z");
});

test("readiness checks the model listing without inference", async () => {
  const result = await checkOllamaConnection({
    env: {
      OLLAMA_BASE_URL: "https://ollama.example/",
      OLLAMA_MODEL: "llama3.1:8b",
      OLLAMA_PROXY_TOKEN: "test-token",
    },
    fetcher: (async (input, init) => {
      assert.equal(String(input), "https://ollama.example/api/tags");
      assert.equal(init?.method, "GET");
      return Response.json({ models: [{ name: "llama3.1:8b" }] });
    }) as typeof fetch,
  });
  assert.equal(result.status, "ready");
  assert.equal(result.ok, true);
});

test("readiness distinguishes missing models, invalid responses and network failures", async () => {
  const env = {
    OLLAMA_BASE_URL: "https://ollama.example",
    OLLAMA_MODEL: "llama3.1:8b",
    OLLAMA_PROXY_TOKEN: "test-token",
  };
  const missing = await checkOllamaConnection({
    env,
    fetcher: (async () => Response.json({ models: [] })) as typeof fetch,
  });
  assert.equal(missing.status, "model-missing");
  const invalid = await checkOllamaConnection({
    env,
    fetcher: (async () => Response.json({ unexpected: true })) as typeof fetch,
  });
  assert.equal(invalid.status, "invalid-response");
  const unreachable = await checkOllamaConnection({
    env,
    fetcher: (async () => {
      throw new TypeError("fetch failed", { cause: { code: "ECONNREFUSED" } });
    }) as typeof fetch,
  });
  assert.equal(unreachable.status, "unreachable");
  assert.match(unreachable.error ?? "", /ECONNREFUSED/);
  const unconfigured = await checkOllamaConnection({ env: {} });
  assert.equal(unconfigured.status, "unconfigured");
});

test("persistent scheduler execution schema records schedule state and retries", async () => {
  const run = new BlogAutomationRun({
    scheduledKey: "2026-12-18:09:00",
    scheduledAt: new Date("2026-12-18T03:30:00Z"),
    status: "failed",
    attempts: 2,
    error: "Ollama endpoint unavailable",
  });
  await run.validate();
  assert.equal(run.collection.collectionName, "blogAutomationRuns");
});

test("Ollama chat requests require the proxy token and do not retry authentication failures", async () => {
  const previous = {
    baseUrl: process.env["OLLAMA_BASE_URL"],
    model: process.env["OLLAMA_MODEL"],
    token: process.env["OLLAMA_PROXY_TOKEN"],
  };
  const originalFetch = globalThis.fetch;
  process.env["OLLAMA_BASE_URL"] = "https://ollama-proxy.example";
  process.env["OLLAMA_MODEL"] = "llama3.1";
  process.env["OLLAMA_PROXY_TOKEN"] = "test-secret-token";
  let requests = 0;
  const stages: string[] = [];
  globalThis.fetch = (async (input, init) => {
    requests += 1;
    assert.equal(String(input), "https://ollama-proxy.example/api/chat");
    assert.equal(init?.method, "POST");
    assert.equal(new Headers(init?.headers).get("Authorization"), "Bearer test-secret-token");
    const payload = JSON.parse(String(init?.body)) as Record<string, unknown>;
    assert.equal(payload["model"], "llama3.1");
    assert.equal(payload["stream"], false);
    assert.ok(Array.isArray(payload["messages"]));
    return new Response("Unauthorized", { status: 401 });
  }) as typeof fetch;

  try {
    await assert.rejects(
      ollamaGenerate("A topic", "Renting Guides", [], async (stage) => void stages.push(stage)),
      (error: Error) => {
        assert.match(error.message, /authentication failed \(HTTP 401\)/);
        assert.equal(error.message.includes("test-secret-token"), false);
        return true;
      },
    );
    assert.equal(requests, 1);
    assert.ok(stages.some((stage) => stage.includes("Ollama request started")));
    assert.ok(stages.some((stage) => stage.includes("Ollama request failed")));
  } finally {
    globalThis.fetch = originalFetch;
    if (previous.baseUrl === undefined) delete process.env["OLLAMA_BASE_URL"];
    else process.env["OLLAMA_BASE_URL"] = previous.baseUrl;
    if (previous.model === undefined) delete process.env["OLLAMA_MODEL"];
    else process.env["OLLAMA_MODEL"] = previous.model;
    if (previous.token === undefined) delete process.env["OLLAMA_PROXY_TOKEN"];
    else process.env["OLLAMA_PROXY_TOKEN"] = previous.token;
  }
});

test("Ollama generation fails before making a request when the proxy token is empty", async () => {
  const previous = {
    baseUrl: process.env["OLLAMA_BASE_URL"],
    model: process.env["OLLAMA_MODEL"],
    token: process.env["OLLAMA_PROXY_TOKEN"],
  };
  const originalFetch = globalThis.fetch;
  process.env["OLLAMA_BASE_URL"] = "https://ollama-proxy.example";
  process.env["OLLAMA_MODEL"] = "llama3.1";
  delete process.env["OLLAMA_PROXY_TOKEN"];
  globalThis.fetch = (async () => {
    throw new Error("fetch should not be called without the proxy token");
  }) as typeof fetch;

  try {
    await assert.rejects(
      ollamaGenerate("A topic", "Renting Guides", []),
      /Set OLLAMA_PROXY_TOKEN on the backend/,
    );
  } finally {
    globalThis.fetch = originalFetch;
    if (previous.baseUrl === undefined) delete process.env["OLLAMA_BASE_URL"];
    else process.env["OLLAMA_BASE_URL"] = previous.baseUrl;
    if (previous.model === undefined) delete process.env["OLLAMA_MODEL"];
    else process.env["OLLAMA_MODEL"] = previous.model;
    if (previous.token === undefined) delete process.env["OLLAMA_PROXY_TOKEN"];
    else process.env["OLLAMA_PROXY_TOKEN"] = previous.token;
  }
});
