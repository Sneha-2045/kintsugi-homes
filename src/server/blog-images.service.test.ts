import assert from "node:assert/strict";
import { test } from "node:test";
import sharp from "sharp";
import {
  assertBlogImageConfiguration,
  BlogImageFallbackError,
  BlogImagePaymentRequiredError,
  BlogImageTransientError,
  checkBlogImageReadiness,
  generateAndStoreBlogImage,
} from "./blog-images.service.ts";

const config = {
  BLOG_IMAGE_PROVIDER: "pixabay",
  PIXABAY_API_KEY: "pixabay-test-secret",
  CLOUDINARY_CLOUD_NAME: "test-cloud",
  CLOUDINARY_API_KEY: "cloud-test-key",
  CLOUDINARY_API_SECRET: "cloud-test-secret",
} as NodeJS.ProcessEnv;

const legacyReplicateConfig = {
  ...config,
  BLOG_IMAGE_PROVIDER: "replicate",
  BLOG_IMAGE_FALLBACK_PROVIDER: "pixabay",
  BLOG_IMAGE_MODEL: "black-forest-labs/flux-schnell",
  REPLICATE_API_TOKEN: "replicate-test-secret",
} as NodeJS.ProcessEnv;

async function jpegBytes() {
  return sharp({
    create: { width: 1200, height: 675, channels: 3, background: { r: 120, g: 140, b: 120 } },
  })
    .jpeg()
    .toBuffer();
}

function pixabaySearch(photoId = 123, overrides: Record<string, unknown> = {}) {
  return Response.json({
    total: 1,
    hits: [
      {
        id: photoId,
        pageURL: `https://pixabay.com/photos/home-interior-${photoId}/`,
        largeImageURL: `https://pixabay.com/get/real-estate-home-${photoId}_1280.jpg`,
        imageWidth: 2400,
        imageHeight: 1350,
        tags: "home, interior, housing, rental",
        user: "A Photographer",
        user_id: 1234,
        ...overrides,
      },
    ],
  });
}

async function pixabayImageResponse() {
  return new Response(new Uint8Array(await jpegBytes()), {
    headers: { "content-type": "image/jpeg" },
  });
}

function cloudinaryAsset(publicId: string) {
  return {
    asset_id: "asset-1",
    public_id: publicId,
    secure_url: `https://res.cloudinary.com/test-cloud/image/upload/v123/${publicId}.webp`,
    width: 1344,
    height: 768,
    bytes: 245000,
    format: "webp",
  };
}

function splitContext(value: FormDataEntryValue | null) {
  return Object.fromEntries(
    String(value)
      .split("|")
      .map((entry) => {
        const [key, ...values] = entry.split("=");
        return [key, values.join("=")];
      }),
  );
}

test("Pixabay and Cloudinary credentials are required before an article can start", () => {
  assert.throws(() => assertBlogImageConfiguration({}), /PIXABAY_API_KEY/);
  assert.throws(
    () => assertBlogImageConfiguration({ ...config, CLOUDINARY_API_SECRET: "" }),
    /Cloudinary credentials/,
  );
  assert.doesNotThrow(() => assertBlogImageConfiguration(config));
});

