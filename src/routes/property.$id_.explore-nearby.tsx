import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, MapPinned } from "lucide-react";
import { useEffect, useState } from "react";
import { LocationExplorer } from "@/components/location-intelligence/LocationExplorer";
import { PageShell } from "@/components/layout/PageShell";
import { getMongoPropertyForPage } from "@/lib/mongo-property.functions";
import { getRepliersListingForPage } from "@/lib/repliers-seo.functions";
import { nearbyPoint, usableNearbyAddress } from "@/lib/explore-nearby-location";
import { api } from "@/lib/api";
import { properties } from "@/data/properties";
import { usListings } from "@/data/us-listings";
import { apifyForeclosures } from "@/data/apify-foreclosures";
import { tranchiProperties } from "@/data/tranchi-properties";

type Point = { latitude: number; longitude: number };
type RepliersPageListing = {
  address?: { display?: string; city?: string; state?: string; zip?: string; streetNumber?: string; streetName?: string; streetSuffix?: string };
  latitude?: number; longitude?: number; currency?: string; listPrice?: number | string; price?: number | string;
  permissions?: { displayAddressOnInternet?: string };
  details?: { propertyType?: string; numBedrooms?: number; numBathrooms?: number; sqft?: number };
};
type NearbyProperty = {
  id: string;
  title: string;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  price?: number | string | null;
  currency?: string;
  bedrooms?: number | null;
  bathrooms?: number | null;
  propertyType?: string | null;
  details?: { propertyType?: string; numBedrooms?: number; numBathrooms?: number; sqft?: number };
  listPrice?: number | string;
  permissions?: { displayAddressOnInternet?: string };
  addressParts?: { display?: string; city?: string; state?: string; streetNumber?: string; streetName?: string; streetSuffix?: string };
};

export const Route = createFileRoute("/property/$id_/explore-nearby")({
  validateSearch: (search: Record<string, unknown>) => ({
    provider: search["provider"] === "repliers" ? "repliers" as const : "rylestate" as const,
  }),
  loaderDeps: ({ search }) => ({ provider: search.provider }),
  loader: async ({ params, deps }) => {
    if (deps.provider === "repliers") {
      const listing = await getRepliersListingForPage({ data: { id: params.id } }) as RepliersPageListing | null;
      if (!listing) throw notFound();
      const address = listing.address ?? {};
      const addressText = listing.permissions?.displayAddressOnInternet === "N"
        ? [address.city, address.state].filter(Boolean).join(", ")
        : address.display || [address.streetNumber, address.streetName, address.streetSuffix, address.city, address.state, address.zip].filter(Boolean).join(" ");
      return {
        provider: deps.provider,
        property: {
          id: params.id,
          title: addressText || listing.details?.propertyType || "Property listing",
          address: addressText || null,
          latitude: listing.permissions?.displayAddressOnInternet === "N" ? null : listing.latitude ?? null,
          longitude: listing.permissions?.displayAddressOnInternet === "N" ? null : listing.longitude ?? null,
          currency: listing.currency ?? "USD",
          ...((listing.listPrice ?? listing.price) != null ? { listPrice: listing.listPrice ?? listing.price } : {}),
          ...(listing.details ? { details: listing.details } : {}),
        } satisfies NearbyProperty,
      };
    }

    const local = [...properties, ...usListings, ...tranchiProperties, ...apifyForeclosures].find((item) => item.id === params.id);
    if (local) {
      return {
        provider: deps.provider,
        property: {
          id: local.id,
          title: local.title || local.location || "Property listing",
          address: local.address || local.location || null,
          latitude: local.latitude ?? null,
          longitude: local.longitude ?? null,
          currency: local.priceJpy ? "JPY" : "USD",
          listPrice: local.priceJpy ?? local.priceUsd,
          details: {
            ...(local.propertyType ? { propertyType: local.propertyType } : {}),
            ...(local.bedrooms != null ? { numBedrooms: local.bedrooms } : {}),
            ...(local.bathrooms != null ? { numBathrooms: local.bathrooms } : {}),
          },
        } satisfies NearbyProperty,
      };
    }
    const property = await getMongoPropertyForPage({ data: { id: params.id } });
    if (!property) throw notFound();
    return {
      provider: deps.provider,
      property: {
        id: property.id,
        title: property.title,
        address: property.address || [property.city, property.state, property.zipCode].filter(Boolean).join(", ") || null,
        latitude: property.latitude ?? null,
        longitude: property.longitude ?? null,
        currency: property.currency,
        price: property.price,
        bedrooms: property.bedrooms,
        bathrooms: property.bathrooms,
        propertyType: property.propertyType,
      } satisfies NearbyProperty,
    };
  },
  component: ExploreNearbyPage,
});

