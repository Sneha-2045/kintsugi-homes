import { createHash } from "node:crypto";
import { Router, type NextFunction, type Request, type Response } from "express";
import { z } from "zod";
import { authenticate, type AuthenticatedRequest } from "./auth-router.ts";
import { connectMongo } from "./mongo-connection.ts";
import {
  LandIntelligenceReport,
  LandParcelModel,
  LandParcelSearch,
  SearchCache,
} from "./models.ts";

const router = Router();
const inputSchema = z
  .object({
    address: z.string().trim().min(5).max(300).optional(),
    apn: z.string().trim().min(2).max(80).optional(),
    latitude: z.number().min(-90).max(90).optional(),
    longitude: z.number().min(-180).max(180).optional(),
    selectedParcelId: z.string().trim().min(3).max(120).optional(),
  })
  .refine(
    (v) => Boolean(v.address || v.apn || (v.latitude !== undefined && v.longitude !== undefined)),
    {
      message: "Enter a US address, APN, or map coordinates.",
    },
  );
const sources = {
  regrid: "https://support.regrid.com/docs/api-endpoint-overview",
  osmGeocoder: "https://nominatim.openstreetmap.org/search",
  osmAmenities: "https://overpass-api.de/api/interpreter",
  usgs: "https://epqs.nationalmap.gov/v1/docs/",
  fema: "https://hazards.fema.gov/gis/nfhl/rest/services/public/NFHL/MapServer",
  soil: "https://sdmdataaccess.nrcs.usda.gov/webservicehelp.aspx",
  usfs: "https://research.fs.usda.gov/firelab/products/dataandtools/wildfire-hazard-potential",
  epa: "https://www.epa.gov/enviro/envirofacts-data-service-api",
};
type SourceResult<T = unknown> = {
  status: "available" | "unavailable";
  provider: string;
  retrievedAt: string;
  dataVintage?: string;
  value?: T;
  message?: string;
  url: string;
};
type GeoJsonFeature = {
  type: "Feature";
  geometry?: { type: string; coordinates: unknown } | undefined;
  id?: string | number | undefined;
  properties?: Record<string, unknown>;
};

function route(handler: (request: Request, response: Response) => Promise<unknown>) {
  return async (request: Request, response: Response, next: NextFunction) => {
    try {
      await handler(request, response);
    } catch (error) {
      next(error);
    }
  };
}

async function fetchJson<T>(url: string, init: RequestInit = {}, attempts = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= attempts; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    try {
      const response = await fetch(url, {
        ...init,
        signal: controller.signal,
        headers: { Accept: "application/json", ...init.headers },
      });
      if (!response.ok) {
        if ((response.status === 429 || response.status >= 500) && attempt < attempts) {
          await new Promise((resolve) => setTimeout(resolve, 250 * (attempt + 1)));
          continue;
        }
        throw new Error(`Provider returned HTTP ${response.status}.`);
      }
      return (await response.json()) as T;
    } catch (error) {
      lastError = error;
      if (attempt < attempts)
        await new Promise((resolve) => setTimeout(resolve, 250 * (attempt + 1)));
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Provider request failed.");
}

function available<T>(
  provider: string,
  value: T,
  url: string,
  dataVintage?: string,
): SourceResult<T> {
  return {
    status: "available",
    provider,
    retrievedAt: new Date().toISOString(),
    value,
    url,
    ...(dataVintage ? { dataVintage } : {}),
  };
}
function unavailable(provider: string, error: unknown, url: string): SourceResult {
  const message = error instanceof Error ? error.message : "Source returned no usable data.";
  return {
    status: "unavailable",
    provider,
    retrievedAt: new Date().toISOString(),
    message: message.slice(0, 240),
    url,
  };
}
function makeUrl(base: string, params: Record<string, string | number>) {
  const url = new URL(base);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, String(value));
  return url.toString();
}

// Nominatim's public endpoint is for moderate, user-triggered traffic and allows
// at most one request per second per application. Cache reports and serialize misses.
let nominatimQueue: Promise<void> = Promise.resolve();
let lastNominatimRequestAt = 0;
function queryNominatim<T>(task: () => Promise<T>): Promise<T> {
  const request = nominatimQueue.then(async () => {
    const waitMs = Math.max(0, 1000 - (Date.now() - lastNominatimRequestAt));
    if (waitMs) await new Promise((resolve) => setTimeout(resolve, waitMs));
    lastNominatimRequestAt = Date.now();
    return task();
  });
  nominatimQueue = request.then(
    () => undefined,
    () => undefined,
  );
  return request;
}
function normalizeFeature(feature: GeoJsonFeature) {
  const properties = feature.properties ?? {};
  // Regrid's current GeoJSON parcel API nests standardized assessor fields.
  const p = (
    properties["fields"] && typeof properties["fields"] === "object"
      ? properties["fields"]
      : properties
  ) as Record<string, unknown>;
  const pick = (...keys: string[]) =>
    keys.map((key) => p[key]).find((v) => v !== undefined && v !== null && v !== "");
  const numeric = (...keys: string[]) => {
    const raw = pick(...keys);
    const value = typeof raw === "number" ? raw : Number(raw);
    return Number.isFinite(value) ? value : undefined;
  };
  return {
    regridId: pick("ll_uuid", "ll_uuid_1", "parcel_id") ?? feature.id ?? properties["path"],
    apn: pick("parcelnumb", "parcel_number", "apn", "parcel_id"),
    address: pick("address", "situsaddress", "situs_address"),
    city: pick("scity", "situscity", "city"),
    state: pick("state2", "state", "sstate"),
    county: pick("county", "countyname", "county_name"),
    postalCode: pick("szip5", "szip", "situszip", "zip"),
    latitude: numeric("lat", "latitude"),
    longitude: numeric("lon", "longitude"),
    acreage: numeric("ll_gisacre", "gisacre", "acreage"),
    landUse: pick("usedesc", "use_description", "landuse", "land_use"),
    assessedValue: numeric("parval", "assessed_value", "total_value"),
    lastSalePrice: numeric("saleprice", "sale_price", "last_sale_price", "last_sale_amount"),
    lastSaleDate: pick("saledate", "sale_date", "last_sale_date"),
    owner: pick("owner", "ownername", "owner_name"),
    zoning: pick("zoning", "zoning_description", "zonecode", "zone_code"),
    zoningUse: pick("zoning_use", "permitted_uses", "zoningdesc"),
    lastUpdated: pick("last_updated", "data_date", "updated_at"),
    boundary: feature.geometry ?? null,
    path: properties["path"],
    raw: p,
  };
}

