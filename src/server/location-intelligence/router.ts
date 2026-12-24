import { Router, type Request } from "express";
import { resolveAuthUser } from "../auth-router.ts";
import { LocationError, placePhoto } from "./service.ts";
import { locationDispatch, locationFailure } from "./dispatch.ts";
export const locationRouter = Router();
locationRouter.get("/photo", async (req, res) => {
  try {
    const user = await resolveAuthUser(req);
    if (!user) throw new LocationError(401, "Sign in to use Location Intelligence.");
    const name = typeof req.query["name"] === "string" ? req.query["name"] : "";
    const photo = await placePhoto(name, { userId: user.id });
    return res.set({
      "Cache-Control": "private, no-store, max-age=0",
      "Content-Type": photo.contentType,
      "X-Content-Type-Options": "nosniff",
    }).send(Buffer.from(photo.bytes));
  } catch (error) {
    const failure = locationFailure(error);
    return res.status(failure.status).json(failure.body);
  }
});
locationRouter.use(async (req, res) => {
  try {
    const path = req.path.replace(/^\/+|\/+$/g, "");
    const user = path === "health" ? null : await resolveAuthUser(req);
    const result = await locationDispatch(req.method, path, req.body, user);
    res.set("Cache-Control", "no-store").json(result);
  } catch (error) {
    const failure = locationFailure(error);
    res.status(failure.status).json(failure.body);
  }
});
