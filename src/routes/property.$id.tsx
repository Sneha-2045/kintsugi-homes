import { LocationExplorer } from "@/components/location-intelligence/LocationExplorer";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";

import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { PageShell } from "@/components/layout/PageShell";
import { ReportListingIssue } from "@/components/property/ReportListingIssue";
import { DiscountedPrice } from "@/components/property/DiscountedPrice";

import { formatJpy, formatUsd, properties } from "@/data/properties";
import { usListings } from "@/data/us-listings";
import { apifyForeclosures } from "@/data/apify-foreclosures";
import { tranchiProperties } from "@/data/tranchi-properties";
import { canonicalLink, canonicalUrl } from "@/lib/seo";
import { getMongoPropertyForPage } from "@/lib/mongo-property.functions";
import { NegotiationButton } from "@/components/negotiation/NegotiationButton";
import { listingSeo } from "@/lib/seo-metadata";

export const Route = createFileRoute("/property/$id")({
  loader: async ({ params }) => {
    // First search Japan listings
    const japanProperty = properties.find((p) => p.id === params.id);

    // If not found, search US listings
    const usProperty = usListings.find((p) => p.id === params.id);
    const foreclosureProperty = apifyForeclosures.find((p) => p.id === params.id);
    const tranchiProperty = tranchiProperties.find(
      (p) => p.id === params.id || p.sourcePropertyId === params.id,
    );

    // Use whichever listing was found
    let property = japanProperty ?? usProperty ?? tranchiProperty ?? foreclosureProperty;

    if (!property) {
      const record = await getMongoPropertyForPage({ data: { id: params.id } });
      if (record) {
        const isUsd = record.currency === "USD";
        property = {
          id: record.id,
          title: record.title,
          location: record.location || record.address || "United States",
          prefecture: record.state ?? "",
          regionSlug: "united-states",
          prefectureSlug: (record.state ?? "united-states").toLowerCase().replaceAll(" ", "-"),
          categorySlug: (record.propertyType ?? "property").toLowerCase().replaceAll(" ", "-"),
          priceUsd: isUsd ? (record.price ?? 0) : 0,
          ...(record.currency === "JPY" && record.price != null ? { priceJpy: record.price } : {}),
          addedDaysAgo: 0,
          images: record.images,
          tags: [record.propertyType, record.foreclosureStatus].filter((tag): tag is string =>
            Boolean(tag),
          ),
          extraTags: 0,
          ...(record.bedrooms != null ? { bedrooms: record.bedrooms } : {}),
          ...(record.areaSqft != null ? { floorArea: record.areaSqft } : {}),
          ...(record.landArea != null ? { landArea: record.landArea } : {}),
          ...(record.auctionDate ? { auctionDate: record.auctionDate } : {}),
          ...(record.propertyType ? { propertyType: record.propertyType } : {}),
          amenity: record.source ? `Listing source: ${record.source}` : "Listing details",
          description:
            record.description ||
            "No additional description is available in the current listing record.",
          ...(record.latitude != null ? { latitude: record.latitude } : {}),
          ...(record.longitude != null ? { longitude: record.longitude } : {}),
          ...(record.address ? { address: record.address } : {}),
          ...(record.city ? { city: record.city } : {}),
          ...(record.state ? { state: record.state } : {}),
          ...(record.zipCode ? { zipCode: record.zipCode } : {}),
          ...(record.bathrooms != null ? { bathrooms: record.bathrooms } : {}),
          ...(record.status ? { status: record.status } : {}),
          ...(record.sourceUrl ? { sourceUrl: record.sourceUrl } : {}),
          ...(record.lastCheckedAt
            ? { lastCheckedAt: new Date(record.lastCheckedAt).toISOString().slice(0, 10) }
            : {}),
        };
      }
    }

    if (!property) {
      throw notFound();
    }

    return { property };
  },

  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          {
            title: "Listing unavailable — Real Estate",
          },
        ],
      };
    }

    const seo = listingSeo(loaderData.property);

    return {
      meta: [
        { title: seo.title },
        { name: "description", content: seo.description },
        { property: "og:title", content: seo.title },
        { property: "og:description", content: seo.description },
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [canonicalLink(`/property/${encodeURIComponent(loaderData.property.id)}`)],
    };
  },

  errorComponent: () => <PageShell title="This listing didn't load" />,

  notFoundComponent: () => (
    <PageShell title="Listing not found" description="This property is no longer in our index.">
      <Button asChild>
        <Link to="/search">Back to search</Link>
      </Button>
    </PageShell>
  ),

  component: PropertyDetails,
});

