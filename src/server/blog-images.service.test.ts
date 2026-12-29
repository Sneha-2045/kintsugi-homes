import assert from "node:assert/strict";
import { test } from "node:test";
import sharp from "sharp";
import {
  assertBlogImageConfiguration,
  BlogImageTransientError,
  checkBlogImageReadiness,
  generateAndStoreBlogImage,
  GEMINI_IMAGE_MODEL,
} from "./blog-images.service.ts";

const env = {
  GEMINI_API_KEY: "gemini-test-secret",
  GEMINI_MODEL: "gemini-4-hydrogen",
  CLOUDINARY_CLOUD_NAME: "test-cloud",
  CLOUDINARY_API_KEY: "cloud-test-key",
  CLOUDINARY_API_SECRET: "cloud-test-secret",
} as NodeJS.ProcessEnv;

async function generatedPng() {
  return sharp({
    create: { width: 1376, height: 768, channels: 3, background: { r: 120, g: 140, b: 120 } },
  })
    .png()
    .toBuffer();
}

function cloudinaryAsset(publicId: string) {
  return {
    asset_id: "asset-1",
    public_id: publicId,
    secure_url: `https://res.cloudinary.com/test-cloud/image/upload/v123/${publicId}.webp`,
    width: 1600,
    height: 900,
    bytes: 245000,
    format: "webp",
  };
}

function imageInput(overrides: Partial<{ title: string; category: string; content: string }> = {}) {
  return {
    blogId: "blog-one",
    title: overrides.title ?? "Rental homes: comparing layouts",
    category: overrides.category ?? "Rental Tips",
    description: "A bright rental interior with practical comparison details.",
    altText: "Bright rental living room for a home comparison guide.",
    content:
      overrides.content ??
      "This article compares rental home layouts, natural light, room storage, and lease questions.",
  };
}

test("Gemini image generation and Cloudinary credentials are required before generation", () => {
  assert.throws(() => assertBlogImageConfiguration({}), /GEMINI_API_KEY/);
  assert.throws(
    () => assertBlogImageConfiguration({ ...env, CLOUDINARY_API_SECRET: "" }),
    /Cloudinary credentials/,
  );
  assert.doesNotThrow(() => assertBlogImageConfiguration(env));
});

