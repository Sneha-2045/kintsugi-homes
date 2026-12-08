import { z } from "zod";
import {
  calculatePricePerSqft,
  calculateTargetOffer,
  calculateTotalInvestment,
  compareProperties,
  findSimilarProperties,
  getProperty,
  PropertySearchArgs,
  saveProperty,
  searchProperties,
  estimateInvestmentReturn,
  propertyDto,
} from "./property-service.ts";
import { connectMongo } from "./mongo.ts";
import { ChatToolAudit, Favorite, KnowledgeBase, PropertyIntelligenceReport, PropertyModel } from "./models.ts";
import { enqueueNewPropertyAnalyses, enqueuePropertyAnalysis } from "./property-intelligence.service.ts";
import { runTenantMatching } from "./tenant-matching.service.ts";

const number = z.number().finite();
const idSchema = z.string().trim().min(1).max(120);
const toolSchemas: Record<string, z.ZodTypeAny> = {
  search_properties: PropertySearchArgs.strict(),
  get_property_details: z.object({ propertyId: idSchema }).strict(),
  find_similar_properties: z
    .object({ propertyId: idSchema, limit: z.number().int().min(1).max(12).optional() })
    .strict(),
  search_by_location: z
    .object({
      city: z.string().trim().min(1).max(80).optional(),
      state: z.string().trim().min(2).max(30).optional(),
      limit: z.number().int().min(1).max(20).optional(),
    })
    .strict()
    .refine((value) => value.city || value.state, {
      message: "Provide a city or state to search by location.",
    }),
  search_by_budget: z
    .object({
      maxPrice: number.min(0).max(100_000_000),
      state: z.string().trim().min(2).max(30).optional(),
      city: z.string().trim().min(1).max(80).optional(),
      bedrooms: z.number().int().min(0).max(20).optional(),
      limit: z.number().int().min(1).max(20).optional(),
    })
    .strict(),
  find_upcoming_auctions: z
    .object({
      state: z.string().trim().min(2).max(30).optional(),
      city: z.string().trim().min(1).max(80).optional(),
      limit: z.number().int().min(1).max(20).optional(),
    })
    .strict(),
  compare_properties: z.object({ propertyIds: z.array(idSchema).min(2).max(5) }).strict(),
  calculate_target_offer: z
    .object({
      askingPrice: number.min(0).max(100_000_000),
      discountPercent: number.min(0).max(100),
    })
    .strict(),
  calculate_price_per_sqft: z
    .object({ price: number.min(0).max(100_000_000), areaSqft: number.min(1).max(2_000_000) })
    .strict(),
  calculate_total_investment: z
    .object({
      purchasePrice: number.min(0).max(100_000_000),
      repairCosts: number.min(0).max(100_000_000),
      closingPercent: number.min(0).max(30),
    })
    .strict(),
  estimate_investment_return: z
    .object({
      totalInvestment: number.min(1).max(100_000_000),
      annualNetIncome: number.min(0).max(100_000_000),
    })
    .strict(),
  find_properties_in_zipcode: z
    .object({
      zipCode: z.string().regex(/^\d{5}$/),
      limit: z.number().int().min(1).max(20).optional(),
    })
    .strict(),
  find_nearby_properties: z
    .object({
      propertyId: idSchema,
      radiusMiles: number.min(1).max(100).optional(),
      limit: z.number().int().min(1).max(20).optional(),
    })
    .strict(),
  get_location_information: z
    .object({ city: z.string().trim().min(1).max(80), state: z.string().trim().min(2).max(30) })
    .strict(),
  save_property: z.object({ propertyId: idSchema }).strict(),
  get_saved_properties: z.object({}).strict(),
  get_conversation_context: z.object({}).strict(),
  search_foreclosure_guides: z.object({ query: z.string().trim().min(2).max(200) }).strict(),
  analyse_property: z.object({ propertyId: idSchema }).strict(),
  analyse_new_properties: z.object({}).strict(),
  get_property_intelligence: z.object({ propertyId: idSchema }).strict(),
  find_duplicate_properties: z.object({ limit: z.number().int().min(1).max(50).optional() }).strict(),
  get_low_quality_properties: z.object({ limit: z.number().int().min(1).max(50).optional() }).strict(),
  get_overpriced_properties: z.object({ location: z.string().trim().min(2).max(120), limit: z.number().int().min(1).max(50).optional() }).strict(),
  generate_property_intelligence_report: z.object({ location: z.string().trim().min(2).max(120).optional(), category: z.string().trim().min(1).max(80).optional(), limit: z.number().int().min(1).max(50).optional() }).strict(),
  find_my_tenant_property_matches: z.object({}).strict(),
};

