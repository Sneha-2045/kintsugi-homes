import assert from "node:assert/strict";
import { test } from "node:test";
import {
  assertDailyPublicationCapacity,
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

test("next scheduled run reports the next Asia/Kolkata wall-clock slot", () => {
  const now = new Date("2026-12-18T03:30:00.000Z"); // 09:00 IST
  assert.equal(getNextScheduledBlogAt(now)?.toISOString(), "2026-12-18T08:30:00.000Z");
});

test("Ollama connectivity check verifies the protected chat endpoint without running article generation", async () => {
  let calls = 0;
  const result = await checkOllamaConnection({
    env: {
      OLLAMA_BASE_URL: "https://ollama-proxy.example/",
      OLLAMA_MODEL: "llama3.1:8b",
      OLLAMA_PROXY_TOKEN: "probe-token",
    } as NodeJS.ProcessEnv,
    fetcher: (async (input, init) => {
      calls += 1;
      assert.equal(String(input), "https://ollama-proxy.example/api/chat");
      assert.equal(init?.method, "POST");
      assert.equal(new Headers(init?.headers).get("Authorization"), "Bearer probe-token");
      const payload = JSON.parse(String(init?.body)) as Record<string, unknown>;
      assert.equal(payload["model"], "llama3.1:8b");
      assert.equal(payload["stream"], false);
      assert.equal(payload["keep_alive"], "0");
      return Response.json({ message: { content: "OK" } });
    }) as typeof fetch,
    now: () => new Date("2026-12-18T00:00:00Z"),
  });
  assert.equal(calls, 1);
  assert.equal(result.ok, true);
});

test("Ollama connectivity check reports unreachable/auth failures without leaking the token", async () => {
  const result = await checkOllamaConnection({
    env: {
      OLLAMA_BASE_URL: "https://ollama-proxy.example",
      OLLAMA_MODEL: "llama3.1:8b",
      OLLAMA_PROXY_TOKEN: "never-log-this-token",
    } as NodeJS.ProcessEnv,
    fetcher: (async () => new Response("Unauthorized", { status: 401 })) as typeof fetch,
  });
  assert.equal(result.ok, false);
  assert.match(result.error ?? "", /authentication failed \(HTTP 401\)/);
  assert.equal((result.error ?? "").includes("never-log-this-token"), false);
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
