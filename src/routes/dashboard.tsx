import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Bookmark, CalendarDays, CreditCard, LogOut, UserRound } from "lucide-react";
import { useEffect } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { Button } from "@/components/common/Button";
import { PageShell } from "@/components/layout/PageShell";

export const Route = createFileRoute("/dashboard")({ component: DashboardPage });
const items = [
  {
    label: "Saved properties",
    text: "Review your shortlist.",
    to: "/saved-properties",
    icon: Bookmark,
  },
  { label: "My bookings", text: "Manage property viewings.", to: "/profile", icon: CalendarDays },
  { label: "Payments", text: "Membership and payment history.", to: "/pricing", icon: CreditCard },
  {
    label: "Profile settings",
    text: "Update your account details.",
    to: "/profile",
    icon: UserRound,
  },
] as const;
function DashboardPage() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    if (!loading && !user) void navigate({ to: "/login" });
  }, [loading, user, navigate]);
  if (!user) return null;
  return (
    <PageShell
      title={`Welcome${user.displayName ? `, ${user.displayName}` : ""}`}
      description={`${user.accountType ?? "Member"} account dashboard`}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {items.map(({ label, text, to, icon: Icon }) => (
          <Link
            key={label}
            to={to}
            className="rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/50"
          >
            <Icon className="h-5 w-5 text-primary-light" />
            <h2 className="mt-4 font-bold text-foreground">{label}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{text}</p>
          </Link>
        ))}
      </div>
      <Button
        type="button"
        variant="outline"
        className="mt-6"
        onClick={() => {
          void logout();
          void navigate({ to: "/" });
        }}
      >
        <LogOut className="h-4 w-4" />
        Log out
      </Button>
    </PageShell>
  );
}