function PropertyDetails() {
  const { property } = Route.useLoaderData();
  const images = Array.isArray(property.images) ? property.images : [];
  const tags = property.tags.filter(
    (tag, index, values) =>
      values.findIndex((value) => value.trim().toLowerCase() === tag.trim().toLowerCase()) ===
      index,
  );

  const ld = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: property.title,
    url: canonicalUrl(`/property/${encodeURIComponent(property.id)}`),
    description: property.description,
    image: images,
    offers:
      !property.isTranchi && property.priceUsd > 0
        ? {
            "@type": "Offer",
            price: property.priceUsd,
            priceCurrency: "USD",
          }
        : undefined,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(ld),
        }}
      />

      <PageShell title={property.location} description={property.title}>
        {typeof property.latitude === "number" && typeof property.longitude === "number" && Math.abs(property.latitude) <= 90 && Math.abs(property.longitude) <= 180 && <div className="mb-8"><LocationExplorer center={{ latitude: property.latitude, longitude: property.longitude }} propertyId={property.id} /></div>}
        <ul className="grid gap-4 md:grid-cols-2">
          {images.map((src: string, i: number) => (
            <li key={src} className={i === 0 ? "md:col-span-2" : undefined}>
              <img
                src={src}
                alt={`${property.title} — photo ${i + 1}`}
                loading={i === 0 ? "eager" : "lazy"}
                onError={(event) => {
                  event.currentTarget.hidden = true;
                  const fallback = event.currentTarget.nextElementSibling;
                  if (fallback instanceof HTMLElement) fallback.hidden = false;
                }}
                className="aspect-16/9 w-full rounded-2xl border border-border object-cover"
              />
              <div
                hidden
                className="grid aspect-16/9 place-items-center rounded-2xl border border-border bg-elevated text-sm text-muted-foreground"
              >
                Property photo unavailable
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div>
            <ul className="flex flex-wrap gap-2">
              {tags.map((t: string) => (
                <li key={t}>
                  <Badge variant="neutral" size="sm">
                    {t}
                  </Badge>
                </li>
              ))}
            </ul>

            <h2 className="mt-8 text-2xl font-bold text-foreground">About this property</h2>

            <p className="mt-3 leading-relaxed text-muted-foreground">{property.description}</p>

            {property.isTranchi ? (
              <section
                className="mt-8 rounded-2xl border border-border bg-card p-5"
                aria-labelledby="investment-estimates"
              >
                <h2 id="investment-estimates" className="text-xl font-bold text-foreground">
                  Investment details
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Figures below are estimates provided in the source data. They are not a verified
                  sale price, valuation, rent, or return.
                </p>
                <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl bg-elevated p-4">
                    <dt className="text-xs text-muted-foreground">Reported source price</dt>
                    <dd className="mt-1">
                      {property.priceUsd > 0 ? (
                        <DiscountedPrice
                          price={property.priceUsd}
                          format={formatUsd}
                          originalClassName="text-xs text-muted-foreground"
                          discountedClassName="text-sm font-bold text-primary-light"
                          className="gap-x-1"
                        />
                      ) : (
                        "Unavailable"
                      )}
                    </dd>
                  </div>
                  {[
                    [
                      "Estimated appraised value",
                      property.estimatedAppraisedValue
                        ? formatUsd(property.estimatedAppraisedValue)
                        : "Unavailable",
                    ],
                    [
                      "Estimated market value",
                      property.estimatedMarketValue
                        ? formatUsd(property.estimatedMarketValue)
                        : "Unavailable",
                    ],
                    [
                      "Estimated monthly rent",
                      property.monthlyRentEstimate
                        ? `${formatUsd(property.monthlyRentEstimate)}/month`
                        : "Unavailable",
                    ],
                    [
                      "Estimated monthly cash flow",
                      property.monthlyCashFlowEstimate != null
                        ? `${formatUsd(property.monthlyCashFlowEstimate)}/month`
                        : "Unavailable",
                    ],
                    ["Property status", property.status ?? "Unavailable"],
                    ["Lead status", property.leadStatus ?? "Unavailable"],
                    ["Source property ID", property.sourcePropertyId ?? "Unavailable"],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-xl bg-elevated p-4">
                      <dt className="text-xs text-muted-foreground">{label}</dt>
                      <dd className="mt-1 font-semibold text-foreground">{value}</dd>
                    </div>
                  ))}
                </dl>
                {property.sourceDetails && Object.keys(property.sourceDetails).length ? (
                  <details className="mt-5 border-t border-border pt-4">
                    <summary className="cursor-pointer font-semibold text-foreground">
                      Additional source data
                    </summary>
                    <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                      {Object.entries(property.sourceDetails).map(([key, value]) => (
                        <div key={key} className="rounded-xl bg-elevated p-3">
                          <dt className="text-xs capitalize text-muted-foreground">
                            {key.replace(/([A-Z])/g, " $1").replaceAll("_", " ")}
                          </dt>
                          <dd className="mt-1 break-words text-sm font-medium text-foreground">
                            {value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </details>
                ) : null}
              </section>
            ) : null}

            <section className="mt-8 border-t border-border pt-6" aria-labelledby="source-title">
              <h3 id="source-title" className="text-lg font-semibold text-foreground">
                Listing source &amp; freshness
              </h3>
              <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-muted-foreground">Original listing</dt>
                  <dd className="mt-1 font-medium text-foreground">
                    {property.sourceUrl ? (
                      <a
                        href={property.sourceUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="text-primary-light underline underline-offset-4"
                      >
                        View source listing
                      </a>
                    ) : (
                      "Not provided"
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Last checked by Real Estate</dt>
                  <dd className="mt-1 font-medium text-foreground">
                    {property.lastCheckedAt
                      ? new Date(`${property.lastCheckedAt}T00:00:00`).toLocaleDateString("en-US")
                      : "Not recorded; freshness unverified"}
                  </dd>
                </div>
              </dl>
            </section>

            <ReportListingIssue listingId={property.id} />

            <h3 className="mt-8 text-lg font-semibold text-foreground">Key facts</h3>

            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              {[
                ["Property type", property.propertyType ?? "—"],
                ["Auction date", property.auctionDate ?? "—"],
                ["Location", property.prefecture],
                ["Bedrooms", property.bedrooms ? String(property.bedrooms) : "—"],
                ...(property.isTranchi
                  ? [["Bathrooms", property.bathrooms ? String(property.bathrooms) : "—"]]
                  : []),
                [
                  "Floor area",
                  property.floorArea
                    ? `${property.floorArea} ${
                        property.isTranchi || property.prefecture === "Florida" ? "sq ft" : "m²"
                      }`
                    : "—",
                ],
                [
                  "Land area",
                  property.landArea
                    ? `${property.landArea} ${property.prefecture === "Florida" ? "acres" : "m²"}`
                    : "—",
                ],
                ["Year built", property.yearBuilt ? String(property.yearBuilt) : "—"],
                ["Nearby", property.amenity],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl border border-border bg-card p-4">
                  <dt className="text-xs uppercase tracking-wide text-subtle">{k}</dt>

                  <dd className="mt-1 font-medium text-foreground">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <aside className="h-fit rounded-2xl border border-border bg-card p-6">
            {property.isTranchi ? (
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Reported source price
              </p>
            ) : null}
            {property.priceUsd > 0 ? (
              <DiscountedPrice
                price={property.priceUsd}
                format={formatUsd}
                originalClassName="text-sm text-muted-foreground"
                discountedClassName="text-3xl font-bold text-primary-light"
              />
            ) : (
              <p className="text-3xl font-bold text-foreground">Price unavailable</p>
            )}

            {property.isTranchi ? (
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Source data does not confirm current availability or acquisition terms. Verify the
                price and listing directly before making a decision.
              </p>
            ) : null}

            {property.priceJpy != null && (
              <DiscountedPrice
                price={property.priceJpy}
                format={formatJpy}
                className="mt-2"
                originalClassName="text-xs text-muted-foreground"
                discountedClassName="text-sm font-bold text-primary-light"
              />
            )}

            {property.isTranchi && property.sourceUrl ? (
              <Button asChild className="mt-6 w-full" size="lg">
                <a href={property.sourceUrl} target="_blank" rel="noreferrer noopener">
                  View original listing
                </a>
              </Button>
            ) : property.isTranchi ? (
              <p className="mt-6 rounded-lg bg-elevated p-3 text-sm text-muted-foreground">
                Original source listing URL was not included in the supplied data.
              </p>
            ) : (
              <Button asChild className="mt-6 w-full" size="lg">
                <Link to="/consult">Enquire via partner</Link>
              </Button>
            )}

            {!property.isTranchi ? (
              <Button asChild variant="outline" className="mt-3 w-full">
                <Link to="/saved">Save this property</Link>
              </Button>
            ) : null}
            {!new Set([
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
            ]).has(property.regionSlug) ? (
              <NegotiationButton
                propertyId={property.id}
                title={property.title || property.location}
                listingPrice={property.priceUsd > 0 ? property.priceUsd : null}
                type="sale"
              />
            ) : null}
          </aside>
        </div>
      </PageShell>
    </>
  );
}
