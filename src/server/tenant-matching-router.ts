import { Router } from "express";
import { z } from "zod";
import { authenticate, requireRole, type AuthenticatedRequest } from "./auth-router.ts";
import { connectMongo } from "./mongo.ts";
import { PropertyModel, TenantCommunication, TenantMatch, TenantProfile, User } from "./models.ts";
import { runTenantMatching, understandTenantRequirements } from "./tenant-matching.service.ts";

export const tenantMatchingRouter = Router();
tenantMatchingRouter.use(authenticate);
const actor = (request: AuthenticatedRequest) => request.authUser!;
const id = (request: AuthenticatedRequest) => actor(request).id;
const location = z.object({ country: z.string().trim().min(2).max(120), state: z.string().trim().max(120).optional(), city: z.string().trim().max(120).optional(), neighborhoods: z.array(z.string().trim().min(1).max(80)).max(20).default([]) }).strict();
const profileInput = z.object({
  fullName: z.string().trim().min(2).max(160), email: z.string().trim().email().max(254), phone: z.string().trim().max(40).optional(),
  communication: z.enum(["whatsapp", "email", "both"]), contactConsent: z.boolean(), locations: z.array(location).max(10).min(1),
  propertyTypes: z.array(z.string().trim().min(1).max(80)).max(10).default([]), minBudget: z.number().finite().min(0).max(100_000_000),
  maxBudget: z.number().finite().min(1).max(100_000_000), currency: z.string().regex(/^[A-Za-z]{3}$/),
  bedrooms: z.number().int().min(0).max(30).optional(), bathrooms: z.number().min(0).max(30).optional(), minSize: z.number().min(0).max(1_000_000).optional(),
  preferences: z.array(z.string().trim().min(1).max(80)).max(30).default([]), lifestyle: z.array(z.string().trim().min(1).max(100)).max(20).default([]),
  moveIn: z.enum(["immediately", "15_days", "30_days", "2_3_months", "flexible"]), flexibleBudget: z.boolean().default(false), rawRequirements: z.string().trim().max(4000).optional(),
}).strict().refine((value) => value.maxBudget >= value.minBudget, { message: "Maximum budget must be at least the minimum budget.", path: ["maxBudget"] });

