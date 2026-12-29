import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BlogLlmAuthenticationError,
  BlogLlmTransientError,
  checkBlogLlmReadiness,
  generateBlogJson,
  isBlogLlmConfigured,
} from "./blog-llm.service.ts";

const env = {
  OLLAMA_BASE_URL: "https://ollama-proxy.example.test",
  OLLAMA_MODEL: "llama3.1:8b",
  OLLAMA_PROXY_TOKEN: "mock-secret",
};

test("Ollama is selected and missing configuration blocks publishing", async () => {
  const result = await checkBlogLlmReadiness({ env: {} });
  assert.equal(result.provider, "ollama");
  assert.equal(result.status, "unconfigured");
  assert.equal(result.ok, false);
  assert.equal(isBlogLlmConfigured({}), false);
  await assert.rejects(
    generateBlogJson("system", "user", { env: {} }),
    /Ollama blog generation is not configured/,
  );
});

test("Ollama configuration requires its backend URL, model and proxy token", () => {
  assert.equal(isBlogLlmConfigured(env), true);
  assert.equal(isBlogLlmConfigured({ ...env, OLLAMA_BASE_URL: "  " }), false);
  assert.equal(isBlogLlmConfigured({ ...env, OLLAMA_MODEL: "  " }), false);
  assert.equal(isBlogLlmConfigured({ ...env, OLLAMA_PROXY_TOKEN: "  " }), false);
});

test("Ollama readiness uses GET /api/tags and verifies llama3.1:8b without generation", async () => {
  const result = await checkBlogLlmReadiness({
    env,
    fetcher: (async (input, init) => {
      assert.equal(String(input), "https://ollama-proxy.example.test/api/tags");
      assert.equal(init?.method, "GET");
      assert.equal(new Headers(init?.headers).get("Authorization"), "Bearer mock-secret");
      return Response.json({ models: [{ name: "llama3.1:8b", model: "llama3.1:8b" }] });
    }) as typeof fetch,
  });
  assert.equal(result.provider, "ollama");
  assert.equal(result.model, "llama3.1:8b");
  assert.equal(result.status, "ready");
  assert.equal(result.ok, true);
});

test("Ollama readiness catches missing models, malformed responses and network failures", async () => {
  const missing = await checkBlogLlmReadiness({
    env,
    fetcher: (async () => Response.json({ models: [{ name: "other-model" }] })) as typeof fetch,
  });
  assert.equal(missing.status, "model-missing");
  const invalid = await checkBlogLlmReadiness({
    env,
    fetcher: (async () => Response.json({ invalid: true })) as typeof fetch,
  });
  assert.equal(invalid.status, "invalid-response");
  const unreachable = await checkBlogLlmReadiness({
    env,
    fetcher: (async () => {
      throw new TypeError(`fetch failed ${env.OLLAMA_PROXY_TOKEN}`);
    }) as typeof fetch,
  });
  assert.equal(unreachable.status, "unreachable");
  assert.equal(unreachable.error?.includes(env.OLLAMA_PROXY_TOKEN), false);
  assert.equal(unreachable.endpointHost, "ollama-proxy.example.test");
  const dnsFailure = await checkBlogLlmReadiness({
    env,
    fetcher: (async () => {
      throw new TypeError("fetch failed", { cause: { code: "ENOTFOUND" } });
    }) as typeof fetch,
  });
  assert.match(dnsFailure.error ?? "", /DNS lookup failed \(ENOTFOUND\)/);
  const expiredQuickTunnel = await checkBlogLlmReadiness({
    env: {
      ...env,
      OLLAMA_BASE_URL: "https://sample-temporary.trycloudflare.com",
    },
    fetcher: (async () => {
      throw new TypeError("fetch failed", { cause: { code: "ENOTFOUND" } });
    }) as typeof fetch,
  });
  assert.equal(expiredQuickTunnel.endpointType, "quick-tunnel");
  assert.match(expiredQuickTunnel.error ?? "", /temporary hostname may have expired or changed/);
  const timeout = await checkBlogLlmReadiness({
    env,
    fetcher: (async () => {
      throw new DOMException("timed out", "TimeoutError");
    }) as typeof fetch,
  });
  assert.match(timeout.error ?? "", /timed out while checking \/api\/tags/);
});

