import { connectMongo } from "./mongo.ts";
import { JobLease, PropertyModel, PropertyProviderControl, PropertySyncLog } from "./models.ts";
import { randomUUID } from "node:crypto";
import { searchListings, type RepliersListing } from "../lib/repliers.server.ts";
import { getApifyRentalInventoryPage } from "../lib/apify-rentals.server.ts";
import { searchRentCast, type RentCastListing } from "../lib/rentcast.server.ts";
import { enqueueNewPropertyAnalyses } from "./property-intelligence.service.ts";

export type InventorySource = "repliers" | "apify" | "rentcast";
const configured = (name: string) => process.env[name]?.trim().toLowerCase() === "true";
type RentCastLocation = { state: string; city?: string; categories: Array<"sale" | "rental">; maxPages: number };
function rentCastLocations(): RentCastLocation[] {
  const raw = process.env["PROPERTY_SYNC_RENTCAST_LOCATIONS"]?.trim();
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((value): RentCastLocation[] => {
      if (!value || typeof value !== "object") return [];
      const item = value as Record<string, unknown>;
      const state = string(item.state).toUpperCase();
      const categories = Array.isArray(item.categories) ? item.categories.filter((entry): entry is "sale" | "rental" => entry === "sale" || entry === "rental") : [];
      const maxPages = Number(item.maxPages);
      if (!/^[A-Z]{2}$/.test(state) || !categories.length || !Number.isSafeInteger(maxPages) || maxPages < 1) return [];
      return [{ state, ...(typeof item.city === "string" && item.city.trim() ? { city: item.city.trim() } : {}), categories: [...new Set(categories)], maxPages }];
    });
  } catch {
    return [];
  }
}
function rentCastBudget() {
  const maxRequests = Number(process.env["PROPERTY_SYNC_RENTCAST_MAX_REQUESTS"]);
  const maxSpendUsd = Number(process.env["PROPERTY_SYNC_RENTCAST_MAX_SPEND_USD"]);
  const costPerRequestUsd = Number(process.env["PROPERTY_SYNC_RENTCAST_COST_PER_REQUEST_USD"]);
  const valid = Number.isSafeInteger(maxRequests) && maxRequests > 0 && Number.isFinite(maxSpendUsd) && maxSpendUsd > 0 && Number.isFinite(costPerRequestUsd) && costPerRequestUsd >= 0;
  return { valid, maxRequests: valid ? maxRequests : 0, maxSpendUsd: valid ? maxSpendUsd : 0, costPerRequestUsd: valid ? costPerRequestUsd : 0 };
}

export function propertySyncSources() {
  const providerState = (flag: string, credentials: boolean, locationConfig = true) => ({
    credentialsConfigured: credentials,
    enabled: configured(flag) && credentials && locationConfig,
    enabledByFlag: configured(flag),
  });
  const permission = process.env["REPLIERS_MLS_PERMISSION_STATUS"];
  const permissionStatus = permission === "approved" || permission === "not_approved" ? permission : "pending_confirmation";
  const rentcastLocations = rentCastLocations();
  const budget = rentCastBudget();
  return [
    { source: "repliers", ...providerState("PROPERTY_SYNC_REPLIERS_ENABLED", Boolean(process.env["REPLIERS_API_KEY"]) && permissionStatus === "approved"), permissionStatus, note: permissionStatus === "approved" ? "MLS storage permission approved; enable with PROPERTY_SYNC_REPLIERS_ENABLED=true." : "MLS feed persistence is blocked until storage and reuse permission is explicitly approved." },
    { source: "apify", datasetId: process.env["APIFY_RENTAL_DATASET_ID"]?.trim() || "bZhSt4i1bdfnniiaV", ...providerState("PROPERTY_SYNC_APIFY_ENABLED", Boolean(process.env["APIFY_TOKEN"])), note: "Imports the existing dataset only; live actor runs are excluded." },
    { source: "rentcast", locationCount: rentcastLocations.length, locations: rentcastLocations.map(({ state, city, categories }) => ({ state, city, categories })), budgetConfigured: budget.valid, budget, pilotMode: true, ...providerState("PROPERTY_SYNC_RENTCAST_ENABLED", Boolean(process.env["RENTCAST_API_KEY"]), rentcastLocations.length > 0 && budget.valid), enabled: false, note: budget.valid ? "Manual pilot only. It never runs automatically; start it from the admin dashboard after confirmation." : "Pilot disabled: configure explicit locations and request/spend budgets first." },
  ];
}

