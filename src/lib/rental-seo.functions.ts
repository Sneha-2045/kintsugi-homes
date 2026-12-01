import { createServerFn } from "@tanstack/react-start";
import { getApifyRentalById, getApifyRentalCities, getApifyRentals } from "@/lib/apify-rentals.server";
import { groupRentalLocations } from "@/lib/real-estate-locations";

export const getRentalLocationPage = createServerFn({ method: "GET" })
  .validator((data: { state: string; city: string }) => data)
  .handler(async ({ data }) => {
    const cityLabels = await getApifyRentalCities().catch(() => []);
    const locations = groupRentalLocations(cityLabels.map((label) => {
      const [city, state] = label.split(",").map((part) => part.trim());
      return { city: city ?? "", state: state ?? "" };
    }));
    const location = locations.find((item) => item.stateSlug === data.state && item.citySlug === data.city);
    if (!location) return null;
    const rentals = [];
    try {
      for (let offset = 0; offset < 50_000; offset += 20) {
        const page = await getApifyRentals(offset, { city: location.city, state: location.state });
        rentals.push(...page.listings);
        if (!page.hasMore) break;
      }
    } catch { return null; }
    return { location, rentals };
  });

export const getRentalDetailForPage = createServerFn({ method: "GET" })
  .validator((data: { id: string }) => {
    if (!/^[A-Za-z0-9_-]{1,100}$/.test(data.id)) throw new Error("Invalid rental ID.");
    return data;
  })
  .handler(async ({ data }) => getApifyRentalById(data.id).catch(() => null));
