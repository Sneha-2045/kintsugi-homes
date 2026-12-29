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
  AI_PROVIDER: "gemini",
  GEMINI_API_KEY: "mock-secret-key",
  GEMINI_MODEL: "gemini-4-hydrogen",
};

test("Gemini is selected and missing or wrong-provider configuration blocks generation", async () => {
  const result = await checkBlogLlmReadiness({ env: {} });
  assert.equal(result.provider, "gemini");
  assert.equal(result.status, "unconfigured");
  assert.equal(result.ok, false);
  assert.equal(isBlogLlmConfigured({}), false);
  assert.equal(isBlogLlmConfigured({ ...env, AI_PROVIDER: "ollama" }), false);
  await assert.rejects(
    generateBlogJson("system", "user", { env: {} }),
    /Gemini blog generation is not configured/,
  );
});

test("Gemini configuration requires provider, backend API key, and model", () => {
  assert.equal(isBlogLlmConfigured(env), true);
  assert.equal(isBlogLlmConfigured({ ...env, AI_PROVIDER: " " }), false);
  assert.equal(isBlogLlmConfigured({ ...env, GEMINI_API_KEY: " " }), false);
  assert.equal(isBlogLlmConfigured({ ...env, GEMINI_MODEL: " " }), false);
});

test("read-only readiness gets configured model metadata and confirms generateContent support", async () => {
  const result = await checkBlogLlmReadiness({
    env,
    fetcher: (async (input, init) => {
      assert.equal(
        String(input),
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-4-hydrogen",
      );
      assert.equal(init?.method, "GET");
      assert.equal(new Headers(init?.headers).get("x-goog-api-key"), env.GEMINI_API_KEY);
      assert.equal(String(init?.signal), "[object AbortSignal]");
      return Response.json({
        name: "models/gemini-4-hydrogen",
        supportedGenerationMethods: ["generateContent"],
      });
    }) as typeof fetch,
  });
  assert.equal(result.provider, "gemini");
  assert.equal(result.model, "gemini-4-hydrogen");
  assert.equal(result.status, "ready");
  assert.equal(result.ok, true);
});

test("Gemini readiness reports invalid metadata, unavailable model, auth, quota, timeout, and network safely", async () => {
  const invalid = await checkBlogLlmReadiness({
    env,
    fetcher: (async () => Response.json({ name: 7 })) as typeof fetch,
  });
  assert.equal(invalid.status, "invalid-response");
  const unsupported = await checkBlogLlmReadiness({
    env,
    fetcher: (async () =>
      Response.json({
        name: "models/gemini-4-hydrogen",
        supportedGenerationMethods: ["embedContent"],
      })) as typeof fetch,
  });
  assert.equal(unsupported.status, "model-missing");
  const missing = await checkBlogLlmReadiness({
    env,
    fetcher: (async () => new Response("not found", { status: 404 })) as typeof fetch,
  });
  assert.equal(missing.status, "model-missing");
  const auth = await checkBlogLlmReadiness({
    env,
    fetcher: (async () => new Response("forbidden", { status: 403 })) as typeof fetch,
  });
  assert.equal(auth.status, "unreachable");
  assert.match(auth.error ?? "", /HTTP 403/);
  const quota = await checkBlogLlmReadiness({
    env,
    fetcher: (async () => new Response("quota", { status: 429 })) as typeof fetch,
  });
  assert.match(quota.error ?? "", /quota exhausted/);
  const timeout = await checkBlogLlmReadiness({
    env,
    fetcher: (async () => {
      throw new DOMException("timed out", "TimeoutError");
    }) as typeof fetch,
  });
  assert.match(timeout.error ?? "", /timed out/);
  const dns = await checkBlogLlmReadiness({
    env,
    fetcher: (async () => {
      throw new TypeError("fetch failed", { cause: { code: "ENOTFOUND" } });
    }) as typeof fetch,
  });
  assert.match(dns.error ?? "", /DNS lookup failed \(ENOTFOUND\)/);
});

