import { connectMongo } from "./mongo.ts";
import { JobLease, PropertyModel, PropertySyncLog } from "./models.ts";
import { randomUUID } from "node:crypto";
import { searchListings, type RepliersListing } from "@/lib/repliers.server";
import { getApifyRentalInventory } from "@/lib/apify-rentals.server";
import { searchRentCast, type RentCastListing } from "@/lib/rentcast.server";
import { enqueueNewPropertyAnalyses } from "./property-intelligence.service.ts";

export type InventorySource = "repliers" | "apify" | "rentcast";
const configured = (name: string) => process.env[name]?.trim().toLowerCase() === "true";

export function propertySyncSources() {
  return [
    { source: "repliers", enabled: configured("PROPERTY_SYNC_REPLIERS_ENABLED") && Boolean(process.env["REPLIERS_API_KEY"]), note: "MLS listing import requires explicit feed permission and PROPERTY_SYNC_REPLIERS_ENABLED=true." },
    { source: "apify", enabled: configured("PROPERTY_SYNC_APIFY_ENABLED") && Boolean(process.env["APIFY_TOKEN"]), note: "Imports the configured Apify dataset only; live actor searches are excluded from bulk sync." },
    { source: "rentcast", enabled: configured("PROPERTY_SYNC_RENTCAST_ENABLED") && Boolean(process.env["RENTCAST_API_KEY"]) && Boolean(process.env["PROPERTY_SYNC_RENTCAST_LOCATIONS"]), note: "Location-scoped RentCast imports use PROPERTY_SYNC_RENTCAST_LOCATIONS (state or city|state|sale/rental) to bound API usage." },
  ];
}

