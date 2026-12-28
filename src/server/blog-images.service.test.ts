import assert from "node:assert/strict";
import { test } from "node:test";
import {
  assertBlogImageConfiguration,
  BlogImageTransientError,
  checkBlogImageReadiness,
  generateAndStoreBlogImage,
} from "./blog-images.service.ts";

const config = {
  BLOG_IMAGE_PROVIDER: "replicate",
  BLOG_IMAGE_MODEL: "black-forest-labs/flux-schnell",
  REPLICATE_API_TOKEN: "replicate-test-secret",
  CLOUDINARY_CLOUD_NAME: "test-cloud",
  CLOUDINARY_API_KEY: "cloud-test-key",
  CLOUDINARY_API_SECRET: "cloud-test-secret",
} as NodeJS.ProcessEnv;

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
      return Response.json({ resources: [] });
    }) as typeof fetch,
  });
  assert.equal(result.configured, true);
  assert.equal(result.providerConnection, "verified");
  assert.equal(result.storageConnection, "verified");
  assert.equal(result.uploadVerified, false);
  assert.equal(requests.length, 2);
  assert.ok(requests.every((request) => request.startsWith("GET ")));
});
