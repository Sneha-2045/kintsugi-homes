import { useEffect, useRef, useState } from "react";
import { LoaderCircle, MapPinned, X } from "lucide-react";
import { LocationExplorer } from "./LocationExplorer";
import { api } from "@/lib/api";
import { nearbyPoint, usableNearbyAddress } from "@/lib/explore-nearby-location";

type Point = { latitude: number; longitude: number };
type ListingLocation = {
  id: string;
  title: string;
  address?: string | null | undefined;
  latitude?: number | null | undefined;
  longitude?: number | null | undefined;
};

export function ExploreNearbyAction({ listing, className = "" }: { listing: ListingLocation; className?: string }) {
  const [open, setOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const [center, setCenter] = useState<Point | null>(nearbyPoint(listing.latitude, listing.longitude));
  const [resolving, setResolving] = useState(false);
  const [error, setError] = useState("");
  const lookupKey = useRef("");

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setOpen(false); setResolving(false); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (!open || center) return;
    const address = usableNearbyAddress(listing.address);
    const currentLookupKey = `${listing.id}:${address ?? ""}`;
    if (lookupKey.current === currentLookupKey) return;
    if (!address || /^(?:address unavailable|location unavailable|address withheld)$/i.test(address)) {
      setError("This listing does not have coordinates or a usable public address.");
      return;
    }
    lookupKey.current = currentLookupKey;
    let cancelled = false;
    let located = false;
    setResolving(true);
    void api<{ results: Array<{ address: string; location: Point | null }> }>("/api/location-intelligence/geocode", {
      method: "POST",
      body: JSON.stringify({ address }),
    }).then(result => {
      if (cancelled) return;
      const point = result.results.find(item => nearbyPoint(item.location?.latitude, item.location?.longitude))?.location;
      if (point) { located = true; setCenter(point); }
      else setError("We could not accurately locate this listing from its address.");
    }).catch(cause => {
      if (!cancelled) setError(cause instanceof Error ? cause.message : "Address lookup failed.");
    }).finally(() => {
      if (!cancelled) {
        setResolving(false);
        if (!located) lookupKey.current = "";
      }
    });
    return () => {
      cancelled = true;
      if (lookupKey.current === currentLookupKey && !located) lookupKey.current = "";
    };
  }, [center, listing.address, listing.id, open]);

  const closePanel = () => { setOpen(false); setResolving(false); };

  return <>
    <button
      type="button"
      onClick={() => { setError(""); setHasOpened(true); setOpen(true); }}
      aria-label={`Explore nearby places for ${listing.title}`}
      className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-semibold text-foreground transition hover:bg-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${className}`}
    >
      <MapPinned className="h-3.5 w-3.5 text-primary-light" />Explore Nearby
    </button>
    {hasOpened && <div aria-hidden={!open} className={`fixed inset-0 z-[100] flex justify-end bg-slate-950/45 backdrop-blur-[2px] transition-opacity ${open ? "opacity-100" : "pointer-events-none invisible opacity-0"}`} onMouseDown={event => {
      if (event.target === event.currentTarget) closePanel();
    }}>
      <aside role="dialog" aria-modal="true" aria-label={`Explore nearby ${listing.title}`} className="flex h-full w-full max-w-3xl flex-col border-l border-border bg-background shadow-2xl">
        <header className="flex items-start justify-between gap-4 border-b border-border px-5 py-4 sm:px-7">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary-light">Explore nearby</p>
            <h2 className="mt-1 line-clamp-2 text-lg font-bold">{listing.title}</h2>
            <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">{listing.address || "Address unavailable"}</p>
          </div>
          <button type="button" aria-label="Close nearby places" onClick={closePanel} className="rounded-lg border border-border p-2 hover:bg-elevated"><X className="h-4 w-4" /></button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
          {resolving && <p className="flex items-center gap-2 py-8 text-sm text-muted-foreground"><LoaderCircle className="h-4 w-4 animate-spin" />Locating this property…</p>}
          {error && <div role="alert" className="rounded-xl border border-border bg-card p-5 text-sm text-muted-foreground">{error}</div>}
          {center && <LocationExplorer key={`${listing.id}:${center.latitude}:${center.longitude}`} center={center} propertyId={listing.id} initialTab="Nearby Places" autoSearch embedded />}
        </div>
      </aside>
    </div>}
  </>;
}
