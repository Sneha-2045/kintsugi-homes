import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/components/auth/AuthProvider";
import { Button } from "@/components/common/Button";
import { PageShell } from "@/components/layout/PageShell";
import { api, ApiError } from "@/lib/api";

type Event = {
  action: string;
  amount?: number;
  message?: string;
  actorId: string;
  createdAt: string;
};
type Negotiation = {
  _id: string;
  status: string;
  currentOffer: number;
  counterOfferPrice?: number;
  originalListingPrice: number;
  createdAt: string;
  propertyAddress?: string;
  negotiationType: "rent" | "sale";
  updatedAt: string;
  expiresAt: string;
  propertyId?: { title?: string; address?: string; city?: string; state?: string; price?: number };
  tenantId?: { displayName?: string; email?: string };
  ownerId?: { displayName?: string; email?: string };
  offerHistory: Event[];
};

export function NegotiationInbox({ mode }: { mode: "my" | "requests" }) {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState<Negotiation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const [messages, setMessages] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState("");
  const [notice, setNotice] = useState("");
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const body = await api<{ negotiations: Negotiation[] }>(`/api/negotiations/${mode}`);
      setItems(body.negotiations);
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "Negotiations could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [mode]);
  useEffect(() => {
    if (!authLoading && !user) void navigate({ to: "/login" });
  }, [authLoading, user, navigate]);
  useEffect(() => {
    if (user) void load();
  }, [load, user]);

  async function act(item: Negotiation, action: "accept" | "reject" | "withdraw" | "counteroffer") {
    setBusyId(item._id);
    setError("");
    setNotice("");
    try {
      await api(`/api/negotiations/${item._id}/${action}`, {
        method: "POST",
        body: JSON.stringify(
          action === "counteroffer"
            ? {
                amount: Number(amounts[item._id]),
                message: messages[item._id]?.trim() || undefined,
              }
            : {},
        ),
      });
      setNotice(
        action === "accept"
          ? "Offer accepted. This does not create a lease, sale, or payment."
          : "Negotiation updated.",
      );
      await load();
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "The negotiation could not be updated.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <PageShell
      title={mode === "my" ? "My negotiations" : "Offer requests"}
      description={
        mode === "my"
          ? "Track offers you have made and review every response."
          : "Review offers for listings assigned to your account."
      }
    >
      <div className="mb-5 flex flex-wrap gap-3">
        <Button asChild variant="outline">
          <Link to="/dashboard">Dashboard</Link>
        </Button>
        {mode === "my" ? (
          <Button asChild variant="outline">
            <Link to="/negotiations/requests">Offer requests</Link>
          </Button>
        ) : (
          <Button asChild variant="outline">
            <Link to="/negotiations">My negotiations</Link>
          </Button>
        )}
      </div>
      {notice ? (
        <p
          role="status"
          className="mb-4 rounded-xl border border-border bg-card p-4 text-sm text-success"
        >
          {notice}
        </p>
      ) : null}
      {error ? (
        <p
          role="alert"
          className="mb-4 rounded-xl border border-border bg-card p-4 text-sm text-destructive"
        >
          {error}
        </p>
      ) : null}
      {authLoading || loading ? (
        <p role="status">Loading negotiations…</p>
      ) : items.length ? (
        <div className="space-y-4">
          {items.map((item) => {
            const title =
              item.propertyId?.title ||
              item.propertyAddress ||
              item.propertyId?.address ||
              "Property listing";
            const location = [item.propertyId?.city, item.propertyId?.state]
              .filter(Boolean)
              .join(", ");
            const address = item.propertyAddress || item.propertyId?.address;
            const canRespond = mode === "requests" && item.status === "pending";
            const canCounter =
              mode === "my" ? item.status === "counteroffer_received" : item.status === "pending";
            const canDecide =
              mode === "my" ? item.status === "counteroffer_received" : item.status === "pending";
            return (
              <article key={item._id} className="rounded-2xl border border-border bg-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold">{title}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {[
                        address,
                        location,
                        item.negotiationType === "rent" ? "Monthly rent" : "Sale",
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(item.status)}`}
                  >
                    {statusLabel(item.status)}
                  </span>
                </div>
                <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-4">
                  <div>
                    <dt className="text-muted-foreground">Listing price</dt>
                    <dd className="font-semibold">
                      {money(item.originalListingPrice)}
                      {item.negotiationType === "rent" ? "/mo" : ""}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Current offer</dt>
                    <dd className="font-semibold">
                      {money(item.currentOffer)}
                      {item.negotiationType === "rent" ? "/mo" : ""}
                    </dd>
                  </div>
                  {item.counterOfferPrice != null ? (
                    <div>
                      <dt className="text-muted-foreground">Counteroffer</dt>
                      <dd className="font-semibold">
                        {money(item.counterOfferPrice)}
                        {item.negotiationType === "rent" ? "/mo" : ""}
                      </dd>
                    </div>
                  ) : null}
                  <div>
                    <dt className="text-muted-foreground">Submitted</dt>
                    <dd className="font-semibold">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </dd>
                  </div>
                </dl>
                <div className="mt-4">
                  <Button asChild size="sm" variant="outline">
                    <Link to="/negotiations/$id" params={{ id: item._id }}>
                      View full details
                    </Link>
                  </Button>
                </div>
                <details className="mt-4 border-t border-border pt-3">
                  <summary className="cursor-pointer text-sm font-semibold text-primary-light">
                    Offer and message history ({item.offerHistory?.length ?? 0})
                  </summary>
                  <ol className="mt-3 space-y-3">
                    {item.offerHistory?.map((event, index) => (
                      <li
                        key={`${event.createdAt}-${index}`}
                        className="rounded-lg bg-elevated p-3 text-sm"
                      >
                        <p className="font-semibold capitalize">
                          {event.action.replaceAll("_", " ")}
                          {event.amount != null ? ` · ${money(event.amount)}` : ""}
                        </p>
                        {event.message ? (
                          <p className="mt-1 text-muted-foreground">{event.message}</p>
                        ) : null}
                        <time className="mt-1 block text-xs text-muted-foreground">
                          {new Date(event.createdAt).toLocaleString()}
                        </time>
                      </li>
                    ))}
                  </ol>
                </details>
                {canCounter ? (
                  <form
                    className="mt-4 grid gap-3 rounded-xl bg-elevated p-4 sm:grid-cols-[1fr_2fr_auto]"
                    onSubmit={(event) => {
                      event.preventDefault();
                      void act(item, "counteroffer");
                    }}
                  >
                    <label className="text-sm font-medium">
                      {mode === "my" ? "Revised offer" : "Counteroffer"}
                      <input
                        required
                        min="1"
                        type="number"
                        step="1"
                        value={amounts[item._id] ?? ""}
                        onChange={(event) =>
                          setAmounts((previous) => ({
                            ...previous,
                            [item._id]: event.target.value,
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2"
                      />
                    </label>
                    <label className="text-sm font-medium">
                      Message (optional)
                      <input
                        maxLength={2000}
                        value={messages[item._id] ?? ""}
                        onChange={(event) =>
                          setMessages((previous) => ({
                            ...previous,
                            [item._id]: event.target.value,
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2"
                      />
                    </label>
                    <Button className="self-end" disabled={busyId === item._id}>
                      {busyId === item._id
                        ? "Sending…"
                        : mode === "my"
                          ? "Revise offer"
                          : "Counteroffer"}
                    </Button>
                  </form>
                ) : null}
                {canDecide ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button disabled={busyId === item._id} onClick={() => void act(item, "accept")}>
                      Accept
                    </Button>
                    <Button
                      variant="outline"
                      disabled={busyId === item._id}
                      onClick={() => void act(item, "reject")}
                    >
                      Reject
                    </Button>
                    {mode === "my" ? (
                      <Button
                        variant="outline"
                        disabled={busyId === item._id}
                        onClick={() => void act(item, "withdraw")}
                      >
                        Withdraw
                      </Button>
                    ) : null}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-card p-8 text-center">
          <h2 className="font-bold">No negotiations yet</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            New offers and responses will appear here with their complete history.
          </p>
        </div>
      )}
    </PageShell>
  );
}
function money(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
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
