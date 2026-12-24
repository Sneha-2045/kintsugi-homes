import { createFileRoute } from "@tanstack/react-router";
import { resolveAuthUser } from "@/server/auth-router";
import { locationDispatch, locationFailure } from "@/server/location-intelligence/dispatch";
export const Route = createFileRoute("/api/properties/$id/location-intelligence")({
  server: { handlers: { GET: async ({ request, params }) => {
    try {
      const user = await resolveAuthUser(request);
      return Response.json(await locationDispatch("GET", "property/" + params.id, undefined, user), { headers: { "Cache-Control": "no-store" } });
    } catch (error) {
      const failure = locationFailure(error);
      return Response.json(failure.body, { status: failure.status });
    }
  } } },
});
