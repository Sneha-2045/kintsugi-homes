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
import {
  ChatToolAudit,
  Favorite,
  KnowledgeBase,
  PropertyIntelligenceReport,
  PropertyModel,
  UserPreference,
} from "./models.ts";
import {
  enqueueNewPropertyAnalyses,
  enqueuePropertyAnalysis,
} from "./property-intelligence.service.ts";
import { runTenantMatching } from "./tenant-matching.service.ts";
import { calculateMortgage, calculateRentalYield } from "../lib/investment-calculators.ts";
import {
  getCurrentMortgageRates,
  getMortgageRateHistory,
  mortgageRatePeriod,
  type CurrentMortgageRates,
} from "./mortgage-rates.service.ts";

const number = z.number().finite();
const idSchema = z.string().trim().min(1).max(120);
const toolSchemas: Record<string, z.ZodTypeAny> = {
  search_properties: PropertySearchArgs,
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
  calculate_mortgage_payment: z
    .object({
      propertyPrice: number.min(1).max(1_000_000_000_000),
      downPayment: number.min(0).max(1_000_000_000_000),
      interestRate: number.min(0).max(100).optional(),
      termYears: z.union([z.literal(15), z.literal(30)]),
    })
    .strict(),
  calculate_rental_yield: z
    .object({
      purchasePrice: number.min(1).max(1_000_000_000_000),
      monthlyRent: number.min(0).max(1_000_000_000),
      annualTaxes: number.min(0).max(1_000_000_000).optional(),
      annualInsurance: number.min(0).max(1_000_000_000).optional(),
      annualMaintenance: number.min(0).max(1_000_000_000).optional(),
      annualManagement: number.min(0).max(1_000_000_000).optional(),
      otherAnnualExpenses: number.min(0).max(1_000_000_000).optional(),
      vacancyRatePercent: number.min(0).max(100).optional(),
      currency: z.enum(["USD", "CAD", "EUR", "GBP", "JPY", "INR", "AUD"]).optional(),
    })
    .strict(),
  get_current_mortgage_rates: z.object({}).strict(),
  get_mortgage_rate_history: z.object({ period: z.enum(["1m", "3m", "6m", "1y", "5y"]) }).strict(),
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
  summarize_rental_market: z
    .object({
      city: z.string().trim().min(1).max(80).optional(),
      state: z.string().trim().min(2).max(30).optional(),
      zipCode: z.string().trim().min(2).max(12).optional(),
      country: z.string().trim().min(2).max(120).optional(),
    })
    .strict(),
  save_property: z.object({ propertyId: idSchema }).strict(),
  get_saved_properties: z.object({}).strict(),
  get_saved_search_preferences: z.object({}).strict(),
  save_search_preferences: z.object({ preferences: z.record(z.string(), z.unknown()) }).strict(),
  get_conversation_context: z.object({}).strict(),
  search_foreclosure_guides: z.object({ query: z.string().trim().min(2).max(200) }).strict(),
  analyse_property: z.object({ propertyId: idSchema }).strict(),
  analyse_new_properties: z.object({}).strict(),
  get_property_intelligence: z.object({ propertyId: idSchema }).strict(),
  find_duplicate_properties: z
    .object({ limit: z.number().int().min(1).max(50).optional() })
    .strict(),
  get_low_quality_properties: z
    .object({ limit: z.number().int().min(1).max(50).optional() })
    .strict(),
  get_overpriced_properties: z
    .object({
      location: z.string().trim().min(2).max(120),
      limit: z.number().int().min(1).max(50).optional(),
    })
    .strict(),
  generate_property_intelligence_report: z
    .object({
      location: z.string().trim().min(2).max(120).optional(),
      category: z.string().trim().min(1).max(80).optional(),
      limit: z.number().int().min(1).max(50).optional(),
    })
    .strict(),
  find_my_tenant_property_matches: z.object({}).strict(),
};

const adminToolNames = new Set([
  "analyse_property",
  "analyse_new_properties",
  "get_property_intelligence",
  "find_duplicate_properties",
  "get_low_quality_properties",
  "get_overpriced_properties",
  "generate_property_intelligence_report",
]);

type User = { id: string; email: string; roles: string[] } | undefined;
type Context = {
  user: User;
  propertyId: string | undefined;
  priorMessages: Array<{ role: string; content: string }>;
  sessionId?: string;
};

function toolLimit(args: Record<string, unknown>) {
  return (args["limit"] as number | undefined) ?? 20;
}
function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
type IntelligenceProperty = {
  _id: unknown;
  title?: string;
  city?: string;
  state?: string;
  prefecture?: string;
  propertyType?: string;
  listingType?: string;
  price?: number;
  currency?: string;
  bedrooms?: number;
  buildingArea?: number;
  status?: string;
  images?: Array<{ url?: string }>;
};
type IntelligenceReport = {
  propertyId: unknown;
  status: string;
  createdAt?: Date;
  analyzedAt?: Date;
  quality?: { overall?: number };
  pricing?: Record<string, unknown>;
  missing?: string[];
  inconsistencies?: unknown[];
  duplicates?: { suspected?: boolean; matches?: unknown[] };
  recommendations?: string[];
};
function publicIntelligenceProperty(property: IntelligenceProperty) {
  return {
    id: String(property._id),
    title: property.title,
    city: property.city ?? null,
    state: property.state ?? property.prefecture ?? null,
    propertyType: property.propertyType ?? null,
    listingType: property.listingType ?? "unknown",
    price: property.price ?? null,
    currency: property.currency ?? "USD",
    bedrooms: property.bedrooms ?? null,
    buildingArea: property.buildingArea ?? null,
    status: property.status ?? null,
    image: property.images?.[0]?.url ?? null,
  };
}
async function latestIntelligenceReports(
  match: Record<string, unknown> = {},
  limit = 20,
): Promise<IntelligenceReport[]> {
  return PropertyIntelligenceReport.aggregate<IntelligenceReport>([
    { $sort: { createdAt: -1 } },
    { $group: { _id: "$propertyId", report: { $first: "$$ROOT" } } },
    { $replaceRoot: { newRoot: "$report" } },
    { $match: match },
    { $sort: { analyzedAt: -1 } },
    { $limit: limit },
  ]);
}
async function intelligenceRows(reports: IntelligenceReport[]) {
  const properties = await PropertyModel.find({
    _id: { $in: reports.map((report) => report.propertyId) },
  })
    .select(
      "title city state prefecture propertyType listingType price currency bedrooms buildingArea status images",
    )
    .lean();
  const byId = new Map(
    properties.map((property) => [String(property._id), publicIntelligenceProperty(property)]),
  );
  return reports.flatMap((report) => {
    const property = byId.get(String(report.propertyId));
    return property
      ? [
          {
            property,
            status: report.status,
            quality: report.quality?.overall ?? null,
            pricing: report.pricing ?? null,
            missing: report.missing ?? [],
            inconsistencies: report.inconsistencies ?? [],
            duplicates: report.duplicates ?? { suspected: false, matches: [] },
            recommendations: report.recommendations ?? [],
            analyzedAt: report.analyzedAt,
          },
        ]
      : [];
  });
}

