import { createHash } from "node:crypto";

export class BlogImageTransientError extends Error {}

export type StoredBlogImage = {
  provider: "replicate";
  model: string;
  storage: "cloudinary";
  publicId: string;
  assetId?: string;
  url: string;
  altText: string;
  width: number;
  height: number;
  bytes: number;
  format: string;
};

type ImageConfig = {
  provider: string;
  replicateToken: string;
  model: string;
  cloudName: string;
  cloudinaryApiKey: string;
  cloudinaryApiSecret: string;
};

type ImageDependencies = { env?: NodeJS.ProcessEnv; fetcher?: typeof fetch; now?: () => number };

function configFrom(env: NodeJS.ProcessEnv): ImageConfig {
  return {
    provider: env["BLOG_IMAGE_PROVIDER"]?.trim() || "replicate",
    replicateToken: env["REPLICATE_API_TOKEN"]?.trim() || "",
    model: env["BLOG_IMAGE_MODEL"]?.trim() || "black-forest-labs/flux-schnell",
    cloudName: env["CLOUDINARY_CLOUD_NAME"]?.trim() || "",
    cloudinaryApiKey: env["CLOUDINARY_API_KEY"]?.trim() || "",
    cloudinaryApiSecret: env["CLOUDINARY_API_SECRET"]?.trim() || "",
  };
}

function validateConfig(config: ImageConfig) {
  if (config.provider !== "replicate") throw new Error("BLOG_IMAGE_PROVIDER must be replicate.");
  if (!config.replicateToken) throw new Error("REPLICATE_API_TOKEN is missing on the backend.");
  if (!/^[a-z0-9-]+\/[a-z0-9-]+$/i.test(config.model))
    throw new Error("BLOG_IMAGE_MODEL must use the Replicate owner/model format.");
  if (!config.cloudName || !config.cloudinaryApiKey || !config.cloudinaryApiSecret)
    throw new Error("Cloudinary credentials are incomplete on the backend.");
}

export function assertBlogImageConfiguration(env: NodeJS.ProcessEnv = process.env) {
  validateConfig(configFrom(env));
}

function responseFailure(stage: string, status: number) {
  const message = `${stage} returned HTTP ${status}.`;
  return status === 408 ||
    status === 425 ||
    status === 429 ||
    status >= 500 ||
    (["Generated image download", "Public Cloudinary image check"].includes(stage) &&
      [404, 410].includes(status))
    ? new BlogImageTransientError(message)
    : new Error(message);
}

async function request(
  fetcher: typeof fetch,
  input: RequestInfo | URL,
  init: RequestInit,
  stage: string,
) {
  try {
    return await fetcher(input, init);
  } catch (error) {
    if (
      error instanceof TypeError ||
      (error instanceof Error && ["AbortError", "TimeoutError"].includes(error.name))
    )
      throw new BlogImageTransientError(`${stage} connection failed or timed out.`);
    throw error;
  }
}

function safeUrl(value: unknown, host: string) {
  if (typeof value !== "string") return null;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" &&
      (parsed.hostname === host || parsed.hostname.endsWith(`.${host}`))
      ? parsed
      : null;
  } catch {
    return null;
  }
}

