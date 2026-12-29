import { createHash } from "node:crypto";
import sharp from "sharp";

export class BlogImageTransientError extends Error {
  constructor(
    message: string,
    readonly fallbackProvider?: "pexels",
  ) {
    super(message);
  }
}

export class BlogImagePaymentRequiredError extends Error {}

export class BlogImageFallbackError extends Error {
  constructor(
    message: string,
    readonly fallbackProvider: "pexels" = "pexels",
  ) {
    super(message);
  }
}

export type ImageAttribution = {
  provider: "Pexels";
  photographer: string;
  photographerUrl: string;
  sourceUrl: string;
  license: "Pexels License";
  licenseUrl: string;
};

export type StoredBlogImage = {
  provider: "replicate" | "pexels";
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
  attribution?: ImageAttribution;
};

type ImageConfig = {
  provider: string;
  fallbackProvider: string;
  replicateToken: string;
  pexelsApiKey: string;
  model: string;
  cloudName: string;
  cloudinaryApiKey: string;
  cloudinaryApiSecret: string;
};

type ImageDependencies = {
  env?: NodeJS.ProcessEnv;
  fetcher?: typeof fetch;
  now?: () => number;
  sleep?: (ms: number) => Promise<void>;
};

function configFrom(env: NodeJS.ProcessEnv): ImageConfig {
  return {
    provider: env["BLOG_IMAGE_PROVIDER"]?.trim() || "replicate",
    fallbackProvider: env["BLOG_IMAGE_FALLBACK_PROVIDER"]?.trim().toLowerCase() || "",
    replicateToken: env["REPLICATE_API_TOKEN"]?.trim() || "",
    pexelsApiKey: env["PEXELS_API_KEY"]?.trim() || "",
    model: env["BLOG_IMAGE_MODEL"]?.trim() || "black-forest-labs/flux-schnell",
    cloudName: env["CLOUDINARY_CLOUD_NAME"]?.trim() || "",
    cloudinaryApiKey: env["CLOUDINARY_API_KEY"]?.trim() || "",
    cloudinaryApiSecret: env["CLOUDINARY_API_SECRET"]?.trim() || "",
  };
}

function validateConfig(config: ImageConfig) {
  if (!["replicate", "pexels"].includes(config.provider))
    throw new Error("BLOG_IMAGE_PROVIDER must be replicate or pexels.");
  if (config.provider === "replicate" && !config.replicateToken)
    throw new Error("REPLICATE_API_TOKEN is missing on the backend.");
  if (config.provider === "replicate" && !/^[a-z0-9-]+\/[a-z0-9-]+$/i.test(config.model))
    throw new Error("BLOG_IMAGE_MODEL must use the Replicate owner/model format.");
  if (config.provider === "pexels" && !config.pexelsApiKey)
    throw new Error("PEXELS_API_KEY is missing on the backend.");
  if (config.fallbackProvider && config.fallbackProvider !== "pexels")
    throw new Error("BLOG_IMAGE_FALLBACK_PROVIDER must be empty or pexels.");
  if (config.provider === config.fallbackProvider)
    throw new Error("BLOG_IMAGE_FALLBACK_PROVIDER must differ from BLOG_IMAGE_PROVIDER.");
  if (config.fallbackProvider === "pexels" && !config.pexelsApiKey)
    throw new Error("PEXELS_API_KEY is required when BLOG_IMAGE_FALLBACK_PROVIDER=pexels.");
  if (!config.cloudName || !config.cloudinaryApiKey || !config.cloudinaryApiSecret)
    throw new Error("Cloudinary credentials are incomplete on the backend.");
}

export function assertBlogImageConfiguration(env: NodeJS.ProcessEnv = process.env) {
  validateConfig(configFrom(env));
}

function responseFailure(stage: string, status: number) {
  const message = `${stage} returned HTTP ${status}.`;
  if (stage === "Replicate image generation" && status === 402)
    return new BlogImagePaymentRequiredError(message);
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
  const custom =
    asset["context"] && typeof asset["context"] === "object"
      ? (asset["context"] as Record<string, unknown>)["custom"]
      : null;
  const context = custom && typeof custom === "object" ? (custom as Record<string, unknown>) : {};
  const model = decodeContextString(context["model"]);
  const attribution = parseAttribution(context);
  return {
    provider: model.startsWith("pexels:") ? "pexels" : "replicate",
    model: model || "black-forest-labs/flux-schnell",
    storage: "cloudinary",
    publicId: expectedPublicId,
    ...(typeof asset["asset_id"] === "string" ? { assetId: asset["asset_id"] } : {}),
    url: url.toString(),
    altText,
    width,
    height,
    bytes,
    format,
    ...(attribution ? { attribution } : {}),
  };
}

