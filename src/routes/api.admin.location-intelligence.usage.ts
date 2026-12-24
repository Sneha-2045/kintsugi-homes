import { createFileRoute } from "@tanstack/react-router";
import { resolveAuthUser } from "@/server/auth-router";
import { locationDispatch, locationFailure } from "@/server/location-intelligence/dispatch";
export const Route = createFileRoute("/api/admin/location-intelligence/usage")({
  server: { handlers: { GET: async ({ request }) => {
    try {
      const user = await resolveAuthUser(request);
      return Response.json(await locationDispatch("GET", "usage", undefined, user), { headers: { "Cache-Control": "no-store" } });
    } catch (error) {
      const failure = locationFailure(error);
      return Response.json(failure.body, { status: failure.status });
    }
  } } },
});
