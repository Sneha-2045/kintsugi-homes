import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { BusFront, GraduationCap, Hospital, Landmark, MapPin, Navigation, Printer, ShoppingBasket, Sparkles, Star, Trees, Utensils } from "lucide-react";
import { api, apiBlob } from "@/lib/api";

type Point = { latitude: number; longitude: number };
const categories = ["healthcare", "education", "transport", "shopping", "recreation", "food", "essentials"] as const;
type Category = typeof categories[number];
type PlacePhoto = { name: string; authorAttributions?: Array<{ displayName?: string; uri?: string }> };
type Place = { id: string; name?: string; address?: string; location?: Point; category?: string; rating?: number | null; userRatingCount?: number | null; photos?: PlacePhoto[]; hours?: string[] | null; mapsUrl?: string; straightLineMeters?: number | null; attributions?: Array<{ provider?: string; providerUri?: string }> };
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

function PlaceCategoryMark({ category }: { category?: string | undefined }) {
  const value = category?.toLowerCase() ?? "";
  const Icon = /hospital|clinic|pharmacy|doctor/.test(value) ? Hospital
    : /school|university|preschool/.test(value) ? GraduationCap
    : /bus|train|transit|airport/.test(value) ? BusFront
    : /supermarket|grocery|store|mall|shopping|convenience/.test(value) ? ShoppingBasket
    : /restaurant|cafe|food/.test(value) ? Utensils
    : /park|gym|movie/.test(value) ? Trees
    : Landmark;
  return <Icon aria-hidden="true" className="h-10 w-10 text-primary/55" />;
}

