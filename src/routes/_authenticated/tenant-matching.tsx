import { createFileRoute } from "@tanstack/react-router";
import { TenantMatching } from "@/components/tenant-matching/TenantMatching";

export const Route = createFileRoute("/_authenticated/tenant-matching")({
  head: () => ({ meta: [{ title: "Tenant matching · Rylestate" }, { name: "robots", content: "noindex,nofollow" }] }),
  component: TenantMatching,
});
