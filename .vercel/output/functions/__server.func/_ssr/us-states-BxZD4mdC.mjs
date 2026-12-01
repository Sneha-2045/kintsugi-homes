import { t as ApifyClient } from "../_libs/apify-client+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/us-states-BxZD4mdC.js
var DATASET_ID = "bZhSt4i1bdfnniiaV";
var APIFY_API = "https://api.apify.com/v2";
var PAGE_SIZE = 20;
var DATASET_PAGE_SIZE = 1e3;
var APIFY_TIMEOUT_MS = 15e3;
var CACHE_MS = 9e5;
var RENTAL_ACTOR_ID = process.env["APIFY_RENTAL_ACTOR_ID"]?.trim() || "themineworks/zillow-rental-listings";
var RENTAL_SEARCH_TIMEOUT_MS = 18e4;
var RENTAL_SEARCH_CACHE_MS = 9e5;
var RENTAL_SEARCH_MAX_CACHE_ENTRIES = 50;
var STATE_ORDER = "CA TX FL NY WA IL GA AZ CO NV NC NJ MA TN OR VA PA MI OH AL AK AR CT DE HI ID IN IA KS KY LA ME MD MN MS MO MT NE NH NM ND OK RI SC SD UT VT WV WI WY".split(" ");
var US_STATE_CODES = new Set(STATE_ORDER);
var STATE_NAME_TO_CODE = {
	alabama: "AL",
	alaska: "AK",
	arizona: "AZ",
	arkansas: "AR",
	california: "CA",
	colorado: "CO",
	connecticut: "CT",
	delaware: "DE",
	florida: "FL",
	georgia: "GA",
	hawaii: "HI",
	idaho: "ID",
	illinois: "IL",
	indiana: "IN",
	iowa: "IA",
	kansas: "KS",
	kentucky: "KY",
	louisiana: "LA",
	maine: "ME",
	maryland: "MD",
	massachusetts: "MA",
	michigan: "MI",
	minnesota: "MN",
	mississippi: "MS",
	missouri: "MO",
	montana: "MT",
	nebraska: "NE",
	nevada: "NV",
	"new hampshire": "NH",
	"new jersey": "NJ",
	"new mexico": "NM",
	"new york": "NY",
	"north carolina": "NC",
	"north dakota": "ND",
	ohio: "OH",
	oklahoma: "OK",
	oregon: "OR",
	pennsylvania: "PA",
	"rhode island": "RI",
	"south carolina": "SC",
	"south dakota": "SD",
	tennessee: "TN",
	texas: "TX",
	utah: "UT",
	vermont: "VT",
	virginia: "VA",
	washington: "WA",
	"west virginia": "WV",
	wisconsin: "WI",
	wyoming: "WY"
};
var ApifyRentalError = class extends Error {
	status;
	constructor(status, message) {
		super(message);
		this.status = status;
		this.name = "ApifyRentalError";
	}
};
var cachedListings;
var cacheExpiresAt = 0;
var pendingRequest;
function parseListings(value) {
	if (!Array.isArray(value)) throw new ApifyRentalError(502, "Apify returned an unexpected rentals dataset.");
	const unique = /* @__PURE__ */ new Map();
	for (const valueItem of value) {
		if (!valueItem || typeof valueItem !== "object") continue;
		const item = valueItem;
		const zpid = typeof item["zpid"] === "string" ? item["zpid"].trim() : typeof item["id"] === "string" ? item["id"].trim() : "";
		const state = typeof item["state"] === "string" ? item["state"] : "";
		const city = typeof item["city"] === "string" ? item["city"] : "";
		const imgSrc = typeof item["imgSrc"] === "string" ? item["imgSrc"] : "";
		if (!zpid || !city || !/^[A-Z]{2}$/i.test(state) || item["statusType"] !== "FOR_RENT") continue;
		let safeImage = "";
		if (imgSrc) try {
			const photoUrl = new URL(imgSrc);
			if (photoUrl.protocol === "https:") safeImage = photoUrl.toString();
		} catch {
			safeImage = "";
		}
		unique.set(zpid, {
			zpid,
			city,
			state: state.toUpperCase(),
			imgSrc: safeImage,
			...typeof item["address"] === "string" ? { address: item["address"] } : {},
			...typeof item["addressLine1"] === "string" ? { addressLine1: item["addressLine1"] } : {},
			...typeof item["zipCode"] === "string" ? { zipCode: item["zipCode"] } : {},
			...typeof item["price"] === "number" ? { price: item["price"] } : {},
			...typeof item["priceLabel"] === "string" ? { priceLabel: item["priceLabel"] } : {},
			...typeof item["beds"] === "number" ? { beds: item["beds"] } : {},
			...typeof item["bathrooms"] === "number" ? { bathrooms: item["bathrooms"] } : typeof item["baths"] === "number" ? { bathrooms: item["baths"] } : {},
			...typeof item["propertyType"] === "string" ? { propertyType: item["propertyType"] } : {},
			...typeof item["statusType"] === "string" ? { statusType: item["statusType"] } : {},
			...typeof item["statusText"] === "string" ? { statusText: item["statusText"] } : {},
			...typeof item["buildingName"] === "string" ? { buildingName: item["buildingName"] } : {},
			...typeof item["detailUrl"] === "string" ? { detailUrl: item["detailUrl"] } : {},
			...typeof item["description"] === "string" ? { description: item["description"] } : {},
			source: typeof item["source"] === "string" && item["source"].trim() ? item["source"] : "Zillow via Apify",
			...typeof item["sourceUrl"] === "string" ? { sourceUrl: item["sourceUrl"] } : {},
			...typeof item["monthlyRent"] === "number" ? { monthlyRent: item["monthlyRent"] } : {},
			...typeof item["minRent"] === "number" ? { minRent: item["minRent"] } : {},
			...typeof item["maxRent"] === "number" ? { maxRent: item["maxRent"] } : {},
			...typeof item["availableUnits"] === "number" ? { availableUnits: item["availableUnits"] } : {},
			...typeof item["sqft"] === "number" ? { sqft: item["sqft"] } : {},
			...typeof item["latitude"] === "number" ? { latitude: item["latitude"] } : {},
			...typeof item["longitude"] === "number" ? { longitude: item["longitude"] } : {},
			...typeof item["availableFrom"] === "string" ? { availableDate: item["availableFrom"] } : typeof item["availableDate"] === "string" ? { availableDate: item["availableDate"] } : {},
			...typeof item["isBuilding"] === "boolean" ? { isBuilding: item["isBuilding"] } : {},
			sourceName: "Zillow via Apify"
		});
	}
	const groups = /* @__PURE__ */ new Map();
	for (const listing of unique.values()) {
		const group = groups.get(listing.state) ?? [];
		group.push(listing);
		groups.set(listing.state, group);
	}
	const orderedStates = [...STATE_ORDER.filter((state) => groups.has(state)), ...[...groups.keys()].filter((state) => !STATE_ORDER.includes(state)).sort()];
	const mixed = [];
	for (let index = 0; index < Math.max(0, ...[...groups.values()].map((group) => group.length)); index += 1) for (const state of orderedStates) {
		const listing = groups.get(state)?.[index];
		if (listing) mixed.push(listing);
	}
	return mixed;
}
async function fetchDatasetPage(offset) {
	const token = process.env["APIFY_TOKEN"]?.trim();
	if (!token) throw new ApifyRentalError(503, "Apify rentals are not configured on this server.");
	let response;
	try {
		response = await fetch(`${APIFY_API}/datasets/${DATASET_ID}/items?clean=true&format=json&limit=${DATASET_PAGE_SIZE}&offset=${offset}`, {
			headers: {
				Authorization: `Bearer ${token}`,
				Accept: "application/json"
			},
			signal: AbortSignal.timeout(APIFY_TIMEOUT_MS)
		});
	} catch {
		throw new ApifyRentalError(503, "Apify rentals are temporarily unavailable.");
	}
	if (!response.ok) throw new ApifyRentalError(503, "Apify rentals are temporarily unavailable.");
	let value;
	try {
		value = await response.json();
	} catch {
		throw new ApifyRentalError(502, "Apify returned unreadable rental data.");
	}
	if (!Array.isArray(value)) throw new ApifyRentalError(502, "Apify returned an unexpected rentals dataset.");
	const rawTotal = Number(response.headers.get("X-Apify-Pagination-Total"));
	return {
		items: value,
		total: Number.isFinite(rawTotal) && rawTotal >= 0 ? rawTotal : null
	};
}
async function fetchListings() {
	const first = await fetchDatasetPage(0);
	const rawItems = [...first.items];
	let offset = first.items.length;
	const expectedTotal = first.total;
	while (first.items.length === DATASET_PAGE_SIZE && (expectedTotal === null || offset < expectedTotal)) {
		const page = await fetchDatasetPage(offset);
		if (page.items.length === 0) break;
		rawItems.push(...page.items);
		offset += page.items.length;
		if (page.items.length < DATASET_PAGE_SIZE) break;
	}
	return parseListings(rawItems);
}
function normalized(value) {
	return value?.trim().toLowerCase() ?? "";
}
function rentAmount(listing) {
	return listing.monthlyRent ?? listing.minRent ?? listing.price;
}
function propertyTypeMatches(listingType, filterType) {
	const value = normalized(listingType);
	const type = normalized(filterType);
	if (!value || !type) return !type;
	return ({
		apartment: ["apartment", "apt"],
		house: [
			"house",
			"single family",
			"single-family",
			"home"
		],
		condo: ["condo", "condominium"],
		townhouse: [
			"townhouse",
			"townhome",
			"town home"
		],
		studio: ["studio"],
		duplex: ["duplex"],
		"single-family home": [
			"single family",
			"single-family",
			"house"
		],
		"shared accommodation": [
			"shared",
			"room",
			"roommate"
		]
	}[type] ?? [type]).some((alias) => value.includes(alias));
}
function filterListings(listings, filters) {
	const q = normalized(filters.q);
	const city = normalized(filters.city);
	const zipCode = normalized(filters.zipCode);
	const neighborhood = normalized(filters.neighborhood);
	const filtered = listings.filter((listing) => {
		const amount = rentAmount(listing);
		const address = normalized(`${listing.address ?? ""} ${listing.addressLine1 ?? ""} ${listing.buildingName ?? ""}`);
		const fullLocation = normalized(`${listing.city} ${listing.state} ${listing.zipCode ?? ""} ${address}`);
		if (q && STATE_NAME_TO_CODE[q] && listing.state !== STATE_NAME_TO_CODE[q]) return false;
		if (q && !STATE_NAME_TO_CODE[q]) {
			if (!q.split(/[\s,]+/).filter(Boolean).every((token) => {
				const tokenLower = token.toLowerCase();
				const stateCode = STATE_NAME_TO_CODE[tokenLower] ?? (US_STATE_CODES.has(token.toUpperCase()) ? token.toUpperCase() : void 0);
				return fullLocation.includes(tokenLower) || stateCode != null && listing.state === stateCode;
			})) return false;
		}
		if (filters.state && listing.state !== filters.state) return false;
		if (city && !normalized(listing.city).includes(city)) return false;
		if (zipCode && !normalized(listing.zipCode).startsWith(zipCode)) return false;
		if (neighborhood && !address.includes(neighborhood)) return false;
		if (!propertyTypeMatches(listing.propertyType, filters.type ?? "")) return false;
		if (filters.studio && !(normalized(listing.propertyType).includes("studio") || listing.beds === 0)) return false;
		if (filters.beds !== void 0 && (listing.beds === void 0 || listing.beds < filters.beds)) return false;
		if (filters.bathrooms !== void 0 && (listing.bathrooms === void 0 || listing.bathrooms < filters.bathrooms)) return false;
		if (filters.minRent !== void 0 && (amount === void 0 || amount < filters.minRent)) return false;
		if (filters.maxRent !== void 0 && (amount === void 0 || amount > filters.maxRent)) return false;
		return true;
	});
	switch (filters.sort) {
		case "price-asc":
			filtered.sort((a, b) => (rentAmount(a) ?? Number.POSITIVE_INFINITY) - (rentAmount(b) ?? Number.POSITIVE_INFINITY));
			break;
		case "price-desc":
			filtered.sort((a, b) => (rentAmount(b) ?? Number.NEGATIVE_INFINITY) - (rentAmount(a) ?? Number.NEGATIVE_INFINITY));
			break;
		case "beds-desc": filtered.sort((a, b) => (b.beds ?? Number.NEGATIVE_INFINITY) - (a.beds ?? Number.NEGATIVE_INFINITY));
	}
	return filtered;
}
async function getListings() {
	if (cachedListings && cacheExpiresAt > Date.now()) return cachedListings;
	if (!pendingRequest) pendingRequest = fetchListings().then((listings) => {
		cachedListings = listings;
		cacheExpiresAt = Date.now() + CACHE_MS;
		return listings;
	}).finally(() => {
		pendingRequest = void 0;
	});
	return pendingRequest;
}
async function getApifyRentals(offset = 0, filters = {}) {
	if (!Number.isSafeInteger(offset) || offset < 0 || offset % PAGE_SIZE !== 0) throw new ApifyRentalError(400, "Invalid rental page.");
	const listings = await getListings();
	const matchingListings = filterListings(listings, filters);
	const page = matchingListings.slice(offset, offset + PAGE_SIZE);
	const stateCounts = {};
	for (const listing of listings) stateCounts[listing.state] = (stateCounts[listing.state] ?? 0) + 1;
	return {
		listings: page,
		offset,
		limit: PAGE_SIZE,
		totalCount: matchingListings.length,
		hasMore: offset + page.length < matchingListings.length,
		stateCounts,
		statesResponded: Object.keys(stateCounts)
	};
}
/** Load a bounded full inventory in one pass for server-rendered reports and sitemap builds. */
async function getApifyRentalInventory(filters = {}) {
	return filterListings(await getListings(), filters).slice(0, 5e4);
}
/** Return only city/state pairs present in the verified rental feed or completed searches. */
async function getApifyRentalCities() {
	const knownListings = [...await getListings(), ...[...locationSearchCache.values()].filter((entry) => entry.expiresAt > Date.now()).flatMap((entry) => entry.result.listings)];
	const locations = /* @__PURE__ */ new Map();
	for (const listing of knownListings) {
		const city = listing.city.trim().replace(/\s+/g, " ");
		const state = listing.state.trim().toUpperCase();
		if (!city || !/^[A-Z]{2}$/.test(state)) continue;
		const label = `${city}, ${state}`;
		locations.set(label.toLocaleLowerCase("en-US"), label);
	}
	return [...locations.values()].sort((a, b) => a.localeCompare(b, "en-US", { sensitivity: "base" }));
}
var locationSearchCache = /* @__PURE__ */ new Map();
var locationSearchPending = /* @__PURE__ */ new Map();
var locationSearchFailures = /* @__PURE__ */ new Map();
function actorRentalType(type) {
	switch (normalized(type)) {
		case "apartment":
		case "apt": return "APARTMENT";
		case "house":
		case "single family":
		case "single-family home": return "HOUSE";
		case "townhouse":
		case "townhome": return "TOWNHOUSE";
		case "condo":
		case "condominium": return "CONDO";
		default: return;
	}
}
function configuredMaxItems() {
	const raw = Number(process.env["APIFY_RENTAL_MAX_ITEMS"] ?? 1e3);
	return Number.isInteger(raw) && raw >= 1 && raw <= 2e3 ? raw : 1e3;
}
function rentalSearchCacheKey(location, filters, maxItems) {
	return JSON.stringify({
		location: normalized(location).replace(/\s+/g, " "),
		minRent: filters.minRent ?? null,
		maxRent: filters.maxRent ?? null,
		beds: filters.beds ?? null,
		bathrooms: filters.bathrooms ?? null,
		type: actorRentalType(filters.type) ?? null,
		q: normalized(filters.q),
		state: normalized(filters.state),
		city: normalized(filters.city),
		zipCode: normalized(filters.zipCode),
		neighborhood: normalized(filters.neighborhood),
		studio: Boolean(filters.studio),
		availability: normalized(filters.availability),
		furnished: filters.furnished ?? null,
		amenities: [...filters.amenities ?? []].map(normalized).sort(),
		leaseDuration: normalized(filters.leaseDuration),
		maxItems
	});
}
async function runLocationRentalSearch(location, filters, maxItems) {
	const token = process.env["APIFY_TOKEN"]?.trim();
	if (!token) throw new ApifyRentalError(503, "Apify rentals are not configured on this server.");
	const client = new ApifyClient({
		token,
		maxRetries: 3,
		timeoutSecs: 45
	});
	const input = {
		location,
		maxItems,
		monitorMode: false,
		...filters.minRent !== void 0 ? { minRent: filters.minRent } : {},
		...filters.maxRent !== void 0 ? { maxRent: filters.maxRent } : {},
		...filters.beds !== void 0 ? { minBeds: filters.beds } : {},
		...filters.bathrooms !== void 0 ? { minBaths: filters.bathrooms } : {},
		...actorRentalType(filters.type) ? { rentalType: actorRentalType(filters.type) } : {}
	};
	const run = await client.actor(RENTAL_ACTOR_ID).start(input, {
		timeout: Math.ceil(RENTAL_SEARCH_TIMEOUT_MS / 1e3),
		maxTotalChargeUsd: 10,
		waitForFinish: 20
	});
	const deadline = Date.now() + RENTAL_SEARCH_TIMEOUT_MS;
	let completed = run;
	while (["READY", "RUNNING"].includes(completed.status) && Date.now() < deadline) completed = await client.run(run.id).waitForFinish({ waitSecs: 30 });
	if (completed.status !== "SUCCEEDED") throw new ApifyRentalError(503, "Apify could not complete this rental search.");
	const datasetId = (await client.run(run.id).get())?.defaultDatasetId ?? completed.defaultDatasetId ?? run.defaultDatasetId;
	if (!datasetId) throw new ApifyRentalError(502, "Apify did not return a rentals dataset.");
	const dataset = client.dataset(datasetId);
	let info = await dataset.get();
	for (let attempt = 0; attempt < 4 && (info?.itemCount ?? 0) === 0; attempt += 1) {
		await new Promise((resolve) => setTimeout(resolve, 500 * (attempt + 1)));
		info = await dataset.get();
	}
	const maximumDatasetItems = maxItems + 20;
	const totalItems = Math.min(info?.itemCount ?? 0, maximumDatasetItems);
	const rawItems = [];
	for (let offset = 0; offset < totalItems; offset += 500) {
		const page = await dataset.listItems({
			offset,
			limit: Math.min(500, totalItems - offset),
			clean: true
		});
		rawItems.push(...page.items);
		if (!page.items.length) break;
	}
	const summary = rawItems.find((item) => item["_type"] === "summary");
	return {
		listings: filterListings(parseListings(rawItems), filters),
		...typeof summary?.["total_available"] === "number" ? { totalAvailable: summary["total_available"] } : {},
		...typeof summary?.["total_scraped"] === "number" ? { totalScraped: summary["total_scraped"] } : {},
		...typeof summary?.["charged_for"] === "number" ? { chargedFor: summary["charged_for"] } : {},
		...typeof summary?.["pages_fetched"] === "number" ? { pagesFetched: summary["pages_fetched"] } : {},
		...typeof summary?.["stop_reason"] === "string" ? { stopReason: summary["stop_reason"] } : {}
	};
}
async function searchApifyRentalsByLocation(location, filters = {}) {
	const cleanLocation = location.trim().slice(0, 120);
	if (!cleanLocation) return { listings: [] };
	const maxItems = configuredMaxItems();
	const key = rentalSearchCacheKey(cleanLocation, filters, maxItems);
	const cached = locationSearchCache.get(key);
	if (cached && cached.expiresAt > Date.now()) return cached.result;
	let pending = locationSearchPending.get(key);
	if (!pending) {
		pending = runLocationRentalSearch(cleanLocation, filters, maxItems).then((result) => {
			if (locationSearchCache.size >= RENTAL_SEARCH_MAX_CACHE_ENTRIES) {
				const oldest = locationSearchCache.keys().next().value;
				if (oldest) locationSearchCache.delete(oldest);
			}
			locationSearchCache.set(key, {
				expiresAt: Date.now() + RENTAL_SEARCH_CACHE_MS,
				result
			});
			return result;
		}).finally(() => locationSearchPending.delete(key));
		locationSearchPending.set(key, pending);
	}
	return pending;
}
/** Start a paid location search without holding the listings request open. */
function requestApifyRentalsByLocation(location, filters = {}) {
	const cleanLocation = location.trim().slice(0, 120);
	if (!cleanLocation) return { status: "unavailable" };
	const key = rentalSearchCacheKey(cleanLocation, filters, configuredMaxItems());
	const cached = locationSearchCache.get(key);
	if (cached && cached.expiresAt > Date.now()) return {
		status: "ready",
		result: cached.result
	};
	if (locationSearchFailures.get(key) > Date.now()) return { status: "unavailable" };
	if (!locationSearchPending.has(key)) searchApifyRentalsByLocation(cleanLocation, filters).catch((error) => {
		locationSearchFailures.set(key, Date.now() + 3e4);
		const token = process.env["APIFY_TOKEN"]?.trim();
		const message = error instanceof Error ? error.message : "Unknown Apify error";
		console.error("[rentals] Apify location search failed; retaining matching stored rentals.", {
			name: error instanceof Error ? error.name : "UnknownError",
			message: (token ? message.replaceAll(token, "[redacted]") : message).slice(0, 240)
		});
	});
	return { status: "running" };
}
async function getApifyRentalById(id) {
	if (!/^[A-Za-z0-9_-]{1,100}$/.test(id)) return null;
	for (const cached of locationSearchCache.values()) {
		const listing = cached.result.listings.find((item) => item.zpid === id);
		if (listing && cached.expiresAt > Date.now()) return listing;
	}
	return (await getListings()).find((listing) => listing.zpid === id) ?? null;
}
var stateCodes = {
	Alabama: "AL",
	Alaska: "AK",
	Arizona: "AZ",
	Arkansas: "AR",
	California: "CA",
	Colorado: "CO",
	Connecticut: "CT",
	Delaware: "DE",
	Florida: "FL",
	Georgia: "GA",
	Hawaii: "HI",
	Idaho: "ID",
	Illinois: "IL",
	Indiana: "IN",
	Iowa: "IA",
	Kansas: "KS",
	Kentucky: "KY",
	Louisiana: "LA",
	Maine: "ME",
	Maryland: "MD",
	Massachusetts: "MA",
	Michigan: "MI",
	Minnesota: "MN",
	Mississippi: "MS",
	Missouri: "MO",
	Montana: "MT",
	Nebraska: "NE",
	Nevada: "NV",
	"New Hampshire": "NH",
	"New Jersey": "NJ",
	"New Mexico": "NM",
	"New York": "NY",
	"North Carolina": "NC",
	"North Dakota": "ND",
	Ohio: "OH",
	Oklahoma: "OK",
	Oregon: "OR",
	Pennsylvania: "PA",
	"Rhode Island": "RI",
	"South Carolina": "SC",
	"South Dakota": "SD",
	Tennessee: "TN",
	Texas: "TX",
	Utah: "UT",
	Vermont: "VT",
	Virginia: "VA",
	Washington: "WA",
	"West Virginia": "WV",
	Wisconsin: "WI",
	Wyoming: "WY"
};
var stateNames = Object.fromEntries(Object.entries(stateCodes).map(([name, code]) => [code, name]));
function getUsStateCode(listing) {
	const rawState = (listing.state || listing.prefecture || "").trim();
	if (stateNames[rawState.toUpperCase()]) return rawState.toUpperCase();
	return stateCodes[rawState];
}
//#endregion
export { getUsStateCode as a, stateNames as c, getApifyRentals as i, getApifyRentalCities as n, requestApifyRentalsByLocation as o, getApifyRentalInventory as r, stateCodes as s, getApifyRentalById as t };
