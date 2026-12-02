import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/components/auth/AuthProvider";
import { Button } from "@/components/common/Button";
import { api, ApiError } from "@/lib/api";

export function NegotiationButton({
  propertyId,
  title,
  listingPrice,
  type,
}: {
  propertyId: string;
  title: string;
  listingPrice: number | null | undefined;
  type: "rent" | "sale";
}) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(listingPrice ? String(listingPrice) : "");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/api/negotiations", {
        method: "POST",
        body: JSON.stringify({
          propertyId,
          proposedPrice: Number(amount),
          message: message.trim() || undefined,
        }),
      });
      setNotice("Your offer was sent. You can follow its status from your negotiations page.");
      setOpen(false);
    } catch (cause) {
      setError(
        cause instanceof ApiError ? cause.message : "Unable to submit this offer right now.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative z-10 mt-3">
      {notice ? (
        <p role="status" className="mb-2 text-sm text-success">
          {notice}
        </p>
      ) : null}
      {!open ? (
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={!listingPrice || listingPrice <= 0}
          onClick={() => {
            if (!user) {
              void navigate({ to: "/login" });
              return;
            }
            setOpen(true);
            setError("");
          }}
        >
          Negotiate {type === "rent" ? "rent" : "price"}
        </Button>
      ) : (
        <form
          onSubmit={submit}
          className="mt-2 max-w-md space-y-3 rounded-xl border border-border bg-elevated p-4"
        >
          <div>
            <h4 className="font-semibold">Make an offer</h4>
            <p className="mt-1 text-xs text-muted-foreground">
              {title} · listed at{" "}
              {new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "USD",
                maximumFractionDigits: 0,
              }).format(listingPrice ?? 0)}
              {type === "rent" ? "/mo" : ""}
            </p>
          </div>
          <label className="block text-sm font-medium">
            {type === "rent" ? "Monthly offer (USD)" : "Offer (USD)"}
            <input
              required
              min="1"
              step="1"
              type="number"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2"
            />
          </label>
          <label className="block text-sm font-medium">
            Message (optional)
            <textarea
              maxLength={2000}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2"
              rows={3}
            />
          </label>
          {error ? (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          ) : null}
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={busy}>
              {busy ? "Sending…" : "Send offer"}
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