function asImageRecord(
  value: unknown,
  expectedPublicId: string,
  altText: string,
): StoredBlogImage | null {
  if (!value || typeof value !== "object") return null;
  const asset = value as Record<string, unknown>;
  const url = safeUrl(asset["secure_url"], "res.cloudinary.com");
  if (!url || typeof asset["public_id"] !== "string" || asset["public_id"] !== expectedPublicId)
    return null;
  const width = Number(asset["width"]);
  const height = Number(asset["height"]);
  const bytes = Number(asset["bytes"]);
  if (
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width < 1000 ||
    height < 560 ||
    width / height < 1.65 ||
    width / height > 1.9
  )
    return null;
  if (!Number.isFinite(bytes) || bytes < 1000 || bytes > 12 * 1024 * 1024) return null;
  const format = typeof asset["format"] === "string" ? asset["format"].toLowerCase() : "";
  if (format !== "webp") return null;
  return {
    provider: "replicate",
    model:
      typeof asset["context"] === "object" &&
      asset["context"] &&
      typeof (asset["context"] as Record<string, unknown>)["custom"] === "object"
        ? String(
            ((asset["context"] as Record<string, unknown>)["custom"] as Record<string, unknown>)[
              "model"
            ] ?? "black-forest-labs/flux-schnell",
          )
        : "black-forest-labs/flux-schnell",
    storage: "cloudinary",
    publicId: expectedPublicId,
    ...(typeof asset["asset_id"] === "string" ? { assetId: asset["asset_id"] } : {}),
    url: url.toString(),
    altText,
    width,
    height,
    bytes,
    format,
  };
}

function cloudinaryResourceUrl(cloudName: string, publicId: string) {
  return `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/resources/image/upload/${publicId.split("/").map(encodeURIComponent).join("/")}`;
}

function cloudinaryAuth(config: ImageConfig) {
  return `Basic ${Buffer.from(`${config.cloudinaryApiKey}:${config.cloudinaryApiSecret}`).toString("base64")}`;
}

async function findCloudinaryAsset(
  config: ImageConfig,
  publicId: string,
  altText: string,
  fetcher: typeof fetch,
) {
  const response = await request(
    fetcher,
    cloudinaryResourceUrl(config.cloudName, publicId),
    {
      method: "GET",
      headers: { Authorization: cloudinaryAuth(config) },
      signal: AbortSignal.timeout(15_000),
    },
    "Cloudinary asset lookup",
  );
  if (response.status === 404) return null;
  if (!response.ok) throw responseFailure("Cloudinary asset lookup", response.status);
  const asset = asImageRecord(await response.json().catch(() => null), publicId, altText);
  if (!asset) throw new Error("Cloudinary returned an invalid blog image asset.");
  await verifyPublicCloudinaryImage(asset.url, fetcher);
  return asset;
}

async function verifyPublicCloudinaryImage(url: string, fetcher: typeof fetch) {
  const publicUrl = safeUrl(url, "res.cloudinary.com");
  if (!publicUrl) throw new Error("Cloudinary returned a non-public image URL.");
  const response = await request(
    fetcher,
    publicUrl,
    {
      method: "HEAD",
      signal: AbortSignal.timeout(12_000),
    },
    "Public Cloudinary image check",
  );
  if (!response.ok) throw responseFailure("Public Cloudinary image check", response.status);
  if (response.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() !== "image/webp")
    throw new Error("Cloudinary image URL did not serve a WebP image publicly.");
}

