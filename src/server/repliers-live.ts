import { getListing, searchListings, RepliersError, type RepliersListing } from "../lib/repliers.server.ts";

type LiveStatus = {
  lastCheckedAt?: string;
  lastSuccessAt?: string;
  listingsReturned?: number;
  failedRequests: number;
  lastError?: string;
};
// Shared within this process. A restart clears live request diagnostics.
const state = globalThis as typeof globalThis & { __repliersLiveStatus?: LiveStatus };
const status = () => state.__repliersLiveStatus ??= { failedRequests: 0 };
export const repliersLiveStatus = () => ({ ...status() });

async function observe<T>(request: () => Promise<T>, count: (result: T) => number) {
  const stats = status();
  stats.lastCheckedAt = new Date().toISOString();
  try {
    const result = await request();
    stats.lastSuccessAt = stats.lastCheckedAt;
    stats.listingsReturned = count(result);
    delete stats.lastError;
    return result;
  } catch (error) {
    stats.failedRequests++;
    stats.lastError = error instanceof RepliersError ? error.code : "REQUEST_FAILED";
    throw error;
  }
}

export async function testRepliersLive() {
  const results = [];
  for (const type of ["sale", "lease"]) {
    const result = await searchLiveRepliers(new URLSearchParams({ type, resultsPerPage: "1" }));
    results.push({ type, returned: result.listings.length });
  }
  return results;
}

function publicRow(item: RepliersListing) {
  const address = item.address ?? {};
  const details = item.details ?? {};
  const hidden = item.permissions?.displayAddressOnInternet === "N";
  const board = item.boardId != null && /^\d+$/.test(String(item.boardId)) ? `${item.boardId}~` : "";
  const id = `repliers~${board}${item.mlsNumber}`;
  const pick = (record: Record<string, unknown>, keys: string[]) =>
    Object.fromEntries(keys.filter((key) => ["string", "number"].includes(typeof record[key])).map((key) => [key, record[key]]));
  const office = item["office"];
  return {
    id, mlsNumber: id, source: "repliers",
    latitude: hidden ? undefined : (item["map"] as Record<string, unknown> | undefined)?.["latitude"],
    longitude: hidden ? undefined : (item["map"] as Record<string, unknown> | undefined)?.["longitude"],
    address: pick(address, hidden ? ["city", "state"] : ["streetNumber", "streetName", "streetSuffix", "city", "state", "zip", "display"]),
    details: pick(details, ["propertyType", "numBedrooms", "numBathrooms", "sqft"]),
    permissions: { displayAddressOnInternet: hidden ? "N" : item.permissions?.displayAddressOnInternet },
    images: (item.images ?? []).flatMap((image) => {
      const path = typeof image === "string" ? image : image?.url ?? image?.path;
      return typeof path === "string" ? [path] : [];
    }),
    listPrice: item["listPrice"], price: item["price"], currency: "USD",
    status: item["status"], publicRemarks: item["publicRemarks"],
    office: office && typeof office === "object" ? pick(office as Record<string, unknown>, ["brokerageName"]) : undefined,
    listOfficeName: item["listOfficeName"],
  };
}

export async function searchLiveRepliers(params: URLSearchParams) {
  const query = new URLSearchParams(params);
  query.delete("source");
  const type = query.get("type");
  if (type === "rent") query.set("type", "lease");
  if (!type || type === "all") query.set("type", "sale");
  const result = await observe(() => searchListings(query), (response) => response.listings.length);
  const page = Number(query.get("pageNum") ?? 1);
  const size = Number(query.get("resultsPerPage") ?? 24);
  const count = typeof result.count === "number" ? result.count : undefined;
  return {
    listings: result.listings.filter((item) => typeof item.mlsNumber === "string" && /^[A-Za-z0-9_-]{1,80}$/.test(item.mlsNumber)).map(publicRow),
    count, numPages: result.numPages ?? (count != null ? Math.max(1, Math.ceil(count / size)) : undefined),
    page, pageSize: size, source: "repliers-live",
  };
}

export async function getLiveRepliersDetail(id: string) {
  return publicRow(await observe(() => getListing(id), () => 1));
}