test("Pixabay is primary, searches title and category, validates and stores an attributed WebP", async () => {
  const requests: Array<{ url: string; method: string; headers: Headers }> = [];
  const fetcher = (async (input, init) => {
    const url = String(input);
    const method = init?.method ?? "GET";
    requests.push({ url, method, headers: new Headers(init?.headers) });
    if (method === "GET" && url.includes("api.cloudinary.com"))
      return new Response("Not found", { status: 404 });
    if (method === "GET" && url.startsWith("https://pixabay.com/api/")) {
      const parsed = new URL(url);
      assert.equal(parsed.searchParams.get("key"), "pixabay-test-secret");
      assert.equal(parsed.searchParams.get("image_type"), "photo");
      assert.equal(parsed.searchParams.get("orientation"), "horizontal");
      assert.equal(parsed.searchParams.get("safesearch"), "true");
      assert.match(parsed.searchParams.get("q") ?? "", /Rental homes.*Rental Tips/i);
      assert.equal(requests.at(-1)?.headers.has("authorization"), false);
      return pixabaySearch(451);
    }
    if (method === "GET" && url.includes("pixabay.com/get/")) return pixabayImageResponse();
    if (method === "POST" && url.includes("api.cloudinary.com")) {
      const form = init?.body as FormData;
      assert.equal(form.get("overwrite"), "false");
      const publicId = String(form.get("public_id"));
      assert.match(publicId, /^rylestate\/blog\/blog-[a-f0-9]{32}$/);
      const file = form.get("file");
      assert.ok(file instanceof Blob);
      assert.equal(file.type, "image/webp");
      assert.equal(form.get("api_key"), "cloud-test-key");
      assert.ok(typeof form.get("signature") === "string");
      const context = splitContext(form.get("context"));
      assert.equal(context["source"], "pixabay");
      assert.equal(context["photographer"], "A%20Photographer");
      assert.match(context["source_url"] ?? "", /^https%3A%2F%2Fpixabay\.com/);
      return Response.json({ ...cloudinaryAsset(publicId), context: { custom: context } });
    }
    if (method === "HEAD" && url.includes("res.cloudinary.com"))
      return new Response(null, { status: 200, headers: { "content-type": "image/webp" } });
    throw new Error(`Unexpected request ${method} ${url}`);
  }) as typeof fetch;

  const image = await generateAndStoreBlogImage(
    {
      blogId: "blog-one",
      title: "Rental homes: comparing layouts",
      category: "Rental Tips",
      description: "A renter comparing a bright apartment living room and a checklist.",
      altText: "Bright rental living room for a home comparison guide.",
    },
    { env: config, fetcher, now: () => 1_800_000_000_000 },
  );
  assert.equal(image.storage, "cloudinary");
  assert.equal(image.provider, "pixabay");
  assert.equal(image.model, "pixabay:451");
  assert.match(image.url, /^https:\/\/res\.cloudinary\.com\//);
  assert.equal(image.width, 1344);
  assert.equal(image.height, 768);
  assert.equal(image.format, "webp");
  assert.equal(image.attribution?.photographer, "A Photographer");
  assert.equal(image.attribution?.provider, "Pixabay");
  assert.equal(image.attribution?.licenseUrl, "https://pixabay.com/service/terms/");
  assert.equal(
    requests.filter((request) => request.method === "POST" && request.url.includes("replicate.com"))
      .length,
    0,
  );
  assert.equal(
    requests.filter(
      (request) => request.method === "POST" && request.url.includes("cloudinary.com"),
    ).length,
    1,
  );
});

test("Pixabay rejects unrelated, undersized, non-landscape and untrusted image metadata", async () => {
  const invalidCandidates = [
    { tags: "flowers, garden", imageWidth: 2400, imageHeight: 1350 },
    { tags: "home, interior", imageWidth: 700, imageHeight: 400 },
    { tags: "home, interior", imageWidth: 1600, imageHeight: 1200 },
    { largeImageURL: "https://untrusted.example/image.jpg" },
  ];
  for (const override of invalidCandidates) {
    await assert.rejects(
      generateAndStoreBlogImage(
        {
          blogId: `invalid-${JSON.stringify(override)}`,
          title: "Rental homes",
          category: "Rental Tips",
          description: "A rental home.",
          altText: "A rental home.",
        },
        {
          env: config,
          fetcher: (async (input) => {
            if (String(input).includes("api.cloudinary.com"))
              return new Response("missing", { status: 404 });
            if (String(input).startsWith("https://pixabay.com/api/"))
              return pixabaySearch(22, override);
            throw new Error(`Unexpected request ${String(input)}`);
          }) as typeof fetch,
        },
      ),
      /no valid relevant landscape photos/,
    );
  }
});

test("a retry reuses its deterministic Cloudinary asset without another Pixabay request", async () => {
  const publicId = `rylestate/blog/blog-${(await import("node:crypto")).createHash("sha256").update("blog-one").digest("hex").slice(0, 32)}`;
  let requests = 0;
  const image = await generateAndStoreBlogImage(
    {
      blogId: "blog-one",
      title: "Rental planning",
      category: "Rental Tips",
      description: "Rental home",
      altText: "A rental home.",
    },
    {
      env: config,
      fetcher: (async (input) => {
        requests += 1;
        const url = String(input);
        if (url.includes("api.cloudinary.com")) return Response.json(cloudinaryAsset(publicId));
        if (url.includes("res.cloudinary.com"))
          return new Response(null, { status: 200, headers: { "content-type": "image/webp" } });
        throw new Error(`Unexpected request ${url}`);
      }) as typeof fetch,
    },
  );
  assert.equal(requests, 2);
  assert.equal(image.publicId, publicId);
});

test("readiness verifies actual Pixabay results and Cloudinary without generating or uploading", async () => {
  const requests: string[] = [];
  const result = await checkBlogImageReadiness({
    env: config,
    now: () => 1_800_000_000_000,
    fetcher: (async (input, init) => {
      requests.push(`${init?.method ?? "GET"} ${String(input)}`);
      if (String(input).startsWith("https://pixabay.com/api/")) return pixabaySearch();
      if (String(input).includes("api.cloudinary.com")) return Response.json({ resources: [] });
      throw new Error(`Unexpected readiness request ${String(input)}`);
    }) as typeof fetch,
  });
  assert.equal(result.configured, true);
  assert.equal(result.provider, "pixabay");
  assert.equal(result.providerConnection, "verified");
  assert.equal(result.storageConnection, "verified");
  assert.equal(result.uploadVerified, false);
  assert.equal(result.usable, true);
  assert.equal(requests.length, 2);
  assert.ok(requests.every((request) => request.startsWith("GET ")));
  assert.ok(result.error === null || !result.error.includes("pixabay-test-secret"));
});

test("imageUsable remains false unless both Pixabay and Cloudinary readiness checks pass", async () => {
  const providerFailure = await checkBlogImageReadiness({
    env: config,
    fetcher: (async (input) =>
      String(input).startsWith("https://pixabay.com/api/")
        ? new Response("unauthorized", { status: 401 })
        : Response.json({ resources: [] })) as typeof fetch,
  });
  assert.equal(providerFailure.providerConnection, "failed");
  assert.equal(providerFailure.storageConnection, "verified");
  assert.equal(providerFailure.usable, false);

  const storageFailure = await checkBlogImageReadiness({
    env: config,
    fetcher: (async (input) =>
      String(input).startsWith("https://pixabay.com/api/")
        ? pixabaySearch()
        : new Response("forbidden", { status: 403 })) as typeof fetch,
  });
  assert.equal(storageFailure.providerConnection, "verified");
  assert.equal(storageFailure.storageConnection, "failed");
  assert.equal(storageFailure.usable, false);
});

test("Pixabay transient errors retry with exponential backoff; permanent errors do not retry", async () => {
  const delays: number[] = [];
  let calls = 0;
  await assert.rejects(
    generateAndStoreBlogImage(
      {
        blogId: "transient-pixabay",
        title: "Rental homes",
        category: "Rental Tips",
        description: "Rental home",
        altText: "Rental home.",
      },
      {
        env: config,
        sleep: async (delay) => void delays.push(delay),
        fetcher: (async (input) => {
          const url = String(input);
          if (url.includes("api.cloudinary.com")) return new Response("missing", { status: 404 });
          if (url.startsWith("https://pixabay.com/api/")) {
            calls += 1;
            return new Response("temporary", { status: 503 });
          }
          throw new Error(`Unexpected request ${url}`);
        }) as typeof fetch,
      },
    ),
    (error: unknown) => error instanceof BlogImageTransientError,
  );
  assert.equal(calls, 3);
  assert.deepEqual(delays, [500, 1000]);

  calls = 0;
  const readiness = await checkBlogImageReadiness({
    env: config,
    fetcher: (async (input) => {
      if (String(input).startsWith("https://pixabay.com/api/")) {
        calls += 1;
        return new Response("unauthorized", { status: 401 });
      }
      return Response.json({ resources: [] });
    }) as typeof fetch,
  });
  assert.equal(readiness.providerConnection, "failed");
  assert.equal(readiness.usable, false);
  assert.equal(calls, 1);
});

test("a historical Replicate HTTP 402 uses Pixabay fallback and never retries Replicate", async () => {
  let replicateCalls = 0;
  let pixabayCalls = 0;
  const sourceBytes = await jpegBytes();
  const fetcher = (async (input, init) => {
    const url = String(input);
    const method = init?.method ?? "GET";
    if (method === "GET" && url.includes("api.cloudinary.com"))
      return new Response("missing", { status: 404 });
    if (method === "POST" && url.includes("api.replicate.com")) {
      replicateCalls += 1;
      return new Response("payment required", { status: 402 });
    }
    if (method === "GET" && url.startsWith("https://pixabay.com/api/")) {
      pixabayCalls += 1;
      assert.match(
        new URL(url).searchParams.get("q") ?? "",
        /A relevant home guide Housing Insights/i,
      );
      return pixabaySearch(451);
    }
    if (method === "GET" && url.includes("pixabay.com/get/"))
      return new Response(new Uint8Array(sourceBytes), {
        headers: { "content-type": "image/jpeg" },
      });
    if (method === "POST" && url.includes("api.cloudinary.com")) {
      const form = init?.body as FormData;
      const context = splitContext(form.get("context"));
      assert.equal(context["source"], "pixabay");
      return Response.json({
        ...cloudinaryAsset(String(form.get("public_id"))),
        context: { custom: context },
      });
    }
    if (method === "HEAD" && url.includes("res.cloudinary.com"))
      return new Response(null, { status: 200, headers: { "content-type": "image/webp" } });
    throw new Error(`Unexpected request ${method} ${url}`);
  }) as typeof fetch;
  const image = await generateAndStoreBlogImage(
    {
      blogId: "payment-fallback",
      title: "A relevant home guide",
      category: "Housing Insights",
      description: "specific housing article showing a family home interior",
      altText: "A bright home interior for a housing guide.",
    },
    { env: legacyReplicateConfig, fetcher, sleep: async () => undefined },
  );
  assert.equal(replicateCalls, 1);
  assert.equal(pixabayCalls, 1);
  assert.equal(image.provider, "pixabay");
  assert.equal(image.model, "pixabay:451");
  assert.equal(image.attribution?.photographer, "A Photographer");
  assert.equal(image.attribution?.sourceUrl, "https://pixabay.com/photos/home-interior-451/");
  assert.equal(image.width, 1344);
  assert.equal(image.height, 768);
});

test("Replicate HTTP 402 is not retried and does not block the new Pixabay primary path", async () => {
  let replicateCalls = 0;
  let pixabayCalls = 0;
  const noFallbackConfig = { ...legacyReplicateConfig, BLOG_IMAGE_FALLBACK_PROVIDER: "" };
  await assert.rejects(
    generateAndStoreBlogImage(
      {
        blogId: "payment-no-fallback",
        title: "A relevant home guide",
        category: "Housing Insights",
        description: "A home guide.",
        altText: "A bright home for a housing guide.",
      },
      {
        env: noFallbackConfig,
        fetcher: (async (input) => {
          const url = String(input);
          if (url.includes("api.cloudinary.com")) return new Response("missing", { status: 404 });
          if (url.includes("api.replicate.com")) {
            replicateCalls += 1;
            return new Response("payment required", { status: 402 });
          }
          throw new Error(`Unexpected request ${url}`);
        }) as typeof fetch,
      },
    ),
    (error: unknown) => error instanceof BlogImagePaymentRequiredError,
  );
  assert.equal(replicateCalls, 1);

  const sourceBytes = await jpegBytes();
  const primary = await generateAndStoreBlogImage(
    {
      blogId: "pixabay-primary",
      title: "Rental homes",
      category: "Rental Tips",
      description: "Rental home guide.",
      altText: "Rental home guide.",
    },
    {
      env: config,
      fetcher: (async (input, init) => {
        const url = String(input);
        if (url.includes("api.cloudinary.com") && init?.method === "GET")
          return new Response("missing", { status: 404 });
        if (url.startsWith("https://pixabay.com/api/")) {
          pixabayCalls += 1;
          return pixabaySearch();
        }
        if (url.includes("pixabay.com/get/"))
          return new Response(new Uint8Array(sourceBytes), {
            headers: { "content-type": "image/jpeg" },
          });
        if (url.includes("api.cloudinary.com") && init?.method === "POST")
          return Response.json(cloudinaryAsset(String((init.body as FormData).get("public_id"))));
        if (url.includes("res.cloudinary.com"))
          return new Response(null, { status: 200, headers: { "content-type": "image/webp" } });
        if (url.includes("api.replicate.com")) replicateCalls += 1;
        throw new Error(`Unexpected request ${url}`);
      }) as typeof fetch,
    },
  );
  assert.equal(primary.provider, "pixabay");
  assert.equal(replicateCalls, 1);
  assert.equal(pixabayCalls, 1);
});

test("historical Pixabay fallback failure remains recoverable without another Replicate call", async () => {
  let replicateCalls = 0;
  await assert.rejects(
    generateAndStoreBlogImage(
      {
        blogId: "permanent-fallback-error",
        title: "A housing article",
        category: "Housing Insights",
        description: "A relevant home photo.",
        altText: "A relevant home photo.",
      },
      {
        env: legacyReplicateConfig,
        fetcher: (async (input) => {
          const url = String(input);
          if (url.includes("api.cloudinary.com")) return new Response("missing", { status: 404 });
          if (url.includes("api.replicate.com")) {
            replicateCalls += 1;
            return new Response("payment required", { status: 402 });
          }
          if (url.startsWith("https://pixabay.com/api/"))
            return new Response("unauthorized", { status: 401 });
          throw new Error(`Unexpected request ${url}`);
        }) as typeof fetch,
      },
    ),
    (error: unknown) =>
      error instanceof BlogImageFallbackError && error.fallbackProvider === "pixabay",
  );
  assert.equal(replicateCalls, 1);
});
