import { createServerFn } from "@tanstack/react-start";
import { getApifyRentalById, getApifyRentalCities, getApifyRentalInventory, type ApifyRentalListing } from "@/lib/apify-rentals.server";
import { locationSlug, stateSlug } from "@/lib/real-estate-locations";
import { getUsStateCode } from "@/lib/us-states";
import { apifyForeclosures } from "@/data/apify-foreclosures";
import { usListings } from "@/data/us-listings";
import { tranchiProperties } from "@/data/tranchi-properties";
import { connectMongo } from "@/server/mongo";
import { PropertyModel } from "@/server/models";

type ListingKind = "rent" | "foreclosure" | "sale";
type StaticUsListing = (typeof apifyForeclosures)[number];
type DirectoryItem = { city: string; state: string; stateSlug: string; citySlug: string; rentalCount: number; foreclosureCount: number; saleCount: number };
type LocationItem = { id: string; title: string; href: string; kind: ListingKind; price?: number; image?: string; address?: string; bedrooms?: number; bathrooms?: number; source?: string };

const staticListings: StaticUsListing[] = [
  ...apifyForeclosures,
  ...usListings.filter((listing) => listing.sourceUrl && (listing.isTranchi || listing.lastCheckedAt)),
  ...tranchiProperties.filter((listing) => listing.sourceDetails?.["isActive"] !== "0"),
];

function locationKey(city: string, state: string) {
  return `${state}/${locationSlug(city)}`;
}

async function loadLocationDirectory(): Promise<DirectoryItem[]> {
  const groups = new Map<string, { city: string; state: string; rent: Set<string>; foreclosure: Set<string>; sale: Set<string> }>();
  const add = (raw: { city?: string; location?: string; amenity?: string; state?: string; prefecture?: string; id?: string; sourcePropertyId?: string; sourceListingId?: string; listingType?: string; foreclosureStatus?: string; dealCategory?: string; tags?: string[] }, kind?: ListingKind) => {
    const city = (raw.city || raw.location?.split(",")[0] || raw.amenity?.split(",")[0] || "").trim().replace(/\s+/g, " ");
    const state = getUsStateCode({ ...(raw.state ? { state: raw.state } : {}), ...(raw.prefecture ? { prefecture: raw.prefecture } : {}) });
    if (!city || !state) return;
    const key = locationKey(city, state);
    const group = groups.get(key) ?? { city, state, rent: new Set<string>(), foreclosure: new Set<string>(), sale: new Set<string>() };
    const listingId = raw.sourceListingId || raw.sourcePropertyId || raw.id || `${key}:${group.rent.size + group.foreclosure.size + group.sale.size}`;
    const resolvedKind = kind ?? (raw.listingType === "rent" ? "rent" : /foreclos|auction|tax lien|reo|bank.?owned/i.test(`${raw.foreclosureStatus ?? ""} ${raw.dealCategory ?? ""} ${(raw.tags ?? []).join(" ")}`) ? "foreclosure" : "sale");
    group[resolvedKind].add(listingId);
    groups.set(key, group);
  };

  const rentalLabels = await getApifyRentalCities().catch(() => []);
  for (const label of rentalLabels) {
    const [city, state] = label.split(",").map((part) => part.trim());
    if (city && state) add({ city, state }, "rent");
  }
  for (const listing of staticListings) add(listing);
  try {
    await connectMongo();
    const records = await PropertyModel.find({ country: "United States", status: { $in: ["published", "active"] }, city: { $type: "string", $ne: "" } })
      .select("city state prefecture sourceListingId listingType foreclosureStatus")
      .limit(50_000).lean();
    for (const record of records) add(record);
  } catch { /* Static and Apify-backed locations remain available if MongoDB is offline. */ }

  return [...groups.values()].map((group) => ({
    city: group.city, state: group.state, stateSlug: stateSlug(group.state), citySlug: locationSlug(group.city),
    rentalCount: group.rent.size, foreclosureCount: group.foreclosure.size, saleCount: group.sale.size,
  })).filter((location) => location.citySlug).sort((a, b) => a.state.localeCompare(b.state) || a.city.localeCompare(b.city));
}

const LOCATION_DIRECTORY_CACHE_MS = 15 * 60 * 1000;
let locationDirectoryCache: { expiresAt: number; items: DirectoryItem[] } | undefined;
let locationDirectoryPending: Promise<DirectoryItem[]> | undefined;

async function buildLocationDirectory() {
  if (locationDirectoryCache && locationDirectoryCache.expiresAt > Date.now()) return locationDirectoryCache.items;
  if (!locationDirectoryPending) {
    locationDirectoryPending = loadLocationDirectory().then((items) => {
      locationDirectoryCache = { items, expiresAt: Date.now() + LOCATION_DIRECTORY_CACHE_MS };
      return items;
    }).finally(() => { locationDirectoryPending = undefined; });
  }
  return locationDirectoryPending;
}