const regridBase = "https://app.regrid.com/api/v2";
function regridToken() {
  const token = process.env["REGRID_API_KEY"]?.trim();
  if (!token)
    throw Object.assign(new Error("Parcel data is temporarily unavailable."), { status: 503 });
  return token;
}
type RegridFeatureCollection = {
  features?: GeoJsonFeature[];
  parcels?: { features?: GeoJsonFeature[] } | GeoJsonFeature[];
};
function regridFeatures(body: RegridFeatureCollection) {
  return (
    body.features ?? (Array.isArray(body.parcels) ? body.parcels : body.parcels?.features) ?? []
  );
}
function hasRegridFeatureCollection(body: RegridFeatureCollection) {
  return (
    Array.isArray(body.features) ||
    Array.isArray(body.parcels) ||
    Boolean(body.parcels && !Array.isArray(body.parcels) && Array.isArray(body.parcels.features))
  );
}
function hasParcelPolygon(feature: GeoJsonFeature) {
  return (
    (feature.geometry?.type === "Polygon" || feature.geometry?.type === "MultiPolygon") &&
    Array.isArray(feature.geometry.coordinates)
  );
}

// Regrid's Verse Table is non-billable metadata and is the authoritative list
// of covered US counties. Cache it in-process to avoid repeat metadata calls.
let verseCache: { expiresAt: number; locations: Array<Record<string, unknown>> } | undefined;
const usStateNames: Record<string, string> = {
  AL: "Alabama",
  AK: "Alaska",
  AZ: "Arizona",
  AR: "Arkansas",
  CA: "California",
  CO: "Colorado",
  CT: "Connecticut",
  DE: "Delaware",
  FL: "Florida",
  GA: "Georgia",
  HI: "Hawaii",
  ID: "Idaho",
  IL: "Illinois",
  IN: "Indiana",
  IA: "Iowa",
  KS: "Kansas",
  KY: "Kentucky",
  LA: "Louisiana",
  ME: "Maine",
  MD: "Maryland",
  MA: "Massachusetts",
  MI: "Michigan",
  MN: "Minnesota",
  MS: "Mississippi",
  MO: "Missouri",
  MT: "Montana",
  NE: "Nebraska",
  NV: "Nevada",
  NH: "New Hampshire",
  NJ: "New Jersey",
  NM: "New Mexico",
  NY: "New York",
  NC: "North Carolina",
  ND: "North Dakota",
  OH: "Ohio",
  OK: "Oklahoma",
  OR: "Oregon",
  PA: "Pennsylvania",
  RI: "Rhode Island",
  SC: "South Carolina",
  SD: "South Dakota",
  TN: "Tennessee",
  TX: "Texas",
  UT: "Utah",
  VT: "Vermont",
  VA: "Virginia",
  WA: "Washington",
  WV: "West Virginia",
  WI: "Wisconsin",
  WY: "Wyoming",
  DC: "District of Columbia",
};
const usStateOptions = Object.entries(usStateNames)
  .map(([code, name]) => ({ code, name }))
  .sort((a, b) => a.name.localeCompare(b.name));
async function getVerseLocations() {
  if (verseCache && verseCache.expiresAt > Date.now()) return verseCache.locations;
  const url = makeUrl(`${regridBase}/verse`, { token: regridToken() });
  const body = await fetchJson<{
    verse?: { features?: Array<{ properties?: Record<string, unknown> }> };
    features?: Array<{ properties?: Record<string, unknown> }>;
  }>(url, {}, 1);
  const features = body.verse?.features ?? body.features ?? [];
  const locations = features.map((feature) => feature.properties ?? {});
  verseCache = { expiresAt: Date.now() + 6 * 60 * 60 * 1000, locations };
  return locations;
}

router.get(
  "/locations",
  route(async (request, response) => {
    try {
      await connectMongo();
      const verse = await getVerseLocations();
      const states = usStateOptions;
      const requestedState = String(request.query["state"] ?? "").toUpperCase();
      const counties = verse
        .filter((item) => String(item["state"] ?? "").toUpperCase() === requestedState)
        .map((item) => ({
          name: String(item["county"] ?? "").trim(),
          path: String(item["canonical_path"] ?? item["path"] ?? ""),
          geoid: String(item["geoid"] ?? ""),
          parcelCount: Number(item["total_objects"] ?? 0),
          coverage: item["coverage_status"] ?? item["active"] ?? null,
          latitude: null as number | null,
          longitude: null as number | null,
        }))
        .filter((item) => item.name)
        .sort((a, b) => a.name.localeCompare(b.name));
      const known = await LandParcelModel.find({
        ...(requestedState ? { state: requestedState } : {}),
        ...(request.query["county"]
          ? { county: String(request.query["county"]).toLowerCase() }
          : {}),
      })
        .select(
          "coordinates state county sourceData.scity sourceData.city sourceData.szip5 sourceData.szip",
        )
        .limit(requestedState ? 10000 : 2000)
        .lean();
      const cityMap = new Map<
        string,
        { name: string; latitude: number | null; longitude: number | null }
      >();
      const zipMap = new Map<string, { code: string; latitude: number; longitude: number }>();
      for (const place of verse) {
        if (String(place["state"] ?? "").toUpperCase() !== requestedState) continue;
        if (
          request.query["county"] &&
          String(place["county"] ?? "").toLowerCase() !==
            String(request.query["county"]).toLowerCase()
        )
          continue;
        const city = String(place["city"] ?? "").trim();
        if (city && !cityMap.has(city))
          cityMap.set(city, { name: city, latitude: null, longitude: null });
      }
      for (const item of known) {
        const data = item.sourceData as Record<string, unknown> | undefined;
        if (!item.coordinates || !data) continue;
        const city = String(data["scity"] ?? data["city"] ?? "").trim();
        const zip = String(data["szip5"] ?? data["szip"] ?? "").slice(0, 5);
        const existingCity = cityMap.get(city);
        if (city && (!existingCity || existingCity.latitude === null))
          cityMap.set(city, { name: city, ...item.coordinates });
        if (/^\d{5}$/.test(zip) && !zipMap.has(zip))
          zipMap.set(zip, { code: zip, ...item.coordinates });
      }
      const cities = [...cityMap.values()].sort((a, b) => a.name.localeCompare(b.name));
      const zipCodes = [...zipMap.values()].sort((a, b) => a.code.localeCompare(b.code));
      const countyCenters = new Map<
        string,
        { latitude: number; longitude: number; count: number }
      >();
      for (const item of known) {
        if (!item.coordinates || !item.county) continue;
        const name = item.county.toLowerCase();
        const center = countyCenters.get(name) ?? { latitude: 0, longitude: 0, count: 0 };
        center.latitude += item.coordinates.latitude;
        center.longitude += item.coordinates.longitude;
        center.count += 1;
        countyCenters.set(name, center);
      }
      for (const county of counties) {
        const center = countyCenters.get(county.name.toLowerCase());
        if (center?.count) {
          county.latitude = center.latitude / center.count;
          county.longitude = center.longitude / center.count;
        }
      }
      return response.json({
        states,
        counties,
        cities,
        zipCodes,
        provider: "Regrid Verse Table and cached Regrid parcel records",
      });
    } catch {
      return response.json({
        states: usStateOptions,
        counties: [],
        cities: [],
        zipCodes: [],
        provider: "Regrid",
        unavailable: true,
      });
    }
  }),
);

