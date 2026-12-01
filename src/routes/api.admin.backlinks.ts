import { createFileRoute } from "@tanstack/react-router";
import { createBacklink, listBacklinks } from "@/lib/backlinks-api.server";

export const Route = createFileRoute("/api/admin/backlinks")({
  server: { handlers: {
    GET: ({ request }) => listBacklinks(request),
    POST: ({ request }) => createBacklink(request),
  } },
});
