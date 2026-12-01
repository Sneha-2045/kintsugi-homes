import { stateNames } from "@/lib/us-states";

export const locationSlug = (value: string) =>
  value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim()
    .replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function stateSlug(code: string) {
  return locationSlug(stateNames[code.toUpperCase()] ?? code);
}

export function groupRentalLocations(listings: Array<{ city: string; state: string }>) {
  const locations = new Map<string, { city: string; state: string; stateSlug: string; citySlug: string; count: number }>();
  for (const listing of listings) {
    const city = listing.city.trim().replace(/\s+/g, " ");
    const state = listing.state.trim().toUpperCase();
    if (!city || !/^[A-Z]{2}$/.test(state)) continue;
    const citySlug = locationSlug(city);
    if (!citySlug) continue;
    const key = `${state}/${citySlug}`;
    const existing = locations.get(key);
    if (existing) existing.count += 1;
    else locations.set(key, { city, state, stateSlug: stateSlug(state), citySlug, count: 1 });
  }
  return [...locations.values()].sort((a, b) => a.state.localeCompare(b.state) || a.city.localeCompare(b.city));
}
