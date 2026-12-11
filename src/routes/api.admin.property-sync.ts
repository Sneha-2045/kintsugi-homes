import { createFileRoute } from "@tanstack/react-router";
import { resolveAuthUser } from "@/server/auth-router";
import { PropertyProviderControl } from "@/server/models";
import { getEnabledPropertySyncSources, propertyInventoryStatus, runPropertySync, type InventorySource } from "@/server/property-sync.service";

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
        const body = await request.json() as { source?: string; runId?: string; initial?: boolean; confirmBillable?: boolean; action?: string; enabled?: boolean; paused?: boolean; permissionStatus?: "pending_confirmation" | "approved" | "not_approved" };
        if (body.action === "update-provider") {
          if (body.source !== "repliers" && body.source !== "apify" && body.source !== "rentcast") return Response.json({ error: "Choose a supported provider." }, { status: 400 });
          if (body.source === "repliers" && body.enabled === true && body.permissionStatus !== "approved") return Response.json({ error: "Approve MLS storage and reuse permissions before enabling Repliers." }, { status: 400 });
          const update: Record<string, unknown> = {};
          if (typeof body.enabled === "boolean") update.enabled = body.enabled;
          if (typeof body.paused === "boolean") update.paused = body.paused;
          if (body.source === "repliers" && body.permissionStatus) update.permissionStatus = body.permissionStatus;
          await PropertyProviderControl.findOneAndUpdate({ source: body.source }, { $set: { ...update, updatedBy: user._id } }, { upsert: true, new: true });
          return Response.json(await propertyInventoryStatus());
        }
        const confirm = body.source === "rentcast" && body.confirmBillable === true;
        if (body.runId) {
          const source = body.source === "repliers" || body.source === "apify" || body.source === "rentcast" ? body.source : null;
          if (!source) return Response.json({ error: "Choose the provider for this failed run." }, { status: 400 });
          if (source === "rentcast" && !confirm) return Response.json({ error: "Confirm the RentCast pilot budget before resuming this potentially billable import." }, { status: 400 });
          const result = await runPropertySync(source, { resumeRunId: body.runId, manualConfirmed: confirm });
          return Response.json({ results: [result] });
        }
        if (body.source === "rentcast" && !confirm) return Response.json({ error: "Confirm the RentCast pilot budget before starting this potentially billable import." }, { status: 400 });
        const sources: InventorySource[] = body.source === "all" ? await getEnabledPropertySyncSources() : body.source === "repliers" || body.source === "apify" || body.source === "rentcast" ? [body.source] : [];
        if (!sources.length) return Response.json({ error: "Choose a supported provider." }, { status: 400 });
        const results = [];
        for (const source of sources) {
          try { results.push(await runPropertySync(source, { syncType: body.initial ? "initial" : "incremental", manualConfirmed: source === "rentcast" && confirm })); }
          catch (error) { results.push({ source, status: "failed", error: error instanceof Error ? error.message : "Sync failed." }); }
        }
        const failed = results.some((result) => result.status !== "complete");
        return Response.json({ results }, { status: failed ? 502 : 200 });
      } catch { return Response.json({ error: "Could not start property inventory sync." }, { status: 400 }); }
    },
  } },
});
