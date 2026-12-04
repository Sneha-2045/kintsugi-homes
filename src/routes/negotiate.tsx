import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { Button } from "@/components/common/Button";
import { PageShell } from "@/components/layout/PageShell";
import { ApiError, api } from "@/lib/api";

export const Route = createFileRoute("/negotiate")({
  head: () => ({ meta: [{ name: "robots", content: "noindex,nofollow" }] }),
  component: NegotiatePage,
});

type NegotiableProperty = {
  id: string;
  title: string;
  address: string;
  askingPrice: number;
  currency: string;
  listingType: string;
  isSaved: boolean;
};

function NegotiatePage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [properties, setProperties] = useState<NegotiableProperty[]>([]);
  const [search, setSearch] = useState("");
  const [propertyId, setPropertyId] = useState("");
  const [offerPrice, setOfferPrice] = useState("");
  const [phone, setPhone] = useState("");
  const [financingMethod, setFinancingMethod] = useState("Mortgage");
  const [preferredClosingDate, setPreferredClosingDate] = useState("");
  const [message, setMessage] = useState("");
  const [loadingProperties, setLoadingProperties] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [submittedId, setSubmittedId] = useState("");
  const submitGuard = useRef(false);

  useEffect(() => {
    if (!authLoading && !user) void navigate({ to: "/login" });
  }, [authLoading, user, navigate]);

  useEffect(() => {
    if (!user) return;
    setPhone(user.phone ?? "");
    const queryPropertyId = new URLSearchParams(window.location.search).get("propertyId");
    if (queryPropertyId) setPropertyId(queryPropertyId);
  }, [user]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    const timer = window.setTimeout(
      () => {
        setLoadingProperties(true);
        void api<{ properties: NegotiableProperty[] }>(
          `/api/negotiations/properties${search.trim() ? `?q=${encodeURIComponent(search.trim())}` : ""}`,
        )
          .then((result) => {
            if (!active) return;
            setProperties(result.properties);
            setPropertyId((current) =>
              current && result.properties.some((property) => property.id === current)
                ? current
                : "",
            );
          })
          .catch((cause) => {
            if (active)
              setError(
                cause instanceof ApiError ? cause.message : "Properties could not be loaded.",
              );
          })
          .finally(() => {
            if (active) setLoadingProperties(false);
          });
      },
      search.trim() ? 250 : 0,
    );
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [search, user]);

  const selected = properties.find((property) => property.id === propertyId);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitGuard.current) return;
    setError("");
    if (!selected) {
      setError("Choose an available property before submitting your offer.");
      return;
    }
    if (!Number.isFinite(Number(offerPrice)) || Number(offerPrice) <= 0) {
      setError("Enter an offer price greater than zero.");
      return;
    }
    setBusy(true);
    submitGuard.current = true;
    try {
      const result = await api<{ negotiation: { _id: string } }>("/api/negotiations", {
        method: "POST",
        body: JSON.stringify({
          propertyId,
          proposedPrice: Number(offerPrice),
          phone,
          financingMethod,
          preferredClosingDate,
          message: message.trim() || undefined,
        }),
      });
      setSubmittedId(result.negotiation._id);
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "Your offer could not be submitted.");
    } finally {
      submitGuard.current = false;
      setBusy(false);
    }
  }

  if (!user) return null;

  return (
    <PageShell
      title="Negotiate Property Price"
      description="Send a private offer to the owner or listing agent. Property price and address are verified from the listing database."
    >
      {submittedId ? (
        <section
          className="max-w-3xl rounded-2xl border border-success/40 bg-card p-6"
          role="status"
        >
          <h2 className="text-xl font-bold">Your offer was submitted</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            The offer is saved to your account. You can check its status or update it while it is
            pending.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/negotiations/$id" params={{ id: submittedId }}>
                View negotiation
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/negotiations">My negotiations</Link>
            </Button>
          </div>
        </section>
      ) : (
        <form
          onSubmit={(event) => void submit(event)}
          className="max-w-3xl space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-7"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="text-sm font-medium sm:col-span-2">
              Search properties
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by address, city, state, or property name"
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2.5"
              />
              <span className="mt-1 block text-xs text-muted-foreground">
                Saved listings with an assigned owner or agent appear first. Search other eligible
                database listings too.
              </span>
            </label>
            <label className="text-sm font-medium sm:col-span-2">
              Property selection
              <select
                required
                value={propertyId}
                onChange={(event) => {
                  setPropertyId(event.target.value);
                  setOfferPrice("");
                }}
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2.5"
              >
                <option value="">
                  {loadingProperties ? "Loading properties…" : "Choose a property"}
                </option>
                {properties.map((property) => (
                  <option key={property.id} value={property.id}>
                    {property.isSaved ? "★ Saved · " : ""}
                    {property.title} — {property.address}
                  </option>
                ))}
              </select>
              {!loadingProperties && properties.length === 0 ? (
                <span className="mt-1 block text-xs text-muted-foreground">
                  No priced active listings matched. Try another search.
                </span>
              ) : null}
            </label>
            <label className="text-sm font-medium sm:col-span-2">
              Property address
              <input
                readOnly
                value={selected?.address ?? "Select a property to view its address"}
                className="mt-1 w-full rounded-lg border border-border bg-elevated px-3 py-2.5 text-muted-foreground"
              />
            </label>
            <label className="text-sm font-medium">
              Listed / asking price
              <input
                readOnly
                value={selected ? money(selected.askingPrice, selected.currency) : "—"}
                className="mt-1 w-full rounded-lg border border-border bg-elevated px-3 py-2.5 text-muted-foreground"
              />
            </label>
            <label className="text-sm font-medium">
              Your offer price
              <input
                required
                min="1"
                step="1"
                type="number"
                inputMode="decimal"
                value={offerPrice}
                onChange={(event) => setOfferPrice(event.target.value)}
                placeholder="Enter your offer"
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2.5"
              />
            </label>
            <label className="text-sm font-medium">
              Full name
              <input
                required
                readOnly
                value={user.displayName ?? ""}
                className="mt-1 w-full rounded-lg border border-border bg-elevated px-3 py-2.5 text-muted-foreground"
              />
            </label>
            <label className="text-sm font-medium">
              Email
              <input
                required
                type="email"
                readOnly
                value={user.email}
                className="mt-1 w-full rounded-lg border border-border bg-elevated px-3 py-2.5 text-muted-foreground"
              />
            </label>
            <label className="text-sm font-medium">
              Phone number
              <input
                required
                type="tel"
                minLength={7}
                maxLength={40}
                pattern="[+0-9().\s-]{7,40}"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="(555) 555-0100"
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2.5"
              />
            </label>
            <label className="text-sm font-medium">
              Financing method
              <select
                required
                value={financingMethod}
                onChange={(event) => setFinancingMethod(event.target.value)}
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2.5"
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
                value={preferredClosingDate}
                onChange={(event) => setPreferredClosingDate(event.target.value)}
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2.5"
              />
            </label>
            <label className="text-sm font-medium sm:col-span-2">
              Additional message (optional)
              <textarea
                maxLength={2000}
                rows={4}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Share any details that could help the owner or agent review your offer."
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2.5"
              />
            </label>
          </div>
          {error ? (
            <p
              role="alert"
              className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
            >
              {error}
            </p>
          ) : null}
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={busy || loadingProperties}>
              {busy ? "Submitting offer…" : "Submit Negotiation"}
            </Button>
            <Button asChild variant="outline">
              <Link to="/dashboard">Cancel</Link>
            </Button>
          </div>
        </form>
      )}
    </PageShell>
  );
}

function money(amount: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

function today() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}
