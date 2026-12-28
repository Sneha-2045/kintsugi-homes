import { createFileRoute, Link } from "@tanstack/react-router";
import { getRentalMarketReport } from "@/lib/rental-report.functions";
import { canonicalLink } from "@/lib/seo";

export const Route = createFileRoute("/rental-market-report")({
  loader: () => getRentalMarketReport(),
  head: () => ({ meta: [
    { title: "US Rental Market Snapshot | Rylestate" },
    { name: "description", content: "Explore a city-by-city US rental market snapshot calculated from Rylestate's current rental listing feed, with transparent sample counts and methodology." },
  ], links: [canonicalLink("/rental-market-report")] }),
  component: RentalMarketReport,
});

function money(value: number | null) {
  return value == null ? "Not enough priced listings" : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

function RentalMarketReport() {
  const report = Route.useLoaderData();
  const sourceNote = report && "sourceNote" in report && typeof report.sourceNote === "string" ? report.sourceNote : null;
  return <main className="container-page py-10 md:py-16">
    <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary-light">Rylestate data report</p>
    <h1 className="mt-2 text-3xl font-bold md:text-5xl">US Rental Market Snapshot</h1>
    <p className="mt-4 max-w-3xl leading-7 text-muted-foreground">A city-level view of asking rents in Rylestate’s current rental inventory. Use this report to compare markets and explore available homes; it is a listing snapshot, not a representative estimate of every rent in a city.</p>
    {!report ? <p className="mt-8 rounded-xl border border-border bg-card p-6 text-muted-foreground">Current rental market data is temporarily unavailable. Please check again later.</p> : <>
      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[["Active feed listings", report.listingCount.toLocaleString()], ["Cities represented", report.cityCount.toLocaleString()], ["Median listed rent", money(report.nationalMedian)], ["Priced rent sample", report.rentSampleSize.toLocaleString()]].map(([label, value]) => <div key={label} className="rounded-xl border border-border bg-card p-5"><p className="text-sm text-muted-foreground">{label}</p><p className="mt-2 text-2xl font-semibold">{value}</p></div>)}
      </section>
      <p className="mt-4 text-xs text-muted-foreground">Snapshot generated {new Date(report.generatedAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" })} UTC.</p>
      {sourceNote && <p className="mt-2 text-sm text-muted-foreground">{sourceNote}</p>}
      <section className="mt-10"><h2 className="text-2xl font-semibold">Rental listings by city</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Median asking rent uses listings with a positive monthly rent value. A city’s sample size is shown so readers can judge coverage.</p>
        <div className="mt-4 overflow-x-auto rounded-xl border border-border"><table className="w-full min-w-[620px] text-left text-sm"><thead className="bg-elevated text-muted-foreground"><tr><th className="p-3">Market</th><th className="p-3">Listings</th><th className="p-3">Median asking rent</th><th className="p-3">Priced sample</th></tr></thead><tbody>{report.markets.map((market) => <tr key={`${market.state}/${market.citySlug}`} className="border-t border-border"><td className="p-3"><Link className="font-medium text-primary-light hover:underline" to="/real-estate/$state/$city" params={{ state: market.stateSlug, city: market.citySlug }}>{market.city}, {market.state}</Link></td><td className="p-3">{market.listingCount}</td><td className="p-3">{money(market.medianRent)}</td><td className="p-3">{market.rentSampleSize}</td></tr>)}</tbody></table></div>
      </section>
      <section className="mt-10 rounded-xl border border-border bg-card p-5"><h2 className="text-lg font-semibold">Methodology and limitations</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">This snapshot is calculated from Rylestate’s connected US rental listing feed at page load. Listings are grouped by the city and state supplied by the source. Median rent is the middle positive asking-rent value after sorting; listings with no valid price are excluded from the rent sample. Coverage reflects the current feed and can vary by city. Listings may be duplicated across source updates, unavailable properties can remain briefly, and rents can change. This report is not an appraisal or a complete measure of local market rent.</p><p className="mt-3 text-sm text-muted-foreground">Browse <Link className="text-primary-light hover:underline" to="/properties">available homes and rentals</Link> or read our <Link className="text-primary-light hover:underline" to="/articles">property guides</Link>.</p></section>
    </>}
  </main>;
}