async function generateImage(
  description: string,
  model: string,
  token: string,
  fetcher: typeof fetch,
) {
  const endpoint = `https://api.replicate.com/v1/models/${model.split("/").map(encodeURIComponent).join("/")}/predictions`;
  const response = await request(
    fetcher,
    endpoint,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Prefer: "wait=60",
      },
      body: JSON.stringify({
        input: {
          prompt: `Create one polished editorial real-estate photograph for a housing education article. Topic: ${description}. Wide 16:9 composition, natural daylight, realistic architectural photography, clean premium magazine aesthetic, inclusive and welcoming, no people in focus, no text, no logos, no watermark, no signage with legible words. Depict the specific topic directly; avoid generic skyline-only imagery.`,
          aspect_ratio: "16:9",
          num_outputs: 1,
          output_format: "webp",
          output_quality: 85,
          go_fast: true,
        },
      }),
      signal: AbortSignal.timeout(90_000),
    },
    "Replicate image generation",
  );
  if (!response.ok) throw responseFailure("Replicate image generation", response.status);
  let prediction = (await response.json()) as Record<string, unknown>;
  for (
    let attempt = 0;
    prediction["status"] === "starting" || prediction["status"] === "processing";
    attempt += 1
  ) {
    if (attempt >= 40)
      throw new BlogImageTransientError("Replicate image generation timed out while processing.");
    const urls = prediction["urls"];
    const pollUrl =
      urls && typeof urls === "object"
        ? safeUrl((urls as Record<string, unknown>)["get"], "api.replicate.com")
        : null;
    if (!pollUrl) throw new Error("Replicate returned an invalid prediction status URL.");
    await new Promise((resolve) => setTimeout(resolve, 1500));
    const poll = await request(
      fetcher,
      pollUrl,
      {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(20_000),
      },
      "Replicate image status check",
    );
    if (!poll.ok) throw responseFailure("Replicate image status check", poll.status);
    prediction = (await poll.json()) as Record<string, unknown>;
  }
  if (prediction["status"] !== "succeeded") {
    const status = String(prediction["status"] ?? "unknown");
    if (status === "failed" || status === "canceled")
      throw new Error(`Replicate image generation ${status}.`);
    throw new BlogImageTransientError("Replicate image generation did not complete.");
  }
  const output = prediction["output"];
  const imageUrl = Array.isArray(output) ? output[0] : output;
  const parsed = safeUrl(imageUrl, "replicate.delivery");
  if (!parsed) throw new Error("Replicate returned no valid generated image URL.");
  return {
    url: parsed,
    predictionId: typeof prediction["id"] === "string" ? prediction["id"] : undefined,
  };
}

async function downloadGeneratedImage(url: URL, fetcher: typeof fetch) {
  const response = await request(
    fetcher,
    url,
    { method: "GET", redirect: "error", signal: AbortSignal.timeout(30_000) },
    "Generated image download",
  );
  if (!response.ok) throw responseFailure("Generated image download", response.status);
  const contentType = response.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase();
  if (contentType !== "image/webp") throw new Error("Replicate image output was not WebP.");
  const advertisedLength = Number(response.headers.get("content-length"));
  if (Number.isFinite(advertisedLength) && advertisedLength > 12 * 1024 * 1024)
    throw new Error("Generated image exceeds the 12 MB size limit.");
  const reader = response.body?.getReader();
  if (!reader) throw new Error("Generated image response had no body.");
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    totalBytes += value.byteLength;
    if (totalBytes > 12 * 1024 * 1024) {
      await reader.cancel();
      throw new Error("Generated image exceeds the 12 MB size limit.");
    }
    chunks.push(value);
  }
  if (totalBytes < 1000) throw new Error("Generated image has an invalid file size.");
  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}

function cloudinarySignature(parameters: Record<string, string>, apiSecret: string) {
  const serialized = Object.entries(parameters)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, value]) => `${key}=${value}`)
    .join("&");
  return createHash("sha1").update(`${serialized}${apiSecret}`).digest("hex");
}