tenantMatchingRouter.get("/me", async (request, response, next) => {
  try { await connectMongo(); const profile = await TenantProfile.findOne({ tenantId: id(request as AuthenticatedRequest) }).lean(); return response.json({ profile }); }
  catch (error) { return next(error); }
});
tenantMatchingRouter.put("/me", async (request, response, next) => {
  try {
    await connectMongo(); const user = actor(request as AuthenticatedRequest); const data = profileInput.parse(request.body);
    const understanding = await understandTenantRequirements(data.rawRequirements);
    const profile = await TenantProfile.findOneAndUpdate({ tenantId: user.id }, { $set: { ...data, ...(understanding ? { understanding } : {}), tenantId: user.id, active: true }, ...(!understanding ? { $unset: { understanding: 1 } } : {}) }, { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true });
    return response.json({ profile });
  } catch (error) { return next(error); }
});
tenantMatchingRouter.get("/me/matches", async (request, response, next) => {
  try {
    await connectMongo();
    const matches = await TenantMatch.find({ tenantId: id(request as AuthenticatedRequest) }).sort({ createdAt: -1 }).limit(10).populate("results.propertyId", "title price currency country state prefecture city address propertyType bedrooms bathrooms buildingArea images sourceUrl metadata").lean();
    return response.json({ matches });
  }
  catch (error) { return next(error); }
});
tenantMatchingRouter.patch("/me/matches/:matchId/feedback", async (request, response, next) => {
  try {
    await connectMongo();
    const user = actor(request as AuthenticatedRequest);
    const body = z.object({
      propertyId: z.string().regex(/^[a-f\d]{24}$/i),
      response: z.enum(["interested", "rejected", "too_expensive"]),
      newMaxBudget: z.number().finite().positive().max(100_000_000).optional(),
      confirmBudgetUpdate: z.boolean().default(false),
    }).strict().parse(request.body);
    if (body.newMaxBudget !== undefined && (body.response !== "too_expensive" || !body.confirmBudgetUpdate)) return response.status(400).json({ error: "A budget change requires a too-expensive response and explicit confirmation." });
    const match = await TenantMatch.findOne({ _id: String(request.params["matchId"]), tenantId: user.id, "results.propertyId": body.propertyId }).select("_id tenantId results").lean();
    if (!match) return response.status(404).json({ error: "Your matching result was not found." });
    if (body.newMaxBudget !== undefined) {
      const profile = await TenantProfile.findOne({ tenantId: user.id }).select("minBudget").lean();
      if (!profile || body.newMaxBudget < profile.minBudget) return response.status(400).json({ error: "The confirmed maximum budget must be at least your minimum budget." });
      await TenantProfile.updateOne({ tenantId: user.id }, { $set: { maxBudget: body.newMaxBudget } });
    }
    await TenantMatch.updateOne({ _id: match._id, tenantId: user.id, "results.propertyId": body.propertyId }, { $set: { "results.$.tenantResponse": body.response, "results.$.respondedAt": new Date() } });
    if (body.response === "rejected" || body.response === "too_expensive") {
      const prior = await TenantMatch.find({ tenantId: user.id, status: "complete", "results.tenantResponse": { $in: ["rejected", "too_expensive"] } }).select("results").lean();
      const excluded = prior.flatMap((record: any) => record.results.filter((item: any) => ["rejected", "too_expensive"].includes(item.tenantResponse)).map((item: any) => String(item.propertyId)));
      const alternatives = await runTenantMatching(user.id, user.id, [...new Set(excluded)]);
      return response.json({ responseRecorded: true, matchRunId: String(alternatives.matchRun._id), alternatives: alternatives.properties, budgetUpdated: body.newMaxBudget !== undefined });
    }
    return response.json({ responseRecorded: true, alternatives: [], budgetUpdated: false });
  } catch (error) { return next(error); }
});
tenantMatchingRouter.post("/me/match", async (request, response, next) => {
  try { await connectMongo(); const user = actor(request as AuthenticatedRequest); const result = await runTenantMatching(user.id, user.id); return response.status(201).json(result); }
  catch (error) { return next(error); }
});

