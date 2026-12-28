import { publicData } from "./public-data";
import { locationSlug, stateSlug } from "@/lib/real-estate-locations";
import { getUsStateCode } from "@/lib/us-states";

export type InventoryProperty = {
  id: string; title: string; country?: string | null; city?: string | null; state?: string | null;
  address?: string | null; location?: string | null; price?: number | null; listingType?: string | null;
  foreclosureStatus?: string | null; dealCategory?: string | null; propertyType?: string | null;
  status?: string | null; images?: string[]; bedrooms?: number | null; bathrooms?: number | null; source?: string | null;
};

let inventory: { expires: number; rows: Promise<InventoryProperty[]> } | undefined;

/** Read the same paginated public inventory used by the property map. */
export function loadInventory() {
  if (inventory && inventory.expires > Date.now()) return inventory.rows;
  const rows = (async () => {
    const all = new Map<string, InventoryProperty>();
    const cursors = new Set<string>();
    let cursor: string | null = null;
    do {
      const query = new URLSearchParams({ pageSize: "1000" });
      if (cursor) query.set("cursor", cursor);
      const page: { properties: InventoryProperty[]; nextCursor: string | null } | null =
        await publicData(`/api/live-intelligence?${query}`);
      if (!page) throw new Error("Property inventory is unavailable.");
      for (const property of page.properties) all.set(property.id, property);
      cursor = page.nextCursor;
      if (cursor && cursors.has(cursor)) throw new Error("Property inventory pagination stopped.");
      if (cursor) cursors.add(cursor);
    } while (cursor);
    return [...all.values()];
  })();
  inventory = { expires: Date.now() + 15 * 60_000, rows };
  void rows.catch(() => { if (inventory?.rows === rows) inventory = undefined; });
  return rows;
}

export function inventoryLocation(property: InventoryProperty) {
  if (property.country && !/^(?:united states(?: of america)?|usa|us)$/i.test(property.country.trim())) return null;
  const city = (property.city || property.location?.split(",")[0] || "").trim();
  const state = getUsStateCode({ ...(property.state ? { state: property.state } : {}) });
  if (!city || !state) return null;
  return { city, state, citySlug: locationSlug(city), stateSlug: stateSlug(state) };
}

export function inventoryKind(property: InventoryProperty): "rent" | "foreclosure" | "sale" {
  if (property.listingType === "rent") return "rent";
  return /foreclos|auction|tax.?lien|reo|bank.?owned/i.test(
    `${property.foreclosureStatus ?? ""} ${property.dealCategory ?? ""} ${property.propertyType ?? ""}`,
  ) ? "foreclosure" : "sale";
}