async function uploadImage(
  bytes: Uint8Array,
  publicId: string,
  model: string,
  config: ImageConfig,
  now: number,
  fetcher: typeof fetch,
) {
  const timestamp = String(Math.floor(now / 1000));
  const parameters = {
    context: `model=${model}|source=blog-automation`,
    overwrite: "false",
    public_id: publicId,
    timestamp,
  };
  const form = new FormData();
  const imageBuffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(imageBuffer).set(bytes);
  form.set("file", new Blob([imageBuffer], { type: "image/webp" }), `${publicId}.webp`);
  form.set("api_key", config.cloudinaryApiKey);
  form.set("signature", cloudinarySignature(parameters, config.cloudinaryApiSecret));
  for (const [key, value] of Object.entries(parameters)) form.set(key, value);
  const response = await request(
    fetcher,
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(config.cloudName)}/image/upload`,
    {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(45_000),
    },
    "Cloudinary image upload",
  );
  if (response.status === 409 || response.status === 420) {
    const existing = await findCloudinaryAsset(config, publicId, "", fetcher);
    if (existing) return existing;
    if (response.status === 409)
      throw new BlogImageTransientError(
        "Cloudinary image conflict could not yet be recovered by public ID.",
      );
  }
  if (!response.ok) throw responseFailure("Cloudinary image upload", response.status);
  const result = asImageRecord(await response.json().catch(() => null), publicId, "");
  if (!result) throw new Error("Cloudinary upload succeeded without valid public image metadata.");
  await verifyPublicCloudinaryImage(result.url, fetcher);
  return result;
}

export async function generateAndStoreBlogImage(
  input: { blogId: string; title: string; category: string; description: string; altText: string },
  dependencies: ImageDependencies = {},
): Promise<StoredBlogImage> {
  const config = configFrom(dependencies.env ?? process.env);
  validateConfig(config);
  const fetcher = dependencies.fetcher ?? fetch;
  const safeId = createHash("sha256").update(input.blogId).digest("hex").slice(0, 32);
  const publicId = `rylestate/blog/blog-${safeId}`;
  const altText = input.altText.trim();
  if (!altText) throw new Error("Generated blog image alt text is missing.");
  const existing = await findCloudinaryAsset(config, publicId, altText, fetcher);
  if (existing) return { ...existing, altText };
  const generated = await generateImage(
    `${input.title}. Category: ${input.category}. Image direction: ${input.description}`,
    config.model,
    config.replicateToken,
    fetcher,
  );
  const bytes = await downloadGeneratedImage(generated.url, fetcher);
  const uploaded = await uploadImage(
    bytes,
    publicId,
    config.model,
    config,
    dependencies.now?.() ?? Date.now(),
    fetcher,
  );
  return { ...uploaded, altText, model: config.model };
}

export async function checkBlogImageReadiness(dependencies: ImageDependencies = {}) {
  const config = configFrom(dependencies.env ?? process.env);
  const configured = Boolean(
    config.provider === "replicate" &&
    config.replicateToken &&
    config.model &&
    config.cloudName &&
    config.cloudinaryApiKey &&
    config.cloudinaryApiSecret,
  );
  const result = {
    configured,
    provider: config.provider,
    model: config.model,
    providerConnection: "not-checked" as "not-checked" | "verified" | "failed",
    storageConnection: "not-checked" as "not-checked" | "verified" | "failed",
    uploadVerified: false,
    checkedAt: new Date(dependencies.now?.() ?? Date.now()).toISOString(),
    error: null as string | null,
  };
  if (!configured) {
    result.error = "Image provider and Cloudinary credentials are incomplete.";
    return result;
  }
  const fetcher = dependencies.fetcher ?? fetch;
  try {
    const provider = await request(
      fetcher,
      `https://api.replicate.com/v1/models/${config.model.split("/").map(encodeURIComponent).join("/")}`,
      {
        method: "GET",
        headers: { Authorization: `Bearer ${config.replicateToken}` },
        signal: AbortSignal.timeout(12_000),
      },
      "Replicate model check",
    );
    if (!provider.ok) throw responseFailure("Replicate model check", provider.status);
    const model = (await provider.json()) as Record<string, unknown>;
    if (typeof model["url"] !== "string" && typeof model["name"] !== "string")
      throw new Error("Replicate returned an invalid model response.");
    result.providerConnection = "verified";
  } catch (error) {
    result.providerConnection = "failed";
    result.error = error instanceof Error ? error.message : "Replicate connection failed.";
  }
  try {
    const response = await request(
      fetcher,
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(config.cloudName)}/resources/image/upload?max_results=1`,
      {
        method: "GET",
        headers: { Authorization: cloudinaryAuth(config) },
        signal: AbortSignal.timeout(12_000),
      },
      "Cloudinary read check",
    );
    if (!response.ok) throw responseFailure("Cloudinary read check", response.status);
    const body = (await response.json()) as Record<string, unknown>;
    if (!Array.isArray(body["resources"]))
      throw new Error("Cloudinary returned an invalid resource listing.");
    result.storageConnection = "verified";
  } catch (error) {
    result.storageConnection = "failed";
    result.error ??= error instanceof Error ? error.message : "Cloudinary connection failed.";
  }
  return result;
}
