import { createFileRoute } from "@tanstack/react-router";
import { errorResponse, RepliersError } from "@/lib/repliers.server";
import { publicInventory } from "@/server/property-inventory-api";

export const Route = createFileRoute("/api/properties")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          return Response.json(await publicInventory(new URL(request.url).searchParams), {
            headers: { "Cache-Control": "private, max-age=15, stale-while-revalidate=30" },
          });
        } catch (error) {
          if (error instanceof RepliersError) return errorResponse(error);
          return Response.json(
            {
              error: {
                code: "INVENTORY_SEARCH_FAILED",
                message: "Property inventory could not be searched.",
              },
            },
            { status: 503 },
          );
        }
      },
    },
  },
});