function decodeContextString(value: unknown) {
  if (typeof value !== "string") return "";
  try {
    return decodeURIComponent(value);
  } catch {
    return "";
  }
}

function parseAttribution(context: Record<string, unknown>): ImageAttribution | undefined {
  if (context["source"] !== "pexels") return undefined;
  const photographer = decodeContextString(context["photographer"]);
  const photographerUrl = safeUrl(context["photographer_url"], "pexels.com");
  const sourceUrl = safeUrl(context["source_url"], "pexels.com");
  if (!photographer || !photographerUrl || !sourceUrl) return undefined;
  return {
    provider: "Pexels",
    photographer,
    photographerUrl: photographerUrl.toString(),
    sourceUrl: sourceUrl.toString(),
    license: "Pexels License",
    licenseUrl: "https://www.pexels.com/license/",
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

function pexelsPhotoFrom(value: unknown) {
  if (!value || typeof value !== "object") return null;
  const photo = value as Record<string, unknown>;
  const src = photo["src"];
  const sources = src && typeof src === "object" ? (src as Record<string, unknown>) : {};
  const imageUrl = safeUrl(sources["large2x"] ?? sources["large"], "images.pexels.com");
  const sourceUrl = safeUrl(photo["url"], "pexels.com");
  const photographerUrl = safeUrl(photo["photographer_url"], "pexels.com");
  const id = typeof photo["id"] === "number" ? String(photo["id"]) : "";
  const photographer =
    typeof photo["photographer"] === "string" ? photo["photographer"].trim() : "";
  const width = Number(photo["width"]);
  const height = Number(photo["height"]);
  if (
    !/^\d+$/.test(id) ||
    !photographer ||
    !imageUrl ||
    !sourceUrl ||
    !photographerUrl ||
    width < 1000 ||
    height < 560 ||
    width / height < 1.55
  )
    return null;
  return {
    id,
    imageUrl,
    attribution: {
      provider: "Pexels" as const,
      photographer,
      photographerUrl: photographerUrl.toString(),
      sourceUrl: sourceUrl.toString(),
      license: "Pexels License" as const,
      licenseUrl: "https://www.pexels.com/license/",
    },
  };
}

async function downloadPexelsPhoto(url: URL, fetcher: typeof fetch) {
  const response = await request(
    fetcher,
    url,
    { method: "GET", redirect: "error", signal: AbortSignal.timeout(30_000) },
    "Pexels photo download",
  );
  if (!response.ok) throw responseFailure("Pexels photo download", response.status);
  const contentType = response.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase();
  if (!contentType || !["image/jpeg", "image/png", "image/webp"].includes(contentType))
    throw new Error("Pexels photo URL did not serve a supported image format.");
  const advertisedLength = Number(response.headers.get("content-length"));
  if (Number.isFinite(advertisedLength) && advertisedLength > 12 * 1024 * 1024)
    throw new Error("Pexels photo exceeds the 12 MB source size limit.");
  const reader = response.body?.getReader();
  if (!reader) throw new Error("Pexels photo response had no body.");
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    totalBytes += value.byteLength;
    if (totalBytes > 12 * 1024 * 1024) {
      await reader.cancel();
      throw new Error("Pexels photo exceeds the 12 MB source size limit.");
    }
    chunks.push(value);
  }
  if (totalBytes < 1000) throw new Error("Pexels photo has an invalid file size.");
  const source = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    source.set(chunk, offset);
    offset += chunk.byteLength;
  }
  try {
    const output = await sharp(source, { limitInputPixels: 40_000_000 })
      .rotate()
      .resize(1600, 900, { fit: "cover", position: "attention" })
      .webp({ quality: 85 })
      .toBuffer();
    if (output.byteLength < 1000 || output.byteLength > 12 * 1024 * 1024)
      throw new Error("Optimized Pexels photo has an invalid file size.");
    return new Uint8Array(output);
  } catch {
    throw new Error("Pexels photo could not be validated and optimized as WebP.");
  }
}

