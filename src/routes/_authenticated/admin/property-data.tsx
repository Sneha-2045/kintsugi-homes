import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AdminGate } from "./index";
import { Button } from "@/components/common/Button";
import { PageShell } from "@/components/layout/PageShell";

export const Route = createFileRoute("/_authenticated/admin/property-data")({
  head: () => ({ meta: [{ title: "Property inventory sync · Rylestate" }, { name: "robots", content: "noindex,nofollow" }] }),
  component: () => <AdminGate><InventoryDashboard /></AdminGate>,
});

type Provider = { source: string; enabled: boolean; enabledByFlag: boolean; adminEnabled: boolean; paused: boolean; credentialsConfigured: boolean; note: string; locationCount?: number; locations?: Array<{ state: string; city?: string; categories: string[] }>; datasetId?: string; actorId?: string; permissionStatus?: string; budgetConfigured?: boolean; budget?: { maxRequests: number; maxSpendUsd: number; costPerRequestUsd: number }; pilotMode?: boolean; nextScheduledSync?: string | null };
type SyncRun = { _id: string; source: string; status: string; syncType: string; startedAt: string; updatedAt?: string; metadata?: { apifyDatasetId?: string }; finishedAt?: string; cursor?: string; recordsRead: number; recordsWritten: number; recordsInserted: number; recordsUpdated: number; recordsSkipped: number; recordsRejected: number; recordsValid?: number; databaseFailures?: number; retryCount?: number; providerRequestsMade?: number; providerRecordsReturned?: number; estimatedCostUsd?: number; errorSummary?: string };
type Inventory = { repliersLive?: { lastCheckedAt?: string; lastSuccessAt?: string; listingsReturned?: number; failedRequests: number; lastError?: string }; total: number; activeRentals: number; activeSales: number; inactive: number; duplicateCount: number; byCountry: Array<{ _id: string; count: number }>; bySource: Array<{ _id: string; count: number; active: number; latestSync?: string }>; sources: Provider[]; latestRuns: SyncRun[]; potentialDuplicates: Array<{ _id: { address: string; postalCode?: string; listingType: string }; sources: string[]; listings: Array<{ id: string; title: string; source: string; city?: string; state?: string }> }> };
type ImportResult = { source: string; status: string; recordsRead?: number; recordsInserted?: number; recordsUpdated?: number; recordsSkipped?: number; recordsRejected?: number; error?: string };
function InventoryDashboard() {
  const client = useQueryClient();
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  type Failure = { _id: string; page: string; recordIndex?: number; sourceListingId?: string; kind: string; reason: string; resolvedAt?: string };
  const [failureRun, setFailureRun] = useState("");
  const [failures, setFailures] = useState<Failure[]>([]);
  const [failureCursor, setFailureCursor] = useState<string | null>(null);
  async function loadFailures(runId: string, after?: string) {
    try {
      const params = new URLSearchParams({ runId, ...(after ? { after } : {}) });
      const response = await fetch(`/api/admin/property-sync?${params}`, { credentials: "include" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not load record failures.");
      setFailureRun(runId);
      setFailures((previous) => after ? [...previous, ...result.failures] : result.failures);
      setFailureCursor(result.nextCursor);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not load record failures."); }
  }
  const { data, isPending, error } = useQuery({
    queryKey: ["property-inventory-status"],
    queryFn: async () => {
      const response = await fetch("/api/admin/property-sync", { credentials: "include" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      return result as Inventory;
    },
    refetchInterval: 15_000,
  });
  async function startImport(source: string, options: { initial?: boolean; runId?: string; confirmBillable?: boolean } = {}) {
    if (source === "rentcast" && !window.confirm(`Start the RentCast pilot using the configured request cap, spend cap, and locations? Estimated cost is capped at the configured budget; requests stop automatically when the cap is reached.`)) return;
    setBusy(options.runId ?? source);
    setMessage("");
    try {
      const response = await fetch("/api/admin/property-sync", {
        method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source, ...options, ...(source === "rentcast" ? { confirmBillable: true } : {}) }),
      });
      const result = await response.json();
      const results = (result.results ?? []) as ImportResult[];
      const summary = results.map((row) => row.status === "complete"
        ? `${row.source}: fetched ${row.recordsRead}, inserted ${row.recordsInserted}, updated ${row.recordsUpdated}, skipped ${row.recordsSkipped}, rejected ${row.recordsRejected}.`
        : `${row.source}: ${row.error ?? "Import failed."}`).join(" ");
      setMessage(summary || result.error || "No providers are enabled for import.");
      await client.invalidateQueries({ queryKey: ["property-inventory-status"] });
    } catch (failure) {
      setMessage(failure instanceof Error ? failure.message : "Import failed.");
    } finally {
      setBusy("");
    }
  }
  async function testLive() {
    setBusy("test-repliers");
    setMessage("");
    try {
      const response = await fetch("/api/admin/property-sync", {
        method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "test-repliers", source: "repliers" }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(typeof result.error === "string" ? result.error : result.error?.message ?? "Live connection test failed.");
      setMessage("Repliers live search responded for sale and rental listings.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Live connection test failed.");
    } finally {
      setBusy("");
      await client.invalidateQueries({ queryKey: ["property-inventory-status"] });
    }
  }
  async function updateProvider(source: string, values: { enabled?: boolean; paused?: boolean; permissionStatus?: string }) {
    const response = await fetch("/api/admin/property-sync", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "update-provider", source, ...values }) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error ?? "Provider settings could not be updated.");
    await client.invalidateQueries({ queryKey: ["property-inventory-status"] });
  }
  return <PageShell title="Property inventory" description="Provider listings, search, matching, and intelligence share this MongoDB inventory.">
    {error ? <p role="alert" className="mb-4 text-sm text-destructive">{(error as Error).message}</p> : null}
    {message ? <p role="status" className="mb-4 rounded-lg bg-muted p-3 text-sm">{message}</p> : null}
    {isPending ? <p>Loading inventory status…</p> : data ? <>
      <section className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <article className="rounded-xl border p-4"><p className="text-sm text-muted-foreground">Total properties</p><p className="text-2xl font-bold">{data.total.toLocaleString()}</p></article>
        <article className="rounded-xl border p-4"><p className="text-sm text-muted-foreground">Active rentals · sale listings</p><p className="text-2xl font-bold">{data.activeRentals.toLocaleString()} · {data.activeSales.toLocaleString()}</p></article>
        <article className="rounded-xl border p-4"><p className="text-sm text-muted-foreground">Inactive · duplicate groups</p><p className="text-2xl font-bold">{data.inactive.toLocaleString()} · {data.duplicateCount.toLocaleString()}</p></article>
        {data.bySource.map((source) => <article key={source._id} className="rounded-xl border p-4"><p className="text-sm capitalize text-muted-foreground">{source._id}</p><p className="text-2xl font-bold">{source.count.toLocaleString()}</p><p className="text-xs text-muted-foreground">{source.active.toLocaleString()} active · last sync {source.latestSync ? new Date(source.latestSync).toLocaleString() : "never"}</p></article>)}
      </section>
      <section className="mb-8 rounded-xl border p-5">
        <h2 className="mb-4 text-lg font-semibold">Provider imports</h2>
        <div className="grid gap-4">
          {data.sources.map((source) => <div key={source.source} className="flex flex-wrap items-center justify-between gap-3 border-b pb-4 last:border-0">
            <div className="min-w-64 flex-1"><p className="font-semibold capitalize">{source.source} · {source.paused ? "Paused" : source.enabled ? "Enabled" : "Disabled"}</p><p className="text-sm text-muted-foreground">Credentials: {source.credentialsConfigured ? "configured" : "missing"}{source.source === "repliers" ? ` · MLS permission: ${source.permissionStatus === "approved" ? "approved" : source.permissionStatus === "not_approved" ? "not approved" : "pending confirmation"}` : ""}</p><p className="text-sm text-muted-foreground">{source.note}</p>{source.source === "repliers" ? <p className="text-xs text-muted-foreground">Live search: {data.repliersLive?.lastError ?? (data.repliersLive?.lastSuccessAt ? "Connected" : "Not checked in this process")} · Last success: {data.repliersLive?.lastSuccessAt ? new Date(data.repliersLive.lastSuccessAt).toLocaleString() : "none"} · Last returned: {data.repliersLive?.listingsReturned ?? "—"} · Failed requests: {data.repliersLive?.failedRequests ?? 0}</p> : null}{source.datasetId ? <p className="mt-1 text-xs text-muted-foreground">{source.actorId ? `Actor: ${source.actorId} · latest successful run` : `Dataset: ${source.datasetId}`}</p> : null}{source.locationCount != null ? <p className="mt-1 text-xs text-muted-foreground">Pilot locations: {source.locations?.map((location) => `${location.city ? `${location.city}, ` : ""}${location.state} (${location.categories.join("/")})`).join(" · ") || "none"} · Budget: {source.budgetConfigured ? `${source.budget?.maxRequests} requests / $${source.budget?.maxSpendUsd}` : "not configured"}</p> : null}<p className="mt-1 text-xs text-muted-foreground">Next scheduled sync: {source.nextScheduledSync ?? "Manual only"}</p></div>
            <div className="flex flex-wrap gap-2">{source.source === "repliers" ? <><Button variant="outline" disabled={!source.credentialsConfigured || Boolean(busy)} onClick={() => void testLive()}>{busy === "test-repliers" ? "Testing…" : "Test live search"}</Button><select aria-label="MLS permission status" value={source.permissionStatus ?? "pending_confirmation"} className="rounded-md border bg-background px-2 text-sm" onChange={(event) => void updateProvider(source.source, { permissionStatus: event.target.value })}><option value="pending_confirmation">Pending confirmation</option><option value="approved">Approved</option><option value="not_approved">Not approved</option></select>{source.permissionStatus === "approved" ? <Button variant="outline" onClick={() => void updateProvider(source.source, { enabled: !source.adminEnabled })}>{source.adminEnabled ? "Disable" : "Enable"}</Button> : null}</> : <Button variant="outline" disabled={!source.credentialsConfigured || (source.source === "rentcast" && (!source.budgetConfigured || !source.locationCount))} onClick={() => void updateProvider(source.source, { enabled: !source.adminEnabled })}>{source.adminEnabled ? "Disable" : "Enable"}</Button>}{source.adminEnabled ? <Button size="sm" variant="outline" onClick={() => void updateProvider(source.source, { paused: !source.paused })}>{source.paused ? "Resume sync" : "Pause sync"}</Button> : null}<Button disabled={(!source.enabled && source.source !== "rentcast") || (source.source === "rentcast" && (!source.credentialsConfigured || !source.adminEnabled || !source.budgetConfigured || !source.locationCount)) || Boolean(busy)} onClick={() => void startImport(source.source, { initial: true })}>{busy === source.source ? "Importing…" : "Initial import"}</Button><Button variant="outline" disabled={(!source.enabled && source.source !== "rentcast") || (source.source === "rentcast" && (!source.credentialsConfigured || !source.adminEnabled || !source.budgetConfigured || !source.locationCount)) || Boolean(busy)} onClick={() => void startImport(source.source)}>{busy === source.source ? "Syncing…" : "Incremental sync"}</Button></div>
          </div>)}
        </div>
        <Button className="mt-4" variant="outline" disabled={Boolean(busy) || !data.sources.some((source) => source.enabled)} onClick={() => void startImport("all", { initial: true })}>{busy === "all" ? "Importing…" : "Import all enabled providers"}</Button>
      </section>
      <section className="mb-8 rounded-xl border p-5"><h2 className="mb-4 text-lg font-semibold">Recent import and sync runs</h2>{data.latestRuns.length ? <div className="overflow-x-auto"><table className="w-full min-w-[1180px] text-left text-sm"><thead><tr>{["Provider", "Type", "Status", "Started", "Progress", "Fetched", "Inserted", "Updated", "Skipped", "Invalid", "DB failures", "Retries", "API requests", "Est. cost", "Actions"].map((heading) => <th key={heading} className="p-2">{heading}</th>)}</tr></thead><tbody>{data.latestRuns.map((run) => <tr key={run._id} className="border-t"><td className="p-2 capitalize">{run.source}</td><td className="p-2 capitalize">{run.syncType ?? "incremental"}</td><td className="p-2">{run.status}</td><td className="p-2">{new Date(run.startedAt).toLocaleString()}</td><td className="p-2">{run.cursor ?? "Starting"}{run.metadata?.apifyDatasetId ? <p className="text-xs text-muted-foreground">Dataset {run.metadata.apifyDatasetId}</p> : null}</td><td className="p-2">{run.providerRecordsReturned ?? run.recordsRead ?? 0}</td><td className="p-2">{run.recordsInserted ?? 0}</td><td className="p-2">{run.recordsUpdated ?? 0}</td><td className="p-2">{run.recordsSkipped ?? 0}</td><td className="p-2">{run.recordsRejected ?? 0}</td><td className="p-2">{run.databaseFailures ?? 0}</td><td className="p-2">{run.retryCount ?? 0}</td><td className="p-2">{run.providerRequestsMade ?? 0}</td><td className="p-2">${(run.estimatedCostUsd ?? 0).toFixed(4)}</td><td className="p-2"><Button size="sm" variant="outline" onClick={() => void loadFailures(run._id)}>Record issues</Button>{(run.status === "failed" || (run.status === "running" && Date.now() - new Date(run.updatedAt ?? run.startedAt).getTime() > 30 * 60_000)) ? <Button size="sm" variant="outline" disabled={Boolean(busy)} onClick={() => void startImport(run.source, { runId: run._id })}>Resume</Button> : null}<p className="max-w-64 text-xs text-destructive">{run.errorSummary ?? ""}</p></td></tr>)}</tbody></table></div> : <p className="text-sm text-muted-foreground">No import runs have been recorded.</p>}</section>
      {failureRun ? <section className="mb-8 rounded-xl border p-5">
        <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-semibold">Record issues</h2><Button variant="outline" onClick={() => setFailureRun("")}>Close</Button></div>
        {failures.length ? <ul className="grid gap-2">{failures.map((failure) => <li key={failure._id} className="rounded-lg border p-3 text-sm">
          <p className="font-medium">{failure.kind} · {failure.page}{failure.recordIndex != null ? ` · row ${failure.recordIndex + 1}` : ""}{failure.sourceListingId ? ` · ${failure.sourceListingId}` : ""}{failure.resolvedAt ? " · resolved" : ""}</p>
          <p className="text-muted-foreground">{failure.reason}</p>
        </li>)}</ul> : <p className="text-sm text-muted-foreground">No recorded issues for this run.</p>}
        {failureCursor ? <Button className="mt-3" variant="outline" onClick={() => void loadFailures(failureRun, failureCursor)}>Load more</Button> : null}
      </section> : null}
      <section className="rounded-xl border p-5"><h2 className="mb-4 text-lg font-semibold">Possible cross-provider duplicates</h2>{data.potentialDuplicates.length ? <ul className="grid gap-3">{data.potentialDuplicates.map((group, index) => <li key={`${group._id.address}-${index}`} className="rounded-lg border p-3"><p className="font-medium">{group._id.address}{group._id.postalCode ? ` · ${group._id.postalCode}` : ""} · {group._id.listingType}</p><p className="mt-1 text-xs text-muted-foreground">{group.listings.map((listing) => `${listing.title} (${listing.source})`).join(" · ")}</p></li>)}</ul> : <p className="text-sm text-muted-foreground">No cross-provider matches with the same normalized address are currently recorded. Candidates are shown for review and are not merged automatically.</p>}</section>
    </> : null}
  </PageShell>;
}
