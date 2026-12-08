import { createFileRoute } from "@tanstack/react-router";
import { AdminGate } from "./index";
import { TenantMatchingAdmin } from "@/components/tenant-matching/TenantMatching";

export const Route = createFileRoute("/_authenticated/admin/tenant-matching")({
  head: () => ({ meta: [{ title: "Tenant matching admin · Rylestate" }, { name: "robots", content: "noindex,nofollow" }] }),
  component: () => <AdminGate><TenantMatchingAdmin /></AdminGate>,
});