async function runTool(name: string, rawArgs: unknown, context: Context): Promise<unknown> {
  const schema = toolSchemas[name];
  if (!schema) throw new Error("Unsupported assistant tool.");
  const args = schema.parse(rawArgs) as Record<string, unknown>;
  if (adminToolNames.has(name) && !context.user?.roles.includes("admin"))
    throw Object.assign(
      new Error("Property intelligence reports are available to Rylestate admins only."),
      { code: "ADMIN_REQUIRED" },
    );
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
    case "calculate_mortgage_payment": {
      let rate = optionalNumber("interestRate");
      let publishedDate: string | null = null;
      let rateSource = "user-entered";
      if (rate === undefined) {
        const published = await getCurrentMortgageRates();
        if (!published.available)
          throw new Error(
            published.warning ??
              "Verified published mortgage rates are unavailable. Provide an interest rate to calculate with your assumption.",
          );
        rate = args["termYears"] === 15 ? published.rates.frm15 : published.rates.frm30;
        publishedDate = published.rates.date;
        rateSource = "API Ninjas published rate";
      }
      return {
        rateSource,
        publishedDate,
        annualInterestPercent: rate,
        termYears: args["termYears"],
        ...calculateMortgage({
          propertyPrice: number("propertyPrice"),
          downPaymentAmount: number("downPayment"),
          annualInterestPercent: rate,
          years: args["termYears"] as 15 | 30,
        }),
      };
    }
    case "calculate_rental_yield":
      return calculateRentalYield({
        purchasePrice: number("purchasePrice"),
        monthlyRent: number("monthlyRent"),
        ...(optionalNumber("annualTaxes") !== undefined
          ? { annualTaxes: optionalNumber("annualTaxes") }
          : {}),
        ...(optionalNumber("annualInsurance") !== undefined
          ? { annualInsurance: optionalNumber("annualInsurance") }
          : {}),
        ...(optionalNumber("annualMaintenance") !== undefined
          ? { annualMaintenance: optionalNumber("annualMaintenance") }
          : {}),
        ...(optionalNumber("annualManagement") !== undefined
          ? { annualManagement: optionalNumber("annualManagement") }
          : {}),
        ...(optionalNumber("otherAnnualExpenses") !== undefined
          ? { otherAnnualExpenses: optionalNumber("otherAnnualExpenses") }
          : {}),
        ...(optionalNumber("vacancyRatePercent") !== undefined
          ? { vacancyRatePercent: optionalNumber("vacancyRatePercent") }
          : {}),
        ...(typeof args["currency"] === "string"
          ? {
              currency: args["currency"] as "USD" | "CAD" | "EUR" | "GBP" | "JPY" | "INR" | "AUD",
            }
          : {}),
      });
    case "get_current_mortgage_rates":
      return getCurrentMortgageRates();
    case "get_mortgage_rate_history": {
      const period = mortgageRatePeriod(text("period"));
      if (!period)
        throw new Error("Choose a mortgage rate history period from 1m, 3m, 6m, 1y, or 5y.");
      return getMortgageRateHistory(period);
    }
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
    case "summarize_rental_market": {
      await connectMongo();
      const city = args["city"] as string | undefined;
      const state = args["state"] as string | undefined;
      const zipCode = args["zipCode"] as string | undefined;
      const country = args["country"] as string | undefined;
      const query: Record<string, unknown> = {
        status: { $in: ["published", "active"] },
        listingType: "rent",
        price: { $gt: 0 },
        ...(city ? { city: new RegExp(`^${escapeRegex(city)}$`, "i") } : {}),
        ...(state ? { state: new RegExp(`^${escapeRegex(state)}$`, "i") } : {}),
        ...(zipCode ? { postalCode: zipCode } : {}),
        ...(country ? { country: new RegExp(`^${escapeRegex(country)}$`, "i") } : {}),
      };
      const records = await PropertyModel.find(query)
        .select("price currency city state updatedAt")
        .sort({ updatedAt: -1 })
        .limit(1000)
        .lean();
      const groups = new Map<
        string,
        { city: string; state: string | null; currency: string; prices: number[] }
      >();
      for (const record of records) {
        const area = record.city || record.state || "Location not specified";
        const currency = record.currency || "USD";
        const key = `${area.toLowerCase()}|${currency}`;
        const group: { city: string; state: string | null; currency: string; prices: number[] } =
          groups.get(key) ?? {
            city: area,
            state: record.state ?? null,
            currency,
            prices: [],
          };
        if (typeof record.price === "number" && Number.isFinite(record.price))
          group.prices.push(record.price);
        groups.set(key, group);
      }
      const areas = [...groups.values()]
        .filter((group) => group.prices.length >= 5)
        .map((group) => {
          const prices = group.prices.sort((a, b) => a - b);
          const middle = Math.floor(prices.length / 2);
          const median =
            prices.length % 2 ? prices[middle]! : (prices[middle - 1]! + prices[middle]!) / 2;
          return {
            city: group.city,
            state: group.state,
            currency: group.currency,
            medianAskingRent: Math.round(median),
            sampleSize: prices.length,
          };
        })
        .sort((a, b) => a.medianAskingRent - b.medianAskingRent)
        .slice(0, 20);
      return {
        available: areas.length > 0,
        source: "Current published and active rental records in Rylestate MongoDB",
        scannedRecords: records.length,
        areas,
        message: areas.length
          ? "Medians use only current records returned in a bounded sample. They describe Rylestate inventory, not the full rental market. Areas with fewer than five records are omitted."
          : "There are not enough current Rylestate rental records (at least five per area) to report a reliable median for these filters.",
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
    case "get_saved_search_preferences": {
      if (!context.user) throw new Error("Sign in to use saved search preferences.");
      const record = await UserPreference.findOne({ userId: context.user.id })
        .select("preferences")
        .lean();
      return { preferences: record?.preferences ?? null };
    }
    case "save_search_preferences": {
      if (!context.user) throw new Error("Sign in to save search preferences.");
      const preferences = PropertySearchArgs.parse(args["preferences"]);
      await UserPreference.findOneAndUpdate(
        { userId: context.user.id },
        { $set: { preferences } },
        { upsert: true, new: true, runValidators: true },
      );
      return { saved: true, preferences };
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
      return queued
        ? {
            propertyId: String(queued.propertyId),
            reportId: String(queued._id),
            status: queued.status,
            message: "Analysis job queued. The background worker will update this report.",
          }
        : { error: "Property not found in the current inventory." };
    }
    case "analyse_new_properties": {
      const result = await enqueueNewPropertyAnalyses();
      return {
        ...result,
        message: `Queued ${result.queued} never-analysed properties for background analysis.`,
        properties: result.properties.map((property) => ({
          property: {
            id: property.propertyId,
            title: property.title,
            city: property.city,
            state: null,
            price: null,
            currency: "USD",
          },
          status: "queued",
        })),
      };
    }
    case "get_property_intelligence": {
      const propertyId = text("propertyId");
      const property = await PropertyModel.findById(propertyId)
        .select(
          "title city state prefecture propertyType listingType price currency bedrooms buildingArea status images",
        )
        .lean();
      if (!property) return { found: false, propertyId };
      const [report, history] = await Promise.all([
        PropertyIntelligenceReport.findOne({ propertyId: property._id })
          .sort({ createdAt: -1 })
          .lean(),
        PropertyIntelligenceReport.find({ propertyId: property._id })
          .sort({ createdAt: -1 })
          .limit(10)
          .select("status quality pricing analyzedAt modelVersion")
          .lean(),
      ]);
      return {
        found: true,
        property: publicIntelligenceProperty(property),
        report: report
          ? {
              status: report.status,
              quality: report.quality,
              pricing: report.pricing,
              missing: report.missing,
              inconsistencies: report.inconsistencies,
              duplicates: report.duplicates,
              recommendations: report.recommendations,
              analyzedAt: report.analyzedAt,
              modelVersion: report.modelVersion,
            }
          : null,
        history,
      };
    }
    case "find_duplicate_properties": {
      const reports = await latestIntelligenceReports(
        { status: "complete", "duplicates.suspected": true },
        toolLimit(args),
      );
      return { count: reports.length, properties: await intelligenceRows(reports) };
    }
    case "get_low_quality_properties": {
      const reports = await latestIntelligenceReports(
        { status: "complete", "quality.overall": { $lt: 60 } },
        toolLimit(args),
      );
      return { count: reports.length, threshold: 60, properties: await intelligenceRows(reports) };
    }
    case "get_overpriced_properties": {
      const location = text("location");
      const reports = await latestIntelligenceReports(
        { status: "complete", "pricing.available": true },
        500,
      );
      const rows = await intelligenceRows(reports);
      const filtered = rows.filter(
        (row) =>
          `${row.property.city ?? ""} ${row.property.state ?? ""}`
            .toLowerCase()
            .includes(location.toLowerCase()) &&
          typeof row.pricing?.["estimate"] === "number" &&
          typeof row.property.price === "number" &&
          row.property.price >= row.pricing["estimate"] * 1.1,
      );
      return { location, count: filtered.length, properties: filtered.slice(0, toolLimit(args)) };
    }
    case "generate_property_intelligence_report": {
      const reports = await latestIntelligenceReports({ status: "complete" }, 500);
      const rows = await intelligenceRows(reports);
      const location = args["location"] as string | undefined;
      const category = args["category"] as string | undefined;
      const filtered = rows.filter(
        (row) =>
          (!location ||
            `${row.property.city ?? ""} ${row.property.state ?? ""}`
              .toLowerCase()
              .includes(location.toLowerCase())) &&
          (!category ||
            row.property.propertyType?.toLowerCase() === category.toLowerCase() ||
            row.property.listingType?.toLowerCase() === category.toLowerCase()),
      );
      return {
        generatedAt: new Date().toISOString(),
        filters: { location: location ?? null, category: category ?? null },
        count: filtered.length,
        averageQuality: filtered.length
          ? Math.round(filtered.reduce((sum, row) => sum + (row.quality ?? 0), 0) / filtered.length)
          : null,
        properties: filtered.slice(0, toolLimit(args)),
      };
    }
    case "find_my_tenant_property_matches": {
      if (!context.user)
        throw new Error("Sign in and save your tenant requirements to run matching.");
      const result = await runTenantMatching(context.user.id, context.user.id);
      return {
        status: result.matchRun.status,
        count: result.properties.length,
        properties: result.properties.map((property) => ({
          id: property.id,
          title: property.title,
          price: property.price,
          currency: property.currency,
          location: [property.address, property.city, property.state, property.country]
            .filter(Boolean)
            .join(", "),
          city: property.city,
          propertyType: property.propertyType,
          bedrooms: property.bedrooms,
          bathrooms: property.bathrooms,
          areaSqft: property.buildingArea,
          images: property.image ? [property.image] : [],
          latitude: null,
          longitude: null,
          sourceUrl: property.sourceUrl,
          tenantMatchScore: property.score,
          tenantMatchReasons: property.reasons,
          missingPreferences: property.missingPreferences,
          compromises: property.compromises,
        })),
        message: `Matched against current published rental records. ${result.properties.length} potential results; no communication was sent.`,
      };
    }
  }
  return { error: "This action is not supported." };
}

type ChatSearchFilters = Partial<PropertySearchArgs>;
type SearchContext = { filters?: ChatSearchFilters; resultIds?: string[] };
type ChatAnswer = {
  content: string;
  properties: ReturnType<typeof propertyDto>[];
  toolCalls: string[];
  toolResults: Array<{ name: string; result: unknown }>;
  context: SearchContext;
  intelligence?: Array<{ name: string; result: unknown }>;
};

export function formatGuideContent(guides: unknown[]): string {
  return guides
    .flatMap((guide) => {
      if (!guide || typeof guide !== "object" || !("content" in guide)) return [];
      const content = guide.content;
      return typeof content === "string" && content.trim() ? [content.trim()] : [];
    })
    .join("\n\n");
}

const LEGACY_GUIDE_PREFIX = "Rylestate's reviewed guide results:";

/** Hide metadata from guide replies persisted before they were content-only. */
export function sanitizeStoredAssistantContent(content: string): string {
  const trimmed = content.trim();
  if (!trimmed.startsWith(LEGACY_GUIDE_PREFIX)) return content;

  const serializedGuides = trimmed.slice(LEGACY_GUIDE_PREFIX.length).trim();
  try {
    const guides: unknown = JSON.parse(serializedGuides);
    return Array.isArray(guides)
      ? formatGuideContent(guides)
      : "I couldn't load the reviewed guide text. Please ask again.";
  } catch {
    return "I couldn't load the reviewed guide text. Please ask again.";
  }
}
type ChatContext = {
  user: User;
  propertyId: string | undefined;
  priorMessages: Array<{ role: string; content: string }>;
  sessionId?: string;
  searchContext?: SearchContext;
  propertyNotFound?: boolean;
};

const stateNames: Record<string, string> = {
  alabama: "AL",
  alaska: "AK",
  arizona: "AZ",
  arkansas: "AR",
  california: "CA",
  colorado: "CO",
  connecticut: "CT",
  delaware: "DE",
  florida: "FL",
  georgia: "GA",
  hawaii: "HI",
  idaho: "ID",
  illinois: "IL",
  indiana: "IN",
  iowa: "IA",
  kansas: "KS",
  kentucky: "KY",
  louisiana: "LA",
  maine: "ME",
  maryland: "MD",
  massachusetts: "MA",
  michigan: "MI",
  minnesota: "MN",
  mississippi: "MS",
  missouri: "MO",
  montana: "MT",
  nebraska: "NE",
  nevada: "NV",
  "new hampshire": "NH",
  "new jersey": "NJ",
  "new mexico": "NM",
  "new york": "NY",
  "north carolina": "NC",
  "north dakota": "ND",
  ohio: "OH",
  oklahoma: "OK",
  oregon: "OR",
  pennsylvania: "PA",
  "rhode island": "RI",
  "south carolina": "SC",
  "south dakota": "SD",
  tennessee: "TN",
  texas: "TX",
  utah: "UT",
  vermont: "VT",
  virginia: "VA",
  washington: "WA",
  "west virginia": "WV",
  wisconsin: "WI",
  wyoming: "WY",
  "district of columbia": "DC",
};
const stateCodes = new Set(Object.values(stateNames));
const amenityTerms = [
  "parking",
  "garage",
  "pool",
  "laundry",
  "washer",
  "dryer",
  "balcony",
  "elevator",
  "pet friendly",
  "pets allowed",
  "furnished",
  "air conditioning",
  "dishwasher",
];

export function parseChatSearch(message: string, previous: SearchContext = {}): ChatSearchFilters {
  const lower = message.toLowerCase();
  const filters: ChatSearchFilters = { ...(previous.filters ?? {}) };
  if (/\b(rent|rentals?|renting|lease|leasing|apartments? to rent)\b/.test(lower))
    filters.listingType = "rent";
  else if (/\b(buy|buying|sale|for sale|purchase|home to own)\b/.test(lower))
    filters.listingType = "sale";
  if (/\b(auction|foreclosure|foreclosed|foreclosure auction)\b/.test(lower)) {
    if (/\bauction\b/.test(lower)) {
      filters.auctionOnly = true;
      filters.listingType = "auction";
    } else {
      delete filters.auctionOnly;
    }
    if (/\bforeclos/.test(lower)) filters.foreclosureStatus = "foreclosure";
  }
  const zip = message.match(/\b(?:zip(?:\s*code)?\s*)?(\d{5})\b/i);
  if (zip) filters.zipCode = zip[1];
  const coordinates = message.match(
    /\b(?:coordinates?|lat(?:itude)?)\s*[:=]?\s*(-?\d{1,2}(?:\.\d+)?)\s*[,/ ]+\s*(?:lng|lon(?:gitude)?\s*[:=]?\s*)?(-?\d{1,3}(?:\.\d+)?)/i,
  );
  const radius = message.match(/\bwithin\s+(\d+(?:\.\d+)?)\s*(?:miles?|mi)\b/i);
  if (coordinates && radius) {
    filters.latitude = Number(coordinates[1]);
    filters.longitude = Number(coordinates[2]);
    filters.radiusKm = Number(radius[1]) * 1.609344;
  }
  let state: string | undefined;
  for (const [name, code] of Object.entries(stateNames)) {
    if (new RegExp(`\\b${name.replaceAll(" ", "\\s+")}\\b`, "i").test(message)) {
      state = code;
      break;
    }
  }
  if (!state) {
    const codeMatch = message.match(/\b(?:in|near|around)\s+([A-Z]{2})\b|,\s*([A-Z]{2})\b/);
    const code = codeMatch?.[1] ?? codeMatch?.[2];
    if (code && stateCodes.has(code.toUpperCase())) state = code.toUpperCase();
  }
  if (state) {
    filters.state = state;
    filters.country = "United States";
  }
  if (/\b(japan|tokyo|osaka|kyoto|hokkaido)\b/i.test(message)) {
    filters.country = "Japan";
    filters.currency = "JPY";
    delete filters.state;
  }
  if (!zip) {
    const place = message.match(
      /\b(?:in|near|around|at)\s+([A-Z][\w.' -]{1,60}?)(?=\s+(?:under|below|less than|for|with|and|that|which|within|up to)\b|[,?.!]|$)/i,
    );
    if (place) {
      const location = place[1]!.trim().replace(/\s+(?:area|metro)$/i, "");
      const stateName = Object.keys(stateNames).find(
        (name) => name.toLowerCase() === location.toLowerCase(),
      );
      if (!stateName && !stateCodes.has(location.toUpperCase())) filters.city = location;
    }
  }
  const budgetClause = lower.match(
    /\b(?:under|below|less than|up to|max(?:imum)?(?: budget)?(?: of)?|at most)\s+(?:\$\s*)?([\d,]+(?:\.\d+)?)\s*(million|m|thousand|k)?\b/i,
  );
  if (budgetClause) {
    let budget = Number(budgetClause[1]!.replaceAll(",", ""));
    if (["million", "m"].includes(budgetClause[2]?.toLowerCase() ?? "")) budget *= 1_000_000;
    if (["thousand", "k"].includes(budgetClause[2]?.toLowerCase() ?? "")) budget *= 1_000;
    if (Number.isFinite(budget)) filters.maxPrice = budget;
  } else if (/\b(cheapest|lowest(?: priced| price| rent)?|most affordable)\b/.test(lower)) {
    filters.sortBy = "price";
    filters.sortOrder = "asc";
  }
  const beds = lower.match(/\b(\d{1,2})\s*(?:\+\s*)?(?:[- ]?bed(?:room)?s?|br)\b/);
  if (beds) filters.bedrooms = Number(beds[1]);
  const baths = lower.match(/\b(\d{1,2}(?:\.\d)?)\s*(?:bath(?:room)?s?|ba)\b/);
  if (baths) filters.bathrooms = Number(baths[1]);
  const types: Array<[RegExp, string]> = [
    [/\b(condos?|condominiums?)\b/, "condo"],
    [/\b(town ?houses?|townhomes?)\b/, "townhouse"],
    [/\b(single family|detached houses?|houses?|homes?)\b/, "house"],
    [/\b(apartments?|flats?)\b/, "apartment"],
    [/\b(duplex(?:es)?)\b/, "duplex"],
    [/\b(land|lots?)\b/, "land"],
  ];
  for (const [pattern, value] of types)
    if (pattern.test(lower)) {
      filters.propertyType = value;
      break;
    }
  const amenities = amenityTerms.filter((term) => lower.includes(term));
  if (amenities.length) filters.amenities = amenities;
  if (
    typeof filters.maxPrice === "number" &&
    filters.maxPrice <= 10_000 &&
    filters.listingType === undefined
  )
    filters.listingType = "rent";
  const lowHigh = lower.match(
    /\bbetween\s+\$?([\d,]+(?:\.\d+)?)\s*(k|thousand|m|million)?\s+and\s+\$?([\d,]+(?:\.\d+)?)\s*(k|thousand|m|million)?/,
  );
  if (lowHigh) {
    const scaled = (value: string, suffix: string | undefined) =>
      Number(value.replaceAll(",", "")) *
      (suffix === "m" || suffix === "million"
        ? 1_000_000
        : suffix === "k" || suffix === "thousand"
          ? 1_000
          : 1);
    filters.minPrice = scaled(lowHigh[1]!, lowHigh[2]);
    filters.maxPrice = scaled(lowHigh[3]!, lowHigh[4]);
  }
  filters.limit = 8;
  return filters;
}

function extractIds(message: string): string[] {
  const ids = message.match(/\b[a-f\d]{24}\b/gi) ?? [];
  const labeled = [
    ...message.matchAll(/\b(?:property\s*)?id\s*[:#]?\s*([a-z\d_~:-]{3,120})/gi),
  ].map((match) => match[1]!.replace(/[.,!?;]+$/, ""));
  return [...new Set([...ids, ...labeled])].slice(0, 5);
}
function money(value: unknown, currency = "USD") {
  if (typeof value !== "number") return "price not provided";
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(value);
  } catch {
    return `${currency} ${Math.round(value).toLocaleString("en-US")}`;
  }
}
async function auditedTool(name: string, args: unknown, context: ChatContext) {
  const parsed = toolSchemas[name]?.parse(args) as Record<string, unknown>;
  let status: "succeeded" | "failed" | "denied" = "succeeded";
  let result: unknown;
  let errorMessage: string | undefined;
  try {
    result = await runTool(name, parsed, context);
  } catch (error) {
    status =
      error && typeof error === "object" && "code" in error && error.code === "ADMIN_REQUIRED"
        ? "denied"
        : "failed";
    errorMessage =
      error instanceof Error ? error.message.slice(0, 1000) : "Unable to run this property action.";
    result = { error: errorMessage };
  }
  try {
    await ChatToolAudit.create({
      ...(context.sessionId ? { sessionId: context.sessionId } : {}),
      ...(context.user?.id ? { userId: context.user.id } : {}),
      toolName: name,
      arguments: parsed,
      status,
      ...(status === "succeeded" ? { result } : {}),
      ...(errorMessage ? { error: errorMessage } : {}),
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    });
  } catch (error) {
    console.error("[chat] Tool audit log failed", error);
  }
  return { result, status };
}

export async function answerDeterministically(input: {
  message: string;
  history: Array<{ role: string; content: string }>;
  context: ChatContext;
}): Promise<ChatAnswer> {
  const message = input.message.trim();
  const lower = message.toLowerCase();
  const context = input.context;
  const priorContext = context.searchContext ?? {};
  const toolCalls: string[] = [];
  const toolResults: Array<{ name: string; result: unknown }> = [];
  let properties: ReturnType<typeof propertyDto>[] = [];
  let nextContext: SearchContext = priorContext;
  const invoke = async (name: string, args: unknown) => {
    const outcome = await auditedTool(name, args, context);
    toolCalls.push(name);
    toolResults.push({ name, result: outcome.result });
    const propertyListTools = new Set([
      "search_properties",
      "search_by_location",
      "search_by_budget",
      "find_upcoming_auctions",
      "find_properties_in_zipcode",
      "find_nearby_properties",
      "get_saved_properties",
      "find_similar_properties",
      "find_my_tenant_property_matches",
    ]);
    if (
      propertyListTools.has(name) &&
      outcome.result &&
      typeof outcome.result === "object" &&
      "properties" in outcome.result
    ) {
      const rows = (outcome.result as { properties?: ReturnType<typeof propertyDto>[] }).properties;
      if (Array.isArray(rows)) properties = rows;
    } else if (Array.isArray(outcome.result) && name === "compare_properties")
      properties = outcome.result as ReturnType<typeof propertyDto>[];
    else if (
      name === "get_property_details" &&
      outcome.result &&
      typeof outcome.result === "object" &&
      "id" in outcome.result
    )
      properties = [outcome.result as ReturnType<typeof propertyDto>];
    return outcome.result;
  };

  const requestedIds = extractIds(message);
  const contextIds = context.propertyId ? [context.propertyId] : [];
  if (
    context.propertyNotFound &&
    /\b(this|that|current|selected)\s+propert|\bproperty\s+details\b/i.test(message)
  )
    return {
      content:
        "I couldn't find a current Rylestate listing record for this property, so I can't verify its details.",
      properties,
      toolCalls,
      toolResults,
      context: nextContext,
    };
  const adminIntent: Array<[RegExp, string]> = [
    [
      /\b(analy[sz]e|inspect)\s+(?:all\s+)?(?:new|recent)\s+propert(?:y|ies)|\bnewly added properties\b/,
      "analyse_new_properties",
    ],
    [/\b(duplicates?|duplicate listings)\b/, "find_duplicate_properties"],
    [/\b(incomplete|low quality|missing information)\b/, "get_low_quality_properties"],
    [/\b(overpriced|over-asking)\b/, "get_overpriced_properties"],
    [
      /\b(generate|create|summari[sz]e)\s+(?:an?\s+)?(?:intelligence\s+)?report\b/,
      "generate_property_intelligence_report",
    ],
    [/\b(intelligence report|property report)\b/, "get_property_intelligence"],
    [
      /\b(recommendations?|improvements?)\b.*\b(property|listing)\b|\b(property|listing)\b.*\b(recommendations?|improvements?)\b/,
      "get_property_intelligence",
    ],
    [
      /\b(analy[sz]e|inspect)\s+(?:property\s+)?(?:id\s*[:#]?\s*[a-z\d_~:-]{3,120}|[a-f\d]{24})\b/,
      "analyse_property",
    ],
  ];
  const matchedAdmin = adminIntent.find(([pattern]) => pattern.test(lower));
  if (matchedAdmin) {
    let args: Record<string, unknown> = {};
    const id = requestedIds[0] ?? context.propertyId;
    if (matchedAdmin[1] === "analyse_property" || matchedAdmin[1] === "get_property_intelligence") {
      if (!id)
        return {
          content: "Please include the property's ID so I can retrieve its real report.",
          properties,
          toolCalls,
          toolResults,
          context: nextContext,
        };
      args = { propertyId: id };
    } else if (matchedAdmin[1] === "get_overpriced_properties") {
      const location = message.match(/\b(?:in|near|for)\s+([A-Z][\w.' -]{1,50})/i)?.[1]?.trim();
      if (!location)
        return {
          content: "Which location should I check for stored pricing reports?",
          properties,
          toolCalls,
          toolResults,
          context: nextContext,
        };
      args = { location };
    } else if (matchedAdmin[1] === "generate_property_intelligence_report") {
      const location = message.match(/\b(?:in|for)\s+([A-Z][\w.' -]{1,50})/i)?.[1]?.trim();
      const category = /\b(rentals?|apartments?|houses?|sales?)\b/i.exec(message)?.[0];
      args = { ...(location ? { location } : {}), ...(category ? { category } : {}) };
    }
    const result = await invoke(matchedAdmin[1], args);
    const adminOnly = context.user?.roles.includes("admin");
    const payload = result && typeof result === "object" ? (result as Record<string, unknown>) : {};
    const text = payload["error"]
      ? String(payload["error"])
      : matchedAdmin[1] === "analyse_new_properties"
        ? `Analysis queue checked ${Number(payload["scanned"] ?? 0)} listings and queued ${Number(payload["queued"] ?? 0)} jobs. Queued work runs in the background; the report panel shows task status.`
        : matchedAdmin[1] === "analyse_property"
          ? `Property analysis job ${String(payload["status"] ?? "status unavailable")}${payload["reportId"] ? ` (report ${String(payload["reportId"])})` : ""}. Queued work is not yet a completed analysis.`
          : matchedAdmin[1] === "get_property_intelligence"
            ? payload["found"] === false
              ? "That property is not in the current inventory, so there is no intelligence report to retrieve."
              : payload["report"]
                ? `Retrieved the stored property intelligence report. Current status: ${String((payload["report"] as Record<string, unknown>)["status"] ?? "unknown")}. See the report panel for quality, estimates, missing information, duplicate warnings, and recommendations.`
                : "The property exists, but no stored intelligence report is available yet."
            : `Retrieved ${Number(payload["count"] ?? 0)} matching stored intelligence report(s). See the report panel for property details and status.`;
    return {
      content: text,
      properties,
      toolCalls,
      toolResults,
      ...(adminOnly ? { intelligence: toolResults } : {}),
      context: nextContext,
    };
  }

  if (/\b(remember|save|store)\b.*\b(preference|criteria|search)\b/.test(lower)) {
    const parsed = parseChatSearch(message, priorContext);
    const criteria = { ...parsed };
    delete criteria.limit;
    if (Object.keys(criteria).length === 0)
      return {
        content:
          "Tell me the location, rent or purchase budget, property type, or bedroom needs you want me to remember.",
        properties,
        toolCalls,
        toolResults,
        context: nextContext,
      };
    const saved = await invoke("save_search_preferences", { preferences: criteria });
    return {
      content:
        saved && typeof saved === "object" && "error" in saved
          ? String((saved as { error: unknown }).error)
          : "Saved those search preferences to your signed-in Rylestate account. I only store them when you explicitly ask.",
      properties,
      toolCalls,
      toolResults,
      context: nextContext,
    };
  }
  if (/\b(save|favorite|bookmark)\b/.test(lower)) {
    const id = requestedIds[0] ?? context.propertyId ?? priorContext.resultIds?.[0];
    if (!id)
      return {
        content: "Which property should I save? Include its ID or open it first.",
        properties,
        toolCalls,
        toolResults,
        context: nextContext,
      };
    const result = await invoke("save_property", { propertyId: id });
    return {
      content:
        result && typeof result === "object" && "error" in result
          ? String((result as { error: unknown }).error)
          : "Saved that property to your account.",
      properties,
      toolCalls,
      toolResults,
      context: nextContext,
    };
  }
  if (/\b(saved|favorites|favourites|bookmarks)\b/.test(lower)) {
    const result = await invoke("get_saved_properties", {});
    return {
      content: `I checked your saved properties in Rylestate: ${properties.length} current listing(s) are available.`,
      properties,
      toolCalls,
      toolResults,
      context: nextContext,
    };
  }
  if (/\b(my matches|match me|tenant match|matching properties)\b/.test(lower)) {
    const result = await invoke("find_my_tenant_property_matches", {});
    const matchCount =
      result && typeof result === "object" && "count" in result
        ? Number((result as { count: number }).count)
        : properties.length;
    return {
      content:
        result && typeof result === "object" && "error" in result
          ? String((result as { error: unknown }).error)
          : `Your saved tenant profile matched ${matchCount} current rental listing(s). The results use your profile and stored rental records; no messages were sent.`,
      properties,
      toolCalls,
      toolResults,
      context: nextContext,
    };
  }
  if (/\b(lowest|cheapest|least expensive|lowest-priced)\b/.test(lower) && priorContext.filters) {
    const filters = {
      ...priorContext.filters,
      sortBy: "price" as const,
      sortOrder: "asc" as const,
      limit: 1,
      offset: 0,
    };
    const result = await invoke("search_properties", filters);
    const count =
      result && typeof result === "object" && "total" in result
        ? Number((result as { total: number }).total)
        : 0;
    return {
      content: count
        ? `This is the lowest asking price among the ${count} listings matching your current filters.`
        : "There are no current listings matching your search filters.",
      properties,
      toolCalls,
      toolResults,
      context: { ...priorContext, filters, resultIds: properties.map((property) => property.id) },
    };
  }
  if (/\b(compare|comparison)\b/.test(lower)) {
    const compareLimit = /\b(?:first\s+)?two\b/.test(lower) ? 2 : 5;
    const ids = requestedIds.length
      ? requestedIds
      : (priorContext.resultIds ?? []).slice(0, compareLimit);
    if (ids.length < 2)
      return {
        content:
          "Share at least two property IDs, or first search for listings and then ask me to compare the results.",
        properties,
        toolCalls,
        toolResults,
        context: nextContext,
      };
    const result = await invoke("compare_properties", { propertyIds: ids });
    return {
      content: `Side-by-side comparison from the current stored listings (${properties.length} found).`,
      properties,
      toolCalls,
      toolResults,
      context: nextContext,
    };
  }
  if (/\b(investment|investor|rental yield|cap rate|cash flow|roi)\b/.test(lower)) {
    const id = requestedIds[0] ?? contextIds[0] ?? priorContext.resultIds?.[0];
    if (!id)
      return {
        content:
          "Share a property ID or search for a property first. I can use its stored asking price and compare it with recorded rental listings when enough local records exist.",
        properties,
        toolCalls,
        toolResults,
        context: nextContext,
      };
    const property = await invoke("get_property_details", { propertyId: id });
    if (!property || typeof property !== "object" || !("id" in property))
      return {
        content: "I couldn't find a current property record to evaluate.",
        properties,
        toolCalls,
        toolResults,
        context: nextContext,
      };
    const listing = property as ReturnType<typeof propertyDto>;
    if (typeof listing.price !== "number" || listing.price <= 0)
      return {
        content:
          "This listing has no verified asking price, so I can't calculate a yield. Add a user-provided price to the rental yield calculator to continue.",
        properties,
        toolCalls,
        toolResults,
        context: nextContext,
      };
    const market = await invoke("summarize_rental_market", {
      ...(listing.city ? { city: listing.city } : {}),
      ...(listing.state ? { state: listing.state } : {}),
      ...(listing.country ? { country: listing.country } : {}),
    });
    const marketRows =
      market && typeof market === "object" && "areas" in market
        ? (
            market as {
              areas: Array<{
                city: string;
                state: string | null;
                currency: string;
                medianAskingRent: number;
                sampleSize: number;
              }>;
            }
          ).areas
        : [];
    const comparableRent = marketRows.find(
      (row) =>
        row.currency === listing.currency &&
        (!listing.city || row.city.toLowerCase() === listing.city.toLowerCase()),
    );
    if (!comparableRent)
      return {
        content:
          "The property has a stored asking price, but there are not enough current local rental records to support a rental estimate. I won't substitute an invented rent. Provide a monthly rent assumption if you'd like an illustrative yield calculation.",
        properties,
        toolCalls,
        toolResults,
        context: nextContext,
      };
    const yieldResult = await invoke("calculate_rental_yield", {
      purchasePrice: listing.price,
      monthlyRent: comparableRent.medianAskingRent,
      currency: listing.currency,
    });
    const yieldData = yieldResult as { grossYield: number; annualRent: number };
    return {
      content: `Using the stored asking price of ${money(listing.price, listing.currency)} and a local median asking rent of ${money(comparableRent.medianAskingRent, comparableRent.currency)} from ${comparableRent.sampleSize} current rental records, the estimated gross rental yield is ${yieldData.grossYield}%. This excludes vacancy, taxes, insurance, maintenance, financing, and closing costs; it is an illustration, not a guarantee or a full investment recommendation.`,
      properties,
      toolCalls,
      toolResults,
      context: nextContext,
    };
  }
  if (
    /\b(first one|second one|that property|this property|tell me about|details for|property details)\b/.test(
      lower,
    ) ||
    contextIds.length
  ) {
    const ordinal = /\bsecond\b/.test(lower) ? 1 : 0;
    const id = requestedIds[0] ?? contextIds[0] ?? priorContext.resultIds?.[ordinal];
    if (id) {
      const result = await invoke("get_property_details", { propertyId: id });
      return {
        content:
          result &&
          typeof result === "object" &&
          "found" in result &&
          !(result as { found: boolean }).found
            ? "I couldn't find a current listing record for that property ID."
            : "Here are the current details available for that listing.",
        properties,
        toolCalls,
        toolResults,
        context: nextContext,
      };
    }
  }

  if (
    /\b(mortgage|monthly payment|loan payment|apr|annual percentage rate|interest rate)\b/.test(
      lower,
    )
  ) {
    if (
      /\b(today'?s|current|latest|now)\b.*\b(rate|rates|mortgage)|\b(rate|rates|mortgage)\b.*\b(today'?s|current|latest)\b/.test(
        lower,
      )
    ) {
      const result = await invoke("get_current_mortgage_rates", {});
      const rates = result as CurrentMortgageRates;
      if (!rates.available) {
        const warning = rates.warning;
        return {
          content: `${warning} I won't substitute sample rates.`,
          properties,
          toolCalls,
          toolResults,
          context: nextContext,
        };
      }
      return {
        content: `The latest published fixed mortgage rates available to Rylestate are ${rates.rates.frm30}% for 30-year and ${rates.rates.frm15}% for 15-year terms, published ${rates.rates.date}. These are published averages, not a personalized quote.`,
        properties,
        toolCalls,
        toolResults,
        context: nextContext,
      };
    }
    const historyPeriod = lower.match(/\b(1|3|6)\s*months?\b|\b(1|5)\s*years?\b/);
    if (/\b(history|historical|trend|trends|over time)\b/.test(lower) && historyPeriod) {
      const period = historyPeriod[1] ? `${historyPeriod[1]}m` : `${historyPeriod[2]}y`;
      const result = await invoke("get_mortgage_rate_history", { period });
      if (result && typeof result === "object" && "error" in result)
        return {
          content: String((result as { error: unknown }).error),
          properties,
          toolCalls,
          toolResults,
          context: nextContext,
        };
      return {
        content:
          "Retrieved the available published mortgage-rate history for that period. The chart data and publication dates are in the rate history section; unavailable history is not filled with sample values.",
        properties,
        toolCalls,
        toolResults,
        context: nextContext,
      };
    }
    if (
      /\b(what is|what's|explain|difference between|define)\b/.test(lower) &&
      /\b(apr|annual percentage rate|fixed|adjustable|arm|mortgage rate|interest rate)\b/.test(
        lower,
      )
    ) {
      const explanation = /\bapr|annual percentage rate\b/.test(lower)
        ? "APR expresses the annual borrowing cost and can include certain lender fees as well as the interest rate. Compare official loan estimates because included costs and assumptions matter."
        : /\b(adjustable|arm|fixed)\b/.test(lower)
          ? "A fixed-rate mortgage keeps its stated interest rate for the agreed term. An adjustable-rate mortgage can change under the loan's index, margin, and adjustment terms; review the payment caps and first adjustment date in the lender's documents."
          : "A mortgage interest rate is the borrowing rate applied to the loan principal. A lender's quote depends on the borrower, property, loan terms, and market conditions; published averages do not predict an individual offer.";
      return {
        content: `${explanation} This is general education, not a loan offer or personal financial advice.`,
        properties,
        toolCalls,
        toolResults,
        context: nextContext,
      };
    }
    const values = [...message.matchAll(/\$\s*([\d,]+(?:\.\d+)?)\s*(k|thousand|m|million)?/gi)];
    const scaled = (value: string, suffix?: string) =>
      Number(value.replaceAll(",", "")) *
      (suffix?.toLowerCase() === "m" || suffix?.toLowerCase() === "million"
        ? 1_000_000
        : suffix?.toLowerCase() === "k" || suffix?.toLowerCase() === "thousand"
          ? 1_000
          : 1);
    const loanPhrase = message.match(
      /loan(?: amount)?\s*(?:of|is|:)?\s*\$?([\d,]+(?:\.\d+)?)\s*(k|thousand|m|million)?/i,
    );
    const pricePhrase = message.match(
      /(?:property|home|house) price\s*(?:of|is|:)?\s*\$?([\d,]+(?:\.\d+)?)\s*(k|thousand|m|million)?/i,
    );
    const propertyPrice = pricePhrase
      ? scaled(pricePhrase[1]!, pricePhrase[2])
      : loanPhrase
        ? scaled(loanPhrase[1]!, loanPhrase[2])
        : values[0]
          ? scaled(values[0][1]!, values[0][2])
          : undefined;
    const downPhrase = message.match(
      /down(?: payment)?\s*(?:of|is|:)?\s*\$?([\d,]+(?:\.\d+)?)\s*(k|thousand|m|million)?/i,
    );
    const zeroDown = /\bzero down\b/i.test(message);
    const downPayment = downPhrase
      ? scaled(downPhrase[1]!, downPhrase[2])
      : loanPhrase
        ? 0
        : values[1]
          ? scaled(values[1][1]!, values[1][2])
          : zeroDown
            ? 0
            : undefined;
    const rateMatch = message.match(/\b(\d{1,2}(?:\.\d+)?)\s*%/);
    const termMatch = message.match(/\b(15|30)\s*(?:years?|yrs?)\b/i);
    if (!propertyPrice || downPayment === undefined)
      return {
        content:
          "To calculate a payment, provide a property price or loan amount and a down payment (or say zero down). Add an interest rate, or I can use the latest published Rylestate 15- or 30-year rate if available.",
        properties,
        toolCalls,
        toolResults,
        context: nextContext,
      };
    const down = downPayment;
    const termYears = termMatch ? Number(termMatch[1]) : 30;
    const result = await invoke("calculate_mortgage_payment", {
      propertyPrice,
      downPayment: down,
      ...(rateMatch ? { interestRate: Number(rateMatch[1]) } : {}),
      termYears,
    });
    if (result && typeof result === "object" && "error" in result)
      return {
        content: String((result as { error: unknown }).error),
        properties,
        toolCalls,
        toolResults,
        context: nextContext,
      };
    const calculation = result as {
      principalAndInterest: number;
      totalMonthlyPayment: number;
      totalInterest: number;
      annualInterestPercent: number;
      publishedDate: string | null;
    };
    return {
      content: `Estimated monthly principal and interest: ${money(calculation.principalAndInterest)}. Total estimated monthly payment before taxes, insurance, HOA, or PMI: ${money(calculation.totalMonthlyPayment)}. Total interest over ${termYears} years: ${money(calculation.totalInterest)}. Rate: ${calculation.annualInterestPercent}%${calculation.publishedDate ? ` (published ${calculation.publishedDate})` : " (your stated assumption)"}.`,
      properties,
      toolCalls,
      toolResults,
      context: nextContext,
    };
  }

  if (
    /\b(average rent|median rent|rental market|rental prices?|cheaper rent|cheapest rent|cheaper rental|rents? in|areas? (?:with|have) cheaper)\b/.test(
      lower,
    )
  ) {
    const filters = parseChatSearch(message, priorContext);
    const result = await invoke("summarize_rental_market", {
      ...(typeof filters.city === "string" ? { city: filters.city } : {}),
      ...(typeof filters.state === "string" ? { state: filters.state } : {}),
      ...(typeof filters.zipCode === "string" ? { zipCode: filters.zipCode } : {}),
      ...(typeof filters.country === "string" ? { country: filters.country } : {}),
    });
    const market = result as {
      areas?: Array<{
        city: string;
        state: string | null;
        currency: string;
        medianAskingRent: number;
        sampleSize: number;
      }>;
      message?: string;
    };
    const lines = (market.areas ?? []).map(
      (area) =>
        `${area.city}${area.state ? `, ${area.state}` : ""}: ${money(area.medianAskingRent, area.currency)} median asking rent (${area.sampleSize} records)`,
    );
    return {
      content: lines.length
        ? `${market.message}\n${lines.join("\n")}`
        : (market.message ?? "Rental records are unavailable for that request."),
      properties,
      toolCalls,
      toolResults,
      context: nextContext,
    };
  }
  if (
    /\b(foreclosure|auction)\b/.test(lower) &&
    /\b(how|what|explain|guide|process|work)\b/.test(lower)
  ) {
    const result = await invoke("search_foreclosure_guides", { query: message.slice(0, 200) });
    const guides =
      result && typeof result === "object" && "guides" in result
        ? (result as { guides: unknown[] }).guides
        : [];
    const guideContent = Array.isArray(guides) ? formatGuideContent(guides) : "";
    return {
      content: guideContent
        ? guideContent
        : "I don't have a reviewed Rylestate guide for that question yet. Auction and foreclosure procedures vary by location; verify local sale terms, liens, occupancy, title, deposits, and redemption rules with a qualified local professional.",
      properties,
      toolCalls,
      toolResults,
      context: nextContext,
    };
  }

  const refinement =
    Boolean(priorContext.filters) &&
    /^(?:with|without|and|but|only|under|below|what about|make it|cheaper|larger|smaller|sort)\b/.test(
      lower,
    );
  const isSearch =
    /\b(find|search|show|looking for|listings?|properties|homes|apartments?|rentals?|for sale|near me|cheapest|lowest|under|below)\b/.test(
      lower,
    ) || refinement;
  if (isSearch) {
    let filters = parseChatSearch(message, priorContext);
    if (
      /\bwithin\s+\d+(?:\.\d+)?\s*(?:miles?|mi)\b/i.test(message) &&
      (filters.latitude === undefined ||
        filters.longitude === undefined ||
        filters.radiusKm === undefined)
    )
      return {
        content:
          "I can't turn a city name into a search radius without coordinates, and I don't access your device location without explicit browser permission. Share coordinates or give me a city/ZIP for a standard location search.",
        properties,
        toolCalls,
        toolResults,
        context: nextContext,
      };
    if (context.user) {
      const saved = await invoke("get_saved_search_preferences", {});
      if (
        saved &&
        typeof saved === "object" &&
        "preferences" in saved &&
        (saved as { preferences?: unknown }).preferences
      ) {
        filters = {
          ...(saved as { preferences: Record<string, unknown> }).preferences,
          ...filters,
        };
      }
    }
    if (
      /\b(near me|around me)\b/.test(lower) &&
      !filters.city &&
      !filters.state &&
      !filters.zipCode
    )
      return {
        content:
          "I don't access your device location. Tell me a city or ZIP code and I can search current Rylestate listings there.",
        properties,
        toolCalls,
        toolResults,
        context: nextContext,
      };
    const result = await invoke("search_properties", filters);
    const count =
      result && typeof result === "object" && "total" in result
        ? Number((result as { total: number }).total)
        : properties.length;
    nextContext = { filters, resultIds: properties.map((property) => property.id) };
    const criteria = [
      filters.listingType === "rent"
        ? "rental"
        : filters.listingType === "sale"
          ? "for-sale"
          : filters.listingType === "auction"
            ? "auction"
            : "property",
      filters.city,
      filters.state,
      filters.zipCode ? `ZIP ${filters.zipCode}` : undefined,
      filters.maxPrice ? `at or under ${money(filters.maxPrice)}` : undefined,
    ]
      .filter(Boolean)
      .join(" ");
    return {
      content: count
        ? `I found ${count} matching ${criteria} listing(s) in the current Rylestate inventory. The cards show the available listing details; verify availability with the listing source.`
        : `I found no current Rylestate listings matching ${criteria}. You can try a nearby location or broader price range.`,
      properties,
      toolCalls,
      toolResults,
      context: nextContext,
    };
  }

  if (/\b(hello|hi|hey)\b/.test(lower))
    return {
      content:
        "Hi! I can search current Rylestate listings, retrieve property details, compare listings, explain available tools, and help with supported property calculations. What would you like to do?",
      properties,
      toolCalls,
      toolResults,
      context: nextContext,
    };
  return {
    content:
      "I can help search the current Rylestate inventory, open a listing by ID, compare recent search results, retrieve saved properties, or explain a real estate topic. For a search, tell me rent or buy, a city or ZIP, and any budget or bedroom needs.",
    properties,
    toolCalls,
    toolResults,
    context: nextContext,
  };
}
