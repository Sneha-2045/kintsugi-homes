export class BlogLlmTransientError extends Error {}
export class BlogLlmAuthenticationError extends Error {}

export type BlogLlmReadiness = {
  ok: boolean;
  provider: string;
  model: string;
  status: "ready" | "unconfigured" | "unreachable" | "model-missing" | "invalid-response";
  checkedAt: string;
  latencyMs: number;
  error: string | null;
};

type Dependencies = { env?: NodeJS.ProcessEnv; fetcher?: typeof fetch; now?: () => number };

function config(env: NodeJS.ProcessEnv) {
  return {
    provider: env["BLOG_LLM_PROVIDER"]?.trim() || "openai",
    model: env["BLOG_LLM_MODEL"]?.trim() || "gpt-4.1-mini",
    apiKey: env["OPENAI_API_KEY"]?.trim() || "",
  };
}

export function isBlogLlmConfigured(env: NodeJS.ProcessEnv = process.env) {
  const current = config(env);
  return current.provider === "openai" && Boolean(current.model && current.apiKey);
}

function safeError(error: unknown) {
  const message = error instanceof Error ? error.message : "Unknown provider error.";
  const configuredKey = process.env["OPENAI_API_KEY"]?.trim();
  return (configuredKey ? message.replaceAll(configuredKey, "[redacted]") : message)
    .replace(/Bearer\s+\S+/gi, "Bearer [redacted]")
    .slice(0, 500);
}

export async function checkBlogLlmReadiness(
  dependencies: Dependencies = {},
): Promise<BlogLlmReadiness> {
  const env = dependencies.env ?? process.env;
  const fetcher = dependencies.fetcher ?? fetch;
  const now = dependencies.now ?? Date.now;
  const current = config(env);
  const start = now();
  const finish = (status: BlogLlmReadiness["status"], error: string | null = null) => ({
    ok: status === "ready",
    provider: current.provider,
    model: current.model,
    status,
    checkedAt: new Date(now()).toISOString(),
    latencyMs: Math.max(0, now() - start),
    error,
  });
  if (current.provider !== "openai" || !current.apiKey || !current.model)
    return finish(
      "unconfigured",
      "OpenAI provider, model, and API key must be configured on the backend.",
    );
  try {
    const response = await fetcher(
      `https://api.openai.com/v1/models/${encodeURIComponent(current.model)}`,
      {
        method: "GET",
        headers: { Authorization: `Bearer ${current.apiKey}` },
        signal: AbortSignal.timeout(12_000),
      },
    );
    if (response.status === 401 || response.status === 403)
      return finish("unreachable", `OpenAI authentication failed (HTTP ${response.status}).`);
    if (response.status === 404)
      return finish("model-missing", "Configured OpenAI model was not found.");
    if (!response.ok)
      return finish("unreachable", `OpenAI model check returned HTTP ${response.status}.`);
    const body = (await response.json().catch(() => null)) as Record<string, unknown> | null;
    if (body?.["id"] !== current.model)
      return finish("invalid-response", "OpenAI returned an invalid model response.");
    return finish("ready");
  } catch (error) {
    return finish("unreachable", safeError(error));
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
  if (current.provider !== "openai" || !current.model || !current.apiKey)
    throw new Error("OpenAI blog generation is not configured on the backend.");
  try {
    const response = await fetcher("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${current.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: current.model,
        temperature: 0.55,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
      signal: AbortSignal.timeout(180_000),
    });
    if (response.status === 401 || response.status === 403)
      throw new BlogLlmAuthenticationError(
        `OpenAI authentication failed (HTTP ${response.status}).`,
      );
    if ([408, 425, 429, 500, 502, 503, 504].includes(response.status))
      throw new BlogLlmTransientError(`OpenAI returned HTTP ${response.status}.`);
    if (!response.ok) throw new Error(`OpenAI returned HTTP ${response.status}.`);
    const envelope = (await response.json()) as {
      choices?: Array<{ message?: { content?: unknown } }>;
    };
    const content = envelope.choices?.[0]?.message?.content;
    if (typeof content !== "string" || !content.trim())
      throw new Error("OpenAI returned no article content.");
    try {
      return JSON.parse(content) as unknown;
    } catch {
      throw new BlogLlmTransientError("OpenAI returned invalid JSON article content.");
    }
  } catch (error) {
    if (
      error instanceof TypeError ||
      (error instanceof Error && ["AbortError", "TimeoutError"].includes(error.name))
    )
      throw new BlogLlmTransientError("OpenAI request failed or timed out.");
    throw error;
  }
}
