import { LocationExplorer } from "@/components/location-intelligence/LocationExplorer";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { DiscountedPrice } from "@/components/property/DiscountedPrice";
import { canonicalLink } from "@/lib/seo";
import { getRepliersListingForPage } from "@/lib/repliers-seo.functions";

type Listing = {
  latitude?: number; longitude?: number;
  mlsNumber?: string;
  source?: string;
  currency?: string;
  address?: {
    streetNumber?: string;
    streetName?: string;
    streetSuffix?: string;
    display?: string;
    city?: string;
    state?: string;
    zip?: string;
  };
  images?: Array<string | { url?: string; path?: string }>;
  details?: {
    propertyType?: string;
    numBedrooms?: number;
    numBathrooms?: number;
    sqft?: number;
  };
  permissions?: { displayAddressOnInternet?: string };
  publicRemarks?: string;
  listPrice?: number | string;
  price?: number | string;
  office?: { brokerageName?: string };
  listOfficeName?: string;
};

const clean = (value: unknown) =>
  typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";
const formatPrice = (value: number, currency = "USD") => new Intl.NumberFormat("en-US", { style: "currency", currency: /^[A-Z]{3}$/.test(currency) ? currency : "USD", maximumFractionDigits: 0 }).format(value);
const listingImage = (listing?: Listing | null) => {
  const image = listing?.images
    ?.map((value) => (typeof value === "string" ? value : (value.url ?? value.path)))
    .find(Boolean);
  if (!image) return "";
  return image.startsWith("http")
    ? image
    : `https://cdn.repliers.io/${image.replace(/^\/+/, "")}?class=large`;
};

