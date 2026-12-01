import { createFileRoute } from "@tanstack/react-router";
import { deleteBacklink, updateBacklink } from "@/lib/backlinks-api.server";

export const Route = createFileRoute("/api/admin/backlinks/$id")({
  server: { handlers: {
    PATCH: ({ request, params }) => updateBacklink(request, params.id),
    DELETE: ({ request, params }) => deleteBacklink(request, params.id),
  } },
});