router.get(
  "/location-center",
  route(async (request, response) => {
    const query = z.string().trim().min(2).max(160).safeParse(request.query["q"]);
    if (!query.success) return response.json({ location: null });
    const key = `land-center:${createHash("sha256").update(query.data.toLowerCase()).digest("hex")}`;
    try {
      await connectMongo();
      const cached = await SearchCache.findOne({ key, expiresAt: { $gt: new Date() } }).lean();
      if (cached?.value) return response.json({ location: cached.value });
    } catch {
      /* location search should remain usable when Mongo cache is unavailable */
    }
    try {
      const match = await openStreetMapGeocode(query.data);
      const location = {
        latitude: match.latitude,
        longitude: match.longitude,
        label: match.matchedAddress,
      };
      try {
        await SearchCache.updateOne(
          { key },
          { $set: { key, value: location, expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) } },
          { upsert: true },
        );
      } catch {
        /* cache is optional */
      }
      return response.json({ location });
    } catch {
      return response.json({ location: null });
    }
  }),
);

const viewportSchema = z.object({
  west: z.coerce.number().min(-180).max(180),
  south: z.coerce.number().min(-90).max(90),
  east: z.coerce.number().min(-180).max(180),
  north: z.coerce.number().min(-90).max(90),
  zoom: z.coerce.number().min(0).max(24),
  offsetId: z.string().max(100).optional(),
});
router.get(
  "/parcels",
  route(async (request, response) => {
    const parsed = viewportSchema.safeParse(request.query);
    if (!parsed.success) return response.status(400).json({ error: "Invalid map bounds." });
    const { west, south, east, north, zoom, offsetId } = parsed.data;
    // Don't issue national/city-scale parcel scans. Regrid caps geometry searches
    // at 80 square miles; a zoomed viewport keeps usage and payloads bounded.
    const areaSqMiles = Math.abs(
      (east - west) * 69 * (north - south) * 69 * Math.cos((((south + north) / 2) * Math.PI) / 180),
    );
    if (zoom < 11 || areaSqMiles > 75)
      return response.json({
        features: [],
        hasMore: false,
        skipped: true,
        reason: "Zoom in to a smaller area to load parcel boundaries.",
      });
    await connectMongo();
    try {
      const geojson = {
        type: "Polygon",
        coordinates: [
          [
            [west, south],
            [east, south],
            [east, north],
            [west, north],
            [west, south],
          ],
        ],
      };
      const params: Record<string, string | number> = {
        limit: 25,
        return_geometry: "true",
        return_parcels: "true",
      };
      if (offsetId) params["offset_id"] = offsetId;
      const url = makeUrl(`${regridBase}/parcels/area`, params);
      const cacheKey = `land-parcels:v4:${createHash("sha256")
        .update(
          JSON.stringify({
            west: west.toFixed(3),
            south: south.toFixed(3),
            east: east.toFixed(3),
            north: north.toFixed(3),
            offsetId,
          }),
        )
        .digest("hex")}`;
      const cached = await SearchCache.findOne({
        key: cacheKey,
        expiresAt: { $gt: new Date() },
      }).lean();
      const fetched = cached
        ? undefined
        : await fetchJson<RegridFeatureCollection & { offset_id?: string; count?: number }>(url, {
            method: "POST",
            headers: {
              "x-regrid-token": regridToken(),
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ geojson }),
          });
      if (!cached && fetched && !hasRegridFeatureCollection(fetched) && fetched.count !== 0)
        throw new Error("Regrid response did not include a parcel feature collection.");
      let fetchedFeatures = regridFeatures(fetched ?? {}).filter(hasParcelPolygon);
      // Area search can miss parcels when a viewport is mostly roads or its
      // boundary just clips a parcel. Regrid's point endpoint supports a small
      // radius around the viewport center; keep this fallback tightly capped.
      if (!cached && fetchedFeatures.length === 0) {
        const latitude = (south + north) / 2;
        const longitude = (west + east) / 2;
        const pointUrl = makeUrl(`${regridBase}/parcels/point`, {
          lat: latitude,
          lon: longitude,
          radius: 50,
          limit: 5,
          return_geometry: "true",
          return_parcels: "true",
          token: regridToken(),
        });
        const pointResult = await fetchJson<RegridFeatureCollection>(pointUrl);
        fetchedFeatures = regridFeatures(pointResult).filter(hasParcelPolygon);
      }
      const result = (cached?.value as
        { features?: GeoJsonFeature[]; offsetId?: string; count?: number } | undefined) ?? {
        features: fetchedFeatures,
        offsetId: fetched?.offset_id,
        count: fetched?.count ?? fetchedFeatures.length,
      };
      const features = result.features ?? [];
      if (!cached) {
        for (const feature of features) {
          const parcel = normalizeFeature(feature);
          const coords = coordinatesFromGeometry(feature.geometry);
          const parcelId = String(parcel.regridId ?? parcel.apn ?? "");
          if (!parcelId || !coords) continue;
          const identityClauses = [
            { parcelId },
            ...(parcel.apn && parcel.county && parcel.state
              ? [
                  {
                    apn: String(parcel.apn),
                    county: String(parcel.county).toLowerCase(),
                    state: String(parcel.state).toUpperCase(),
                  },
                ]
              : []),
          ];
          const existing = await LandParcelModel.findOne({ $or: identityClauses })
            .select("_id")
            .lean();
          await LandParcelModel.findOneAndUpdate(
            existing ? { _id: existing._id } : { parcelId },
            {
              $set: {
                parcelId,
                apn: parcel.apn ? String(parcel.apn) : undefined,
                state: parcel.state ? String(parcel.state) : undefined,
                county: parcel.county ? String(parcel.county) : undefined,
                address: String(parcel.address ?? `${coords.latitude}, ${coords.longitude}`),
                coordinates: coords,
                boundary: parcel.boundary,
                acreage: parcel.acreage,
                owner: parcel.owner,
                landUse: parcel.landUse,
                source: "Regrid",
                sourceRetrievedAt: new Date(),
                sourceData: parcel.raw,
              },
            },
            { upsert: true, new: true, setDefaultsOnInsert: true },
          );
          feature.properties = { ...(feature.properties ?? {}), ...parcel, parcelId };
        }
        result.count = result.count ?? features.length;
        await SearchCache.updateOne(
          { key: cacheKey },
          {
            $set: {
              key: cacheKey,
              value: result,
              expiresAt: new Date(Date.now() + 30 * 60 * 1000),
            },
          },
          { upsert: true },
        );
      }
      return response.json({
        features,
        hasMore: Boolean(result.offsetId),
        offsetId: result.offsetId,
        count: result.count ?? features.length,
      });
    } catch (error) {
      console.error(
        "Regrid viewport parcel request failed:",
        error instanceof Error ? error.message : "Unknown provider error",
      );
      return response.json({
        features: [],
        hasMore: false,
        unavailable: true,
        message:
          error instanceof Error
            ? error.message.slice(0, 200)
            : "Parcel boundaries are temporarily unavailable.",
      });
    }
  }),
);
router.get(
  "/parcels/cached",
  route(async (_request, response) => {
    await connectMongo();
    const cached = await LandParcelModel.find({
      boundary: { $ne: null },
      coordinates: { $exists: true },
    })
      .sort({ sourceRetrievedAt: -1 })
      .limit(500)
      .lean();
    const features = cached.flatMap((record) => {
      if (!record.boundary) return [];
      const normalized = normalizeFeature({
        type: "Feature",
        id: record.parcelId,
        geometry: record.boundary as GeoJsonFeature["geometry"],
        properties: { fields: (record.sourceData ?? {}) as Record<string, unknown> },
      });
      return [
        {
          type: "Feature" as const,
          id: record.parcelId,
          geometry: record.boundary as GeoJsonFeature["geometry"],
          properties: {
            ...normalized,
            parcelId: record.parcelId,
            apn: record.apn ?? normalized.apn ?? null,
            address: record.address || normalized.address || "Parcel address unavailable",
            state: record.state ?? normalized.state ?? null,
            county: record.county ?? normalized.county ?? null,
            lat: record.coordinates?.latitude ?? normalized.latitude ?? null,
            lon: record.coordinates?.longitude ?? normalized.longitude ?? null,
          },
        },
      ];
    });
    return response.json({
      features,
      count: features.length,
      source: "Previously loaded Regrid records",
    });
  }),
);