function PlaceCover({ photo, name, category }: { photo: PlacePhoto | undefined; name: string; category?: string | undefined }) {
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [src, setSrc] = useState("");
  const [loading, setLoading] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  useEffect(() => {
    const node = host.current;
    if (!node || !photo?.name) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { rootMargin: "240px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, [photo?.name]);
  useEffect(() => {
    setSrc("");
    setImageLoaded(false);
    if (!visible || !photo?.name) return;
    let cancelled = false;
    let objectUrl = "";
    setLoading(true);
    const query = new URLSearchParams({ name: photo.name });
    void apiBlob("/api/location-intelligence/photo?" + query.toString()).then(blob => {
      if (!cancelled) {
        objectUrl = URL.createObjectURL(blob);
        setSrc(objectUrl);
      }
    }).catch(() => {}).finally(() => { if (!cancelled) setLoading(false); });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [photo?.name, visible]);
  const authorAttributions = photo?.authorAttributions ?? [];
  return <div ref={host} className="relative aspect-[16/9] overflow-hidden bg-gradient-to-br from-primary/15 via-muted to-amber-100/70 dark:to-amber-950/40">
    {src ? <img src={src} alt={name} loading="lazy" className={`absolute inset-0 h-full w-full object-cover transition-opacity ${imageLoaded ? "opacity-100" : "opacity-0"}`} onLoad={() => setImageLoaded(true)} onError={() => { URL.revokeObjectURL(src); setSrc(""); setImageLoaded(false); }} /> : null}
    {(!src || !imageLoaded) && (
      <div className="flex h-full flex-col items-center justify-center gap-2 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/15 via-muted to-amber-100/50 dark:to-amber-950/30">
        {loading || (src && !imageLoaded) ? <><PlaceCategoryMark category={category} /><span className="text-[11px] text-muted-foreground">Loading photo…</span></> : <><PlaceCategoryMark category={category} /><span className="text-[11px] capitalize text-muted-foreground">{category?.replaceAll("_", " ") || "Nearby place"}</span></>}
      </div>
    )}
    {src && imageLoaded && authorAttributions.length > 0 && <div className="absolute inset-x-0 bottom-0 bg-black/65 px-2 py-1 text-right text-[10px] text-white">
      {authorAttributions.map((author, index) => <span key={index}>{index ? " · " : ""}{author.uri
        ? <a href={author.uri} target="_blank" rel="noreferrer" className="underline">{author.displayName || "Photo contributor"}</a>
        : author.displayName || "Photo contributor"}</span>)}
    </div>}
  </div>;
}

export function LocationExplorer({ center, propertyId, parcelSummary, full = false, initialTab = "Overview", autoSearch = false, embedded = false }: { center: Point; propertyId?: string; parcelSummary?: string; full?: boolean; initialTab?: string; autoSearch?: boolean; embedded?: boolean }) {
  const [tab, setTab] = useState(initialTab);
  const [selected, setSelected] = useState<Category[]>(() => embedded ? [...categories] : ["healthcare", "education", "shopping", "transport"]);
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
  const tabs = embedded ? ["Nearby Places", "Travel & Connectivity"] : ["Overview", "Nearby Places", "Travel & Connectivity", "Location Score", "AI Location Report"];
  const run = async (action: () => Promise<void>) => {
    setBusy(true); setError("");
    try { await action(); } catch (e) { setError(e instanceof Error ? e.message : "Request failed."); }
    finally { setBusy(false); }
  };
  const searchNearby = useCallback(async () => {
    const result = await post<{ places: Place[] }>("nearby", { center, radius, categories: selected });
    setPlaces(result.places); setLoaded(true); setDestination(""); setTravel(null);
  }, [center, radius, selected]);
  const autoRequested = useRef(false);
  useEffect(() => {
    if (!autoSearch || autoRequested.current) return;
    autoRequested.current = true;
    setBusy(true);
    void searchNearby().catch(e => setError(e instanceof Error ? e.message : "Nearby search failed.")).finally(() => setBusy(false));
  }, [autoSearch, searchNearby]);
  const input = () => ({ center, ...(propertyId ? { propertyId } : {}), evidence, parcelNotes: notes, independentSources: true });
  const sorted = [...places].sort((a,b) => sort === "rating" ? (b.rating ?? -1) - (a.rating ?? -1) : (a.straightLineMeters ?? Infinity) - (b.straightLineMeters ?? Infinity));
  return <section className="space-y-5 rounded-2xl border border-border bg-card p-5 md:p-7" aria-label="Location Intelligence">
    <header className="flex flex-wrap items-start justify-between gap-3">
      {!embedded && <div><p className="text-xs font-semibold uppercase tracking-widest text-primary-light">Rylestate intelligence</p>
        <h2 className="mt-1 text-2xl font-bold">{full ? "Location Intelligence" : "Explore This Location"}</h2>
        <p className="mt-1 text-sm text-muted-foreground">Explore amenities, travel options and independently sourced accessibility evidence.</p></div>}
      {!full && !embedded && <Link to="/land-intelligence" search={{ lat: center.latitude, lng: center.longitude, ...(propertyId ? { propertyId } : {}) }} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">View Full Location Intelligence</Link>}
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
        await searchNearby();
      })}>{busy ? "Searching…" : loaded ? "Refresh nearby places" : "Search nearby places"}</button>
      {loaded && <>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold text-muted-foreground">Google Maps</span>
          <select aria-label="Sort places" value={sort} onChange={e => setSort(e.target.value)} className="rounded border bg-background p-2 text-sm"><option value="distance">Nearest first</option><option value="rating">Highest rated</option></select>
          <button className="rounded border border-border px-3 py-2 text-sm" onClick={() => setMap(!map)}>{embedded ? (map ? "Show list" : "Show map") : (map ? "Hide map" : "Show Google map")}</button>
        </div>
        {map && <GooglePlaceMap center={center} places={places} />}
        {(!embedded || !map) && !sorted.length && <p className="text-sm text-muted-foreground">No places returned for these filters.</p>}
        {(!embedded || !map) && <div className="grid gap-4 md:grid-cols-2">{sorted.map((p, index) => <article key={p.id} className="overflow-hidden rounded-xl border border-border bg-card">
          <PlaceCover photo={index < 12 ? p.photos?.[0] : undefined} name={p.name ?? "Place"} category={p.category} />
          <div className="space-y-2 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0"><h3 className="font-semibold">{p.name ?? "Place"}</h3><p className="text-xs capitalize text-muted-foreground">{p.category?.replaceAll("_", " ") ?? "Nearby place"}</p></div>
              {p.rating != null && <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-muted px-2 py-1 text-xs font-medium"><Star className="h-3 w-3 fill-amber-400 text-amber-500" />{p.rating.toFixed(1)}{p.userRatingCount != null ? <span className="text-muted-foreground">({p.userRatingCount.toLocaleString()})</span> : null}</span>}
            </div>
            <p className="text-sm text-muted-foreground">{p.address ?? "Address unavailable"}</p>
            <p className="text-sm text-muted-foreground">{p.straightLineMeters != null ? (p.straightLineMeters / 1000).toFixed(1) + " km straight-line" : "Distance unavailable"}</p>
            {p.hours && <details className="text-sm"><summary className="cursor-pointer">Opening hours</summary><div className="mt-1 space-y-0.5">{p.hours.map(h => <p key={h}>{h}</p>)}</div></details>}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
              {p.mapsUrl && <a href={p.mapsUrl} target="_blank" rel="noreferrer" className="text-sm text-primary-light underline">Place details</a>}
              {p.location && <a href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(p.location.latitude + "," + p.location.longitude)}${p.id ? "&destination_place_id=" + encodeURIComponent(p.id) : ""}`} target="_blank" rel="noreferrer" className="text-sm text-primary-light underline">Directions</a>}
              {p.location && <button className="text-sm text-primary-light underline" onClick={() => { setDestination(p.id); setTravel(null); setTab("Travel & Connectivity"); }}>Compare travel</button>}
            </div>
            {p.attributions?.map((a,i) => <p className="text-xs text-muted-foreground" key={i}>{a.providerUri ? <a href={a.providerUri} target="_blank" rel="noreferrer">{a.provider}</a> : a.provider}</p>)}
          </div>
        </article>)}</div>}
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