const string = (value: unknown) => typeof value === "string" ? value.trim() : "";
const number = (value: unknown) => { const parsed = typeof value === "number" ? value : Number(value); return Number.isFinite(parsed) ? parsed : undefined; };
const record = (value: unknown): Record<string, unknown> => value && typeof value === "object" ? value as Record<string, unknown> : {};
async function withProviderRetry<T>(operation: () => Promise<T>) {
  for (let attempt = 0; ; attempt++) {
    try { return await operation(); }
    catch (error) {
      const retryable = Boolean(error && typeof error === "object" && "retryable" in error && (error as { retryable?: unknown }).retryable === true);
      if (!retryable || attempt >= 2) throw error;
      await new Promise((resolve) => setTimeout(resolve, 500 * (attempt + 1) ** 2));
    }
  }
}
function repliersDocument(item: RepliersListing, requestedType: "sale" | "lease") {
  const address = record(item.address); const details = record(item.details); const listing = record(item);
  const listingId = string(item.mlsNumber) || string(item.id);
  if (!listingId) return null;
  const city = string(address.city); const state = string(address.state);
  const street = [address.streetNumber, address.streetName, address.streetSuffix].map(string).filter(Boolean).join(" ");
  const images = Array.isArray(item.images) ? item.images.map((image) => typeof image === "string" ? image : string(image.url) || string(image.path)).filter((url) => /^https:\/\//i.test(url)).map((url, sortOrder) => ({ url, sortOrder })) : [];
  const status = string(item.status).toLowerCase();
  const listingType = string(item.type).toLowerCase() === "lease" || requestedType === "lease" ? "rent" : "sale";
  const lat = number(address["latitude"] ?? listing["latitude"]); const lon = number(address["longitude"] ?? listing["longitude"]);
  const price = number(item.listPrice ?? item.price);
  const updated = string(listing["updatedOn"] ?? listing["updatedAt"]);
  return {
    source: "repliers", sourceListingId: listingId, sourceUrl: string(listing["url"]) || undefined,
    title: street || [city, state, string(details.propertyType)].filter(Boolean).join(", ") || `MLS listing ${listingId}`,
    price, currency: "USD", country: "United States", state, city, address: street || undefined, postalCode: string(address.zip),
    ...(lat != null && lon != null ? { latitude: lat, longitude: lon, geoPoint: { type: "Point", coordinates: [lon, lat] } } : {}),
    propertyType: string(details.propertyType) || undefined, listingType,
    bedrooms: number(details.numBedrooms), bathrooms: number(details.numBathrooms), buildingArea: number(details.sqft),
    description: string(listing["remarks"] ?? listing["description"]) || undefined,
    images,
    ...(status ? { status: status === "a" || status === "active" ? "active" : status === "p" || status === "pending" ? "pending" : status === "s" || status === "sold" ? "sold" : status === "u" || status === "inactive" ? "inactive" : undefined } : {}),
    sourceUpdatedAt: updated && !Number.isNaN(Date.parse(updated)) ? new Date(updated) : undefined,
    syncedAt: new Date(), metadata: { provider: "Repliers", rawSourceData: listing },
  };
}
function apifyDocument(item: Record<string, unknown>) {
  const listingId = string(item.zpid ?? item.sourceId);
  if (!listingId) return null;
  const lat = number(item.latitude); const lon = number(item.longitude);
  const images = string(item.imgSrc) && /^https:\/\//i.test(string(item.imgSrc)) ? [{ url: string(item.imgSrc), sortOrder: 0 }] : [];
  return {
    source: "apify", sourceListingId: listingId, sourceUrl: string(item.detailUrl ?? item.sourceUrl) || undefined,
    title: string(item.buildingName) || string(item.addressLine1 ?? item.address) || `Rental listing ${listingId}`,
    price: number(item.monthlyRent ?? item.minRent ?? item.price), currency: "USD", country: "United States",
    state: string(item.state), city: string(item.city), address: string(item.addressLine1 ?? item.address) || undefined, postalCode: string(item.zipCode) || undefined,
    ...(lat != null && lon != null ? { latitude: lat, longitude: lon, geoPoint: { type: "Point", coordinates: [lon, lat] } } : {}),
    propertyType: string(item.propertyType) || undefined, listingType: "rent",
    bedrooms: number(item.beds), bathrooms: number(item.bathrooms), description: string(item.description) || undefined,
    features: Array.isArray(item.amenities) ? item.amenities.filter((feature): feature is string => typeof feature === "string").slice(0, 50) : [],
    images, status: /off.?market|sold|rented|inactive/i.test(string(item.statusText)) ? "inactive" : "active",
    sourceUpdatedAt: string(item.updatedAt) && !Number.isNaN(Date.parse(string(item.updatedAt))) ? new Date(string(item.updatedAt)) : undefined,
    syncedAt: new Date(), metadata: { provider: string(item.source) || "Apify Zillow feed", rawSourceData: item, furnished: item.furnished === true, availableDate: string(item.availableDate) || undefined },
  };
}
function rentCastDocument(item: RentCastListing) {
  const listingId = string(item.id);
  if (!listingId) return null;
  const statusText = string(item.status).toLowerCase();
  const imageUrl = string(item["imageUrl"]);
  return {
    source: "rentcast", sourceListingId: listingId, sourceUrl: string(item.url) || undefined,
    title: string(item.formattedAddress) || string(item.addressLine1) || `Property listing ${listingId}`,
    price: number(item.price), currency: "USD", country: "United States", state: string(item.state), city: string(item.city),
    address: string(item.addressLine1 ?? item.formattedAddress) || undefined, postalCode: string(item.zipCode) || undefined,
    ...(number(item.latitude) != null && number(item.longitude) != null ? { latitude: number(item.latitude), longitude: number(item.longitude), geoPoint: { type: "Point", coordinates: [number(item.longitude), number(item.latitude)] } } : {}),
    propertyType: string(item.propertyType) || undefined, listingType: string(item.listingType).toLowerCase() === "rental" ? "rent" : "sale",
    bedrooms: number(item.bedrooms), bathrooms: number(item.bathrooms), buildingArea: number(item.squareFootage), landArea: number(item.lotSize), yearBuilt: number(item.yearBuilt),
    ...(imageUrl && /^https:\/\//i.test(imageUrl) ? { images: [{ url: imageUrl, sortOrder: 0 }] } : {}),
    ...(statusText ? { status: /active|current|for sale|for rent/.test(statusText) ? "active" : "inactive" } : {}),
    ...(string(item.lastSeenDate) && !Number.isNaN(Date.parse(string(item.lastSeenDate))) ? { sourceUpdatedAt: new Date(string(item.lastSeenDate)) } : {}),
    syncedAt: new Date(), metadata: { provider: "RentCast", rawSourceData: item },
  };
}

async function upsertRows(source: InventorySource, rows: Array<Record<string, unknown> | null>) {
  let written = 0;
  for (let i = 0; i < rows.length; i += 250) {
    const ops = rows.slice(i, i + 250).filter(Boolean).map((row) => {
      const document = row as Record<string, unknown>;
      return { updateOne: { filter: { source, sourceListingId: document.sourceListingId }, update: { $set: document }, upsert: true } };
    });
    if (ops.length) {
      const result = await PropertyModel.bulkWrite(ops, { ordered: false });
      written += result.upsertedCount + result.modifiedCount;
    }
  }
  return written;
}

export async function runPropertySync(source: InventorySource) {
  const sourceConfig = propertySyncSources().find((item) => item.source === source);
  if (!sourceConfig?.enabled) throw new Error(sourceConfig?.note ?? "Unsupported property inventory source.");
  await connectMongo();
  const owner = randomUUID();
  try {
    await JobLease.findOneAndUpdate(
      { _id: `property-sync-${source}`, $or: [{ lockedUntil: { $lte: new Date() } }, { lockedUntil: null }, { lockedUntil: { $exists: false } }] },
      { $set: { owner, lockedUntil: new Date(Date.now() + 30 * 60_000) } }, { upsert: true, new: true },
    );
  } catch { throw new Error(`${source} inventory sync is already running.`); }
  const log = await PropertySyncLog.create({ source, status: "running", startedAt: new Date(), recordsRead: 0, recordsWritten: 0 });
  try {
    let rows: Array<Record<string, unknown> | null> = [];
    if (source === "repliers") {
      for (const type of ["sale", "lease"]) {
        for (let pageNum = 1; pageNum <= 10_000; pageNum++) {
          const params = new URLSearchParams({ type, pageNum: String(pageNum), resultsPerPage: "48" });
          const response = await withProviderRetry(() => searchListings(params));
          rows.push(...response.listings.map((item) => repliersDocument(item, type as "sale" | "lease")));
          await PropertySyncLog.updateOne({ _id: log._id }, { $set: { cursor: `${type}:${pageNum}`, recordsRead: rows.length } });
          if (pageNum >= (response.numPages ?? pageNum) || response.listings.length < 48) break;
          await new Promise((resolve) => setTimeout(resolve, 150));
        }
      }
    } else if (source === "apify") {
      const listings = await getApifyRentalInventory();
      rows = listings.map((item) => apifyDocument(item as unknown as Record<string, unknown>));
    } else {
      const locations = (process.env["PROPERTY_SYNC_RENTCAST_LOCATIONS"] ?? "").split(";").map((item) => item.trim()).filter(Boolean).slice(0, 50);
      for (const entry of locations) {
        const [first, second, kind] = entry.split("|").map((part) => part.trim());
        const state = second ?? first;
        if (!state) continue;
        const city = second ? first : undefined;
        const listingType = kind === "sale" ? "sale" : "rental";
        for (let offset = 0; offset < 50_000; offset += 20) {
          const params = new URLSearchParams({ state, listingType, offset: String(offset) });
          if (city) params.set("city", city);
          const page = await withProviderRetry(() => searchRentCast(params));
          rows.push(...page.listings.map(rentCastDocument));
          await PropertySyncLog.updateOne({ _id: log._id }, { $set: { cursor: `${entry}:${offset}`, recordsRead: rows.length } });
          if (!page.hasMore) break;
          await new Promise((resolve) => setTimeout(resolve, 250));
        }
      }
    }
    const recordsWritten = await upsertRows(source, rows);
    if (rows.length) await enqueueNewPropertyAnalyses();
    await PropertySyncLog.updateOne({ _id: log._id }, { $set: { status: "complete", finishedAt: new Date(), recordsRead: rows.length, recordsWritten } });
    return { runId: String(log._id), source, status: "complete", recordsRead: rows.length, recordsWritten };
  } catch (error) {
    const message = error instanceof Error ? error.message.slice(0, 3900) : "Unknown provider error";
    await PropertySyncLog.updateOne({ _id: log._id }, { $set: { status: "failed", finishedAt: new Date(), errorSummary: message } });
    throw error;
  } finally {
    await JobLease.updateOne({ _id: `property-sync-${source}`, owner }, { $set: { lockedUntil: new Date(0) }, $unset: { owner: 1 } });
  }
}

export async function propertyInventoryStatus() {
  await connectMongo();
  const [total, bySource, latestRuns] = await Promise.all([
    PropertyModel.countDocuments(),
    PropertyModel.aggregate([{ $group: { _id: "$source", count: { $sum: 1 }, active: { $sum: { $cond: [{ $in: ["$status", ["active", "published"]] }, 1, 0] } }, latestSync: { $max: "$syncedAt" } } }, { $sort: { _id: 1 } }]),
    PropertySyncLog.find().sort({ startedAt: -1 }).limit(30).lean(),
  ]);
  return { total, bySource, sources: propertySyncSources(), latestRuns };
}
