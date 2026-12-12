import { Link } from "@tanstack/react-router";
import { LogOut, Menu, X } from "lucide-react";
import { useState } from "react";
import { BrandMark } from "@/components/common/BrandMark";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { useAuth } from "@/components/auth/AuthProvider";

const leftLinks = [
  { label: "Buy", to: "/us-properties" },
  { label: "Rent", to: "/properties/search?type=rent" },
  { label: "Sell", to: "/consult" },
  { label: "Get a mortgage", to: "/pricing" },
  { label: "Find an agent", to: "/find-an-agent" },
] as const;

const rightLinks = [
  { label: "Manage rentals", to: "/rent-rewards" },
  { label: "Tools & Calculators", to: "/tools" },
  { label: "Mortgage rates", to: "/mortgage-rates" },
  { label: "Advertise", to: "/careers" },
  { label: "Get help", to: "/consult" },
] as const;

const primaryRightLinks = rightLinks.filter(({ label }) =>
  ["Manage rentals", "Tools & Calculators", "Mortgage rates"].includes(label),
);

const menuLinks = [
  ...leftLinks,
  ...rightLinks,
  { label: "Foreclosure", to: "/us-properties?category=Foreclosure%20Sale" },
  { label: "Auctions", to: "/us-properties?category=Auction" },
  { label: "Investment", to: "/us-properties?category=Investment" },
  { label: "Explore markets", to: "/map" },
  { label: "🇺🇸  US Properties", to: "/us-properties" },
  { label: "MLS Listings", to: "/properties" },
  { label: "Property Intelligence", to: "/property-intelligence" },
  { label: "Tools & Calculators", to: "/tools" },
  { label: "Rental Yield Calculator", to: "/tools/rental-yield-calculator" },
  { label: "Property ROI Calculator", to: "/tools/property-roi-calculator" },
  { label: "Mortgage Calculator", to: "/tools/mortgage-calculator" },
  { label: "Rental Affordability Calculator", to: "/tools/rental-affordability-calculator" },
  { label: "Property Comparison Tool", to: "/tools/property-comparison" },
  { label: "Investment Cash Flow Calculator", to: "/tools/investment-cash-flow-calculator" },
  { label: "Live Intelligence", to: "/live-intelligence" },
  { label: "Land Intelligence", to: "/land-intelligence" },
  { label: "🇯🇵  Japan Properties", to: "/japan-properties" },
  { label: "Search", to: "/search" },
  { label: "Map", to: "/map" },
  { label: "Articles", to: "/articles" },
  { label: "Saved Searches", to: "/saved" },
  { label: "Saved Properties", to: "/saved-properties" },
  { label: "Compare", to: "/compare" },
  { label: "Pricing", to: "/pricing" },
  { label: "Rent Rewards", to: "/rent-rewards" },
  { label: "Careers", to: "/careers" },
  { label: "Consult", to: "/consult" },
] as const;

function Brand() {
  return (
    <Link to="/" className="flex shrink-0 items-center" aria-label="Rylestate.com — home">
      <BrandMark className="h-auto w-28 sm:w-32 2xl:w-36" />
    </Link>
  );
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white text-slate-900 shadow-sm">
      <nav
        aria-label="Main"
        className="container-page relative flex h-[68px] items-center justify-between gap-3"
      >
        <ul className="hidden min-w-0 items-center gap-3 xl:flex 2xl:gap-4">
          {leftLinks.map((item) => (
            <li key={item.label}>
              <Link
                to={item.to as never}
                className="whitespace-nowrap text-sm font-medium text-slate-800 transition-colors hover:text-blue-700 2xl:text-[15px]"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="xl:absolute xl:left-1/2 xl:-translate-x-1/2">
          <Brand />
        </div>

        <div className="ml-auto hidden items-center gap-3 xl:flex 2xl:gap-4">
          {primaryRightLinks.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className="whitespace-nowrap text-sm font-medium text-slate-800 transition-colors hover:text-blue-700 2xl:text-[15px]"
            >
              {item.label}
            </Link>
          ))}
          <ThemeToggle />
          <Link
            to={user ? "/dashboard" : "/login"}
            className="inline-flex min-h-9 items-center justify-center rounded-full bg-blue-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-blue-800 2xl:px-5"
          >
            {user ? "Dashboard" : "Sign in"}
          </Link>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 text-slate-800 hover:bg-slate-50"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        <div className="ml-auto flex items-center gap-2 xl:hidden">
          <ThemeToggle />
          <Link
            to={user ? "/dashboard" : "/login"}
            className="hidden min-h-9 items-center justify-center rounded-full bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800 sm:inline-flex"
          >
            {user ? "Dashboard" : "Sign in"}
          </Link>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 text-slate-800 hover:bg-slate-50"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {open ? (
        <div className="max-h-[calc(100vh-68px)] overflow-y-auto border-t border-border bg-surface">
          <ul className="container-page grid grid-cols-1 gap-1 py-3 sm:grid-cols-2 xl:grid-cols-3">
            {menuLinks.map((item) => (
              <li key={item.label}>
                <Link
                  to={item.to as never}
                  onClick={() => setOpen(false)}
                  className="block rounded-md px-3 py-3 text-sm font-medium text-muted-foreground hover:bg-elevated hover:text-foreground"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            {user ? (
              <>
                <li>
                  <Link
                    to="/dashboard"
                    onClick={() => setOpen(false)}
                    className="block rounded-md px-3 py-3 text-sm font-medium text-muted-foreground hover:bg-elevated hover:text-foreground"
                  >
                    My Dashboard
                  </Link>
                </li>
                <li>
                  <Link
                    to="/profile"
                    onClick={() => setOpen(false)}
                    className="block rounded-md px-3 py-3 text-sm font-medium text-muted-foreground hover:bg-elevated hover:text-foreground"
                  >
                    Profile Settings
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      void logout();
                    }}
                    className="flex w-full items-center gap-2 rounded-md px-3 py-3 text-left text-sm font-medium text-muted-foreground hover:bg-elevated hover:text-foreground"
                  >
                    <LogOut className="h-4 w-4" />
                    Log out
                  </button>
                </li>
              </>
            ) : (
              <>
                <li>
                  <Link
                    to="/login"
                    onClick={() => setOpen(false)}
                    className="block rounded-md px-3 py-3 text-sm font-semibold text-muted-foreground hover:bg-elevated hover:text-foreground"
                  >
                    Sign in
                  </Link>
                </li>
                <li>
                  <Link
                    to="/signup"
                    onClick={() => setOpen(false)}
                    className="block rounded-md px-3 py-3 text-sm font-semibold text-muted-foreground hover:bg-elevated hover:text-foreground"
                  >
                    Sign up
                  </Link>
                </li>
              </>
            )}
          </ul>
        </div>
      ) : null}
    </header>
  );
}