test("Ollama readiness diagnoses invalid URLs and blocks Render localhost endpoints", async () => {
  const invalid = await checkBlogLlmReadiness({ env: { ...env, OLLAMA_BASE_URL: "not a URL" } });
  assert.equal(invalid.status, "invalid-url");
  assert.equal(invalid.endpointType, "invalid");

  let fetchCalls = 0;
  const loopback = await checkBlogLlmReadiness({
    env: { ...env, NODE_ENV: "production", OLLAMA_BASE_URL: "http://127.0.0.1:11434" },
    fetcher: (async () => {
      fetchCalls += 1;
      return Response.json({ models: [{ name: "llama3.1:8b" }] });
    }) as typeof fetch,
  });
  assert.equal(loopback.status, "invalid-url");
  assert.equal(loopback.endpointHost, "127.0.0.1:11434");
  assert.equal(loopback.endpointType, "loopback");
  assert.match(loopback.error ?? "", /cannot reach Ollama through localhost/);
  assert.equal(fetchCalls, 0);

  const temporaryTunnel = await checkBlogLlmReadiness({
    env: {
      ...env,
      NODE_ENV: "production",
      OLLAMA_BASE_URL: "https://sample-temporary.trycloudflare.com",
    },
    fetcher: (async () => {
      fetchCalls += 1;
      return Response.json({ models: [{ name: "llama3.1:8b" }] });
    }) as typeof fetch,
  });
  assert.equal(temporaryTunnel.status, "invalid-url");
  assert.equal(temporaryTunnel.endpointType, "quick-tunnel");
  assert.match(temporaryTunnel.error ?? "", /not accepted for production/);
  assert.equal(fetchCalls, 0);
});

test("Ollama readiness reports API path failures separately", async () => {
  const result = await checkBlogLlmReadiness({
    env,
    fetcher: (async (input) => {
      assert.equal(String(input), "https://ollama-proxy.example.test/api/tags");
      return new Response("not found", { status: 404 });
    }) as typeof fetch,
  });
  assert.equal(result.status, "unreachable");
  assert.match(result.error ?? "", /API-path failure: GET \/api\/tags returned HTTP 404/);
});

test("Ollama article generation posts authenticated JSON chat requests and parses content", async () => {
  const result = await generateBlogJson("system", "user", {
    env,
    fetcher: (async (input, init) => {
      assert.equal(String(input), "https://ollama-proxy.example.test/api/chat");
      assert.equal(init?.method, "POST");
      assert.equal(new Headers(init?.headers).get("Authorization"), "Bearer mock-secret");
      const body = JSON.parse(String(init?.body)) as {
        model: string;
        format: string;
        stream: boolean;
        messages: Array<{ content: string }>;
      };
      assert.equal(body.model, "llama3.1:8b");
      assert.equal(body.format, "json");
      assert.equal(body.stream, false);
      assert.deepEqual(
        body.messages.map(({ content }) => content),
        ["system", "user"],
      );
      return Response.json({ message: { content: '{"title":"A guide"}' } });
    }) as typeof fetch,
  });
  assert.deepEqual(result, { title: "A guide" });
});

test("Ollama auth failures are permanent and temporary failures remain retryable", async () => {
  await assert.rejects(
    generateBlogJson("system", "user", {
      env,
      fetcher: (async () => new Response("Unauthorized", { status: 401 })) as typeof fetch,
    }),
    (error: unknown) => error instanceof BlogLlmAuthenticationError,
  );
  await assert.rejects(
    generateBlogJson("system", "user", {
      env,
      fetcher: (async () => new Response("Unavailable", { status: 503 })) as typeof fetch,
    }),
    (error: unknown) => error instanceof BlogLlmTransientError,
  );
});

test("Ollama generation identifies a proxy that does not forward /api/chat", async () => {
  await assert.rejects(
    generateBlogJson("system", "user", {
      env,
      fetcher: (async (input) => {
        assert.equal(String(input), "https://ollama-proxy.example.test/api/chat");
        return new Response("not found", { status: 404 });
      }) as typeof fetch,
    }),
    /API-path failure: POST \/api\/chat returned HTTP 404/,
  );
});
