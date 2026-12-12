import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Calculator,
  CalendarDays,
  Info,
  Landmark,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { canonicalLink } from "@/lib/seo";
import { api, ApiError } from "@/lib/api";

type CurrentResponse = {
  available: boolean;
  rates: { date: string; frm30: number; frm15: number; fetchedAt: string } | null;
  previous: { date: string; frm30: number; frm15: number } | null;
  stale?: boolean;
  warning?: string;
};
type HistoryResponse = {
  available: boolean;
  period: string;
  rates: { date: string; frm30: number; frm15: number }[];
  note?: string | null;
};
type MortgageResult = {
  loanPrincipal: number;
  principalAndInterest: number;
  totalMonthlyPayment: number;
  totalInterest: number;
  totalRepayment: number;
};
type Scenario = { termYears: number; annualInterestPercent: number } & MortgageResult;

const json = async <T,>(url: string, init?: RequestInit): Promise<T> => {
  try {
    return await api<T>(url, init);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404)
      throw new Error(
        `The connected API server returned 404 for ${url}. It is pointing to a service or deployment without the mortgage rates route. Check that Vercel targets the Render service running commit 3abd245 or later, on branch main, with start command npm run start:node.`,
      );
    if (error instanceof ApiError)
      throw new Error(`Mortgage rates API returned HTTP ${error.status}: ${error.message}`);
    throw error;
  }
};
const money = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
const date = (value?: string | null) =>
  value
    ? new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" }).format(
        new Date(`${value.slice(0, 10)}T00:00:00Z`),
      )
    : "Not available";
const periods = [
  { id: "1m", label: "1 month" },
  { id: "3m", label: "3 months" },
  { id: "6m", label: "6 months" },
  { id: "1y", label: "1 year" },
  { id: "5y", label: "5 years" },
] as const;

export const Route = createFileRoute("/mortgage-rates")({
  head: () => ({
    meta: [
      { title: "Today's Mortgage Rates: 15-Year & 30-Year Fixed | Rylestate" },
      {
        name: "description",
        content:
          "View published 15-year and 30-year fixed mortgage rates, compare estimated payments, explore verified rate history, and use Rylestate's mortgage calculator.",
      },
      { property: "og:title", content: "Mortgage Rates & Payment Calculator | Rylestate" },
      {
        property: "og:description",
        content:
          "Compare published fixed mortgage rates and estimate monthly payments with Rylestate.",
      },
      { name: "robots", content: "index,follow" },
    ],
    links: [canonicalLink("/mortgage-rates")],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [
            {
              "@type": "Question",
              name: "How often are the rates updated?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Rylestate refreshes the provider data on a daily schedule when API_NINJAS_KEY is configured. The publication date displayed with the rate is the date returned by the data provider.",
              },
            },
            {
              "@type": "Question",
              name: "Why might the chart be unavailable?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Historical date-range requests depend on the API Ninjas subscription. If the provider rejects range access, Rylestate reports that limitation and does not invent historical values.",
              },
            },
            {
              "@type": "Question",
              name: "Are these rates guaranteed offers?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "No. They are published market averages for reference. A lender provides individualized quotes and determines eligibility, APR, fees, and final terms.",
              },
            },
          ],
        }),
      },
    ],
  }),
  component: MortgageRatesPage,
});