function ExploreNearbyPage() {
  const { property } = Route.useLoaderData();
  const [center, setCenter] = useState<Point | null>(() => nearbyPoint(property.latitude, property.longitude));
  const [resolving, setResolving] = useState(false);
  const [locationError, setLocationError] = useState("");

  useEffect(() => {
    if (center) return;
    const address = usableNearbyAddress(property.address);
    if (!address) {
      setLocationError("This listing does not have coordinates or a usable public address.");
      return;
    }
    const controller = new AbortController();
    setResolving(true);
    void api<{ results: Array<{ location: Point | null }> }>("/api/location-intelligence/geocode", {
      method: "POST",
      body: JSON.stringify({ address }),
      signal: controller.signal,
    }).then((result) => {
      const point = result.results.find((item) => nearbyPoint(item.location?.latitude, item.location?.longitude))?.location;
      if (point) setCenter(point);
      else setLocationError("We could not accurately locate this listing from its address.");
    }).catch((error: unknown) => {
      if (!controller.signal.aborted) setLocationError(error instanceof Error ? error.message : "Address lookup failed.");
    }).finally(() => { if (!controller.signal.aborted) setResolving(false); });
    return () => controller.abort();
  }, [center, property.address]);

  const address = property.address || "Address unavailable";
  const price = Number(property.listPrice ?? property.price);
  const facts = [
    property.details?.propertyType || property.propertyType,
    property.details?.numBedrooms != null ? `${property.details.numBedrooms} bd` : property.bedrooms != null ? `${property.bedrooms} bd` : null,
    property.details?.numBathrooms != null ? `${property.details.numBathrooms} ba` : property.bathrooms != null ? `${property.bathrooms} ba` : null,
    Number.isFinite(price) && price > 0 ? new Intl.NumberFormat("en-US", { style: "currency", currency: property.currency || "USD", maximumFractionDigits: 0 }).format(price) : null,
  ].filter(Boolean);

  return (
    <PageShell title={property.title} description={address}>
      <div className="mx-auto max-w-6xl space-y-6">
        <Link
          to="/properties"
          onClick={(event) => {
            if (typeof window !== "undefined" && window.history.length > 1) {
              event.preventDefault();
              window.history.back();
            }
          }}
          className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Listings
        </Link>

        <header className="rounded-2xl border border-border bg-card p-5 sm:p-7">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[.16em] text-primary-light"><MapPinned className="h-4 w-4" /> Property location</p>
          <h1 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">{address}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{property.title}</p>
          {facts.length > 0 && <div className="mt-4 flex flex-wrap gap-2">{facts.map((fact) => <span key={fact} className="rounded-full bg-muted px-3 py-1.5 text-xs font-medium">{fact}</span>)}</div>}
          <h2 className="mt-6 text-xl font-bold">Explore Nearby</h2>
          {center && <p className="mt-1 text-xs text-muted-foreground">Selected property · {center.latitude.toFixed(5)}, {center.longitude.toFixed(5)}</p>}
        </header>

        {resolving && <p role="status" className="rounded-xl border border-border bg-card p-5 text-sm text-muted-foreground">Locating this property…</p>}
        {locationError && <div role="alert" className="rounded-xl border border-border bg-card p-5"><h2 className="font-semibold">Nearby results are unavailable</h2><p className="mt-1 text-sm text-muted-foreground">{locationError}</p></div>}
        {center && <LocationExplorer key={`${property.id}:${center.latitude}:${center.longitude}`} center={center} propertyId={property.id} initialTab="Nearby Places" autoSearch embedded />}
      </div>
    </PageShell>
  );
}
