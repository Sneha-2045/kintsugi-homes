import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

type Bucket = { _id: string | null; count: number; title?: string };
type Analytics = {
  counts: Bucket[]; cities: Bucket[]; budgets: Bucket[]; types: Bucket[]; top: Bucket[];
  performance: { averageMs?: number; zeroResults?: number; fallbacks?: number };
  conversions: { searched?: number; clickedAfterSearch?: number };
  embedding: { state: string; failures: number; generationFailures: number };
};
export function ConciergeAnalytics() {
  const { data, isPending, error } = useQuery({
    queryKey: ["admin-concierge-analytics"],
    queryFn: () => api<Analytics>("/api/ai-concierge/admin/analytics"),
    refetchInterval: 60_000,
  });
  const count = (kind: string) => data?.counts.find(c => c._id === kind)?.count ?? 0;
  const metrics = [
    ["Conversations", count("session")], ["Property searches", count("search")],
    ["Property clicks", count("click")], ["Saved properties", count("save")],
    ["Enquiries", count("enquiry")], ["Zero-result searches", data?.performance.zeroResults ?? 0],
    ["Enquiries per conversation", count("session") ? Math.round(count("enquiry") / count("session") * 100) + "%" : "—"],
    ["Average search time", Math.round(data?.performance.averageMs ?? 0) + " ms"],
    ["Fallback searches", data?.performance.fallbacks ?? 0],
    ["Model state", data?.embedding.state ?? "unknown"], ["Model load failures", data?.embedding.failures ?? 0],
    ["Embedding failures", data?.embedding.generationFailures ?? 0],
    ["Search sessions with clicks", (data?.conversions.clickedAfterSearch ?? 0) + " / " + (data?.conversions.searched ?? 0)],
  ];
  const groups: Array<[string, Bucket[]]> = [
    ["Popular locations", data?.cities ?? []], ["Budget ranges", data?.budgets ?? []],
    ["Property types", data?.types ?? []], ["Top recommended properties", data?.top ?? []],
  ];
  return <section className="mb-8 rounded-2xl border border-border bg-card p-5">
    <h2 className="text-xl font-semibold">AI Concierge analytics</h2>
    <p className="mt-1 text-sm text-muted-foreground">Aggregated activity over the last 90 days.</p>
    {isPending ? <p className="mt-3">Loading analytics…</p> : error ? <p role="alert" className="mt-3 text-destructive">{error.message}</p> : <>
      <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{metrics.map(([label, value]) =>
        <div key={label} className="rounded-lg bg-elevated p-3"><dt className="text-sm text-muted-foreground">{label}</dt><dd className="font-semibold">{value}</dd></div>
      )}</dl>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">{groups.map(([label, rows]) =>
        <div key={label}><h3 className="font-semibold">{label}</h3>
          {rows.length ? <ul className="text-sm">{rows.map(row => <li key={row._id ?? "unspecified"} className="flex justify-between gap-2"><span>{row.title ?? row._id ?? "Unspecified"}</span><span>{row.count}</span></li>)}</ul> : <p className="text-sm text-muted-foreground">No activity yet.</p>}
        </div>)}</div>
    </>}
  </section>;
}
