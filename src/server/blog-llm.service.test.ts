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
  BLOG_LLM_PROVIDER: "openai",
  BLOG_LLM_MODEL: "gpt-4.1-mini",
  OPENAI_API_KEY: "mock-secret",
};

test("OpenAI readiness reports unconfigured without exposing a key", async () => {
  const result = await checkBlogLlmReadiness({ env: {} });
  assert.equal(result.status, "unconfigured");
  assert.equal(result.ok, false);
  assert.equal(isBlogLlmConfigured({}), false);
});

test("OpenAI configuration requires the expected provider and nonempty server key", () => {
  assert.equal(isBlogLlmConfigured(env), true);
  assert.equal(isBlogLlmConfigured({ ...env, OPENAI_API_KEY: "  " }), false);
  assert.equal(isBlogLlmConfigured({ ...env, BLOG_LLM_PROVIDER: "ollama" }), false);
  assert.equal(isBlogLlmConfigured({ ...env, BLOG_LLM_MODEL: "" }), true);
});

test("OpenAI readiness verifies the configured model with a safe GET", async () => {
  const result = await checkBlogLlmReadiness({
    env,
    now: (() => {
      let value = 100;
      return () => value++;
    })(),
    fetcher: (async (input, init) => {
      assert.equal(String(input), "https://api.openai.com/v1/models/gpt-4.1-mini");
      assert.equal(init?.method, "GET");
      assert.equal(new Headers(init?.headers).get("Authorization"), "Bearer mock-secret");
      return Response.json({ id: "gpt-4.1-mini" });
    }) as typeof fetch,
  });
  assert.equal(result.status, "ready");
  assert.equal(result.ok, true);
});

test("OpenAI readiness reports model mismatch and network failure", async () => {
  const missing = await checkBlogLlmReadiness({
    env,
    fetcher: (async () => Response.json({ id: "other-model" })) as typeof fetch,
  });
  assert.equal(missing.status, "invalid-response");
  const unreachable = await checkBlogLlmReadiness({
    env,
    fetcher: (async () => {
      throw new TypeError("fetch failed");
    }) as typeof fetch,
  });
  assert.equal(unreachable.status, "unreachable");
  assert.equal(unreachable.error?.includes("mock-secret"), false);
});

test("OpenAI generation sends authenticated JSON requests and parses the response", async () => {
  const result = await generateBlogJson("system", "user", {
    env,
    fetcher: (async (input, init) => {
      assert.equal(String(input), "https://api.openai.com/v1/chat/completions");
      assert.equal(init?.method, "POST");
      assert.equal(new Headers(init?.headers).get("Authorization"), "Bearer mock-secret");
      const body = JSON.parse(String(init?.body)) as { model: string; messages: unknown[] };
      assert.equal(body.model, "gpt-4.1-mini");
      assert.equal(body.messages.length, 2);
      return Response.json({ choices: [{ message: { content: '{"title":"A guide"}' } }] });
    }) as typeof fetch,
  });
  assert.deepEqual(result, { title: "A guide" });
});

test("OpenAI authentication errors are permanent while rate limits are retryable", async () => {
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
      fetcher: (async () => new Response("Rate limited", { status: 429 })) as typeof fetch,
    }),
    (error: unknown) => error instanceof BlogLlmTransientError,
  );
});
