import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { MapPin, Navigation, Printer, Sparkles } from "lucide-react";
import { api } from "@/lib/api";

type Point = { latitude: number; longitude: number };
const categories = ["healthcare", "education", "transport", "shopping", "recreation", "food", "essentials"] as const;
type Category = typeof categories[number];
type Place = { id: string; name?: string; address?: string; location?: Point; category?: string; rating?: number | null; hours?: string[] | null; mapsUrl?: string; straightLineMeters?: number | null; attributions?: Array<{ provider?: string; providerUri?: string }> };
type Score = { overall: number | null; coveragePercent: number; methodology: string; categories: Array<{ category: string; weight: number; score: number | null; explanation: string }> };
type Evidence = { category: string; distanceKm: number; source: string };
type Report = { _id: string; score: Score; summary: string; generatedBy: string };
type MapObject = { setCenter: (p: { lat: number; lng: number }) => void };
type GoogleMaps = { maps: { Map: new (el: HTMLElement, opts: object) => MapObject; Marker: new (opts: object) => unknown } };
declare global { interface Window { google?: GoogleMaps; __rylMapsLoad?: Promise<void> } }
const browserKey = import.meta.env["VITE_GOOGLE_MAPS_BROWSER_KEY"] as string | undefined;
const label = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const post = <T,>(path: string, body: unknown) => api<T>("/api/location-intelligence/" + path, { method: "POST", body: JSON.stringify(body) });

function GooglePlaceMap({ center, places }: { center: Point; places: Place[] }) {
  const element = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let cancelled = false;
    async function render() {
      if (!browserKey || !element.current) return;
      await post("map-session", {});
      if (!window.__rylMapsLoad) window.__rylMapsLoad = new Promise<void>((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://maps.googleapis.com/maps/api/js?key=" + encodeURIComponent(browserKey);
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () => { delete window.__rylMapsLoad; reject(new Error("Google Maps could not be loaded.")); };
        document.head.appendChild(script);
      });
      await window.__rylMapsLoad;
      if (cancelled || !element.current || !window.google) return;
      const map = new window.google.maps.Map(element.current, { center: { lat: center.latitude, lng: center.longitude }, zoom: 13 });
      new window.google.maps.Marker({ map, position: { lat: center.latitude, lng: center.longitude }, title: "Selected location" });
      for (const p of places) if (p.location) new window.google.maps.Marker({ map, position: { lat: p.location.latitude, lng: p.location.longitude }, title: p.name });
    }
    void render().catch(e => { if (!cancelled) setError(e instanceof Error ? e.message : "Map unavailable."); });
    return () => { cancelled = true; };
  }, [center.latitude, center.longitude, places]);
  if (!browserKey) return <p className="text-sm text-muted-foreground">Google Maps JavaScript is not configured. Places remain available in the list.</p>;
  return <>{error && <p role="alert">{error}</p>}<div ref={element} className="h-80 rounded-xl bg-muted" /></>;
}