tenantMatchingRouter.get("/admin/stats", requireRole("admin"), async (_request, response, next) => {
  try {
    await connectMongo();
    const [profiles, properties, matchCounts, sent, pending, active] = await Promise.all([
      TenantProfile.countDocuments({ active: true }), PropertyModel.countDocuments({ listingType: "rent", status: { $in: ["published", "active"] } }),
      TenantMatch.aggregate([{ $match: { status: "complete" } }, { $unwind: "$results" }, { $count: "count" }]), TenantCommunication.countDocuments({ status: "sent" }),
      TenantMatch.countDocuments({ status: "pending" }), TenantProfile.countDocuments({ active: true }),
    ]);
    return response.json({ stats: { tenantProfiles: profiles, availableProperties: properties, successfulMatches: matchCounts[0]?.count ?? 0, recommendationsSent: sent, pendingMatches: pending, activeRequests: active } });
  } catch (error) { return next(error); }
});
tenantMatchingRouter.get("/admin/profiles", requireRole("admin"), async (request, response, next) => {
  try {
    await connectMongo(); const limit = Math.min(200, Math.max(1, Number(request.query["limit"]) || 50));
    const profiles = await TenantProfile.find({ active: true }).sort({ updatedAt: -1 }).limit(limit).lean();
    const users = await User.find({ _id: { $in: profiles.map((item) => item.tenantId) } }).select("displayName email phone accountType").lean();
    const byId = new Map(users.map((user) => [String(user._id), user]));
    return response.json({ profiles: profiles.map((profile) => ({ ...profile, user: byId.get(String(profile.tenantId)) ?? null })) });
  } catch (error) { return next(error); }
});
tenantMatchingRouter.get("/admin/matches", requireRole("admin"), async (request, response, next) => {
  try {
    await connectMongo();
    const matches = await TenantMatch.find(request.query["status"] ? { status: String(request.query["status"]) } : {}).sort({ createdAt: -1 }).limit(100).populate("tenantId", "displayName email").populate("profileId", "locations maxBudget currency").lean();
    const ids = matches.flatMap((match: any) => match.results.map((item: any) => item.propertyId));
    const properties = await PropertyModel.find({ _id: { $in: ids } }).select("title city state address price currency propertyType bedrooms bathrooms images status").lean();
    const byId = new Map(properties.map((property) => [String(property._id), property]));
    return response.json({ matches: matches.map((match: any) => ({ ...match, results: match.results.map((item: any) => ({ ...item, property: byId.get(String(item.propertyId)) ?? null })) })) });
  }
  catch (error) { return next(error); }
});
tenantMatchingRouter.post("/admin/match/:tenantId", requireRole("admin"), async (request, response, next) => {
  try { await connectMongo(); const user = actor(request as AuthenticatedRequest); const tenantId = z.string().regex(/^[a-f\d]{24}$/i).parse(request.params["tenantId"]); const result = await runTenantMatching(tenantId, user.id); return response.status(201).json(result); }
  catch (error) { return next(error); }
});
tenantMatchingRouter.patch("/admin/matches/:matchId/review", requireRole("admin"), async (request, response, next) => {
  try {
    await connectMongo();
    const input = z.object({ propertyId: z.string().regex(/^[a-f\d]{24}$/i), decision: z.enum(["approved", "rejected"]) }).strict().parse(request.body);
    const result = await TenantMatch.updateOne({ _id: String(request.params["matchId"]), "results.propertyId": input.propertyId }, { $set: { "results.$.reviewStatus": input.decision, "results.$.reviewedAt": new Date() } });
    return result.matchedCount ? response.json({ ok: true }) : response.status(404).json({ error: "Match result not found." });
  } catch (error) { return next(error); }
});
tenantMatchingRouter.post("/admin/matches/:matchId/send", requireRole("admin"), async (request, response, next) => {
  try {
    await connectMongo();
    const input = z.object({ channel: z.enum(["whatsapp", "email"]), propertyIds: z.array(z.string().regex(/^[a-f\d]{24}$/i)).min(1).max(50) }).strict().parse(request.body);
    const match = await TenantMatch.findById(String(request.params["matchId"])).select("tenantId status results").lean();
    if (!match) return response.status(404).json({ error: "Match run not found." });
    const approved = new Set(match.results.filter((item: { reviewStatus: string; propertyId: unknown }) => item.reviewStatus === "approved").map((item: { propertyId: unknown }) => String(item.propertyId)));
    if (!input.propertyIds.every((propertyId) => approved.has(propertyId))) return response.status(400).json({ error: "Every selected property must be approved before preparing recommendations." });
    const profile = await TenantProfile.findOne({ tenantId: match.tenantId }).select("email phone communication contactConsent").lean();
    const permittedChannel = profile?.communication === "both" || profile?.communication === input.channel;
    const canContact = Boolean(profile?.contactConsent && profile?.phone && (input.channel !== "email" || profile.email));
    const record = await TenantCommunication.create({ tenantId: match.tenantId, matchId: match._id, channel: input.channel, status: !profile?.contactConsent || !permittedChannel || !canContact ? "blocked" : "unconfigured", recipientMasked: input.channel === "email" ? profile?.email?.replace(/^(.).+(@.*)$/, "$1***$2") : profile?.phone ? `***${profile.phone.slice(-4)}` : undefined, error: !profile?.contactConsent ? "Tenant contact consent is missing." : !permittedChannel ? "The tenant did not select this communication channel." : !canContact ? "Required contact details are missing." : "No messaging provider is configured; nothing was sent.", attemptedBy: actor(request as AuthenticatedRequest).id });
    return response.status(record.status === "blocked" ? 403 : 503).json({ communication: record, sent: false, error: record.error });
  } catch (error) { return next(error); }
});
tenantMatchingRouter.get("/admin/communications", requireRole("admin"), async (_request, response, next) => {
  try { await connectMongo(); const communications = await TenantCommunication.find().sort({ createdAt: -1 }).limit(200).lean(); return response.json({ communications }); }
  catch (error) { return next(error); }
});