router.get(
  "/parcels/:parcelId",
  route(async (request, response) => {
    await connectMongo();
    const parcelId = Array.isArray(request.params["parcelId"])
      ? request.params["parcelId"][0]
      : request.params["parcelId"];
    const parcel = await LandParcelModel.findOne({ parcelId }).lean();
    if (!parcel)
      return response.status(404).json({ error: "Parcel is not in the loaded map data." });
    return response.json({
      parcelId: parcel.parcelId,
      apn: parcel.apn ?? null,
      address: parcel.address,
      state: parcel.state ?? null,
      county: parcel.county ?? null,
      coordinates: parcel.coordinates,
      boundary: parcel.boundary,
      acreage: parcel.acreage ?? null,
      landUse: parcel.landUse ?? null,
      owner: parcel.owner ?? null,
      source: parcel.source,
      retrievedAt: parcel.sourceRetrievedAt,
    });
  }),
);

async function openStreetMapGeocode(address: string): Promise<{
  latitude: number;
  longitude: number;
  matchedAddress: string;
}> {
  const url = makeUrl(sources.osmGeocoder, {
    q: address,
    countrycodes: "us",
    format: "jsonv2",
    addressdetails: 1,
    limit: 1,
  });
  return queryNominatim(async () => {
    const body = await fetchJson<Array<{ lat?: string; lon?: string; display_name?: string }>>(
      url,
      {
        headers: { "User-Agent": "RylestateLandIntelligence/1.0 (+https://rylestate.com/)" },
      },
      0,
    );
    const match = body[0];
    const latitude = Number(match?.lat),
      longitude = Number(match?.lon);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude))
      throw new Error("OpenStreetMap could not locate this US address.");
    return { latitude, longitude, matchedAddress: match?.display_name ?? address };
  });
}

async function lookupParcel(
  input: z.infer<typeof inputSchema>,
  coords?: { latitude: number; longitude: number },
) {
  const token = process.env["REGRID_API_KEY"]?.trim();
  if (!token)
    throw Object.assign(
      new Error("Parcel lookup is not configured. Add REGRID_API_KEY to the backend environment."),
      { status: 503, expose: true },
    );
  const params: Record<string, string | number> = { limit: 1, return_custom: "true", token };
  let endpoint = "https://app.regrid.com/api/v2/parcels/address";
  if (input.apn) {
    endpoint = "https://app.regrid.com/api/v2/parcels/apn";
    params["query"] = input.apn;
  } else if (coords) {
    endpoint = "https://app.regrid.com/api/v2/parcels/point";
    params["lat"] = coords.latitude;
    params["lon"] = coords.longitude;
    params["radius"] = 10;
  } else if (input.address) params["query"] = input.address;
  const url = makeUrl(endpoint, params);
  const body = await fetchJson<{
    features?: GeoJsonFeature[];
    parcels?: { features?: GeoJsonFeature[] } | GeoJsonFeature[];
  }>(url);
  const feature =
    body.features?.[0] ??
    (Array.isArray(body.parcels) ? body.parcels[0] : body.parcels?.features?.[0]);
  if (!feature)
    throw Object.assign(new Error("Regrid did not find a parcel for that search."), {
      status: 404,
    });
  return { feature, parcel: normalizeFeature(feature), sourceUrl: url.split("?")[0] ?? endpoint };
}

async function nearbyParcelMarket(coords: {
  latitude: number;
  longitude: number;
}): Promise<SourceResult> {
  const token = process.env["REGRID_API_KEY"]?.trim();
  const root = "https://app.regrid.com/api/v2/parcels/point";
  if (!token)
    return unavailable(
      "Regrid nearby parcels",
      new Error("REGRID_API_KEY is not configured."),
      root,
    );
  try {
    const url = makeUrl(root, {
      lat: coords.latitude,
      lon: coords.longitude,
      radius: 300,
      limit: 10,
      return_geometry: "false",
      return_custom: "true",
      token,
    });
    const body = await fetchJson<{
      features?: GeoJsonFeature[];
      parcels?: { features?: GeoJsonFeature[] } | GeoJsonFeature[];
    }>(url);
    const features =
      body.features ??
      (Array.isArray(body.parcels) ? body.parcels : (body.parcels?.features ?? []));
    const records = features.map((feature) => normalizeFeature(feature));
    return available(
      "Regrid nearby parcel records",
      {
        radiusMeters: 300,
        resultLimit: 10,
        records,
        note: "Nearby parcel records are not automatically comparable sales. Use sale dates, parcel size, land use, and local verification before treating a record as a comparable transaction.",
      },
      root,
    );
  } catch (error) {
    return unavailable("Regrid nearby parcel records", error, root);
  }
}

function polygonRings(geometry: GeoJsonFeature["geometry"]): number[][][] | undefined {
  if (!geometry || geometry.type !== "Polygon" || !Array.isArray(geometry.coordinates))
    return undefined;
  const rings = geometry.coordinates as unknown;
  return Array.isArray(rings) ? (rings as number[][][]) : undefined;
}