function MortgageRatesPage() {
  const [period, setPeriod] = useState<(typeof periods)[number]["id"]>("1y");
  const [price, setPrice] = useState("400000");
  const [down, setDown] = useState("80000");
  const [rateOverride, setRateOverride] = useState("");
  const [taxes, setTaxes] = useState("4800");
  const [insurance, setInsurance] = useState("1800");
  const [hoa, setHoa] = useState("0");
  const currentQuery = useQuery({
    queryKey: ["mortgage-rates", "current"],
    queryFn: () => json<CurrentResponse>("/api/mortgage-rates/current"),
    staleTime: 5 * 60_000,
    retry: 1,
  });
  const refetchCurrent = currentQuery.refetch;
  const historyQuery = useQuery({
    queryKey: ["mortgage-rates", "history", period],
    queryFn: () => json<HistoryResponse>(`/api/mortgage-rates/history?period=${period}`),
    staleTime: 60 * 60_000,
    retry: false,
  });
  const deltaRefreshDate = useRef<string | null>(null);
  const compare = useMutation({
    mutationFn: () =>
      json<{ publishedDate: string; scenarios: Scenario[] }>(
        `/api/mortgage-rates/compare?propertyPrice=${encodeURIComponent(price)}&downPayment=${encodeURIComponent(down)}`,
      ),
  });
  const calculate = useMutation({
    mutationFn: (loanTerm: 15 | 30) =>
      json<{
        result: MortgageResult;
        rateSource: string;
        publishedDate: string | null;
        loanTerm: number;
      }>("/api/mortgage-rates/calculate", {
        method: "POST",
        body: JSON.stringify({
          propertyPrice: Number(price),
          downPayment: Number(down),
          annualPropertyTaxes: Number(taxes) || 0,
          annualInsurance: Number(insurance) || 0,
          monthlyHoa: Number(hoa) || 0,
          ...(rateOverride.trim() ? { interestRate: Number(rateOverride) } : {}),
          loanTerm,
        }),
      }),
  });
  const current = currentQuery.data;
  const rates = current?.rates;
  const chartRows = historyQuery.data?.rates ?? [];
  const chartData = chartRows.map((row) => ({ ...row, label: date(row.date) }));
  const priceValid = Number(price) > 0 && Number(down) >= 0 && Number(down) <= Number(price);
  const rateOverrideValid =
    rateOverride.trim() !== "" &&
    Number.isFinite(Number(rateOverride)) &&
    Number(rateOverride) >= 0 &&
    Number(rateOverride) <= 100;
  const calculatorReady = priceValid && (rateOverride.trim() ? rateOverrideValid : Boolean(rates));

  useEffect(() => {
    if (
      historyQuery.isSuccess &&
      rates &&
      !current?.previous &&
      deltaRefreshDate.current !== rates.date
    ) {
      deltaRefreshDate.current = rates.date;
      void refetchCurrent();
    }
  }, [current?.previous, historyQuery.isSuccess, rates, refetchCurrent]);

  const delta = (key: "frm30" | "frm15") =>
    current?.previous && rates ? Number((rates[key] - current.previous[key]).toFixed(2)) : null;
  const rateCard = (
    title: string,
    value: number | undefined,
    change: number | null,
    term: 15 | 30,
  ) => (
    <article
      key={term}
      className="rounded-2xl border border-slate-700 bg-slate-900/75 p-6 shadow-xl shadow-black/10 sm:p-8"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-blue-300">{title}</p>
          <p className="mt-4 text-5xl font-bold tracking-tight text-white sm:text-6xl">
            {value == null ? "—" : `${value.toFixed(2)}%`}
          </p>
        </div>
        <span className="rounded-xl bg-blue-500/10 p-3 text-blue-300">
          <Landmark aria-hidden="true" />
        </span>
      </div>
      <div className="mt-6 flex min-h-12 flex-wrap items-center justify-between gap-3 border-t border-slate-700 pt-4 text-sm text-slate-300">
        <span>
          {change === null ? (
            "Change unavailable"
          ) : (
            <span
              className={`inline-flex items-center gap-1 ${change > 0 ? "text-rose-300" : change < 0 ? "text-emerald-300" : "text-slate-300"}`}
            >
              {change > 0 ? (
                <ArrowUpRight size={16} />
              ) : change < 0 ? (
                <ArrowDownRight size={16} />
              ) : null}
              {change > 0 ? "+" : ""}
              {change.toFixed(2)} percentage points vs prior publication
            </span>
          )}
        </span>
        <button
          onClick={() => {
            document.getElementById("payment-calculator")?.scrollIntoView({ behavior: "smooth" });
            calculate.mutate(term);
          }}
          className="font-semibold text-blue-300 hover:text-blue-200"
        >
          Estimate payment <ArrowRight className="ml-1 inline" size={16} />
        </button>
      </div>
    </article>
  );

  return (
    <main className="min-h-screen bg-[#091322] text-slate-100">
      <div className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-8 text-sm text-slate-400">
          <Link to="/" className="hover:text-white">
            Home
          </Link>
          <span className="mx-2">/</span>
          <span className="text-slate-200">Mortgage rates</span>
        </nav>
        <header className="mb-9 grid gap-7 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.24em] text-amber-300">
              Rylestate market data
            </p>
            <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Mortgage rates, made easier to compare
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">
              See the latest published 15-year and 30-year fixed averages, explore verified history,
              and estimate what a home loan could cost.
            </p>
          </div>
          <div className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-slate-300">
            <CalendarDays className="mr-2 inline h-4 w-4 text-blue-300" />
            Published {date(rates?.date)}
            {current?.stale ? <span className="ml-2 text-amber-300">· cached</span> : null}
          </div>
        </header>

        {currentQuery.isLoading ? (
          <div className="mb-6 animate-pulse rounded-xl border border-slate-700 bg-slate-900 p-6 text-slate-300">
            Loading published mortgage rates…
          </div>
        ) : currentQuery.isError ? (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-rose-900 bg-rose-950/40 p-5 text-rose-100"
          >
            {(currentQuery.error as Error).message} Please try again later; rates are never replaced
            with sample values.
          </div>
        ) : !current?.available ? (
          <div
            role="status"
            className="mb-6 rounded-xl border border-amber-700/70 bg-amber-950/30 p-5 text-amber-100"
          >
            <Info className="mr-2 inline h-5 w-5" />
            {current?.warning ?? "Published rates are temporarily unavailable."} Set the
            API_NINJAS_KEY backend secret to enable rate updates.
          </div>
        ) : null}

        {rates ? (
          <section aria-labelledby="today-heading" className="mb-16">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 id="today-heading" className="text-2xl font-bold text-white">
                  Today's published mortgage rates
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Provider publication date: {date(rates.date)} · Last retrieved:{" "}
                  {new Intl.DateTimeFormat("en-US", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  }).format(new Date(rates.fetchedAt))}
                </p>
              </div>
              <button
                onClick={() => void currentQuery.refetch()}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-600 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800"
              >
                <RefreshCw size={16} />
                Refresh
              </button>
            </div>
            {current.warning ? (
              <p
                role="status"
                className="mb-4 rounded-lg border border-amber-700/60 bg-amber-950/25 px-4 py-3 text-sm text-amber-100"
              >
                Showing the last successfully stored rates. Refresh note: {current.warning}
              </p>
            ) : null}
            <div className="grid gap-5 md:grid-cols-2">
              {rateCard("30-year fixed", rates.frm30, delta("frm30"), 30)}
              {rateCard("15-year fixed", rates.frm15, delta("frm15"), 15)}
            </div>
            <p className="mt-3 text-xs text-slate-500">
              Published average rates are reference data, not a quote or an offer. Your rate may
              differ based on lender, credit, loan details, and location.
            </p>
          </section>
        ) : null}

        <section
          aria-labelledby="compare-heading"
          className="mb-16 rounded-3xl border border-slate-700 bg-slate-900/45 p-5 sm:p-8"
        >
          <div className="mb-7">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-300">
              Side by side
            </p>
            <h2 id="compare-heading" className="mt-2 text-3xl font-bold text-white">
              Compare mortgage payments
            </h2>
            <p className="mt-2 text-slate-300">
              Use the same home price and down payment to compare today's published fixed-rate
              terms.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <label className="text-sm font-semibold text-slate-200">
              Property price
              <input
                type="number"
                min="1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="mt-2 block w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-3 text-base text-white outline-none focus:border-blue-400"
              />
            </label>
            <label className="text-sm font-semibold text-slate-200">
              Down payment
              <input
                type="number"
                min="0"
                value={down}
                onChange={(e) => setDown(e.target.value)}
                className="mt-2 block w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-3 text-base text-white outline-none focus:border-blue-400"
              />
            </label>
            <button
              disabled={!priceValid || !rates || compare.isPending}
              onClick={() => compare.mutate()}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-blue-500 px-5 font-bold text-white hover:bg-blue-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {compare.isPending ? "Calculating…" : "Compare payments"}
              <ArrowRight size={17} />
            </button>
          </div>
          {!priceValid ? (
            <p className="mt-2 text-sm text-rose-300">
              Enter a valid home price and a down payment no greater than the price.
            </p>
          ) : null}
          {compare.isError ? (
            <p role="alert" className="mt-4 text-sm text-rose-300">
              {(compare.error as Error).message}
            </p>
          ) : null}
          {compare.data ? (
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {compare.data.scenarios.map((scenario) => (
                <ScenarioCard key={scenario.termYears} scenario={scenario} />
              ))}
              <p className="text-xs text-slate-400 md:col-span-2">
                Estimates use principal and interest only. Taxes, homeowners insurance, HOA, PMI,
                and closing costs are excluded from this comparison. Rate publication:{" "}
                {date(compare.data.publishedDate)}.
              </p>
            </div>
          ) : null}
        </section>

        <section
          aria-labelledby="history-heading"
          className="mb-16 rounded-3xl border border-slate-700 bg-slate-900/60 p-5 sm:p-8"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-300">
                Published data
              </p>
              <h2 id="history-heading" className="mt-2 text-3xl font-bold text-white">
                Mortgage rate history
              </h2>
              <p className="mt-2 max-w-2xl text-slate-300">
                Historical points come from the provider's date-range endpoint. If your subscription
                does not include history, we show that status instead of drawing estimates.
              </p>
            </div>
            <div className="flex flex-wrap gap-2" aria-label="History period">
              {periods.map((item) => (
                <button
                  key={item.id}
                  aria-pressed={period === item.id}
                  onClick={() => setPeriod(item.id)}
                  className={`rounded-full border px-3 py-2 text-sm font-semibold ${period === item.id ? "border-blue-400 bg-blue-500 text-white" : "border-slate-600 text-slate-300 hover:bg-slate-800"}`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-7 min-h-[330px] rounded-xl border border-slate-700 bg-slate-950/60 p-3 sm:p-5">
            {historyQuery.isLoading ? (
              <div className="grid min-h-[290px] place-items-center text-slate-400">
                Loading published history…
              </div>
            ) : historyQuery.isError ? (
              <div
                role="alert"
                className="grid min-h-[290px] place-items-center px-6 text-center text-amber-200"
              >
                {(historyQuery.error as Error).message}
              </div>
            ) : chartData.length ? (
              <ResponsiveContainer width="100%" height={310}>
                <LineChart data={chartData} margin={{ top: 8, right: 14, left: 0, bottom: 4 }}>
                  <CartesianGrid stroke="#26364d" strokeDasharray="3 3" />
                  <XAxis dataKey="label" minTickGap={36} tick={{ fill: "#aab8cb", fontSize: 11 }} />
                  <YAxis
                    domain={([min, max]: [number, number]) => [
                      Math.floor(min - 0.5),
                      Math.ceil(max + 0.5),
                    ]}
                    tickFormatter={(value) => `${value}%`}
                    tick={{ fill: "#aab8cb", fontSize: 11 }}
                    width={52}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "#101d30",
                      borderColor: "#354761",
                      borderRadius: 12,
                      color: "#fff",
                    }}
                    formatter={(value) => [`${Number(value).toFixed(2)}%`, ""]}
                  />
                  <Legend />
                  <Line
                    name="30-year fixed"
                    type="monotone"
                    dataKey="frm30"
                    stroke="#60a5fa"
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 5 }}
                  />
                  <Line
                    name="15-year fixed"
                    type="monotone"
                    dataKey="frm15"
                    stroke="#f4c66a"
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="grid min-h-[290px] place-items-center px-6 text-center">
                <div>
                  <Info className="mx-auto mb-3 text-amber-300" size={25} />
                  <p className="font-semibold text-white">
                    {historyQuery.data?.note ??
                      "No published observations are available for this period."}
                  </p>
                  <p className="mt-2 text-sm text-slate-400">
                    This chart only plots dates returned by API Ninjas and stored by Rylestate. No
                    sample or interpolated rates are shown.
                  </p>
                </div>
              </div>
            )}
          </div>
          {historyQuery.data?.available && chartData.length ? (
            <p className="mt-3 text-xs text-slate-500">
              {chartData.length} published observations · {date(chartData[0]?.date)} to{" "}
              {date(chartData.at(-1)?.date)}
            </p>
          ) : null}
        </section>

        <section
          id="payment-calculator"
          aria-labelledby="calculator-heading"
          className="mb-16 grid gap-8 rounded-3xl border border-blue-900/80 bg-gradient-to-br from-[#10213a] to-[#0c1727] p-5 sm:p-8 lg:grid-cols-[0.8fr_1.2fr]"
        >
          <div>
            <span className="inline-flex rounded-xl bg-blue-500/15 p-3 text-blue-300">
              <Calculator />
            </span>
            <h2 id="calculator-heading" className="mt-4 text-3xl font-bold text-white">
              Personalized mortgage calculator
            </h2>
            <p className="mt-3 leading-7 text-slate-300">
              Estimate principal, interest, property tax, insurance, and HOA. Compare 15- and
              30-year options at the published rates or enter your own rate.
            </p>
            <div className="mt-5 rounded-xl border border-slate-700 bg-slate-950/50 p-4 text-sm text-slate-300">
              <ShieldCheck className="mr-2 inline text-emerald-300" size={17} />
              Planning estimate only. Lenders determine actual terms and closing costs.
            </div>
          </div>
          <div>
            <div className="grid gap-4 sm:grid-cols-2">
              <NumberInput label="Property price" value={price} setValue={setPrice} />
              <NumberInput label="Down payment" value={down} setValue={setDown} />
              <NumberInput label="Annual property taxes" value={taxes} setValue={setTaxes} />
              <NumberInput
                label="Annual homeowners insurance"
                value={insurance}
                setValue={setInsurance}
              />
              <NumberInput label="Monthly HOA fees" value={hoa} setValue={setHoa} />
              <NumberInput
                label="Interest rate override (optional)"
                value={rateOverride}
                setValue={setRateOverride}
              />
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              {([15, 30] as const).map((term) => (
                <button
                  key={term}
                  disabled={!calculatorReady || calculate.isPending}
                  onClick={() => calculate.mutate(term)}
                  className="rounded-lg bg-blue-500 px-4 py-3 font-bold text-white hover:bg-blue-400 disabled:opacity-50"
                >
                  Calculate {term}-year scenario
                </button>
              ))}
            </div>
            {calculate.isError ? (
              <p role="alert" className="mt-4 text-sm text-rose-300">
                {(calculate.error as Error).message}
              </p>
            ) : null}
            {calculate.data ? (
              <div className="mt-5 rounded-2xl border border-slate-600 bg-slate-950/70 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xl font-bold text-white">
                    {calculate.data.loanTerm}-year estimate
                  </h3>
                  <span className="text-sm text-slate-300">
                    {calculate.data.rateSource === "api-ninjas"
                      ? `Published rate · ${date(calculate.data.publishedDate)}`
                      : "Rate entered by you"}
                  </span>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <Metric
                    label="Principal & interest"
                    value={money(calculate.data.result.principalAndInterest)}
                  />
                  <Metric
                    label="Estimated monthly total"
                    value={money(calculate.data.result.totalMonthlyPayment)}
                  />
                  <Metric
                    label="Total interest"
                    value={money(calculate.data.result.totalInterest)}
                  />
                  <Metric
                    label="Total loan repayment"
                    value={money(calculate.data.result.totalRepayment)}
                  />
                </div>
              </div>
            ) : null}
          </div>
        </section>

        <section aria-labelledby="learn-heading" className="mb-16">
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-300">
              Mortgage basics
            </p>
            <h2 id="learn-heading" className="mt-2 text-3xl font-bold text-white">
              Understand your mortgage options
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Education title="What is a mortgage rate?">
              The interest rate is the annual cost of borrowing the loan principal. It affects your
              principal-and-interest payment, while taxes, insurance, fees, and lender terms affect
              the full housing cost.
            </Education>
            <Education title="What is APR?">
              Annual percentage rate (APR) combines the interest rate with certain loan costs to
              help compare offers. The rates on this page are interest-rate observations, not APRs.
            </Education>
            <Education title="15-year vs 30-year mortgage">
              A 15-year loan usually has a higher monthly principal-and-interest payment and repays
              principal faster. A 30-year loan spreads payments over more time and can result in
              more total interest. Compare both against your budget.
            </Education>
            <Education title="Fixed vs adjustable mortgage">
              A fixed rate generally stays the same through the loan term. An adjustable-rate
              mortgage can change under its contract after an initial period. API Ninjas data on
              this page covers fixed 15-year and 30-year averages only.
            </Education>
            <Education title="What affects mortgage rates?">
              Market conditions, loan term and type, credit profile, down payment, points, property,
              and lender underwriting can all affect the rate a borrower receives.
            </Education>
            <Education title="How can I get a better rate?">
              Compare written offers from several lenders, review APR and fees, check your credit,
              and ask how points or a larger down payment affect costs. Your approved terms depend
              on your circumstances.
            </Education>
            <Education title="How much down payment is required?">
              Requirements vary by loan program, lender, property, and borrower. A larger down
              payment may lower the amount borrowed, but it is not a guarantee of a lower rate. Ask
              a qualified lender about current eligibility.
            </Education>
          </div>
        </section>

        <section
          aria-labelledby="faq-heading"
          className="mb-12 rounded-3xl border border-slate-700 bg-slate-900/60 p-5 sm:p-8"
        >
          <h2 id="faq-heading" className="mb-5 text-2xl font-bold text-white">
            Mortgage rate FAQs
          </h2>
          <div className="divide-y divide-slate-700">
            {[
              [
                "How often are the rates updated?",
                "Rylestate refreshes the provider data on a daily schedule when API_NINJAS_KEY is configured. The publication date displayed with the rate is the date returned by the data provider.",
              ],
              [
                "Why might the chart be unavailable?",
                "Historical date-range requests depend on the API Ninjas subscription. If the provider rejects range access, Rylestate reports that limitation and does not invent historical values.",
              ],
              [
                "Are these rates guaranteed offers?",
                "No. They are published market averages for reference. A lender provides individualized quotes and determines eligibility, APR, fees, and final terms.",
              ],
            ].map(([question, answer]) => (
              <details key={question} className="group py-4">
                <summary className="cursor-pointer list-none font-semibold text-white marker:hidden">
                  {question}
                  <span className="float-right text-blue-300 group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 max-w-4xl leading-7 text-slate-300">{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <aside className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-700 bg-[#101d30] p-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-bold text-white">Keep planning with Rylestate</p>
            <p className="mt-1 text-sm text-slate-300">
              Explore more tools for your next home decision.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/tools/mortgage-calculator"
              className="rounded-lg border border-blue-400 px-4 py-2.5 text-sm font-semibold text-blue-200 hover:bg-blue-500/10"
            >
              Mortgage calculator
            </Link>
            <Link
              to="/tools/rental-affordability-calculator"
              className="rounded-lg border border-slate-500 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-800"
            >
              Rental affordability
            </Link>
          </div>
        </aside>
        <p className="mt-8 text-center text-xs leading-6 text-slate-500">
          Rate data provided through API Ninjas. Rylestate does not offer mortgage lending or
          financial advice. Confirm rates and loan terms directly with a lender.
        </p>
      </div>
    </main>
  );
}

function ScenarioCard({ scenario }: { scenario: Scenario }) {
  return (
    <article className="rounded-xl border border-slate-700 bg-slate-950/60 p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-white">{scenario.termYears}-year fixed</h3>
        <span className="rounded-full bg-blue-500/10 px-3 py-1 text-sm font-bold text-blue-200">
          {scenario.annualInterestPercent.toFixed(2)}%
        </span>
      </div>
      <p className="mt-4 text-3xl font-bold text-white">
        {money(scenario.principalAndInterest)}
        <span className="text-base font-normal text-slate-400"> / month P&amp;I</span>
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-700 pt-4 text-sm">
        <Metric label="Total monthly" value={money(scenario.totalMonthlyPayment)} />
        <Metric label="Total interest" value={money(scenario.totalInterest)} />
      </div>
    </article>
  );
}
function NumberInput({
  label,
  value,
  setValue,
}: {
  label: string;
  value: string;
  setValue: (value: string) => void;
}) {
  return (
    <label className="text-sm font-semibold text-slate-200">
      {label}
      <div className="mt-2 flex items-center rounded-lg border border-slate-600 bg-slate-950 px-3 focus-within:border-blue-400">
        <span className="text-slate-500">$</span>
        <input
          type="number"
          min="0"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="w-full bg-transparent px-2 py-3 text-base text-white outline-none"
        />
      </div>
    </label>
  );
}
function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-1 font-semibold text-white">{value}</p>
    </div>
  );
}
function Education({ title, children }: { title: string; children: string }) {
  return (
    <article className="rounded-xl border border-slate-700 bg-slate-900/60 p-5">
      <h3 className="font-bold text-white">{title}</h3>
      <p className="mt-2 leading-7 text-slate-300">{children}</p>
    </article>
  );
}
