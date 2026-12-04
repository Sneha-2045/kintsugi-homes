import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { Button } from "@/components/common/Button";
import { PageShell } from "@/components/layout/PageShell";
import { ApiError, api } from "@/lib/api";

export const Route = createFileRoute("/negotiations/$id")({
  head: () => ({ meta: [{ name: "robots", content: "noindex,nofollow" }] }),
  component: NegotiationDetailPage,
});

type NegotiationDetail = {
  _id: string;
  status: string;
  currentOffer: number;
  offerPrice?: number;
  counterOfferPrice?: number;
  originalListingPrice: number;
  askingPrice?: number;
  propertyAddress?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  financingMethod?: string;
  preferredClosingDate?: string;
  message?: string;
  negotiationType: "rent" | "sale";
  createdAt: string;
  updatedAt: string;
  tenantId?: { _id?: string };
  propertyId?: { _id: string; title?: string; address?: string; city?: string; state?: string };
  offerHistory: Array<{ action: string; amount?: number; message?: string; createdAt: string }>;
};

function NegotiationDetailPage() {
  const { id } = Route.useParams();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [item, setItem] = useState<NegotiationDetail | null>(null);
  const [offerPrice, setOfferPrice] = useState("");
  const [phone, setPhone] = useState("");
  const [financingMethod, setFinancingMethod] = useState("Mortgage");
  const [closingDate, setClosingDate] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const saveGuard = useRef(false);

  useEffect(() => {
    if (!authLoading && !user) void navigate({ to: "/login" });
  }, [authLoading, user, navigate]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    void api<{ negotiation: NegotiationDetail }>(`/api/negotiations/${encodeURIComponent(id)}`)
      .then(({ negotiation }) => {
        if (!active) return;
        setItem(negotiation);
        setOfferPrice(String(negotiation.currentOffer));
        setPhone(negotiation.phone ?? user.phone ?? "");
        setFinancingMethod(negotiation.financingMethod ?? "Other");
        setClosingDate(negotiation.preferredClosingDate?.slice(0, 10) ?? "");
        setMessage(negotiation.message ?? "");
      })
      .catch((cause) =>
        setError(cause instanceof ApiError ? cause.message : "Negotiation could not be loaded."),
      )
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, user]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!item || saveGuard.current) return;
    saveGuard.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await api<{ negotiation: NegotiationDetail }>(
        `/api/negotiations/${encodeURIComponent(id)}`,
        {
          method: "PUT",
          body: JSON.stringify({
            propertyId: item.propertyId?._id,
            proposedPrice: Number(offerPrice),
            phone,
            financingMethod,
            preferredClosingDate: closingDate,
            message: message.trim() || undefined,
          }),
        },
      );
      setItem(result.negotiation);
      setNotice("Your pending offer was updated.");
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "The offer could not be updated.");
    } finally {
      saveGuard.current = false;
      setBusy(false);
    }
  }

  const address =
    item?.propertyAddress ||
    [item?.propertyId?.address, item?.propertyId?.city, item?.propertyId?.state]
      .filter(Boolean)
      .join(", ");

  return (
    <PageShell
      title="Negotiation details"
      description="Review the offer, listing details, and all recorded responses."
    >
      <div className="mb-5 flex gap-3">
        <Button asChild variant="outline">
          <Link to="/negotiations">My negotiations</Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/dashboard">Dashboard</Link>
        </Button>
      </div>
      {loading || authLoading ? <p role="status">Loading negotiation…</p> : null}
      {error && !item ? (
        <p
          role="alert"
          className="rounded-xl border border-destructive/40 bg-card p-4 text-sm text-destructive"
        >
          {error}
        </p>
      ) : null}
      {item ? (
        <div className="max-w-4xl space-y-5">
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">
                  {item.propertyId?.title || address || "Property offer"}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {address || "Address unavailable"}
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-sm font-semibold ${statusClass(item.status)}`}
              >
                {statusLabel(item.status)}
              </span>
            </div>
            <dl className="mt-6 grid gap-4 sm:grid-cols-2">
              <Detail
                label="Asking price"
                value={money(item.askingPrice ?? item.originalListingPrice)}
              />
              <Detail label="Current offer" value={money(item.offerPrice ?? item.currentOffer)} />
              {item.counterOfferPrice != null ? (
                <Detail label="Counteroffer" value={money(item.counterOfferPrice)} />
              ) : null}
              <Detail label="Submitted" value={new Date(item.createdAt).toLocaleString()} />
              <Detail label="Last updated" value={new Date(item.updatedAt).toLocaleString()} />
              <Detail label="Name" value={item.fullName || user?.displayName || "—"} />
              <Detail label="Email" value={item.email || user?.email || "—"} />
              <Detail label="Phone" value={item.phone || "—"} />
              <Detail label="Financing" value={item.financingMethod || "—"} />
              <Detail
                label="Preferred closing date"
                value={
                  item.preferredClosingDate
                    ? new Date(item.preferredClosingDate).toLocaleDateString()
                    : "—"
                }
              />
              <Detail label="Additional message" value={item.message || "—"} />
            </dl>
          </section>

          <section className="rounded-2xl border border-border bg-card p-5 sm:p-7">
            <h2 className="font-bold">Offer history</h2>
            {item.offerHistory?.length ? (
              <ol className="mt-4 space-y-3">
                {item.offerHistory.map((event, index) => (
                  <li
                    key={`${event.createdAt}-${index}`}
                    className="rounded-xl bg-elevated p-4 text-sm"
                  >
                    <div className="flex flex-wrap justify-between gap-2">
                      <strong className="capitalize">
                        {event.action.replaceAll("_", " ")}
                        {event.amount != null ? ` · ${money(event.amount)}` : ""}
                      </strong>
                      <time className="text-xs text-muted-foreground">
                        {new Date(event.createdAt).toLocaleString()}
                      </time>
                    </div>
                    {event.message ? (
                      <p className="mt-2 text-muted-foreground">{event.message}</p>
                    ) : null}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">
                No offer updates have been recorded.
              </p>
            )}
          </section>

          {item.status === "pending" && item.tenantId?._id === user?.id ? (
            <form
              onSubmit={(event) => void save(event)}
              className="space-y-4 rounded-2xl border border-border bg-card p-5 sm:p-7"
            >
              <h2 className="font-bold">Edit pending offer</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium">
                  Offer price
                  <input
                    required
                    min="1"
                    step="1"
                    type="number"
                    value={offerPrice}
                    onChange={(event) => setOfferPrice(event.target.value)}
                    className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2"
                  />
                </label>
                <label className="text-sm font-medium">
                  Phone
                  <input
                    required
                    type="tel"
                    minLength={7}
                    maxLength={40}
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2"
                  />
                </label>
                <label className="text-sm font-medium">
                  Financing
                  <select
                    value={financingMethod}
                    onChange={(event) => setFinancingMethod(event.target.value)}
                    className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2"
                  >
                    <option>Cash</option>
                    <option>Mortgage</option>
                    <option>Other</option>
                  </select>
                </label>
                <label className="text-sm font-medium">
                  Preferred closing date
                  <input
                    required
                    type="date"
                    min={today()}
                    value={closingDate}
                    onChange={(event) => setClosingDate(event.target.value)}
                    className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2"
                  />
                </label>
                <label className="text-sm font-medium sm:col-span-2">
                  Additional message
                  <textarea
                    rows={3}
                    maxLength={2000}
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2"
                  />
                </label>
              </div>
              {notice ? (
                <p role="status" className="text-sm text-success">
                  {notice}
                </p>
              ) : null}
              {error ? (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              ) : null}
              <Button type="submit" disabled={busy}>
                {busy ? "Saving…" : "Save offer changes"}
              </Button>
            </form>
          ) : null}
        </div>
      ) : null}
    </PageShell>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-1 break-words text-sm font-medium">{value}</dd>
    </div>
  );
}

function money(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

function statusLabel(status: string) {
  if (status === "counteroffer_received") return "Countered";
  return status.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function statusClass(status: string) {
  if (status === "pending") return "bg-warning/15 text-warning";
  if (status === "accepted") return "bg-success/15 text-success";
  if (status === "rejected") return "bg-destructive/10 text-destructive";
  if (status === "counteroffer_received") return "bg-primary/10 text-primary-light";
  return "bg-elevated text-muted-foreground";
}

function today() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}
