import { createFileRoute } from "@tanstack/react-router";
import { getPropertyListingDetail } from "@/server/property-service";

export const Route = createFileRoute("/api/properties/$id")({
  server: { handlers: { GET: async ({ params }) => {
    try {
      const listing = await getPropertyListingDetail(params.id);
      return listing ? Response.json(listing, { headers: { "Cache-Control": "private, max-age=10" } }) : Response.json({ error: { message: "Listing unavailable." } }, { status: 404 });
    } catch { return Response.json({ error: { message: "Listing unavailable." } }, { status: 503 }); }
  } } },
});
