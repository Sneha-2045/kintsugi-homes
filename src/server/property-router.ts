import { locationDispatch, locationFailure } from "./location-intelligence/dispatch.ts";
import { RepliersError } from "../lib/repliers.server.ts";
import { Router, type Request, type Response, type NextFunction } from "express";
import { z } from "zod";
import { authenticate, requireRole, type AuthenticatedRequest } from "./auth-router.ts";
import { connectMongo } from "./mongo.ts";
import { publicInventory } from "./property-inventory-api.ts";
import { Favorite, ListingIssueReport, PropertyModel } from "./models.ts";
import { enqueuePropertyAnalysis } from "./property-intelligence.service.ts";
import { scheduleConciergePropertyRefresh } from "./concierge-embedding.ts";
import {
  calculatePricePerSqft,
  calculateTargetOffer,
  calculateTotalInvestment,
  compareProperties,
  findSimilarProperties,
  getPropertyListingDetail,
  propertyDto,
  PropertySearchArgs,
  searchProperties,
} from "./property-service.ts";
import { estimateInvestmentReturn } from "./property-service.ts";

const router = Router();

const propertyInput = z.object({
  source_url: z.string().max(2048).nullable().optional(),
  last_checked_at: z.coerce.date().nullable().optional(),
  source_listing_id: z.string().trim().min(1).max(180),
  title: z.string().trim().min(1).max(500),
  price: z.number().min(0).nullable().optional(),
  currency: z.string().length(3).default("USD"),
  country: z.string().min(1).max(120).default("United States"),
  prefecture: z.string().nullable().optional(),
  city: z.string().nullable().optional(),
  address: z.string().nullable().optional(),
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
  property_type: z.string().nullable().optional(),
  listing_type: z.enum(["sale", "rent", "auction", "unknown"]).default("unknown"),
  bedrooms: z.number().min(0).nullable().optional(),
  bathrooms: z.number().min(0).nullable().optional(),
  land_area: z.number().min(0).nullable().optional(),
  building_area: z.number().min(0).nullable().optional(),
  year_built: z.number().min(0).nullable().optional(),
  description: z.string().max(30000).nullable().optional(),
  features: z.array(z.string().max(300)).default([]),
  nearby_places: z.array(z.string().max(300)).default([]),
  cover_image_url: z.string().max(2048).nullable().optional(),
  status: z.enum(["draft", "published"]).default("draft"),
  property_images: z
    .array(
      z.object({
        url: z.string().url().max(2048),
        storage_path: z.string().nullable().optional(),
        alt_text: z.string().max(500).nullable().optional(),
        sort_order: z.number().min(0).optional(),
      }),
    )
    .max(40)
    .default([]),
  owner_id: z
    .string()
    .regex(/^[a-f\d]{24}$/i)
    .nullable()
    .optional(),
  agent_id: z
    .string()
    .regex(/^[a-f\d]{24}$/i)
    .nullable()
    .optional(),
});
type PropertyRowDocument = {
  _id: unknown; images?: Array<{ _id?: unknown; url?: string; storageKey?: string; altText?: string; sortOrder?: number }>;
  sourceUrl?: string; lastCheckedAt?: Date; sourceListingId: string; title: string; price?: number;
  currency?: string; country?: string; prefecture?: string; city?: string; address?: string;
  latitude?: number; longitude?: number; propertyType?: string; listingType?: string;
  bedrooms?: number; bathrooms?: number; landArea?: number; buildingArea?: number; yearBuilt?: number;
  description?: string; features?: string[]; nearbyPlaces?: string[]; metadata?: { coverImageUrl?: string };
  ownerId?: unknown; agentId?: unknown; status: string; createdAt?: Date; updatedAt?: Date;
};
function propertyRow(doc: PropertyRowDocument) {
  const images = (doc.images ?? []).map((img, i) => ({
    id: String(img._id ?? i),
    url: img.url,
    storage_path: img.storageKey ?? null,
    alt_text: img.altText ?? null,
    sort_order: img.sortOrder ?? i,
  }));
  return {
    id: String(doc._id),
    source_url: doc.sourceUrl ?? null,
    last_checked_at: doc.lastCheckedAt ?? null,
    source_listing_id: doc.sourceListingId,
    title: doc.title,
    price: doc.price ?? null,
    currency: doc.currency ?? "USD",
    country: doc.country ?? "United States",
    prefecture: doc.prefecture ?? null,
    city: doc.city ?? null,
    address: doc.address ?? null,
    latitude: doc.latitude ?? null,
    longitude: doc.longitude ?? null,
    property_type: doc.propertyType ?? null,
    listing_type: doc.listingType ?? "unknown",
    bedrooms: doc.bedrooms ?? null,
    bathrooms: doc.bathrooms ?? null,
    land_area: doc.landArea ?? null,
    building_area: doc.buildingArea ?? null,
    year_built: doc.yearBuilt ?? null,
    description: doc.description ?? null,
    features: doc.features ?? [],
    nearby_places: doc.nearbyPlaces ?? [],
    cover_image_url: doc.metadata?.coverImageUrl ?? images[0]?.url ?? null,
    owner_id: doc.ownerId ? String(doc.ownerId) : null,
    agent_id: doc.agentId ? String(doc.agentId) : null,
    status: doc.status,
    created_at: doc.createdAt,
    updated_at: doc.updatedAt,
    property_images: images,
  };
}
function propertyDocument(input: z.infer<typeof propertyInput>, createdBy?: string) {
  return {
    source: "admin",
    sourceListingId: input.source_listing_id,
    sourceUrl: input.source_url ?? undefined,
    lastCheckedAt: input.last_checked_at ?? undefined,
    title: input.title,
    price: input.price ?? undefined,
    currency: input.currency,
    country: input.country,
    prefecture: input.prefecture ?? undefined,
    state: input.prefecture ?? undefined,
    city: input.city ?? undefined,
    address: input.address ?? undefined,
    latitude: input.latitude ?? undefined,
    longitude: input.longitude ?? undefined,
    propertyType: input.property_type ?? undefined,
    listingType: input.listing_type,
    bedrooms: input.bedrooms ?? undefined,
    bathrooms: input.bathrooms ?? undefined,
    landArea: input.land_area ?? undefined,
    buildingArea: input.building_area ?? undefined,
    yearBuilt: input.year_built ?? undefined,
    description: input.description ?? undefined,
    features: input.features,
    nearbyPlaces: input.nearby_places,
    images: input.property_images.map((img, i) => ({
      url: img.url,
      storageKey: img.storage_path ?? undefined,
      altText: img.alt_text ?? undefined,
      sortOrder: img.sort_order ?? i,
    })),
    status: input.status,
    createdBy,
    ownerId: input.owner_id ?? undefined,
    agentId: input.agent_id ?? undefined,
    metadata: { coverImageUrl: input.cover_image_url ?? undefined },
  };
}

