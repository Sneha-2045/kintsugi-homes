import { createFileRoute, Link } from "@tanstack/react-router";
import { getRentalLocationPage } from "@/lib/rental-seo.functions";
import { stateNames } from "@/lib/us-states";
import { breadcrumbSchema, canonicalLink } from "@/lib/seo";

export const Route = createFileRoute("/real-estate/$state/$city")({
  loader: async ({ params }) => getRentalLocationPage({ data: { state: params.state, city: params.city } }),
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Real estate listings | Rylestate" }] };
    const { city, state } = loaderData.location;
    const fullState = stateNames[state] ?? state;
    const title = `${city}, ${fullState} Real Estate, Rentals and Foreclosures | Rylestate`;
    const rentals = loaderData.items.filter((item) => item.kind === "rent").length;
    const sales = loaderData.items.filter((item) => item.kind !== "rent").length;
    return {
      meta: [
        { title },
        { name: "description", content: `Browse ${rentals} rental listings and ${sales} home, foreclosure, and sale listings in ${city}, ${fullState}. View current local inventory on Rylestate.` },
        { property: "og:title", content: title },
        { property: "og:type", content: "website" },
      ],
      links: [canonicalLink(`/real-estate/${loaderData.location.stateSlug}/${loaderData.location.citySlug}`)],
      scripts: [{ type: "application/ld+json", children: JSON.stringify(breadcrumbSchema([
        { name: "Home", pathname: "/" },
        { name: "United States properties", pathname: "/us-properties" },
        { name: `${city}, ${fullState}`, pathname: `/real-estate/${loaderData.location.stateSlug}/${loaderData.location.citySlug}` },
      ])) }],
    };
  },
  component: LocationPage,
});

function LocationPage() {
  const data = Route.useLoaderData();
  if (!data) return <main className="container-page py-16"><h1 className="text-3xl font-bold">Location listings are unavailable</h1><p className="mt-3 text-muted-foreground">We could not load current real estate inventory for this location. Please try again later.</p></main>;
  const { location, items } = data;
  const state = stateNames[location.state] ?? location.state;
  const money = (value?: number) => value == null ? "Contact for price" : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
  const rentals = items.filter((item) => item.kind === "rent");
  const foreclosures = items.filter((item) => item.kind === "foreclosure");
  const homesForSale = items.filter((item) => item.kind === "sale");
  const listingSection = (title: string, entries: typeof items) => <section className="mt-10"><h2 className="text-2xl font-semibold">{title}</h2>{entries.length ? <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{entries.map((item) => <li key={`${item.kind}:${item.id}`} className="overflow-hidden rounded-2xl border border-border bg-card"><a href={item.href} className="block">{item.image ? <img src={item.image} alt={item.title} className="aspect-[4/3] w-full object-cover" loading="lazy" /> : <div className="aspect-[4/3] bg-elevated" />}<div className="p-5"><p className="text-xl font-semibold">{money(item.price)}{item.price != null && item.kind === "rent" ? <span className="text-sm font-normal text-muted-foreground"> / month</span> : null}</p><p className="mt-2 font-medium">{item.title}</p>{item.address ? <p className="mt-1 text-sm text-muted-foreground">{item.address}</p> : null}<p className="mt-3 text-xs text-muted-foreground">{[item.bedrooms != null ? `${item.bedrooms} bd` : "", item.bathrooms != null ? `${item.bathrooms} ba` : "", item.source ?? ""].filter(Boolean).join(" · ")}</p></div></a></li>)}</ul> : <p className="mt-3 text-sm text-muted-foreground">No current listings in this category.</p>}</section>;
  return <main className="container-page py-10 md:py-16">
    <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted-foreground"><Link to="/">Home</Link> / <Link to="/us-properties">United States</Link> / {state} / {location.city}</nav>
    <h1 className="text-3xl font-bold md:text-5xl">{location.city}, {state} Real Estate</h1>
    <h2 className="mt-3 text-xl font-semibold">Rental Properties, Homes for Sale, and Foreclosures in {location.city}</h2>
    <p className="mt-3 max-w-3xl text-muted-foreground">Explore current rental properties, homes for sale, and foreclosure opportunities in {location.city}, {state}. Compare listing prices, photos, property types, and home details. Availability and prices can change; confirm details with the original listing source.</p>
    <p className="mt-2 text-sm text-muted-foreground">{items.length} current listing links across rentals, homes for sale, and foreclosure opportunities</p>
    {listingSection(`Rental Properties in ${location.city}`, rentals)}
    {listingSection(`Foreclosure Homes in ${location.city}`, foreclosures)}
    {listingSection(`Homes for Sale in ${location.city}`, homesForSale)}
    <section className="mt-12"><h2 className="text-xl font-semibold">More location resources</h2><p className="mt-2 text-sm text-muted-foreground">Compare this market with current rental listings in other US cities.</p><Link className="mt-3 inline-block text-primary-light hover:underline" to="/rental-market-report">View the US rental market snapshot</Link></section>
  </main>;
}
