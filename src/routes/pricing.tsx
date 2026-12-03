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

      <Modal open={!!plan} onClose={() => setPlan(null)} title="Checkout">
        <p>
          {plan === "Member"
            ? "Continue to secure checkout. Available payment methods are shown by our payment provider. You can pay without signing in."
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
        ) : (
          <Button className="mt-5 w-full" onClick={() => setPlan(null)}>
            Close
          </Button>
        )}
      </Modal>
    </PageShell>
  );
}