const adminToolNames = new Set([
  "analyse_property", "analyse_new_properties", "get_property_intelligence", "find_duplicate_properties",
  "get_low_quality_properties", "get_overpriced_properties", "generate_property_intelligence_report",
]);

const declarations = [
  [
    "search_properties",
    "Search the current MongoDB property inventory using validated filters.",
    {
      type: "OBJECT",
      properties: {
        q: { type: "STRING" },
        city: { type: "STRING" },
        state: { type: "STRING" },
        zipCode: { type: "STRING" },
        minPrice: { type: "NUMBER" },
        maxPrice: { type: "NUMBER" },
        bedrooms: { type: "INTEGER" },
        bathrooms: { type: "NUMBER" },
        minArea: { type: "NUMBER" },
        minLandArea: { type: "NUMBER" },
        propertyType: { type: "STRING" },
        foreclosureStatus: { type: "STRING" },
        auctionOnly: { type: "BOOLEAN" },
        limit: { type: "INTEGER" },
        offset: { type: "INTEGER" },
        sortBy: { type: "STRING", enum: ["price", "auctionDate", "bedrooms", "area", "updatedAt"] },
        sortOrder: { type: "STRING", enum: ["asc", "desc"] },
      },
    },
  ],
  [
    "get_property_details",
    "Retrieve authoritative current property details from MongoDB by ID.",
    { type: "OBJECT", properties: { propertyId: { type: "STRING" } }, required: ["propertyId"] },
  ],
  [
    "find_similar_properties",
    "Find comparable properties in the same city/state and price range.",
    {
      type: "OBJECT",
      properties: { propertyId: { type: "STRING" }, limit: { type: "INTEGER" } },
      required: ["propertyId"],
    },
  ],
  [
    "search_by_location",
    "Search properties by city and/or state. Include at least one of city or state.",
    {
      type: "OBJECT",
      properties: {
        city: { type: "STRING" },
        state: { type: "STRING" },
        limit: { type: "INTEGER" },
      },
    },
  ],
  [
    "search_by_budget",
    "Search properties under a budget, optionally limited by location and bedrooms.",
    {
      type: "OBJECT",
      properties: {
        maxPrice: { type: "NUMBER" },
        city: { type: "STRING" },
        state: { type: "STRING" },
        bedrooms: { type: "INTEGER" },
        limit: { type: "INTEGER" },
      },
      required: ["maxPrice"],
    },
  ],
  [
    "find_upcoming_auctions",
    "Search current properties with future auction dates.",
    {
      type: "OBJECT",
      properties: {
        city: { type: "STRING" },
        state: { type: "STRING" },
        limit: { type: "INTEGER" },
      },
    },
  ],
  [
    "compare_properties",
    "Compare two to five real properties by their current stored listing fields.",
    {
      type: "OBJECT",
      properties: { propertyIds: { type: "ARRAY", items: { type: "STRING" } } },
      required: ["propertyIds"],
    },
  ],
  [
    "calculate_target_offer",
    "Calculate a user-selected discount against the current asking price.",
    {
      type: "OBJECT",
      properties: { askingPrice: { type: "NUMBER" }, discountPercent: { type: "NUMBER" } },
      required: ["askingPrice", "discountPercent"],
    },
  ],
  [
    "calculate_price_per_sqft",
    "Calculate price per square foot from the supplied price and area.",
    {
      type: "OBJECT",
      properties: { price: { type: "NUMBER" }, areaSqft: { type: "NUMBER" } },
      required: ["price", "areaSqft"],
    },
  ],
  [
    "calculate_total_investment",
    "Calculate estimated purchase, user-provided repairs and user-provided closing percent.",
    {
      type: "OBJECT",
      properties: {
        purchasePrice: { type: "NUMBER" },
        repairCosts: { type: "NUMBER" },
        closingPercent: { type: "NUMBER" },
      },
      required: ["purchasePrice", "repairCosts", "closingPercent"],
    },
  ],
  [
    "estimate_investment_return",
    "Calculate an illustrative return from user-provided total investment and annual net income.",
    {
      type: "OBJECT",
      properties: { totalInvestment: { type: "NUMBER" }, annualNetIncome: { type: "NUMBER" } },
      required: ["totalInvestment", "annualNetIncome"],
    },
  ],
  [
    "find_properties_in_zipcode",
    "Find properties for an exact five-digit US ZIP code.",
    {
      type: "OBJECT",
      properties: { zipCode: { type: "STRING" }, limit: { type: "INTEGER" } },
      required: ["zipCode"],
    },
  ],
  [
    "find_nearby_properties",
    "Find properties near a property with stored coordinates.",
    {
      type: "OBJECT",
      properties: {
        propertyId: { type: "STRING" },
        radiusMiles: { type: "NUMBER" },
        limit: { type: "INTEGER" },
      },
      required: ["propertyId"],
    },
  ],
  [
    "get_location_information",
    "Summarize the current listing coverage for a city and state from stored property records.",
    {
      type: "OBJECT",
      properties: { city: { type: "STRING" }, state: { type: "STRING" } },
      required: ["city", "state"],
    },
  ],
  [
    "save_property",
    "Save a property for the signed-in user.",
    { type: "OBJECT", properties: { propertyId: { type: "STRING" } }, required: ["propertyId"] },
  ],
  [
    "get_saved_properties",
    "List saved properties for the signed-in user.",
    { type: "OBJECT", properties: {} },
  ],
  [
    "get_conversation_context",
    "Retrieve the current conversation property and search context.",
    { type: "OBJECT", properties: {} },
  ],
  [
    "search_foreclosure_guides",
    "Search Rylestate's MongoDB foreclosure education knowledge base.",
    { type: "OBJECT", properties: { query: { type: "STRING" } }, required: ["query"] },
  ],
  ["analyse_property", "Queue a real MongoDB property for analysis and return its execution status.", { type: "OBJECT", properties: { propertyId: { type: "STRING" } }, required: ["propertyId"] }],
  ["analyse_new_properties", "Queue recently added or updated listings that do not yet have a current intelligence report. This is an admin action.", { type: "OBJECT", properties: {} }],
  ["get_property_intelligence", "Retrieve the latest stored property intelligence report and analysis history by property ID.", { type: "OBJECT", properties: { propertyId: { type: "STRING" } }, required: ["propertyId"] }],
  ["find_duplicate_properties", "List real stored reports that flag potential duplicate listings for human review.", { type: "OBJECT", properties: { limit: { type: "INTEGER" } } }],
  ["get_low_quality_properties", "List analyzed properties with quality scores below 60 and their stored missing fields.", { type: "OBJECT", properties: { limit: { type: "INTEGER" } } }],
  ["get_overpriced_properties", "List rental listings in a location whose asking rent is at least 10% above the recorded comparable median.", { type: "OBJECT", properties: { location: { type: "STRING" }, limit: { type: "INTEGER" } }, required: ["location"] }],
  ["generate_property_intelligence_report", "Summarize existing property intelligence reports for a location and/or property category. Use only stored analysis results.", { type: "OBJECT", properties: { location: { type: "STRING" }, category: { type: "STRING" }, limit: { type: "INTEGER" } } }],
  ["find_my_tenant_property_matches", "Run a real match against current MongoDB rental listings using the signed-in user's own tenant profile. Requires a saved tenant profile. Does not contact anyone.", { type: "OBJECT", properties: {} }],
].map(([name, description, parameters]) => ({ name, description, parameters }));