router.get("/", route(async (request, response) => {
  const params = new URL(request.originalUrl, "http://localhost").searchParams;
  return response.set("Cache-Control", "private, max-age=15, stale-while-revalidate=30").json(await publicInventory(params));
}));

router.get(
  "/manage",
  authenticate,
  requireRole("admin"),
  route(async (request, response) => {
    await connectMongo();
    const status =
      typeof request.query["status"] === "string" ? request.query["status"] : undefined;
    const filter = status ? { status } : {};
    const rows = await PropertyModel.find(filter).sort({ updatedAt: -1 }).limit(500).lean();
    return response.json({ properties: rows.map(propertyRow) });
  }),
);
router.get(
  "/manage/:id",
  authenticate,
  requireRole("admin"),
  route(async (request, response) => {
    await connectMongo();
    const publicOnly = request.query["public"] === "true";
    const id = pathParam(request, "id");
    const clauses: Record<string, unknown>[] = [{ legacyId: id }, { sourceListingId: id }];
    if (/^[a-f\d]{24}$/i.test(id)) clauses.push({ _id: id });
    const doc = await PropertyModel.findOne({
      $or: clauses,
      ...(publicOnly ? { status: { $in: ["published", "active"] } } : {}),
    }).lean();
    return response.json({ property: doc ? propertyRow(doc) : null });
  }),
);
router.post(
  "/manage",
  authenticate,
  requireRole("admin"),
  route(async (request, response) => {
    await connectMongo();
    const input = propertyInput.parse(request.body);
    const user = (request as AuthenticatedRequest).authUser!;
    const doc = await PropertyModel.create(propertyDocument(input, user.id));
    scheduleConciergePropertyRefresh(String(doc._id));
    void enqueuePropertyAnalysis(String(doc._id)).catch((error) => console.error("[property-intelligence] Could not queue new listing", error));
    return response.status(201).json({ property: propertyRow(doc.toObject()) });
  }),
);
router.patch(
  "/manage/:id",
  authenticate,
  requireRole("admin"),
  route(async (request, response) => {
    await connectMongo();
    const input = propertyInput.parse(request.body);
    const id = pathParam(request, "id");
    const clauses: Record<string, unknown>[] = [{ legacyId: id }, { sourceListingId: id }];
    if (/^[a-f\d]{24}$/i.test(id)) clauses.push({ _id: id });
    const doc = await PropertyModel.findOneAndUpdate(
      { $or: clauses },
      { $set: propertyDocument(input) },
      { new: true, runValidators: true },
    ).lean();
    if (doc) {
      scheduleConciergePropertyRefresh(String(doc._id));
      void enqueuePropertyAnalysis(String(doc._id)).catch((error) => console.error("[property-intelligence] Could not queue updated listing", error));
    }
    return doc
      ? response.json({ property: propertyRow(doc) })
      : response.status(404).json({ error: "Property not found." });
  }),
);
router.delete(
  "/manage/:id",
  authenticate,
  requireRole("admin"),
  route(async (request, response) => {
    await connectMongo();
    const id = pathParam(request, "id");
    const clauses: Record<string, unknown>[] = [{ legacyId: id }, { sourceListingId: id }];
    if (/^[a-f\d]{24}$/i.test(id)) clauses.push({ _id: id });
    const existing = await PropertyModel.findOne({ $or: clauses }).select("_id").lean();
    const result = existing ? await PropertyModel.deleteOne({ _id: existing._id }) : { deletedCount: 0 };
    if (result.deletedCount && existing) scheduleConciergePropertyRefresh(String(existing._id));
    return result.deletedCount
      ? response.status(204).end()
      : response.status(404).json({ error: "Property not found." });
  }),
);
router.post(
  "/listing-issues",
  route(async (request, response) => {
    await connectMongo();
    const body = z
      .object({
        listingId: z.string().trim().min(1).max(100),
        issueType: z.enum(["price", "availability", "details", "source", "other"]),
        description: z.string().trim().min(10).max(2000),
        contactEmail: z.string().email().max(254).optional(),
      })
      .strict()
      .parse(request.body);
    await ListingIssueReport.create(body);
    return response.status(201).json({ submitted: true });
  }),
);