export const Route = createFileRoute("/properties/$id")({
  loader: async ({ params }) => getRepliersListingForPage({ data: { id: params.id } }),
  head: ({ params, loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Property listing unavailable | Rylestate" },
          { name: "robots", content: "noindex,follow" },
        ],
      };
    }
    const listing = loaderData as Listing;
    const address = listing.address ?? {};
    const city = clean(address.city);
    const state = clean(address.state);
    const place = [city, state].filter(Boolean).join(", ") || "United States";
    const street =
      clean(address.display) ||
      [address.streetNumber, address.streetName, address.streetSuffix]
        .map(clean)
        .filter(Boolean)
        .join(" ");
    const type = clean(listing.details?.propertyType) || "Home";
    const title = `${type}${street ? ` at ${street}` : " for Sale"}${city || state ? `, ${place}` : ""} | Rylestate`;
    const price = Number(listing.listPrice ?? listing.price);
    const facts = [
      Number.isFinite(price) && price > 0 ? `${formatPrice(price, listing.currency)} asking price` : "",
      listing.details?.numBedrooms != null ? `${listing.details.numBedrooms} bedrooms` : "",
      listing.details?.numBathrooms != null ? `${listing.details.numBathrooms} bathrooms` : "",
      listing.details?.sqft ? `${Number(listing.details.sqft).toLocaleString("en-US")} sq ft` : "",
    ].filter(Boolean);
    const remarks = clean(listing.publicRemarks);
    const descriptionParts = [
      `${type} for sale in ${place}`,
      facts.join(", "),
      remarks || "View listing photos and details on Rylestate.",
    ];
    const description = descriptionParts
      .filter(Boolean)
      .join(". ")
      .slice(0, 160)
      .replace(/[\s.,;:-]+$/, "");
    const image = listingImage(listing);
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        ...(image ? [{ property: "og:image", content: image }] : []),
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: image ? "summary_large_image" : "summary" },
      ],
      links: [canonicalLink(`/properties/${encodeURIComponent(params.id)}`)],
    };
  },
  component: PropertyDetailPage,
});
function PropertyDetailPage() {
  const { id } = Route.useParams();
  const initialListing = Route.useLoaderData() as Listing | null;
  const [listing, setListing] = useState<Listing | null>(initialListing);
  const [error, setError] = useState("");
  useEffect(() => {
    if (initialListing) return;
    const controller = new AbortController();
    fetch(`/api/properties/${encodeURIComponent(id)}`, { signal: controller.signal })
      .then(async (r) => {
        const body = await r.json();
        if (!r.ok) {
          const message = typeof body.error === "string" ? body.error : body.error?.message;
          throw new Error(message ?? "Listing unavailable.");
        }
        return body;
      })
      .then(setListing)
      .catch((e: unknown) => {
        if (!controller.signal.aborted)
          setError(e instanceof Error ? e.message : "Listing unavailable.");
      });
    return () => controller.abort();
  }, [id, initialListing]);
  const address = listing?.address ?? {};
  const heading =
    [address.streetNumber, address.streetName, address.streetSuffix, address.city, address.state]
      .filter(Boolean)
      .join(" ") || "Property details";
  const pics: string[] = (listing?.images ?? [])
    .map((img) => (typeof img === "string" ? img : (img.url ?? img.path)))
    .filter((path): path is string => Boolean(path))
    .map((path: string) =>
      path.startsWith("http")
        ? path
        : `https://cdn.repliers.io/${path.replace(/^\//, "")}?class=large`,
    );
  return (
    <PageShell
      title={listing ? heading : "Property details"}
      description={listing?.details?.propertyType ?? "Current MLS listing"}
    >
      {!listing ? (
        <p className="rounded-xl border border-border bg-card p-8">{error || "Loading listing…"}</p>
      ) : (
        <div className="space-y-8">
        <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
          <section>
            <div className="grid gap-3 sm:grid-cols-2">
              {pics.length ? (
                pics.map((src, i) => <ListingDetailPhoto key={`${src}-${i}`} src={src} index={i} />)
              ) : (
                <div className="grid aspect-[4/3] place-items-center rounded-xl bg-elevated text-muted-foreground">
                  Photos unavailable
                </div>
              )}
            </div>
            {listing.publicRemarks && (
              <div className="mt-7">
                <h2 className="text-xl font-bold">About this property</h2>
                <p className="mt-3 whitespace-pre-line text-muted-foreground">
                  {listing.publicRemarks}
                </p>
              </div>
            )}
          </section>
          <aside className="h-fit rounded-2xl border border-border bg-card p-6">
            {Number(listing.listPrice ?? listing.price) > 0 ? (
              <DiscountedPrice
                price={Number(listing.listPrice ?? listing.price)}
                format={(value) => formatPrice(value, listing.currency)}
                originalClassName="text-base text-muted-foreground"
                discountedClassName="text-2xl font-bold text-primary-light"
              />
            ) : (
              <p className="text-2xl font-bold">Price unavailable</p>
            )}
            <h2 className="mt-2 text-lg font-semibold">
              {listing.permissions?.displayAddressOnInternet === "N"
                ? [address.city, address.state].filter(Boolean).join(", ") || "Address withheld"
                : heading}
            </h2>
            <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
              {[
                ["Bedrooms", listing.details?.numBedrooms],
                ["Bathrooms", listing.details?.numBathrooms],
                ["Area", listing.details?.sqft ? `${listing.details.sqft} sqft` : null],
                ["Type", listing.details?.propertyType],
              ]
                .filter(([, value]) => value != null)
                .map(([label, value]) => (
                  <div key={String(label)} className="rounded-lg bg-elevated p-3">
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd className="mt-1 font-semibold">{value}</dd>
                  </div>
                ))}
            </dl>
            <p className="mt-6 border-t border-border pt-4 text-sm text-muted-foreground">
              Inventory source: {listing.source ?? "Rylestate"}
            </p>
            <Link to="/properties" className="mt-5 inline-block text-primary-light underline">
              Back to search
            </Link>
          </aside>
        </div>
        {typeof listing.latitude === "number" && typeof listing.longitude === "number" && Math.abs(listing.latitude) <= 90 && Math.abs(listing.longitude) <= 180 && <LocationExplorer center={{ latitude: listing.latitude, longitude: listing.longitude }} {...(!id.startsWith("repliers~") ? { propertyId: id } : {})} />}
        </div>
      )}
    </PageShell>
  );
}

function ListingDetailPhoto({ src, index }: { src: string; index: number }) {
  const [failed, setFailed] = useState(false);
  return failed ? (
    <div className="grid aspect-[4/3] place-items-center rounded-xl bg-elevated text-sm text-muted-foreground">
      Photo unavailable
    </div>
  ) : (
    <img
      src={src}
      alt={`Property photo ${index + 1}`}
      loading="lazy"
      className="aspect-[4/3] w-full rounded-xl bg-elevated object-cover"
      onError={() => setFailed(true)}
    />
  );
}
