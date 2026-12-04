import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth, type AccountType } from "@/components/auth/AuthProvider";
import { api } from "@/lib/api";
import { Button } from "@/components/common/Button";
import { PageShell } from "@/components/layout/PageShell";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [{ name: "robots", content: "noindex,nofollow" }] }),
  component: ProfilePage,
});
function ProfilePage() {
  const { user, loading, logout, refresh } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    displayName: "",
    phone: "",
    accountType: "buyer" as AccountType,
  });
  const [message, setMessage] = useState<string | null>(null);
  useEffect(() => {
    if (!loading && !user) void navigate({ to: "/login" });
    if (user)
      setForm({
        displayName: user.displayName ?? "",
        phone: user.phone ?? "",
        accountType: user.accountType ?? "buyer",
      });
  }, [loading, user, navigate]);
  async function save(event: FormEvent) {
    event.preventDefault();
    await api("/api/users/profile", { method: "PUT", body: JSON.stringify(form) });
    await refresh();
    setMessage("Profile updated.");
  }
  if (!user) return null;
  return (
    <PageShell title="Profile settings" description="Manage your Rylestate account information.">
      <form
        onSubmit={(event) => void save(event)}
        className="mx-auto max-w-2xl space-y-5 rounded-2xl border border-border bg-card p-6"
      >
        <label className="block text-sm font-semibold">
          Email
          <input
            className="mt-2 h-11 w-full rounded-lg border border-border bg-elevated px-3 text-muted-foreground"
            value={user.email}
            disabled
          />
        </label>
        <label className="block text-sm font-semibold">
          Full name
          <input
            className="mt-2 h-11 w-full rounded-lg border border-border bg-elevated px-3"
            value={form.displayName}
            onChange={(event) => setForm({ ...form, displayName: event.target.value })}
            required
          />
        </label>
        <label className="block text-sm font-semibold">
          Phone
          <input
            className="mt-2 h-11 w-full rounded-lg border border-border bg-elevated px-3"
            value={form.phone}
            onChange={(event) => setForm({ ...form, phone: event.target.value })}
            required
          />
        </label>
        <label className="block text-sm font-semibold">
          Account type
          <select
            className="mt-2 h-11 w-full rounded-lg border border-border bg-elevated px-3"
            value={form.accountType}
            onChange={(event) =>
              setForm({ ...form, accountType: event.target.value as AccountType })
            }
          >
            <option value="buyer">Buyer</option>
            <option value="seller">Seller</option>
            <option value="tenant">Tenant</option>
            <option value="landlord">Landlord</option>
          </select>
        </label>
        {message ? <p className="text-sm text-success">{message}</p> : null}
        <div className="flex flex-wrap gap-3">
          <Button>Save changes</Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              void logout();
              void navigate({ to: "/" });
            }}
          >
            <LogOut className="h-4 w-4" />
            Log out
          </Button>
        </div>
      </form>
    </PageShell>
  );
}
