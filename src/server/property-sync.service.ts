import { connectMongo } from "./mongo.ts";
import { JobLease, PropertyModel, PropertySyncLog } from "./models.ts";
import { randomUUID } from "node:crypto";
import { searchListings, type RepliersListing } from "../lib/repliers.server.ts";
import { getApifyRentalInventoryPage } from "../lib/apify-rentals.server.ts";
import { searchRentCast, type RentCastListing } from "../lib/rentcast.server.ts";
import { enqueueNewPropertyAnalyses } from "./property-intelligence.service.ts";

export type InventorySource = "repliers" | "apify" | "rentcast";
const configured = (name: string) => process.env[name]?.trim().toLowerCase() === "true";

export function propertySyncSources() {
  const providerState = (flag: string, credentials: boolean, locationConfig = true) => ({
    credentialsConfigured: credentials,
    enabled: configured(flag) && credentials && locationConfig,
    enabledByFlag: configured(flag),
  });
  return [
    { source: "repliers", ...providerState("PROPERTY_SYNC_REPLIERS_ENABLED", Boolean(process.env["REPLIERS_API_KEY"])), note: "MLS feed persistence requires approved account permission and PROPERTY_SYNC_REPLIERS_ENABLED=true." },
    { source: "apify", datasetId: "bZhSt4i1bdfnniiaV", ...providerState("PROPERTY_SYNC_APIFY_ENABLED", Boolean(process.env["APIFY_TOKEN"])), note: "Imports the existing dataset only; live actor runs are excluded." },
    { source: "rentcast", locationCount: (process.env["PROPERTY_SYNC_RENTCAST_LOCATIONS"] ?? "").split(";").map((value) => value.trim()).filter(Boolean).length, ...providerState("PROPERTY_SYNC_RENTCAST_ENABLED", Boolean(process.env["RENTCAST_API_KEY"]), Boolean(process.env["PROPERTY_SYNC_RENTCAST_LOCATIONS"])), note: "Configure locations as STATE;City|STATE;City|STATE|sale. A location without a category imports both sale and rental pages." },
  ];
}

