import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowDownToLine, Copy, Plus, Search, Trash2 } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/common/Button";
import { PageShell } from "@/components/layout/PageShell";
import { SavedScenarios } from "@/components/tools/SavedScenarios";
import {
  calculateComparisonMetrics,
  formatMoney,
  formatPercent,
  supportedCurrencies,
  type ComparisonInput,
  type CurrencyCode,
} from "@/lib/investment-calculators";

const blankProperty = (number: number): ComparisonInput => ({
  name: `Property ${number}`,
  currency: "USD",
});
type Listing = {
  id: string;
  sourceUrl?: string | null;
  title?: string;
  location?: string;
  city?: string | null;
  state?: string | null;
  address?: string | null;
  propertyType?: string | null;
  bedrooms?: number | null;
  bathrooms?: number | null;
  areaSqft?: number | null;
  price?: number | null;
  currency?: CurrencyCode;
  images?: Array<string | { url?: string }>;
};
const textFields = ["name", "address", "propertyType"] as const;
const numericFields: Array<[keyof ComparisonInput, string, string?]> = [
  ["purchasePrice", "Purchase price"],
  ["monthlyRent", "Monthly rent"],
  ["bedrooms", "Bedrooms"],
  ["bathrooms", "Bathrooms"],
  ["squareFeet", "Square feet"],
  ["annualTaxes", "Annual taxes"],
  ["annualInsurance", "Annual insurance"],
  ["annualMaintenance", "Annual maintenance"],
  ["annualHoa", "Annual HOA"],
  ["annualManagement", "Annual management"],
  ["appreciationPercent", "Annual appreciation %"],
  ["downPayment", "Down payment"],
];

