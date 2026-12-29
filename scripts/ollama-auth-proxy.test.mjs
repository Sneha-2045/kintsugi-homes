import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { createOllamaProxyServer } from "./ollama-auth-proxy.mjs";

const TOKEN = "test-token-" + "x".repeat(48);
const activeServers = new Set();

async function withProxy(fetcher, callback, options = {}) {
  const server = createOllamaProxyServer({
    env: { OLLAMA_PROXY_TOKEN: TOKEN },
    fetcher,
    ...options,
  });
  activeServers.add(server);
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  assert.ok(address && typeof address === "object");
  try {
    await callback(`http://127.0.0.1:${address.port}`);
  } finally {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
    activeServers.delete(server);
  }
}

afterEach(async () => {
  for (const server of activeServers) {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  }
  activeServers.clear();
});

test("proxy refuses weak tokens at startup", () => {
  assert.throws(
    () => createOllamaProxyServer({ env: { OLLAMA_PROXY_TOKEN: "weak" } }),
    /at least 32 characters/,
  );
});

test("proxy rejects unauthorized requests without contacting Ollama", async () => {
  let upstreamCalls = 0;
  await withProxy(
    async () => {
      upstreamCalls += 1;
      return Response.json({ models: [] });
    },
    async (baseUrl) => {
      const response = await fetch(`${baseUrl}/api/tags`);
      assert.equal(response.status, 401);
      assert.deepEqual(await response.json(), { error: "Unauthorized." });
      assert.equal(upstreamCalls, 0);
    },
  );
});

test("authorized health and tags requests reach only the loopback Ollama API", async () => {
  const calls = [];
  await withProxy(
    async (input, init) => {
      calls.push({ url: String(input), method: init?.method, headers: new Headers(init?.headers) });
      return Response.json({ models: [{ name: "llama3.1:8b" }] });
    },
    async (baseUrl) => {
      const headers = { Authorization: `Bearer ${TOKEN}` };
      const health = await fetch(`${baseUrl}/healthz`, { headers });
      assert.equal(health.status, 200);
      assert.deepEqual(await health.json(), { ok: true, upstream: "ollama" });
      const tags = await fetch(`${baseUrl}/api/tags`, { headers });
      assert.equal(tags.status, 200);
      assert.deepEqual((await tags.json()).models, [{ name: "llama3.1:8b" }]);
      assert.equal(calls.length, 2);
      assert.equal(calls[0].url, "http://127.0.0.1:11434/api/tags");
      assert.equal(calls[1].url, "http://127.0.0.1:11434/api/tags");
      assert.equal(calls[1].method, "GET");
      assert.equal(calls[1].headers.has("authorization"), false);
    },
  );
});

test("authorized non-streaming chat forwards the existing Ollama JSON request", async () => {
  let forwardedBody;
  await withProxy(
    async (input, init) => {
      assert.equal(String(input), "http://127.0.0.1:11434/api/chat");
      assert.equal(init?.method, "POST");
      assert.equal(new Headers(init?.headers).get("authorization"), null);
      forwardedBody = JSON.parse(Buffer.from(init?.body).toString("utf8"));
      return Response.json({ message: { content: '{"title":"Test"}' } });
    },
    async (baseUrl) => {
      const body = {
        model: "llama3.1:8b",
        stream: false,
        format: "json",
        messages: [{ role: "user", content: "test" }],
      };
      const response = await fetch(`${baseUrl}/api/chat`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });
      assert.equal(response.status, 200);
      assert.deepEqual(await response.json(), { message: { content: '{"title":"Test"}' } });
      assert.deepEqual(forwardedBody, body);
    },
  );
});

test("chat streaming is relayed incrementally without buffering the response", async () => {
  await withProxy(
    async (_input, init) => {
      assert.equal(init?.method, "POST");
      const body = JSON.parse(Buffer.from(init?.body).toString("utf8"));
      assert.equal(body.stream, true);
      return new Response(
        new ReadableStream({
          start(controller) {
            controller.enqueue(
              new TextEncoder().encode('{"message":{"content":"one"},"done":false}\n'),
            );
            controller.enqueue(
              new TextEncoder().encode('{"message":{"content":"two"},"done":true}\n'),
            );
            controller.close();
          },
        }),
        { headers: { "content-type": "application/x-ndjson" } },
      );
    },
    async (baseUrl) => {
      const response = await fetch(`${baseUrl}/api/chat`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ model: "llama3.1:8b", stream: true, messages: [] }),
      });
      assert.equal(response.headers.get("content-type"), "application/x-ndjson");
      assert.equal(
        await response.text(),
        '{"message":{"content":"one"},"done":false}\n{"message":{"content":"two"},"done":true}\n',
      );
    },
  );
});

test("unavailable Ollama returns a sanitized gateway error", async () => {
  await withProxy(
    async () => {
      throw new TypeError("fetch failed and leaked " + TOKEN);
    },
    async (baseUrl) => {
      const response = await fetch(`${baseUrl}/api/tags`, {
        headers: { Authorization: `Bearer ${TOKEN}` },
      });
      assert.equal(response.status, 502);
      const message = await response.text();
      assert.equal(message.includes(TOKEN), false);
      assert.deepEqual(JSON.parse(message), { error: "Ollama upstream is unavailable." });
    },
  );
});

test("upstream timeout returns 504", async () => {
  await withProxy(
    (_input, init) =>
      new Promise((_resolve, reject) => {
        init.signal.addEventListener(
          "abort",
          () => reject(new DOMException("Aborted", "AbortError")),
          {
            once: true,
          },
        );
      }),
    async (baseUrl) => {
      const response = await fetch(`${baseUrl}/api/tags`, {
        headers: { Authorization: `Bearer ${TOKEN}` },
      });
      assert.equal(response.status, 504);
      assert.deepEqual(await response.json(), { error: "Ollama upstream timed out." });
    },
    { healthTimeoutMs: 10 },
  );
});

test("proxy does not forward arbitrary paths", async () => {
  let upstreamCalls = 0;
  await withProxy(
    async () => {
      upstreamCalls += 1;
      return Response.json({});
    },
    async (baseUrl) => {
      const response = await fetch(`${baseUrl}/api/generate`, {
        headers: { Authorization: `Bearer ${TOKEN}` },
      });
      assert.equal(response.status, 404);
      assert.equal(upstreamCalls, 0);
    },
  );
});
