import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { createElement } from "react";
import { renderToString } from "react-dom/server";

test("Concierge renders an accessible floating launcher with mobile panel styles", async () => {
  const server = await createServer({
    configFile: false,
    appType: "custom",
    resolve: { alias: { "@": fileURLToPath(new URL("../src", import.meta.url)) } },
    server: { middlewareMode: true, ws: false },
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  try {
    const { AIConcierge } = await server.ssrLoadModule("/src/components/ai-concierge/AIConcierge.tsx");
    const markup = renderToString(createElement(AIConcierge));
    assert.match(markup, /Open property concierge/);
    assert.match(markup, /button/);
    const source = await import("node:fs/promises").then(fs => fs.readFile(new URL("../src/components/ai-concierge/AIConcierge.tsx", import.meta.url), "utf8"));
    assert.match(source, /100dvh/);
    assert.match(source, /100vw/);
    assert.match(source, /aria-label="Rylestate Property Concierge"/);
  } finally {
    await server.close();
  }
});
