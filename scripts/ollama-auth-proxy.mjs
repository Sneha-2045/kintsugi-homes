import { timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const LISTEN_HOST = "127.0.0.1";
const LISTEN_PORT = 11435;
const OLLAMA_ORIGIN = "http://127.0.0.1:11434";
const MAX_CHAT_BODY_BYTES = 1024 * 1024;

function safeJson(response, status, body) {
  response.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
  });
  response.end(JSON.stringify(body));
}

function readBearer(request, expectedToken) {
  const actual = request.headers.authorization;
  if (typeof actual !== "string" || !actual.startsWith("Bearer ")) return false;
  const actualBytes = Buffer.from(actual.slice(7), "utf8");
  const expectedBytes = Buffer.from(expectedToken, "utf8");
  return actualBytes.length === expectedBytes.length && timingSafeEqual(actualBytes, expectedBytes);
}

async function readLimitedBody(request) {
  const chunks = [];
  let length = 0;
  for await (const chunk of request) {
    const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    length += bytes.length;
    if (length > MAX_CHAT_BODY_BYTES) throw new Error("body-too-large");
    chunks.push(bytes);
  }
  return Buffer.concat(chunks, length);
}

function parseChatBody(body) {
  let parsed;
  try {
    parsed = JSON.parse(body.toString("utf8"));
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
  if (typeof parsed.model !== "string" || !parsed.model.trim()) return null;
  if (parsed.stream !== undefined && typeof parsed.stream !== "boolean") return null;
  if (!Array.isArray(parsed.messages)) return null;
  return parsed;
}

export function createOllamaProxyServer({
  env = process.env,
  fetcher = fetch,
  healthTimeoutMs = 15_000,
  chatTimeoutMs = 300_000,
} = {}) {
  const token = env["OLLAMA_PROXY_TOKEN"]?.trim();
  if (!token || Buffer.byteLength(token, "utf8") < 32)
    throw new Error(
      "OLLAMA_PROXY_TOKEN must contain at least 32 characters; use a strong random token.",
    );

  const server = createServer(async (request, response) => {
    if (!readBearer(request, token)) {
      safeJson(response, 401, { error: "Unauthorized." });
      return;
    }

    const path = new URL(request.url ?? "/", "http://127.0.0.1").pathname;
    if (request.method === "GET" && path === "/healthz") {
      try {
        const upstream = await fetcher(`${OLLAMA_ORIGIN}/api/tags`, {
          method: "GET",
          signal: AbortSignal.timeout(healthTimeoutMs),
        });
        if (!upstream.ok) {
          safeJson(response, 503, { ok: false, error: "Ollama is unavailable." });
          return;
        }
        const body = await upstream.json().catch(() => null);
        if (!body || !Array.isArray(body.models)) {
          safeJson(response, 503, {
            ok: false,
            error: "Ollama returned an invalid health response.",
          });
          return;
        }
        safeJson(response, 200, { ok: true, upstream: "ollama" });
      } catch {
        safeJson(response, 503, { ok: false, error: "Ollama is unavailable." });
      }
      return;
    }

    if (path === "/api/tags" && request.method === "GET") {
      await forwardRequest({
        request,
        response,
        fetcher,
        url: `${OLLAMA_ORIGIN}/api/tags`,
        method: "GET",
        timeoutMs: healthTimeoutMs,
      });
      return;
    }

    if (path === "/api/chat" && request.method === "POST") {
      if (
        !String(request.headers["content-type"] ?? "")
          .toLowerCase()
          .startsWith("application/json")
      ) {
        safeJson(response, 415, { error: "Expected an application/json request." });
        return;
      }
      let body;
      try {
        body = await readLimitedBody(request);
      } catch (error) {
        if (error instanceof Error && error.message === "body-too-large") {
          safeJson(response, 413, { error: "Request body is too large." });
          return;
        }
        safeJson(response, 400, { error: "Request body could not be read." });
        return;
      }
      if (!parseChatBody(body)) {
        safeJson(response, 400, { error: "Invalid Ollama chat request." });
        return;
      }
      await forwardRequest({
        request,
        response,
        fetcher,
        url: `${OLLAMA_ORIGIN}/api/chat`,
        method: "POST",
        timeoutMs: chatTimeoutMs,
        body,
      });
      return;
    }

    if (path === "/api/tags" || path === "/api/chat" || path === "/healthz") {
      response.setHeader("allow", path === "/api/chat" ? "POST" : "GET");
      safeJson(response, 405, { error: "Method not allowed." });
      return;
    }
    safeJson(response, 404, { error: "Not found." });
  });

  server.requestTimeout = 30_000;
  server.headersTimeout = 10_000;
  server.keepAliveTimeout = 5_000;
  return server;
}

async function forwardRequest({ request, response, fetcher, url, method, timeoutMs, body }) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  response.once("close", () => {
    if (!response.writableEnded) controller.abort();
  });

  try {
    const upstream = await fetcher(url, {
      method,
      headers: body
        ? {
            "content-type": "application/json",
            accept: request.headers.accept ?? "application/json",
          }
        : { accept: request.headers.accept ?? "application/json" },
      ...(body ? { body } : {}),
      signal: controller.signal,
    });
    if (!upstream.ok) {
      safeJson(response, upstream.status, {
        error: `Ollama upstream returned HTTP ${upstream.status}.`,
      });
      return;
    }
    response.writeHead(upstream.status, {
      "content-type": upstream.headers.get("content-type") ?? "application/json",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    });
    if (!upstream.body) {
      response.end();
      return;
    }
    await pipeline(Readable.fromWeb(upstream.body), response);
  } catch (error) {
    if (response.headersSent) {
      response.destroy();
      return;
    }
    const timeoutError =
      controller.signal.aborted || (error instanceof Error && error.name === "TimeoutError");
    safeJson(response, timeoutError ? 504 : 502, {
      error: timeoutError ? "Ollama upstream timed out." : "Ollama upstream is unavailable.",
    });
  } finally {
    clearTimeout(timeout);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  let server;
  try {
    server = createOllamaProxyServer();
  } catch (error) {
    console.error(error instanceof Error ? error.message : "Ollama proxy configuration failed.");
    process.exitCode = 1;
  }
  if (server) {
    server.on("error", () => {
      console.error("[ollama-proxy] Could not start listener on 127.0.0.1:11435.");
      process.exitCode = 1;
    });
    server.listen(LISTEN_PORT, LISTEN_HOST, () => {
      console.info("[ollama-proxy] Listening on 127.0.0.1:11435; upstream is loopback Ollama.");
    });
  }
}
