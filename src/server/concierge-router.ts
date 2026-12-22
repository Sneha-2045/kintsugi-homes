import { randomUUID } from "node:crypto";
import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { authenticate, requireRole, resolveAuthUser } from "./auth-router.ts";
import { connectMongo } from "./mongo.ts";
import { ChatSession, ChatMessage, ConciergeEvent, Favorite, PropertyModel } from "./models.ts";
import { recordConciergeEvent as event } from "./concierge-analytics.ts";
import { conciergeCookieName, conciergeIdentity } from "./concierge-session.ts";
import { conciergeFilters, parseConciergeMessage, type ConciergeFilters } from "./concierge-nlp.ts";
import { embeddingStatus } from "./concierge-embedding.ts";
import { searchConcierge, resolveConciergeCurrency } from "./concierge-search.ts";
import { affordabilityInput, calculateAffordability, compareConciergeProperties, conciergeProperty, conciergePropertyId, answerPropertyQuestion, parseAffordabilityQuestion } from "./concierge-knowledge.ts";

export const conciergeRouter = Router();
const sessionId = conciergePropertyId;
const chatInput = z.object({
  message: z.string().trim().min(1).max(2000),
  sessionId: sessionId.optional(),
  propertyId: conciergePropertyId.optional(),
  propertyIds: z.array(conciergePropertyId).min(2).max(4).optional(),
}).strict();
const searchInput = z.object({ filters: conciergeFilters, query: z.string().trim().max(2000).default(""), limit: z.number().int().min(1).max(20).optional() }).strict();
const compareInput = z.object({ propertyIds: z.array(conciergePropertyId).min(2).max(4) }).strict();
function ttl() { return Math.max(300, Math.min(604800, Number(process.env["AI_CONCIERGE_SESSION_TTL"]) || 86400)) * 1000; }
function redact(s: string) {
  return s.replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, "[redacted]")
    .replace(/\b(?:\d[ -]?){10,19}\b/g, "[redacted]").replace(/(password|passcode|api.?key|token)\s*(?:[:=]|\bis\b)\s*\S+/gi, "$1 [redacted]");
}
async function owner(req: Request, res: Response) {
  let user;
  try { user = await resolveAuthUser(req); } catch (error) {
    if (!(error instanceof Error) || !["JsonWebTokenError", "TokenExpiredError", "NotBeforeError"].includes(error.name)) throw error;
  }
  const identity = conciergeIdentity(user?.id, req.headers.cookie);
  if (identity.newCookie) {
    res.cookie(conciergeCookieName, identity.newCookie, { httpOnly: true, secure: process.env["NODE_ENV"] === "production", sameSite: process.env["NODE_ENV"] === "production" ? "none" : "lax", path: "/api/ai-concierge", maxAge: ttl() });
  }
  return identity.filter;
}
function budgetRange(value?: number) {
  if (value === undefined) return "unspecified";
  return value < 1000 ? "under 1000" : value < 2000 ? "1000–1999" : value < 3000 ? "2000–2999" : "3000 and above";
}
conciergeRouter.get("/status", (_req, res) => res.json({ enabled: process.env["AI_PROPERTY_CONCIERGE_ENABLED"] !== "false", embedding: embeddingStatus(), searchAvailable: true }));
conciergeRouter.use(async (_req, res, next) => {
  if (process.env["AI_PROPERTY_CONCIERGE_ENABLED"] === "false") return res.status(503).json({ error: "Concierge is disabled." });
  try { await connectMongo(); return next(); } catch (error) { return next(error); }
});
conciergeRouter.post("/search", async (req, res, next) => {
  try {
    const start = Date.now();
    const { filters, query, limit } = searchInput.parse(req.body);
    if ((filters.maxRent !== undefined || filters.minRent !== undefined) && !filters.currency)
      return res.status(400).json({ error: "Specify the budget currency." });
    const result = await searchConcierge(filters, query, limit);
    await event("search", { city: filters.city, propertyType: filters.propertyType, budgetRange: budgetRange(filters.maxRent), resultCount: result.properties.length, durationMs: Date.now() - start, fallback: !result.semanticAvailable });
    return res.json(result);
  } catch (error) { return next(error); }
});
conciergeRouter.get("/property/:id", async (req, res, next) => {
  try {
    const property = await conciergeProperty(String(req.params["id"]));
    return property ? res.json({ property }) : res.status(404).json({ error: "Property not found." });
  } catch (error) { return next(error); }
});
conciergeRouter.post("/compare", async (req, res, next) => {
  try {
    const { propertyIds } = compareInput.parse(req.body);
    if (new Set(propertyIds).size !== propertyIds.length) return res.status(400).json({ error: "Choose different properties." });
    const result = await compareConciergeProperties(propertyIds);
    return result ? res.json(result) : res.status(404).json({ error: "A property was not found." });
  } catch (error) { return next(error); }
});
conciergeRouter.post("/affordability", (req, res, next) => {
  try { return res.json(calculateAffordability(affordabilityInput.parse(req.body))); } catch (error) { return next(error); }
});
conciergeRouter.post("/chat", async (req, res, next) => {
  let locked: { id: string; token: string } | undefined;
  try {
    const start = Date.now();
    const body = chatInput.parse(req.body);
    const who = await owner(req, res);
    const expiresAt = new Date(Date.now() + ttl());
    let session;
    if (body.sessionId) {
      session = await ChatSession.findOne({ _id: body.sessionId, ...who, expiresAt: { $gt: new Date() } });
      if (!session) return res.status(404).json({ error: "Conversation not found." });
    } else {
      const { "context.concierge": _marker, ...identity } = who;
      session = await ChatSession.create({ ...identity, context: { concierge: true }, expiresAt });
        await event("session", { sessionId: session._id });
    }
    const token = randomUUID();
    const acquired = await ChatSession.findOneAndUpdate(
      { _id: session._id, ...who, $or: [{ "context.busyUntil": { $exists: false } }, { "context.busyUntil": { $lte: new Date() } }] },
      { $set: { "context.busyUntil": new Date(Date.now() + 120000), "context.busyToken": token } },
      { new: true },
    );
    if (!acquired) return res.status(409).json({ error: "This conversation is busy. Please try again." });
    locked = { id: String(session._id), token };
    const context = (acquired.context ?? {}) as { filters?: ConciergeFilters; selectedId?: string; recommendedIds?: string[] };
    const { intent, filters, needsCurrency: currencyNeeded } = parseConciergeMessage(body.message, context.filters ?? {});
    let needsCurrency = currencyNeeded;
    if (needsCurrency && intent !== "rental_affordability") {
      const currency = await resolveConciergeCurrency(filters);
      if (currency) { filters.currency = currency; needsCurrency = false; }
    }
    const selectedId = body.propertyId ?? context.selectedId;
    let content = "";
    let properties: Awaited<ReturnType<typeof searchConcierge>>["properties"] = [];
    let comparison: Awaited<ReturnType<typeof compareConciergeProperties>> = null;
    let areas: Array<{ city: string; neighbourhood: string | null }> = [];
    let semanticAvailable = true;
    let calculation: ReturnType<typeof calculateAffordability> | undefined;
    if (intent === "rental_affordability") {
      const amounts = parseAffordabilityQuestion(body.message);
      if (!amounts) content = "Please provide your monthly rent and monthly income.";
      else {
        calculation = calculateAffordability(amounts);
        content = "Your rent is " + calculation.rentToIncomePercent + "% of monthly income. Remaining income is " + calculation.remainingMonthlyIncome + ".";
      }
    } else if (intent === "property_comparison") {
      const ids = body.propertyIds ?? context.recommendedIds?.slice(0, 4) ?? [];
      if (ids.length < 2) content = "Select two to four properties to compare.";
      else {
        comparison = await compareConciergeProperties(ids);
        content = comparison ? comparison.explanation : "One of those listings is no longer available.";
      }
    } else if (intent === "property_faq" || intent === "property_details") {
      const property = selectedId ? await conciergeProperty(selectedId) : null;
      content = property ? answerPropertyQuestion(property, body.message) : "Select a property first so I can check its listing.";
    } else if (intent === "save_property") {
      content = "Use the Save property button on a listing to save it to your account.";
    } else if (intent === "general_rental_question") {
      content = "I can help search listings, compare properties, check listed details, and calculate rent to income. Tell me what you need.";
    } else if (intent === "follow_up_question" && /\bcheaper\b/i.test(body.message) && !/\d/.test(body.message)) {
      content = "What maximum monthly rent would you like to use?";
    } else if (needsCurrency) {
      content = "Which currency should I use for your budget? Please specify a code such as USD or CAD.";
    } else {
      const result = await searchConcierge(filters, body.message);
      properties = result.properties;
      semanticAvailable = result.semanticAvailable;
      content = properties.length ? "Here are matching active rental listings." : "No active rental listings match these requirements. Try adjusting your filters.";
      if (intent === "neighbourhood_search") {
        const unique = new Map<string, { city: string; neighbourhood: string | null }>();
        for (const p of properties) {
          if (p.city) unique.set(p.city + "|" + (p.neighbourhood ?? ""), { city: p.city, neighbourhood: p.neighbourhood });
        }
        areas = [...unique.values()];
        content = areas.length ? "These areas appear in the matching rental listings." : "No matching areas were listed.";
      }
      if (!semanticAvailable) content += " Semantic matching is temporarily unavailable, so keyword matching was used.";
      await event("search", { sessionId: session._id, city: filters.city, propertyType: filters.propertyType, budgetRange: budgetRange(filters.maxRent), resultCount: properties.length, durationMs: Date.now() - start, fallback: !semanticAvailable });
      await Promise.all(properties.map(p => event("recommendation", { sessionId: session._id, propertyId: p.id })));
    }
    await ChatMessage.insertMany([
      { sessionId: session._id, role: "user", content: redact(body.message), expiresAt },
      { sessionId: session._id, role: "assistant", content, expiresAt, metadata: { properties, comparison, calculation, areas } },
    ]);
    await ChatMessage.deleteMany({ sessionId: session._id, _id: { $nin: (await ChatMessage.find({ sessionId: session._id }).sort({ createdAt: -1, _id: -1 }).limit(40).select("_id").lean()).map(m => m._id) } });
    await ChatSession.updateOne({ _id: session._id, "context.busyToken": token }, {
      $set: { expiresAt, "context.filters": filters, "context.selectedId": selectedId ?? null, "context.recommendedIds": properties.length ? properties.map(p => p.id) : context.recommendedIds ?? [] },
    });
    return res.json({ sessionId: String(session._id), intent, filters, content, properties, comparison, calculation, areas, semanticAvailable });
  } catch (error) { return next(error); }
  finally {
    if (locked) await ChatSession.updateOne({ _id: locked.id, "context.busyToken": locked.token }, { $unset: { "context.busyUntil": 1, "context.busyToken": 1 } }).catch(() => {});
  }
});
conciergeRouter.get("/history/:sessionId", async (req, res, next) => {
  try {
    const id = sessionId.parse(req.params["sessionId"]);
    const who = await owner(req, res);
    const session = await ChatSession.findOne({ _id: id, ...who, expiresAt: { $gt: new Date() } }).lean();
    if (!session) return res.status(404).json({ error: "Conversation not found." });
    const messages = await ChatMessage.find({ sessionId: id }).sort({ createdAt: 1, _id: 1 }).limit(40).select("role content metadata").lean();
    return res.json({ messages, filters: session.context?.["filters"] ?? {} });
  } catch (error) { return next(error); }
});
conciergeRouter.delete("/history/:sessionId", async (req, res, next) => {
  try {
    const id = sessionId.parse(req.params["sessionId"]);
    const who = await owner(req, res);
    const deleted = await ChatSession.findOneAndDelete({
      _id: id, ...who,
      $or: [{ "context.busyUntil": { $exists: false } }, { "context.busyUntil": { $lte: new Date() } }],
    });
    if (!deleted) return res.status(404).json({ error: "Conversation not found." });
    await ChatMessage.deleteMany({ sessionId: id });
    return res.status(204).end();
  } catch (error) { return next(error); }
});
conciergeRouter.post("/events", async (req, res, next) => {
  try {
    const body = z.object({ kind: z.enum(["click", "save"]), propertyId: conciergePropertyId, sessionId: sessionId.optional() }).strict().parse(req.body);
    if (!body.sessionId) return res.status(400).json({ error: "Conversation required." });
    const who = await owner(req, res);
    if (!await ChatSession.exists({ _id: body.sessionId, ...who, expiresAt: { $gt: new Date() } }))
      return res.status(404).json({ error: "Conversation not found." });
    if (body.kind === "save" && !("userId" in who)) return res.status(401).json({ error: "Sign in required." });
    if (body.kind === "save" && "userId" in who && !await Favorite.exists({ userId: who.userId, propertyId: body.propertyId }))
      return res.status(404).json({ error: "Saved property not found." });
    if (!await PropertyModel.exists({ _id: body.propertyId, status: { $in: ["published", "active"] } }))
      return res.status(404).json({ error: "Property not found." });
    await event(body.kind, { propertyId: body.propertyId, sessionId: body.sessionId });
    return res.status(204).end();
  } catch (error) { return next(error); }
});
conciergeRouter.get("/admin/analytics", authenticate, requireRole("admin"), async (_req, res, next) => {
  try {
    const [counts, cities, budgets, types, top, performance, conversions] = await Promise.all([
      ConciergeEvent.aggregate([{ $group: { _id: "$kind", count: { $sum: 1 } } }]),
      ConciergeEvent.aggregate([{ $match: { kind: "search" } }, { $group: { _id: "$city", count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 10 }]),
      ConciergeEvent.aggregate([{ $match: { kind: "search" } }, { $group: { _id: "$budgetRange", count: { $sum: 1 } } }]),
      ConciergeEvent.aggregate([{ $match: { kind: "search" } }, { $group: { _id: "$propertyType", count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
      ConciergeEvent.aggregate([{ $match: { kind: "recommendation" } }, { $group: { _id: "$propertyId", count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 10 }, { $lookup: { from: "properties", localField: "_id", foreignField: "_id", as: "property" } }, { $project: { count: 1, title: { $arrayElemAt: ["$property.title", 0] } } }]),
      ConciergeEvent.aggregate([{ $match: { kind: "search" } }, { $group: { _id: null, averageMs: { $avg: "$durationMs" }, zeroResults: { $sum: { $cond: [{ $eq: ["$resultCount", 0] }, 1, 0] } }, fallbacks: { $sum: { $cond: ["$fallback", 1, 0] } } } }]),
      ConciergeEvent.aggregate([{ $match: { kind: { $in: ["search", "click"] }, sessionId: { $ne: null } } }, { $group: { _id: "$sessionId", searched: { $max: { $cond: [{ $eq: ["$kind", "search"] }, 1, 0] } }, clicked: { $max: { $cond: [{ $eq: ["$kind", "click"] }, 1, 0] } } } }, { $group: { _id: null, searched: { $sum: "$searched" }, clickedAfterSearch: { $sum: { $multiply: ["$searched", "$clicked"] } } } }]),
    ]);
    return res.json({ counts, cities, budgets, types, top, performance: performance[0] ?? {}, conversions: conversions[0] ?? {}, embedding: embeddingStatus() });
  } catch (error) { return next(error); }
});
