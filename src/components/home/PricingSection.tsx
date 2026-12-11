import { Link } from "@tanstack/react-router";
import { BadgeCheck, CreditCard, LockKeyhole } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Modal";
import { SectionHeader } from "@/components/common/SectionHeader";
import { useAuth } from "@/components/auth/AuthProvider";
import { ApiError, api } from "@/lib/api";

const plans = [
  {
    id: "monthly",
    name: "Monthly",
    badge: "Most popular",
    badgeVariant: "blue" as const,
    price: "$9.00",
    period: "/month",
    note: "Free trial · cancel anytime",
    noteClass: "text-muted-foreground",
    cardVariant: "primary" as const,
  },
  {
    id: "yearly",
    name: "Yearly",
    badge: "Best value",
    badgeVariant: "green" as const,
    price: "$90.00",
    period: "/year",
    note: "Save $18 — 2 months free",
    noteClass: "text-success",
    cardVariant: "success" as const,
  },
];

export function PricingSection() {
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [stripePlan, setStripePlan] = useState<(typeof plans)[number] | null>(null);
  const [agentServicesOpen, setAgentServicesOpen] = useState(false);
  const [startingPlan, setStartingPlan] = useState<string | null>(null);
  const { user, loading } = useAuth();

  async function startStripeCheckout(plan: (typeof plans)[number]) {
    if (loading) return;
    setStartingPlan(plan.id);
    try {
      const payload = await api<{ url: string }>(
        user ? "/api/stripe/create-checkout-session" : "/api/stripe/create-guest-checkout-session",
        {
          method: "POST",
          body: JSON.stringify({ plan: plan.id }),
        },
      );
      window.location.assign(payload.url);
    } catch (error) {
      setStripePlan(null);
      setCheckoutError(
        error instanceof ApiError && error.status === 404
          ? "Guest checkout is not available on the configured payment server yet. Deploy the latest backend and try again."
          : error instanceof ApiError && error.status === 401
            ? "Unable to start checkout. Please try again."
            : error instanceof Error
              ? error.message
              : "Unable to start checkout.",
      );
      setStartingPlan(null);
    }
  }

  async function startAgentServicesCheckout() {
    setStartingPlan("agent-services");
    try {
      const payload = await api<{ url: string }>("/api/stripe/create-agent-services-checkout-session", {
        method: "POST",
        body: JSON.stringify({}),
      });
      window.location.assign(payload.url);
    } catch (error) {
      setAgentServicesOpen(false);
      setCheckoutError(
        error instanceof Error ? error.message : "Unable to start secure checkout.",
      );
      setStartingPlan(null);
    }
  }

  return (
    <section className="bg-surface py-16 md:py-24" aria-labelledby="pricing-title">
      <div className="container-page">
        <SectionHeader
          align="center"
          title="Simple pricing"
          subtitle="Browsing stays free forever. Membership is the head start. No hidden fees. No lock in."
          className="mb-12"
        />
        <h2 id="pricing-title" className="sr-only">
          Membership pricing
        </h2>

        <div className="mx-auto max-w-4xl divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className="grid gap-6 p-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:p-8"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="text-2xl font-bold text-foreground">{plan.name}</h3>
                  <Badge variant={plan.badgeVariant} size="xs">
                    {plan.badge.toUpperCase()}
                  </Badge>
                </div>
                <p className="mt-2 text-3xl font-bold text-foreground">
                  {plan.price}
                  <span className="text-base font-medium text-muted-foreground">{plan.period}</span>
                </p>
                <p className={`mt-1 text-sm font-medium ${plan.noteClass}`}>{plan.note}</p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button
                  variant={plan.cardVariant}
                  size="lg"
                  onClick={() => (user ? setStripePlan(plan) : void startStripeCheckout(plan))}
                  disabled={startingPlan !== null}
                >
                  <CreditCard className="h-4 w-4" />
                  {startingPlan === plan.id ? "Opening secure checkout…" : "Pay Now"}
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className="mx-auto mt-6 max-w-4xl rounded-2xl border border-border bg-card p-6 md:flex md:items-center md:justify-between md:gap-8 md:p-8">
          <div>
            <h3 className="text-2xl font-bold text-foreground">Professional Agent Services</h3>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Get one-to-one help from a real estate professional with your property search, local market questions, or next steps.
            </p>
            <p className="mt-2 text-xs text-muted-foreground">One-time payment. Choose your amount securely at checkout.</p>
          </div>
          <Button
            variant="primary"
            size="lg"
            className="mt-5 w-full shrink-0 md:mt-0 md:w-auto"
            onClick={() => setAgentServicesOpen(true)}
            disabled={startingPlan !== null}
          >
            <CreditCard className="h-4 w-4" />
            Pay Now
          </Button>
        </div>

        <p className="mt-5 text-center text-xs font-medium text-muted-foreground">
          Secure payments powered by <span className="font-bold text-foreground">stripe</span>
        </p>

        <p className="mt-8 text-center text-sm text-muted-foreground">
          Compare free and member plans on the{" "}
          <Link to="/pricing" className="text-primary-light underline underline-offset-4">
            pricing page
          </Link>
          .
        </p>
      </div>

      <Modal open={!!checkoutError} onClose={() => setCheckoutError(null)} title="Checkout issue">
        <p className="text-sm leading-6 text-muted-foreground">{checkoutError}</p>
        <Button className="mt-5 w-full" onClick={() => setCheckoutError(null)}>
          Close
        </Button>
      </Modal>

      <Modal
        open={agentServicesOpen}
        onClose={() => (startingPlan ? undefined : setAgentServicesOpen(false))}
        title="Professional Agent Services"
      >
        <p>Continue to Stripe’s secure checkout and enter the amount you choose. This is a one-time payment.</p>
        <Button
          className="mt-5 w-full"
          size="lg"
          disabled={startingPlan !== null}
          onClick={() => void startAgentServicesCheckout()}
        >
          <CreditCard className="h-4 w-4" />
          {startingPlan === "agent-services" ? "Opening secure checkout…" : "Continue to Pay Now"}
        </Button>
      </Modal>

      <Modal
        open={!!stripePlan}
        onClose={() => (startingPlan ? undefined : setStripePlan(null))}
        title="Secure checkout"
      >
        <div className="-mx-1 space-y-5">
          <div className="rounded-xl border border-primary/30 bg-primary/10 p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-semibold text-foreground">Rylestate Member</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {stripePlan?.name} membership · cancel anytime
                </p>
              </div>
              <span className="text-lg font-bold text-foreground">{stripePlan?.price}</span>
            </div>
            <dl className="mt-4 space-y-2 border-t border-primary/20 pt-3 text-xs">
              <div className="flex justify-between">
                <dt>Membership</dt>
                <dd>
                  {stripePlan?.price}
                  {stripePlan?.period}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt>Taxes and fees</dt>
                <dd>Calculated by Stripe</dd>
              </div>
              <div className="flex justify-between text-sm font-bold text-foreground">
                <dt>Total due today</dt>
                <dd>{stripePlan?.price}</dd>
              </div>
            </dl>
          </div>

          <div>
            <p className="text-sm font-semibold text-foreground">Payment details</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              Stripe securely displays the payment methods available for your location.
            </p>
            <div className="mt-3 flex flex-wrap gap-2" aria-label="Supported payment methods">
              {["Visa", "Mastercard", "Amex", "Apple Pay", "Google Pay", "Link"].map((method) => (
                <span
                  key={method}
                  className="rounded-md border border-border bg-elevated px-2.5 py-1 text-[11px] font-bold text-foreground"
                >
                  {method}
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <LockKeyhole className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
            Your payment details are entered only on Stripe’s secure checkout page.
          </div>

          <Button
            className="w-full"
            size="lg"
            disabled={!stripePlan || startingPlan !== null}
            onClick={() => stripePlan && void startStripeCheckout(stripePlan)}
          >
            <BadgeCheck className="h-4 w-4" />
            {startingPlan ? "Opening secure checkout…" : "Pay Now"}
          </Button>
        </div>
      </Modal>
    </section>
  );
}