async function floodAnalysis(
  geometry: GeoJsonFeature["geometry"],
  coords: { latitude: number; longitude: number },
): Promise<SourceResult> {
  const root = "https://hazards.fema.gov/arcgis/rest/services/public/NFHL/MapServer/28/query";
  const rings = polygonRings(geometry);
  const params: Record<string, string | number> = {
    f: "json",
    outFields: "FLD_ZONE,ZONE_SUBTY,SFHA_TF,STATIC_BFE,V_DATUM",
    returnGeometry: "false",
    spatialRel: "esriSpatialRelIntersects",
    ...(rings
      ? {
          geometry: JSON.stringify({ rings, spatialReference: { wkid: 4326 } }),
          geometryType: "esriGeometryPolygon",
        }
      : { geometry: `${coords.longitude},${coords.latitude}`, geometryType: "esriGeometryPoint" }),
    inSR: 4326,
  };
  try {
    const body = await fetchJson<{
      features?: Array<{ attributes?: Record<string, unknown> }>;
      error?: { message?: string };
    }>(makeUrl(root, params));
    if (body.error) throw new Error(body.error.message ?? "FEMA query failed.");
    const features = (body.features ?? []).map((item) => item.attributes ?? {});
    return available(
      "FEMA NFHL",
      {
        mappedIntersections: features,
        intersectsMappedFloodHazard: features.some((f) => f["SFHA_TF"] === "T"),
        note: features.length
          ? undefined
          : "No NFHL feature intersected this search geometry; this does not establish absence of flood risk.",
      },
      root,
    );
  } catch (error) {
    return unavailable("FEMA NFHL", error, root);
  }
}

async function elevationAnalysis(coords: {
  latitude: number;
  longitude: number;
}): Promise<SourceResult> {
  const root = "https://epqs.nationalmap.gov/v1/json";
  const latitudeDelta = 50 / 111320;
  const longitudeDelta =
    50 / (111320 * Math.max(0.05, Math.cos((coords.latitude * Math.PI) / 180)));
  const offsets = [
    [0, 0],
    [latitudeDelta, 0],
    [-latitudeDelta, 0],
    [0, longitudeDelta],
    [0, -longitudeDelta],
  ];
  try {
    const results = await Promise.all(
      offsets.map(async ([dLat, dLon]) => {
        const url = makeUrl(root, {
          x: coords.longitude + dLon!,
          y: coords.latitude + dLat!,
          units: "Meters",
          output: "json",
        });
        const body = await fetchJson<{
          value?: string | number;
          ServiceResponse?: Array<{ Elevation?: string | number }>;
        }>(url);
        const raw = body.value ?? body.ServiceResponse?.[0]?.Elevation;
        const value = Number(raw);
        if (!Number.isFinite(value) || value < -1000 || value > 10000)
          throw new Error("USGS returned no elevation value.");
        return value;
      }),
    );
    const northSouthSlope = (Math.abs(results[1]! - results[2]!) / 100) * 100;
    const eastWestSlope = (Math.abs(results[3]! - results[4]!) / 100) * 100;
    return available(
      "USGS Elevation Point Query Service",
      {
        elevationMeters: results[0],
        estimatedSlopePercent: Math.round(Math.max(northSouthSlope, eastWestSlope) * 100) / 100,
        sampleCount: results.length,
        method: "Approximate elevation range across a roughly 100 m sample; not a surveyed slope.",
      },
      root,
    );
  } catch (error) {
    return unavailable("USGS Elevation Point Query Service", error, root);
  }
}

async function soilAnalysis(coords: {
  latitude: number;
  longitude: number;
}): Promise<SourceResult> {
  const root = "https://SDMDataAccess.sc.egov.usda.gov/Tabular/post.rest";
  const lon = coords.longitude.toFixed(6),
    lat = coords.latitude.toFixed(6);
  const query = `SELECT TOP 1 mu.musym, mu.muname, mu.mukey FROM mapunit mu JOIN mupolygon mp ON mu.mukey = mp.mukey WHERE mp.mupolygongeo.STIntersects(geography::Point(${lat}, ${lon}, 4326)) = 1`;
  try {
    const response = await fetchJson<unknown>(root, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        SERVICE: "query",
        FORMAT: "JSON+COLUMNNAME",
        QUERY: query,
      }).toString(),
    });
    const rows = Array.isArray(response) ? response : [];
    const row = rows[1];
    if (!Array.isArray(row)) throw new Error("USDA returned no mapped soil unit.");
    return available(
      "USDA NRCS Soil Data Access",
      {
        mapSymbol: row[0],
        mapUnitName: row[1],
        mapUnitKey: row[2],
        note: "Soil map unit is a generalized survey unit; verify site conditions with a qualified soil evaluation.",
      },
      root,
    );
  } catch (error) {
    return unavailable("USDA NRCS Soil Data Access", error, root);
  }
}

async function wildfireAnalysis(coords: {
  latitude: number;
  longitude: number;
}): Promise<SourceResult> {
  const root =
    "https://apps.fs.usda.gov/arcx/rest/services/RDW_Wildfire/RMRS_WildfireHazardPotential_2023/MapServer/0/query";
  try {
    const body = await fetchJson<{
      features?: Array<{ attributes?: Record<string, unknown> }>;
      error?: { message?: string };
    }>(
      makeUrl(root, {
        f: "json",
        geometry: `${coords.longitude},${coords.latitude}`,
        geometryType: "esriGeometryPoint",
        inSR: 4326,
        spatialRel: "esriSpatialRelIntersects",
        outFields: "*",
        returnGeometry: "false",
      }),
    );
    if (body.error) throw new Error(body.error.message ?? "USFS service error.");
    const attributes = body.features?.[0]?.attributes;
    if (!attributes) throw new Error("No wildfire hazard value was returned at this location.");
    return available("USFS Wildfire Hazard Potential", attributes, root, "2023 raster product");
  } catch (error) {
    return unavailable("USFS Wildfire Hazard Potential", error, root);
  }
}

async function openStreetMapAmenities(coords: {
  latitude: number;
  longitude: number;
}): Promise<SourceResult> {
  const root = sources.osmAmenities;
  const radiusMeters = 5000;
  const query = `[out:json][timeout:8];(nwr(around:${radiusMeters},${coords.latitude},${coords.longitude})[amenity~"^(school|college|university|kindergarten|hospital|clinic|doctors|pharmacy|marketplace|bank|library|community_centre)$"];nwr(around:${radiusMeters},${coords.latitude},${coords.longitude})[shop~"^(supermarket|convenience|mall)$"];);out center tags 100;`;
  try {
    const body = await fetchJson<{
      elements?: Array<{
        id: number;
        type: string;
        lat?: number;
        lon?: number;
        center?: { lat?: number; lon?: number };
        tags?: Record<string, string>;
      }>;
    }>(
      root,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "User-Agent": "RylestateLandIntelligence/1.0 (+https://rylestate.com/)",
        },
        body: new URLSearchParams({ data: query }).toString(),
      },
      0,
    );
    const distance = (lat: number, lon: number) => {
      const radians = (degrees: number) => (degrees * Math.PI) / 180;
      const dLat = radians(lat - coords.latitude),
        dLon = radians(lon - coords.longitude);
      const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(radians(coords.latitude)) * Math.cos(radians(lat)) * Math.sin(dLon / 2) ** 2;
      return Math.round(6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
    };
    const records = (body.elements ?? []).flatMap((element) => {
      const latitude = element.lat ?? element.center?.lat;
      const longitude = element.lon ?? element.center?.lon;
      const tags = element.tags ?? {};
      if (latitude === undefined || longitude === undefined) return [];
      const category = tags["amenity"] ?? (tags["shop"] ? `shop: ${tags["shop"]}` : "place");
      return [
        {
          id: `${element.type}/${element.id}`,
          name: tags["name"] ?? tags["brand"] ?? category,
          category,
          latitude,
          longitude,
          distanceMeters: distance(latitude, longitude),
          tags,
        },
      ];
    });
    records.sort((a, b) => a.distanceMeters - b.distanceMeters);
    return available(
      "OpenStreetMap Overpass",
      {
        radiusMeters,
        resultLimit: 100,
        count: records.length,
        categoryCounts: records.reduce<Record<string, number>>((counts, item) => {
          counts[item.category] = (counts[item.category] ?? 0) + 1;
          return counts;
        }, {}),
        records,
        note: "Mapped amenities reflect OpenStreetMap coverage and may be incomplete; counts are not a measure of neighborhood quality or service capacity.",
      },
      root,
    );
  } catch (error) {
    return unavailable("OpenStreetMap Overpass", error, root);
  }
}

