import { Router } from "express";
import { Types } from "mongoose";
import { z } from "zod";
import { authenticate, requireRole, type AuthenticatedRequest } from "./auth-router.ts";
import { connectMongo } from "./mongo.ts";
import { ChatToolAudit, PropertyIntelligenceReport, PropertyModel } from "./models.ts";
import { enqueuePropertyAnalysis } from "./property-intelligence.service.ts";

export const propertyAnalysisRouter = Router();
propertyAnalysisRouter.use(authenticate, requireRole("admin"));

propertyAnalysisRouter.get("/stats", async (_request, response, next) => {
  try {
    await connectMongo();
    const [properties, counts] = await Promise.all([
      PropertyModel.countDocuments({ status: { $ne: "draft" } }),
      PropertyIntelligenceReport.aggregate([{ $sort: { createdAt: -1 } }, { $group: { _id: "$propertyId", report: { $first: "$$ROOT" } } }, { $group: { _id: null, analyzed: { $sum: { $cond: [{ $eq: ["$report.status", "complete"] }, 1, 0] } }, pending: { $sum: { $cond: [{ $in: ["$report.status", ["queued", "processing"]] }, 1, 0] } }, duplicates: { $sum: { $cond: ["$report.duplicates.suspected", 1, 0] } }, lowQuality: { $sum: { $cond: [{ $lt: ["$report.quality.overall", 60] }, 1, 0] } }, quality: { $avg: "$report.quality.overall" } } }]),
    ]);
    const item = counts[0] ?? {};
    return response.json({ totalProperties: properties, analyzed: item.analyzed ?? 0, pending: item.pending ?? 0, duplicates: item.duplicates ?? 0, needingImprovement: item.lowQuality ?? 0, averageQuality: Math.round(item.quality ?? 0) });
  } catch (error) { return next(error); }
});

propertyAnalysisRouter.get("/audit", async (request, response, next) => {
  try {
    await connectMongo();
    const limit = Math.min(100, Math.max(1, Number(request.query["limit"]) || 50));
    const events = await ChatToolAudit.find({ toolName: { $in: ["analyse_property", "analyse_new_properties", "get_property_intelligence", "find_duplicate_properties", "get_low_quality_properties", "get_overpriced_properties", "generate_property_intelligence_report"] } })
      .sort({ createdAt: -1 }).limit(limit).select("userId toolName arguments status result error createdAt").lean();
    return response.json({ events });
  } catch (error) { return next(error); }
});

propertyAnalysisRouter.get("/reports", async (request, response, next) => {
  try {
    await connectMongo();
    const search = typeof request.query["q"] === "string" ? request.query["q"].trim().slice(0, 100) : "";
    const props = await PropertyModel.find({ status: { $ne: "draft" }, ...(search ? { $or: [{ title: new RegExp(escapeRegex(search), "i") }, { city: new RegExp(escapeRegex(search), "i") }, { address: new RegExp(escapeRegex(search), "i") }] } : {}) }).select("title city state prefecture propertyType price currency listingType images status updatedAt").sort({ updatedAt: -1 }).limit(250).lean();
    const ids = props.map((item) => item._id);
    const reports = await PropertyIntelligenceReport.find({ propertyId: { $in: ids } }).sort({ createdAt: -1 }).lean();
    const latest = new Map<string, (typeof reports)[number]>();
    for (const report of reports) if (!latest.has(String(report.propertyId))) latest.set(String(report.propertyId), report);
    return response.json({ reports: props.map((property) => ({ propertyId: String(property._id), property, report: latest.get(String(property._id)) ?? null })) });
  } catch (error) { return next(error); }
});

propertyAnalysisRouter.get("/reports/:propertyId", async (request, response, next) => {
  try {
    await connectMongo();
    const id = request.params["propertyId"];
    if (!id || !Types.ObjectId.isValid(id)) return response.status(400).json({ error: "Invalid property ID." });
    const [property, history] = await Promise.all([PropertyModel.findById(id).lean(), PropertyIntelligenceReport.find({ propertyId: id }).sort({ createdAt: -1 }).limit(25).lean()]);
    return property ? response.json({ property, report: history[0] ?? null, history }) : response.status(404).json({ error: "Property not found." });
  } catch (error) { return next(error); }
});

propertyAnalysisRouter.post("/analyze/:propertyId", async (request, response, next) => {
  try {
    const report = await enqueuePropertyAnalysis(request.params["propertyId"] ?? "", true);
    return report ? response.status(202).json({ reportId: String(report._id), status: "queued" }) : response.status(404).json({ error: "Property not found." });
  } catch (error) { return next(error); }
});
propertyAnalysisRouter.post("/reanalyze/:propertyId", async (request, response, next) => {
  try {
    const report = await enqueuePropertyAnalysis(request.params["propertyId"] ?? "", true);
    return report ? response.status(202).json({ reportId: String(report._id), status: "queued" }) : response.status(404).json({ error: "Property not found." });
  } catch (error) { return next(error); }
});

propertyAnalysisRouter.patch("/reports/:reportId/review", async (request, response, next) => {
  try {
    const body = z.object({
      missing: z.array(z.string().max(100)).max(30).optional(),
      recommendations: z.array(z.string().max(500)).max(30).optional(),
      propertyCorrections: z.object({
        price: z.number().finite().positive().optional(), buildingArea: z.number().finite().positive().optional(),
        city: z.string().trim().min(1).max(120).optional(), address: z.string().trim().min(1).max(240).optional(), location: z.string().trim().min(1).max(240).optional(),
        description: z.string().trim().min(20).max(30000).optional(), features: z.array(z.string().trim().min(1).max(300)).max(50).optional(),
        imageUrls: z.array(z.string().url().max(2048)).max(40).optional(),
      }).strict().optional(),
    }).strict().parse(request.body);
    const user = (request as AuthenticatedRequest).authUser!;
    if (body.propertyCorrections && Object.keys(body.propertyCorrections).length) {
      const changes = body.propertyCorrections;
      const $set: Record<string, unknown> = {
        ...(changes.price !== undefined ? { price: changes.price } : {}),
        ...(changes.buildingArea !== undefined ? { buildingArea: changes.buildingArea } : {}),
        ...(changes.city !== undefined ? { city: changes.city } : {}),
        ...(changes.address !== undefined ? { address: changes.address } : {}),
        ...(changes.location !== undefined ? { location: changes.location } : {}),
        ...(changes.description !== undefined ? { description: changes.description } : {}),
        ...(changes.features !== undefined ? { features: changes.features } : {}),
        ...(changes.imageUrls !== undefined ? { images: changes.imageUrls.map((url, sortOrder) => ({ url, sortOrder })) } : {}),
      };
      const reportForProperty = await PropertyIntelligenceReport.findById(request.params["reportId"]).select("propertyId").lean();
      if (!reportForProperty) return response.status(404).json({ error: "Report not found." });
      const property = await PropertyModel.findByIdAndUpdate(reportForProperty.propertyId, { $set }, { new: true, runValidators: true }).lean();
      if (!property) return response.status(404).json({ error: "Property not found." });
      await enqueuePropertyAnalysis(String(property._id));
    }
    const report = await PropertyIntelligenceReport.findByIdAndUpdate(request.params["reportId"], { $set: { ...(body.missing ? { missing: body.missing } : {}), ...(body.recommendations ? { recommendations: body.recommendations } : {}), reviewedAt: new Date(), reviewedBy: user.id } }, { new: true, runValidators: true }).lean();
    return report ? response.json({ report }) : response.status(404).json({ error: "Report not found." });
  } catch (error) { return next(error); }
});

function escapeRegex(value: string) { return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
