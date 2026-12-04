import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  Bot,
  Building2,
  Compass,
  House,
  MapPinned,
  ShieldAlert,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { openAiCopilot } from "@/lib/ai-copilot-events";

const strategies = [
  {
    title: "Fix & Flip",
    detail:
      "Explore foreclosure and auction inventory, then compare property facts and your renovation assumptions.",
    href: "/us-properties?category=Foreclosure%20Sale",
    icon: House,
    label: "Browse distressed listings",
  },
  {
    title: "Buy & Hold Rentals",
    detail:
      "Review available rental listings and compare asking rents by market using the current feed.",
    href: "/properties/search?category=rent",
    icon: Building2,
    label: "Explore rental data",
  },
  {
    title: "Land Development",
    detail:
      "Research parcel boundaries, mapped hazards, and source coverage for a selected location.",
    href: "/land-intelligence",
    icon: MapPinned,
    label: "Open Land Intelligence",
  },
] as const;

const agents = [
  {
    title: "AI Deal Finder",
    detail:
      "Search Rylestate’s connected property inventory by location, budget, and property details.",
    icon: Sparkles,
    source: "MongoDB property inventory",
  },
  {
    title: "Foreclosure Finder",
    detail:
      "Browse current foreclosure and auction listings with source links and available sale details.",
    href: "/us-properties?category=Foreclosure%20Sale",
    icon: House,
    source: "US listing inventory",
  },
  {
    title: "Property Analyzer",
    detail:
      "Search sale and rental listings, review provider estimates, and inspect comparable records.",
    href: "/property-intelligence",
    icon: BarChart3,
    source: "RentCast and listing data",
  },
  {
    title: "Rental Intelligence",
    detail: "Explore active rental listings and compare asking rents across represented cities.",
    href: "/rental-market-report",
    icon: TrendingUp,
    source: "Apify rental feed",
  },
  {
    title: "Land Intelligence",
    detail:
      "Inspect Regrid parcel records and mapped environmental layers with source and coverage notes.",
    href: "/land-intelligence",
    icon: MapPinned,
    source: "Regrid, OpenStreetMap, FEMA",
  },
  {
    title: "Neighborhood Intelligence",
    detail:
      "Compare the rental listing snapshot by city; coverage reflects the current feed, not every home.",
    href: "/rental-market-report",
    icon: Compass,
    source: "Rental feed by city",
  },
  {
    title: "Investment Risk Analyzer",
    detail:
      "Compare selected listings with transparent calculations based on the assumptions you enter.",
    href: "/compare",
    icon: ShieldAlert,
    source: "Listing facts and your assumptions",
  },
] as const;

