import { createHash } from "node:crypto";
import { PropertyModel, PropertySyncFailure } from "./models.ts";
import { safeMongoError } from "./mongo-connection.ts";
import type { RepliersListing } from "../lib/repliers.server.ts";
import type { RentCastListing } from "../lib/rentcast.server.ts";

export type InventorySource = "repliers" | "apify" | "rentcast";
export const record = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
const identifier = (value: unknown) =>
  typeof value === "number" && Number.isSafeInteger(value) ? String(value) : text(value);
const numeric = (value: unknown) => {
  if (typeof value !== "number" && typeof value !== "string") return undefined;
  const clean =
    typeof value === "string" ? value.trim().replace(/^\$/, "").replace(/,/g, "") : value;
  if (clean === "") return undefined;
  const n = Number(clean);
  return Number.isFinite(n) ? n : undefined;
};
const positive = (value: unknown) => {
  const n = numeric(value);
  return n !== undefined && n >= 0 ? n : undefined;
};
const date = (value: unknown) => {
  const d = text(value);
  return d && !Number.isNaN(Date.parse(d)) ? new Date(d) : undefined;
};
const https = (value: unknown) => {
  try {
    const u = new URL(text(value));
    return u.protocol === "https:" && !u.username && !u.password ? u.href : undefined;
  } catch {
    return undefined;
  }
};
const hash = (value: string) => createHash("sha256").update(value).digest("hex");

