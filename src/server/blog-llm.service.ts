import { isIP } from "node:net";

export class BlogLlmTransientError extends Error {}
export class BlogLlmAuthenticationError extends Error {}

export type OllamaEndpointType =
  | "not-configured"
  | "invalid"
  | "loopback"
  | "private-ip"
  | "public-ip"
  | "hostname"
  | "quick-tunnel";

export type BlogLlmReadiness = {
  ok: boolean;
  provider: "ollama";
  model: string;
  status:
    "ready" | "unconfigured" | "unreachable" | "model-missing" | "invalid-response" | "invalid-url";
  checkedAt: string;
  latencyMs: number;
  error: string | null;
  endpointHost: string | null;
  endpointType: OllamaEndpointType;
};

type Dependencies = { env?: NodeJS.ProcessEnv; fetcher?: typeof fetch; now?: () => number };

function config(env: NodeJS.ProcessEnv) {
  return {
    baseUrl: env["OLLAMA_BASE_URL"]?.trim().replace(/\/+$/, "") || "",
    model: env["OLLAMA_MODEL"]?.trim() || "",
    proxyToken: env["OLLAMA_PROXY_TOKEN"]?.trim() || "",
  };
}

function inspectEndpoint(baseUrl: string): {
  url: URL | null;
  endpointHost: string | null;
  endpointType: OllamaEndpointType;
} {
  if (!baseUrl) return { url: null, endpointHost: null, endpointType: "not-configured" };
  try {
    const url = new URL(baseUrl);
    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password ||
      url.search ||
      url.hash
    )
      return { url: null, endpointHost: null, endpointType: "invalid" };
    const hostname = url.hostname.toLowerCase().replace(/^\[|\]$/g, "");
    let endpointType: OllamaEndpointType = "hostname";
    if (hostname.endsWith(".trycloudflare.com")) {
      endpointType = "quick-tunnel";
    } else if (hostname === "localhost" || hostname.endsWith(".localhost") || hostname === "::1") {
      endpointType = "loopback";
    } else if (isIP(hostname) === 4) {
      const octets = hostname.split(".").map(Number);
      const isPrivate =
        octets[0] === 10 ||
        (octets[0] === 192 && octets[1] === 168) ||
        (octets[0] === 172 && octets[1]! >= 16 && octets[1]! <= 31) ||
        (octets[0] === 169 && octets[1] === 254);
      endpointType = octets[0] === 127 ? "loopback" : isPrivate ? "private-ip" : "public-ip";
    } else if (isIP(hostname) === 6) {
      endpointType = /^(fc|fd|fe80)/i.test(hostname) ? "private-ip" : "public-ip";
    }
    return { url, endpointHost: url.host, endpointType };
  } catch {
    return { url: null, endpointHost: null, endpointType: "invalid" };
  }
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

