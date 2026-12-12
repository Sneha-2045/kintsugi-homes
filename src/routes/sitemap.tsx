import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, Building2, Compass, FileText, MapPin } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { propertyCategories, properties } from "@/data/properties";
import { usListings } from "@/data/us-listings";
import { regions } from "@/data/regions";
import { prefectures } from "@/data/prefectures";
import { blogPosts } from "@/data/blog-posts";
import { bulkListings } from "@/data/bulk-listings";
import { moreProperties } from "@/data/more-properties";
import { getUsLocationDirectory } from "@/lib/rental-seo.functions";
import { stateNames } from "@/lib/us-states";

export const Route = createFileRoute("/sitemap")({
  head: () => ({ meta: [{ name: "robots", content: "noindex,follow" }] }),
  loader: () => getUsLocationDirectory(),
  component: SitemapPage,
});

type SitemapLink = { label: string; href: string };

function LinkGroup({
  title,
  description,
  icon: Icon,
  links,
}: {
  title: string;
  description: string;
  icon: typeof Building2;
  links: SitemapLink[];
}) {
  return (
    <section className="rounded-2xl border border-border bg-card p-6 md:p-7">
      <div className="mb-5 flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary-light">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-lg font-semibold text-foreground">{title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      {links.length ? (
        <ul className="grid gap-2 sm:grid-cols-2">
          {links.map((link) => (
            <li key={`${link.href}-${link.label}`}>
              <a
                href={link.href}
                className="group flex min-h-10 items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-elevated hover:text-primary-light"
              >
                <span>{link.label}</span>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
                  aria-hidden="true"
                />
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">No listings are currently available.</p>
      )}
    </section>
  );
}

function SitemapPage() {
  const locations = Route.useLoaderData();
  const demoJapanIds = new Set([
    ...bulkListings.map((property) => property.id),
    ...moreProperties.map((property) => property.id),
  ]);
  const japanListingLinks = properties
    .filter((property) => property.sourceUrl && !demoJapanIds.has(property.id))
    .map((property) => ({
      label: property.title,
      href: `/property/${encodeURIComponent(property.id)}`,
    }));
  const usListingLinks = usListings
    .filter((property) => property.sourceUrl && property.lastCheckedAt)
    .map((property) => ({
      label: property.title,
      href: `/property/${encodeURIComponent(property.id)}`,
    }));
  const locationGroups = new Map<string, SitemapLink[]>();
  for (const location of locations) {
    const state = stateNames[location.state] ?? location.state;
    const href = `/real-estate/${location.stateSlug}/${location.citySlug}`;
    const links = locationGroups.get(location.state) ?? [];
    links.push({ label: `${location.city} Real Estate`, href });
    if (location.rentalCount) links.push({ label: `${location.city} Rental Properties`, href });
    if (location.foreclosureCount)
      links.push({ label: `${location.city} Foreclosure Homes`, href });
    if (location.saleCount) links.push({ label: `${location.city} Homes for Sale`, href });
    locationGroups.set(location.state, links);
  }

  return (
    <PageShell
      title="Explore the site"
      description="A guide to the property listings, locations, resources and key pages on Real Estate."
    >
      <section className="mb-7 rounded-2xl border border-border bg-card p-6">
        <h2 className="text-xl font-semibold">Browse US real estate by location</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
          Explore cities with available rental, foreclosure, and home-sale inventory from
          Rylestate’s connected listing feeds and active property records. Listings and availability
          vary by source.
        </p>
      </section>
      <div className="grid grid-cols-1 gap-5">
        <LinkGroup
          title="Main pages"
          description="Start browsing or learn more about the service."
          icon={Compass}
          links={[
            { label: "Home", href: "/" },
            { label: "Search properties", href: "/search" },
            { label: "Map view", href: "/map" },
            { label: "Consult an expert", href: "/consult" },
            { label: "Pricing", href: "/pricing" },
            { label: "Sign in", href: "/login" },
            { label: "Saved properties", href: "/saved" },
            { label: "Articles and guides", href: "/articles" },
          ]}
        />
        <LinkGroup
          title="Tools and calculators"
          description="Free calculators for property investors, landlords, renters, and buyers."
          icon={FileText}
          links={[
            { label: "Free real estate investment tools", href: "/tools" },
            { label: "Rental yield calculator", href: "/tools/rental-yield-calculator" },
            { label: "Property ROI calculator", href: "/tools/property-roi-calculator" },
            { label: "Mortgage calculator", href: "/tools/mortgage-calculator" },
            { label: "Mortgage rates", href: "/mortgage-rates" },
            {
              label: "Rental affordability calculator",
              href: "/tools/rental-affordability-calculator",
            },
            { label: "Property comparison tool", href: "/tools/property-comparison" },
            {
              label: "Investment cash flow calculator",
              href: "/tools/investment-cash-flow-calculator",
            },
          ]}
        />
        <LinkGroup
          title="Properties by country"
          description="Browse available properties in each market."
          icon={Building2}
          links={[
            { label: "🇺🇸 United States properties", href: "/us-properties" },
            { label: "🇯🇵 Japan properties", href: "/japan-properties" },
            ...propertyCategories
              .filter((category) => category.count > 0)
              .map((category) => ({
                label: `${category.title} in Japan`,
                href: `/category/${encodeURIComponent(category.slug)}`,
              })),
          ]}
        />
        <LinkGroup
          title="Japan regions"
          description="Explore Japanese property by region and prefecture."
          icon={MapPin}
          links={[
            ...regions
              .filter((region) => region.count > 0)
              .map((region) => ({
                label: `${region.name} region`,
                href: `/region/${encodeURIComponent(region.slug)}`,
              })),
            ...prefectures
              .filter((prefecture) => prefecture.count > 0)
              .map((prefecture) => ({
                label: `${prefecture.name} Prefecture`,
                href: `/prefecture/${encodeURIComponent(prefecture.slug)}`,
              })),
          ]}
        />
        <LinkGroup
          title="Guides and articles"
          description="Browse practical US housing guides and articles."
          icon={FileText}
          links={[
            ...blogPosts.map((post) => ({
              label: post.title,
              href: `/articles/${encodeURIComponent(post.slug)}`,
            })),
          ]}
        />
        {japanListingLinks.length > 0 ? (
          <LinkGroup
            title="Japan property listings"
            description={`${japanListingLinks.length} source-backed listings`}
            icon={Building2}
            links={japanListingLinks}
          />
        ) : null}
        <LinkGroup
          title="US property listings"
          description={`${usListingLinks.length} source-backed listings`}
          icon={Building2}
          links={usListingLinks}
        />
        {[...locationGroups.entries()].map(([state, links]) => (
          <LinkGroup
            key={state}
            title={`${stateNames[state] ?? state} real estate`}
            description="Browse inventory-backed rental, foreclosure, and home listing pages."
            icon={MapPin}
            links={links}
          />
        ))}
      </div>
      <p className="mt-8 text-sm text-muted-foreground">
        Search engines can use the{" "}
        <a href="/sitemap.xml" className="font-medium text-primary-light hover:underline">
          XML sitemap
        </a>
        .
      </p>
    </PageShell>
  );
}
