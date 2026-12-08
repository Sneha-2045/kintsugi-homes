import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  Bookmark,
  CalendarDays,
  CreditCard,
  Handshake,
  Bell,
  LogOut,
  UserRound,
  Sparkles,
  UsersRound,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { Button } from "@/components/common/Button";
import { PageShell } from "@/components/layout/PageShell";
import { api } from "@/lib/api";
import { AIAssistantLauncher } from "@/components/ai-investor/AIInvestorExperience";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ name: "robots", content: "noindex,nofollow" }] }),
  component: DashboardPage,
});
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
    label: "My negotiations",
    text: "Track offers and responses.",
    to: "/negotiations",
    icon: Handshake,
  },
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
  const [notifications, setNotifications] = useState<
    Array<{ _id: string; message: string; readAt?: string | null; createdAt: string }>
  >([]);
  const loadNotifications = useCallback(async () => {
    try {
      const result = await api<{ notifications: typeof notifications }>(
        "/api/negotiations/notifications",
      );
      setNotifications(result.notifications);
    } catch {
      setNotifications([]);
    }
  }, []);
  useEffect(() => {
    if (!loading && !user) void navigate({ to: "/login" });
  }, [loading, user, navigate]);
  useEffect(() => {
    if (user) void loadNotifications();
  }, [user, loadNotifications]);
  async function markRead(id: string) {
    try {
      await api(`/api/negotiations/notifications/${id}/read`, { method: "PATCH", body: "{}" });
      await loadNotifications();
    } catch {
      /* Keep the notification visible if marking it read fails. */
    }
  }
  if (!user) return null;
  return (
    <PageShell
      title={`Welcome${user.displayName ? `, ${user.displayName}` : ""}`}
      description={`${user.accountType ?? "Member"} account dashboard`}
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#c8a95e]/35 bg-gradient-to-r from-[#102033] to-[#1a2b40] p-5 text-white sm:p-6">
        <div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#d9bc78]">Personalized property search</p><h2 className="mt-2 text-xl font-semibold">Tell Rylestate what you’re looking for.</h2><p className="mt-1 text-sm text-slate-300">Build a preference profile and preview connected listings.</p></div>
        <AIAssistantLauncher />
      </div>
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
        <Link to="/tenant-matching" className="rounded-2xl border border-[#c8a95e]/40 bg-gradient-to-br from-[#102033] to-[#1a2b40] p-6 text-white transition hover:border-[#d9bc78]">
          <Sparkles className="h-5 w-5 text-[#d9bc78]" />
          <h2 className="mt-4 font-bold">Tenant Matching Agent</h2>
          <p className="mt-2 text-sm text-slate-300">Find current rental listings that fit your requirements.</p>
          <span className="mt-4 inline-flex text-sm font-semibold text-[#d9bc78]">Find property matches →</span>
        </Link>
        {user.roles.includes("admin") ? <Link to="/admin/tenant-matching" className="rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/50">
          <UsersRound className="h-5 w-5 text-primary-light" />
          <h2 className="mt-4 font-bold text-foreground">Manage tenant matches</h2>
          <p className="mt-2 text-sm text-muted-foreground">Review matching requests, approve recommendations, and inspect delivery logs.</p>
        </Link> : null}
        <Link
          to="/negotiate"
          className="rounded-2xl border border-primary/40 bg-primary/10 p-6 transition-colors hover:border-primary hover:bg-primary/15"
        >
          <Handshake className="h-5 w-5 text-primary-light" />
          <h2 className="mt-4 font-bold text-foreground">Negotiate Property Price</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Choose a listing and send a secure offer to its owner or agent.
          </p>
        </Link>
        {user.accountType === "seller" ||
        user.accountType === "landlord" ||
        user.roles.includes("admin") ? (
          <Link
            to="/negotiations/requests"
            className="rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/50"
          >
            <Handshake className="h-5 w-5 text-primary-light" />
            <h2 className="mt-4 font-bold text-foreground">Offer requests</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Review and respond to offers on assigned listings.
            </p>
          </Link>
        ) : null}
      </div>
      <section
        className="mt-8 rounded-2xl border border-border bg-card p-5"
        aria-labelledby="negotiation-notifications"
      >
        <div className="flex items-center gap-2">
          <Bell className="h-5 w-5 text-primary-light" />
          <h2 id="negotiation-notifications" className="font-bold">
            Negotiation notifications
          </h2>
        </div>
        {notifications.length ? (
          <ul className="mt-4 space-y-2">
            {notifications.slice(0, 10).map((notification) => (
              <li
                key={notification._id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-elevated p-3 text-sm"
              >
                <span>
                  {notification.message}
                  <span className="ml-2 text-xs text-muted-foreground">
                    {new Date(notification.createdAt).toLocaleDateString()}
                  </span>
                </span>
                {!notification.readAt ? (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => void markRead(notification._id)}
                  >
                    Mark read
                  </Button>
                ) : (
                  <span className="text-xs text-muted-foreground">Read</span>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">Offer updates will appear here.</p>
        )}
      </section>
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
