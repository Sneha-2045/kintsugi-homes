import { createFileRoute } from "@tanstack/react-router";
import { resolveAuthUser } from "@/server/auth-router";
import { propertyInventoryStatus, runPropertySync, type InventorySource } from "@/server/property-sync.service";

async function authorized(request: Request) {
  const user = await resolveAuthUser(request);
  return user?.roles?.includes("admin") ? user : null;
}
export const Route = createFileRoute("/api/admin/property-sync")({
  server: { handlers: {
    GET: async ({ request }) => {
      if (!(await authorized(request))) return Response.json({ error: "Admin access required." }, { status: 403 });
      try { return Response.json(await propertyInventoryStatus(), { headers: { "Cache-Control": "private, no-store" } }); }
      catch { return Response.json({ error: "Property inventory status is unavailable." }, { status: 503 }); }
    },
    POST: async ({ request }) => {
      const user = await authorized(request);
      if (!user) return Response.json({ error: "Admin access required." }, { status: 403 });
      try {
        const body = await request.json() as { source?: string; runId?: string; initial?: boolean };
        if (body.runId) {
          const source = body.source === "repliers" || body.source === "apify" || body.source === "rentcast" ? body.source : null;
          if (!source) return Response.json({ error: "Choose the provider for this failed run." }, { status: 400 });
          const result = await runPropertySync(source, { resumeRunId: body.runId });
          return Response.json({ results: [result] });
        }
        const sources: InventorySource[] = body.source === "all" ? propertySyncSources().filter((item) => item.enabled).map((item) => item.source as InventorySource) : body.source === "repliers" || body.source === "apify" || body.source === "rentcast" ? [body.source] : [];
        if (!sources.length) return Response.json({ error: "Choose a supported provider." }, { status: 400 });
        const results = [];
        for (const source of sources) {
          try { results.push(await runPropertySync(source, { syncType: body.initial ? "initial" : "incremental" })); }
          catch (error) { results.push({ source, status: "failed", error: error instanceof Error ? error.message : "Sync failed." }); }
        }
        const failed = results.some((result) => result.status !== "complete");
        return Response.json({ results }, { status: failed ? 502 : 200 });
      } catch { return Response.json({ error: "Could not start property inventory sync." }, { status: 400 }); }
    },
  } },
});
