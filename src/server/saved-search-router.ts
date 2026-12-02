import { createHash } from "node:crypto";
import { Router, type Request, type Response, type NextFunction } from "express";
import { z } from "zod";
import { authenticate, type AuthenticatedRequest } from "./auth-router.ts";
import { connectMongo } from "./mongo.ts";
import { SavedSearch } from "./models.ts";

export const savedSearchRouter = Router();
const filtersSchema = z.record(z.string(), z.string().trim().max(120)).refine((filters) => Object.keys(filters).length > 0, "Add at least one filter before saving.").refine((filters) => !filters["source"] || ["mls", "us", "japan"].includes(filters["source"]), "Unsupported search source.").refine((filters) => !filters["kind"] || ["all", "sale", "lease"].includes(filters["kind"]), "Unsupported listing type.");
const safeFilters = filtersSchema.superRefine((filters, ctx) => {
  const allowed = new Set(["source", "q", "city", "region", "state", "kind", "minPrice", "maxPrice", "minBedrooms", "category", "bedrooms", "status"]);
  for (const key of Object.keys(filters)) if (!allowed.has(key)) ctx.addIssue({ code: "custom", path: [key], message: "Unsupported filter." });
  for (const key of ["minPrice", "maxPrice", "minBedrooms", "bedrooms"]) if (filters[key] !== undefined) {
    const n = Number(filters[key]); const integer = key === "minBedrooms" || key === "bedrooms";
    if (!Number.isFinite(n) || n < 0 || n > (integer ? 20 : 1_000_000_000) || (integer && !Number.isInteger(n))) ctx.addIssue({ code: "custom", path: [key], message: "Invalid filter value." });
  }
  if (filters["minPrice"] && filters["maxPrice"] && Number(filters["minPrice"]) > Number(filters["maxPrice"])) ctx.addIssue({ code: "custom", path: ["maxPrice"], message: "Minimum price must not exceed maximum price." });
});
const wrap = (handler: (req: Request, res: Response) => Promise<unknown>) => async (req: Request, res: Response, next: NextFunction) => { try { await handler(req, res); } catch (error) { next(error); } };
const uid = (req: Request) => (req as AuthenticatedRequest).authUser!.id;
const param = (req: Request, key: string) => { const value = req.params[key]; return Array.isArray(value) ? value[0] ?? "" : value ?? ""; };
const dto = (row: any) => ({ id: String(row._id), name: row.name, filters: row.filters ?? {}, alerts_enabled: row.alertsEnabled, alert_frequency: row.alertFrequency, last_checked_at: row.lastCheckedAt?.toISOString() ?? null, last_match_count: row.lastMatchCount ?? null, match_count_checked_at: row.matchCountCheckedAt?.toISOString() ?? null, last_notification_at: row.lastNotificationAt?.toISOString() ?? null, created_at: row.createdAt.toISOString(), criteria_hash: row.criteriaHash });
const hash = (filters: Record<string, string>) => {
  const normalized = Object.fromEntries(Object.entries(filters).sort(([a], [b]) => a.localeCompare(b)));
  return createHash("sha256").update(JSON.stringify(normalized)).digest("hex");
};

savedSearchRouter.use(authenticate);
savedSearchRouter.get("/", wrap(async (req, res) => { await connectMongo(); const rows = await SavedSearch.find({ userId: uid(req) }).sort({ createdAt: -1 }).lean(); return res.json({ searches: rows.map(dto) }); }));
savedSearchRouter.post("/", wrap(async (req, res) => {
  await connectMongo(); const body = z.object({ name: z.string().trim().min(1).max(80), filters: safeFilters }).strict().parse(req.body); const criteriaHash = hash(body.filters);
  const existing = await SavedSearch.findOne({ userId: uid(req), criteriaHash }).lean(); if (existing) return res.json({ duplicate: true, name: existing.name });
  try { await SavedSearch.create({ userId: uid(req), name: body.name, filters: body.filters, criteriaHash }); return res.status(201).json({ duplicate: false, name: body.name }); }
  catch (error) { if (error && typeof error === "object" && "code" in error && error.code === 11000) return res.json({ duplicate: true, name: body.name }); throw error; }
}));
savedSearchRouter.patch("/:id", wrap(async (req, res) => {
  await connectMongo(); const id = param(req, "id"); if (!/^[a-f\d]{24}$/i.test(id)) return res.status(400).json({ error: "Invalid saved search." });
  const body = z.object({ name: z.string().trim().min(1).max(80).optional(), filters: safeFilters.optional(), alertFrequency: z.enum(["disabled", "daily", "weekly"]).optional() }).strict().parse(req.body);
  const updates: Record<string, unknown> = {}; if (body.name) updates["name"] = body.name;
  if (body.filters) { updates["filters"] = body.filters; updates["criteriaHash"] = hash(body.filters); }
  if (body.alertFrequency) { updates["alertFrequency"] = body.alertFrequency; updates["alertsEnabled"] = body.alertFrequency !== "disabled"; }
  try { const row = await SavedSearch.findOneAndUpdate({ _id: id, userId: uid(req) }, { $set: updates }, { new: true, runValidators: true }).lean(); return row ? res.json({ success: true }) : res.status(404).json({ error: "Saved search not found." }); }
  catch (error) { if (error && typeof error === "object" && "code" in error && error.code === 11000) return res.status(409).json({ error: "A saved search with those filters already exists." }); throw error; }
}));
savedSearchRouter.delete("/:id", wrap(async (req, res) => { await connectMongo(); const id = param(req, "id"); if (!/^[a-f\d]{24}$/i.test(id)) return res.status(400).json({ error: "Invalid saved search." }); await SavedSearch.deleteOne({ _id: id, userId: uid(req) }); return res.status(204).end(); }));
