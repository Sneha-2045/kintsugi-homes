import { repliersLiveStatus } from "./repliers-live.ts";
import { connectMongo, safeMongoError } from "./mongo.ts";
import { JobLease, PropertyModel, PropertyProviderControl, PropertySyncLog } from "./models.ts";
import { randomUUID } from "node:crypto";
import { apifyDocument, repliersDocument, rentCastDocument, persistListingPage, retryListingFailures, assertListingIdentityIndex, type InventorySource } from "./property-ingestion.ts";
import { searchListings } from "../lib/repliers.server.ts";
import { getApifyRentalInventoryPage, resolveApifyInventoryDataset } from "../lib/apify-rentals.server.ts";
import { searchRentCast } from "../lib/rentcast.server.ts";
import { enqueueNewPropertyAnalyses } from "./property-intelligence.service.ts";

export type { InventorySource } from "./property-ingestion.ts";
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
      const state = string(item["state"]).toUpperCase();
      const categories = Array.isArray(item["categories"]) ? item["categories"].filter((entry): entry is "sale" | "rental" => entry === "sale" || entry === "rental") : [];
      const maxPages = Number(item["maxPages"]);
      if (!/^[A-Z]{2}$/.test(state) || !categories.length || !Number.isSafeInteger(maxPages) || maxPages < 1) return [];
      return [{ state, ...(typeof item["city"] === "string" && item["city"].trim() ? { city: item["city"].trim() } : {}), categories: [...new Set(categories)], maxPages }];
    });
  } catch {
    return [];
  }
}
function rentCastBudget() {
  const maxRequests = Number(process.env["PROPERTY_SYNC_RENTCAST_MAX_REQUESTS"]);
  const maxSpendUsd = Number(process.env["PROPERTY_SYNC_RENTCAST_MAX_SPEND_USD"]);
  const costPerRequestUsd = Number(process.env["PROPERTY_SYNC_RENTCAST_COST_PER_REQUEST_USD"]);
  const valid = Boolean(process.env["PROPERTY_SYNC_RENTCAST_COST_PER_REQUEST_USD"]?.trim()) && Number.isSafeInteger(maxRequests) && maxRequests > 0 && Number.isFinite(maxSpendUsd) && maxSpendUsd > 0 && Number.isFinite(costPerRequestUsd) && costPerRequestUsd >= 0;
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
    { source: "repliers", ...providerState("PROPERTY_SYNC_REPLIERS_ENABLED", Boolean(process.env["REPLIERS_API_KEY"]), permissionStatus === "approved"), permissionStatus, note: permissionStatus === "approved" ? "MLS storage permission approved; enable with PROPERTY_SYNC_REPLIERS_ENABLED=true." : "MLS feed persistence is blocked until storage and reuse permission is explicitly approved." },
    { source: "apify", datasetId: process.env["APIFY_RENTAL_DATASET_ID"]?.trim() || "bZhSt4i1bdfnniiaV", actorId: process.env["APIFY_RENTAL_ACTOR_ID"]?.trim() || undefined, ...providerState("PROPERTY_SYNC_APIFY_ENABLED", Boolean(process.env["APIFY_TOKEN"])), note: "Imports the configured dataset or the latest successful configured actor run. Actor runs must be scheduled in Apify." },
    { source: "rentcast", locationCount: rentcastLocations.length, locations: rentcastLocations.map(({ state, city, categories }) => ({ state, city, categories })), budgetConfigured: budget.valid, budget, pilotMode: true, ...providerState("PROPERTY_SYNC_RENTCAST_ENABLED", Boolean(process.env["RENTCAST_API_KEY"]), rentcastLocations.length > 0 && budget.valid), enabled: false, note: budget.valid ? "Manual pilot only. It never runs automatically; start it from the admin dashboard after confirmation." : "Pilot disabled: configure explicit locations and request/spend budgets first." },
  ];
}

export async function getEnabledPropertySyncSources(): Promise<InventorySource[]> {
  await connectMongo();
  const controls = await PropertyProviderControl.find().lean();
  return propertySyncSources().flatMap((source) => {
    const control = controls.find((item) => item.source === source.source);
    const permissionApproved = source.source !== "repliers" || (control?.permissionStatus ?? ("permissionStatus" in source ? source.permissionStatus : undefined)) === "approved";
    const enabled = permissionApproved && source.credentialsConfigured && !control?.paused && (control ? control.enabled : source.enabled);
    return enabled && source.source !== "rentcast" ? [source.source as InventorySource] : [];
  });
}