function parsedQuery(request: Request) {
  const p = request.query;
  const optionalNumber = (name: string) => (p[name] === undefined ? undefined : Number(p[name]));
  return PropertySearchArgs.parse({
    ...(typeof p["city"] === "string" ? { city: p["city"] } : {}),
    ...(typeof p["state"] === "string" ? { state: p["state"] } : {}),
    ...(typeof p["zipCode"] === "string" ? { zipCode: p["zipCode"] } : {}),
    ...(typeof p["country"] === "string" ? { country: p["country"] } : {}),
    ...(typeof p["currency"] === "string" ? { currency: p["currency"] } : {}),
    ...(typeof p["listingType"] === "string" ? { listingType: p["listingType"] } : {}),
    ...(optionalNumber("minPrice") !== undefined ? { minPrice: optionalNumber("minPrice") } : {}),
    ...(optionalNumber("maxPrice") !== undefined ? { maxPrice: optionalNumber("maxPrice") } : {}),
    ...(optionalNumber("bedrooms") !== undefined ? { bedrooms: optionalNumber("bedrooms") } : {}),
    ...(optionalNumber("bathrooms") !== undefined
      ? { bathrooms: optionalNumber("bathrooms") }
      : {}),
    ...(optionalNumber("minArea") !== undefined ? { minArea: optionalNumber("minArea") } : {}),
    ...(optionalNumber("minLandArea") !== undefined
      ? { minLandArea: optionalNumber("minLandArea") }
      : {}),
    ...(typeof p["propertyType"] === "string" ? { propertyType: p["propertyType"] } : {}),
    ...(typeof p["amenity"] === "string" ? { amenities: [p["amenity"]] } : {}),
    ...(optionalNumber("latitude") !== undefined ? { latitude: optionalNumber("latitude") } : {}),
    ...(optionalNumber("longitude") !== undefined ? { longitude: optionalNumber("longitude") } : {}),
    ...(optionalNumber("radiusKm") !== undefined ? { radiusKm: optionalNumber("radiusKm") } : {}),
    ...(typeof p["foreclosureStatus"] === "string"
      ? { foreclosureStatus: p["foreclosureStatus"] }
      : {}),
    ...(typeof p["q"] === "string" ? { q: p["q"] } : {}),
    ...(p["auctionOnly"] === "true" ? { auctionOnly: true } : {}),
    ...(optionalNumber("limit") !== undefined ? { limit: optionalNumber("limit") } : {}),
    ...(optionalNumber("offset") !== undefined ? { offset: optionalNumber("offset") } : {}),
    ...(typeof p["sortBy"] === "string" ? { sortBy: p["sortBy"] } : {}),
    ...(typeof p["sortOrder"] === "string" ? { sortOrder: p["sortOrder"] } : {}),
  });
}

