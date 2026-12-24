import { Link } from "@tanstack/react-router";
import {
  BedDouble,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Heart,
  MapPin,
  Maximize2,
  Store,
} from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { DiscountedPrice } from "@/components/property/DiscountedPrice";
import { formatJpy, formatUsd, properties as japanListings } from "@/data/properties";
import { ReportListingIssue } from "@/components/property/ReportListingIssue";
import { cn } from "@/lib/utils";
import { CompareToggle, usePropertyComparison } from "@/components/property/PropertyComparison";
import { NegotiationButton } from "@/components/negotiation/NegotiationButton";
import { ExploreNearbyAction } from "@/components/location-intelligence/ExploreNearbyAction";
import { fromProperty } from "@/lib/property-comparison";
import { estimateBasisLabel, estimateMissingPrice } from "@/lib/property-price-estimate";
import { usListings } from "@/data/us-listings";
import { tranchiProperties } from "@/data/tranchi-properties";
import type { Property } from "@/types/property";

const comparableProperties = [...japanListings, ...usListings, ...tranchiProperties];
const japanRegions = new Set([
  "hokkaido",
  "tohoku",
  "kanto",
  "chubu",
  "hokuriku",
  "koshinetsu",
  "tokai",
  "kansai",
  "chugoku",
  "shikoku",
  "kyushu",
  "okinawa",
]);
const comparablePriceSignals = comparableProperties.map((item) => ({
  price: item.priceUsd,
  region: item.state || item.prefecture,
  city: item.city ?? item.location,
  area: item.floorArea,
  bedrooms: item.bedrooms,
}));

