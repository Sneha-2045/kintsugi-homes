const GEMINI_API_ROOT = "https://generativelanguage.googleapis.com/v1beta/models";
const REQUEST_TIMEOUT_MS = 180_000;
const MAX_GENERATION_ATTEMPTS = 3;

export class BlogLlmTransientError extends Error {}
export class BlogLlmAuthenticationError extends Error {}

export type BlogLlmReadiness = {
  ok: boolean;
  provider: "gemini";
  model: string;
  status: "ready" | "unconfigured" | "unreachable" | "model-missing" | "invalid-response";
  checkedAt: string;
  latencyMs: number;
  error: string | null;
};

type Dependencies = {
  env?: NodeJS.ProcessEnv;
  fetcher?: typeof fetch;
  now?: () => number;
  sleep?: (ms: number) => Promise<void>;
};

function config(env: NodeJS.ProcessEnv) {
  return {
    provider: env["AI_PROVIDER"]?.trim().toLowerCase() || "",
    apiKey: env["GEMINI_API_KEY"]?.trim() || "",
    model: env["GEMINI_MODEL"]?.trim() || "",
  };
}

export function isBlogLlmConfigured(env: NodeJS.ProcessEnv = process.env) {
  const current = config(env);
  return current.provider === "gemini" && Boolean(current.apiKey && current.model);
}

function safeProviderError(status: number, body: unknown): never {
  const envelope = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const details =
    envelope["error"] && typeof envelope["error"] === "object"
      ? (envelope["error"] as Record<string, unknown>)
      : {};
  const providerStatus = typeof details["status"] === "string" ? details["status"] : "";
  const reason =
    providerStatus && /^[A-Z_]{3,40}$/.test(providerStatus) ? `, ${providerStatus}` : "";
  if (status === 401 || status === 403)
    throw new BlogLlmAuthenticationError(
      `Gemini authentication or API permission failed (HTTP ${status}${reason}). Check GEMINI_API_KEY and Google AI Studio access.`,
    );
  if (status === 429)
    throw new BlogLlmTransientError(`Gemini rate limit or quota exhausted (HTTP 429${reason}).`);
  if ([408, 425, 500, 502, 503, 504].includes(status))
    throw new BlogLlmTransientError(`Gemini temporarily unavailable (HTTP ${status}${reason}).`);
  if (status === 404)
    throw new Error(
      `Configured Gemini model or API method was not found (HTTP 404${reason}). Verify GEMINI_MODEL is available for this API key.`,
    );
  throw new Error(
    `Gemini request was rejected (HTTP ${status}${reason}). Check the model and request configuration.`,
  );
}

async function responseJson(response: Response): Promise<unknown> {
  return response.json().catch(() => null);
}

function readinessResult(
  model: string,
  startedAt: number,
  status: BlogLlmReadiness["status"],
  error: string | null,
  now: () => number,
): BlogLlmReadiness {
  return {
    ok: status === "ready",
    provider: "gemini",
    model,
    status,
    checkedAt: new Date(now()).toISOString(),
    latencyMs: Math.max(0, now() - startedAt),
    error,
  };
}

/** Read-only model metadata check; this does not generate content or consume generation quota. */
export async function checkBlogLlmReadiness(
  dependencies: Dependencies = {},
): Promise<BlogLlmReadiness> {
  const env = dependencies.env ?? process.env;
  const fetcher = dependencies.fetcher ?? fetch;
  const now = dependencies.now ?? Date.now;
  const current = config(env);
  const startedAt = now();
  const finish = (status: BlogLlmReadiness["status"], error: string | null = null) =>
    readinessResult(current.model, startedAt, status, error, now);

  if (current.provider !== "gemini" || !current.apiKey || !current.model)
    return finish(
      "unconfigured",
      "Set AI_PROVIDER=gemini, GEMINI_API_KEY, and GEMINI_MODEL on the backend.",
    );

  try {
    const response = await fetcher(`${GEMINI_API_ROOT}/${encodeURIComponent(current.model)}`, {
      method: "GET",
      headers: { "x-goog-api-key": current.apiKey },
      signal: AbortSignal.timeout(15_000),
    });
    const body = await responseJson(response);
    if (!response.ok) {
      if (response.status === 404)
        return finish(
          "model-missing",
          "Gemini could not find the configured model. Verify GEMINI_MODEL and model access.",
        );
      if (response.status === 401 || response.status === 403)
        return finish(
          "unreachable",
          `Gemini authentication or API permission failed (HTTP ${response.status}).`,
        );
      if (response.status === 429)
        return finish(
          "unreachable",
          "Gemini rate limit or quota exhausted (HTTP 429). Try again after quota is available.",
        );
      return finish("unreachable", `Gemini model check returned HTTP ${response.status}.`);
    }
    if (!body || typeof body !== "object")
      return finish("invalid-response", "Gemini returned invalid model metadata.");
    const metadata = body as Record<string, unknown>;
    const methods = metadata["supportedGenerationMethods"];
    if (typeof metadata["name"] !== "string" || !Array.isArray(methods))
      return finish(
        "invalid-response",
        "Gemini model metadata is missing its name or supported methods.",
      );
    if (!methods.includes("generateContent"))
      return finish("model-missing", "Configured Gemini model does not support generateContent.");
    return finish("ready");
  } catch (error) {
    const name = error instanceof Error ? error.name : "";
    if (name === "TimeoutError" || name === "AbortError")
      return finish("unreachable", "Gemini model readiness request timed out.");
    const cause = error instanceof Error ? error.cause : undefined;
    const code =
      cause && typeof cause === "object" && "code" in cause && typeof cause.code === "string"
        ? cause.code
        : "";
    if (code === "ENOTFOUND" || code === "EAI_AGAIN")
      return finish("unreachable", `Gemini DNS lookup failed (${code}).`);
    if (code === "ECONNREFUSED" || code === "ECONNRESET" || code === "ETIMEDOUT")
      return finish("unreachable", `Gemini connection failed (${code}).`);
    return finish("unreachable", "Gemini API is unreachable from the backend.");
  }
}

