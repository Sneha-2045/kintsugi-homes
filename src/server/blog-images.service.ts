import { createHash } from "node:crypto";
import sharp from "sharp";

export class BlogImageTransientError extends Error {
  constructor(
    message: string,
    readonly fallbackProvider?: "pixabay",
  ) {
    super(message);
  }
}

export class BlogImagePaymentRequiredError extends Error {}

export class BlogImageFallbackError extends Error {
  constructor(
    message: string,
    readonly fallbackProvider: "pixabay" = "pixabay",
  ) {
    super(message);
  }
}

export type ImageAttribution = {
  provider: "Pixabay" | "Pexels";
  photographer: string;
  photographerUrl: string;
  sourceUrl: string;
  license: "Pixabay Content License" | "Pexels License";
  licenseUrl: string;
};

export type StoredBlogImage = {
  provider: "replicate" | "pixabay" | "pexels";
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
  pixabayApiKey: string;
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
  const provider = env["BLOG_IMAGE_PROVIDER"]?.trim().toLowerCase() || "pixabay";
  const requestedFallback = env["BLOG_IMAGE_FALLBACK_PROVIDER"]?.trim().toLowerCase() || "";
  return {
    provider,
    // Ignore a stale legacy fallback setting when Pixabay is now the selected primary.
    fallbackProvider:
      provider === "pixabay"
        ? ""
        : requestedFallback === "pexels" || requestedFallback === "pixabay"
          ? "pixabay"
          : requestedFallback,
    replicateToken: env["REPLICATE_API_TOKEN"]?.trim() || "",
    pixabayApiKey: env["PIXABAY_API_KEY"]?.trim() || "",
    model: env["BLOG_IMAGE_MODEL"]?.trim() || "black-forest-labs/flux-schnell",
    cloudName: env["CLOUDINARY_CLOUD_NAME"]?.trim() || "",
    cloudinaryApiKey: env["CLOUDINARY_API_KEY"]?.trim() || "",
    cloudinaryApiSecret: env["CLOUDINARY_API_SECRET"]?.trim() || "",
  };
}

