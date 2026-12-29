import assert from "node:assert/strict";
import { test } from "node:test";
import {
  assertBlogImageConfiguration,
  BlogImageFallbackError,
  BlogImagePaymentRequiredError,
  BlogImageTransientError,
  checkBlogImageReadiness,
  generateAndStoreBlogImage,
} from "./blog-images.service.ts";
import sharp from "sharp";

const config = {
  BLOG_IMAGE_PROVIDER: "replicate",
  BLOG_IMAGE_FALLBACK_PROVIDER: "pexels",
  BLOG_IMAGE_MODEL: "black-forest-labs/flux-schnell",
  REPLICATE_API_TOKEN: "replicate-test-secret",
  PEXELS_API_KEY: "pexels-test-secret",
  CLOUDINARY_CLOUD_NAME: "test-cloud",
  CLOUDINARY_API_KEY: "cloud-test-key",
  CLOUDINARY_API_SECRET: "cloud-test-secret",
} as NodeJS.ProcessEnv;

async function pexelsJpeg() {
  return sharp({
    create: { width: 1200, height: 675, channels: 3, background: { r: 120, g: 140, b: 120 } },
  })
    .jpeg()
    .toBuffer();
}

function pexelsSearch(photoId = 123) {
  return Response.json({
    photos: [
      {
        id: photoId,
        width: 2400,
        height: 1350,
        url: `https://www.pexels.com/photo/real-estate-home-${photoId}/`,
        photographer: "A. Photographer",
        photographer_url: "https://www.pexels.com/@a-photographer/",
        src: { large2x: `https://images.pexels.com/photos/${photoId}/sample.jpeg` },
      },
    ],
  });
}

async function pexelsImageResponse() {
  return new Response(new Uint8Array(await pexelsJpeg()), {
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

test("image provider configuration is required before an article can start", () => {
  assert.throws(() => assertBlogImageConfiguration({}), /REPLICATE_API_TOKEN/);
  assert.throws(
    () => assertBlogImageConfiguration({ ...config, CLOUDINARY_API_SECRET: "" }),
    /Cloudinary credentials/,
  );
  assert.doesNotThrow(() => assertBlogImageConfiguration(config));
});

test("Replicate image is downloaded once and uploaded as a unique Cloudinary WebP asset", async () => {
  const requests: Array<{ url: string; method: string; headers: Headers }> = [];
  const fetcher = (async (input, init) => {
    const url = String(input);
    const method = init?.method ?? "GET";
    requests.push({ url, method, headers: new Headers(init?.headers) });
    if (method === "HEAD" && url.includes("res.cloudinary.com"))
      return new Response(null, { status: 200, headers: { "content-type": "image/webp" } });
    if (method === "GET" && url.includes("/resources/image/upload/"))
      return new Response("Not found", { status: 404 });
    if (method === "POST" && url.includes("api.replicate.com")) {
      const payload = JSON.parse(String(init?.body)) as { input: Record<string, unknown> };
      assert.equal(payload.input["aspect_ratio"], "16:9");
      assert.equal(payload.input["num_outputs"], 1);
      assert.equal(payload.input["output_format"], "webp");
      assert.equal(requests.at(-1)?.headers.get("authorization"), "Bearer replicate-test-secret");
      return Response.json({
        id: "prediction-1",
        status: "succeeded",
        output: ["https://replicate.delivery/out.webp"],
      });
    }
    if (method === "GET" && url === "https://replicate.delivery/out.webp")
      return new Response(new Uint8Array(2048), { headers: { "content-type": "image/webp" } });
    if (method === "POST" && url.includes("api.cloudinary.com")) {
      const form = init?.body as FormData;
      assert.equal(form.get("overwrite"), "false");
      const publicId = String(form.get("public_id"));
      assert.match(publicId, /^rylestate\/blog\/blog-[a-f0-9]{32}$/);
      const upload = form.get("file");
      assert.ok(upload instanceof Blob);
      assert.equal(upload.type, "image/webp");
      assert.equal(form.get("api_key"), "cloud-test-key");
      assert.ok(typeof form.get("signature") === "string");
      return Response.json(cloudinaryAsset(publicId));
    }
    throw new Error(`Unexpected request ${method} ${url}`);
  }) as typeof fetch;
  const image = await generateAndStoreBlogImage(
    {
      blogId: "blog-one",
      title: "Comparing Rental Homes",
      category: "Rental Tips",
      description: "A renter comparing a bright apartment living room and a written checklist.",
      altText: "Bright rental living room with a renter's property comparison checklist.",
    },
    { env: config, fetcher, now: () => 1_800_000_000_000 },
  );
  assert.equal(image.storage, "cloudinary");
  assert.equal(image.provider, "replicate");
  assert.equal(image.model, "black-forest-labs/flux-schnell");
  assert.match(image.url, /^https:\/\/res\.cloudinary\.com\//);
  assert.equal(image.width, 1344);
  assert.equal(image.height, 768);
  assert.equal(
    image.altText,
    "Bright rental living room with a renter's property comparison checklist.",
  );
  assert.equal(
    requests.filter((request) => request.method === "POST" && request.url.includes("replicate.com"))
      .length,
    1,
  );
  assert.equal(
    requests.filter(
      (request) => request.method === "POST" && request.url.includes("cloudinary.com"),
    ).length,
    1,
  );
});

test("a retry recovers its deterministic Cloudinary asset without generating another image", async () => {
  const publicId = `rylestate/blog/blog-${(await import("node:crypto")).createHash("sha256").update("blog-one").digest("hex").slice(0, 32)}`;
  let requests = 0;
  const urls: string[] = [];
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
        urls.push(String(input));
        return requests === 1
          ? Response.json(cloudinaryAsset(publicId))
          : new Response(null, { status: 200, headers: { "content-type": "image/webp" } });
      }) as typeof fetch,
    },
  );
  assert.equal(requests, 2);
  assert.ok(
    urls.every((url) => url.includes("api.cloudinary.com") || url.includes("res.cloudinary.com")),
  );
  assert.equal(image.publicId, publicId);
});