function route(handler: (request: Request, response: Response) => Promise<unknown>) {
  return async (request: Request, response: Response, next: NextFunction) => {
    try {
      return await handler(request, response);
    } catch (error) {
      if (error instanceof RepliersError) {
        if (error.retryAfter && /^\d+$/.test(error.retryAfter)) response.set("Retry-After", error.retryAfter);
        return response.status(error.status).set("Cache-Control", "no-store").json({ error: { code: error.code, message: error.message, retryable: error.retryable } });
      }
      return next(error);
    }
  };
}

function pathParam(request: Request, key: string) {
  const value = request.params[key];
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

router.get(
  "/search",
  route(async (request, response) => {
    const result = await searchProperties(parsedQuery(request));
    const offset = parsedQuery(request).offset ?? 0;
    return response.json({
      ...result,
      offset,
      nextOffset: result.hasMore ? offset + (parsedQuery(request).limit ?? 8) : null,
    });
  }),
);

router.get(
  "/upcoming-auctions",
  route(async (request, response) => {
    const state = typeof request.query["state"] === "string" ? request.query["state"] : undefined;
    const city = typeof request.query["city"] === "string" ? request.query["city"] : undefined;
    const limit = Number(request.query["limit"] ?? 20);
    return response.json(
      await searchProperties({
        ...(state ? { state } : {}),
        ...(city ? { city } : {}),
        auctionOnly: true,
        sortBy: "auctionDate",
        limit,
      }),
    );
  }),
);

router.get(
  "/similar/:id",
  route(async (request, response) => {
    return response.json(await findSimilarProperties(pathParam(request, "id")));
  }),
);

router.get(
  "/saved",
  authenticate,
  route(async (request, response) => {
    const user = (request as AuthenticatedRequest).authUser!;
    await connectMongo();
    const saved = await Favorite.find({ userId: user.id })
      .sort({ updatedAt: -1 })
      .limit(100)
      .select("propertyId")
      .lean();
    const properties = await PropertyModel.find({
      _id: { $in: saved.map((item) => item.propertyId) },
      status: { $in: ["published", "active"] },
    }).lean();
    return response.json({ properties: properties.map((item) => propertyDto(item)) });
  }),
);

router.post(
  "/save",
  authenticate,
  route(async (request, response) => {
    const user = (request as AuthenticatedRequest).authUser!;
    const body = z
      .object({ propertyId: z.string().min(1).max(120) })
      .strict()
      .parse(request.body);
    await connectMongo();
    const clauses: Record<string, unknown>[] = [
      { legacyId: body.propertyId },
      { sourceListingId: body.propertyId },
    ];
    if (/^[a-f\d]{24}$/i.test(body.propertyId)) clauses.push({ _id: body.propertyId });
    const property = await PropertyModel.findOne({
      $or: clauses,
      status: { $in: ["published", "active"] },
    })
      .select("_id")
      .lean();
    if (!property) return response.status(404).json({ error: "Property not found." });
    await Favorite.updateOne(
      { userId: user.id, propertyId: property._id },
      { $setOnInsert: { userId: user.id, propertyId: property._id } },
      { upsert: true },
    );
    return response.status(201).json({ saved: true });
  }),
);

router.delete(
  "/save/:id",
  authenticate,
  route(async (request, response) => {
    const user = (request as AuthenticatedRequest).authUser!;
    await connectMongo();
    const id = pathParam(request, "id");
    const clauses: Record<string, unknown>[] = [{ legacyId: id }, { sourceListingId: id }];
    if (/^[a-f\d]{24}$/i.test(id)) clauses.push({ _id: id });
    const property = await PropertyModel.findOne({
      $or: clauses,
      status: { $in: ["published", "active"] },
    })
      .select("_id")
      .lean();
    if (!property) return response.status(404).json({ error: "Property not found." });
    await Favorite.deleteOne({ userId: user.id, propertyId: property._id });
    return response.status(204).end();
  }),
);

router.post(
  "/compare",
  route(async (request, response) => {
    const body = z
      .object({ propertyIds: z.array(z.string().min(1).max(120)).min(2).max(5) })
      .strict()
      .parse(request.body);
    const properties = await compareProperties(body.propertyIds);
    return response.json({ properties });
  }),
);

router.post(
  "/calculate-offer",
  route(async (request, response) => {
    const body = z
      .object({
        askingPrice: z.number().finite().min(0).max(100_000_000),
        discountPercent: z.number().finite().min(0).max(100),
      })
      .strict()
      .parse(request.body);
    return response.json(calculateTargetOffer(body.askingPrice, body.discountPercent));
  }),
);

router.post(
  "/investment-analysis",
  route(async (request, response) => {
    const body = z
      .object({
        purchasePrice: z.number().finite().min(0).max(100_000_000),
        repairCosts: z.number().finite().min(0).max(100_000_000).default(0),
        closingPercent: z.number().finite().min(0).max(30).default(3),
        annualNetIncome: z.number().finite().min(0).max(100_000_000).optional(),
      })
      .strict()
      .parse(request.body);
    const total = calculateTotalInvestment(
      body.purchasePrice,
      body.repairCosts,
      body.closingPercent,
    );
    return response.json({
      ...total,
      ...(body.annualNetIncome !== undefined
        ? estimateInvestmentReturn(total.estimatedTotalInvestment, body.annualNetIncome)
        : {}),
    });
  }),
);

router.get("/:id/location-intelligence", authenticate, async (request, response) => {
  try {
    const user = (request as AuthenticatedRequest).authUser!;
    return response.set("Cache-Control", "no-store").json(
      await locationDispatch("GET", "property/" + pathParam(request, "id"), undefined, user),
    );
  } catch (error) {
    const failure = locationFailure(error);
    return response.status(failure.status).json(failure.body);
  }
});

router.get(
  "/:id",
  route(async (request, response) => {
    const property = await getPropertyListingDetail(pathParam(request, "id"));
    return property
      ? response.json(property)
      : response.status(404).json({ error: "Property not found in the current inventory." });
  }),
);

export const propertyRouter = router;
