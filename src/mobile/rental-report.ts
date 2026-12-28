import { groupRentalLocations } from "@/lib/real-estate-locations";
import { inventoryKind, inventoryLocation, loadInventory } from "./inventory";

function median(values: number[]) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle]! : (sorted[middle - 1]! + sorted[middle]!) / 2;
}

export async function getRentalMarketReport() {
  try {
    const rentals = (await loadInventory()).flatMap((property) => {
      const location = inventoryLocation(property);
      return inventoryKind(property) === "rent" && location ? [{ ...location, price: property.price }] : [];
    });
    const locations = groupRentalLocations(rentals);
    const prices = (rows: typeof rentals) => rows.map((row) => row.price)
      .filter((price): price is number => typeof price === "number" && Number.isFinite(price) && price > 0);
    const byLocation = new Map<string, typeof rentals>();
    for (const rental of rentals) {
      const key = `${rental.state}/${rental.citySlug}`;
      const group = byLocation.get(key) ?? [];
      group.push(rental);
      byLocation.set(key, group);
    }
    const markets = locations.map((location) => {
      const local = byLocation.get(`${location.state}/${location.citySlug}`) ?? [];
      const sample = prices(local);
      return { ...location, listingCount: local.length, medianRent: median(sample), rentSampleSize: sample.length };
    }).sort((a, b) => b.listingCount - a.listingCount || a.city.localeCompare(b.city));
    const sample = prices(rentals);
    return {
      generatedAt: new Date().toISOString(), listingCount: rentals.length, cityCount: locations.length,
      nationalMedian: median(sample), rentSampleSize: sample.length, markets: markets.slice(0, 60),
      sourceNote: "This mobile snapshot uses the public Rylestate property inventory. Coverage can differ from the website's rental feed.",
    };
  } catch { return null; }
}
