import assert from "node:assert/strict";
import { test } from "node:test";
import {
  assertRequiredBlogSchedule,
  assertDailyPublicationCapacity,
  assertPublishableBlogImage,
  canRecoverLegacyScheduledFailure,
  checkBlogLlmConnection,
  getNextScheduledBlogAt,
  hasSimilarPublishedTopic,
  hasResumableValidatedBlogContent,
  shouldPreferBlogImageFallback,
  runBlogSlotRecovery,
  runScheduledBlogWhenReady,
  scheduledBlogSlug,
  BlogDailyLimitReachedError,
  generateArticleWithLlm,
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

test("scheduled slugs are unique across the three slots on one date", () => {
  const morning = scheduledBlogSlug("A practical housing guide", "2026-12-29:09:00");
  const afternoon = scheduledBlogSlug("A practical housing guide", "2026-12-29:14:00");
  const evening = scheduledBlogSlug("A practical housing guide", "2026-12-29:19:00");
  assert.equal(new Set([morning, afternoon, evening]).size, 3);
  assert.match(morning, /-2026-12-29-0900$/);
  assert.throws(() => scheduledBlogSlug("A topic", "bad-slot"), /Invalid scheduled blog key/);
});

test("recovery reuses a validated article but does not trust the in-progress placeholder", () => {
  assert.equal(
    hasResumableValidatedBlogContent({
      contentValidatedAt: new Date("2026-12-29T20:08:43.715Z"),
      content: "x".repeat(8000),
    }),
    true,
  );
  assert.equal(
    hasResumableValidatedBlogContent({
      contentValidatedAt: new Date("2026-12-29T20:08:43.715Z"),
      content: "x".repeat(799),
    }),
    false,
  );
  assert.equal(hasResumableValidatedBlogContent({ content: "Generation in progress." }), false);
});

test("a failed Replicate 402 or marked fallback draft resumes directly with Pexels", () => {
  assert.equal(
    shouldPreferBlogImageFallback({
      generationError: "Replicate image generation returned HTTP 402.",
    }),
    true,
  );
  assert.equal(shouldPreferBlogImageFallback({ imageFallbackProvider: "pexels" }), true);
  assert.equal(shouldPreferBlogImageFallback({ generationError: "Gemini timed out." }), false);
});

test("legacy provider and slug failures recover within the slot's persisted 24-hour window", () => {
  const error = "E11000 duplicate key error collection: rylestate.blogs index: slug_1";
  assert.equal(
    canRecoverLegacyScheduledFailure(
      "2026-12-29:09:00",
      error,
      new Date("2026-12-29T17:30:00.000Z"),
    ),
    true,
  );
  assert.equal(
    canRecoverLegacyScheduledFailure(
      "2026-12-29:09:00",
      error,
      new Date("2026-12-30T03:29:00.000Z"),
    ),
    true,
  );
  assert.equal(
    canRecoverLegacyScheduledFailure(
      "2026-12-29:09:00",
      error,
      new Date("2026-12-30T03:30:00.000Z"),
    ),
    false,
  );
});

test("Replicate HTTP 402 slots become recoverable only after the configured Pexels fallback exists", () => {
  const slot = "2026-12-29:09:00";
  const error = "Replicate image generation returned HTTP 402.";
  const now = new Date("2026-12-29T17:30:00.000Z");
  assert.equal(canRecoverLegacyScheduledFailure(slot, error, now, {}), false);
  assert.equal(
    canRecoverLegacyScheduledFailure(slot, error, now, {
      BLOG_IMAGE_FALLBACK_PROVIDER: "pexels",
    }),
    false,
  );
  assert.equal(
    canRecoverLegacyScheduledFailure(slot, error, now, {
      BLOG_IMAGE_FALLBACK_PROVIDER: "pexels",
      PEXELS_API_KEY: "test-key",
    }),
    true,
  );
  assert.equal(
    canRecoverLegacyScheduledFailure(
      slot,
      "Pexels fallback failed: unauthorized",
      now,
      { BLOG_IMAGE_FALLBACK_PROVIDER: "pexels", PEXELS_API_KEY: "test-key" },
      "pexels",
    ),
    true,
  );
});

for (const trigger of ["startup", "scheduled"] as const) {
  test(`${trigger} recovery blocks publishing when Gemini is not configured or reachable`, async () => {
    let recoveryCalls = 0;
    const result = await runBlogSlotRecovery(
      trigger,
      async () => {
        recoveryCalls += 1;
      },
      {
        checkLlm: async () => ({
          ok: false,
          provider: "gemini" as const,
          model: "gemini-4-hydrogen",
          status: "unconfigured" as const,
          checkedAt: new Date(0).toISOString(),
          latencyMs: 1,
          error: "Set AI_PROVIDER=gemini, GEMINI_API_KEY, and GEMINI_MODEL on the backend.",
        }),
        checkImage: async () => ({
          configured: true,
          provider: "replicate",
          model: "black-forest-labs/flux-schnell",
          providerConnection: "verified" as const,
          fallbackConnection: "verified" as const,
          storageConnection: "verified" as const,
          uploadVerified: false,
          usable: true,
          checkedAt: new Date(0).toISOString(),
          error: null,
        }),
        logError: () => undefined,
      },
    );
    assert.equal(result.ready, false);
    assert.equal(recoveryCalls, 0);
  });

  test(`${trigger} recovery uses the real image readiness gate and skips failed image providers`, async () => {
    let recoveryCalls = 0;
    const result = await runBlogSlotRecovery(
      trigger,
      async () => {
        recoveryCalls += 1;
      },
      {
        checkLlm: async () => ({
          ok: true,
          provider: "gemini" as const,
          model: "gemini-4-hydrogen",
          status: "ready" as const,
          checkedAt: new Date(0).toISOString(),
          latencyMs: 1,
          error: null,
        }),
        checkImage: async () => ({
          configured: true,
          provider: "replicate",
          model: "black-forest-labs/flux-schnell",
          providerConnection: "failed" as const,
          fallbackConnection: "failed" as const,
          storageConnection: "verified" as const,
          uploadVerified: false,
          usable: false,
          checkedAt: new Date(0).toISOString(),
          error: "Replicate model check returned HTTP 503.",
        }),
        logError: () => undefined,
      },
    );
    assert.equal(result.ready, false);
    assert.equal(recoveryCalls, 0);
  });

  test(`${trigger} recovery proceeds only after Gemini, Replicate and Cloudinary readiness pass`, async () => {
    let recoveryCalls = 0;
    const result = await runBlogSlotRecovery(
      trigger,
      async () => {
        recoveryCalls += 1;
      },
      {
        checkLlm: async () => ({
          ok: true,
          provider: "gemini" as const,
          model: "gemini-4-hydrogen",
          status: "ready" as const,
          checkedAt: new Date(0).toISOString(),
          latencyMs: 1,
          error: null,
        }),
        checkImage: async () => ({
          configured: true,
          provider: "replicate",
          model: "black-forest-labs/flux-schnell",
          providerConnection: "verified" as const,
          fallbackConnection: "failed" as const,
          storageConnection: "verified" as const,
          uploadVerified: false,
          usable: true,
          checkedAt: new Date(0).toISOString(),
          error: null,
        }),
      },
    );
    assert.equal(result.ready, true);
    assert.equal(recoveryCalls, 1);
  });

  test(`${trigger} recovery proceeds when Replicate is unavailable but verified Pexels fallback and Cloudinary are ready`, async () => {
    let recoveryCalls = 0;
    const result = await runBlogSlotRecovery(
      trigger,
      async () => {
        recoveryCalls += 1;
      },
      {
        checkLlm: async () => ({
          ok: true,
          provider: "gemini" as const,
          model: "gemini-4-hydrogen",
          status: "ready" as const,
          checkedAt: new Date(0).toISOString(),
          latencyMs: 1,
          error: null,
        }),
        checkImage: async () => ({
          configured: true,
          provider: "replicate",
          model: "black-forest-labs/flux-schnell",
          fallbackProvider: "pexels",
          fallbackConfigured: true,
          providerConnection: "failed" as const,
          fallbackConnection: "verified" as const,
          storageConnection: "verified" as const,
          uploadVerified: false,
          usable: true,
          checkedAt: new Date(0).toISOString(),
          error: "Replicate model check returned HTTP 402; Pexels fallback is ready.",
        }),
      },
    );
    assert.equal(result.ready, true);
    assert.equal(recoveryCalls, 1);
  });
}

test("scheduled publishing does not invoke generation while Gemini readiness is false", async () => {
  let publishCalls = 0;
  let loggedStatus: string | null = null;
  const result = await runScheduledBlogWhenReady(
    async () => {
      publishCalls += 1;
    },
    {
      checkLlm: async () => ({
        ok: false,
        provider: "gemini" as const,
        model: "gemini-4-hydrogen",
        status: "unreachable" as const,
        checkedAt: new Date(0).toISOString(),
        latencyMs: 1,
        error: "Gemini API is unreachable from the backend.",
      }),
      logError: (detail) => {
        loggedStatus = detail.status;
      },
    },
  );
  assert.deepEqual(result, { ready: false });
  assert.equal(publishCalls, 0);
  assert.equal(loggedStatus, "unreachable");
});

test("scheduled publishing resumes only after Gemini's real readiness check succeeds", async () => {
  let publishCalls = 0;
  const result = await runScheduledBlogWhenReady(
    async () => {
      publishCalls += 1;
      return "article-stage-entered";
    },
    {
      checkLlm: async () => ({
        ok: true,
        provider: "gemini" as const,
        model: "gemini-4-hydrogen",
        status: "ready" as const,
        checkedAt: new Date(0).toISOString(),
        latencyMs: 1,
        error: null,
      }),
    },
  );
  assert.deepEqual(result, { ready: true, result: "article-stage-entered" });
  assert.equal(publishCalls, 1);
});

test("persistent scheduler execution schema records schedule state and retries", async () => {
  const run = new BlogAutomationRun({
    scheduledKey: "2026-12-18:09:00",
    scheduledAt: new Date("2026-12-18T03:30:00Z"),
    status: "failed",
    attempts: 2,
    error: "LLM provider unavailable",
  });
  await run.validate();
  assert.equal(run.collection.collectionName, "blogAutomationRuns");
});

test("Gemini readiness verifies configured model without generating content", async () => {
  const result = await checkBlogLlmConnection({
    env: {
      AI_PROVIDER: "gemini",
      GEMINI_API_KEY: "test-secret-key",
      GEMINI_MODEL: "gemini-4-hydrogen",
    },
    fetcher: (async (input, init) => {
      assert.equal(
        String(input),
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-4-hydrogen",
      );
      assert.equal(init?.method, "GET");
      assert.equal(new Headers(init?.headers).get("x-goog-api-key"), "test-secret-key");
      return Response.json({
        name: "models/gemini-4-hydrogen",
        supportedGenerationMethods: ["generateContent"],
      });
    }) as typeof fetch,
  });
  assert.equal(result.status, "ready");
  assert.equal(result.ok, true);
  assert.equal(result.provider, "gemini");
});

test("Gemini article generation validates returned content and records stages", async () => {
  const stages: string[] = [];
  const article = await generateArticleWithLlm(
    "A topic",
    "Renting Guides",
    ["Recent topic"],
    async (stage) => void stages.push(stage),
    {
      env: {
        AI_PROVIDER: "gemini",
        GEMINI_API_KEY: "test-secret-key",
        GEMINI_MODEL: "gemini-4-hydrogen",
      },
      sleep: async () => undefined,
      fetcher: (async (input, init) => {
        assert.equal(
          String(input),
          "https://generativelanguage.googleapis.com/v1beta/models/gemini-4-hydrogen:generateContent",
        );
        assert.equal(init?.method, "POST");
        assert.equal(new Headers(init?.headers).get("x-goog-api-key"), "test-secret-key");
        const body = JSON.parse(String(init?.body)) as {
          generationConfig: { responseMimeType: string };
        };
        assert.equal(body.generationConfig.responseMimeType, "application/json");
        return Response.json({
          candidates: [{ content: { parts: [{ text: JSON.stringify(validDraft()) }] } }],
        });
      }) as typeof fetch,
    },
  );
  assert.equal(article.slug, "compare-rental-listings-carefully");
  assert.ok(stages.some((stage) => stage.includes("Gemini article request started")));
  assert.ok(stages.some((stage) => stage.includes("Gemini article response validated")));
});