test("invalid output and provider failures never return a publishable image", async () => {
  let requestIndex = 0;
  const invalid = (async () => {
    requestIndex += 1;
    if (requestIndex === 1) return new Response("Not found", { status: 404 });
    return Response.json({ status: "succeeded", output: ["https://example.com/unrelated.webp"] });
  }) as typeof fetch;
  await assert.rejects(
    generateAndStoreBlogImage(
      {
        blogId: "blog-two",
        title: "Rental home",
        category: "Rental Tips",
        description: "A rental home",
        altText: "A rental home.",
      },
      { env: config, fetcher: invalid },
    ),
    /valid generated image URL/,
  );
  const failedProvider = (async () => new Response("unavailable", { status: 503 })) as typeof fetch;
  await assert.rejects(
    generateAndStoreBlogImage(
      {
        blogId: "blog-three",
        title: "Rental home",
        category: "Rental Tips",
        description: "A rental home",
        altText: "A rental home.",
      },
      { env: config, fetcher: failedProvider },
    ),
    /HTTP 503/,
  );
  const networkFailure = (async () => {
    throw new TypeError("fetch failed");
  }) as typeof fetch;
  await assert.rejects(
    generateAndStoreBlogImage(
      {
        blogId: "blog-four",
        title: "Rental home",
        category: "Rental Tips",
        description: "A rental home",
        altText: "A rental home.",
      },
      { env: config, fetcher: networkFailure },
    ),
    (error: unknown) => error instanceof BlogImageTransientError,
  );
});

