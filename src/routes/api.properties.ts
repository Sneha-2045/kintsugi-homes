import { createFileRoute } from "@tanstack/react-router";
import { searchProperties } from "@/server/property-service";

export const Route = createFileRoute("/api/properties")({
  server: { handlers: { GET: async ({ request }) => {
    try {
      const params = new URL(request.url).searchParams;
      const page = Math.max(1, Number(params.get("pageNum") ?? 1));
      const limit = Math.min(48, Math.max(1, Number(params.get("resultsPerPage") ?? 24)));
      const parseNumber = (value: string | null) => value == null ? undefined : Number(value);
      const area = params.get("area")?.trim();
      const state = params.get("state")?.trim();
      const result = await searchProperties({
        ...(area && !state ? { q: area } : {}),
        ...(state ? { state } : {}),
        ...(params.get("city") ? { city: params.get("city") } : {}),
        ...(params.get("zip") ? { zipCode: params.get("zip") } : {}),
        ...(params.get("minPrice") ? { minPrice: parseNumber(params.get("minPrice")) } : {}),
        ...(params.get("maxPrice") ? { maxPrice: parseNumber(params.get("maxPrice")) } : {}),
        ...(params.get("minBedrooms") ? { bedrooms: parseNumber(params.get("minBedrooms")) } : {}),
        ...(params.get("propertyType") ? { propertyType: params.get("propertyType") } : {}),
        ...(params.get("country") ? { country: params.get("country") } : {}),
        ...(params.get("currency") ? { currency: params.get("currency") } : {}),
        ...(params.get("latitude") && params.get("longitude") && params.get("radiusKm") ? { latitude: Number(params.get("latitude")), longitude: Number(params.get("longitude")), radiusKm: Number(params.get("radiusKm")) } : {}),
        listingType: params.get("type") === "lease" ? "rent" : "sale", limit, offset: (page - 1) * limit,
      });
      const listings = result.properties.map((property) => ({
        id: property.sourceId, mlsNumber: property.sourceId, boardId: undefined,
        address: { display: property.address, city: property.city, state: property.state, zip: property.zipCode },
        city: property.city,
        details: { propertyType: property.propertyType, numBedrooms: property.bedrooms, numBathrooms: property.bathrooms, sqft: property.areaSqft },
        listPrice: property.price, price: property.price,
        currency: property.currency,
        status: "For Sale", images: property.images, source: property.source,
      }));
      return Response.json({ listings, count: result.total, numPages: Math.max(1, Math.ceil(result.total / limit)), page, pageSize: limit }, { headers: { "Cache-Control": "private, max-age=15, stale-while-revalidate=30" } });
    } catch (error) {
      return Response.json({ error: { code: "INVENTORY_SEARCH_FAILED", message: error instanceof Error ? error.message : "Property inventory could not be searched." } }, { status: 400 });
    }
  } } },
});
