import { Router, type Request } from "express";
import { resolveAuthUser } from "../auth-router.ts";
import { locationDispatch, locationFailure } from "./dispatch.ts";
export const locationRouter = Router();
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
