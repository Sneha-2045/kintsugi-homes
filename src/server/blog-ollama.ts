type Options = {
  env?: NodeJS.ProcessEnv;
  fetcher?: typeof fetch;
  now?: () => Date;
};

export class OllamaTransientError extends Error {}

export function describeOllamaConnectionFailure(error: unknown) {
  const cause = error instanceof Error ? error.cause : undefined;
  const code = cause && typeof cause === "object" && "code" in cause ? cause.code : undefined;
  const known = typeof code === "string" &&
    ["ENOTFOUND", "EAI_AGAIN", "ECONNREFUSED", "ECONNRESET", "ETIMEDOUT",
      "UND_ERR_CONNECT_TIMEOUT", "UND_ERR_HEADERS_TIMEOUT", "UND_ERR_BODY_TIMEOUT"].includes(code);
  if (known) return `Ollama connection failed (${code}).`;
  if (error instanceof Error && ["TimeoutError", "AbortError"].includes(error.name))
    return "Ollama request timed out.";
  return "Ollama connection failed (no network error code available).";
}

function modelName(name: string) {
  return name.includes(":") ? name : `${name}:latest`;
}

/** Read-only model discovery. This endpoint never runs inference. */
export async function checkOllamaConnection(options: Options = {}) {
  const env = options.env ?? process.env;
  const baseUrl = env["OLLAMA_BASE_URL"]?.trim().replace(/\/+$/, "");
  const model = env["OLLAMA_MODEL"]?.trim();
  const token = env["OLLAMA_PROXY_TOKEN"]?.trim();
  const checkedAt = options.now?.() ?? new Date();
  const started = Date.now();
  const failure = (status: "unconfigured" | "unreachable" | "model-missing" | "invalid-response", error: string) => ({
    ok: false as const, status, checkedAt, latencyMs: Date.now() - started, model: model || null, error,
  });
  if (!baseUrl || !model || !token)
    return failure("unconfigured", "Ollama URL, model and proxy token must be configured.");
  try {
    const response = await (options.fetcher ?? fetch)(`${baseUrl}/api/tags`, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) return failure("unreachable", `Ollama model listing returned HTTP ${response.status}.`);
    const body: unknown = await response.json().catch(() => null);
    if (!body || typeof body !== "object" || !("models" in body) || !Array.isArray(body.models))
      return failure("invalid-response", "Ollama returned an invalid model listing.");
    const available = body.models.some((entry: unknown) => {
      if (!entry || typeof entry !== "object") return false;
      return ["name", "model"].some((key) => {
        const value = (entry as Record<string, unknown>)[key];
        return typeof value === "string" && modelName(value) === modelName(model);
      });
    });
    if (!available) return failure("model-missing", "Configured model was not found in Ollama's model listing.");
    return { ok: true as const, status: "ready" as const, checkedAt, latencyMs: Date.now() - started, model, error: null };
  } catch (error) {
    return failure("unreachable", describeOllamaConnectionFailure(error));
  }
}
