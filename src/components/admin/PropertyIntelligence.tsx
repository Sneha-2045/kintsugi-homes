import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Check, ChevronDown, RefreshCw, Search, Sparkles } from "lucide-react";
import { api } from "@/lib/api";

type Item = { propertyId: string; property: any; report: any };
type Stats = { totalProperties: number; analyzed: number; pending: number; duplicates: number; needingImprovement: number; averageQuality: number };

export function PropertyIntelligence() {
  const [items, setItems] = useState<Item[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [search, setSearch] = useState("");
  const [active, setActive] = useState<Item | null>(null);
  const [detail, setDetail] = useState<any>(null);
  const [corrections, setCorrections] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const refresh = async () => {
    const [list, summary] = await Promise.all([
      api<{ reports: Item[] }>(`/api/admin/property-intelligence/reports?q=${encodeURIComponent(search)}`),
      api<Stats>("/api/admin/property-intelligence/stats"),
    ]);
    setItems(list.reports); setStats(summary);
  };
  useEffect(() => { void refresh().catch((reason) => setError((reason as Error).message)); }, [search]);
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("intelligence");
    if (requested) {
      const found = items.find((item) => item.propertyId === requested);
      setActive(found ?? { propertyId: requested, property: { title: "Property report" }, report: null });
    }
  }, [items]);
  useEffect(() => {
    if (!active) { setDetail(null); return; }
    let alive = true;
    const load = async () => {
      const next = await api<any>(`/api/admin/property-intelligence/reports/${active.propertyId}`);
      if (alive) setDetail(next);
    };
    void load().catch((reason) => setError((reason as Error).message));
    const timer = window.setInterval(() => { void load().catch(() => undefined); void refresh().catch(() => undefined); }, 5000);
    return () => { alive = false; window.clearInterval(timer); };
  }, [active?.propertyId]);

  const report = detail?.report;
  const editRecommendations = useMemo(() => report?.recommendations?.join("\n") ?? "", [report]);
  const rerun = async (propertyId: string) => {
    setBusy(true); setError("");
    try { await api(`/api/admin/property-intelligence/reanalyze/${propertyId}`, { method: "POST" }); await refresh(); }
    catch (reason) { setError((reason as Error).message); }
    finally { setBusy(false); }
  };
  const review = async () => {
    if (!report) return;
    const edited = window.prompt("Review recommendations (one per line)", editRecommendations);
    if (edited === null) return;
    setBusy(true);
    try {
      await api(`/api/admin/property-intelligence/reports/${report._id}/review`, { method: "PATCH", body: JSON.stringify({ recommendations: edited.split("\n").map((line) => line.trim()).filter(Boolean) }) });
      const updated = await api<any>(`/api/admin/property-intelligence/reports/${active?.propertyId}`); setDetail(updated);
    } catch (reason) { setError((reason as Error).message); }
    finally { setBusy(false); }
  };
  const saveCorrections = async () => {
    if (!report || !active) return;
    const fields: Record<string, string> = { price: "price", "building area": "buildingArea", location: "location", city: "city", address: "address", description: "description", amenities: "features", photographs: "imageUrls" };
    const values: Record<string, unknown> = {};
    for (const missing of report.missing ?? []) {
      const key = fields[missing]; const value = corrections[missing]?.trim();
      if (!key || !value) continue;
      if (key === "price" || key === "buildingArea") values[key] = Number(value);
      else if (key === "features" || key === "imageUrls") values[key] = value.split("\n").map((line) => line.trim()).filter(Boolean);
      else values[key] = value;
    }
    if (!Object.keys(values).length) return;
    setBusy(true); setError("");
    try {
      await api(`/api/admin/property-intelligence/reports/${report._id}/review`, { method: "PATCH", body: JSON.stringify({ propertyCorrections: values }) });
      const next = await api<any>(`/api/admin/property-intelligence/reports/${active.propertyId}`); setDetail(next); await refresh();
    } catch (reason) { setError((reason as Error).message); }
    finally { setBusy(false); }
  };

  return <section className="mt-10 space-y-6" aria-label="Property Intelligence">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-xs font-bold uppercase tracking-[.22em] text-primary">Rylestate Intelligence</p><h2 className="mt-2 text-2xl font-semibold text-foreground">Property Intelligence</h2><p className="mt-1 text-sm text-muted-foreground">Quality, price signals, and duplicate checks from your MongoDB inventory.</p></div>
      <label className="flex h-10 min-w-56 items-center gap-2 rounded-xl border border-border bg-card px-3"><Search className="h-4 w-4 text-muted-foreground"/><input aria-label="Search listings" className="w-full bg-transparent text-sm outline-none" placeholder="Search properties" value={search} onChange={(e) => setSearch(e.target.value)}/></label>
    </div>
    {error && <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{[
      ["Analysed", stats?.analyzed ?? "—"], ["Avg. quality", stats ? `${stats.averageQuality}/100` : "—"], ["Needs attention", stats?.needingImprovement ?? "—"], ["Possible duplicates", stats?.duplicates ?? "—"], ["Pending", stats?.pending ?? "—"],
    ].map(([label, value]) => <div key={label} className="rounded-2xl border border-border bg-card p-4"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-2 text-2xl font-semibold text-foreground">{value}</p></div>)}</div>
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="grid grid-cols-[minmax(220px,2fr)_1fr_1fr_1fr_auto] gap-3 border-b border-border px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground"><span>Property</span><span>Quality</span><span>Est. monthly rent</span><span>Duplicate</span><span>Status</span></div>
      {items.map((item) => <button key={item.propertyId} onClick={() => setActive(item)} className="grid w-full grid-cols-[minmax(220px,2fr)_1fr_1fr_1fr_auto] items-center gap-3 border-b border-border px-4 py-3 text-left last:border-0 hover:bg-muted/40">
        <span className="flex min-w-0 items-center gap-3"><img className="h-11 w-14 shrink-0 rounded-lg object-cover" src={item.property.images?.[0]?.url ?? "/placeholder.svg"} alt=""/><span className="min-w-0"><span className="block truncate text-sm font-medium text-foreground">{item.property.title}</span><span className="block truncate text-xs text-muted-foreground">{[item.property.city, item.property.state ?? item.property.prefecture].filter(Boolean).join(", ") || "Location unavailable"} · {item.property.propertyType ?? "Type unknown"}</span></span></span>
        <span className="text-sm font-semibold text-foreground">{item.report?.quality?.overall ?? "—"}<span className="text-muted-foreground">/100</span></span>
        <span className="text-sm text-foreground">{item.report?.pricing?.available ? `${item.property.currency ?? "USD"} ${Number(item.report.pricing.estimate).toLocaleString()}` : "Unavailable"}</span>
        <span className={item.report?.duplicates?.suspected ? "text-sm font-medium text-amber-600" : "text-sm text-muted-foreground"}>{item.report?.duplicates?.suspected ? "Review" : "None found"}</span>
        <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-foreground">{item.report?.status ?? "Waiting"}</span>
      </button>)}
      {items.length === 0 && <p className="p-8 text-center text-sm text-muted-foreground">No property records match this search.</p>}
    </div>

    {active && <div className="fixed inset-0 z-[100] overflow-y-auto bg-black/45 p-4" onClick={() => setActive(null)}><section role="dialog" aria-modal="true" aria-label="Property intelligence report" className="mx-auto my-8 max-w-4xl rounded-3xl border border-border bg-background p-6 shadow-2xl sm:p-8" onClick={(event) => event.stopPropagation()}>
      <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-primary">Intelligence Report</p><h3 className="mt-2 text-2xl font-semibold text-foreground">{detail?.property?.title ?? active.property.title}</h3><p className="mt-1 text-sm text-muted-foreground">{[detail?.property?.address, detail?.property?.city, detail?.property?.state ?? detail?.property?.prefecture].filter(Boolean).join(", ")}</p></div><button disabled={busy} onClick={() => void rerun(active.propertyId)} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50"><RefreshCw className="h-4 w-4"/>Re-analyse</button></div>
      {!report && <p className="mt-8 rounded-xl bg-muted p-4 text-sm text-muted-foreground">No report yet. The background worker checks new and changed listings automatically.</p>}
      {report && <div className="mt-7 grid gap-4 md:grid-cols-2">
        <Card title="Listing quality"><div className="flex items-center gap-4"><div className="grid h-20 w-20 place-items-center rounded-full border-[6px] border-primary/50 text-2xl font-semibold text-foreground">{report.quality?.overall ?? 0}</div><div className="flex-1 space-y-2">{Object.entries(report.quality?.categories ?? {}).map(([key, value]) => <div key={key} className="flex justify-between text-xs capitalize text-muted-foreground"><span>{key}</span><span className="font-semibold text-foreground">{String(value)}/100</span></div>)}</div></div></Card>
        <Card title="Rental price estimate"><p className="text-2xl font-semibold text-foreground">{report.pricing?.available ? `${detail?.property?.currency ?? "USD"} ${Number(report.pricing.estimate).toLocaleString()}` : "Unavailable"}</p><p className="mt-1 text-sm text-muted-foreground">{report.pricing?.available ? `${Number(report.pricing.low).toLocaleString()} – ${Number(report.pricing.high).toLocaleString()} · ${report.pricing.confidence} confidence · ${report.pricing.sampleSize} recorded comparables` : report.pricing?.reason ?? "No comparable records found."}</p><div className="mt-3 flex h-2 overflow-hidden rounded-full bg-muted"><span className="w-1/4 bg-primary/40"/><span className="w-1/2 bg-primary"/><span className="w-1/4 bg-primary/40"/></div></Card>
        <Card title="Extracted information"><div className="grid grid-cols-2 gap-2">{Object.entries(report.extracted ?? {}).map(([key, value]) => <div key={key} className="rounded-lg bg-muted/50 p-2"><p className="text-[11px] capitalize text-muted-foreground">{key.replace(/[A-Z]/g, (c) => ` ${c.toLowerCase()}`)}</p><p className="mt-1 text-sm text-foreground">{value == null || value === "" ? "Unknown" : Array.isArray(value) ? value.join(", ") : String(value)}</p></div>)}</div></Card>
        <Card title="Duplicate review"><p className="flex items-center gap-2 text-sm text-foreground">{report.duplicates?.suspected ? <><AlertTriangle className="h-4 w-4 text-amber-600"/>{report.duplicates.matches.length} possible match(es)</> : <><Check className="h-4 w-4 text-emerald-600"/>No likely duplicates found</>}</p>{report.duplicates?.matches?.map((match: any) => <p key={match.id} className="mt-2 flex justify-between rounded-lg bg-muted/50 p-2 text-xs text-foreground"><span>{match.title}</span><b>{match.similarity}%</b></p>)}</Card>
        <Card title="Missing information"><div className="space-y-3">{report.missing?.length ? report.missing.map((value: string) => <label key={value} className="block text-xs font-medium capitalize text-muted-foreground">{value}{value === "amenities" || value === "photographs" ? <textarea className="mt-1 min-h-16 w-full rounded-lg border border-border bg-background p-2 text-sm text-foreground" placeholder={value === "photographs" ? "One image URL per line" : "One amenity per line"} value={corrections[value] ?? ""} onChange={(event) => setCorrections((current) => ({ ...current, [value]: event.target.value }))}/> : <input type={value === "price" || value === "building area" ? "number" : "text"} min={value === "price" || value === "building area" ? 1 : undefined} className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground" placeholder={`Add ${value}`} value={corrections[value] ?? ""} onChange={(event) => setCorrections((current) => ({ ...current, [value]: event.target.value }))}/>}</label>) : <span className="text-sm text-muted-foreground">No key fields missing.</span>}{report.missing?.length > 0 && <button disabled={busy} onClick={() => void saveCorrections()} className="rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground disabled:opacity-50">Save listing corrections</button>}</div></Card>
        <Card title="Warnings"><div className="space-y-2">{report.inconsistencies?.length ? report.inconsistencies.map((value: string) => <p key={value} className="flex gap-2 text-sm text-foreground"><AlertTriangle className="h-4 w-4 shrink-0 text-amber-600"/>{value}</p>) : <p className="text-sm text-muted-foreground">No inconsistencies detected.</p>}</div></Card>
        <Card title="Recommendations"><div className="space-y-2">{report.recommendations?.map((value: string, i: number) => <p key={`${i}-${value}`} className="flex gap-2 text-sm text-foreground"><Sparkles className="h-4 w-4 shrink-0 text-primary"/>{value}</p>)}</div><button onClick={() => void review()} className="mt-3 text-xs font-semibold text-primary">Review recommendations</button></Card>
        <Card title="Report history"><div className="space-y-2">{detail?.history?.map((entry: any) => <p key={entry._id} className="flex justify-between gap-2 text-xs text-muted-foreground"><span>{new Date(entry.createdAt).toLocaleString()}</span><span>{entry.status} · {entry.quality?.overall ?? "—"}/100 · {entry.modelVersion}</span></p>)}</div></Card>
      </div>}
      <div className="mt-6 flex justify-end"><button onClick={() => setActive(null)} className="rounded-xl border border-border px-4 py-2 text-sm font-medium text-foreground">Close</button></div>
    </section></div>}
  </section>;
}

function Card({ title, children }: { title: string; children: React.ReactNode }) { return <section className="rounded-2xl border border-border bg-card p-4"><h4 className="mb-3 flex items-center justify-between text-sm font-semibold text-foreground">{title}<ChevronDown className="h-4 w-4 text-muted-foreground"/></h4>{children}</section>; }