const string = (value: unknown) => typeof value === "string" ? value.trim() : "";
const number = (value: unknown) => { const parsed = typeof value === "number" ? value : Number(value); return Number.isFinite(parsed) ? parsed : undefined; };
const record = (value: unknown): Record<string, unknown> => value && typeof value === "object" ? value as Record<string, unknown> : {};
async function withProviderRetry<T>(operation: () => Promise<T>) {
  for (let attempt = 0; ; attempt++) {
    try { return await operation(); }
    catch (error) {
      const status = error && typeof error === "object" && "status" in error ? Number((error as { status?: unknown }).status) : 0;
      const retryable = Boolean((error && typeof error === "object" && "retryable" in error && (error as { retryable?: unknown }).retryable === true) || status === 429 || status >= 500);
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
    ...(statusText ? { status: ["active", "current", "for sale", "for rent"].includes(statusText) ? "active" : "inactive" } : {}),
    ...(string(item.lastSeenDate) && !Number.isNaN(Date.parse(string(item.lastSeenDate))) ? { sourceUpdatedAt: new Date(string(item.lastSeenDate)) } : {}),
    syncedAt: new Date(), metadata: { provider: "RentCast", rawSourceData: item },
  };
}

type ImportCounts = { recordsRead: number; recordsInserted: number; recordsUpdated: number; recordsSkipped: number; recordsRejected: number };
type SyncOptions = { resumeRunId?: string; syncType?: "initial" | "incremental"; requireEnabled?: boolean };
const errorRecord = (error: unknown) => error && typeof error === "object" ? error as Record<string, unknown> : {};

async function upsertPage(source: InventorySource, rows: Array<Record<string, unknown> | null>) {
  const unique = new Map<string, Record<string, unknown>>();
  let rejected = 0;
  for (const row of rows) {
    const id = row?.sourceListingId;
    if (typeof id !== "string" || !id.trim()) { rejected++; continue; }
    if (unique.has(id)) continue;
    unique.set(id, row);
  }
  const operations = [...unique.values()].map((document) => ({
    updateOne: {
      filter: { source, sourceListingId: document.sourceListingId },
      update: { $set: document },
      upsert: true,
    },
  }));
  if (!operations.length) return { inserted: 0, updated: 0, skipped: rows.length - unique.size - rejected, rejected };
  try {
    const result = await PropertyModel.bulkWrite(operations, { ordered: false });
    return { inserted: result.upsertedCount, updated: result.matchedCount, skipped: rows.length - unique.size - rejected, rejected };
  } catch (error) {
    const details = errorRecord(error);
    const result = errorRecord(details["result"]);
    const writeErrors = Array.isArray(details["writeErrors"]) ? details["writeErrors"] : [];
    if (!writeErrors.length) throw error;
    const inserted = Number(result["upsertedCount"] ?? result["nUpserted"] ?? 0);
    const updated = Number(result["matchedCount"] ?? result["nMatched"] ?? 0);
    return { inserted, updated, skipped: rows.length - unique.size - rejected, rejected: rejected + writeErrors.length, error: String(writeErrors[0] ?? "Rejected records").slice(0, 500) };
  }
}

function resumeCursor(source: InventorySource, cursor: string | undefined) {
  if (!cursor) return undefined;
  const parts = cursor.split(":");
  if (source === "repliers" && parts.length === 3) return { type: parts[1], page: Number(parts[2]) };
  if (source === "apify" && parts.length === 2) return { offset: Number(parts[1]) };
  if (source === "rentcast" && parts.length === 4) return { locationIndex: Number(parts[1]), listingType: parts[2], offset: Number(parts[3]) };
  return undefined;
}

export async function runPropertySync(source: InventorySource, options: SyncOptions = {}) {
  const sourceConfig = propertySyncSources().find((item) => item.source === source);
  if (!sourceConfig || (options.requireEnabled !== false && !sourceConfig.enabled)) throw new Error(sourceConfig?.note ?? "Unsupported property inventory source.");
  await connectMongo();
  const owner = randomUUID();
  try {
    await JobLease.findOneAndUpdate(
      { _id: `property-sync-${source}`, $or: [{ lockedUntil: { $lte: new Date() } }, { lockedUntil: null }, { lockedUntil: { $exists: false } }] },
      { $set: { owner, lockedUntil: new Date(Date.now() + 30 * 60_000) } }, { upsert: true, new: true },
    );
  } catch { throw new Error(`${source} inventory sync is already running.`); }
  const log = options.resumeRunId
    ? await PropertySyncLog.findOneAndUpdate({ _id: options.resumeRunId, source, status: "failed" }, { $set: { status: "running", startedAt: new Date(), finishedAt: null, errorSummary: null } }, { new: true })
    : await PropertySyncLog.create({ source, status: "running", startedAt: new Date(), recordsRead: 0, recordsWritten: 0, recordsInserted: 0, recordsUpdated: 0, recordsSkipped: 0, recordsRejected: 0, syncType: options.syncType ?? "incremental" });
  if (!log) {
    await JobLease.updateOne({ _id: `property-sync-${source}`, owner }, { $set: { lockedUntil: new Date(0) }, $unset: { owner: 1 } });
    throw new Error("The failed sync run could not be resumed.");
  }
  const counts: ImportCounts = { recordsRead: log.recordsRead ?? 0, recordsInserted: log.recordsInserted ?? 0, recordsUpdated: log.recordsUpdated ?? 0, recordsSkipped: log.recordsSkipped ?? 0, recordsRejected: log.recordsRejected ?? 0 };
  const prior = resumeCursor(source, log.cursor);
  const addPage = async (cursor: string, rows: Array<Record<string, unknown> | null>) => {
    const page = await upsertPage(source, rows);
    counts.recordsRead += rows.length;
    counts.recordsInserted += page.inserted;
    counts.recordsUpdated += page.updated;
    counts.recordsSkipped += page.skipped;
    counts.recordsRejected += page.rejected;
    const errorSummary = "error" in page ? String(page.error).slice(0, 3900) : undefined;
    await PropertySyncLog.updateOne({ _id: log._id }, { $set: { cursor, ...counts, recordsWritten: counts.recordsInserted + counts.recordsUpdated, ...(errorSummary ? { errorSummary } : {}) } });
  };
  try {
    if (source === "repliers") {
      const types = ["sale", "lease"] as const;
      for (const type of types) {
        if (prior && types.indexOf(type) < types.indexOf(String(prior.type) as (typeof types)[number])) continue;
        const firstPage = prior?.type === type ? Number(prior.page) + 1 : 1;
        for (let pageNum = firstPage; pageNum <= 10_000; pageNum++) {
          const params = new URLSearchParams({ type, pageNum: String(pageNum), resultsPerPage: "48" });
          const response = await withProviderRetry(() => searchListings(params));
          await addPage(`repliers:${type}:${pageNum}`, response.listings.map((item) => repliersDocument(item, type)));
          if ((response.numPages != null && pageNum >= response.numPages) || response.listings.length < 48) break;
          await new Promise((resolve) => setTimeout(resolve, 150));
        }
      }
    } else if (source === "apify") {
      for (let offset = Number(prior?.offset ?? -1000) + 1000; offset <= 50_000; ) {
        const page = await withProviderRetry(() => getApifyRentalInventoryPage(offset));
        await addPage(`apify:${offset}`, page.listings.map((item) => apifyDocument(item as unknown as Record<string, unknown>)));
        if (!page.hasMore) break;
        offset = page.nextOffset;
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
    } else {
      const locations = (process.env["PROPERTY_SYNC_RENTCAST_LOCATIONS"] ?? "").split(";").map((item) => item.trim()).filter(Boolean);
      for (let locationIndex = 0; locationIndex < locations.length; locationIndex++) {
        const entry = locations[locationIndex]!;
        if (prior && locationIndex < Number(prior.locationIndex)) continue;
        const [first, second, third] = entry.split("|").map((part) => part.trim());
        const explicitType = first && second && !third && ["sale", "rental"].includes(second.toLowerCase()) ? second.toLowerCase() : third?.toLowerCase();
        const state = explicitType && !third ? first : second ?? first;
        if (!state) continue;
        const city = explicitType && !third ? undefined : second ? first : undefined;
        const listingTypes = explicitType ? [explicitType === "sale" ? "sale" : "rental"] : ["sale", "rental"];
        for (const listingType of listingTypes) {
          if (prior && locationIndex === Number(prior.locationIndex) && listingTypes.indexOf(listingType) < listingTypes.indexOf(String(prior.listingType))) continue;
          const firstOffset = prior && locationIndex === Number(prior.locationIndex) && listingType === prior.listingType ? Number(prior.offset) + 20 : 0;
          for (let offset = firstOffset; offset < 50_000; offset += 20) {
            const params = new URLSearchParams({ state, listingType, offset: String(offset) });
            if (city) params.set("city", city);
            const page = await withProviderRetry(() => searchRentCast(params));
            await addPage(`rentcast:${locationIndex}:${listingType}:${offset}`, page.listings.map(rentCastDocument));
            if (!page.hasMore) break;
            await new Promise((resolve) => setTimeout(resolve, 250));
          }
        }
      }
    }
    if (counts.recordsRead) await enqueueNewPropertyAnalyses();
    await PropertySyncLog.updateOne({ _id: log._id }, { $set: { status: "complete", finishedAt: new Date(), ...counts, recordsWritten: counts.recordsInserted + counts.recordsUpdated } });
    return { runId: String(log._id), source, syncType: log.syncType ?? options.syncType ?? "incremental", status: "complete", ...counts, recordsWritten: counts.recordsInserted + counts.recordsUpdated };
  } catch (error) {
    const message = error instanceof Error ? error.message.slice(0, 3900) : "Unknown provider error";
    await PropertySyncLog.updateOne({ _id: log._id }, { $set: { status: "failed", finishedAt: new Date(), ...counts, recordsWritten: counts.recordsInserted + counts.recordsUpdated, errorSummary: message } });
    throw error;
  } finally {
    await JobLease.updateOne({ _id: `property-sync-${source}`, owner }, { $set: { lockedUntil: new Date(0) }, $unset: { owner: 1 } });
  }
}

export async function propertyInventoryStatus() {
  await connectMongo();
  const [total, bySource, latestRuns, potentialDuplicates] = await Promise.all([
    PropertyModel.countDocuments(),
    PropertyModel.aggregate([{ $group: { _id: "$source", count: { $sum: 1 }, active: { $sum: { $cond: [{ $in: ["$status", ["active", "published"]] }, 1, 0] } }, latestSync: { $max: "$syncedAt" } } }, { $sort: { _id: 1 } }]),
    PropertySyncLog.find().sort({ startedAt: -1 }).limit(30).lean(),
    PropertyModel.aggregate([
      { $match: { address: { $type: "string", $ne: "" }, listingType: { $in: ["sale", "rent"] } } },
      { $addFields: { duplicateAddress: { $toLower: { $trim: { input: "$address" } } } } },
      { $group: { _id: { address: "$duplicateAddress", postalCode: "$postalCode", listingType: "$listingType" }, sources: { $addToSet: "$source" }, listings: { $push: { id: "$_id", title: "$title", source: "$source", city: "$city", state: "$state" } } } },
      { $match: { $expr: { $and: [{ $gt: [{ $size: "$listings" }, 1] }, { $gt: [{ $size: "$sources" }, 1] }] } } },
      { $limit: 50 },
    ]),
  ]);
  return { total, bySource, sources: propertySyncSources(), latestRuns, potentialDuplicates };
}
