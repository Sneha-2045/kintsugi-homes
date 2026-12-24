import { RepliersError } from "@/lib/repliers.server";
import { createFileRoute } from "@tanstack/react-router";
import { resolveAuthUser } from "@/server/auth-router";
import { propertySyncAdminGet, propertySyncAdminPost } from "@/server/property-sync-admin";

async function admin(request: Request) {
  const user = await resolveAuthUser(request);
  return user?.roles?.includes("admin") ? user : null;
}
export const Route = createFileRoute("/api/admin/property-sync")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        if (!(await admin(request)))
          return Response.json({ error: "Admin access required." }, { status: 403 });
        try {
          return Response.json(await propertySyncAdminGet(new URL(request.url).searchParams), {
            headers: { "Cache-Control": "private, no-store" },
          });
        } catch {
          return Response.json(
            { error: "Property inventory status is unavailable." },
            { status: 503 },
          );
        }
      },
      POST: async ({ request }) => {
        const user = await admin(request);
        if (!user) return Response.json({ error: "Admin access required." }, { status: 403 });
        try {
          const result = await propertySyncAdminPost(await request.json(), user.id);
          return Response.json(result.body, { status: result.status });
        } catch (error) {
          if (error instanceof RepliersError) return Response.json({ error: { code: error.code, message: error.message } }, { status: error.status });
          return Response.json({ error: "Invalid property sync request." }, { status: 400 });
        }
      },
    },
  },
});