function validateConfig(config: ImageConfig) {
  if (!["replicate", "pixabay"].includes(config.provider))
    throw new Error("BLOG_IMAGE_PROVIDER must be replicate or pixabay.");
  if (config.provider === "replicate" && !config.replicateToken)
    throw new Error("REPLICATE_API_TOKEN is missing on the backend.");
  if (config.provider === "replicate" && !/^[a-z0-9-]+\/[a-z0-9-]+$/i.test(config.model))
    throw new Error("BLOG_IMAGE_MODEL must use the Replicate owner/model format.");
  if (config.provider === "pixabay" && !config.pixabayApiKey)
    throw new Error("PIXABAY_API_KEY is missing on the backend.");
  if (config.fallbackProvider && config.fallbackProvider !== "pixabay")
    throw new Error("BLOG_IMAGE_FALLBACK_PROVIDER must be empty or pixabay.");
  if (config.provider === config.fallbackProvider)
    throw new Error("BLOG_IMAGE_FALLBACK_PROVIDER must differ from BLOG_IMAGE_PROVIDER.");
  if (config.fallbackProvider === "pixabay" && !config.pixabayApiKey)
    throw new Error("PIXABAY_API_KEY is required when BLOG_IMAGE_FALLBACK_PROVIDER=pixabay.");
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
    provider: model.startsWith("pixabay:")
      ? "pixabay"
      : model.startsWith("pexels:")
        ? "pexels"
        : "replicate",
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
  const provider = context["source"];
  if (provider !== "pexels" && provider !== "pixabay") return undefined;
  const photographer = decodeContextString(context["photographer"]);
  const domain = provider === "pixabay" ? "pixabay.com" : "pexels.com";
  const photographerUrl = safeUrl(context["photographer_url"], domain);
  const sourceUrl = safeUrl(context["source_url"], domain);
  if (!photographer || !photographerUrl || !sourceUrl) return undefined;
  return {
    provider: provider === "pixabay" ? "Pixabay" : "Pexels",
    photographer,
    photographerUrl: photographerUrl.toString(),
    sourceUrl: sourceUrl.toString(),
    license: provider === "pixabay" ? "Pixabay Content License" : "Pexels License",
    licenseUrl:
      provider === "pixabay"
        ? "https://pixabay.com/service/terms/"
        : "https://www.pexels.com/license/",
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

const imageRelevanceStopWords = new Set([
  "a",
  "an",
  "and",
  "are",
  "balance",
  "before",
  "can",
  "checklist",
  "compare",
  "comparing",
  "for",
  "from",
  "guide",
  "how",
  "into",
  "practical",
  "the",
  "to",
  "with",
]);

function imageRelevanceTokens(value: string) {
  return new Set(
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .split(/\s+/)
      .filter((token) => token.length >= 4 && !imageRelevanceStopWords.has(token)),
  );
}

function pixabayPhotoFrom(value: unknown, relevanceText: string) {
  if (!value || typeof value !== "object") return null;
  const photo = value as Record<string, unknown>;
  const imageUrl = safeUrl(photo["largeImageURL"], "pixabay.com");
  const sourceUrl = safeUrl(photo["pageURL"], "pixabay.com");
  const id = typeof photo["id"] === "number" ? String(photo["id"]) : "";
  const photographer = typeof photo["user"] === "string" ? photo["user"].trim() : "";
  const photographerId = Number(photo["user_id"]);
  const photographerUrl =
    photographer && Number.isSafeInteger(photographerId) && photographerId > 0
      ? safeUrl(
          `https://pixabay.com/users/${encodeURIComponent(photographer)}-${photographerId}/`,
          "pixabay.com",
        )
      : null;
  const width = Number(photo["imageWidth"]);
  const height = Number(photo["imageHeight"]);
  const tags = typeof photo["tags"] === "string" ? photo["tags"] : "";
  const topicTokens = imageRelevanceTokens(relevanceText);
  const tagTokens = imageRelevanceTokens(tags);
  const relevance = [...topicTokens].filter((token) => tagTokens.has(token)).length;
  if (
    !/^\d+$/.test(id) ||
    !photographer ||
    !imageUrl ||
    !sourceUrl ||
    !photographerUrl ||
    width < 1000 ||
    height < 560 ||
    width / height < 1.55 ||
    relevance < 1
  )
    return null;
  return {
    id,
    imageUrl,
    relevance,
    attribution: {
      provider: "Pixabay" as const,
      photographer,
      photographerUrl: photographerUrl.toString(),
      sourceUrl: sourceUrl.toString(),
      license: "Pixabay Content License" as const,
      licenseUrl: "https://pixabay.com/service/terms/",
    },
  };
}

async function downloadStockPhoto(url: URL, fetcher: typeof fetch) {
  const response = await request(
    fetcher,
    url,
    { method: "GET", redirect: "follow", signal: AbortSignal.timeout(30_000) },
    "Pixabay photo download",
  );
  if (!response.ok) throw responseFailure("Pixabay photo download", response.status);
  if (response.url && !safeUrl(response.url, "pixabay.com"))
    throw new Error("Pixabay photo download redirected to an untrusted host.");
  const contentType = response.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase();
  if (!contentType || !["image/jpeg", "image/png", "image/webp"].includes(contentType))
    throw new Error("Pixabay photo URL did not serve a supported image format.");
  const advertisedLength = Number(response.headers.get("content-length"));
  if (Number.isFinite(advertisedLength) && advertisedLength > 12 * 1024 * 1024)
    throw new Error("Pixabay photo exceeds the 12 MB source size limit.");
  const reader = response.body?.getReader();
  if (!reader) throw new Error("Pixabay photo response had no body.");
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    totalBytes += value.byteLength;
    if (totalBytes > 12 * 1024 * 1024) {
      await reader.cancel();
      throw new Error("Pixabay photo exceeds the 12 MB source size limit.");
    }
    chunks.push(value);
  }
  if (totalBytes < 1000) throw new Error("Pixabay photo has an invalid file size.");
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
      throw new Error("Optimized Pixabay photo has an invalid file size.");
    return new Uint8Array(output);
  } catch {
    throw new Error("Pixabay photo could not be validated and optimized as WebP.");
  }
}

