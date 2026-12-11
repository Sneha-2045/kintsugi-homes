import { createFileRoute } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Modal";
import { PageShell } from "@/components/layout/PageShell";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/components/auth/AuthProvider";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { name: "robots", content: "noindex,follow" },
      { title: "Pricing — Real Estate Membership" },
      {
        name: "description",
        content:
          "Browsing is free forever. Membership is $9 per month and unlocks early access, property insights, and buyer tools.",
      },
      { property: "og:title", content: "Pricing — Real Estate Membership" },
      {
        property: "og:description",
        content:
          "Browsing is free forever. Membership is $9 per month and unlocks early access, property insights, and buyer tools.",
      },
    ],
  }),
  component: PricingPage,
});

const tiers = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    badge: null,
    features: [
      "Search & map",
      "Original listing links",
      "20 US listings per search",
      "1 email alert",
    ],
    cta: "Current plan",
    variant: "outline" as const,
  },
  {
    name: "Member",
    price: "$9",
    period: "per month",
    badge: "Most popular",
    features: [
      "Unlimited property views",
      "New listings 24 hours early",
      "Full English write-ups",
      "Hazard, cost & population data",
      "Comparable sales",
      "CSV export",
      "Priority partner introductions",
      "Two survey report reviews",
      "Renovation cost modelling",
      "Direct chat with a specialist",
    ],
    cta: "Start free trial",
    variant: "success" as const,
  },
];

function PricingPage() {
  const [plan, setPlan] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const { user, loading } = useAuth();

  async function startStripeCheckout() {
    if (plan !== "Member") return;
    if (loading) return;
    setStarting(true);
    try {
      const payload = await api<{ url: string }>(
        user ? "/api/stripe/create-checkout-session" : "/api/stripe/create-guest-checkout-session",
        { method: "POST", body: JSON.stringify({ plan: "monthly" }) },
      );
      window.location.assign(payload.url);
    } catch (error) {
      setPlan(
        error instanceof ApiError && error.status === 404
          ? "Guest checkout is not available on the configured payment server yet. Deploy the latest backend and try again."
          : error instanceof ApiError && error.status === 401
            ? "Unable to start checkout. Please try again."
            : error instanceof Error
              ? error.message
              : "Unable to start checkout.",
      );
      setStarting(false);
    }
  }

  async function startAgentServicesCheckout() {
    if (plan !== "Professional Agent Services" || starting) return;
    setStarting(true);
    try {
      const payload = await api<{ url: string }>("/api/stripe/create-agent-services-checkout-session", {
        method: "POST",
        body: JSON.stringify({}),
      });
      window.location.assign(payload.url);
    } catch (error) {
      setPlan(
        error instanceof ApiError && error.status === 404
          ? "Professional Agent Services checkout is not available on this payment server yet. The latest backend payment update must be deployed."
          : error instanceof Error
            ? error.message
            : "Unable to start secure checkout.",
      );
      setStarting(false);
    }
  }

  return (
    <PageShell
      title="Simple pricing"
      description="Browsing stays free forever. Membership is the head start. No hidden fees, no lock in."
    >
      <ul className="mx-auto grid max-w-5xl gap-6 md:grid-cols-2">
        {tiers.map((tier) => (
          <li
            key={tier.name}
            className="flex flex-col rounded-2xl border border-border bg-card p-7 transition-colors hover:border-primary/40"
          >
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-foreground">{tier.name}</h2>
              {tier.badge ? (
                <Badge variant="blue" size="xs">
                  {tier.badge.toUpperCase()}
                </Badge>
              ) : null}
            </div>
            <p className="mt-4 text-4xl font-bold text-foreground">
              {tier.price}
              <span className="ml-2 text-sm font-medium text-muted-foreground">{tier.period}</span>
            </p>
            <ul className="mt-6 flex-1 space-y-3">
              {tier.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                  {f}
                </li>
              ))}
            </ul>
            <Button
              variant={tier.variant}
              className="mt-7 w-full"
              onClick={() => setPlan(tier.name)}
            >
              {tier.cta}
            </Button>
          </li>
        ))}
      </ul>

      <section className="mx-auto mt-10 max-w-5xl rounded-3xl border border-border bg-card p-7 shadow-sm sm:p-9" aria-labelledby="agent-services-title">
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.18em] text-primary-light">Personalized support</p>
            <h2 id="agent-services-title" className="mt-2 text-2xl font-bold text-foreground">Professional Agent Services</h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Get one-to-one help from a real estate professional with your property search, local market questions, or next steps. Choose your payment amount securely at checkout.</p>
            <p className="mt-3 text-xs text-muted-foreground">One-time payment. No preset service price or recurring charge.</p>
          </div>
          <Button className="min-w-40" onClick={() => setPlan("Professional Agent Services")}>
            Pay Now
          </Button>
        </div>
      </section>

      <Modal open={!!plan} onClose={() => setPlan(null)} title="Checkout">
        <p>
          {plan === "Member"
            ? "Continue to secure checkout. Available payment methods are shown by our payment provider. You can pay without signing in."
            : plan === "Professional Agent Services"
              ? "Continue to secure checkout, where you can enter the amount for your Professional Agent Services payment. This is a one-time payment."
              : plan}
        </p>
        {plan === "Member" ? (
          <Button
            className="mt-5 w-full"
            onClick={() => void startStripeCheckout()}
            disabled={starting}
          >
            {starting ? "Opening secure checkout…" : "Pay Now"}
          </Button>
        ) : plan === "Professional Agent Services" ? (
          <Button className="mt-5 w-full" onClick={() => void startAgentServicesCheckout()} disabled={starting}>
            {starting ? "Opening secure checkout…" : "Continue to Pay Now"}
          </Button>
        ) : (
          <Button className="mt-5 w-full" onClick={() => setPlan(null)}>
            Close
          </Button>
        )}
      </Modal>
    </PageShell>
  );
}
