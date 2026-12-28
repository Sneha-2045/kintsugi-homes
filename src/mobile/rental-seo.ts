import { locationSlug, stateSlug } from "@/lib/real-estate-locations";
import { getUsStateCode } from "@/lib/us-states";
import { apifyForeclosures } from "@/data/apify-foreclosures";
import { usListings } from "@/data/us-listings";
import { tranchiProperties } from "@/data/tranchi-properties";
import { publicData } from "./public-data";
import { inventoryKind, inventoryLocation, loadInventory } from "./inventory";

type Rental = {
  id: string; title: string; address?: string | null; city?: string; state?: string;
  zipCode?: string | null; price?: number | null; bedrooms?: number | null; bathrooms?: number | null;
  propertyType?: string | null; status?: string; description?: string | null; amenities?: string[];
  images?: string[]; source?: string | null; sourceUrl?: string | null; availableDate?: string | null;
};

export async function getRentalDetailForPage({ data }: { data: { id: string } }) {
  const rental = await publicData<Rental>(`/api/rentals/${encodeURIComponent(data.id)}`);
  if (!rental) return null;
  return {
    zpid: rental.id, buildingName: rental.title, addressLine1: rental.address,
    address: rental.address, city: rental.city ?? "", state: rental.state ?? "", zipCode: rental.zipCode,
    monthlyRent: rental.price, beds: rental.bedrooms, bathrooms: rental.bathrooms,
    propertyType: rental.propertyType, statusText: rental.status, description: rental.description,
    amenities: rental.amenities ?? [], imgSrc: rental.images?.[0], availableDate: rental.availableDate,
    source: rental.source, sourceUrl: rental.sourceUrl, detailUrl: rental.sourceUrl,
  };
}

type DirectoryLocation = {
  city: string; state: string; citySlug: string; stateSlug: string;
  rentalCount: number; foreclosureCount: number; saleCount: number;
};

const fixtures = [
  ...apifyForeclosures,
  ...usListings.filter((listing) => listing.sourceUrl && (listing.isTranchi || listing.lastCheckedAt)),
  ...tranchiProperties.filter((listing) => listing.sourceDetails?.["isActive"] !== "0"),
];

function fixtureLocation(item: (typeof fixtures)[number]) {
  const city = (item.city || item.location?.split(",")[0] || "").trim();
  const state = getUsStateCode({ ...(item.state ? { state: item.state } : {}), ...(item.prefecture ? { prefecture: item.prefecture } : {}) });
  return city && state ? { city, state, citySlug: locationSlug(city), stateSlug: stateSlug(state) } : null;
}

let directoryCache: { expires: number; rows: Promise<DirectoryLocation[]> } | undefined;

async function loadDirectory(): Promise<DirectoryLocation[]> {
  const [inventory, rentalCities] = await Promise.all([
    loadInventory(), publicData<{ cities: string[] }>("/api/rentals?cities=1"),
  ]);
  const groups = new Map<string, DirectoryLocation>();
  const seen = new Set<string>();
  const add = (location: ReturnType<typeof inventoryLocation>, kind: "rent" | "foreclosure" | "sale", id: string) => {
    if (!location || seen.has(`${kind}:${id}`)) return;
    seen.add(`${kind}:${id}`);
    const key = `${location.state}/${location.citySlug}`;
    const group = groups.get(key) ?? { ...location, rentalCount: 0, foreclosureCount: 0, saleCount: 0 };
    if (kind === "rent") group.rentalCount++;
    else if (kind === "foreclosure") group.foreclosureCount++;
    else group.saleCount++;
    groups.set(key, group);
  };
  for (const property of inventory) add(inventoryLocation(property), inventoryKind(property), property.id);
  for (const property of fixtures) {
    const kind = /foreclos|auction|tax lien|reo|bank.?owned/i.test(`${property.dealCategory ?? ""} ${(property.tags ?? []).join(" ")}`) ? "foreclosure" : "sale";
    add(fixtureLocation(property), kind, property.id);
  }
  for (const label of rentalCities?.cities ?? []) {
    const split = label.split(",");
    const city = split.slice(0, -1).join(",").trim();
    const state = split.at(-1)?.trim().toUpperCase() ?? "";
    if (!city || !/^[A-Z]{2}$/.test(state)) continue;
    const citySlug = locationSlug(city);
    const key = `${state}/${citySlug}`;
    if (!groups.has(key)) groups.set(key, { city, state, citySlug, stateSlug: stateSlug(state), rentalCount: 0, foreclosureCount: 0, saleCount: 0 });
  }
  return [...groups.values()].sort((a, b) => a.state.localeCompare(b.state) || a.city.localeCompare(b.city));
}

