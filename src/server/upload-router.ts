import { randomUUID } from "node:crypto";
import { Router } from "express";
import { authenticate, requireRole } from "./auth-router.ts";
import { connectMongo } from "./mongo.ts";
import { StorageObject } from "./models.ts";

export const uploadRouter = Router();
const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"]);
const maxBytes = 8 * 1024 * 1024;

uploadRouter.post("/", authenticate, requireRole("admin"), async (request, response, next) => {
  try {
    const type = request.get("content-type")?.split(";")[0]?.trim().toLowerCase() ?? "";
    if (!allowedTypes.has(type)) return response.status(415).json({ error: "Upload a JPEG, PNG, WebP, GIF, or AVIF image." });
    if (!Buffer.isBuffer(request.body) || request.body.length === 0 || request.body.length > maxBytes)
      return response.status(413).json({ error: "Images must be between 1 byte and 8 MB." });
    await connectMongo();
    const objectKey = randomUUID();
    const base = process.env["API_PUBLIC_URL"] ?? process.env["RENDER_EXTERNAL_URL"] ?? `${request.protocol}://${request.get("host")}`;
    const url = new URL(`/api/uploads/${objectKey}`, base).toString();
    await StorageObject.create({ legacyPath: `mongo/${objectKey}`, objectKey, contentType: type, size: request.body.length, data: request.body, url });
    return response.status(201).json({ objectKey, url });
  } catch (error) { return next(error); }
});

uploadRouter.get("/:key", async (request, response, next) => {
  try {
    await connectMongo();
    const object = await StorageObject.findOne({ objectKey: request.params["key"] }).select("+data contentType").lean();
    if (!object?.data) return response.status(404).end();
    response.setHeader("Content-Type", object.contentType ?? "application/octet-stream");
    response.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    response.setHeader("X-Content-Type-Options", "nosniff");
    return response.send(object.data);
  } catch (error) { return next(error); }
});

uploadRouter.delete("/:key", authenticate, requireRole("admin"), async (request, response, next) => {
  try {
    await connectMongo();
    await StorageObject.deleteOne({ objectKey: request.params["key"] });
    return response.status(204).end();
  } catch (error) { return next(error); }
});
