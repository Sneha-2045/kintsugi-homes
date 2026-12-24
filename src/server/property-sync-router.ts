import { RepliersError } from "../lib/repliers.server.ts";
import { Router } from "express";
import { authenticate, requireRole, type AuthenticatedRequest } from "./auth-router.ts";
import { safeMongoError } from "./mongo.ts";
import { propertySyncAdminGet, propertySyncAdminPost } from "./property-sync-admin.ts";

export const propertySyncRouter = Router();
propertySyncRouter.use(authenticate, requireRole("admin"));
propertySyncRouter.get("/", async (request, response) => {
  try {
    const params = new URL(request.originalUrl, "http://localhost").searchParams;
    response.set("Cache-Control", "private, no-store").json(await propertySyncAdminGet(params));
  } catch {
    response.status(503).json({ error: "Property inventory status is unavailable." });
  }
});
propertySyncRouter.post("/", async (request, response) => {
  try {
    const result = await propertySyncAdminPost(
      request.body,
      (request as AuthenticatedRequest).authUser!.id,
    );
    response.status(result.status).json(result.body);
  } catch (error) {
    if (error instanceof RepliersError) {
      response.status(error.status).json({ error: { code: error.code, message: error.message } });
      return;
    }
    response.status(400).json({ error: safeMongoError(error).message.slice(0, 500) });
  }
});