async function environmentalAnalysis(coords: {
  latitude: number;
  longitude: number;
}): Promise<SourceResult> {
  const root = "https://ofmpub.epa.gov/frs_public2/frs_rest_services.get_facilities";
  try {
    const programs = ["SEMS", "RCRAINFO", "TRIS"];
    const results = await Promise.all(
      programs.map(async (program) => {
        const url = makeUrl(root, {
          latitude83: coords.latitude,
          longitude83: coords.longitude,
          search_radius: 5,
          pgm_sys_acrnm: program,
          output: "JSON",
          program_output: "yes",
        });
        const body = await fetchJson<unknown>(url);
        const rows = Array.isArray(body)
          ? body
          : body &&
              typeof body === "object" &&
              Array.isArray((body as { Results?: unknown[] }).Results)
            ? (body as { Results: unknown[] }).Results
            : [];
        return rows.map((record) => ({
          ...(record as Record<string, unknown>),
          searchedProgram: program,
        }));
      }),
    );
    return available(
      "US EPA Facility Registry Service / Envirofacts",
      results.flat(),
      root,
      "Current FRS response",
    );
  } catch (error) {
    return unavailable("US EPA Facility Registry Service / Envirofacts", error, root);
  }
}

function buildFeasibility(analyses: Record<string, SourceResult>) {
  const parcel = analyses["parcel"]?.value as Record<string, unknown> | undefined;
  const flood = analyses["flood"]?.value as
    { mappedIntersections?: Array<Record<string, unknown>> } | undefined;
  const slope = (analyses["terrain"]?.value as { estimatedSlopePercent?: number } | undefined)
    ?.estimatedSlopePercent;
  const known: Array<{ name: string; score: number; weight: number; explanation: string }> = [];
  const mappedFloodFeatures = flood?.mappedIntersections ?? [];
  if (mappedFloodFeatures.length)
    known.push({
      name: "mapped flood intersection",
      score: mappedFloodFeatures.some((feature) => feature["SFHA_TF"] === "T") ? 20 : 50,
      weight: 25,
      explanation: mappedFloodFeatures.some((feature) => feature["SFHA_TF"] === "T")
        ? "FEMA NFHL features intersect the parcel geometry."
        : "A mapped FEMA NFHL feature intersects the parcel geometry; this requires further review.",
    });
  if (typeof slope === "number")
    known.push({
      name: "sampled terrain slope",
      score: slope < 5 ? 80 : slope < 15 ? 55 : 30,
      weight: 15,
      explanation: `Approximate sampled slope is ${slope}%; this is not a site survey.`,
    });
  const coverage = Math.round((known.reduce((sum, part) => sum + part.weight, 0) / 100) * 100);
  const score = known.length
    ? Math.round(
        known.reduce((sum, part) => sum + part.score * part.weight, 0) /
          known.reduce((sum, part) => sum + part.weight, 0),
      )
    : null;
  const zoningValue = parcel?.["zoning"];
  return {
    score,
    coveragePercent: coverage,
    confidence: coverage >= 65 ? "moderate" : coverage > 0 ? "low" : "insufficient data",
    methodology:
      "Preliminary rules-based screening: only an observed FEMA NFHL parcel intersection and approximate sampled slope contribute. Available component weights are normalized; unobserved categories do not count as zero risk. The separate AI narrative is advisory and does not establish legal development rights.",
    components: known,
    riskScores: {
      flood: mappedFloodFeatures.some((feature) => feature["SFHA_TF"] === "T") ? 90 : null,
      environmental: null,
      terrainSuitability:
        typeof slope === "number" ? (slope < 5 ? 80 : slope < 15 ? 55 : 30) : null,
      zoningCompatibility: null,
      infrastructureAccessibility: null,
      marketAttractiveness: null,
    },
    riskScoreCoverage: {
      flood: mappedFloodFeatures.length ? "mapped feature observation" : "unknown",
      environmental: "unknown",
      terrainSuitability: typeof slope === "number" ? "approximate elevation sample" : "unknown",
      zoningCompatibility: zoningValue
        ? "classification returned; legal permissions unverified"
        : "unknown",
      infrastructureAccessibility: "unknown",
      marketAttractiveness: "unknown",
    },
    zoningCompatibility: zoningValue
      ? {
          status: "zoning data returned",
          classification: zoningValue,
          score: null,
          message: "Permitted development must be confirmed with the local planning authority.",
        }
      : {
          status: "unavailable",
          score: null,
          message: "No parcel zoning classification was returned.",
        },
    recommendations: [],
    dueDiligence: [
      "Confirm parcel identity and boundary with the county assessor or a licensed surveyor.",
      "Verify zoning, permitted uses, setbacks, easements, permits, and development standards with the local jurisdiction.",
      "Obtain site-specific flood, soil, wetlands, access, and utility studies before acquisition or design.",
    ],
  };
}

