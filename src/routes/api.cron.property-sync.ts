import { timingSafeEqual } from "node:crypto";
import { createFileRoute } from "@tanstack/react-router";
import { propertySyncSources, runPropertySync, type InventorySource } from "@/server/property-sync.service";

export const Route = createFileRoute("/api/cron/property-sync")({
  server: { handlers: { GET: ({ request }) => run(request), POST: ({ request }) => run(request) } },
});
async function run(request: Request) {
  const secret = process.env["CRON_SECRET"];
  const authorization = request.headers.get("authorization") ?? "";
  const supplied = Buffer.from(authorization.replace(/^Bearer\s+/i, ""));
  const expected = Buffer.from(secret ?? "");
  if (!secret || supplied.length !== expected.length || !timingSafeEqual(supplied, expected))
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  const sources = propertySyncSources().filter((source) => source.enabled).map((source) => source.source as InventorySource);
  const results = [];
  for (const source of sources) {
    try { results.push(await runPropertySync(source)); }
    catch (error) { results.push({ source, status: "failed", error: error instanceof Error ? error.message : "Sync failed." }); }
  }
  return Response.json({ results }, { status: results.some((result) => result.status !== "complete") ? 502 : 200 });
}
