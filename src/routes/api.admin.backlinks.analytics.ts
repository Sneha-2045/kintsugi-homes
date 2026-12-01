import { createFileRoute } from "@tanstack/react-router";
import { backlinkAnalytics } from "@/lib/backlinks-api.server";

export const Route = createFileRoute("/api/admin/backlinks/analytics")({
  server: { handlers: { GET: ({ request }) => backlinkAnalytics(request) } },
});
