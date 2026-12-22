import { embedTexts, embeddingStatus } from "../src/server/concierge-embedding.ts";

try {
  const start = Date.now();
  const [vector] = await embedTexts(["Local property concierge model health check."]);
  console.log(JSON.stringify({
    ...embeddingStatus(),
    dimensions: vector?.length,
    elapsedMs: Date.now() - start,
    rssMiB: Math.round(process.memoryUsage().rss / 1024 / 1024),
  }));
} catch {
  console.error("Local Concierge model preparation failed. Check model access, cache permissions and available memory.");
  process.exitCode = 1;
}