async function generateAiNarrative(
  parcel: Record<string, unknown>,
  analyses: Record<string, SourceResult>,
  feasibility: ReturnType<typeof buildFeasibility>,
): Promise<SourceResult> {
  const key = process.env["GEMINI_API_KEY"]?.trim();
  const model = process.env["GEMINI_MODEL"]?.trim() || "gemini-2.5-flash";
  const root = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
  if (!key)
    return unavailable(
      "Gemini feasibility narrative",
      new Error("GEMINI_API_KEY is not configured."),
      root,
    );
  try {
    const evidence = Object.fromEntries(
      Object.entries(analyses).map(([name, result]) => [
        name,
        {
          status: result.status,
          value: result.status === "available" ? result.value : undefined,
          unavailableReason: result.status === "unavailable" ? result.message : undefined,
          provider: result.provider,
          vintage: result.dataVintage,
        },
      ]),
    );
    const body = await fetchJson<{
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    }>(root, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: {
          parts: [
            {
              text: "You are a cautious land due-diligence assistant. Use only supplied provider evidence. Missing or unavailable evidence is unknown, never low risk. Do not infer legal developability, permitted uses, utilities, title, access, or site conditions. Return concise JSON with summary, redFlags (array), dataGaps (array), and followUpChecks (array). If an intended use is not supported by returned official zoning data, do not recommend it. State that users must verify with local authorities and qualified professionals.",
            },
          ],
        },
        contents: [
          {
            role: "user",
            parts: [
              {
                text: JSON.stringify({
                  parcel: {
                    apn: parcel["apn"],
                    acreage: parcel["acreage"],
                    landUse: parcel["landUse"],
                    zoning: parcel["zoning"],
                  },
                  evidence,
                  preliminaryRulesBasedScreening: feasibility,
                }),
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.15,
          maxOutputTokens: 700,
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              summary: { type: "STRING" },
              redFlags: { type: "ARRAY", items: { type: "STRING" } },
              dataGaps: { type: "ARRAY", items: { type: "STRING" } },
              followUpChecks: { type: "ARRAY", items: { type: "STRING" } },
            },
            required: ["summary", "redFlags", "dataGaps", "followUpChecks"],
          },
        },
      }),
    });
    const text = body.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? "")
      .join("")
      .trim();
    if (!text) throw new Error("Gemini returned no feasibility narrative.");
    const narrative = JSON.parse(text) as {
      summary?: unknown;
      redFlags?: unknown;
      dataGaps?: unknown;
      followUpChecks?: unknown;
    };
    if (
      typeof narrative.summary !== "string" ||
      !Array.isArray(narrative.redFlags) ||
      !Array.isArray(narrative.dataGaps) ||
      !Array.isArray(narrative.followUpChecks)
    )
      throw new Error("Gemini returned an invalid feasibility narrative.");
    return available("Gemini feasibility narrative", narrative, root, model);
  } catch (error) {
    return unavailable("Gemini feasibility narrative", error, root);
  }
}

async function analyze(input: z.infer<typeof inputSchema>, userId?: string, forceRefresh = false) {
  await connectMongo();
  const keyInput = JSON.stringify({
    address: input.address?.toLowerCase(),
    apn: input.apn?.toLowerCase(),
    latitude: input.latitude,
    longitude: input.longitude,
    selectedParcelId: input.selectedParcelId,
  });
  const cacheKey = `land-intel:${createHash("sha256").update(keyInput).digest("hex")}`;
  if (!forceRefresh) {
    const cached = await SearchCache.findOne({
      key: cacheKey,
      expiresAt: { $gt: new Date() },
    }).lean();
    if (cached?.value && typeof cached.value === "object") {
      const cachedValue = cached.value as Record<string, unknown>;
      if (!userId) return { ...cachedValue, cached: true };
      const existing = await LandIntelligenceReport.findOne({
        userId,
        parcelId: cachedValue["parcelId"],
      })
        .sort({ createdAt: -1 })
        .lean();
      const saved = existing ?? (await LandIntelligenceReport.create({ ...cachedValue, userId }));
      await LandParcelSearch.updateOne(
        { userId, parcelId: String(cachedValue["parcelId"]) },
        {
          $set: {
            userId,
            parcelId: String(cachedValue["parcelId"]),
            query: input.address ?? input.apn ?? "Map selection",
            searchedAt: new Date(),
          },
        },
        { upsert: true },
      );
      return {
        ...cachedValue,
        reportId: String(saved._id),
        cached: true,
      };
    }
  }
  let coords =
    input.latitude !== undefined && input.longitude !== undefined
      ? { latitude: input.latitude, longitude: input.longitude }
      : undefined;
  let geocodeSource: SourceResult | undefined;
  if (!coords && input.address) {
    try {
      const geocode = await openStreetMapGeocode(input.address);
      coords = { latitude: geocode.latitude, longitude: geocode.longitude };
      geocodeSource = available("OpenStreetMap Nominatim", geocode, sources.osmGeocoder);
    } catch (error) {
      geocodeSource = unavailable("OpenStreetMap Nominatim", error, sources.osmGeocoder);
    }
  }
  let feature: GeoJsonFeature;
  let parcel: ReturnType<typeof normalizeFeature>;
  let sourceUrl: string;
  if (input.selectedParcelId) {
    const savedParcel = await LandParcelModel.findOne({ parcelId: input.selectedParcelId }).lean();
    if (!savedParcel?.boundary)
      throw Object.assign(
        new Error("The selected parcel is no longer available. Select it from the map again."),
        { status: 404 },
      );
    feature = {
      type: "Feature",
      geometry: savedParcel.boundary as GeoJsonFeature["geometry"],
      properties: { fields: savedParcel.sourceData as Record<string, unknown> },
    };
    parcel = normalizeFeature(feature);
    coords = savedParcel.coordinates;
    sourceUrl = sources.regrid;
  } else {
    const lookedUp = await lookupParcel(input, coords);
    feature = lookedUp.feature;
    parcel = lookedUp.parcel;
    sourceUrl = lookedUp.sourceUrl;
  }
  const point = coords ?? coordinatesFromGeometry(feature.geometry);
  if (!point)
    throw Object.assign(new Error("Parcel matched, but no usable map coordinates were returned."), {
      status: 422,
    });
  const [flood, terrain, soil, wildfire, amenities, environment, market] = await Promise.all([
    floodAnalysis(feature.geometry, point),
    elevationAnalysis(point),
    soilAnalysis(point),
    wildfireAnalysis(point),
    openStreetMapAmenities(point),
    environmentalAnalysis(point),
    nearbyParcelMarket(point),
  ]);
  const analysisMap = {
    parcel: available("Regrid", parcel, sourceUrl),
    flood,
    terrain,
    soil,
    wildfire,
    amenities,
    environment,
    market,
    ...(geocodeSource ? { geocoding: geocodeSource } : {}),
  };
  const feasibility = buildFeasibility(analysisMap);
  const aiNarrative = await generateAiNarrative(parcel, analysisMap, feasibility);
  const completedAnalyses = { ...analysisMap, aiNarrative };
  const dataSources = Object.values(analysisMap).map(
    ({ provider, status, retrievedAt, dataVintage, message, url }) => ({
      provider,
      status,
      retrievedAt,
      ...(dataVintage ? { dataVintage } : {}),
      ...(message ? { message } : {}),
      url,
    }),
  );
  const aiSource = {
    provider: aiNarrative.provider,
    status: aiNarrative.status,
    retrievedAt: aiNarrative.retrievedAt,
    ...(aiNarrative.dataVintage ? { dataVintage: aiNarrative.dataVintage } : {}),
    ...(aiNarrative.message ? { message: aiNarrative.message } : {}),
    url: aiNarrative.url,
  };
  dataSources.push(aiSource);
  const response = {
    parcelId: String(parcel["regridId"] ?? parcel["apn"] ?? cacheKey.slice(-16)),
    apn: parcel["apn"] ?? input.apn ?? null,
    address: String(parcel["address"] ?? input.address ?? `${point.latitude}, ${point.longitude}`),
    coordinates: point,
    boundary: feature.geometry ?? null,
    parcel,
    analyses: completedAnalyses,
    feasibility,
    dataSources,
    retrievedAt: new Date().toISOString(),
  };
  const parcelIdentity = [
    { parcelId: response.parcelId },
    ...(response.apn && parcel["county"] && parcel["state"]
      ? [
          {
            apn: String(response.apn),
            county: String(parcel["county"]).toLowerCase(),
            state: String(parcel["state"]).toUpperCase(),
          },
        ]
      : []),
  ];
  const existingParcel = await LandParcelModel.findOne({ $or: parcelIdentity })
    .select("_id")
    .lean();
  await LandParcelModel.updateOne(
    existingParcel ? { _id: existingParcel._id } : { parcelId: response.parcelId },
    {
      $set: {
        parcelId: response.parcelId,
        apn: response.apn ?? undefined,
        state: parcel["state"] ? String(parcel["state"]) : undefined,
        county: parcel["county"] ? String(parcel["county"]) : undefined,
        address: response.address,
        coordinates: point,
        boundary: response.boundary,
        acreage: parcel["acreage"],
        owner: parcel["owner"],
        landUse: parcel["landUse"],
        source: "Regrid",
        sourceRetrievedAt: new Date(),
        sourceData: parcel["raw"],
      },
    },
    { upsert: true },
  );
  const saved = userId ? await LandIntelligenceReport.create({ userId, ...response }) : undefined;
  if (userId)
    await LandParcelSearch.updateOne(
      { userId, parcelId: response.parcelId },
      {
        $set: {
          userId,
          parcelId: response.parcelId,
          query: input.address ?? input.apn ?? "Map selection",
          searchedAt: new Date(),
        },
      },
      { upsert: true },
    );
  await SearchCache.updateOne(
    { key: cacheKey },
    {
      $set: {
        key: cacheKey,
        value: response,
        expiresAt: new Date(Date.now() + 6 * 60 * 60 * 1000),
      },
    },
    { upsert: true },
  );
  return { ...response, ...(saved ? { reportId: String(saved._id) } : {}), cached: false };
}