async function generatePexelsImage(
  description: string,
  apiKey: string,
  fetcher: typeof fetch,
  sleep: (ms: number) => Promise<void>,
) {
  const query = description.replace(/\s+/g, " ").trim().slice(0, 100);
  if (!query) throw new Error("Pexels image search requires a relevant article description.");
  let lastError: unknown;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const searchUrl = new URL("https://api.pexels.com/v1/search");
      searchUrl.searchParams.set("query", query);
      searchUrl.searchParams.set("orientation", "landscape");
      searchUrl.searchParams.set("size", "large");
      searchUrl.searchParams.set("per_page", "15");
      const response = await request(
        fetcher,
        searchUrl,
        {
          method: "GET",
          headers: { Authorization: apiKey },
          signal: AbortSignal.timeout(15_000),
        },
        "Pexels image search",
      );
      if (!response.ok) throw responseFailure("Pexels image search", response.status);
      const body = (await response.json().catch(() => null)) as Record<string, unknown> | null;
      const photos = Array.isArray(body?.["photos"]) ? body["photos"] : [];
      const photo = photos.map(pexelsPhotoFrom).find((candidate) => candidate !== null);
      if (!photo) throw new Error("Pexels returned no valid relevant landscape photos.");
      return {
        bytes: await downloadPexelsPhoto(photo.imageUrl, fetcher),
        model: `pexels:${photo.id}`,
        attribution: photo.attribution,
      };
    } catch (error) {
      lastError = error;
      if (!(error instanceof BlogImageTransientError) || attempt === 3) throw error;
      await sleep(500 * 2 ** (attempt - 1));
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Pexels image search failed.");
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
  attribution: ImageAttribution | undefined,
  config: ImageConfig,
  now: number,
  fetcher: typeof fetch,
) {
  const timestamp = String(Math.floor(now / 1000));
  const context = attribution
    ? [
        `model=${encodeURIComponent(model)}`,
        "source=pexels",
        `photographer=${encodeURIComponent(attribution.photographer)}`,
        `photographer_url=${encodeURIComponent(attribution.photographerUrl)}`,
        `source_url=${encodeURIComponent(attribution.sourceUrl)}`,
      ].join("|")
    : `model=${encodeURIComponent(model)}|source=blog-automation`;
  const parameters = {
    context,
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
  input: {
    blogId: string;
    title: string;
    category: string;
    description: string;
    altText: string;
    preferFallback?: boolean;
  },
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
  const description = `${input.title}. Category: ${input.category}. Image direction: ${input.description}`;
  const sleep =
    dependencies.sleep ?? ((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)));
  let bytes: Uint8Array;
  let imageModel: string;
  let attribution: ImageAttribution | undefined;
  let fallbackInUse = false;
  let replicatePaymentRequired = Boolean(input.preferFallback);
  const usePexels = input.preferFallback || config.provider === "pexels";
  if (usePexels) {
    fallbackInUse = true;
    if (!config.pexelsApiKey)
      throw new BlogImageFallbackError(
        "Pexels fallback is selected but PEXELS_API_KEY is missing.",
      );
    try {
      const generated = await generatePexelsImage(description, config.pexelsApiKey, fetcher, sleep);
      bytes = generated.bytes;
      imageModel = generated.model;
      attribution = generated.attribution;
    } catch (error) {
      if (input.preferFallback) {
        const paymentContext = "Replicate image generation returned HTTP 402; ";
        if (error instanceof BlogImageTransientError)
          throw new BlogImageTransientError(
            `${paymentContext}Pexels fallback failed temporarily: ${error.message}`,
            "pexels",
          );
        throw new BlogImageFallbackError(
          `${paymentContext}Pexels fallback failed: ${error instanceof Error ? error.message : "image unavailable"}.`,
        );
      }
      throw error;
    }
  } else {
    try {
      const generated = await generateImage(
        description,
        config.model,
        config.replicateToken,
        fetcher,
      );
      bytes = await downloadGeneratedImage(generated.url, fetcher);
      imageModel = config.model;
    } catch (error) {
      if (!(error instanceof BlogImagePaymentRequiredError)) throw error;
      if (config.fallbackProvider !== "pexels" || !config.pexelsApiKey) throw error;
      replicatePaymentRequired = true;
      try {
        fallbackInUse = true;
        const generated = await generatePexelsImage(
          description,
          config.pexelsApiKey,
          fetcher,
          sleep,
        );
        bytes = generated.bytes;
        imageModel = generated.model;
        attribution = generated.attribution;
      } catch (fallbackError) {
        const reason = replicatePaymentRequired
          ? "Replicate image generation returned HTTP 402; "
          : "";
        if (fallbackError instanceof BlogImageTransientError)
          throw new BlogImageTransientError(
            `${reason}Pexels fallback failed temporarily: ${fallbackError.message}`,
            "pexels",
          );
        throw new BlogImageFallbackError(
          `${reason}Pexels fallback failed: ${fallbackError instanceof Error ? fallbackError.message : "image unavailable"}.`,
        );
      }
    }
  }
  let uploaded: StoredBlogImage;
  try {
    uploaded = await uploadImage(
      bytes,
      publicId,
      imageModel,
      attribution,
      config,
      dependencies.now?.() ?? Date.now(),
      fetcher,
    );
  } catch (error) {
    if (fallbackInUse && error instanceof BlogImageTransientError)
      throw new BlogImageTransientError(error.message, "pexels");
    if (fallbackInUse)
      throw new BlogImageFallbackError(
        `${replicatePaymentRequired ? "Replicate image generation returned HTTP 402; " : ""}Pexels image storage failed: ${error instanceof Error ? error.message : "image unavailable"}.`,
      );
    throw error;
  }
  return { ...uploaded, altText, model: imageModel, ...(attribution ? { attribution } : {}) };
}

