import { createServerFn } from "@tanstack/react-start";
import { getApifyRentalInventory } from "@/lib/apify-rentals.server";
import { groupRentalLocations } from "@/lib/real-estate-locations";

function median(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b);
  if (!sorted.length) return null;
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;
}

export const getRentalMarketReport = createServerFn({ method: "GET" }).handler(async () => {
  const listings = await getApifyRentalInventory().catch(() => null);
  if (!listings) return null;
  const locations = groupRentalLocations(listings);
  const inventoryByLocation = new Map<string, typeof listings>();
  for (const listing of listings) {
    const key = `${listing.state.toUpperCase()}/${listing.city.trim().toLowerCase()}`;
    const group = inventoryByLocation.get(key) ?? [];
    group.push(listing);
    inventoryByLocation.set(key, group);
  }
  const markets = locations.map((location) => {
    const local = inventoryByLocation.get(`${location.state}/${location.city.toLowerCase()}`) ?? [];
    const rents = local.map((listing) => listing.monthlyRent ?? listing.minRent ?? listing.price).filter((value): value is number => typeof value === "number" && Number.isFinite(value) && value > 0);
    return { ...location, listingCount: local.length, medianRent: median(rents), rentSampleSize: rents.length };
  }).sort((a, b) => b.listingCount - a.listingCount || a.city.localeCompare(b.city));
  const nationalRents = listings.map((listing) => listing.monthlyRent ?? listing.minRent ?? listing.price).filter((value): value is number => typeof value === "number" && Number.isFinite(value) && value > 0);
  return {
    generatedAt: new Date().toISOString(),
    listingCount: listings.length,
    cityCount: locations.length,
    nationalMedian: median(nationalRents),
    rentSampleSize: nationalRents.length,
    markets: markets.slice(0, 60),
  };
});