export function InvestmentPlatform() {
  return (
    <>
      <section
        id="investment-strategies"
        className="bg-background py-16 text-foreground md:py-20"
        aria-labelledby="strategies-title"
      >
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div className="max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-[.2em] text-[#c8a95e]">
                Investment strategies
              </p>
              <h2 id="strategies-title" className="mt-3 text-3xl font-bold md:text-5xl">
                A clearer path to your next move.
              </h2>
              <p className="mt-4 text-base leading-7 text-muted-foreground md:text-lg">
                Start with a strategy. Continue into the Rylestate search, comparison, and parcel
                research tools already connected to live or source-backed data.
              </p>
            </div>
          </div>
          <ul className="mt-9 grid gap-4 lg:grid-cols-3">
            {strategies.map(({ title, detail, href, icon: Icon, label }) => (
              <li key={title}>
                <Link
                  to={href}
                  className="group flex h-full min-h-60 flex-col rounded-2xl border border-[#c8a95e]/20 bg-card p-6 shadow-card transition duration-300 hover:-translate-y-1 hover:border-[#c8a95e]/55 hover:shadow-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8a95e]"
                >
                  <span className="flex items-center justify-between">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl border border-[#c8a95e]/25 bg-[#c8a95e]/10 text-[#d8bd7c]">
                      <Icon className="h-6 w-6" />
                    </span>
                    <ArrowRight className="h-5 w-5 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-[#d8bd7c]" />
                  </span>
                  <h3 className="mt-6 text-xl font-bold">{title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">{detail}</p>
                  <span className="mt-5 text-sm font-semibold text-[#d8bd7c]">{label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        id="ai-agents"
        className="border-y border-border bg-surface py-16 text-foreground md:py-20"
        aria-labelledby="agents-title"
      >
        <div className="container-page">
          <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <div className="max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-[.2em] text-[#c8a95e]">
                Connected workflows
              </p>
              <h2 id="agents-title" className="mt-3 text-3xl font-bold md:text-5xl">
                Research tools, grounded in real data.
              </h2>
              <p className="mt-4 text-base leading-7 text-muted-foreground md:text-lg">
                Open a workflow to search connected listings, explore rental snapshots, compare
                transparent estimates, or review land-data sources. Availability and coverage vary
                by provider and location.
              </p>
              <p className="mt-3 text-xs leading-5 text-muted-foreground">
                Estimates and comparisons are for research and education. Verify property facts,
                local requirements, costs, and financing independently before making a decision.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openAiCopilot()}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#c8a95e] px-5 font-bold text-[#101a29] transition hover:bg-[#dec47e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground"
            >
              <Bot className="h-5 w-5" /> Launch AI Co-Pilot
            </button>
          </div>

          <ul className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {agents.map(({ title, detail, href, icon: Icon, source }) => (
              <li key={title}>
                {href ? (
                  <Link
                    to={href}
                    className="group flex h-full min-h-52 flex-col rounded-2xl border border-border bg-card p-5 transition duration-300 hover:-translate-y-1 hover:border-[#c8a95e]/45 hover:shadow-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8a95e]"
                  >
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#c8a95e]/10 text-[#d8bd7c]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 font-bold">{title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">{detail}</p>
                    <span className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3 text-[11px] font-medium text-muted-foreground">
                      <span>{source}</span>
                      <ArrowRight className="h-4 w-4 shrink-0 text-[#d8bd7c] transition group-hover:translate-x-1" />
                    </span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      openAiCopilot(
                        "Help me search the current Rylestate property inventory. Ask me for my preferred location, budget, and property type before searching. Use only returned listing facts.",
                      )
                    }
                    className="group flex h-full min-h-52 w-full flex-col rounded-2xl border border-border bg-card p-5 text-left transition duration-300 hover:-translate-y-1 hover:border-[#c8a95e]/45 hover:shadow-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8a95e]"
                  >
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#c8a95e]/10 text-[#d8bd7c]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 font-bold">{title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">{detail}</p>
                    <span className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3 text-[11px] font-medium text-muted-foreground">
                      <span>{source}</span>
                      <ArrowRight className="h-4 w-4 shrink-0 text-[#d8bd7c] transition group-hover:translate-x-1" />
                    </span>
                  </button>
                )}
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={() => openAiCopilot()}
                className="group flex h-full min-h-52 w-full flex-col rounded-2xl border border-[#c8a95e]/35 bg-gradient-to-br from-[#16263b] to-[#101a29] p-5 text-left transition duration-300 hover:-translate-y-1 hover:border-[#c8a95e]/65 hover:shadow-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8a95e]"
              >
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#c8a95e]/15 text-[#e4ca84]">
                  <Bot className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-bold text-white">AI Investment Co-Pilot</h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-slate-300">
                  Ask questions about current Rylestate listings, comparisons, and supported
                  investment calculations.
                </p>
                <span className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-[11px] font-medium text-slate-300">
                  <span>AI assistant and property tools</span>
                  <ArrowRight className="h-4 w-4 text-[#e4ca84] transition group-hover:translate-x-1" />
                </span>
              </button>
            </li>
          </ul>
        </div>
      </section>
    </>
  );
}
