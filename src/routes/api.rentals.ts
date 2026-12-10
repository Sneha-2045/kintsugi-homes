import { createFileRoute } from "@tanstack/react-router";
import { connectMongo } from "@/server/mongo";
import { PropertyModel } from "@/server/models";

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export const Route = createFileRoute("/api/rentals")({
  server: { handlers: { GET: async ({ request }) => {
    try {
      const params = new URL(request.url).searchParams;
      await connectMongo();
      if (params.get("cities") === "1") {
        const rows = await PropertyModel.aggregate([{ $match: { listingType: "rent", status: { $in: ["published", "active"] }, city: { $type: "string", $ne: "" } } }, { $group: { _id: { city: "$city", state: "$state" } } }, { $sort: { "_id.state": 1, "_id.city": 1 } }]);
        return Response.json({ cities: rows.map((row) => `${row._id.city}${row._id.state ? `, ${row._id.state}` : ""}`) }, { headers: { "Cache-Control": "public, max-age=900, stale-while-revalidate=3600" } });
      }
      const query: Record<string, unknown> = { listingType: "rent", status: { $in: ["published", "active"] } };
      const country = params.get("country")?.trim().slice(0, 120); if (country) query["country"] = country;
      const currency = params.get("currency")?.trim().toUpperCase(); if (currency && /^[A-Z]{3}$/.test(currency)) query["currency"] = currency;
      for (const [param, field] of [["city", "city"], ["state", "state"], ["zipCode", "postalCode"]] as const) {
        const value = params.get(param)?.trim().slice(0, 100); if (value) query[field] = { $regex: `^${escapeRegex(value)}$`, $options: "i" };
      }
      const q = params.get("q")?.trim().slice(0, 100); if (q) query["$text"] = { $search: q };
      const type = params.get("type")?.trim().slice(0, 80); if (type) query["propertyType"] = { $regex: escapeRegex(type), $options: "i" };
      const min = params.get("minRent") ? Number(params.get("minRent")) : undefined;
      const max = params.get("maxRent") ? Number(params.get("maxRent")) : undefined;
      if ((min != null && (!Number.isFinite(min) || min < 0)) || (max != null && (!Number.isFinite(max) || max < 0)) || (min != null && max != null && min > max)) throw new Error("Invalid rent range.");
      if (min != null || max != null) query["price"] = { ...(min != null ? { $gte: min } : {}), ...(max != null ? { $lte: max } : {}) };
      const beds = params.get("beds") ? Number(params.get("beds")) : undefined; if (beds != null) query["bedrooms"] = { $gte: beds };
      const bathrooms = params.get("bathrooms") ? Number(params.get("bathrooms")) : undefined; if (bathrooms != null) query["bathrooms"] = { $gte: bathrooms };
      const amenities = params.getAll("amenity").map((value) => value.trim()).filter(Boolean).slice(0, 12); if (amenities.length) query["features"] = { $all: amenities.map((value) => new RegExp(escapeRegex(value), "i")) };
      const latitude = params.get("latitude") == null ? undefined : Number(params.get("latitude"));
      const longitude = params.get("longitude") == null ? undefined : Number(params.get("longitude"));
      const radiusKm = params.get("radiusKm") == null ? undefined : Number(params.get("radiusKm"));
      if (latitude !== undefined || longitude !== undefined || radiusKm !== undefined) {
        if (latitude === undefined || longitude === undefined || radiusKm === undefined || !Number.isFinite(latitude) || Math.abs(latitude) > 90 || !Number.isFinite(longitude) || Math.abs(longitude) > 180 || !Number.isFinite(radiusKm) || radiusKm <= 0 || radiusKm > 1000) throw new Error("Invalid radius search.");
        query["geoPoint"] = { $geoWithin: { $centerSphere: [[longitude, latitude], radiusKm / 6378.1] } };
      }
      const offset = Math.min(50_000, Math.max(0, Number(params.get("offset") ?? 0)));
      const sort = params.get("sort") === "price-asc" ? { price: 1 as const, _id: 1 as const } : params.get("sort") === "price-desc" ? { price: -1 as const, _id: 1 as const } : params.get("sort") === "beds-desc" ? { bedrooms: -1 as const, _id: 1 as const } : { updatedAt: -1 as const, _id: -1 as const };
      const [rows, total] = await Promise.all([PropertyModel.find(query).collation({ locale: "en", strength: 2 }).sort(sort).skip(offset).limit(21).lean(), PropertyModel.countDocuments(query).collation({ locale: "en", strength: 2 })]);
      const listings = rows.slice(0, 20).map((row) => {
        const firstImage = row.images?.[0]; const image = typeof firstImage === "string" ? firstImage : firstImage?.url;
        return { zpid: row.sourceListingId, sourceId: row.sourceListingId, address: row.address ?? "", addressLine1: row.address ?? "", city: row.city ?? "", state: row.state ?? "", zipCode: row.postalCode, price: row.price, monthlyRent: row.price, currency: row.currency, beds: row.bedrooms, bathrooms: row.bathrooms, propertyType: row.propertyType, amenities: row.features ?? [], updatedAt: row.updatedAt?.toISOString(), createdAt: row.createdAt?.toISOString(), statusType: "FOR_RENT", statusText: "For Rent", buildingName: row.title, source: row.source, detailUrl: row.sourceUrl, imgSrc: image ?? "", availableDate: typeof row.metadata?.availableDate === "string" ? row.metadata.availableDate : undefined };
      });
      const stateCounts: Record<string, number> = {}; for (const row of rows) if (row.state) stateCounts[row.state] = (stateCounts[row.state] ?? 0) + 1;
      return Response.json({ listings, offset, limit: 20, totalCount: total, hasMore: offset + listings.length < total, stateCounts, statesResponded: Object.keys(stateCounts) }, { headers: { "Cache-Control": "private, max-age=30, stale-while-revalidate=60" } });
    } catch (error) { return Response.json({ error: { code: "INVENTORY_SEARCH_FAILED", message: error instanceof Error ? error.message : "Rental inventory could not be searched." } }, { status: 400 }); }
  } } },
});