function extractCandidateText(body: unknown) {
  if (!body || typeof body !== "object") return "";
  const candidates = (body as Record<string, unknown>)["candidates"];
  if (!Array.isArray(candidates) || !candidates[0] || typeof candidates[0] !== "object") return "";
  const content = (candidates[0] as Record<string, unknown>)["content"];
  if (!content || typeof content !== "object") return "";
  const parts = (content as Record<string, unknown>)["parts"];
  if (!Array.isArray(parts)) return "";
  return parts
    .map((part) =>
      part && typeof part === "object" ? (part as Record<string, unknown>)["text"] : "",
    )
    .filter((part): part is string => typeof part === "string")
    .join("")
    .trim();
}

function parseGeneratedJson(text: string) {
  const trimmed = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");
  try {
    return JSON.parse(trimmed) as unknown;
  } catch {
    throw new BlogLlmTransientError("Gemini returned invalid JSON article content.");
  }
}

export async function generateBlogJson(
  systemPrompt: string,
  userPrompt: string,
  dependencies: Dependencies = {},
) {
  const env = dependencies.env ?? process.env;
  const fetcher = dependencies.fetcher ?? fetch;
  const sleep =
    dependencies.sleep ?? ((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)));
  const current = config(env);
  if (current.provider !== "gemini" || !current.apiKey || !current.model)
    throw new Error(
      "Gemini blog generation is not configured. Set AI_PROVIDER=gemini, GEMINI_API_KEY, and GEMINI_MODEL on the backend.",
    );

  const url = `${GEMINI_API_ROOT}/${encodeURIComponent(current.model)}:generateContent`;
  const requestBody = JSON.stringify({
    systemInstruction: { parts: [{ text: systemPrompt }] },
    contents: [{ role: "user", parts: [{ text: userPrompt }] }],
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0.55,
      maxOutputTokens: 12_000,
    },
  });

  for (let attempt = 1; attempt <= MAX_GENERATION_ATTEMPTS; attempt += 1) {
    try {
      const response = await fetcher(url, {
        method: "POST",
        headers: { "x-goog-api-key": current.apiKey, "Content-Type": "application/json" },
        body: requestBody,
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      const body = await responseJson(response);
      if (!response.ok) safeProviderError(response.status, body);
      const text = extractCandidateText(body);
      if (!text) throw new BlogLlmTransientError("Gemini returned no article content.");
      return parseGeneratedJson(text);
    } catch (error) {
      const transient =
        error instanceof BlogLlmTransientError ||
        error instanceof TypeError ||
        (error instanceof Error && ["AbortError", "TimeoutError"].includes(error.name));
      if (!transient) throw error;
      if (attempt === MAX_GENERATION_ATTEMPTS) {
        if (error instanceof BlogLlmTransientError) throw error;
        if (error instanceof Error && ["AbortError", "TimeoutError"].includes(error.name))
          throw new BlogLlmTransientError(
            "Gemini generation request timed out after bounded retries.",
          );
        throw new BlogLlmTransientError("Gemini network request failed after bounded retries.");
      }
      await sleep(500 * 2 ** (attempt - 1));
    }
  }
  throw new BlogLlmTransientError("Gemini generation attempts were exhausted.");
}