export function getUsLocationDirectory(): Promise<DirectoryLocation[]> {
  if (directoryCache && directoryCache.expires > Date.now()) return directoryCache.rows;
  const rows = loadDirectory();
  directoryCache = { expires: Date.now() + 15 * 60_000, rows };
  void rows.catch(() => { if (directoryCache?.rows === rows) directoryCache = undefined; });
  return rows;
}

export async function getRentalLocationPage({ data }: { data: { state: string; city: string } }) {
  const match = (await getUsLocationDirectory()).find((item) => item.citySlug === data.city && item.stateSlug === data.state);
  if (!match) return null;
  const sameCity = (location: ReturnType<typeof inventoryLocation>) => location?.state === match.state && location.citySlug === match.citySlug;
  type Item = { id: string; title: string; href: string; kind: "rent" | "foreclosure" | "sale"; price?: number; image?: string; address?: string; bedrooms?: number; bathrooms?: number; source?: string };
  const items = new Map<string, Item>();
  for (const property of await loadInventory()) {
    if (!sameCity(inventoryLocation(property))) continue;
    const kind = inventoryKind(property);
    if (kind === "rent") continue;
    items.set(`${kind}:${property.id}`, {
      id: property.id, title: property.title, href: `/property/${encodeURIComponent(property.id)}`, kind,
      ...(property.price != null ? { price: property.price } : {}),
      ...(property.images?.[0] ? { image: property.images[0] } : {}),
      ...(property.address ? { address: property.address } : {}),
      ...(property.bedrooms != null ? { bedrooms: property.bedrooms } : {}),
      ...(property.bathrooms != null ? { bathrooms: property.bathrooms } : {}),
      ...(property.source ? { source: property.source } : {}),
    });
  }
  for (const property of fixtures) {
    if (!sameCity(fixtureLocation(property))) continue;
    const kind = /foreclos|auction|tax lien|reo|bank.?owned/i.test(`${property.dealCategory ?? ""} ${(property.tags ?? []).join(" ")}`) ? "foreclosure" : "sale";
    const key = `${kind}:${property.id}`;
    if (!items.has(key)) items.set(key, {
      id: property.id, title: property.title, href: `/property/${encodeURIComponent(property.id)}`, kind,
      ...(property.priceUsd > 0 ? { price: property.priceUsd } : {}),
      ...(property.images[0] ? { image: property.images[0] } : {}),
      ...(property.address ? { address: property.address } : {}),
      ...(property.bedrooms != null ? { bedrooms: property.bedrooms } : {}),
      ...(property.bathrooms != null ? { bathrooms: property.bathrooms } : {}),
    });
  }
  type RentalRow = { zpid: string; buildingName?: string; address?: string; monthlyRent?: number; imgSrc?: string; beds?: number; bathrooms?: number; source?: string };
  let offset = 0;
  for (;;) {
    const query = new URLSearchParams({ city: match.city, state: match.state, offset: String(offset) });
    const page: { listings: RentalRow[]; hasMore: boolean } | null = await publicData(`/api/rentals?${query}`);
    if (!page) throw new Error("Rental inventory is unavailable.");
    for (const r of page.listings) items.set(`rent:${r.zpid}`, {
      id: r.zpid, title: r.buildingName || r.address || "Rental home", href: `/rentals/${encodeURIComponent(r.zpid)}`,
      kind: "rent", ...(r.monthlyRent != null ? { price: r.monthlyRent } : {}),
      ...(r.imgSrc ? { image: r.imgSrc } : {}), ...(r.address ? { address: r.address } : {}),
      ...(r.beds != null ? { bedrooms: r.beds } : {}), ...(r.bathrooms != null ? { bathrooms: r.bathrooms } : {}),
      ...(r.source ? { source: r.source } : {}),
    });
    if (!page.hasMore) break;
    if (!page.listings.length || offset >= 50_000) throw new Error("Rental pagination stopped.");
    offset += page.listings.length;
  }
  return { location: match, items: [...items.values()] };
}