function describeNetworkFailure(
  error: unknown,
  env: NodeJS.ProcessEnv,
  endpointType: OllamaEndpointType,
) {
  const cause = error instanceof Error ? error.cause : undefined;
  const code =
    cause && typeof cause === "object" && "code" in cause && typeof cause.code === "string"
      ? cause.code
      : null;
  if ((code === "ENOTFOUND" || code === "EAI_AGAIN") && endpointType === "quick-tunnel")
    return `Cloudflare Quick Tunnel DNS lookup failed (${code}); this temporary hostname may have expired or changed. Start a named tunnel and update OLLAMA_BASE_URL.`;
  if (code === "ENOTFOUND" || code === "EAI_AGAIN")
    return `Ollama DNS lookup failed (${code}); check the endpoint hostname and DNS.`;
  if (code === "ECONNREFUSED" && endpointType === "quick-tunnel")
    return "Cloudflare Quick Tunnel resolved, but the tunnel or local authenticated Ollama proxy refused the connection.";
  if (code === "ECONNREFUSED")
    return "Ollama connection was refused; check that the tunnel and authenticated proxy are running.";
  if (code === "ETIMEDOUT" || code === "UND_ERR_CONNECT_TIMEOUT")
    return "Ollama connection timed out; check Render egress, tunnel health, and proxy reachability.";
  if (code === "ECONNRESET") return "Ollama connection was reset by the proxy or tunnel.";
  if (error instanceof Error && ["TimeoutError", "AbortError"].includes(error.name))
    return "Ollama readiness request timed out while checking /api/tags.";
  return `Ollama request failed: ${safeError(error, env)} Verify HTTPS, DNS, tunnel health, and proxy authentication.`;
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
  const endpoint = inspectEndpoint(current.baseUrl);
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
    endpointHost: endpoint.endpointHost,
    endpointType: endpoint.endpointType,
  });

  if (!current.baseUrl || !current.model || !current.proxyToken)
    return finish(
      "unconfigured",
      "OLLAMA_BASE_URL, OLLAMA_MODEL, and OLLAMA_PROXY_TOKEN are required.",
    );
  if (!endpoint.url)
    return finish(
      "invalid-url",
      "OLLAMA_BASE_URL must be a valid HTTP or HTTPS base URL without embedded credentials or query parameters.",
    );
  if (env["NODE_ENV"] === "production" && endpoint.endpointType === "loopback")
    return finish(
      "invalid-url",
      "Render cannot reach Ollama through localhost on a developer Mac; use a reachable HTTPS tunnel or hosted proxy.",
    );
  if (env["NODE_ENV"] === "production" && endpoint.endpointType === "quick-tunnel")
    return finish(
      "invalid-url",
      "Cloudflare Quick Tunnel hostnames are temporary and are not accepted for production; configure a named tunnel with a stable HTTPS hostname.",
    );
  if (env["NODE_ENV"] === "production" && endpoint.url.protocol !== "https:")
    return finish("invalid-url", "Production OLLAMA_BASE_URL must use HTTPS.");

  try {
    const response = await fetcher(`${current.baseUrl}/api/tags`, {
      method: "GET",
      headers: { Authorization: `Bearer ${current.proxyToken}` },
      signal: AbortSignal.timeout(15_000),
    });
    if (response.status === 401 || response.status === 403)
      return finish("unreachable", `Ollama proxy authentication failed (HTTP ${response.status}).`);
    if (response.status === 404 || response.status === 405)
      return finish(
        "unreachable",
        `Ollama API-path failure: GET /api/tags returned HTTP ${response.status}; check that OLLAMA_BASE_URL is the Ollama API root and the proxy forwards /api/tags.`,
      );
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
    return finish("unreachable", describeNetworkFailure(error, env, endpoint.endpointType));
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
  const endpoint = inspectEndpoint(current.baseUrl);
  if (!current.baseUrl || !current.model || !current.proxyToken)
    throw new Error(
      "Ollama blog generation is not configured. Set OLLAMA_BASE_URL, OLLAMA_MODEL, and OLLAMA_PROXY_TOKEN on the backend.",
    );
  if (!endpoint.url)
    throw new Error(
      "OLLAMA_BASE_URL must be a valid HTTP or HTTPS base URL without embedded credentials or query parameters.",
    );
  if (env["NODE_ENV"] === "production" && endpoint.endpointType === "loopback")
    throw new Error(
      "Render cannot reach Ollama through localhost on a developer Mac; use a reachable HTTPS tunnel or hosted proxy.",
    );
  if (env["NODE_ENV"] === "production" && endpoint.endpointType === "quick-tunnel")
    throw new Error(
      "Cloudflare Quick Tunnel hostnames are temporary and are not accepted for production; configure a named tunnel with a stable HTTPS hostname.",
    );
  if (env["NODE_ENV"] === "production" && endpoint.url.protocol !== "https:")
    throw new Error("Production OLLAMA_BASE_URL must use HTTPS.");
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
    if (response.status === 404 || response.status === 405)
      throw new Error(
        `Ollama API-path failure: POST /api/chat returned HTTP ${response.status}; verify that the proxy forwards the Ollama chat API path.`,
      );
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
      throw new BlogLlmTransientError(describeNetworkFailure(error, env, endpoint.endpointType));
    throw error;
  }
}
