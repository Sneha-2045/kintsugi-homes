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

type Provider = { source: string; enabled: boolean; enabledByFlag: boolean; credentialsConfigured: boolean; note: string; locationCount?: number; datasetId?: string };
type SyncRun = { _id: string; source: string; status: string; syncType: string; startedAt: string; finishedAt?: string; cursor?: string; recordsRead: number; recordsWritten: number; recordsInserted: number; recordsUpdated: number; recordsSkipped: number; recordsRejected: number; errorSummary?: string };
type Inventory = { total: number; bySource: Array<{ _id: string; count: number; active: number; latestSync?: string }>; sources: Provider[]; latestRuns: SyncRun[]; potentialDuplicates: Array<{ _id: { address: string; postalCode?: string; listingType: string }; sources: string[]; listings: Array<{ id: string; title: string; source: string; city?: string; state?: string }> }> };
type ImportResult = { source: string; status: string; recordsRead?: number; recordsInserted?: number; recordsUpdated?: number; recordsSkipped?: number; recordsRejected?: number; error?: string };
function InventoryDashboard() {
  const client = useQueryClient();
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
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
  async function startImport(source: string, options: { initial?: boolean; runId?: string } = {}) {
    setBusy(options.runId ?? source);
    setMessage("");
    try {
      const response = await fetch("/api/admin/property-sync", {
        method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source, ...options }),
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
  return <PageShell title="Property inventory" description="Provider listings, search, matching, and intelligence share this MongoDB inventory.">
    {error ? <p role="alert" className="mb-4 text-sm text-destructive">{(error as Error).message}</p> : null}
    {message ? <p role="status" className="mb-4 rounded-lg bg-muted p-3 text-sm">{message}</p> : null}
    {isPending ? <p>Loading inventory status…</p> : data ? <>
      <section className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <article className="rounded-xl border p-4"><p className="text-sm text-muted-foreground">Total properties</p><p className="text-2xl font-bold">{data.total.toLocaleString()}</p></article>
        {data.bySource.map((source) => <article key={source._id} className="rounded-xl border p-4"><p className="text-sm capitalize text-muted-foreground">{source._id}</p><p className="text-2xl font-bold">{source.count.toLocaleString()}</p><p className="text-xs text-muted-foreground">{source.active.toLocaleString()} active · last sync {source.latestSync ? new Date(source.latestSync).toLocaleString() : "never"}</p></article>)}
      </section>
      <section className="mb-8 rounded-xl border p-5">
        <h2 className="mb-4 text-lg font-semibold">Provider imports</h2>
        <div className="grid gap-4">
          {data.sources.map((source) => <div key={source.source} className="flex flex-wrap items-center justify-between gap-3 border-b pb-4 last:border-0">
            <div className="min-w-64 flex-1"><p className="font-semibold capitalize">{source.source} · {source.enabled ? "Ready" : source.credentialsConfigured ? "Needs configuration" : "Credentials missing"}</p><p className="text-sm text-muted-foreground">{source.note}</p>{source.locationCount != null ? <p className="mt-1 text-xs text-muted-foreground">Configured locations: {source.locationCount}</p> : null}</div>
            <div className="flex flex-wrap gap-2"><Button disabled={!source.enabled || Boolean(busy)} onClick={() => void startImport(source.source, { initial: true })}>{busy === source.source ? "Importing…" : "Initial import"}</Button><Button variant="outline" disabled={!source.enabled || Boolean(busy)} onClick={() => void startImport(source.source)}>{busy === source.source ? "Syncing…" : "Sync now"}</Button></div>
          </div>)}
        </div>
        <Button className="mt-4" variant="outline" disabled={Boolean(busy) || !data.sources.some((source) => source.enabled)} onClick={() => void startImport("all", { initial: true })}>{busy === "all" ? "Importing…" : "Import all enabled providers"}</Button>
      </section>
      <section className="mb-8 rounded-xl border p-5"><h2 className="mb-4 text-lg font-semibold">Recent import and sync runs</h2>{data.latestRuns.length ? <div className="overflow-x-auto"><table className="w-full min-w-[1000px] text-left text-sm"><thead><tr>{["Provider", "Type", "Status", "Started", "Progress", "Fetched", "Inserted", "Updated", "Skipped", "Rejected", "Actions"].map((heading) => <th key={heading} className="p-2">{heading}</th>)}</tr></thead><tbody>{data.latestRuns.map((run) => <tr key={run._id} className="border-t"><td className="p-2 capitalize">{run.source}</td><td className="p-2 capitalize">{run.syncType ?? "incremental"}</td><td className="p-2">{run.status}</td><td className="p-2">{new Date(run.startedAt).toLocaleString()}</td><td className="p-2">{run.cursor ?? "Starting"}</td><td className="p-2">{run.recordsRead ?? 0}</td><td className="p-2">{run.recordsInserted ?? 0}</td><td className="p-2">{run.recordsUpdated ?? 0}</td><td className="p-2">{run.recordsSkipped ?? 0}</td><td className="p-2">{run.recordsRejected ?? 0}</td><td className="p-2">{run.status === "failed" ? <Button size="sm" variant="outline" disabled={Boolean(busy)} onClick={() => void startImport(run.source, { runId: run._id })}>Resume</Button> : null}<p className="max-w-64 text-xs text-destructive">{run.errorSummary ?? ""}</p></td></tr>)}</tbody></table></div> : <p className="text-sm text-muted-foreground">No import runs have been recorded.</p>}</section>
      <section className="rounded-xl border p-5"><h2 className="mb-4 text-lg font-semibold">Possible cross-provider duplicates</h2>{data.potentialDuplicates.length ? <ul className="grid gap-3">{data.potentialDuplicates.map((group, index) => <li key={`${group._id.address}-${index}`} className="rounded-lg border p-3"><p className="font-medium">{group._id.address}{group._id.postalCode ? ` · ${group._id.postalCode}` : ""} · {group._id.listingType}</p><p className="mt-1 text-xs text-muted-foreground">{group.listings.map((listing) => `${listing.title} (${listing.source})`).join(" · ")}</p></li>)}</ul> : <p className="text-sm text-muted-foreground">No cross-provider matches with the same normalized address are currently recorded. Candidates are shown for review and are not merged automatically.</p>}</section>
    </> : null}
  </PageShell>;
}
