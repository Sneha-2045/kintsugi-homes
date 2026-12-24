import { useEffect, useRef, useState, type FormEvent } from "react";
import { Bookmark, GitCompareArrows, Sparkles, Send, Trash2, X } from "lucide-react";
import { api } from "@/lib/api";
import { useAIConcierge, type ConciergeCard } from "@/hooks/useAIConcierge";
import { locationSlug, stateSlug } from "@/lib/real-estate-locations";
import { stateCodes, stateNames } from "@/lib/us-states";
import { ExploreNearbyAction } from "@/components/location-intelligence/ExploreNearbyAction";

const prompts = ["Find 2-bedroom apartments in Miami under USD 2500", "Show furnished properties", "Find pet-friendly rentals", "Compare properties", "Calculate my rental affordability", "Explore neighbourhoods"];
function price(p: ConciergeCard) {
  if (p.price === null) return "Rent unavailable";
  if (!p.currency) return String(p.price) + " (currency unlisted)";
  try { return new Intl.NumberFormat(undefined, { style: "currency", currency: p.currency, maximumFractionDigits: 0 }).format(p.price); }
  catch { return p.currency + " " + p.price; }
}
function track(kind: "click" | "save", propertyId: string, sessionId?: string) {
  if (!sessionId) return;
  void api("/api/ai-concierge/events", { method: "POST", keepalive: true, body: JSON.stringify({ kind, propertyId, sessionId }) }).catch(() => {});
}
function locationLink(p: ConciergeCard) {
  const state = p.state?.toUpperCase();
  const code = state && stateNames[state] ? state : p.state ? stateCodes[p.state] : undefined;
  if (!p.city || !code || !/^(united states|usa|us)$/i.test(p.country ?? "")) return null;
  const city = locationSlug(p.city);
  return city ? "/real-estate/" + stateSlug(code) + "/" + city : null;
}
export function AIConcierge() {
  const [open, setOpen] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [input, setInput] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const [viewing, setViewing] = useState<string | null>(null);
  const [viewingDate, setViewingDate] = useState("");
  const chat = useAIConcierge();
  const bottom = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let active = true;
    void api<{ enabled: boolean }>("/api/ai-concierge/status").then(status => {
      if (active) setEnabled(status.enabled);
    }).catch(() => {});
    return () => { active = false; };
  }, []);
  useEffect(() => { if (open) void chat.restore(); }, [open]); // Restore only when opening the panel.
  useEffect(() => { if (open) bottom.current?.scrollIntoView({ block: "nearest" }); }, [open, chat.messages, chat.busy]);
  async function save(id: string) {
    try {
      await api("/api/properties/save", { method: "POST", body: JSON.stringify({ propertyId: id }) });
      track("save", id, chat.sessionId); setNotice("Property saved to your account.");
    } catch { setNotice("Sign in to save properties, or try again."); }
  }
  async function requestViewing(id: string) {
    if (!viewingDate || !Number.isFinite(new Date(viewingDate).getTime())) {
      setNotice("Choose a valid viewing date and time."); return;
    }
    try {
      await api("/api/bookings", { method: "POST", body: JSON.stringify({
        propertyId: id, bookingType: "viewing", bookingDate: new Date(viewingDate).toISOString(),
        ...(chat.sessionId ? { conciergeSessionId: chat.sessionId } : {}),
      }) });
      setViewing(null); setViewingDate(""); setNotice("Viewing requested. Check your bookings for updates.");
    } catch (e) { setNotice(e instanceof Error ? e.message : "Unable to request a viewing."); }
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    if (!input.trim() || chat.busy) return;
    const message = input; setInput(""); void chat.send(message);
  }
  if (!enabled) return null;
  return <>
    <button type="button" aria-label={open ? "Close property concierge" : "Open property concierge"}
      onClick={() => setOpen(!open)}
      className="fixed bottom-6 right-40 z-[61] grid h-14 w-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg hover:bg-primary-hover">
      {open ? <X /> : <Sparkles />}
    </button>
    {open ? <section role="dialog" aria-label="Rylestate Property Concierge"
      className="fixed bottom-24 right-4 z-[60] flex h-[min(680px,calc(100dvh-8rem))] w-[min(440px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-border bg-card text-foreground shadow-2xl sm:right-6">
      <header className="flex items-center justify-between border-b border-border p-4">
        <div><h2 className="font-semibold">Property Concierge</h2><p className="text-xs text-muted-foreground">Local listing research</p></div>
        <button type="button" aria-label="Clear conversation" onClick={() => { void chat.clear(); setSelected([]); }}><Trash2 size={18}/></button>
      </header>
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
        <p className="rounded-xl bg-elevated p-3 text-sm">Hi! I’m your Rylestate Property Concierge. Tell me where you want to live, your budget and the type of property you’re looking for.</p>
        {!chat.messages.length ? <div className="flex flex-wrap gap-2">{prompts.map(p =>
          <button type="button" key={p} disabled={chat.busy} onClick={() => void chat.send(p)}
            className="rounded-full border border-border px-3 py-1 text-xs hover:border-primary">{p}</button>)}</div> : null}
        {chat.messages.map((m, i) => <div key={i} className={m.role === "user" ? "ml-8 rounded-xl bg-primary p-3 text-sm text-primary-foreground" : "space-y-2 rounded-xl bg-elevated p-3 text-sm"}>
          <p>{m.content}</p>
          {m.areas?.length ? <div className="flex flex-wrap gap-2">{m.areas.map(area =>
            <button type="button" key={area.city + "|" + area.neighbourhood} className="rounded-full border border-border px-2 py-1 text-xs"
              onClick={() => void chat.send("Find rentals in " + area.city + (area.neighbourhood ? " in the " + area.neighbourhood : ""))}>
              {area.neighbourhood ? area.neighbourhood + ", " : ""}{area.city}
            </button>)}</div> : null}
          {m.properties?.map(p => <article key={p.id} className="overflow-hidden rounded-xl border border-border bg-card">
            {p.images[0] ? <img src={p.images[0]} alt="" loading="lazy" className="h-28 w-full object-cover" /> : null}
            <div className="space-y-1 p-3">
              <h3 className="font-semibold">{p.title}</h3><p>{price(p)} · {p.location || "Location unavailable"}</p>
              <p className="text-xs text-muted-foreground">{p.bedrooms ?? "—"} beds · {p.bathrooms ?? "—"} baths · relevance {p.matchScore}/100</p>
              <p className="text-xs">{p.matchReasons.join(" · ")}</p>
              <div className="flex flex-wrap gap-2 pt-2 text-xs text-primary-light">
                <a href={"/property/" + p.id} onClick={() => track("click", p.id, chat.sessionId)}>View property</a>
                <ExploreNearbyAction listing={{ id: p.id, title: p.title, address: p.address, latitude: p.latitude, longitude: p.longitude }} />
                {locationLink(p) ? <a href={locationLink(p)!}>Explore area</a> : null}
                <button type="button" onClick={() => void save(p.id)}><Bookmark size={14} className="inline"/> Save</button>
                <button type="button" onClick={() => setSelected(old => old.includes(p.id) ? old.filter(id => id !== p.id) : old.length < 4 ? [...old, p.id] : old)}>{selected.includes(p.id) ? "Selected" : "Compare"}</button>
                <button type="button" onClick={() => void chat.send("Tell me about this property", p.id)}>Ask</button>
                <button type="button" onClick={() => { setViewing(viewing === p.id ? null : p.id); setNotice(""); }}>Request viewing</button>
              </div>
              {viewing === p.id ? <div className="flex flex-wrap gap-2 pt-2">
                <input type="datetime-local" aria-label="Viewing date and time" value={viewingDate} onChange={e => setViewingDate(e.target.value)} className="rounded border border-border bg-background p-1 text-xs"/>
                <button type="button" className="rounded bg-primary px-2 text-xs text-primary-foreground" onClick={() => void requestViewing(p.id)}>Submit request</button>
              </div> : null}
            </div>
          </article>)}
          {m.comparison ? <div className="overflow-x-auto"><table className="w-full text-left text-xs"><thead><tr><th>Detail</th>{m.comparison.properties.map(p => <th key={p.id}>{p.title}</th>)}</tr></thead><tbody>
            {(["Rent", "Location", "Type", "Bedrooms", "Bathrooms", "Size", "Amenities", "Deposit", "Lease", "Status"] as const).map(label => <tr key={label} className="border-t border-border"><th className="p-1">{label}</th>{m.comparison!.properties.map(p => <td key={p.id} className="p-1">{({
              Rent: price(p), Location: p.location, Type: p.propertyType, Bedrooms: p.bedrooms, Bathrooms: p.bathrooms,
              Size: p.areaSqft == null ? null : p.areaSqft + " sq ft", Amenities: p.features?.join(", "),
              Deposit: p.deposit, Lease: p.lease, Status: p.status,
            })[label] ?? "Not listed"}</td>)}</tr>)}
          </tbody></table></div> : null}
        </div>)}
        {chat.busy ? <p role="status" className="text-sm text-muted-foreground">Searching listings…</p> : null}
        <div ref={bottom} />
      </div>
      <footer className="space-y-2 border-t border-border p-3">
        {selected.length >= 2 ? <button type="button" disabled={chat.busy} className="text-sm text-primary-light" onClick={() => { void chat.send("Compare selected properties", undefined, selected); setSelected([]); }}><GitCompareArrows size={15} className="inline"/> Compare selected</button> : null}
        {notice || chat.error ? <p role="status" className="text-xs">{chat.error || notice}</p> : null}
        <form onSubmit={submit} className="flex gap-2">
          <input aria-label="Message property concierge" maxLength={2000} value={input} onChange={e => setInput(e.target.value)}
            placeholder="Ask about rentals…" className="min-w-0 flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm" />
          <button disabled={chat.busy || !input.trim()} aria-label="Send" className="rounded-lg bg-primary px-3 text-primary-foreground"><Send size={17}/></button>
        </form>
      </footer>
    </section> : null}
  </>;
}