test("Gemini generation uses the documented generateContent REST shape and parses JSON", async () => {
  let requests = 0;
  const result = await generateBlogJson("system prompt", "user prompt", {
    env,
    sleep: async () => undefined,
    fetcher: (async (input, init) => {
      requests += 1;
      assert.equal(
        String(input),
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-4-hydrogen:generateContent",
      );
      assert.equal(init?.method, "POST");
      const headers = new Headers(init?.headers);
      assert.equal(headers.get("x-goog-api-key"), env.GEMINI_API_KEY);
      assert.equal(headers.get("content-type"), "application/json");
      const body = JSON.parse(String(init?.body)) as {
        systemInstruction: { parts: Array<{ text: string }> };
        contents: Array<{ role: string; parts: Array<{ text: string }> }>;
        generationConfig: {
          responseMimeType: string;
          temperature: number;
          maxOutputTokens: number;
        };
      };
      assert.deepEqual(body.systemInstruction.parts, [{ text: "system prompt" }]);
      assert.deepEqual(body.contents, [{ role: "user", parts: [{ text: "user prompt" }] }]);
      assert.equal(body.generationConfig.responseMimeType, "application/json");
      assert.equal(body.generationConfig.temperature, 0.55);
      return Response.json({
        candidates: [{ content: { parts: [{ text: '{"title":"A guide"}' }] } }],
      });
    }) as typeof fetch,
  });
  assert.deepEqual(result, { title: "A guide" });
  assert.equal(requests, 1);
});

test("Gemini invalid keys are permanent; rate limits retry with exponential delay", async () => {
  await assert.rejects(
    generateBlogJson("system", "user", {
      env,
      fetcher: (async () => new Response("Unauthorized", { status: 401 })) as typeof fetch,
    }),
    (error: unknown) => error instanceof BlogLlmAuthenticationError,
  );
  let calls = 0;
  const delays: number[] = [];
  const result = await generateBlogJson("system", "user", {
    env,
    sleep: async (ms) => void delays.push(ms),
    fetcher: (async () => {
      calls += 1;
      if (calls < 3)
        return new Response(
          JSON.stringify({ error: { code: 429, status: "RESOURCE_EXHAUSTED" } }),
          { status: 429 },
        );
      return Response.json({
        candidates: [{ content: { parts: [{ text: '{"title":"Recovered"}' }] } }],
      });
    }) as typeof fetch,
  });
  assert.deepEqual(result, { title: "Recovered" });
  assert.equal(calls, 3);
  assert.deepEqual(delays, [500, 1000]);
});

test("Gemini retries temporary network failures but rejects empty or malformed content safely", async () => {
  let networkCalls = 0;
  await assert.rejects(
    generateBlogJson("system", "user", {
      env,
      sleep: async () => undefined,
      fetcher: (async () => {
        networkCalls += 1;
        throw new TypeError("fetch failed mock-secret-key");
      }) as typeof fetch,
    }),
    (error: unknown) =>
      error instanceof BlogLlmTransientError && !error.message.includes(env.GEMINI_API_KEY),
  );
  assert.equal(networkCalls, 3);
  await assert.rejects(
    generateBlogJson("system", "user", {
      env,
      sleep: async () => undefined,
      fetcher: (async () => Response.json({ candidates: [] })) as typeof fetch,
    }),
    (error: unknown) =>
      error instanceof BlogLlmTransientError && /no article content/.test(error.message),
  );
  await assert.rejects(
    generateBlogJson("system", "user", {
      env,
      sleep: async () => undefined,
      fetcher: (async () =>
        Response.json({
          candidates: [{ content: { parts: [{ text: "not-json" }] } }],
        })) as typeof fetch,
    }),
    (error: unknown) =>
      error instanceof BlogLlmTransientError && /invalid JSON/.test(error.message),
  );
});