test("readiness check verifies provider and storage connections without generating or uploading", async () => {
  const requests: string[] = [];
  const result = await checkBlogImageReadiness({
    env: config,
    now: () => 1_800_000_000_000,
    fetcher: (async (input, init) => {
      requests.push(`${init?.method ?? "GET"} ${String(input)}`);
      if (String(input).includes("api.replicate.com"))
        return Response.json({ name: "flux-schnell" });
      if (String(input).includes("api.pexels.com")) return pexelsSearch();
      return Response.json({ resources: [] });
    }) as typeof fetch,
  });
  assert.equal(result.configured, true);
  assert.equal(result.providerConnection, "verified");
  assert.equal(result.fallbackConnection, "verified");
  assert.equal(result.storageConnection, "verified");
  assert.equal(result.uploadVerified, false);
  assert.equal(result.usable, true);
  assert.equal(requests.length, 3);
  assert.ok(requests.every((request) => request.startsWith("GET ")));
});

test("readiness remains usable when Replicate returns HTTP 402 but Pexels and Cloudinary are verified", async () => {
  const result = await checkBlogImageReadiness({
    env: config,
    fetcher: (async (input) => {
      if (String(input).includes("api.replicate.com"))
        return new Response("payment required", { status: 402 });
      if (String(input).includes("api.pexels.com")) return pexelsSearch();
      return Response.json({ resources: [] });
    }) as typeof fetch,
  });
  assert.equal(result.providerConnection, "failed");
  assert.equal(result.fallbackConnection, "verified");
  assert.equal(result.storageConnection, "verified");
  assert.equal(result.usable, true);
});

