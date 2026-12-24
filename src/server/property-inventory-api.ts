import { searchLiveRepliers } from "./repliers-live.ts";
import { connectMongo } from "./mongo.ts";
import { PropertyModel } from "./models.ts";
import { searchProperties } from "./property-service.ts";

/** Shared by the Express and TanStack endpoints. All listings come from MongoDB. */
export async function publicInventory(params: URLSearchParams) {
  if (params.get("source") === "repliers") return searchLiveRepliers(params);
  const integer = (name: string, fallback: number, max: number) => {
    const n = Number(params.get(name) ?? fallback);
    if (!Number.isSafeInteger(n) || n < 1 || n > max) throw new Error(`Invalid ${name}.`);
    return n;
  };
  const page = integer("pageNum", 1, 1_000_000);
  const limit = integer("resultsPerPage", 24, 48);
  const type = params.get("type");
  if (type && !["sale", "lease", "rent", "all"].includes(type))
    throw new Error("Invalid listing type.");
  const number = (name: string) => {
    const value = params.get(name);
    if (value === null || value.trim() === "") return undefined;
    const n = Number(value);
    if (!Number.isFinite(n)) throw new Error(`Invalid ${name}.`);
    return n;
  };
  const area = params.get("area")?.trim();
  const state = params.get("state")?.trim();
  const aggregate = params.get("aggregates");
  if (aggregate && params.get("listings") === "false") {
    const fields: Record<string, string> = {
      "address.state": "state",
      "details.propertyType": "propertyType",
    };
    const field = fields[aggregate];
    if (!field) throw new Error("Unsupported inventory aggregate.");
    await connectMongo();
    const query = { status: { $in: ["active", "published"] }, country: "United States" };
    const [count, groups] = await Promise.all([
      PropertyModel.countDocuments(query),
      PropertyModel.aggregate([
        { $match: query },
        { $group: { _id: "$" + field, count: { $sum: 1 } } },
      ]),
    ]);
    const counts = Object.fromEntries(
      groups.filter((g) => typeof g._id === "string" && g._id).map((g) => [g._id, g.count]),
    );
    return {
      count,
      aggregates:
        aggregate === "address.state"
          ? { address: { state: counts } }
          : { details: { propertyType: counts } },
      listings: [],
    };
  }
  const result = await searchProperties(
    {
      ...(area && !state ? { q: area } : {}),
      ...(state ? { state } : {}),
      ...(params.get("city") ? { city: params.get("city") } : {}),
      ...(params.get("zip") ? { zipCode: params.get("zip") } : {}),
      minPrice: number("minPrice"),
      maxPrice: number("maxPrice"),
      bedrooms: number("minBedrooms"),
      bathrooms: number("minBathrooms"),
      propertyType: params.get("propertyType") || undefined,
      country: params.get("country") || undefined,
      currency: params.get("currency") || undefined,
      latitude: number("latitude"),
      longitude: number("longitude"),
      radiusKm: number("radiusKm"),
      listingType:
        type === "lease" || type === "rent" ? "rent" : type === "sale" ? "sale" : undefined,
      limit,
      offset: (page - 1) * limit,
      ...(params.get("sortBy") ? { sortBy: params.get("sortBy") } : {}),
      ...(params.get("sortOrder") ? { sortOrder: params.get("sortOrder") } : {}),
    },
    false,
  );
  const listings = result.properties.map((property) => ({
    id: property.id,
    mlsNumber: property.id,
    address: {
      display: property.address,
      city: property.city,
      state: property.state,
      zip: property.zipCode,
    },
    city: property.city,
    details: {
      propertyType: property.propertyType,
      numBedrooms: property.bedrooms,
      numBathrooms: property.bathrooms,
      sqft: property.areaSqft,
    },
    listPrice: property.price,
    price: property.price,
    currency: property.currency,
    status:
      property.listingType === "rent"
        ? "For Rent"
        : property.listingType === "sale"
          ? "For Sale"
          : property.status,
    images: property.images,
    source: property.source,
    sourceUrl: property.sourceUrl,
  }));
  return {
    listings,
    count: result.total,
    numPages: Math.max(1, Math.ceil(result.total / limit)),
    page,
    pageSize: limit,
  };
}