test("Gemini Interactions generates a relevant 16:9 image and stores verified WebP metadata", async () => {
  const image = await generatedPng();
  const requests: Array<{ url: string; method: string; headers: Headers; body?: string }> = [];
  const fetcher = (async (input, init) => {
    const url = String(input);
    const method = init?.method ?? "GET";
    const request: (typeof requests)[number] = {
      url,
      method,
      headers: new Headers(init?.headers),
    };
    if (typeof init?.body === "string") request.body = init.body;
    requests.push(request);
    if (method === "POST" && url.endsWith("/v1beta/interactions")) {
      assert.equal(request.headers.get("x-goog-api-key"), env.GEMINI_API_KEY);
      assert.equal(request.headers.get("api-revision"), "2026-05-20");
      const body = JSON.parse(request.body ?? "{}") as Record<string, unknown>;
      assert.equal(body["model"], GEMINI_IMAGE_MODEL);
      assert.equal((body["response_format"] as Record<string, unknown>)["aspect_ratio"], "16:9");
      assert.equal((body["response_format"] as Record<string, unknown>)["image_size"], "1K");
      assert.match(String(body["input"]), /Rental homes: comparing layouts/);
      assert.match(String(body["input"]), /Rental Tips/);
      assert.match(String(body["input"]), /lease questions/);
      return Response.json({
        id: "interaction-1",
        status: "completed",
        output_image: { data: image.toString("base64"), mime_type: "image/png" },
      });
    }
    if (method === "GET" && url.includes("api.cloudinary.com"))
      return new Response("Not found", { status: 404 });
    if (method === "POST" && url.includes("api.cloudinary.com")) {
      const form = init?.body as FormData;
      assert.equal(form.get("overwrite"), "false");
      assert.equal(form.get("api_key"), "cloud-test-key");
      const context = String(form.get("context"));
      assert.match(context, /source=gemini/);
      assert.match(context, /gemini-image%3Agemini-nano-banana-3/);
      const file = form.get("file");
      assert.ok(file instanceof Blob);
      assert.equal(file.type, "image/webp");
      const publicId = String(form.get("public_id"));
      assert.match(publicId, /^rylestate\/blog\/blog-[a-f0-9]{32}$/);
      return Response.json(cloudinaryAsset(publicId));
    }
    if (method === "HEAD" && url.includes("res.cloudinary.com"))
      return new Response(null, { status: 200, headers: { "content-type": "image/webp" } });
    throw new Error(`Unexpected request ${method} ${url}`);
  }) as typeof fetch;

  const stored = await generateAndStoreBlogImage(imageInput(), {
    env,
    fetcher,
    now: () => 1_800_000_000_000,
  });
  assert.equal(stored.provider, "gemini");
  assert.equal(stored.model, `gemini-image:${GEMINI_IMAGE_MODEL}`);
  assert.equal(stored.storage, "cloudinary");
  assert.equal(stored.format, "webp");
  assert.equal(stored.width, 1600);
  assert.equal(stored.height, 900);
  assert.equal(stored.altText, imageInput().altText);
  assert.match(stored.url, /^https:\/\/res\.cloudinary\.com\//);
  assert.equal(requests.filter((item) => item.url.endsWith("/v1beta/interactions")).length, 1);
  assert.equal(
    requests.some((item) => item.url.includes("pixabay.com")),
    false,
  );
  assert.equal(
    requests.some((item) => item.url.includes("replicate.com")),
    false,
  );
});

test("Gemini image output with unsupported MIME type or invalid image bytes is rejected", async () => {
  for (const outputImage of [
    { data: Buffer.from("fake image data").toString("base64"), mime_type: "image/png" },
    { data: Buffer.from("not an image").toString("base64"), mime_type: "image/gif" },
  ]) {
    await assert.rejects(
      generateAndStoreBlogImage(imageInput({ title: `invalid-${outputImage.mime_type}` }), {
        env,
        fetcher: (async (input, init) => {
          const url = String(input);
          if (url.endsWith("/v1beta/interactions"))
            return Response.json({ status: "completed", output_image: outputImage });
          if (url.includes("api.cloudinary.com")) return new Response("missing", { status: 404 });
          throw new Error(`Unexpected request ${String(init?.method)} ${url}`);
        }) as typeof fetch,
      }),
    );
  }
});

test("Gemini image response missing an image is rejected and never uploads to Cloudinary", async () => {
  let uploadCalls = 0;
  await assert.rejects(
    generateAndStoreBlogImage(imageInput(), {
      env,
      fetcher: (async (input, init) => {
        const url = String(input);
        if (url.endsWith("/v1beta/interactions")) return Response.json({ status: "completed" });
        if (url.includes("api.cloudinary.com") && init?.method === "POST") uploadCalls += 1;
        if (url.includes("api.cloudinary.com")) return new Response("missing", { status: 404 });
        throw new Error(`Unexpected request ${url}`);
      }) as typeof fetch,
    }),
    /no image in the interaction response/,
  );
  assert.equal(uploadCalls, 0);
});

test("transient Gemini image failures use exponential backoff and do not expose the API key", async () => {
  const delays: number[] = [];
  let calls = 0;
  await assert.rejects(
    generateAndStoreBlogImage(imageInput(), {
      env,
      sleep: async (delay) => void delays.push(delay),
      fetcher: (async (input) => {
        const url = String(input);
        if (url.includes("api.cloudinary.com")) return new Response("missing", { status: 404 });
        if (url.endsWith("/v1beta/interactions")) {
          calls += 1;
          return new Response("temporary unavailable", { status: 503 });
        }
        throw new Error(`Unexpected request ${url}`);
      }) as typeof fetch,
    }),
    (error: unknown) =>
      error instanceof BlogImageTransientError && !error.message.includes(env.GEMINI_API_KEY!),
  );
  assert.equal(calls, 3);
  assert.deepEqual(delays, [1000, 2000]);
});

test("permanent Gemini image errors are not retried", async () => {
  let calls = 0;
  await assert.rejects(
    generateAndStoreBlogImage(imageInput(), {
      env,
      fetcher: (async (input) => {
        const url = String(input);
        if (url.includes("api.cloudinary.com")) return new Response("missing", { status: 404 });
        if (url.endsWith("/v1beta/interactions")) {
          calls += 1;
          return new Response("forbidden", { status: 403 });
        }
        throw new Error(`Unexpected request ${url}`);
      }) as typeof fetch,
    }),
    /HTTP 403/,
  );
  assert.equal(calls, 1);
});

test("readiness checks Gemini image model metadata and Cloudinary without generating or uploading", async () => {
  const requests: Array<{ url: string; method: string; headers: Headers }> = [];
  const result = await checkBlogImageReadiness({
    env,
    now: () => 1_800_000_000_000,
    fetcher: (async (input, init) => {
      const url = String(input);
      requests.push({ url, method: init?.method ?? "GET", headers: new Headers(init?.headers) });
      if (url.endsWith(`/v1beta/models/${GEMINI_IMAGE_MODEL}`))
        return Response.json({ name: `models/${GEMINI_IMAGE_MODEL}` });
      if (url.includes("api.cloudinary.com")) return Response.json({ resources: [] });
      throw new Error(`Unexpected readiness request ${url}`);
    }) as typeof fetch,
  });
  assert.equal(result.configured, true);
  assert.equal(result.provider, "gemini");
  assert.equal(result.model, GEMINI_IMAGE_MODEL);
  assert.equal(result.providerConnection, "verified");
  assert.equal(result.storageConnection, "verified");
  assert.equal(result.fallbackConnection, "not-configured");
  assert.equal(result.usable, true);
  assert.equal(result.uploadVerified, false);
  assert.equal(requests.length, 2);
  assert.ok(requests.every((request) => request.method === "GET"));
  assert.equal(requests[0]?.headers.get("x-goog-api-key"), env.GEMINI_API_KEY);
});

test("imageUsable stays false unless both Gemini image model access and Cloudinary pass", async () => {
  const geminiFailure = await checkBlogImageReadiness({
    env,
    fetcher: (async (input) =>
      String(input).includes("generativelanguage.googleapis.com")
        ? new Response("forbidden", { status: 403 })
        : Response.json({ resources: [] })) as typeof fetch,
  });
  assert.equal(geminiFailure.providerConnection, "failed");
  assert.equal(geminiFailure.storageConnection, "verified");
  assert.equal(geminiFailure.usable, false);

  const cloudinaryFailure = await checkBlogImageReadiness({
    env,
    fetcher: (async (input) =>
      String(input).includes("generativelanguage.googleapis.com")
        ? Response.json({ name: `models/${GEMINI_IMAGE_MODEL}` })
        : new Response("forbidden", { status: 403 })) as typeof fetch,
  });
  assert.equal(cloudinaryFailure.providerConnection, "verified");
  assert.equal(cloudinaryFailure.storageConnection, "failed");
  assert.equal(cloudinaryFailure.usable, false);
});

test("a retry recovers its deterministic Cloudinary asset without another Gemini request", async () => {
  const publicId = `rylestate/blog/blog-${(await import("node:crypto")).createHash("sha256").update("blog-one").digest("hex").slice(0, 32)}`;
  let requests = 0;
  const stored = await generateAndStoreBlogImage(imageInput(), {
    env,
    fetcher: (async (input) => {
      requests += 1;
      const url = String(input);
      if (url.includes("api.cloudinary.com"))
        return Response.json({
          ...cloudinaryAsset(publicId),
          context: {
            custom: {
              model: encodeURIComponent(`gemini-image:${GEMINI_IMAGE_MODEL}`),
              source: "gemini",
            },
          },
        });
      if (url.includes("res.cloudinary.com"))
        return new Response(null, { status: 200, headers: { "content-type": "image/webp" } });
      throw new Error(`Unexpected request ${url}`);
    }) as typeof fetch,
  });
  assert.equal(requests, 2);
  assert.equal(stored.publicId, publicId);
  assert.equal(stored.provider, "gemini");
});

test("Cloudinary upload failures never return a publishable Gemini image", async () => {
  const bytes = await generatedPng();
  await assert.rejects(
    generateAndStoreBlogImage(imageInput(), {
      env,
      fetcher: (async (input, init) => {
        const url = String(input);
        if (url.endsWith("/v1beta/interactions"))
          return Response.json({
            output_image: { data: bytes.toString("base64"), mime_type: "image/png" },
          });
        if (url.includes("api.cloudinary.com") && init?.method === "GET")
          return new Response("missing", { status: 404 });
        if (url.includes("api.cloudinary.com") && init?.method === "POST")
          return new Response("invalid credentials", { status: 401 });
        throw new Error(`Unexpected request ${url}`);
      }) as typeof fetch,
    }),
    /Cloudinary image upload returned HTTP 401/,
  );
});
