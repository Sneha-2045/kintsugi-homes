import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/common/Button";
import { PageShell } from "@/components/layout/PageShell";

type PaymentStatus = "loading" | "succeeded" | "pending" | "failed" | "error";

export const Route = createFileRoute("/payment/success")({ component: PaymentSuccessPage });

function PaymentSuccessPage() {
  const { session_id: sessionId } = Route.useSearch() as { session_id?: string };
  const [status, setStatus] = useState<PaymentStatus>("loading");
  const [message, setMessage] = useState("Verifying your payment securely…");

  useEffect(() => {
    if (!sessionId) {
      setStatus("error");
      setMessage("We could not find a payment reference.");
      return;
    }
    void fetch(`/api/stripe/payment-status/${encodeURIComponent(sessionId)}`, {
      credentials: "include",
    })
      .then(async (response) => {
        const data = (await response.json()) as {
          payment?: { status?: PaymentStatus };
          error?: string;
        };
        if (!response.ok) throw new Error(data.error ?? "Unable to verify payment.");
        const paymentStatus = data.payment?.status ?? "pending";
        setStatus(paymentStatus);
        setMessage(
          paymentStatus === "succeeded"
            ? "Your membership payment is confirmed. A receipt has been sent to your email."
            : paymentStatus === "pending"
              ? "Your payment is still being confirmed. We’ll email you as soon as it is complete."
              : "We could not confirm this payment. Please try again or contact support.",
        );
      })
      .catch((error: unknown) => {
        setStatus("error");
        setMessage(error instanceof Error ? error.message : "Unable to verify payment.");
      });
  }, [sessionId]);

  return (
    <PageShell
      title={status === "succeeded" ? "Payment confirmed" : "Checking payment"}
      description={message}
    >
      <div className="mx-auto max-w-xl rounded-2xl border border-border bg-card p-8 text-center">
        {status === "loading" ? (
          <LoaderCircle
            className="mx-auto h-12 w-12 animate-spin text-primary"
            aria-hidden="true"
          />
        ) : status === "succeeded" ? (
          <CheckCircle2 className="mx-auto h-12 w-12 text-success" aria-hidden="true" />
        ) : null}
        <p className="mt-5 text-sm leading-6 text-muted-foreground">{message}</p>
        <Button className="mt-7" asChild>
          <Link to="/pricing">Back to pricing</Link>
        </Button>
      </div>
    </PageShell>
  );
}
