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

type Inventory = { total: number; bySource: Array<{ _id: string; count: number; active: number; latestSync?: string }>; sources: Array<{ source: string; enabled: boolean; note: string }>; latestRuns: Array<{ _id: string; source: string; status: string; startedAt: string; finishedAt?: string; recordsRead: number; recordsWritten: number; errorSummary?: string }> };
function InventoryDashboard() {
  const client = useQueryClient(); const [busy, setBusy] = useState(""); const [message, setMessage] = useState("");
  const { data, isPending, error } = useQuery({ queryKey: ["property-inventory-status"], queryFn: async () => { const response = await fetch("/api/admin/property-sync", { credentials: "include" }); const result = await response.json(); if (!response.ok) throw new Error(result.error); return result as Inventory; }, refetchInterval: 15_000 });
  async function sync(source: string) { setBusy(source); setMessage(""); try { const response = await fetch("/api/admin/property-sync", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ source }) }); const result = await response.json(); setMessage(result.results?.map((row: { source: string; status: string; recordsRead?: number; recordsWritten?: number; error?: string }) => row.status === "complete" ? `${row.source}: read ${row.recordsRead}, wrote ${row.recordsWritten}.` : `${row.source}: ${row.error}`).join(" ") || result.error || "Sync completed." ); await client.invalidateQueries({ queryKey: ["property-inventory-status"] }); } catch (failure) { setMessage(failure instanceof Error ? failure.message : "Sync failed."); } finally { setBusy(""); } }
  return <PageShell title="Property inventory" description="Provider feeds are imported into MongoDB; listing search, matching, and intelligence read from this shared inventory.">
    {error ? <p role="alert" className="mb-4 text-sm text-destructive">{(error as Error).message}</p> : null}
    {message ? <p role="status" className="mb-4 rounded-lg bg-muted p-3 text-sm">{message}</p> : null}
    {isPending ? <p>Loading inventory status…</p> : data ? <>
      <section className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><article className="rounded-xl border p-4"><p className="text-sm text-muted-foreground">Total properties</p><p className="text-2xl font-bold">{data.total.toLocaleString()}</p></article>{data.bySource.map((source) => <article key={source._id} className="rounded-xl border p-4"><p className="text-sm capitalize text-muted-foreground">{source._id}</p><p className="text-2xl font-bold">{source.count.toLocaleString()}</p><p className="text-xs text-muted-foreground">{source.active.toLocaleString()} active</p></article>)}</section>
      <section className="mb-8 rounded-xl border p-5"><h2 className="mb-4 text-lg font-semibold">Provider feeds</h2><div className="grid gap-4">{data.sources.map((source) => <div key={source.source} className="flex flex-wrap items-center justify-between gap-3 border-b pb-4 last:border-0"><div><p className="font-semibold capitalize">{source.source} · {source.enabled ? "Ready" : "Not configured"}</p><p className="text-sm text-muted-foreground">{source.note}</p></div><Button disabled={!source.enabled || Boolean(busy)} onClick={() => void sync(source.source)}>{busy === source.source ? "Syncing…" : "Sync now"}</Button></div>)}</div><Button className="mt-4" variant="outline" disabled={Boolean(busy) || !data.sources.some((source) => source.enabled)} onClick={() => void sync("all")}>{busy === "all" ? "Syncing…" : "Sync all enabled feeds"}</Button></section>
      <section className="rounded-xl border p-5"><h2 className="mb-4 text-lg font-semibold">Recent sync runs</h2>{data.latestRuns.length ? <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr><th className="p-2">Provider</th><th className="p-2">Status</th><th className="p-2">Started</th><th className="p-2">Read</th><th className="p-2">Written</th><th className="p-2">Details</th></tr></thead><tbody>{data.latestRuns.map((run) => <tr key={run._id} className="border-t"><td className="p-2 capitalize">{run.source}</td><td className="p-2">{run.status}</td><td className="p-2">{new Date(run.startedAt).toLocaleString()}</td><td className="p-2">{run.recordsRead}</td><td className="p-2">{run.recordsWritten}</td><td className="p-2">{run.errorSummary ?? "—"}</td></tr>)}</tbody></table></div> : <p className="text-sm text-muted-foreground">No sync runs have been recorded.</p>}</section>
    </> : null}
  </PageShell>;
}
