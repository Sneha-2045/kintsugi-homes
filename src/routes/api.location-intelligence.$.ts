import { createFileRoute } from "@tanstack/react-router";
import { resolveAuthUser } from "@/server/auth-router";
import { locationDispatch, locationFailure } from "@/server/location-intelligence/dispatch";

async function handle(request: Request, path: string) {
  try {
    const user = path === "health" ? null : await resolveAuthUser(request);
    const body = request.method === "POST" ? await request.json() : undefined;
    return Response.json(await locationDispatch(request.method, path, body, user), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const failure = locationFailure(error);
    return Response.json(failure.body, { status: failure.status });
  }
}
export const Route = createFileRoute("/api/location-intelligence/$")({
  server: { handlers: {
    GET: ({ request, params }) => handle(request, params._splat ?? ""),
    POST: ({ request, params }) => handle(request, params._splat ?? ""),
  } },
});