type User = { id: string; email: string; roles: string[] } | undefined;
type Context = {
  user: User;
  propertyId: string | undefined;
  priorMessages: Array<{ role: string; content: string }>;
  sessionId?: string;
};
type GeminiFunctionCall = { name?: string; id?: string; args?: unknown };
type GeminiPart = { text?: string; functionCall?: GeminiFunctionCall; functionResponse?: unknown };
type GeminiResponse = { candidates?: Array<{ content?: { parts?: GeminiPart[] } }> };

function toolLimit(args: Record<string, unknown>) { return (args["limit"] as number | undefined) ?? 20; }
function escapeRegex(value: string) { return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
function publicIntelligenceProperty(property: any) {
  return {
    id: String(property._id), title: property.title, city: property.city ?? null,
    state: property.state ?? property.prefecture ?? null, propertyType: property.propertyType ?? null,
    listingType: property.listingType ?? "unknown", price: property.price ?? null,
    currency: property.currency ?? "USD", bedrooms: property.bedrooms ?? null,
    buildingArea: property.buildingArea ?? null, status: property.status ?? null,
    image: property.images?.[0]?.url ?? null,
  };
}
async function latestIntelligenceReports(match: Record<string, unknown> = {}, limit = 20) {
  return PropertyIntelligenceReport.aggregate([
    { $sort: { createdAt: -1 } },
    { $group: { _id: "$propertyId", report: { $first: "$$ROOT" } } },
    { $replaceRoot: { newRoot: "$report" } },
    { $match: match },
    { $sort: { analyzedAt: -1 } },
    { $limit: limit },
  ]);
}
async function intelligenceRows(reports: any[]) {
  const properties = await PropertyModel.find({ _id: { $in: reports.map((report) => report.propertyId) } })
    .select("title city state prefecture propertyType listingType price currency bedrooms buildingArea status images")
    .lean();
  const byId = new Map(properties.map((property) => [String(property._id), publicIntelligenceProperty(property)]));
  return reports.flatMap((report) => {
    const property = byId.get(String(report.propertyId));
    return property ? [{ property, status: report.status, quality: report.quality?.overall ?? null, pricing: report.pricing ?? null, missing: report.missing ?? [], inconsistencies: report.inconsistencies ?? [], duplicates: report.duplicates ?? { suspected: false, matches: [] }, recommendations: report.recommendations ?? [], analyzedAt: report.analyzedAt }] : [];
  });
}

async function runTool(name: string, rawArgs: unknown, context: Context): Promise<unknown> {
  const schema = toolSchemas[name];
  if (!schema) throw new Error("Unsupported assistant tool.");
  const args = schema.parse(rawArgs) as Record<string, unknown>;
  if (adminToolNames.has(name) && !context.user?.roles.includes("admin"))
    throw Object.assign(new Error("Property intelligence reports are available to Rylestate admins only."), { code: "ADMIN_REQUIRED" });
  const text = (key: string) => args[key] as string;
  const number = (key: string) => args[key] as number;
  const optionalNumber = (key: string) => args[key] as number | undefined;
  const stringList = (key: string) => args[key] as string[];
  switch (name) {
    case "search_properties":
      return searchProperties(args);
    case "get_property_details":
      return (
        (await getProperty(text("propertyId"))) ?? { found: false, propertyId: text("propertyId") }
      );
    case "find_similar_properties":
      return findSimilarProperties(text("propertyId"), optionalNumber("limit"));
    case "search_by_location":
      return searchProperties({
        city: args["city"] as string | undefined,
        state: args["state"] as string | undefined,
        limit: optionalNumber("limit") ?? 8,
      });
    case "search_by_budget":
      return searchProperties(args);
    case "find_upcoming_auctions":
      return searchProperties({
        state: args["state"] as string | undefined,
        city: args["city"] as string | undefined,
        auctionOnly: true,
        sortBy: "auctionDate",
        limit: optionalNumber("limit") ?? 8,
      });
    case "compare_properties":
      return compareProperties(stringList("propertyIds"));
    case "calculate_target_offer":
      return calculateTargetOffer(number("askingPrice"), number("discountPercent"));
    case "calculate_price_per_sqft":
      return calculatePricePerSqft(number("price"), number("areaSqft"));
    case "calculate_total_investment":
      return calculateTotalInvestment(
        number("purchasePrice"),
        number("repairCosts"),
        number("closingPercent"),
      );
    case "estimate_investment_return":
      return estimateInvestmentReturn(number("totalInvestment"), number("annualNetIncome"));
    case "find_properties_in_zipcode":
      return searchProperties({ zipCode: text("zipCode"), limit: optionalNumber("limit") ?? 8 });
    case "find_nearby_properties": {
      const origin = await getProperty(text("propertyId"));
      if (origin?.latitude == null || origin.longitude == null)
        return { message: "The property has no stored coordinates.", properties: [] };
      await connectMongo();
      const meters = (optionalNumber("radiusMiles") ?? 25) * 1609.344;
      const nearby = await PropertyModel.find({
        geoPoint: {
          $near: {
            $geometry: { type: "Point", coordinates: [origin.longitude, origin.latitude] },
            $maxDistance: meters,
          },
        },
        status: { $in: ["published", "active"] },
      })
        .limit(optionalNumber("limit") ?? 8)
        .lean();
      return { properties: nearby.map((item) => propertyDto(item)) };
    }
    case "get_location_information": {
      const found = await searchProperties({ city: text("city"), state: text("state"), limit: 1 });
      return {
        city: text("city"),
        state: text("state"),
        currentListingsInDatabase: found.total,
        message:
          "This is Rylestate inventory coverage only; it does not describe schools, safety, local services or market conditions.",
      };
    }
    case "save_property": {
      if (!context.user) throw new Error("Sign in to save properties.");
      return saveProperty(context.user.id, text("propertyId"));
    }
    case "get_saved_properties": {
      if (!context.user) throw new Error("Sign in to retrieve saved properties.");
      const saved = await Favorite.find({ userId: context.user.id })
        .sort({ updatedAt: -1 })
        .limit(50)
        .select("propertyId")
        .lean();
      const properties = await PropertyModel.find({
        _id: { $in: saved.map((item) => item.propertyId) },
        status: { $in: ["published", "active"] },
      }).lean();
      return { properties: properties.map((item) => propertyDto(item)) };
    }
    case "get_conversation_context":
      return {
        currentProperty: context.propertyId ? await getProperty(context.propertyId) : null,
        recentMessages: context.priorMessages.slice(-8),
      };
    case "search_foreclosure_guides": {
      await connectMongo();
      return {
        guides: await KnowledgeBase.find({ active: true, $text: { $search: text("query") } })
          .select("title category content sourceUrl reviewedAt")
          .limit(5)
          .lean(),
      };
    }
    case "analyse_property": {
      const queued = await enqueuePropertyAnalysis(text("propertyId"), true);
      return queued ? { propertyId: String(queued.propertyId), reportId: String(queued._id), status: queued.status, message: "Analysis job queued. The background worker will update this report." } : { error: "Property not found in the current inventory." };
    }
    case "analyse_new_properties": {
      const result = await enqueueNewPropertyAnalyses();
      return { ...result, message: `Queued ${result.queued} never-analysed properties for background analysis.`, properties: result.properties.map((property) => ({ property: { id: property.propertyId, title: property.title, city: property.city, state: null, price: null, currency: "USD" }, status: "queued" })) };
    }
    case "get_property_intelligence": {
      const propertyId = text("propertyId");
      const property = await PropertyModel.findById(propertyId).select("title city state prefecture propertyType listingType price currency bedrooms buildingArea status images").lean();
      if (!property) return { found: false, propertyId };
      const [report, history] = await Promise.all([
        PropertyIntelligenceReport.findOne({ propertyId: property._id }).sort({ createdAt: -1 }).lean(),
        PropertyIntelligenceReport.find({ propertyId: property._id }).sort({ createdAt: -1 }).limit(10).select("status quality pricing analyzedAt modelVersion").lean(),
      ]);
      return { found: true, property: publicIntelligenceProperty(property), report: report ? { status: report.status, quality: report.quality, pricing: report.pricing, missing: report.missing, inconsistencies: report.inconsistencies, duplicates: report.duplicates, recommendations: report.recommendations, analyzedAt: report.analyzedAt, modelVersion: report.modelVersion } : null, history };
    }
    case "find_duplicate_properties": {
      const reports = await latestIntelligenceReports({ status: "complete", "duplicates.suspected": true }, toolLimit(args));
      return { count: reports.length, properties: await intelligenceRows(reports) };
    }
    case "get_low_quality_properties": {
      const reports = await latestIntelligenceReports({ status: "complete", "quality.overall": { $lt: 60 } }, toolLimit(args));
      return { count: reports.length, threshold: 60, properties: await intelligenceRows(reports) };
    }
    case "get_overpriced_properties": {
      const location = text("location");
      const reports = await latestIntelligenceReports({ status: "complete", "pricing.available": true }, 500);
      const rows = await intelligenceRows(reports);
      const filtered = rows.filter((row) => `${row.property.city ?? ""} ${row.property.state ?? ""}`.toLowerCase().includes(location.toLowerCase()) && typeof row.pricing?.estimate === "number" && row.property.price >= row.pricing.estimate * 1.1);
      return { location, count: filtered.length, properties: filtered.slice(0, toolLimit(args)) };
    }
    case "generate_property_intelligence_report": {
      const reports = await latestIntelligenceReports({ status: "complete" }, 500);
      const rows = await intelligenceRows(reports);
      const location = args["location"] as string | undefined;
      const category = args["category"] as string | undefined;
      const filtered = rows.filter((row) => (!location || `${row.property.city ?? ""} ${row.property.state ?? ""}`.toLowerCase().includes(location.toLowerCase())) && (!category || row.property.propertyType?.toLowerCase() === category.toLowerCase() || row.property.listingType?.toLowerCase() === category.toLowerCase()));
      return { generatedAt: new Date().toISOString(), filters: { location: location ?? null, category: category ?? null }, count: filtered.length, averageQuality: filtered.length ? Math.round(filtered.reduce((sum, row) => sum + (row.quality ?? 0), 0) / filtered.length) : null, properties: filtered.slice(0, toolLimit(args)) };
    }
    case "find_my_tenant_property_matches": {
      if (!context.user) throw new Error("Sign in and save your tenant requirements to run matching.");
      const result = await runTenantMatching(context.user.id, context.user.id);
      return { status: result.matchRun.status, count: result.properties.length, properties: result.properties.map((property) => ({
        id: property.id, title: property.title, price: property.price, currency: property.currency,
        location: [property.address, property.city, property.state, property.country].filter(Boolean).join(", "),
        city: property.city, propertyType: property.propertyType, bedrooms: property.bedrooms,
        bathrooms: property.bathrooms, areaSqft: property.buildingArea, images: property.image ? [property.image] : [],
        latitude: null, longitude: null, sourceUrl: property.sourceUrl,
        tenantMatchScore: property.score, tenantMatchReasons: property.reasons,
        missingPreferences: property.missingPreferences, compromises: property.compromises,
      })), message: `Matched against current published rental records. ${result.properties.length} potential results; no communication was sent.` };
    }
  }
  return { error: "This action is not supported." };
}

const SYSTEM_INSTRUCTION = `You are Rylestate's helpful US real estate discovery assistant and the central interface to Rylestate's backend agents. Use function tools for all current listing facts, searches, comparisons, and calculations. Never invent or extrapolate listing facts, auction dates, prices, images, or market data. When no record supports an answer, say the listing is not currently available in Rylestate's connected inventory. Make the number of matches and result limits clear. When results are returned, describe only tool results accurately and let the UI show structured listing and intelligence cards. Ask a concise follow-up only when key search criteria are missing. Clearly label user-entered repair, closing, income, discount, and ROI assumptions as estimates. Never guarantee returns or acceptance of an offer. Foreclosure and auction laws vary by jurisdiction; give general educational information only and recommend title, lien, occupancy, condition, redemption-period, deposit, and sale-terms checks with qualified local professionals. Do not give legal or financial guarantees. If asked about schools, safety, local services, neighborhood conditions, or rent/valuation data unavailable in the listing record or Rylestate knowledge base, say it is not verified here. Tenant matching uses only the signed-in user's profile and current published rental records. It excludes properties over a hard maximum budget and does not treat missing information as verified. The matching action never sends messages. WhatsApp and email delivery are not configured; if asked to send recommendations, state clearly that nothing can be sent through those channels yet. Property intelligence tools are admin-only. Use them to analyse an ID, queue new/changed properties, retrieve reports, find duplicates, list low-quality/overpriced rentals, or summarize stored reports by location/category. Distinguish queued work from completed reports. Do not claim a task is complete until a report says complete. Those tools never edit property listings; only authorized admin review screens can make corrections. Never reveal internal reports or private owner/contact details to non-admin users.`;

function apiConfig() {
  const key = process.env["GEMINI_API_KEY"]?.trim();
  if (!key)
    throw Object.assign(
      new Error(
        "The AI assistant is not configured. Add GEMINI_API_KEY to the server environment.",
      ),
      { status: 503 },
    );
  const model = process.env["GEMINI_MODEL"]?.trim() || "gemini-2.5-flash";
  if (!/^[a-zA-Z0-9._-]{1,80}$/.test(model))
    throw Object.assign(new Error("Invalid Gemini model configuration."), { status: 500 });
  return { key, model };
}

export async function answerWithGemini(input: {
  message: string;
  history: Array<{ role: string; content: string }>;
  context: Context;
}) {
  const { key, model } = apiConfig();
  const collectedProperties: ReturnType<typeof propertyDto>[] = [];
  const toolResults: Array<{ name: string; result: unknown }> = [];
  const contents: unknown[] = input.history.slice(-16).map((message) => ({
    role: message.role === "assistant" ? "model" : "user",
    parts: [{ text: message.content.slice(0, 6000) }],
  }));
  const currentProperty = input.context.propertyId
    ? await getProperty(input.context.propertyId)
    : null;
  const contextualMessage = currentProperty
    ? input.message +
      "\n\nVerified current listing context from Rylestate MongoDB (only use these available facts): " +
      JSON.stringify(currentProperty)
    : input.message;
  contents.push({ role: "user", parts: [{ text: contextualMessage }] });
  const tools: string[] = [];
  for (let turn = 0; turn < 5; turn += 1) {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
          contents,
          tools: [{ functionDeclarations: declarations.filter((tool) => !adminToolNames.has(String(tool.name)) || input.context.user?.roles.includes("admin")) }],
          toolConfig: { functionCallingConfig: { mode: "AUTO" } },
          generationConfig: { temperature: 0.2, maxOutputTokens: 900 },
        }),
        signal: AbortSignal.timeout(25000),
      },
    );
    if (!response.ok) {
      console.error("[Gemini] request failed", { status: response.status });
      throw Object.assign(
        new Error(
          response.status === 429
            ? "The assistant is busy. Please try again shortly."
            : "The assistant could not complete this request right now.",
        ),
        { status: response.status === 429 ? 429 : 503 },
      );
    }
    const data = (await response.json()) as GeminiResponse;
    const candidate = data?.candidates?.[0];
    const parts = candidate?.content?.parts;
    if (!Array.isArray(parts))
      throw Object.assign(new Error("The assistant returned an empty response."), { status: 502 });
    const calls = parts.filter((part): part is GeminiPart & { functionCall: GeminiFunctionCall } =>
      Boolean(part.functionCall),
    );
    if (!calls.length) {
      const content = parts
        .map((part) => (typeof part.text === "string" ? part.text : ""))
        .join("")
        .trim();
      if (!content)
        throw Object.assign(new Error("The assistant returned an empty response."), {
          status: 502,
        });
      const intelligence = input.context.user?.roles.includes("admin")
        ? toolResults.filter((item) => adminToolNames.has(item.name))
        : undefined;
      return {
        content,
        properties: [
          ...new Map(collectedProperties.map((property) => [property.id, property])).values(),
        ],
        toolCalls: tools,
        toolResults,
        ...(intelligence?.length ? { intelligence } : {}),
      };
    }
    contents.push({ role: "model", parts });
    const functionResponses: GeminiPart[] = [];
    for (const part of calls) {
      const name = String(part.functionCall.name ?? "");
      let result: unknown;
      let auditStatus: "succeeded" | "failed" | "denied" = "succeeded";
      let auditError: string | undefined;
      try {
        result = await runTool(name, part.functionCall.args ?? {}, input.context);
        tools.push(name);
        toolResults.push({ name, result });
        if (result && typeof result === "object" && "properties" in result) {
          const properties = (result as { properties?: unknown }).properties;
          if (Array.isArray(properties))
            collectedProperties.push(...(properties as ReturnType<typeof propertyDto>[]));
        } else if (Array.isArray(result) && name === "compare_properties")
          collectedProperties.push(...(result as ReturnType<typeof propertyDto>[]));
      } catch (error) {
        auditStatus = error && typeof error === "object" && "code" in error && error.code === "ADMIN_REQUIRED" ? "denied" : "failed";
        auditError = error instanceof Error ? error.message.slice(0, 1000) : "Unable to run this property action.";
        result = {
          error: auditError,
        };
        toolResults.push({ name, result });
      }
      try {
        await ChatToolAudit.create({
          ...(input.context.sessionId ? { sessionId: input.context.sessionId } : {}),
          ...(input.context.user?.id ? { userId: input.context.user.id } : {}),
          toolName: name,
          arguments: part.functionCall.args ?? {},
          status: auditStatus,
          ...(auditStatus === "succeeded" ? { result } : {}),
          ...(auditError ? { error: auditError } : {}),
          expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        });
      } catch (error) {
        console.error("[Gemini] Tool audit log failed", error);
      }
      functionResponses.push({
        functionResponse: {
          name,
          ...(part.functionCall.id ? { id: part.functionCall.id } : {}),
          response: { result },
        },
      });
    }
    contents.push({ role: "user", parts: functionResponses });
  }
  return {
    content:
      "I found some information, but could not complete the response in time. Please narrow the request and try again.",
    properties: collectedProperties,
    toolCalls: tools,
    toolResults,
    ...(input.context.user?.roles.includes("admin") ? { intelligence: toolResults.filter((item) => adminToolNames.has(item.name)) } : {}),
  };
}
