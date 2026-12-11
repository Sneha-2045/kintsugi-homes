import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import {
  ArrowRight,
  Calculator,
  ChartNoAxesCombined,
  Home,
  Scale,
  Wallet,
  CircleDollarSign,
} from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { canonicalLink } from "@/lib/seo";
import { calculatorInfo, type CalculatorId } from "@/components/tools/InvestmentCalculator";
type ToolPath =
  | "/tools/rental-yield-calculator"
  | "/tools/property-roi-calculator"
  | "/tools/mortgage-calculator"
  | "/tools/rental-affordability-calculator"
  | "/tools/property-comparison"
  | "/tools/investment-cash-flow-calculator";
const cards: Array<{
  id: CalculatorId | "property-comparison";
  path: ToolPath;
  name: string;
  description: string;
  icon: typeof Calculator;
}> = [
  {
    id: "rental-yield-calculator",
    path: calculatorInfo["rental-yield-calculator"].path as ToolPath,
    name: calculatorInfo["rental-yield-calculator"].title,
    description: "See gross and net rental yield after the operating expenses you enter.",
    icon: ChartNoAxesCombined,
  },
  {
    id: "property-roi-calculator",
    path: calculatorInfo["property-roi-calculator"].path as ToolPath,
    name: calculatorInfo["property-roi-calculator"].title,
    description:
      "Explore a holding-period return scenario using rent and appreciation assumptions.",
    icon: CircleDollarSign,
  },
  {
    id: "mortgage-calculator",
    path: calculatorInfo["mortgage-calculator"].path as ToolPath,
    name: calculatorInfo["mortgage-calculator"].title,
    description: "Estimate principal, interest, taxes, insurance, HOA, and PMI payments.",
    icon: Home,
  },
  {
    id: "rental-affordability-calculator",
    path: calculatorInfo["rental-affordability-calculator"].path as ToolPath,
    name: calculatorInfo["rental-affordability-calculator"].title,
    description: "Set a rent budget using income, debt, and monthly expenses.",
    icon: Wallet,
  },
  {
    id: "property-comparison",
    path: "/tools/property-comparison",
    name: "Property Comparison Tool",
    description: "Compare up to four connected listings or properties you enter manually.",
    icon: Scale,
  },
  {
    id: "investment-cash-flow-calculator",
    path: calculatorInfo["investment-cash-flow-calculator"].path as ToolPath,
    name: calculatorInfo["investment-cash-flow-calculator"].title,
    description: "Separate operating income, vacancy, expenses, and mortgage cash flow.",
    icon: Calculator,
  },
];
export const Route = createFileRoute("/tools")({
  head: () => ({
    meta: [
      { title: "Free Real Estate Investment Tools | Rylestate" },
      {
        name: "description",
        content:
          "Use free real estate calculators for rental yield, property ROI, mortgage payments, rental affordability, property comparisons, and investment cash flow.",
      },
      { property: "og:title", content: "Free Real Estate Investment Tools | Rylestate" },
      {
        property: "og:description",
        content: "Explore six free property and investment calculators from Rylestate.",
      },
      { name: "robots", content: "index,follow" },
    ],
    links: [canonicalLink("/tools")],
  }),
  component: ToolsPage,
});
function ToolsPage() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  if (pathname !== "/tools") return <Outlet />;

  return (
    <PageShell
      title="Free Real Estate Investment Tools"
      description="Use clear, assumption-led calculators to explore property costs, rental returns, and housing budgets. No account is needed."
    >
      <section className="mb-7 rounded-3xl bg-[#102033] p-6 text-white sm:p-9">
        <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#dfc47f]">
          Tools & Calculators
        </p>
        <h2 className="mt-3 max-w-3xl text-2xl font-semibold sm:text-3xl">
          Make the numbers easier to see.
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
          Enter your own assumptions, adjust them as plans change, and review how each estimate is
          calculated. Results are planning aids, not guarantees.
        </p>
      </section>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {cards.map(({ id, path, name, description, icon: Icon }) => (
          <article
            key={id}
            className="group flex min-h-64 flex-col rounded-3xl border border-border bg-card p-6 transition duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
          >
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary-light">
              <Icon className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-lg font-semibold">{name}</h2>
            <p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">{description}</p>
            <Link
              to={path}
              className="mt-5 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-primary-light"
            >
              Learn more{" "}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </article>
        ))}
      </div>
      <section className="mt-8 rounded-2xl border border-border bg-card p-6">
        <h2 className="font-semibold">How to use these estimates</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Calculators use only the figures you provide and clearly show where information is
          unavailable. They do not include every tax, financing term, local rule, or
          property-specific risk. Verify inputs with qualified professionals and original records.
        </p>
      </section>
    </PageShell>
  );
}