export async function getEnabledPropertySyncSources(): Promise<InventorySource[]> {
  await connectMongo();
  const controls = await PropertyProviderControl.find().lean();
  return propertySyncSources().flatMap((source) => {
    const control = controls.find((item) => item.source === source.source);
    const permissionApproved = source.source !== "repliers" || control?.permissionStatus === "approved" || source.permissionStatus === "approved";
    const enabled = permissionApproved && !control?.paused && (control ? control.enabled : source.enabled);
    return enabled && source.source !== "rentcast" ? [source.source as InventorySource] : [];
  });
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
type SyncOptions = { resumeRunId?: string; syncType?: "initial" | "incremental"; requireEnabled?: boolean; manualConfirmed?: boolean };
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
  if (!sourceConfig) throw new Error("Unsupported property inventory source.");
  await connectMongo();
  const control = await PropertyProviderControl.findOne({ source }).lean();
  const permissionApproved = source !== "repliers" || control?.permissionStatus === "approved" || sourceConfig.permissionStatus === "approved";
  const adminEnabled = control ? control.enabled : sourceConfig.enabledByFlag;
  const rentCastPilotReady = source === "rentcast" && options.manualConfirmed === true && adminEnabled && configured("PROPERTY_SYNC_RENTCAST_ENABLED") && Boolean(process.env["RENTCAST_API_KEY"]) && rentCastLocations().length > 0 && rentCastBudget().valid;
  if (!permissionApproved) throw new Error("Repliers import blocked: MLS storage and reuse permission is not approved.");
  if (control?.paused) throw new Error(`${source} synchronization is paused in the admin dashboard.`);
  if (options.requireEnabled !== false && !sourceConfig.enabled && !adminEnabled && !rentCastPilotReady) throw new Error(sourceConfig.note ?? "Provider is disabled in admin settings.");
  if (source === "rentcast" && options.requireEnabled !== false && !rentCastPilotReady) throw new Error("RentCast pilot requires admin enablement, explicit confirmation, API credentials, configured locations, and complete request/spend budgets.");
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
  let providerRequestsMade = Number(log.providerRequestsMade ?? 0);
  let providerRecordsReturned = Number(log.providerRecordsReturned ?? 0);
  let estimatedCostUsd = Number(log.estimatedCostUsd ?? 0);
  const prior = resumeCursor(source, log.cursor);
  const addPage = async (cursor: string, rows: Array<Record<string, unknown> | null>) => {
    const page = await upsertPage(source, rows);
    counts.recordsRead += rows.length;
    counts.recordsInserted += page.inserted;
    counts.recordsUpdated += page.updated;
    counts.recordsSkipped += page.skipped;
    counts.recordsRejected += page.rejected;
    const errorSummary = "error" in page ? String(page.error).slice(0, 3900) : undefined;
    await PropertySyncLog.updateOne({ _id: log._id }, { $set: { cursor, ...counts, providerRequestsMade, providerRecordsReturned, estimatedCostUsd, recordsWritten: counts.recordsInserted + counts.recordsUpdated, ...(errorSummary ? { errorSummary } : {}) } });
  };
  const beforeRentCastRequest = async () => {
    const budget = rentCastBudget();
    const locations = rentCastLocations();
    if (!budget.valid || !locations.length || !configured("PROPERTY_SYNC_RENTCAST_ENABLED")) throw new Error("RentCast pilot is not configured with an explicit location and complete request/spend budget.");
    const monthStart = new Date(); monthStart.setUTCDate(1); monthStart.setUTCHours(0, 0, 0, 0);
    const priorUsage = await PropertySyncLog.aggregate([{ $match: { source: "rentcast", _id: { $ne: log._id }, startedAt: { $gte: monthStart } } }, { $group: { _id: null, requests: { $sum: "$providerRequestsMade" }, cost: { $sum: "$estimatedCostUsd" } } }]);
    const requestsUsed = Number(priorUsage[0]?.requests ?? 0);
    const costUsed = Number(priorUsage[0]?.cost ?? 0);
    if (requestsUsed + providerRequestsMade >= budget.maxRequests || costUsed + estimatedCostUsd + budget.costPerRequestUsd > budget.maxSpendUsd) throw new Error("RentCast pilot stopped: configured request or spend budget is exhausted.");
    providerRequestsMade += 1;
    estimatedCostUsd += budget.costPerRequestUsd;
    await PropertySyncLog.updateOne({ _id: log._id }, { $set: { providerRequestsMade, estimatedCostUsd } });
  };
  try {
    if (source === "repliers") {
      const types = ["sale", "lease"] as const;
      for (const type of types) {
        if (prior && types.indexOf(type) < types.indexOf(String(prior.type) as (typeof types)[number])) continue;
        const firstPage = prior?.type === type ? Number(prior.page) + 1 : 1;
        for (let pageNum = firstPage; pageNum <= 10_000; pageNum++) {
          const params = new URLSearchParams({ type, pageNum: String(pageNum), resultsPerPage: "48" });
          const response = await withProviderRetry(async () => { providerRequestsMade += 1; await PropertySyncLog.updateOne({ _id: log._id }, { $set: { providerRequestsMade } }); return searchListings(params); });
          providerRecordsReturned += response.listings.length;
          await addPage(`repliers:${type}:${pageNum}`, response.listings.map((item) => repliersDocument(item, type)));
          if ((response.numPages != null && pageNum >= response.numPages) || response.listings.length < 48) break;
          await new Promise((resolve) => setTimeout(resolve, 150));
        }
      }
    } else if (source === "apify") {
      for (let offset = Number(prior?.offset ?? -1000) + 1000; offset <= 50_000; ) {
        const page = await withProviderRetry(async () => { providerRequestsMade += 1; await PropertySyncLog.updateOne({ _id: log._id }, { $set: { providerRequestsMade } }); return getApifyRentalInventoryPage(offset); });
        providerRecordsReturned += page.listings.length;
        await addPage(`apify:${offset}`, page.listings.map((item) => apifyDocument(item as unknown as Record<string, unknown>)));
        if (!page.hasMore) break;
        offset = page.nextOffset;
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
    } else {
      const locations = rentCastLocations();
      for (let locationIndex = 0; locationIndex < locations.length; locationIndex++) {
        const entry = locations[locationIndex]!;
        if (prior && locationIndex < Number(prior.locationIndex)) continue;
        const { state, city, categories: listingTypes, maxPages } = entry;
        for (const listingType of listingTypes) {
          if (prior && locationIndex === Number(prior.locationIndex) && listingTypes.indexOf(listingType) < listingTypes.indexOf(String(prior.listingType))) continue;
          const firstOffset = prior && locationIndex === Number(prior.locationIndex) && listingType === prior.listingType ? Number(prior.offset) + 20 : 0;
          for (let offset = firstOffset, pageNumber = Math.floor(firstOffset / 20); pageNumber < maxPages; offset += 20, pageNumber += 1) {
            const params = new URLSearchParams({ state, listingType, offset: String(offset) });
            if (city) params.set("city", city);
            const page = await withProviderRetry(async () => { await beforeRentCastRequest(); return searchRentCast(params); });
            providerRecordsReturned += page.listings.length;
            await PropertySyncLog.updateOne({ _id: log._id }, { $set: { providerRequestsMade, providerRecordsReturned, estimatedCostUsd } });
            await addPage(`rentcast:${locationIndex}:${listingType}:${offset}`, page.listings.map(rentCastDocument));
            if (!page.hasMore) break;
            await new Promise((resolve) => setTimeout(resolve, 250));
          }
        }
      }
    }
    if (counts.recordsRead) await enqueueNewPropertyAnalyses();
    await PropertySyncLog.updateOne({ _id: log._id }, { $set: { status: "complete", finishedAt: new Date(), ...counts, providerRequestsMade, providerRecordsReturned, estimatedCostUsd, recordsWritten: counts.recordsInserted + counts.recordsUpdated } });
    return { runId: String(log._id), source, syncType: log.syncType ?? options.syncType ?? "incremental", status: "complete", providerRequestsMade, providerRecordsReturned, estimatedCostUsd, ...counts, recordsWritten: counts.recordsInserted + counts.recordsUpdated };
  } catch (error) {
    const message = error instanceof Error ? error.message.slice(0, 3900) : "Unknown provider error";
    await PropertySyncLog.updateOne({ _id: log._id }, { $set: { status: "failed", finishedAt: new Date(), ...counts, providerRequestsMade, providerRecordsReturned, estimatedCostUsd, recordsWritten: counts.recordsInserted + counts.recordsUpdated, errorSummary: message } });
    throw error;
  } finally {
    await JobLease.updateOne({ _id: `property-sync-${source}`, owner }, { $set: { lockedUntil: new Date(0) }, $unset: { owner: 1 } });
  }
}

export async function propertyInventoryStatus() {
  await connectMongo();
  const [total, bySource, latestRuns, potentialDuplicates, controls, byCountry, inactive, activeRentals, activeSales, duplicateCount] = await Promise.all([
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
    PropertyProviderControl.find().lean(),
    PropertyModel.aggregate([{ $group: { _id: "$country", count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
    PropertyModel.countDocuments({ status: { $in: ["inactive", "sold"] } }),
    PropertyModel.countDocuments({ status: { $in: ["active", "published"] }, listingType: "rent" }),
    PropertyModel.countDocuments({ status: { $in: ["active", "published"] }, listingType: "sale" }),
    PropertyModel.aggregate([{ $match: { address: { $type: "string", $ne: "" }, listingType: { $in: ["sale", "rent"] } } }, { $group: { _id: { address: { $toLower: { $trim: { input: "$address" } } }, postalCode: "$postalCode", listingType: "$listingType" }, count: { $sum: 1 }, sources: { $addToSet: "$source" } } }, { $match: { $expr: { $and: [{ $gt: ["$count", 1] }, { $gt: [{ $size: "$sources" }, 1] }] } } }, { $count: "count" }]),
  ]);
  const sources = propertySyncSources().map((item) => {
    const control = controls.find((row) => row.source === item.source);
    const permissionStatus = item.source === "repliers" ? control?.permissionStatus ?? item.permissionStatus : undefined;
    const permissionApproved = item.source !== "repliers" || permissionStatus === "approved";
    const configuredEnabled = control ? control.enabled : item.enabledByFlag;
    const isRentCast = item.source === "rentcast";
    return { ...item, ...(permissionStatus ? { permissionStatus } : {}), adminEnabled: configuredEnabled, paused: Boolean(control?.paused), enabled: item.credentialsConfigured && permissionApproved && configuredEnabled && !control?.paused && !isRentCast, nextScheduledSync: isRentCast ? null : "Daily (UTC schedule/24-hour interval)" };
  });
  return { total, bySource, sources, latestRuns, potentialDuplicates, byCountry, inactive, activeRentals, activeSales, duplicateCount: duplicateCount[0]?.count ?? 0 };
}