/** Address fallback requires a street and locality. Never merge by title or price. */
export function listingIdentity(
  external: unknown,
  street: string,
  city: string,
  state: string,
  type: string,
) {
  const id = identifier(external);
  if (id) return id;
  if (!/\d/.test(street) || !city || !state) return undefined;
  const normalize = (s: string) => s.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
  return "address:" + hash([street, city, state, type].map(normalize).join("|"));
}
function coordinates(latValue: unknown, lonValue: unknown) {
  const lat = numeric(latValue),
    lon = numeric(lonValue);
  return lat !== undefined && lon !== undefined && Math.abs(lat) <= 90 && Math.abs(lon) <= 180
    ? { latitude: lat, longitude: lon, geoPoint: { type: "Point", coordinates: [lon, lat] } }
    : {};
}
function common(source: InventorySource, id: string, title: string) {
  return {
    source,
    sourceListingId: id,
    title: title.slice(0, 500),
    currency: "USD",
    country: "United States",
    syncedAt: new Date(),
  };
}
export function apifyDocument(value: unknown) {
  const item = record(value);
  const statusType = text(item["statusType"]).toUpperCase();
  if (statusType && !["FOR_RENT", "RENTAL", "OFF_MARKET", "OTHER"].includes(statusType))
    return null;
  const street = text(item["addressLine1"] ?? item["address"]);
  const city = text(item["city"]),
    state = text(item["state"]).toUpperCase();
  const id = listingIdentity(
    identifier(item["zpid"]) || identifier(item["sourceId"]) || identifier(item["id"]),
    street,
    city,
    state,
    "rent",
  );
  if (!id) return null;
  const image = https(item["imgSrc"]);
  const statusText = [statusType, text(item["statusText"])].join(" ");
  const status = /off.?market|sold|rented|inactive/i.test(statusText)
    ? "inactive"
    : statusType === "FOR_RENT"
      ? "active"
      : undefined;
  const features = Array.isArray(item["amenities"])
    ? item["amenities"].map(text).filter(Boolean).slice(0, 50)
    : [];
  return {
    ...common("apify", id, text(item["buildingName"]) || street || `Rental listing ${id}`),
    sourceUrl: https(item["detailUrl"] ?? item["sourceUrl"]),
    price: positive(item["monthlyRent"] ?? item["minRent"] ?? item["price"]),
    state: state || undefined,
    city: city || undefined,
    address: street || undefined,
    postalCode: text(item["zipCode"]) || undefined,
    ...coordinates(item["latitude"], item["longitude"]),
    propertyType: text(item["propertyType"]) || undefined,
    listingType: "rent",
    bedrooms: positive(item["beds"]),
    bathrooms: positive(item["bathrooms"] ?? item["baths"]),
    description: text(item["description"]).slice(0, 30000) || undefined,
    ...(features.length ? { features } : {}),
    ...(image ? { images: [{ url: image, sortOrder: 0 }] } : {}),
    ...(status ? { status } : {}),
    sourceUpdatedAt: date(item["updatedAt"]),
    metadata: { provider: "Apify" },
  };
}
export function repliersDocument(item: RepliersListing, requestedType: "sale" | "lease") {
  const address = record(item.address),
    details = record(item.details);
  const city = text(address["city"]),
    state = text(address["state"]);
  const street = [
    address["streetNumber"],
    address["streetName"],
    address["streetSuffix"],
    address["unitNumber"],
  ]
    .map(identifier)
    .filter(Boolean)
    .join(" ");
  const type = requestedType === "lease" ? "rent" : "sale";
  const id =
    identifier(item.mlsNumber) ||
    identifier(item["id"]) ||
    listingIdentity(undefined, street, city, state, type);
  if (!id) return null;
  const images = (Array.isArray(item.images) ? item.images : [])
    .map((image) => https(typeof image === "string" ? image : (image.url ?? image.path)))
    .filter((url): url is string => Boolean(url))
    .map((url, sortOrder) => ({ url, sortOrder }));
  const status = text(item["status"]).toLowerCase();
  const statuses: Record<string, string> = {
    a: "active",
    active: "active",
    p: "pending",
    pending: "pending",
    s: "sold",
    sold: "sold",
    u: "inactive",
    inactive: "inactive",
  };
  return {
    ...common(
      "repliers",
      id,
      street || [city, state].filter(Boolean).join(", ") || `MLS listing ${id}`,
    ),
    sourceUrl: https(item["url"]),
    price: positive(item["listPrice"] ?? item["price"]),
    state: state || undefined,
    city: city || undefined,
    address: street || undefined,
    postalCode: text(address["zip"]) || undefined,
    ...coordinates(
      address["latitude"] ?? item["latitude"],
      address["longitude"] ?? item["longitude"],
    ),
    propertyType: text(details["propertyType"]) || undefined,
    listingType: type,
    bedrooms: positive(details["numBedrooms"]),
    bathrooms: positive(details["numBathrooms"]),
    buildingArea: positive(details["sqft"]),
    description: text(item["remarks"] ?? item["description"]).slice(0, 30000) || undefined,
    ...(images.length ? { images } : {}),
    ...(statuses[status] ? { status: statuses[status] } : {}),
    sourceUpdatedAt: date(item["updatedOn"] ?? item["updatedAt"]),
    metadata: { provider: "Repliers" },
  };
}
export function rentCastDocument(value: unknown, type: "sale" | "rental") {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const item = value as RentCastListing;
  const street = text(item.addressLine1),
    city = text(item.city),
    state = text(item.state);
  const id = identifier(item.id) || listingIdentity(undefined, street, city, state, type);
  if (!id) return null;
  const image = https(item["imageUrl"]);
  const status = text(item.status).toLowerCase();
  return {
    ...common("rentcast", id, text(item.formattedAddress) || street || `Property listing ${id}`),
    sourceUrl: https(item.url),
    price: positive(item.price),
    state: state || undefined,
    city: city || undefined,
    address: street || undefined,
    postalCode: text(item.zipCode) || undefined,
    ...coordinates(item.latitude, item.longitude),
    propertyType: text(item.propertyType) || undefined,
    listingType: type === "rental" ? "rent" : "sale",
    bedrooms: positive(item.bedrooms),
    bathrooms: positive(item.bathrooms),
    buildingArea: positive(item.squareFootage),
    landArea: positive(item.lotSize),
    yearBuilt: positive(item.yearBuilt),
    ...(image ? { images: [{ url: image, sortOrder: 0 }] } : {}),
    ...(["active", "current", "for sale", "for rent"].includes(status)
      ? { status: "active" }
      : ["inactive", "removed", "sold", "rented"].includes(status)
        ? { status: "inactive" }
        : {}),
    sourceUpdatedAt: date(item.lastSeenDate),
    metadata: { provider: "RentCast" },
  };
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
function transient(error: unknown) {
  const e = error as { name?: string; code?: number; hasErrorLabel?: (label: string) => boolean };
  return (
    /Mongo(Network|ServerSelection|WaitQueueTimeout|PoolCleared|TopologyClosed)/.test(
      e?.name ?? "",
    ) ||
    [6, 7, 89, 91, 112, 189, 262, 9001, 10107, 11600, 11602, 13435].includes(e?.code ?? 0) ||
    Boolean(e?.hasErrorLabel?.("RetryableWriteError"))
  );
}
export async function retryDatabase<T>(
  operation: () => Promise<T>,
  onRetry: () => void = () => {},
) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await operation();
    } catch (error) {
      if (!transient(error) || attempt >= 2) throw error;
      onRetry();
      await pause(500 * 2 ** attempt);
    }
  }
}
type Row = Record<string, unknown> | null;
type Counts = {
  inserted: number;
  updated: number;
  skipped: number;
  rejected: number;
  valid: number;
  databaseFailures: number;
  retries: number;
};
function updateFor(row: Record<string, unknown>) {
  const set: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(row)) {
    if (value === undefined) continue;
    if (key === "metadata") {
      for (const [name, entry] of Object.entries(record(value)))
        if (entry !== undefined) set[`metadata.${name}`] = entry;
    } else set[key] = value;
  }
  return {
    $set: set,
    ...(row["status"] === undefined ? { $setOnInsert: { status: "draft" } } : {}),
  };
}
async function failure(
  runId: string,
  source: InventorySource,
  page: string,
  index: number,
  kind: "invalid" | "database",
  reason: string,
  row?: Record<string, unknown>,
) {
  const id = hash(`${runId}|${page}|${index}`);
  await retryDatabase(() =>
    PropertySyncFailure.updateOne(
      { _id: id },
      {
        $set: {
          runId,
          source,
          page,
          kind,
          reason: reason.slice(0, 500),
          recordIndex: index,
          ...(row ? { document: row, sourceListingId: row["sourceListingId"] } : {}),
          resolvedAt: null,
        },
      },
      { upsert: true },
    ),
  );
}
const safeReason = (error: unknown) => safeMongoError(error).message.slice(0, 500);