export function PropertyCard({ property }: { property: Property }) {
  const [index, setIndex] = useState(0);
  const [saved, setSaved] = useState(false);
  const comparison = usePropertyComparison();
  const comparisonProperty = fromProperty(property);
  const comparisonSelected = comparison.selected(comparisonProperty.key);
  const priceEstimate = estimateMissingPrice(
    {
      price: property.priceUsd,
      marketValue: property.estimatedMarketValue,
      appraisedValue: property.estimatedAppraisedValue,
      region: property.state || property.prefecture,
      city: property.city ?? property.location,
      area: property.floorArea,
      bedrooms: property.bedrooms,
    },
    comparablePriceSignals,
  );
  const images = Array.isArray(property.images) ? property.images : [];
  const total = images.length;
  const tags = property.tags.filter(
    (tag, index, values) =>
      values.findIndex((value) => value.trim().toLowerCase() === tag.trim().toLowerCase()) ===
      index,
  );

  const step = (dir: 1 | -1) => setIndex((i) => (i + dir + total) % total);

  return (
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-elevated ${comparisonSelected ? "border-primary ring-2 ring-primary/40" : "border-border"}`}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-elevated">
        {images[index] ? (
          <img
            src={images[index]}
            alt={`${property.title} in ${property.location}`}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="grid h-full place-items-center text-sm text-muted-foreground">
            Property image unavailable
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/80 to-transparent" />

        <div className="absolute left-3 top-3">
          <Badge variant="solidBlue" size="sm">
            {property.lastCheckedAt
              ? `Checked ${new Date(`${property.lastCheckedAt}T00:00:00`).toLocaleDateString("en-US")}`
              : "Freshness unverified"}
          </Badge>
        </div>

        <button
          type="button"
          onClick={() => setSaved((v) => !v)}
          aria-label={saved ? "Remove from saved" : "Save this property"}
          aria-pressed={saved}
          className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-background/70 text-foreground backdrop-blur transition-colors hover:bg-background"
        >
          <Heart className={cn("h-4.5 w-4.5", saved && "fill-destructive text-destructive")} />
        </button>

        {total > 1 ? (
          <>
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-background/60 text-foreground opacity-0 backdrop-blur transition-opacity hover:bg-background/90 focus-visible:opacity-100 group-hover:opacity-100"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-background/60 text-foreground opacity-0 backdrop-blur transition-opacity hover:bg-background/90 focus-visible:opacity-100 group-hover:opacity-100"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <div className="absolute bottom-4 right-4 flex items-center gap-1.5">
              {images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Show photo ${i + 1}`}
                  className={cn(
                    "h-1.5 w-1.5 rounded-full transition-all",
                    i === index ? "w-4 bg-foreground" : "bg-foreground/40",
                  )}
                />
              ))}
            </div>
          </>
        ) : null}

        <div className="absolute bottom-3 left-3 rounded-md bg-background/90 px-3 py-1.5 text-foreground">
          {property.priceJpy == null ? null : (
            <p className="mb-1 text-xs text-muted-foreground">Approx. USD</p>
          )}
          {property.priceUsd > 0 ? (
            <DiscountedPrice
              price={property.priceUsd}
              format={formatUsd}
              originalClassName="text-xs text-muted-foreground"
              discountedClassName="text-base font-bold text-primary-light"
              className="gap-x-1"
            />
          ) : priceEstimate ? (
            <div>
              <p className="text-sm font-bold">Est. {formatUsd(priceEstimate.amount)}</p>
              <p className="mt-0.5 max-w-52 text-[10px] leading-4 text-muted-foreground">
                {estimateBasisLabel(priceEstimate.basis)} · not source-listed
              </p>
            </div>
          ) : (
            <p className="text-sm font-semibold">Price unavailable</p>
          )}
          {property.priceJpy != null ? (
            <div className="mt-1 border-t border-border/70 pt-1">
              <DiscountedPrice
                price={property.priceJpy}
                format={formatJpy}
                originalClassName="text-[10px] text-muted-foreground"
                discountedClassName="text-xs font-bold text-primary-light"
                className="gap-x-1"
              />
            </div>
          ) : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-bold text-foreground">
          <Link
            to="/property/$id"
            params={{ id: property.id }}
            className="after:absolute hover:text-primary-light"
          >
            {property.location}
          </Link>
        </h3>

        <ul className="mt-3 flex flex-wrap gap-1.5">
          {tags.map((tag, i) => (
            <li key={tag}>
              <Badge variant={i === 0 || i === 3 ? "blue" : "neutral"} size="xs">
                {tag}
              </Badge>
            </li>
          ))}
          {property.extraTags > 0 ? (
            <li>
              <Badge variant="neutral" size="xs">
                +{property.extraTags}
              </Badge>
            </li>
          ) : null}
        </ul>

        <dl className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
          {property.bedrooms ? (
            <div className="flex items-center gap-1.5">
              <BedDouble className="h-4 w-4 text-subtle" aria-hidden="true" />
              <dt className="sr-only">Bedrooms</dt>
              <dd>{property.bedrooms}</dd>
            </div>
          ) : null}
          {property.landArea ? (
            <div className="flex items-center gap-1.5">
              <Maximize2 className="h-4 w-4 text-subtle" aria-hidden="true" />
              <dt className="sr-only">Land area</dt>
              <dd>{property.landArea}m²</dd>
            </div>
          ) : null}
          {property.floorArea ? (
            <div className="flex items-center gap-1.5">
              <Maximize2 className="h-4 w-4 text-subtle" aria-hidden="true" />
              <dt className="sr-only">Floor area</dt>
              <dd>{property.floorArea}m²</dd>
            </div>
          ) : null}
          {property.yearBuilt ? (
            <div className="flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4 text-subtle" aria-hidden="true" />
              <dt className="sr-only">Year built</dt>
              <dd>{property.yearBuilt}</dd>
            </div>
          ) : null}
        </dl>

        <p className="mt-4 flex items-center gap-2 border-t border-border pt-4 text-sm text-muted-foreground">
          <Store className="h-4 w-4 text-success" aria-hidden="true" />
          {property.amenity}
        </p>

        <section
          className="relative z-10 mt-4 border-t border-border pt-4"
          aria-label="Listing source and freshness"
        >
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted-foreground">Listing source</dt>
              <dd className="mt-1 font-medium text-foreground">
                {property.sourceUrl ? (
                  <a
                    href={property.sourceUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1 text-primary-light underline underline-offset-4"
                  >
                    View source <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  "Not provided"
                )}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Last checked</dt>
              <dd className="mt-1 font-medium text-foreground">
                {property.lastCheckedAt
                  ? new Date(`${property.lastCheckedAt}T00:00:00`).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })
                  : "Not recorded"}
              </dd>
            </div>
          </dl>
          <ReportListingIssue listingId={property.id} compact />
        </section>

        <Button variant="outline" size="sm" className="relative z-10 mt-3 self-start" asChild>
          <Link
            to="/map"
            search={{
              id: property.id,
              market: property.categorySlug === "foreclosure-sale" ? "us" : "japan",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <MapPin className="h-4 w-4 text-primary-light" aria-hidden="true" />
            Show on Map
          </Link>
        </Button>
        <div className="relative z-10 mt-3 flex flex-wrap items-center gap-2 self-start">
          <CompareToggle property={comparisonProperty} />
          <ExploreNearbyAction listing={{
            id: property.id,
            title: property.title || property.location || "Property",
            address: property.address,
            latitude: property.latitude,
            longitude: property.longitude,
          }} />
        </div>
        {!japanRegions.has(property.regionSlug) ? (
          <NegotiationButton
            propertyId={property.id}
            title={property.title || property.location}
            listingPrice={property.priceUsd > 0 ? property.priceUsd : null}
            type="sale"
          />
        ) : null}
      </div>
    </article>
  );
}
