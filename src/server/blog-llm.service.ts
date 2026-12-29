export class BlogLlmTransientError extends Error {}
export class BlogLlmAuthenticationError extends Error {}

export type BlogLlmReadiness = {
  ok: boolean;
  provider: "ollama";
  model: string;
  status: "ready" | "unconfigured" | "unreachable" | "model-missing" | "invalid-response";
  checkedAt: string;
  latencyMs: number;
  error: string | null;
};

type Dependencies = { env?: NodeJS.ProcessEnv; fetcher?: typeof fetch; now?: () => number };

function config(env: NodeJS.ProcessEnv) {
  return {
    baseUrl: env["OLLAMA_BASE_URL"]?.trim().replace(/\/+$/, "") || "",
    model: env["OLLAMA_MODEL"]?.trim() || "",
    proxyToken: env["OLLAMA_PROXY_TOKEN"]?.trim() || "",
  };
}

export function isBlogLlmConfigured(env: NodeJS.ProcessEnv = process.env) {
  const current = config(env);
  return Boolean(current.baseUrl && current.model && current.proxyToken);
}

function safeError(error: unknown, env: NodeJS.ProcessEnv) {
  let message = error instanceof Error ? error.message : "Ollama request failed.";
  const token = env["OLLAMA_PROXY_TOKEN"]?.trim();
  if (token) message = message.replaceAll(token, "[redacted]");
  return message.replace(/Bearer\s+\S+/gi, "Bearer [redacted]").slice(0, 500);
}

function modelName(name: string) {
  return name.includes(":") ? name : `${name}:latest`;
}

/** Read-only model discovery. This GET does not run inference. */
export async function checkBlogLlmReadiness(
  dependencies: Dependencies = {},
): Promise<BlogLlmReadiness> {
  const env = dependencies.env ?? process.env;
  const fetcher = dependencies.fetcher ?? fetch;
  const now = dependencies.now ?? Date.now;
  const current = config(env);
  const start = now();
  const finish = (
    status: BlogLlmReadiness["status"],
    error: string | null = null,
  ): BlogLlmReadiness => ({
    ok: status === "ready",
    provider: "ollama",
    model: current.model,
    status,
    checkedAt: new Date(now()).toISOString(),
    latencyMs: Math.max(0, now() - start),
    error,
  });

  if (!current.baseUrl || !current.model || !current.proxyToken)
    return finish(
      "unconfigured",
      "OLLAMA_BASE_URL, OLLAMA_MODEL, and OLLAMA_PROXY_TOKEN are required.",
    );

  try {
    const response = await fetcher(`${current.baseUrl}/api/tags`, {
      method: "GET",
      headers: { Authorization: `Bearer ${current.proxyToken}` },
      signal: AbortSignal.timeout(15_000),
    });
    if (response.status === 401 || response.status === 403)
      return finish("unreachable", `Ollama proxy authentication failed (HTTP ${response.status}).`);
    if (!response.ok)
      return finish("unreachable", `Ollama model listing returned HTTP ${response.status}.`);
    const body: unknown = await response.json().catch(() => null);
    if (!body || typeof body !== "object" || !("models" in body) || !Array.isArray(body.models))
      return finish("invalid-response", "Ollama returned an invalid model listing.");
    const available = body.models.some((entry: unknown) => {
      if (!entry || typeof entry !== "object") return false;
      return ["name", "model"].some((key) => {
        const value = (entry as Record<string, unknown>)[key];
        return typeof value === "string" && modelName(value) === modelName(current.model);
      });
    });
    if (!available)
      return finish("model-missing", "Configured model was not found in Ollama's model listing.");
    return finish("ready");
  } catch (error) {
    const timeout = error instanceof Error && ["TimeoutError", "AbortError"].includes(error.name);
    return finish(
      "unreachable",
      timeout ? "Ollama readiness request timed out." : safeError(error, env),
    );
  }
}

export async function generateBlogJson(
  systemPrompt: string,
  userPrompt: string,
  dependencies: Dependencies = {},
) {
  const env = dependencies.env ?? process.env;
  const fetcher = dependencies.fetcher ?? fetch;
  const current = config(env);
  if (!current.baseUrl || !current.model || !current.proxyToken)
    throw new Error(
      "Ollama blog generation is not configured. Set OLLAMA_BASE_URL, OLLAMA_MODEL, and OLLAMA_PROXY_TOKEN on the backend.",
    );
  try {
    const response = await fetcher(`${current.baseUrl}/api/chat`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${current.proxyToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: current.model,
        stream: false,
        format: "json",
        options: { temperature: 0.55, num_ctx: 8192 },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
      signal: AbortSignal.timeout(300_000),
    });
    if (response.status === 401 || response.status === 403)
      throw new BlogLlmAuthenticationError(
        `Ollama proxy authentication failed (HTTP ${response.status}). Check OLLAMA_PROXY_TOKEN and proxy authorization configuration.`,
      );
    if ([408, 425, 429, 500, 502, 503, 504].includes(response.status))
      throw new BlogLlmTransientError(`Ollama returned HTTP ${response.status}.`);
    if (!response.ok) throw new Error(`Ollama returned HTTP ${response.status}.`);
    const envelope = (await response.json()) as { message?: { content?: unknown } };
    const content = envelope.message?.content;
    if (typeof content !== "string" || !content.trim())
      throw new BlogLlmTransientError("Ollama returned no article content.");
    try {
      return JSON.parse(content) as unknown;
    } catch {
      throw new BlogLlmTransientError("Ollama returned invalid JSON article content.");
    }
  } catch (error) {
    if (error instanceof BlogLlmAuthenticationError || error instanceof BlogLlmTransientError)
      throw error;
    if (
      error instanceof TypeError ||
      (error instanceof Error && ["AbortError", "TimeoutError"].includes(error.name))
    )
      throw new BlogLlmTransientError(safeError(error, env));
    throw error;
  }
}
