import { createServer } from "vite";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const SITE_ORIGIN = "https://rylestate.com";
export const MAX_URLS_PER_SITEMAP = 50_000;

async function readRentalSitemapFallback() {
  try {
    const xml = await readFile(join(process.cwd(), "public", "sitemap-rentals.xml"), "utf8");
    return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].flatMap(([, rawUrl]) => {
      const url = new URL(rawUrl.replaceAll("&amp;", "&"));
      const match = url.origin === SITE_ORIGIN ? url.pathname.match(/^\/rentals\/([A-Za-z0-9_-]{1,100})$/) : null;
      return match ? [{ zpid: decodeURIComponent(match[1]) }] : [];
    });
  } catch {
    return [];
  }
}

export async function loadSitemapData() {
  const server = await createServer({
    configFile: "vite.config.ts",
    mode: "production",
    logLevel: "silent",
    server: { middlewareMode: true, ws: false },
    appType: "custom",
  });

  try {
    const [japanModule, usModule, foreclosureModule, tranchiModule, articleModule, regionModule, prefectureModule, bulkModule, moreModule, rentalModule, statesModule, mongoModule, modelsModule] =
      await Promise.all([
        server.ssrLoadModule("/src/data/properties.ts"),
        server.ssrLoadModule("/src/data/us-listings.ts"),
        server.ssrLoadModule("/src/data/apify-foreclosures.ts"),
        server.ssrLoadModule("/src/data/tranchi-properties.ts"),
        server.ssrLoadModule("/src/data/articles.ts"),
        server.ssrLoadModule("/src/data/regions.ts"),
        server.ssrLoadModule("/src/data/prefectures.ts"),
        server.ssrLoadModule("/src/data/bulk-listings.ts"),
        server.ssrLoadModule("/src/data/more-properties.ts"),
        server.ssrLoadModule("/src/lib/apify-rentals.server.ts"),
        server.ssrLoadModule("/src/lib/us-states.ts"),
        server.ssrLoadModule("/src/server/mongo.ts"),
        server.ssrLoadModule("/src/server/models.ts"),
      ]);

    const [rentalResult, databaseResult] = await Promise.allSettled([
      rentalModule.getApifyRentalInventory(),
      (async () => {
        await mongoModule.connectMongo();
        return modelsModule.PropertyModel.find({
          country: "United States",
          status: { $in: ["published", "active"] },
          city: { $type: "string", $ne: "" },
          state: { $type: "string", $ne: "" },
        }).select("city state listingType foreclosureStatus sourceListingId updatedAt").limit(50_000).lean();
      })(),
    ]);
    const rentals = rentalResult.status === "fulfilled" ? rentalResult.value : [];
    const databaseProperties = databaseResult.status === "fulfilled" ? databaseResult.value : [];
    if (rentalResult.status === "rejected")
      console.warn("Could not load the live rental feed for sitemap generation:", rentalResult.reason instanceof Error ? rentalResult.reason.message : rentalResult.reason);
    if (databaseResult.status === "rejected")
      console.warn("Could not load active MongoDB listings for sitemap generation; continuing with feed data.");

    const rentalSitemapFallback = await readRentalSitemapFallback();
    return {
      japanProperties: japanModule.properties,
      usProperties: usModule.usListings,
      foreclosureProperties: foreclosureModule.apifyForeclosures,
      tranchiProperties: tranchiModule.tranchiProperties,
      databaseProperties,
      articles: articleModule.articles,
      regions: regionModule.regions,
      prefectures: prefectureModule.prefectures,
      categories: japanModule.propertyCategories,
      demoJapanPropertyIds: new Set([
        ...bulkModule.bulkListings.map((property) => property.id),
        ...moreModule.moreProperties.map((property) => property.id),
      ]),
      rentals,
      rentalSitemapFallback,
      stateNames: statesModule.stateNames,
    };
  } finally {
    await server.close();
  }
}

function lastModified(record) {
  const value = record.updated_at ?? record.updatedAt ?? record.lastModified;
  if (typeof value !== "string" || !Number.isFinite(Date.parse(value))) return undefined;
  return new Date(value).toISOString().slice(0, 10);
}

function uniqueEntries(entries) {
  const seen = new Set();
  return entries.filter((entry) => {
    if (!entry.path || seen.has(entry.path)) return false;
    seen.add(entry.path);
    return true;
  });
}

