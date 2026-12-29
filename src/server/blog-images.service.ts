import { createHash } from "node:crypto";
import sharp from "sharp";

export class BlogImageTransientError extends Error {
  constructor(message: string) {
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
  provider: "gemini" | "replicate" | "pixabay" | "pexels";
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
  createdAt?: Date;
  attribution?: ImageAttribution;
};

type ImageConfig = {
  geminiApiKey: string;
  cloudName: string;
  cloudinaryApiKey: string;
  cloudinaryApiSecret: string;
};

export const GEMINI_IMAGE_MODEL = "gemini-nano-banana-3";
const GEMINI_IMAGE_API_REVISION = "2026-05-20";
const GEMINI_API_ROOT = "https://generativelanguage.googleapis.com/v1beta";
const GEMINI_IMAGE_READINESS_MODEL = `gemini-readiness:${GEMINI_IMAGE_MODEL}`;
const GEMINI_IMAGE_READINESS_PUBLIC_ID = "rylestate/automation-readiness/gemini-image";
const GEMINI_IMAGE_READINESS_TTL_MS = 24 * 60 * 60 * 1000;

type ImageDependencies = {
  env?: NodeJS.ProcessEnv;
  fetcher?: typeof fetch;
  now?: () => number;
  sleep?: (ms: number) => Promise<void>;
};

function configFrom(env: NodeJS.ProcessEnv): ImageConfig {
  return {
    geminiApiKey: env["GEMINI_API_KEY"]?.trim() || "",
    cloudName: env["CLOUDINARY_CLOUD_NAME"]?.trim() || "",
    cloudinaryApiKey: env["CLOUDINARY_API_KEY"]?.trim() || "",
    cloudinaryApiSecret: env["CLOUDINARY_API_SECRET"]?.trim() || "",
  };
}

function validateConfig(config: ImageConfig) {
  if (!config.geminiApiKey) throw new Error("GEMINI_API_KEY is missing on the backend.");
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
    (["Generated image validation", "Public Cloudinary image check"].includes(stage) &&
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
    provider:
      model.startsWith("gemini-image:") || model.startsWith("gemini-readiness:")
        ? "gemini"
        : model.startsWith("pixabay:")
          ? "pixabay"
          : model.startsWith("pexels:")
            ? "pexels"
            : "replicate",
    model: model || "unknown",
    storage: "cloudinary",
    publicId: expectedPublicId,
    ...(typeof asset["asset_id"] === "string" ? { assetId: asset["asset_id"] } : {}),
    url: url.toString(),
    altText,
    width,
    height,
    bytes,
    format,
    ...(typeof asset["created_at"] === "string" && Number.isFinite(Date.parse(asset["created_at"]))
      ? { createdAt: new Date(asset["created_at"] as string) }
      : {}),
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

function generatedImageFromInteraction(value: unknown) {
  if (!value || typeof value !== "object") return null;
  const interaction = value as Record<string, unknown>;
  const outputImage = interaction["output_image"];
  if (outputImage && typeof outputImage === "object") {
    const image = outputImage as Record<string, unknown>;
    if (typeof image["data"] === "string")
      return {
        data: image["data"],
        mimeType: typeof image["mime_type"] === "string" ? image["mime_type"] : "image/png",
      };
  }
  const steps = Array.isArray(interaction["steps"]) ? interaction["steps"] : [];
  for (const stepValue of steps) {
    if (!stepValue || typeof stepValue !== "object") continue;
    const step = stepValue as Record<string, unknown>;
    if (step["type"] !== "model_output" || !Array.isArray(step["content"])) continue;
    for (const contentValue of step["content"]) {
      if (!contentValue || typeof contentValue !== "object") continue;
      const content = contentValue as Record<string, unknown>;
      if (content["type"] === "image" && typeof content["data"] === "string")
        return {
          data: content["data"],
          mimeType: typeof content["mime_type"] === "string" ? content["mime_type"] : "image/png",
        };
    }
  }
  return null;
}

async function optimizeGeneratedImage(data: string, mimeType: string) {
  if (!/^image\/(png|jpeg|webp)$/i.test(mimeType))
    throw new Error("Gemini image generation returned an unsupported image format.");
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(data) || data.length > 16 * 1024 * 1024)
    throw new Error("Gemini image generation returned invalid or oversized image data.");
  const source = Buffer.from(data, "base64");
  if (source.byteLength < 1000 || source.byteLength > 12 * 1024 * 1024)
    throw new Error("Gemini generated image is outside the supported file size limit.");
  try {
    const sharpImage = sharp(source, { limitInputPixels: 40_000_000, failOn: "error" });
    const metadata = await sharpImage.metadata();
    if (
      !metadata.width ||
      !metadata.height ||
      metadata.width < 1000 ||
      metadata.height < 560 ||
      metadata.width / metadata.height < 1.55 ||
      metadata.width / metadata.height > 1.95
    )
      throw new Error("Gemini generated image did not meet the 16:9 image dimensions.");
    const output = await sharpImage
      .rotate()
      .resize(1600, 900, { fit: "cover", position: "attention" })
      .webp({ quality: 85 })
      .toBuffer();
    if (output.byteLength < 1000 || output.byteLength > 12 * 1024 * 1024)
      throw new Error("Optimized Gemini image is outside the supported file size limit.");
    return new Uint8Array(output);
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("Gemini generated image")) throw error;
    throw new Error("Gemini image could not be validated and optimized as WebP.");
  }
}

async function generateGeminiImage(
  title: string,
  category: string,
  description: string,
  content: string,
  apiKey: string,
  fetcher: typeof fetch,
  sleep: (ms: number) => Promise<void>,
) {
  const prompt = [
    "Generate one premium editorial real-estate featured image for the Rylestate housing article below.",
    "Create a realistic architectural photograph that directly depicts the article's specific subject and advice, not a generic skyline.",
    "Use a wide 16:9 composition, natural light, refined magazine photography, believable materials and welcoming residential details.",
    "Do not include text, logos, watermarks, or legible signs. Avoid identifiable people.",
    `Article title: ${title}`,
    `Category: ${category}`,
    `Image direction: ${description}`,
    `Article content: ${content.slice(0, 12000)}`,
  ].join("\n\n");
  let lastError: unknown;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await request(
        fetcher,
        `${GEMINI_API_ROOT}/interactions`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
            "Api-Revision": GEMINI_IMAGE_API_REVISION,
          },
          body: JSON.stringify({
            model: GEMINI_IMAGE_MODEL,
            input: prompt,
            response_format: {
              type: "image",
              aspect_ratio: "16:9",
              image_size: "1K",
            },
          }),
          signal: AbortSignal.timeout(180_000),
        },
        "Gemini image generation",
      );
      if (!response.ok) throw responseFailure("Gemini image generation", response.status);
      const body = await response.json().catch(() => null);
      const generated = generatedImageFromInteraction(body);
      if (!generated) throw new Error("Gemini returned no image in the interaction response.");
      return await optimizeGeneratedImage(generated.data, generated.mimeType);
    } catch (error) {
      lastError = error;
      if (!(error instanceof BlogImageTransientError) || attempt === 3) throw error;
      await sleep(1000 * 2 ** (attempt - 1));
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Gemini image generation failed.");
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
  overwrite = false,
  source = "gemini",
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
    : `model=${encodeURIComponent(model)}|source=${source}`;
  const parameters = {
    context,
    overwrite: String(overwrite),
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
  const provider =
    model.startsWith("gemini-image:") || model.startsWith("gemini-readiness:")
      ? "gemini"
      : model.startsWith("pixabay:")
        ? "pixabay"
        : "replicate";
  return { ...result, provider, model };
}

export async function generateAndStoreBlogImage(
  input: {
    blogId: string;
    title: string;
    category: string;
    description: string;
    altText: string;
    content: string;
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
  const sleep =
    dependencies.sleep ?? ((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)));
  const bytes = await generateGeminiImage(
    input.title,
    input.category,
    input.description,
    input.content,
    config.geminiApiKey,
    fetcher,
    sleep,
  );
  const imageModel = `gemini-image:${GEMINI_IMAGE_MODEL}`;
  const uploaded = await uploadImage(
    bytes,
    publicId,
    imageModel,
    undefined,
    config,
    dependencies.now?.() ?? Date.now(),
    fetcher,
  );
  return { ...uploaded, provider: "gemini", altText, model: imageModel };
}

export async function checkBlogImageReadiness(dependencies: ImageDependencies = {}) {
  const config = configFrom(dependencies.env ?? process.env);
  const configured = Boolean(
    config.geminiApiKey &&
    config.cloudName &&
    config.cloudinaryApiKey &&
    config.cloudinaryApiSecret,
  );
  const result = {
    configured,
    provider: "gemini",
    model: GEMINI_IMAGE_MODEL,
    providerConnection: "not-checked" as "not-checked" | "verified" | "failed",
    fallbackConnection: "not-configured" as
      "not-configured" | "not-checked" | "verified" | "failed",
    generationTest: "not-checked" as "not-checked" | "verified" | "failed",
    storageConnection: "not-checked" as "not-checked" | "verified" | "failed",
    uploadVerified: false,
    usable: false,
    checkedAt: new Date(dependencies.now?.() ?? Date.now()).toISOString(),
    error: null as string | null,
  };
  if (!configured) {
    result.error = "Gemini image-generation and Cloudinary credentials are incomplete.";
    return result;
  }
  const fetcher = dependencies.fetcher ?? fetch;
  try {
    const response = await request(
      fetcher,
      `${GEMINI_API_ROOT}/models/${GEMINI_IMAGE_MODEL}`,
      {
        method: "GET",
        headers: { "x-goog-api-key": config.geminiApiKey },
        signal: AbortSignal.timeout(12_000),
      },
      "Gemini image model check",
    );
    if (!response.ok) throw responseFailure("Gemini image model check", response.status);
    const model = (await response.json().catch(() => null)) as Record<string, unknown> | null;
    const modelName = typeof model?.["name"] === "string" ? model["name"] : "";
    if (!modelName.endsWith(GEMINI_IMAGE_MODEL))
      throw new Error("Gemini returned invalid image-model metadata.");
    result.providerConnection = "verified";
  } catch (error) {
    result.providerConnection = "failed";
    result.error = error instanceof Error ? error.message : "Gemini image model check failed.";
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
  if (result.providerConnection === "verified" && result.storageConnection === "verified") {
    try {
      const now = dependencies.now?.() ?? Date.now();
      const priorProbe = await findCloudinaryAsset(
        config,
        GEMINI_IMAGE_READINESS_PUBLIC_ID,
        "Gemini image generation readiness probe",
        fetcher,
      );
      const priorProbeIsRecent = Boolean(
        priorProbe?.model === GEMINI_IMAGE_READINESS_MODEL &&
        priorProbe.createdAt &&
        now >= priorProbe.createdAt.getTime() &&
        now - priorProbe.createdAt.getTime() < GEMINI_IMAGE_READINESS_TTL_MS,
      );
      if (!priorProbeIsRecent) {
        const bytes = await generateGeminiImage(
          "Rylestate image pipeline readiness",
          "Property Guides",
          "A realistic, polished modern residential interior with natural daylight.",
          "A contemporary home interior with welcoming neutral materials, clear architectural details, and professional real-estate editorial photography.",
          config.geminiApiKey,
          fetcher,
          dependencies.sleep ??
            ((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))),
        );
        await uploadImage(
          bytes,
          GEMINI_IMAGE_READINESS_PUBLIC_ID,
          GEMINI_IMAGE_READINESS_MODEL,
          undefined,
          config,
          now,
          fetcher,
          true,
          "gemini-readiness",
        );
      }
      result.generationTest = "verified";
      result.uploadVerified = true;
    } catch (error) {
      result.generationTest = "failed";
      if (error instanceof Error && error.message.includes("Cloudinary"))
        result.storageConnection = "failed";
      else result.providerConnection = "failed";
      result.error = error instanceof Error ? error.message : "Gemini image test failed.";
    }
  }
  result.usable =
    result.providerConnection === "verified" &&
    result.generationTest === "verified" &&
    result.storageConnection === "verified" &&
    result.uploadVerified;
  return result;
}