export function PropertyComparisonTool() {
  const [properties, setProperties] = useState<ComparisonInput[]>([blankProperty(1)]);
  const [category, setCategory] = useState<"sale" | "rent">("sale");
  const [search, setSearch] = useState("");
  const [matches, setMatches] = useState<Listing[]>([]);
  const [searching, setSearching] = useState(false);
  const [message, setMessage] = useState("");
  const [interest, setInterest] = useState("6.5");
  const [years, setYears] = useState("30");
  const [scenarioRevision, setScenarioRevision] = useState(0);
  useEffect(() => {
    try {
      const encoded = new URLSearchParams(window.location.search).get("compare");
      if (!encoded) return;
      const parsed = JSON.parse(decodeURIComponent(escape(atob(encoded)))) as unknown;
      if (Array.isArray(parsed))
        setProperties(
          parsed
            .filter(
              (item): item is ComparisonInput =>
                item &&
                typeof item === "object" &&
                typeof item.name === "string" &&
                supportedCurrencies.includes(item.currency),
            )
            .slice(0, 4),
        );
    } catch {
      setMessage("This shared comparison link could not be read.");
    }
  }, []);
  const metrics = useMemo<Array<ReturnType<typeof calculateComparisonMetrics>>>(
    () =>
      properties.map((property) => {
        try {
          return calculateComparisonMetrics(property, Number(interest), Number(years));
        } catch {
          return {} as ReturnType<typeof calculateComparisonMetrics>;
        }
      }),
    [properties, interest, years],
  );
  function update(index: number, key: keyof ComparisonInput, value: string) {
    setProperties((current) =>
      current.map((property, i) =>
        i === index
          ? {
              ...property,
              [key]:
                key === "currency"
                  ? value
                  : textFields.includes(key as (typeof textFields)[number])
                    ? value
                    : value.trim() === ""
                      ? undefined
                      : Number(value),
            }
          : property,
      ),
    );
  }
  async function findListings() {
    if (!search.trim()) {
      setMessage("Enter a city, state, or property keyword to search the Rylestate inventory.");
      return;
    }
    setSearching(true);
    setMessage("");
    try {
      const params = new URLSearchParams({
        listingType: category === "rent" ? "rent" : "sale",
        q: search.trim(),
        country: "United States",
        limit: "12",
      });
      const response = await fetch(`/api/properties/search?${params}`);
      const body = (await response.json()) as { properties?: Listing[]; error?: string };
      if (!response.ok) throw new Error(body.error ?? "Property search failed.");
      setMatches(body.properties ?? []);
      if (!body.properties?.length)
        setMessage("No matching MongoDB listings were found. You can add properties manually.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Property search failed.");
    } finally {
      setSearching(false);
    }
  }
  function addListing(listing: Listing) {
    if (properties.length >= 4) {
      setMessage("Compare up to four properties at a time.");
      return;
    }
    const address =
      listing.location ??
      listing.address ??
      [listing.city, listing.state].filter(Boolean).join(", ");
    const rent = category === "rent";
    const firstImage = listing.images?.[0];
    const property: ComparisonInput = {
      name: listing.title ?? address ?? listing.propertyType ?? `Rylestate listing ${listing.id}`,
      address,
      ...(rent
        ? { monthlyRent: listing.price ?? undefined }
        : { purchasePrice: listing.price ?? undefined }),
      bedrooms: listing.bedrooms ?? undefined,
      bathrooms: listing.bathrooms ?? undefined,
      squareFeet: listing.areaSqft ?? undefined,
      propertyType: listing.propertyType ?? undefined,
      image: typeof firstImage === "string" ? firstImage : firstImage?.url,
      listingId: listing.id,
      sourceUrl: listing.sourceUrl ?? undefined,
      currency: listing.currency ?? "USD",
    };
    setProperties((current) => [...current, property]);
    setMessage("Added listing. Enter any additional expense data to calculate net estimates.");
  }
  async function share() {
    const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(properties))));
    const url = new URL(window.location.href);
    url.searchParams.set("compare", encoded);
    try {
      await navigator.clipboard.writeText(url.toString());
      setMessage(
        "Share link copied. It contains the comparison inputs in the URL; no account is needed.",
      );
    } catch {
      setMessage(
        "Clipboard access is unavailable in this browser. Copy the URL from the address bar to share.",
      );
    }
  }
  const money = (value: number | undefined, currency: CurrencyCode) => formatMoney(value, currency);
  const tableRows: Array<
    [
      string,
      (p: ComparisonInput, m: ReturnType<typeof calculateComparisonMetrics>) => string,
      (m: ReturnType<typeof calculateComparisonMetrics>) => number | undefined,
      boolean,
    ]
  > = [
    ["Purchase price", (p) => money(p.purchasePrice, p.currency), (m) => m.purchasePrice, false],
    ["Monthly rental income", (p) => money(p.monthlyRent, p.currency), (m) => m.annualRent, true],
    ["Property type", (p) => p.propertyType ?? "Not available", () => undefined, false],
    [
      "Bedrooms / bathrooms",
      (p) => `${p.bedrooms ?? "—"} / ${p.bathrooms ?? "—"}`,
      (m) => m.squareFeet,
      false,
    ],
    [
      "Property size",
      (p) => (p.squareFeet == null ? "Not available" : `${p.squareFeet.toLocaleString()} sq ft`),
      () => undefined,
      true,
    ],
    ["Annual property tax", (p) => money(p.annualTaxes, p.currency), (m) => m.annualTaxes, false],
    ["Annual HOA fees", (p) => money(p.annualHoa, p.currency), (m) => m.annualHoa, false],
    ["Gross rental yield", (_, m) => formatPercent(m.grossYield), (m) => m.grossYield, true],
    ["Net rental yield", (_, m) => formatPercent(m.netYield), (m) => m.netYield, true],
    [
      "Estimated annual expenses",
      (_, m) => money(m.annualExpenses, _.currency),
      (m) => m.annualExpenses,
      false,
    ],
    [
      "Estimated annual cash flow",
      (_, m) => money(m.annualCashFlow, _.currency),
      (m) => m.annualCashFlow,
      true,
    ],
    [
      "Price per square foot",
      (_, m) =>
        m.pricePerSquareFoot == null ? "Not available" : money(m.pricePerSquareFoot, _.currency),
      (m) => m.pricePerSquareFoot,
      false,
    ],
    ["Down payment", (p, m) => money(m.downPayment, p.currency), (m) => m.downPayment, false],
    [
      "Estimated monthly mortgage",
      (p, m) => money(m.estimatedMortgagePayment, p.currency),
      (m) => m.estimatedMortgagePayment,
      false,
    ],
    [
      "Estimated annualized cash-on-cash return",
      (_, m) => formatPercent(m.annualizedInvestmentReturn),
      (m) => m.annualizedInvestmentReturn,
      true,
    ],
    ["Cap rate", (_, m) => formatPercent(m.capRate), (m) => m.capRate, true],
  ];
  function bestIndex(valuesForMetric: Array<number | undefined>, preferHigh: boolean) {
    if (
      properties.length < 2 ||
      new Set(properties.map((property) => property.currency)).size !== 1
    )
      return -1;
    const available = valuesForMetric
      .map((value, index) => ({ value, index }))
      .filter(
        (item): item is { value: number; index: number } =>
          item.value != null && Number.isFinite(item.value),
      );
    if (available.length < 2) return -1;
    const target = available.reduce(
      (best, item) => (preferHigh ? Math.max(best, item.value) : Math.min(best, item.value)),
      available[0]!.value,
    );
    return available.find((item) => item.value === target)?.index ?? -1;
  }
  return (
    <PageShell
      title="Property Comparison Tool"
      description="Compare up to four Rylestate listings or manually entered properties side by side. Missing figures stay marked as unavailable."
    >
      <nav aria-label="Breadcrumb" className="mb-5 text-sm text-muted-foreground">
        <Link to="/">Home</Link> / <Link to="/tools">Tools & Calculators</Link> /{" "}
        <span aria-current="page">Property comparison</span>
      </nav>
      <section className="comparison-print-hide mb-6 rounded-3xl border border-border bg-card p-5 sm:p-7">
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-sm font-medium">
            Listing type
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value as "sale" | "rent")}
              className="mt-1 block min-h-11 rounded-xl border border-border bg-background px-3"
            >
              <option value="sale">For sale</option>
              <option value="rent">For rent</option>
            </select>
          </label>
          <label className="min-w-60 flex-1 text-sm font-medium">
            Search MongoDB properties
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") void findListings();
              }}
              placeholder="City, state, or keyword"
              className="mt-1 block min-h-11 w-full rounded-xl border border-border bg-background px-3"
            />
          </label>
          <Button disabled={searching} onClick={() => void findListings()}>
            <Search className="h-4 w-4" />
            {searching ? "Searching…" : "Search listings"}
          </Button>
          {properties.length < 4 ? (
            <Button
              variant="outline"
              onClick={() =>
                setProperties((current) => [...current, blankProperty(current.length + 1)])
              }
            >
              <Plus className="h-4 w-4" />
              Add manual property
            </Button>
          ) : null}
        </div>
        {message ? (
          <p role="status" className="mt-3 text-sm text-muted-foreground">
            {message}
          </p>
        ) : null}
        {matches.length ? (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {matches.map((listing) => {
              const first = listing.images?.[0];
              const image = typeof first === "string" ? first : first?.url;
              return (
                <article
                  key={listing.id}
                  className="flex items-center gap-3 rounded-xl border border-border p-3"
                >
                  {image ? (
                    <img src={image} alt="" className="h-14 w-16 rounded-lg object-cover" />
                  ) : (
                    <div className="grid h-14 w-16 place-items-center rounded-lg bg-muted">
                      Home
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {listing.title ??
                        listing.location ??
                        listing.propertyType ??
                        "Rylestate property"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatMoney(listing.price ?? undefined, listing.currency ?? "USD")} ·{" "}
                      {listing.bedrooms ?? "—"} bed
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={
                      properties.some((property) => property.listingId === listing.id) ||
                      properties.length >= 4
                    }
                    onClick={() => addListing(listing)}
                  >
                    Add
                  </Button>
                </article>
              );
            })}
          </div>
        ) : null}
      </section>
      <section className="grid gap-4 lg:grid-cols-2">
        {properties.map((property, index) => (
          <article key={index} className="rounded-2xl border border-border bg-card p-5">
            <header className="mb-4 flex items-center justify-between">
              <h2 className="font-semibold">Property {index + 1}</h2>
              <div className="flex items-center gap-2">
                <select
                  aria-label={`Currency for property ${index + 1}`}
                  className="min-h-9 rounded-lg border border-border bg-background px-2 text-sm"
                  value={property.currency}
                  onChange={(event) => update(index, "currency", event.target.value)}
                >
                  {supportedCurrencies.map((currency) => (
                    <option key={currency}>{currency}</option>
                  ))}
                </select>
                {properties.length > 1 ? (
                  <button
                    aria-label={`Remove property ${index + 1}`}
                    onClick={() =>
                      setProperties((current) => current.filter((_, i) => i !== index))
                    }
                    className="rounded-lg p-2 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                ) : null}
              </div>
            </header>
            {property.image ? (
              <img
                src={property.image}
                alt=""
                className="mb-4 h-32 w-full rounded-xl object-cover"
              />
            ) : null}
            <div className="grid gap-3 sm:grid-cols-2">
              {textFields.map((key) => (
                <label className="text-xs font-medium" key={key}>
                  {key === "name"
                    ? "Property name"
                    : key === "address"
                      ? "Address"
                      : "Property type"}
                  <input
                    className="mt-1 min-h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                    value={property[key] ?? ""}
                    onChange={(event) => update(index, key, event.target.value)}
                  />
                </label>
              ))}
              {numericFields.map(([key, label]) => (
                <label className="text-xs font-medium" key={key}>
                  {label}
                  <input
                    type="number"
                    inputMode="decimal"
                    min={key === "appreciationPercent" ? -100 : 0}
                    max="1000000000000"
                    step="0.01"
                    className="mt-1 min-h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                    value={(property[key] as number | undefined) ?? ""}
                    onChange={(event) => update(index, key, event.target.value)}
                  />
                </label>
              ))}
            </div>
          </article>
        ))}
      </section>
      <section className="mt-6 rounded-2xl border border-border bg-card p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium">
            Illustrative mortgage interest rate (%)
            <input
              type="number"
              min="0"
              max="100"
              step="0.1"
              className="mt-1 block min-h-10 w-full rounded-lg border border-border bg-background px-3"
              value={interest}
              onChange={(event) => setInterest(event.target.value)}
            />
          </label>
          <label className="text-sm font-medium">
            Mortgage term (years)
            <select
              className="mt-1 block min-h-10 w-full rounded-lg border border-border bg-background px-3"
              value={years}
              onChange={(event) => setYears(event.target.value)}
            >
              {[10, 15, 20, 25, 30].map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Mortgage payments are illustrative and require a purchase price and down payment. Best
          values are highlighted only when at least two properties have complete comparable data and
          use the same currency.
        </p>
        <SavedScenarios
          key={scenarioRevision}
          calculatorType="property-comparison"
          inputs={{ properties, interest, years }}
          currency="USD"
          onRestore={(inputs) => {
            const restored = inputs["properties"];
            if (Array.isArray(restored))
              setProperties(
                restored
                  .filter(
                    (item): item is ComparisonInput =>
                      !!item &&
                      typeof item === "object" &&
                      typeof (item as ComparisonInput).name === "string" &&
                      supportedCurrencies.includes((item as ComparisonInput).currency),
                  )
                  .slice(0, 4),
              );
            if (typeof inputs["interest"] === "string") setInterest(inputs["interest"]);
            if (typeof inputs["years"] === "string") setYears(inputs["years"]);
          }}
        />
      </section>
      <section className="comparison-scroll mt-6 overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr>
              <th className="border-b border-border p-4">Metric</th>
              {properties.map((property, index) => (
                <th key={index} className="border-b border-border p-4">
                  {property.listingId ? (
                    <Link
                      to="/properties/$id"
                      params={{ id: property.listingId }}
                      className="underline underline-offset-2"
                    >
                      {property.name || `Property ${index + 1}`}
                    </Link>
                  ) : property.sourceUrl ? (
                    <a
                      href={property.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="underline underline-offset-2"
                    >
                      {property.name || `Property ${index + 1}`}
                    </a>
                  ) : (
                    property.name || `Property ${index + 1}`
                  )}
                  <span className="mt-1 block text-xs font-normal text-muted-foreground">
                    {property.address || "Address not available"}
                  </span>
                  <span className="block text-xs font-normal text-muted-foreground">
                    {property.currency}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tableRows.map(([label, getValue, getMetric, preferHigh]) => {
              const best = bestIndex(metrics.map(getMetric), preferHigh);
              return (
                <tr key={label} className="border-b border-border/60">
                  <th className="p-4 font-medium">{label}</th>
                  {properties.map((property, index) => (
                    <td
                      key={index}
                      className={`p-4 tabular-nums ${best === index ? "bg-emerald-500/10 font-semibold text-emerald-800 dark:text-emerald-300" : ""}`}
                    >
                      {getValue(property, metrics[index]!)}
                      {best === index ? <span className="ml-2 text-xs">Best</span> : null}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
      <section className="mt-6 rounded-2xl border border-border bg-card p-5">
        <h2 className="font-semibold">Rental yield comparison</h2>
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={properties.map((property, index) => ({
                name: property.name || `Property ${index + 1}`,
                gross: metrics[index]?.grossYield ?? null,
                net: metrics[index]?.netYield ?? null,
              }))}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis unit="%" />
              <Tooltip
                formatter={(value) =>
                  value == null ? "Not available" : `${Number(value).toFixed(2)}%`
                }
              />
              <Legend />
              <Bar dataKey="gross" name="Gross yield" fill="#b08b43" />
              <Bar dataKey="net" name="Net yield" fill="#132336" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
      <div className="comparison-print-hide my-5 flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => window.print()}>
          <ArrowDownToLine className="h-4 w-4" />
          Print / save as PDF
        </Button>
        <Button variant="outline" onClick={() => void share()}>
          <Copy className="h-4 w-4" />
          Copy share link
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            setProperties([blankProperty(1)]);
            setMatches([]);
            setMessage("");
            setScenarioRevision((value) => value + 1);
          }}
        >
          <Trash2 className="h-4 w-4" />
          Clear comparison
        </Button>
      </div>
      <section className="rounded-xl border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
        <h2 className="font-semibold text-foreground">How to read this comparison</h2>
        <p className="mt-1">
          Net yield, cap rate, and annual cash flow require purchase price, rent, and every listed
          annual operating expense. Blank figures show as “Not available.” Mortgage estimates use
          the down payment and financing assumptions entered above. Rental income and expense inputs
          are estimates when listing records do not provide them.
        </p>
        <p className="mt-3">
          These calculations are estimates for informational purposes only and do not constitute
          financial, mortgage, tax, or investment advice.
        </p>
      </section>
    </PageShell>
  );
}