export async function checkBlogImageReadiness(dependencies: ImageDependencies = {}) {
  const config = configFrom(dependencies.env ?? process.env);
  const primaryConfigured =
    config.provider === "replicate"
      ? Boolean(config.replicateToken && /^[a-z0-9-]+\/[a-z0-9-]+$/i.test(config.model))
      : config.provider === "pexels"
        ? Boolean(config.pexelsApiKey)
        : false;
  const fallbackConfigured =
    !config.fallbackProvider ||
    (config.fallbackProvider === "pexels" && Boolean(config.pexelsApiKey));
  const configured = Boolean(
    primaryConfigured &&
    fallbackConfigured &&
    config.provider !== config.fallbackProvider &&
    config.cloudName &&
    config.cloudinaryApiKey &&
    config.cloudinaryApiSecret,
  );
  const result = {
    configured,
    provider: config.provider,
    model: config.model,
    fallbackProvider: config.fallbackProvider || null,
    fallbackConfigured,
    providerConnection: "not-checked" as "not-checked" | "verified" | "failed",
    fallbackConnection: (config.fallbackProvider ? "not-checked" : "not-configured") as
      "not-configured" | "not-checked" | "verified" | "failed",
    storageConnection: "not-checked" as "not-checked" | "verified" | "failed",
    uploadVerified: false,
    usable: false,
    checkedAt: new Date(dependencies.now?.() ?? Date.now()).toISOString(),
    error: null as string | null,
  };
  if (!configured) {
    result.error = "Image provider and Cloudinary credentials are incomplete.";
    return result;
  }
  const fetcher = dependencies.fetcher ?? fetch;
  const checkPexels = async () => {
    const url = new URL("https://api.pexels.com/v1/search");
    url.searchParams.set("query", "real estate home interior exterior");
    url.searchParams.set("orientation", "landscape");
    url.searchParams.set("per_page", "1");
    const response = await request(
      fetcher,
      url,
      {
        method: "GET",
        headers: { Authorization: config.pexelsApiKey },
        signal: AbortSignal.timeout(12_000),
      },
      "Pexels readiness check",
    );
    if (!response.ok) throw responseFailure("Pexels readiness check", response.status);
    const body = (await response.json().catch(() => null)) as Record<string, unknown> | null;
    if (
      !Array.isArray(body?.["photos"]) ||
      !body["photos"].map(pexelsPhotoFrom).some((photo) => photo !== null)
    )
      throw new Error("Pexels returned no photos during its readiness check.");
  };
  if (config.provider === "replicate") {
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
  } else {
    try {
      await checkPexels();
      result.providerConnection = "verified";
    } catch (error) {
      result.providerConnection = "failed";
      result.error = error instanceof Error ? error.message : "Pexels connection failed.";
    }
  }
  if (config.fallbackProvider === "pexels") {
    try {
      await checkPexels();
      result.fallbackConnection = "verified";
    } catch (error) {
      result.fallbackConnection = "failed";
      result.error ??=
        error instanceof Error ? error.message : "Pexels fallback connection failed.";
    }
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
  result.usable =
    result.storageConnection === "verified" &&
    (result.providerConnection === "verified" || result.fallbackConnection === "verified");
  return result;
}