async function generatePixabayImage(
  title: string,
  category: string,
  description: string,
  apiKey: string,
  fetcher: typeof fetch,
  sleep: (ms: number) => Promise<void>,
) {
  const query = `${title} ${category}`.replace(/\s+/g, " ").trim().slice(0, 100);
  const relevanceText = `${title} ${category} ${description}`;
  if (!query) throw new Error("Pixabay image search requires an article title and category.");
  let lastError: unknown;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const searchUrl = new URL("https://pixabay.com/api/");
      searchUrl.searchParams.set("key", apiKey);
      searchUrl.searchParams.set("q", query);
      searchUrl.searchParams.set("image_type", "photo");
      searchUrl.searchParams.set("orientation", "horizontal");
      searchUrl.searchParams.set("safesearch", "true");
      searchUrl.searchParams.set("per_page", "20");
      const response = await request(
        fetcher,
        searchUrl,
        {
          method: "GET",
          signal: AbortSignal.timeout(15_000),
        },
        "Pixabay image search",
      );
      if (!response.ok) throw responseFailure("Pixabay image search", response.status);
      const body = (await response.json().catch(() => null)) as Record<string, unknown> | null;
      const photos = Array.isArray(body?.["hits"]) ? body["hits"] : [];
      const photo = photos
        .map((candidate) => pixabayPhotoFrom(candidate, relevanceText))
        .filter((candidate) => candidate !== null)
        .sort((left, right) => right.relevance - left.relevance)[0];
      if (!photo) throw new Error("Pixabay returned no valid relevant landscape photos.");
      return {
        bytes: await downloadStockPhoto(photo.imageUrl, fetcher),
        model: `pixabay:${photo.id}`,
        attribution: photo.attribution,
      };
    } catch (error) {
      lastError = error;
      if (!(error instanceof BlogImageTransientError) || attempt === 3) throw error;
      await sleep(500 * 2 ** (attempt - 1));
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Pixabay image search failed.");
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
        `source=${attribution.provider.toLowerCase()}`,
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
  return { ...result, provider: model.startsWith("pixabay:") ? "pixabay" : "replicate", model };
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
  const usePixabay = input.preferFallback || config.provider === "pixabay";
  if (usePixabay) {
    fallbackInUse = true;
    if (!config.pixabayApiKey)
      throw new BlogImageFallbackError(
        "Pixabay image service is selected but PIXABAY_API_KEY is missing.",
      );
    try {
      const generated = await generatePixabayImage(
        input.title,
        input.category,
        description,
        config.pixabayApiKey,
        fetcher,
        sleep,
      );
      bytes = generated.bytes;
      imageModel = generated.model;
      attribution = generated.attribution;
    } catch (error) {
      if (input.preferFallback) {
        const paymentContext = "Replicate image generation returned HTTP 402; ";
        if (error instanceof BlogImageTransientError)
          throw new BlogImageTransientError(
            `${paymentContext}Pixabay fallback failed temporarily: ${error.message}`,
            "pixabay",
          );
        throw new BlogImageFallbackError(
          `${paymentContext}Pixabay fallback failed: ${error instanceof Error ? error.message : "image unavailable"}.`,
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
      if (config.fallbackProvider !== "pixabay" || !config.pixabayApiKey) throw error;
      replicatePaymentRequired = true;
      try {
        fallbackInUse = true;
        const generated = await generatePixabayImage(
          input.title,
          input.category,
          description,
          config.pixabayApiKey,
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
            `${reason}Pixabay fallback failed temporarily: ${fallbackError.message}`,
            "pixabay",
          );
        throw new BlogImageFallbackError(
          `${reason}Pixabay fallback failed: ${fallbackError instanceof Error ? fallbackError.message : "image unavailable"}.`,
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
      throw new BlogImageTransientError(error.message, "pixabay");
    if (fallbackInUse)
      throw new BlogImageFallbackError(
        `${replicatePaymentRequired ? "Replicate image generation returned HTTP 402; " : ""}Pixabay image storage failed: ${error instanceof Error ? error.message : "image unavailable"}.`,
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
      : config.provider === "pixabay"
        ? Boolean(config.pixabayApiKey)
        : false;
  const fallbackConfigured =
    !config.fallbackProvider ||
    (config.fallbackProvider === "pixabay" && Boolean(config.pixabayApiKey));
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
    model: config.provider === "pixabay" ? "Pixabay API" : config.model,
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
  const checkPixabay = async () => {
    const title = "real estate home interior exterior";
    const category = "Property Guides";
    const url = new URL("https://pixabay.com/api/");
    url.searchParams.set("key", config.pixabayApiKey);
    url.searchParams.set("q", `${title} ${category}`);
    url.searchParams.set("image_type", "photo");
    url.searchParams.set("orientation", "horizontal");
    url.searchParams.set("safesearch", "true");
    url.searchParams.set("per_page", "3");
    const response = await request(
      fetcher,
      url,
      {
        method: "GET",
        signal: AbortSignal.timeout(12_000),
      },
      "Pixabay readiness check",
    );
    if (!response.ok) throw responseFailure("Pixabay readiness check", response.status);
    const body = (await response.json().catch(() => null)) as Record<string, unknown> | null;
    if (
      !Array.isArray(body?.["hits"]) ||
      !body["hits"].map((photo) => pixabayPhotoFrom(photo, `${title} ${category}`)).some(Boolean)
    )
      throw new Error("Pixabay returned no relevant valid photos during its readiness check.");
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
      await checkPixabay();
      result.providerConnection = "verified";
    } catch (error) {
      result.providerConnection = "failed";
      result.error = error instanceof Error ? error.message : "Pixabay connection failed.";
    }
  }
  if (config.fallbackProvider === "pixabay") {
    try {
      await checkPixabay();
      result.fallbackConnection = "verified";
    } catch (error) {
      result.fallbackConnection = "failed";
      result.error ??=
        error instanceof Error ? error.message : "Pixabay fallback connection failed.";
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