export function LocationExplorer({ center, propertyId, parcelSummary, full = false }: { center: Point; propertyId?: string; parcelSummary?: string; full?: boolean }) {
  const [tab, setTab] = useState("Overview");
  const [selected, setSelected] = useState<Category[]>(["healthcare", "education", "shopping", "transport"]);
  const [radius, setRadius] = useState(3000);
  const [places, setPlaces] = useState<Place[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [map, setMap] = useState(false);
  const [sort, setSort] = useState("distance");
  const [destination, setDestination] = useState("");
  const [mode, setMode] = useState("DRIVE");
  const [travel, setTravel] = useState<{ distanceMeters?: number; duration?: string; description?: string } | null>(null);
  const [evidence, setEvidence] = useState<Evidence[]>([]);
  const [evidenceCategory, setEvidenceCategory] = useState("healthcare");
  const [distance, setDistance] = useState("");
  const [source, setSource] = useState("");
  const [notes, setNotes] = useState("");
  const [addressQuery, setAddressQuery] = useState("");
  const [geocoded, setGeocoded] = useState<Array<{ address: string; location: Point | null }>>([]);
  const [reportId, setReportId] = useState("");
  const [score, setScore] = useState<Score | null>(null);
  const [report, setReport] = useState<Report | null>(null);
  const [independent, setIndependent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const tabs = ["Overview", "Nearby Places", "Travel & Connectivity", "Location Score", "AI Location Report"];
  const run = async (action: () => Promise<void>) => {
    setBusy(true); setError("");
    try { await action(); } catch (e) { setError(e instanceof Error ? e.message : "Request failed."); }
    finally { setBusy(false); }
  };
  const input = () => ({ center, ...(propertyId ? { propertyId } : {}), evidence, parcelNotes: notes, independentSources: true });
  const sorted = [...places].sort((a,b) => sort === "rating" ? (b.rating ?? -1) - (a.rating ?? -1) : (a.straightLineMeters ?? Infinity) - (b.straightLineMeters ?? Infinity));
  return <section className="space-y-5 rounded-2xl border border-border bg-card p-5 md:p-7" aria-label="Location Intelligence">
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div><p className="text-xs font-semibold uppercase tracking-widest text-primary-light">Rylestate intelligence</p>
        <h2 className="mt-1 text-2xl font-bold">{full ? "Location Intelligence" : "Explore This Location"}</h2>
        <p className="mt-1 text-sm text-muted-foreground">Explore amenities, travel options and independently sourced accessibility evidence.</p></div>
      {!full && <Link to="/land-intelligence" search={{ lat: center.latitude, lng: center.longitude, ...(propertyId ? { propertyId } : {}) }} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">View Full Location Intelligence</Link>}
    </header>
    <div className="flex gap-2 overflow-x-auto border-b border-border pb-3" role="tablist" aria-label="Location sections">
      {tabs.map(t => <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => { setTab(t); setMap(false); setError(""); }} className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${tab === t ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}>{t}</button>)}
    </div>
    {error && <p role="alert" className="rounded-lg border border-destructive p-3 text-sm text-destructive">{error}</p>}
    {tab === "Overview" && <div className="space-y-3">
      <p className="flex items-center gap-2 text-sm"><MapPin className="h-4 w-4 text-primary-light" /> {center.latitude.toFixed(5)}, {center.longitude.toFixed(5)}</p>
      <p className="text-sm text-muted-foreground">Nearby searches and route calculations use paid Google Maps services. They run only when you request them.</p>
      <button className="rounded-lg bg-primary px-4 py-2 text-primary-foreground" onClick={() => setTab("Nearby Places")}>Explore nearby places</button>
      {full && <div className="space-y-2 rounded-xl border border-border p-4">
        <label className="block text-sm font-medium">Find an address with Google Geocoding</label>
        <div className="flex flex-wrap gap-2"><input value={addressQuery} onChange={e => setAddressQuery(e.target.value)} placeholder="Street address" className="min-w-48 flex-1 rounded border bg-background p-2" />
          <button disabled={busy || addressQuery.trim().length < 3} className="rounded border border-border px-3 py-2" onClick={() => void run(async () => {
            const result = await post<{ results: Array<{ address: string; location: Point | null }> }>("geocode", { address: addressQuery });
            setGeocoded(result.results);
            if (!result.results.length) setError("No address matches returned.");
          })}>Find address</button></div>
        {geocoded.map((r,i) => r.location && <Link key={i} to="/land-intelligence" search={{ lat: r.location.latitude, lng: r.location.longitude }} className="block text-sm text-primary-light underline">{r.address}</Link>)}
        {geocoded.length > 0 && <p className="text-xs text-muted-foreground">Google Maps</p>}
      </div>}
    </div>}
    {tab === "Nearby Places" && <div className="space-y-4">
      <div className="flex flex-wrap gap-2">{categories.map(c => <label key={c} className="rounded-lg border border-border px-3 py-2 text-sm"><input className="mr-2" type="checkbox" checked={selected.includes(c)} onChange={e => setSelected(old => e.target.checked ? [...old,c] : old.filter(x => x !== c))} />{label(c)}</label>)}</div>
      <label className="text-sm">Radius <select className="ml-2 rounded border bg-background p-2" value={radius} onChange={e => setRadius(Number(e.target.value))}>
        {[1000,3000,5000,10000].map(n => <option key={n} value={n}>{n/1000} km</option>)}</select></label>
      <button disabled={busy || !selected.length} className="rounded-lg bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50" onClick={() => void run(async () => {
        const result = await post<{ places: Place[] }>("nearby", { center, radius, categories: selected });
        setPlaces(result.places); setLoaded(true); setDestination(""); setTravel(null);
      })}>{busy ? "Searching…" : "Search nearby places"}</button>
      {loaded && <>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold text-muted-foreground">Google Maps</span>
          <select aria-label="Sort places" value={sort} onChange={e => setSort(e.target.value)} className="rounded border bg-background p-2 text-sm"><option value="distance">Nearest first</option><option value="rating">Highest rated</option></select>
          <button className="rounded border border-border px-3 py-2 text-sm" onClick={() => setMap(!map)}>{map ? "Hide map" : "Show Google map"}</button>
        </div>
        {map && <GooglePlaceMap center={center} places={places} />}
        {!sorted.length && <p className="text-sm text-muted-foreground">No places returned for these filters.</p>}
        <div className="grid gap-3 md:grid-cols-2">{sorted.map(p => <article key={p.id} className="rounded-xl border border-border p-4">
          <h3 className="font-semibold">{p.name ?? "Place"}</h3><p className="text-sm text-muted-foreground">{p.category?.replaceAll("_"," ")} · {p.straightLineMeters != null ? (p.straightLineMeters/1000).toFixed(1) + " km straight-line" : "Distance unavailable"} · {p.rating != null ? p.rating + "/5" : "No rating"}</p>
          <p className="text-sm">{p.address}</p>{p.hours && <details className="mt-2 text-sm"><summary>Opening hours</summary>{p.hours.map(h => <p key={h}>{h}</p>)}</details>}
          {p.mapsUrl && <a href={p.mapsUrl} target="_blank" rel="noreferrer" className="mr-3 text-sm text-primary-light underline">Place details</a>}
          {p.location && <button className="mt-2 text-sm text-primary-light" onClick={() => { setDestination(p.id); setTravel(null); setTab("Travel & Connectivity"); }}>Compare travel</button>}
          {p.attributions?.map((a,i) => <p className="text-xs text-muted-foreground" key={i}>{a.providerUri ? <a href={a.providerUri} target="_blank" rel="noreferrer">{a.provider}</a> : a.provider}</p>)}
        </article>)}</div>
      </>}
    </div>}
    {tab === "Travel & Connectivity" && <div className="space-y-3">
      <p className="text-sm text-muted-foreground">Choose a place from your nearby search to calculate a real route.</p>
      <button className="text-sm text-primary-light" onClick={() => setTab("Nearby Places")}>Open nearby search</button>
      <select aria-label="Destination" value={destination} onChange={e => { setDestination(e.target.value); setTravel(null); }} className="rounded border bg-background p-2">
        <option value="">Select destination</option>{places.filter(p => p.location).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
      <select aria-label="Travel mode" value={mode} onChange={e => { setMode(e.target.value); setTravel(null); }} className="rounded border bg-background p-2">
        {[["DRIVE","Driving"],["WALK","Walking"],["BICYCLE","Cycling"],["TRANSIT","Transit"]].map(([v,t]) => <option key={v} value={v}>{t}</option>)}</select>
      <button disabled={busy || !destination} className="rounded-lg bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50" onClick={() => void run(async () => {
        const p = places.find(x => x.id === destination);
        if (!p?.location) return;
        const result = await post<{ routes: Array<{ route: typeof travel }> }>("routes", { origin: center, destinations: [p.location], mode });
        setTravel(result.routes[0]?.route ?? null);
        if (!result.routes[0]?.route) setError("No route is available for this mode.");
      })}><Navigation className="mr-2 inline h-4 w-4" />Calculate route</button>
      {travel && <p className="rounded-lg bg-muted p-3">Google Maps · {travel.distanceMeters != null ? (travel.distanceMeters / 1000).toFixed(1) + " km" : "Distance unavailable"} · {travel.duration ? Math.round(parseFloat(travel.duration)/60) + " min" : "Duration unavailable"} · {mode}</p>}
    </div>}
    {(tab === "Location Score" || tab === "AI Location Report") && <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Enter independently verified observations and source links. Google Maps results are excluded from scoring and saved reports. Scores are not safety ratings or investment forecasts.</p>
      <div className="flex flex-wrap gap-2">
        <select aria-label="Evidence category" value={evidenceCategory} onChange={e => setEvidenceCategory(e.target.value)} className="rounded border bg-background p-2">{[...categories.filter(c => c !== "essentials"),"employment"].map(c => <option key={c} value={c}>{label(c)}</option>)}</select>
        <input aria-label="Distance in kilometres" type="number" min="0" max="1000" step="any" value={distance} onChange={e => setDistance(e.target.value)} placeholder="Distance (km)" className="w-32 rounded border bg-background p-2" />
        <input aria-label="Independent source URL" type="url" value={source} onChange={e => setSource(e.target.value)} placeholder="Independent source URL" className="min-w-52 flex-1 rounded border bg-background p-2" />
        <button className="rounded border border-border px-3 py-2" onClick={() => {
          try {
            const u = new URL(source);
            if (!["http:","https:"].includes(u.protocol) || !distance || !Number.isFinite(Number(distance)) || Number(distance)<0 || Number(distance)>1000) throw new Error();
            setEvidence(old => [...old,{ category: evidenceCategory, distanceKm: Number(distance), source }]); setDistance(""); setSource(""); setScore(null); setReport(null); setIndependent(false); setError("");
          } catch { setError("Enter a valid distance and source URL."); }
        }}>Add observation</button>
      </div>
      {evidence.map((e,i) => <p key={i} className="text-sm">{label(e.category)} · {e.distanceKm} km · <a href={e.source} className="text-primary-light">{e.source}</a> <button className="ml-2 underline" onClick={() => { setEvidence(old => old.filter((_,j) => i!==j)); setScore(null); setReport(null); setIndependent(false); }}>Remove</button></p>)}
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={independent} onChange={e => setIndependent(e.target.checked)} />These observations and notes come from independent sources.</label>
      {tab === "Location Score" && <button disabled={busy || !independent || !evidence.length} className="rounded-lg bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50" onClick={() => void run(async () => setScore((await post<{ score: Score }>("analyze", input())).score))}>Calculate score</button>}
      {tab === "AI Location Report" && <>
        <div className="flex flex-wrap gap-2">
          <input aria-label="Saved report ID" value={reportId} onChange={e => setReportId(e.target.value)} placeholder="Saved report ID" className="rounded border bg-background p-2" />
          <button disabled={busy || !/^[a-f\d]{24}$/i.test(reportId)} className="rounded border border-border px-3 py-2 text-sm" onClick={() => void run(async () => setReport(await api<Report>("/api/location-intelligence/reports/" + reportId)))}>Open report</button>
        </div>
        {parcelSummary && <button className="rounded border border-border px-3 py-2 text-sm" onClick={() => setNotes(old => old ? old + "\n" + parcelSummary : parcelSummary)}>Add current parcel summary</button>}
        <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Independent parcel notes, if available" className="min-h-24 w-full rounded border bg-background p-3" />
        <button disabled={busy || !independent || (!evidence.length && !notes.trim())} className="rounded-lg bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50" onClick={() => void run(async () => setReport(await post<Report>("reports/generate", input())))}><Sparkles className="mr-2 inline h-4 w-4" />{busy ? "Generating…" : "Generate Location Report"}</button>
      </>}
      {(tab === "Location Score" ? score : report?.score) && <ScoreView score={(tab === "Location Score" ? score : report?.score)!} />}
      {tab === "AI Location Report" && report && <article className="rounded-xl border border-border p-4">
        <p className="text-xs text-muted-foreground">{report.generatedBy} · Report {report._id}</p><p className="my-3 whitespace-pre-wrap text-sm">{report.summary}</p>
        <button className="rounded border border-border px-3 py-2 text-sm" onClick={() => window.print()}><Printer className="mr-2 inline h-4 w-4" />Print / save PDF</button>
      </article>}
    </div>}
  </section>;
}
function ScoreView({ score }: { score: Score }) {
  return <div className="rounded-xl bg-muted p-4"><h3 className="text-lg font-semibold">Accessibility score: {score.overall ?? "Unavailable"} / 100</h3>
    <p className="text-sm text-muted-foreground">{score.coveragePercent}% coverage · {score.methodology}</p>
    <div className="mt-3 grid gap-2 sm:grid-cols-2">{score.categories.map(c => <div key={c.category} className="rounded border border-border p-2 text-sm"><strong>{label(c.category)} · {c.score ?? "Unavailable"}</strong><p className="text-muted-foreground">{c.explanation}</p></div>)}</div>
  </div>;
}