function coordinatesFromGeometry(geometry?: GeoJsonFeature["geometry"]) {
  if (!geometry) return undefined;
  if (geometry.type !== "Point") {
    const first = Array.isArray(geometry.coordinates) ? (geometry.coordinates as unknown[]) : [];
    const ring =
      geometry.type === "Polygon"
        ? first[0]
        : geometry.type === "MultiPolygon"
          ? (first[0] as unknown[] | undefined)?.[0]
          : undefined;
    if (!Array.isArray(ring) || ring.length === 0) return undefined;
    const points = ring.filter(
      (point): point is number[] =>
        Array.isArray(point) && typeof point[0] === "number" && typeof point[1] === "number",
    );
    if (!points.length) return undefined;
    const longitude = points.reduce((sum, point) => sum + point[0]!, 0) / points.length;
    const latitude = points.reduce((sum, point) => sum + point[1]!, 0) / points.length;
    return { latitude, longitude };
  }
  const coordinates = geometry.coordinates as number[];
  if (!coordinates || coordinates.length < 2) return undefined;
  return { longitude: Number(coordinates[0]), latitude: Number(coordinates[1]) };
}

function optionalAuthenticate(request: Request, response: Response, next: NextFunction) {
  const hasToken = Boolean(
    request.get("authorization") || /(?:^|;\s*)rylestate_access=/.test(request.get("cookie") ?? ""),
  );
  if (!hasToken) return next();
  return authenticate(request, response, (error?: unknown) => {
    if (!error) return next();
    if (typeof error === "object" && error !== null && "status" in error && error.status === 401)
      return next();
    return next(error);
  });
}

router.post(
  "/analyze",
  optionalAuthenticate,
  route(async (request, response) => {
    const parsed = inputSchema.safeParse(request.body);
    if (!parsed.success)
      return response
        .status(400)
        .json({ error: parsed.error.issues[0]?.message ?? "Invalid parcel search." });
    const userId = (request as AuthenticatedRequest).authUser?.id;
    return response.json(await analyze(parsed.data, userId));
  }),
);
router.post(
  "/refresh",
  optionalAuthenticate,
  route(async (request, response) => {
    const parsed = inputSchema.safeParse(request.body);
    if (!parsed.success)
      return response
        .status(400)
        .json({ error: parsed.error.issues[0]?.message ?? "Invalid parcel search." });
    const userId = (request as AuthenticatedRequest).authUser?.id;
    return response.json(await analyze(parsed.data, userId, true));
  }),
);
router.get(
  "/reports",
  authenticate,
  route(async (request, response) => {
    await connectMongo();
    const userId = (request as AuthenticatedRequest).authUser!.id;
    const reports = await LandIntelligenceReport.find({ userId })
      .sort({ createdAt: -1 })
      .limit(50)
      .select(
        "parcelId apn address feasibility.score feasibility.confidence feasibility.coveragePercent retrievedAt createdAt",
      )
      .lean();
    return response.json({
      reports: reports.map((item) => ({ ...item, reportId: String(item._id) })),
    });
  }),
);
router.get(
  "/reports/:id",
  authenticate,
  route(async (request, response) => {
    await connectMongo();
    const userId = (request as AuthenticatedRequest).authUser!.id;
    const id = Array.isArray(request.params["id"]) ? request.params["id"][0] : request.params["id"];
    const report = await LandIntelligenceReport.findOne({ _id: id, userId }).lean();
    return report
      ? response.json({ ...report, reportId: String(report._id) })
      : response.status(404).json({ error: "Saved land report not found." });
  }),
);
router.get(
  "/history",
  authenticate,
  route(async (request, response) => {
    await connectMongo();
    const userId = (request as AuthenticatedRequest).authUser!.id;
    const history = await LandParcelSearch.find({ userId })
      .sort({ searchedAt: -1 })
      .limit(100)
      .lean();
    return response.json({ history });
  }),
);
router.get(
  "/:parcelId/map-layers",
  authenticate,
  route(async (request, response) => {
    await connectMongo();
    const userId = (request as AuthenticatedRequest).authUser!.id;
    const parcelId = Array.isArray(request.params["parcelId"])
      ? request.params["parcelId"][0]
      : request.params["parcelId"];
    const report = await LandIntelligenceReport.findOne({ userId, parcelId })
      .sort({ createdAt: -1 })
      .lean();
    if (!report) return response.status(404).json({ error: "Saved parcel analysis not found." });
    return response.json({
      boundary: report.boundary,
      coordinates: report.coordinates,
      layers: {
        flood: (report.analyses as Record<string, unknown>)?.["flood"],
        zoning: (report.analyses as Record<string, unknown>)?.["parcel"],
      },
    });
  }),
);
router.get(
  "/:parcelId",
  authenticate,
  route(async (request, response) => {
    await connectMongo();
    const userId = (request as AuthenticatedRequest).authUser!.id;
    const parcelId = Array.isArray(request.params["parcelId"])
      ? request.params["parcelId"][0]
      : request.params["parcelId"];
    const report = await LandIntelligenceReport.findOne({ userId, parcelId })
      .sort({ createdAt: -1 })
      .lean();
    return report
      ? response.json({ ...report, reportId: String(report._id) })
      : response.status(404).json({ error: "Saved parcel report not found." });
  }),
);

export const landIntelligenceRouter = router;