export function buildSitemapGroups(data) {
  const staticPages = [
    "/",
    "/japan-properties",
    "/us-properties",
    "/property-intelligence",
    "/search",
    "/map",
    "/consult",
    "/rental-market-report",
  ].map((path) => ({ path }));

  const categories = data.categories
    .filter((category) => category.count > 0 && category.slug)
    .map((category) => ({ path: `/category/${encodeURIComponent(category.slug)}` }));

  const detailIds = new Set();
  const propertyEntries = (properties) =>
    properties.flatMap((property) => {
      const id = property?.id;
      if (
        typeof id !== "string" ||
        !id.trim() ||
        /[/?#]/.test(id) ||
        detailIds.has(id)
      ) {
        return [];
      }
      detailIds.add(id);
      return [
        {
          path: `/property/${encodeURIComponent(id)}`,
          lastmod: lastModified(property),
        },
      ];
    });

  // The Japan inventory currently consists of featured samples plus generated/demo data.
  // Only source-backed, non-demo Japan records can enter the sitemap when live records exist.
  const japanProperties = propertyEntries(
    data.japanProperties.filter(
      (property) => property.sourceUrl && !data.demoJapanPropertyIds.has(property.id),
    ),
  );
  const usProperties = propertyEntries(
    [...data.usProperties, ...data.foreclosureProperties, ...data.tranchiProperties].filter(
      (property) => property.isTranchi || (property.sourceUrl && property.lastCheckedAt),
    ),
  );

  const databasePropertyEntries = propertyEntries((data.databaseProperties ?? []).map((property) => ({
    id: String(property._id),
    ...(property.updatedAt
      ? { updatedAt: property.updatedAt instanceof Date ? property.updatedAt.toISOString() : property.updatedAt }
      : {}),
  })));

  const allLocationProperties = [
    ...data.usProperties,
    ...data.foreclosureProperties,
    ...data.tranchiProperties,
    ...(data.databaseProperties ?? []),
  ];

  const locations = [
    ...data.regions
      .filter((region) => region.count > 0 && region.slug)
      .map((region) => ({ path: `/region/${encodeURIComponent(region.slug)}` })),
    ...data.prefectures
      .filter((prefecture) => prefecture.count > 0 && prefecture.slug)
      .map((prefecture) => ({ path: `/prefecture/${encodeURIComponent(prefecture.slug)}` })),
  ];

  const groups = [
    { name: "pages", entries: uniqueEntries([...staticPages, ...categories]) },
    { name: "japan-properties", entries: uniqueEntries(japanProperties) },
    { name: "us-properties", entries: uniqueEntries([...usProperties, ...databasePropertyEntries]) },
    {
      name: "rentals",
      entries: uniqueEntries([...data.rentals, ...(data.rentalSitemapFallback ?? [])].flatMap((rental) => {
        if (!rental.zpid || !/^[A-Za-z0-9_-]{1,100}$/.test(rental.zpid)) return [];
        const path = `/rentals/${encodeURIComponent(rental.zpid)}`;
        return [{ path, lastmod: lastModified(rental) }];
      })),
    },
    { name: "japan-locations", entries: uniqueEntries(locations) },
    {
      name: "locations",
      entries: uniqueEntries([...new Map([...data.rentals, ...allLocationProperties].flatMap((listing) => {
        const city = String(listing.city ?? listing.location?.split(",")[0] ?? "").trim().replace(/\s+/g, " ");
        const rawState = String(listing.state ?? listing.prefecture ?? "").trim();
        const stateCode = /^[A-Z]{2}$/i.test(rawState)
          ? rawState.toUpperCase()
          : Object.entries(data.stateNames).find(([, name]) => name.toLowerCase() === rawState.toLowerCase())?.[0];
        const slug = (value) => value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        if (!city || !stateCode) return [];
        const stateName = data.stateNames[stateCode] ?? stateCode;
        const path = `/real-estate/${slug(stateName)}/${slug(city)}`;
        return [[path, { path }]];
      })).values()]),
    },
    {
      name: "articles",
      entries: data.articles.length > 0 ? [{ path: "/articles" }] : [],
    },
  ].filter((group) => group.entries.length > 0);

  const seenPaths = new Set();
  for (const group of groups) {
    group.entries = group.entries.filter((entry) => {
      if (seenPaths.has(entry.path)) return false;
      seenPaths.add(entry.path);
      return true;
    });
  }

  return groups.filter((group) => group.entries.length > 0);
}