export const getUsLocationDirectory = createServerFn({ method: "GET" }).handler(buildLocationDirectory);

export const getRentalLocationPage = createServerFn({ method: "GET" })
  .validator((data: { state: string; city: string }) => data)
  .handler(async ({ data }) => {
    const locations = await buildLocationDirectory();
    const location = locations.find((item) => item.stateSlug === data.state && item.citySlug === data.city);
    if (!location) return null;
    const rentals = await getApifyRentalInventory({ city: location.city, state: location.state }).catch(() => []);
    const matches = (record: { city?: string; location?: string; amenity?: string; state?: string; prefecture?: string }) =>
      locationSlug(record.city || record.location?.split(",")[0] || record.amenity?.split(",")[0] || "") === location.citySlug && getUsStateCode({ ...(record.state ? { state: record.state } : {}), ...(record.prefecture ? { prefecture: record.prefecture } : {}) }) === location.state;
    const fixtures = staticListings.filter(matches).map((listing) => {
      const kind: ListingKind = /foreclos|auction|tax lien|reo|bank.?owned/i.test(`${listing.dealCategory ?? ""} ${(listing.tags ?? []).join(" ")}`) ? "foreclosure" : "sale";
      return {
        id: listing.id, title: listing.title, href: `/property/${encodeURIComponent(listing.id)}`, kind,
        ...(listing.priceUsd > 0 ? { price: listing.priceUsd } : {}),
        ...(listing.images[0] ? { image: listing.images[0] } : {}), ...(listing.address ? { address: listing.address } : {}),
        ...(listing.bedrooms != null ? { bedrooms: listing.bedrooms } : {}), ...(listing.bathrooms != null ? { bathrooms: listing.bathrooms } : {}),
        source: listing.isTranchi ? "Tranchi" : "US property feed",
      } satisfies LocationItem;
    });
    let databaseItems: LocationItem[] = [];
    try {
      await connectMongo();
      const cityRegex = new RegExp(`^${location.city.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
      const records = await PropertyModel.find({ country: "United States", status: { $in: ["published", "active"] }, city: cityRegex })
        .select("_id sourceListingId title address city state price bedrooms bathrooms propertyType listingType foreclosureStatus source images")
        .sort({ updatedAt: -1 }).limit(200).lean();
      databaseItems = records.filter(matches).map((record) => {
        const kind: ListingKind = record.listingType === "rent" ? "rent" : /foreclos|auction|tax.?lien|reo|bank.?owned/i.test(`${record.foreclosureStatus ?? ""} ${record.propertyType ?? ""}`) ? "foreclosure" : "sale";
        const firstImage = Array.isArray(record.images) ? record.images[0] : undefined;
        const image = typeof firstImage === "string" ? firstImage : firstImage && typeof firstImage === "object" && "url" in firstImage ? firstImage.url : undefined;
        return { id: String(record._id), title: record.title, href: `/property/${encodeURIComponent(String(record._id))}`, kind, ...(record.price != null && record.price > 0 ? { price: record.price } : {}), ...(typeof image === "string" ? { image } : {}), ...(record.address ? { address: record.address } : {}), ...(record.bedrooms != null ? { bedrooms: record.bedrooms } : {}), ...(record.bathrooms != null ? { bathrooms: record.bathrooms } : {}), ...(record.source ? { source: record.source } : {}) };
      });
    } catch { /* Keep source-feed listings visible when MongoDB is unavailable. */ }
    const rentalItems: LocationItem[] = rentals.map((listing: ApifyRentalListing) => ({
      id: listing.zpid, title: listing.buildingName || listing.addressLine1 || listing.address || `${location.city} rental home`,
      href: `/rentals/${encodeURIComponent(listing.zpid)}`, kind: "rent",
      ...((listing.monthlyRent ?? listing.minRent ?? listing.price) != null ? { price: listing.monthlyRent ?? listing.minRent ?? listing.price } : {}),
      ...(listing.imgSrc ? { image: listing.imgSrc } : {}), ...(listing.address ? { address: listing.address } : {}),
      ...(listing.beds != null ? { bedrooms: listing.beds } : {}), ...(listing.bathrooms != null ? { bathrooms: listing.bathrooms } : {}), source: listing.source ?? "Rental feed",
    }));
    const unique = new Map<string, LocationItem>();
    for (const item of [...fixtures, ...databaseItems, ...rentalItems]) unique.set(`${item.kind}:${item.id}`, item);
    return { location, items: [...unique.values()] };
  });

export const getRentalDetailForPage = createServerFn({ method: "GET" })
  .validator((data: { id: string }) => {
    if (!/^[A-Za-z0-9_-]{1,100}$/.test(data.id)) throw new Error("Invalid rental ID.");
    return data;
  })
  .handler(async ({ data }) => getApifyRentalById(data.id).catch(() => null));
