import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AdminGate } from "./index";
import { PageShell } from "@/components/layout/PageShell";
import { api } from "@/lib/api";

export const Route = createFileRoute("/_authenticated/admin/location-intelligence")({
  component: () => <AdminGate><LocationUsage /></AdminGate>,
});
type Usage = {
  config: { enabled: boolean; configured: Record<string, boolean>; limits: { dailyLimit: number }; cache: string };
  month: string; usage: null | { requests: number; failures: number; operations: Record<string, number>; days: Record<string, number> };
  reportCount: number;
};
function LocationUsage() {
  const query = useQuery({ queryKey: ["location-usage"], queryFn: () => api<Usage>("/api/admin/location-intelligence/usage") });
  return <PageShell title="Location Intelligence usage" description="Google Maps configuration and application-side request counts.">
    {query.isPending && <p>Loading usage…</p>}
    {query.error && <p role="alert" className="text-destructive">{query.error.message}</p>}
    {query.data && <div className="space-y-4">
      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-lg font-semibold">Configuration</h2>
        <p>Location services: {query.data.config.enabled ? "Enabled" : "Disabled"}</p>
        {Object.entries(query.data.config.configured).map(([name, ready]) => <p key={name} className="text-sm">{name}: {ready ? "Key configured" : "Key missing"}</p>)}
        <p className="text-sm">Cache: {query.data.config.cache}</p>
      </section>
      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-lg font-semibold">{query.data.month} · UTC</h2>
        <p>Requests: {query.data.usage?.requests ?? 0} · Failed: {query.data.usage?.failures ?? 0}</p>
        <p>Daily request limit: {query.data.config.limits.dailyLimit || "No limit configured"}</p>
        {Object.entries(query.data.usage?.operations ?? {}).map(([name, count]) => <p key={name} className="text-sm">{name}: {count}</p>)}
        <p>Saved reports: {query.data.reportCount}</p>
      </section>
    </div>}
  </PageShell>;
}