/** Imports require the existing unique identity index to prevent concurrent duplicates. */
export async function assertListingIdentityIndex() {
  const indexes = await PropertyModel.collection.indexes();
  if (
    !indexes.some(
      (index) =>
        index.unique &&
        index.key["source"] === 1 &&
        index.key["sourceListingId"] === 1 &&
        Object.keys(index.key).length === 2,
    )
  ) {
    throw new Error(
      "The unique source/sourceListingId index is missing. Check for conflicts before creating it.",
    );
  }
}

/** Validate each row, then write bounded unordered batches. A failed batch is replayed
 * idempotently so individual failures can be recorded before advancing the cursor. */
export async function persistListingPage(
  source: InventorySource,
  runId: string,
  page: string,
  rows: Row[],
): Promise<Counts> {
  const counts: Counts = {
    inserted: 0,
    updated: 0,
    skipped: 0,
    rejected: 0,
    valid: 0,
    databaseFailures: 0,
    retries: 0,
  };
  const seen = new Set<string>();
  const valid: Array<{ row: Record<string, unknown>; index: number }> = [];
  for (const [index, row] of rows.entries()) {
    if (!row || typeof row["sourceListingId"] !== "string" || !row["sourceListingId"]) {
      counts.rejected++;
      await failure(
        runId,
        source,
        page,
        index,
        "invalid",
        "Missing stable listing identity or incompatible listing type.",
      );
      continue;
    }
    let validation: unknown;
    try {
      await new PropertyModel(row).validate();
    } catch (error) {
      validation = error;
    }
    if (validation) {
      counts.rejected++;
      await failure(runId, source, page, index, "invalid", safeReason(validation));
      continue;
    }
    counts.valid++;
    const id = String(row["sourceListingId"]);
    if (seen.has(id)) {
      counts.skipped++;
      continue;
    }
    seen.add(id);
    valid.push({ row, index });
  }
  const retry = () => {
    counts.retries++;
  };
  for (let start = 0; start < valid.length; start += 100) {
    const batch = valid.slice(start, start + 100);
    const operations = batch.map(({ row }) => ({
      updateOne: {
        filter: { source, sourceListingId: row["sourceListingId"] },
        update: updateFor(row),
        upsert: true,
      },
    }));
    try {
      const result = await retryDatabase(
        () =>
          PropertyModel.bulkWrite(operations, {
            ordered: false,
            ...{ setDefaultsOnInsert: false },
          }),
        retry,
      );
      counts.inserted += result.upsertedCount;
      counts.updated += result.matchedCount;
    } catch {
      // Unknown partial results are replayed with the same unique key. The counts
      // reflect the replay results; an earlier partial insert can count as an update.
      for (const { row, index } of batch) {
        try {
          const result = await retryDatabase(
            () =>
              PropertyModel.updateOne(
                { source, sourceListingId: row["sourceListingId"] },
                updateFor(row),
                { upsert: true, runValidators: true, setDefaultsOnInsert: false },
              ),
            retry,
          );
          counts.inserted += result.upsertedCount;
          counts.updated += result.matchedCount;
        } catch (error) {
          await failure(runId, source, page, index, "database", safeReason(error), row);
          counts.databaseFailures++;
        }
      }
    }
  }
  return counts;
}

export async function retryListingFailures(runId: string, source: InventorySource) {
  let resolved = 0,
    retries = 0,
    inserted = 0,
    updated = 0;
  const cursor = PropertySyncFailure.find({ runId, source, kind: "database", resolvedAt: null })
    .lean()
    .cursor();
  for await (const entry of cursor) {
    const row = record(entry.document);
    try {
      const result = await retryDatabase(
        () =>
          PropertyModel.updateOne(
            { source, sourceListingId: row["sourceListingId"] },
            updateFor(row),
            { upsert: true, runValidators: true, setDefaultsOnInsert: false },
          ),
        () => {
          retries++;
        },
      );
      inserted += result.upsertedCount;
      updated += result.matchedCount;
      await PropertySyncFailure.updateOne({ _id: entry._id }, { $set: { resolvedAt: new Date() } });
      resolved++;
    } catch (error) {
      await PropertySyncFailure.updateOne(
        { _id: entry._id },
        { $set: { reason: safeReason(error) } },
      );
    }
  }
  return {
    resolved,
    retries,
    inserted,
    updated,
    remaining: await PropertySyncFailure.countDocuments({
      runId,
      kind: "database",
      resolvedAt: null,
    }),
  };
}