test("Replicate HTTP 402 does not retry and stores a relevant attributed Pexels fallback in Cloudinary", async () => {
  const calls: string[] = [];
  const sourceBytes = await pexelsJpeg();
  const fetcher = (async (input, init) => {
    const url = String(input);
    const method = init?.method ?? "GET";
    calls.push(`${method} ${url}`);
    if (method === "GET" && url.includes("api.cloudinary.com"))
      return new Response("missing", { status: 404 });
    if (method === "POST" && url.includes("api.replicate.com"))
      return new Response(JSON.stringify({ detail: "payment required" }), { status: 402 });
    if (method === "GET" && url.includes("api.pexels.com")) {
      assert.equal(new Headers(init?.headers).get("authorization"), "pexels-test-secret");
      assert.match(new URL(url).searchParams.get("query") ?? "", /specific housing article/i);
      return pexelsSearch(451);
    }
    if (method === "GET" && url.includes("images.pexels.com"))
      return new Response(new Uint8Array(sourceBytes), {
        headers: { "content-type": "image/jpeg" },
      });
    if (method === "POST" && url.includes("api.cloudinary.com")) {
      const form = init?.body as FormData;
      const file = form.get("file");
      assert.ok(file instanceof Blob);
      assert.equal(file.type, "image/webp");
      const context = String(form.get("context"));
      const custom = Object.fromEntries(
        context.split("|").map((entry) => {
          const [key, ...values] = entry.split("=");
          return [key, values.join("=")];
        }),
      );
      assert.equal(custom["source"], "pexels");
      return Response.json({
        ...cloudinaryAsset(String(form.get("public_id"))),
        context: { custom },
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
    { env: config, fetcher, sleep: async () => undefined },
  );
  assert.equal(calls.filter((call) => call.includes("POST https://api.replicate.com")).length, 1);
  assert.equal(image.provider, "pexels");
  assert.equal(image.model, "pexels:451");
  assert.equal(image.attribution?.photographer, "A. Photographer");
  assert.equal(image.attribution?.sourceUrl, "https://www.pexels.com/photo/real-estate-home-451/");
  assert.equal(image.attribution?.licenseUrl, "https://www.pexels.com/license/");
  assert.equal(image.format, "webp");
  assert.equal(image.width, 1344);
  assert.equal(image.height, 768);
});

test("Replicate HTTP 402 is not automatically retried when no Pexels fallback is enabled", async () => {
  let replicateCalls = 0;
  const noFallback = { ...config, BLOG_IMAGE_FALLBACK_PROVIDER: "" };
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
        env: noFallback,
        fetcher: (async (input, init) => {
          const url = String(input);
          if (url.includes("api.cloudinary.com")) return new Response("missing", { status: 404 });
          if (url.includes("api.replicate.com")) {
            replicateCalls += 1;
            return new Response("payment required", { status: 402 });
          }
          throw new Error(`Unexpected request ${String(init?.method)} ${url}`);
        }) as typeof fetch,
      },
    ),
    (error: unknown) => error instanceof BlogImagePaymentRequiredError,
  );
  assert.equal(replicateCalls, 1);
});

test("transient Pexels fallback failures back off, persist the fallback choice, and recover without another Replicate call", async () => {
  let replicateCalls = 0;
  let pexelsCalls = 0;
  let succeedOnPexelsSearch = false;
  const delays: number[] = [];
  const fetcher = (async (input, init) => {
    const url = String(input);
    if (url.includes("api.cloudinary.com") && init?.method === "GET")
      return new Response("missing", { status: 404 });
    if (url.includes("api.replicate.com")) {
      replicateCalls += 1;
      return new Response("payment required", { status: 402 });
    }
    if (url.includes("api.pexels.com")) {
      pexelsCalls += 1;
      return succeedOnPexelsSearch
        ? pexelsSearch(900)
        : new Response("temporarily unavailable", { status: 503 });
    }
    if (url.includes("images.pexels.com")) return await pexelsImageResponse();
    if (url.includes("api.cloudinary.com") && init?.method === "POST") {
      const form = init.body as FormData;
      const context = String(form.get("context"));
      const custom = Object.fromEntries(
        context.split("|").map((entry) => {
          const [key, ...values] = entry.split("=");
          return [key, values.join("=")];
        }),
      );
      return Response.json({
        ...cloudinaryAsset(String(form.get("public_id"))),
        context: { custom },
      });
    }
    if (init?.method === "HEAD" && url.includes("res.cloudinary.com"))
      return new Response(null, { status: 200, headers: { "content-type": "image/webp" } });
    throw new Error(`Unexpected request ${String(init?.method)} ${url}`);
  }) as typeof fetch;
  const input = {
    blogId: "recover-fallback",
    title: "A relevant home guide",
    category: "Housing Insights",
    description: "A specific housing guide image.",
    altText: "A bright home for a housing guide.",
  };
  await assert.rejects(
    generateAndStoreBlogImage(input, {
      env: config,
      fetcher,
      sleep: async (delay) => void delays.push(delay),
    }),
    (error: unknown) =>
      error instanceof BlogImageTransientError && error.fallbackProvider === "pexels",
  );
  assert.equal(replicateCalls, 1);
  assert.equal(pexelsCalls, 3);
  assert.deepEqual(delays, [500, 1000]);
  succeedOnPexelsSearch = true;
  const recovered = await generateAndStoreBlogImage(
    { ...input, preferFallback: true },
    { env: config, fetcher, sleep: async () => undefined },
  );
  assert.equal(replicateCalls, 1);
  assert.equal(recovered.provider, "pexels");
  assert.equal(pexelsCalls, 4);
});

test("a permanent Pexels fallback failure remains recoverable and does not retry the paid provider", async () => {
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
        env: config,
        fetcher: (async (input) => {
          const url = String(input);
          if (url.includes("api.cloudinary.com")) return new Response("missing", { status: 404 });
          if (url.includes("api.replicate.com")) {
            replicateCalls += 1;
            return new Response("payment required", { status: 402 });
          }
          if (url.includes("api.pexels.com")) return new Response("unauthorized", { status: 401 });
          throw new Error(`Unexpected request ${url}`);
        }) as typeof fetch,
      },
    ),
    (error: unknown) =>
      error instanceof BlogImageFallbackError && error.fallbackProvider === "pexels",
  );
  assert.equal(replicateCalls, 1);
});
