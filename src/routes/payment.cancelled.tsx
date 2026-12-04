import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/common/Button";
import { PageShell } from "@/components/layout/PageShell";

export const Route = createFileRoute("/payment/cancelled")({
  head: () => ({ meta: [{ name: "robots", content: "noindex,follow" }] }),
  component: PaymentCancelledPage,
});

function PaymentCancelledPage() {
  return (
    <PageShell
      title="Checkout cancelled"
      description="No payment was completed. You can return whenever you’re ready."
    >
      <div className="mx-auto max-w-xl rounded-2xl border border-border bg-card p-8 text-center">
        <p className="text-sm leading-6 text-muted-foreground">
          Your membership selection was saved only for this checkout attempt. No charge was made.
        </p>
        <Button className="mt-7" asChild>
          <Link to="/pricing">Return to pricing</Link>
        </Button>
      </div>
    </PageShell>
  );
}
