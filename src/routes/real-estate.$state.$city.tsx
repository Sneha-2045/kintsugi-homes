import { createFileRoute, Link } from "@tanstack/react-router";
import { getRentalLocationPage } from "@/lib/rental-seo.functions";
import { stateNames } from "@/lib/us-states";
import { canonicalLink } from "@/lib/seo";

export const Route = createFileRoute("/real-estate/$state/$city")({
  loader: async ({ params }) => getRentalLocationPage({ data: { state: params.state, city: params.city } }),
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Real estate listings | Rylestate" }] };
    const { city, state } = loaderData.location;
    const fullState = stateNames[state] ?? state;
    const title = `${city}, ${fullState} Rental Properties | Rylestate`;
    return {
      meta: [
        { title },
        { name: "description", content: `Browse ${loaderData.rentals.length} current rental properties in ${city}, ${fullState}. View prices, photos, home details, and available listings on Rylestate.` },
        { property: "og:title", content: title },
        { property: "og:type", content: "website" },
      ],
      links: [canonicalLink(`/real-estate/${loaderData.location.stateSlug}/${loaderData.location.citySlug}`)],
    };
  },
  component: LocationPage,
});

function LocationPage() {
  const data = Route.useLoaderData();
  if (!data) return <main className="container-page py-16"><h1 className="text-3xl font-bold">Location listings are unavailable</h1><p className="mt-3 text-muted-foreground">We could not load current rental inventory for this location. Please try again later.</p></main>;
  const { location, rentals } = data;
  const state = stateNames[location.state] ?? location.state;
  const money = (value?: number) => value == null ? "Contact for price" : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
  return <main className="container-page py-10 md:py-16">
    <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted-foreground"><Link to="/">Home</Link> / <Link to="/us-properties">United States</Link> / {state} / {location.city}</nav>
    <h1 className="text-3xl font-bold md:text-5xl">{location.city}, {state} Real Estate</h1>
    <h2 className="mt-3 text-xl font-semibold">Homes for rent in {location.city}</h2>
    <p className="mt-3 max-w-3xl text-muted-foreground">Explore rental properties currently available in {location.city}, {state}. Compare asking rents, photos, property types, and home details. Availability and prices can change; confirm details with the listing source.</p>
    <p className="mt-2 text-sm text-muted-foreground">{rentals.length} rental {rentals.length === 1 ? "listing" : "listings"} available</p>
    {rentals.length ? <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{rentals.map((rental) => <li key={rental.zpid} className="overflow-hidden rounded-2xl border border-border bg-card">
      <Link to="/rentals/$id" params={{ id: rental.zpid }} className="block">
        {rental.imgSrc ? <img src={rental.imgSrc} alt={rental.buildingName || `Rental property in ${location.city}`} className="aspect-[4/3] w-full object-cover" loading="lazy" /> : <div className="aspect-[4/3] bg-elevated" />}
        <div className="p-5"><p className="text-xl font-semibold">{money(rental.monthlyRent ?? rental.minRent ?? rental.price)}{(rental.monthlyRent ?? rental.minRent ?? rental.price) != null ? <span className="text-sm font-normal text-muted-foreground"> / month</span> : null}</p>
          <p className="mt-2 font-medium">{rental.buildingName || rental.addressLine1 || rental.address || `${location.city}, ${state}`}</p>
          <p className="mt-1 text-sm text-muted-foreground">{[rental.city, rental.state, rental.zipCode].filter(Boolean).join(", ")}</p>
          <p className="mt-3 text-sm text-muted-foreground">{[rental.beds != null ? `${rental.beds} bd` : "", rental.bathrooms != null ? `${rental.bathrooms} ba` : "", rental.sqft != null ? `${rental.sqft.toLocaleString()} sqft` : ""].filter(Boolean).join(" · ")}</p>
        </div>
      </Link>
    </li>)}</ul> : <p className="mt-8 rounded-xl border border-border p-8 text-muted-foreground">No matching rental listings are available right now.</p>}
    <section className="mt-12"><h2 className="text-xl font-semibold">More locations</h2><p className="mt-2 text-sm text-muted-foreground">Browse additional rental markets from our current inventory.</p><a className="mt-3 inline-block text-primary-light hover:underline" href={`/properties?city=${encodeURIComponent(location.city)}&region=${encodeURIComponent(location.state)}`}>{location.city} property listings</a></section>
  </main>;
}