const string = (value: unknown) => typeof value === "string" ? value.trim() : "";
async function withProviderRetry<T>(operation: () => Promise<T>, onRetry: () => void) {
  for (let attempt = 0; ; attempt++) {
    try { return await operation(); }
    catch (error) {
      const status = error && typeof error === "object" && "status" in error ? Number(error.status) : 0;
      const retryable = Boolean(error && typeof error === "object" && "retryable" in error && error.retryable === true) || status === 429 || status >= 500;
      if (!retryable || attempt >= 2) throw error;
      onRetry();
      await new Promise((resolve) => setTimeout(resolve, 500 * 2 ** attempt));
    }
  }
}
type ImportCounts = { recordsRead: number; recordsInserted: number; recordsUpdated: number; recordsSkipped: number; recordsRejected: number; recordsValid: number; databaseFailures: number; retryCount: number };
type SyncOptions = { resumeRunId?: string; resumeLatestIncomplete?: boolean; syncType?: "initial" | "incremental"; manualConfirmed?: boolean };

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
  const permissionApproved = source !== "repliers" || (control?.permissionStatus ?? ("permissionStatus" in sourceConfig ? sourceConfig.permissionStatus : undefined)) === "approved";
  const adminEnabled = control ? control.enabled : sourceConfig.enabledByFlag;
  const rentCastPilotReady = source === "rentcast" && options.manualConfirmed === true && adminEnabled && configured("PROPERTY_SYNC_RENTCAST_ENABLED") && Boolean(process.env["RENTCAST_API_KEY"]) && rentCastLocations().length > 0 && rentCastBudget().valid;
  if (!permissionApproved) throw new Error("Repliers import blocked: MLS storage and reuse permission is not approved.");
  if (control?.paused) throw new Error(`${source} synchronization is paused in the admin dashboard.`);
  if (!sourceConfig.credentialsConfigured || (!adminEnabled && !rentCastPilotReady)) throw new Error(sourceConfig.note ?? "Provider is disabled in admin settings.");
  if (source === "rentcast" && !rentCastPilotReady) throw new Error("RentCast pilot requires admin enablement, explicit confirmation, API credentials, configured locations, and complete request/spend budgets.");
  await assertListingIdentityIndex();
  const owner = randomUUID();
  try {
    await JobLease.findOneAndUpdate(
      { _id: `property-sync-${source}`, $or: [{ lockedUntil: { $lte: new Date() } }, { lockedUntil: null }, { lockedUntil: { $exists: false } }] },
      { $set: { owner, lockedUntil: new Date(Date.now() + 30 * 60_000) } }, { upsert: true, new: true },
    );
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === 11000)
      throw new Error(`${source} inventory sync is already running.`);
    throw error;
  }
  let resumeRunId = options.resumeRunId;
  if (!resumeRunId && options.resumeLatestIncomplete) {
    const latest = await PropertySyncLog.findOne({ source }).sort({ createdAt: -1 }).lean().catch(async (error: unknown) => {
      await JobLease.updateOne({ _id: `property-sync-${source}`, owner }, { $set: { lockedUntil: new Date(0) }, $unset: { owner: 1 } }).catch(() => {});
      throw error;
    });
    if (latest && (latest.status === "failed" || latest.status === "running") &&
      latest.metadata?.pipelineVersion === 2) resumeRunId = String(latest._id);
  }
  const log = await (resumeRunId
    ? PropertySyncLog.findOneAndUpdate({ _id: resumeRunId, source, status: { $in: ["failed", "running"] } }, { $set: { status: "running", finishedAt: null, errorSummary: null } }, { returnDocument: "after" })
    : PropertySyncLog.create({ source, status: "running", startedAt: new Date(), recordsRead: 0, recordsWritten: 0, recordsInserted: 0, recordsUpdated: 0, recordsSkipped: 0, recordsRejected: 0, syncType: options.syncType ?? "incremental", metadata: { pipelineVersion: 2 } })).catch(async (error: unknown) => {
      await JobLease.updateOne({ _id: `property-sync-${source}`, owner }, { $set: { lockedUntil: new Date(0) }, $unset: { owner: 1 } }).catch(() => {});
      throw error;
    });
  if (!log) {
    await JobLease.updateOne({ _id: `property-sync-${source}`, owner }, { $set: { lockedUntil: new Date(0) }, $unset: { owner: 1 } });
    throw new Error("The failed sync run could not be resumed.");
  }
  const counts: ImportCounts = {
    recordsRead: log.recordsRead ?? 0, recordsInserted: log.recordsInserted ?? 0,
    recordsUpdated: log.recordsUpdated ?? 0, recordsSkipped: log.recordsSkipped ?? 0,
    recordsRejected: log.recordsRejected ?? 0, recordsValid: log.recordsValid ?? 0,
    databaseFailures: log.databaseFailures ?? 0, retryCount: log.retryCount ?? 0,
  };
  let providerRequestsMade = Number(log.providerRequestsMade ?? 0);
  let providerRecordsReturned = Number(log.providerRecordsReturned ?? 0);
  let estimatedCostUsd = Number(log.estimatedCostUsd ?? 0);
  const prior = resumeCursor(source, log.cursor);
  const retry = () => { counts.retryCount++; };
  const persistProgress = async (extra: Record<string, unknown> = {}) => {
    await PropertySyncLog.updateOne({ _id: log._id }, { $set: {
      ...counts, providerRequestsMade, providerRecordsReturned, estimatedCostUsd,
      recordsWritten: counts.recordsInserted + counts.recordsUpdated, ...extra,
    } });
  };
  const addPage = async (cursor: string, rows: Array<Record<string, unknown> | null>, nextCursor?: string) => {
    const lease = await JobLease.updateOne({ _id: `property-sync-${source}`, owner },
      { $set: { lockedUntil: new Date(Date.now() + 30 * 60_000) } });
    if (!lease.matchedCount) throw new Error("Sync lease lost; resume this run.");
    const page = await persistListingPage(source, String(log._id), cursor, rows);
    counts.recordsRead += rows.length;
    counts.recordsInserted += page.inserted;
    counts.recordsUpdated += page.updated;
    counts.recordsSkipped += page.skipped;
    counts.recordsRejected += page.rejected;
    counts.recordsValid += page.valid;
    counts.databaseFailures += page.databaseFailures;
    counts.retryCount += page.retries;
    await persistProgress({ cursor, ...(nextCursor ? { nextCursor } : {}) });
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
    if (resumeRunId) {
      const recovered = await retryListingFailures(String(log._id), source);
      counts.recordsInserted += recovered.inserted;
      counts.recordsUpdated += recovered.updated;
      counts.databaseFailures = recovered.remaining;
      counts.retryCount += recovered.retries;
      await persistProgress();
    }
    if (!log.scanComplete && source === "repliers") {
      const types = ["sale", "lease"] as const;
      const next = /^repliers:(sale|lease):(\d+)$/.exec(log.nextCursor ?? "");
      const nextType = next?.[1];
      if (log.nextCursor !== "repliers:done") for (const type of types) {
        const resumeType = nextType ?? prior?.type;
        if (resumeType && types.indexOf(type) < types.indexOf(resumeType as (typeof types)[number])) continue;
        const firstPage = nextType === type ? Number(next?.[2]) : !next && prior?.type === type ? Number(prior.page) + 1 : 1;
        for (let pageNum = firstPage; ; pageNum++) {
          const params = new URLSearchParams({ type, pageNum: String(pageNum), resultsPerPage: "48" });
          const response = await withProviderRetry(async () => { providerRequestsMade += 1; await PropertySyncLog.updateOne({ _id: log._id }, { $set: { providerRequestsMade } }); return searchListings(params); }, retry);
          const received = response.receivedCount ?? response.listings.length;
          providerRecordsReturned += received;
          const last = response.numPages != null ? pageNum >= response.numPages : received < 48;
          const nextCursor = last ? (type === "sale" ? "repliers:lease:1" : "repliers:done") : `repliers:${type}:${pageNum + 1}`;
          counts.recordsSkipped += received - response.listings.length;
          await addPage(`repliers:${type}:${pageNum}`, response.listings.map((item) => repliersDocument(item, type)), nextCursor);
          if (last) break;
          await new Promise((resolve) => setTimeout(resolve, 150));
        }
      }
    } else if (!log.scanComplete && source === "apify") {
      // Pin the dataset for the lifetime of a run so a resume cannot switch sources.
      const datasetId = typeof log.metadata?.apifyDatasetId === "string" ? log.metadata.apifyDatasetId :
        await withProviderRetry(resolveApifyInventoryDataset, retry);
      await PropertySyncLog.updateOne({ _id: log._id }, { $set: { "metadata.apifyDatasetId": datasetId } });
      const savedOffset = /^apify:(\d+)$/.exec(log.nextCursor ?? "")?.[1];
      for (let offset = savedOffset != null ? Number(savedOffset) : Number(prior?.offset ?? -1000) + 1000; ; ) {
        const page = await withProviderRetry(async () => { providerRequestsMade += 1; await PropertySyncLog.updateOne({ _id: log._id }, { $set: { providerRequestsMade } }); return getApifyRentalInventoryPage(offset, datasetId); }, retry);
        providerRecordsReturned += page.listings.length;
        await addPage(`apify:${offset}`, page.listings.map(apifyDocument), `apify:${page.nextOffset}`);
        if (!page.hasMore) break;
        offset = page.nextOffset;
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
    } else if (!log.scanComplete && source === "rentcast") {
      const locations = rentCastLocations();
      for (let locationIndex = 0; locationIndex < locations.length; locationIndex++) {
        const entry = locations[locationIndex]!;
        if (prior && locationIndex < Number(prior.locationIndex)) continue;
        const { state, city, categories: listingTypes, maxPages } = entry;
        for (const listingType of listingTypes) {
          if (prior && locationIndex === Number(prior.locationIndex) && listingTypes.indexOf(listingType) < listingTypes.findIndex((entry) => entry === prior.listingType)) continue;
          const firstOffset = prior && locationIndex === Number(prior.locationIndex) && listingType === prior.listingType ? Number(prior.offset) + 20 : 0;
          for (let offset = firstOffset, pageNumber = Math.floor(firstOffset / 20); pageNumber < maxPages; offset += 20, pageNumber += 1) {
            const params = new URLSearchParams({ state, listingType, offset: String(offset) });
            if (city) params.set("city", city);
            const page = await withProviderRetry(async () => { await beforeRentCastRequest(); return searchRentCast(params, { inventory: true }); }, retry);
            providerRecordsReturned += page.listings.length;
            await PropertySyncLog.updateOne({ _id: log._id }, { $set: { providerRequestsMade, providerRecordsReturned, estimatedCostUsd } });
            await addPage(`rentcast:${locationIndex}:${listingType}:${offset}`, page.listings.map((item) => rentCastDocument(item, listingType as "sale" | "rental")));
            if (!page.hasMore) break;
            await new Promise((resolve) => setTimeout(resolve, 250));
          }
        }
      }
    }
    await persistProgress({ scanComplete: true });
    if (counts.recordsInserted || counts.recordsUpdated) await enqueueNewPropertyAnalyses();
    if (counts.databaseFailures) throw new Error(`${counts.databaseFailures} listing writes remain pending. Resume this run to retry them.`);
    await persistProgress({ status: "complete", finishedAt: new Date(), errorSummary: null });
    return { runId: String(log._id), source, syncType: log.syncType ?? options.syncType ?? "incremental", status: "complete", providerRequestsMade, providerRecordsReturned, estimatedCostUsd, ...counts, recordsWritten: counts.recordsInserted + counts.recordsUpdated };
  } catch (error) {
    let message = safeMongoError(error).message;
    for (const key of ["APIFY_TOKEN", "REPLIERS_API_KEY", "RENTCAST_API_KEY", "MONGODB_URI"]) {
      const secret = process.env[key];
      if (secret) message = message.split(secret).join("[redacted]");
    }
    message = message.slice(0, 3900);
    await persistProgress({ status: "failed", finishedAt: new Date(), errorSummary: message }).catch(() => {});
    throw new Error(message);
  } finally {
    await JobLease.updateOne({ _id: `property-sync-${source}`, owner }, { $set: { lockedUntil: new Date(0) }, $unset: { owner: 1 } }).catch(() => {});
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
    const permissionStatus = item.source === "repliers" ? control?.permissionStatus ?? ("permissionStatus" in item ? item.permissionStatus : undefined) : undefined;
    const permissionApproved = item.source !== "repliers" || permissionStatus === "approved";
    const configuredEnabled = control ? control.enabled : item.enabledByFlag;
    const isRentCast = item.source === "rentcast";
    return { ...item, ...(permissionStatus ? { permissionStatus } : {}), adminEnabled: configuredEnabled, paused: Boolean(control?.paused), enabled: item.credentialsConfigured && permissionApproved && configuredEnabled && !control?.paused && !isRentCast, nextScheduledSync: isRentCast ? null : "Daily (UTC schedule/24-hour interval)" };
  });
  return { total, bySource, sources, repliersLive: repliersLiveStatus(), latestRuns, potentialDuplicates, byCountry, inactive, activeRentals, activeSales, duplicateCount: duplicateCount[0]?.count ?? 0 };
}
