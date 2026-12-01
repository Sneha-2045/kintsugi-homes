import { n as tranchiProperties, r as usListings, t as apifyForeclosures } from "./tranchi-properties-BBxbNZmr.mjs";
import { a as PropertyModel, u as connectMongo } from "./mongo-CrqWhViK.mjs";
import { a as getUsStateCode, n as getApifyRentalCities, r as getApifyRentalInventory, t as getApifyRentalById } from "./us-states-BxZD4mdC.mjs";
import { l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { t as createServerRpc } from "./createServerRpc-CxD4EZ5P.mjs";
import { n as locationSlug, r as stateSlug } from "./real-estate-locations-Mi9SCLvm.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/rental-seo.functions-BRBqm7vO.js
var staticListings = [
	...apifyForeclosures,
	...usListings.filter((listing) => listing.sourceUrl && (listing.isTranchi || listing.lastCheckedAt)),
	...tranchiProperties.filter((listing) => listing.sourceDetails?.["isActive"] !== "0")
];
function locationKey(city, state) {
	return `${state}/${locationSlug(city)}`;
}
async function loadLocationDirectory() {
	const groups = /* @__PURE__ */ new Map();
	const add = (raw, kind) => {
		const city = (raw.city || raw.location?.split(",")[0] || raw.amenity?.split(",")[0] || "").trim().replace(/\s+/g, " ");
		const state = getUsStateCode({
			...raw.state ? { state: raw.state } : {},
			...raw.prefecture ? { prefecture: raw.prefecture } : {}
		});
		if (!city || !state) return;
		const key = locationKey(city, state);
		const group = groups.get(key) ?? {
			city,
			state,
			rent: /* @__PURE__ */ new Set(),
			foreclosure: /* @__PURE__ */ new Set(),
			sale: /* @__PURE__ */ new Set()
		};
		const listingId = raw.sourceListingId || raw.sourcePropertyId || raw.id || `${key}:${group.rent.size + group.foreclosure.size + group.sale.size}`;
		group[kind ?? (raw.listingType === "rent" ? "rent" : /foreclos|auction|tax lien|reo|bank.?owned/i.test(`${raw.foreclosureStatus ?? ""} ${raw.dealCategory ?? ""} ${(raw.tags ?? []).join(" ")}`) ? "foreclosure" : "sale")].add(listingId);
		groups.set(key, group);
	};
	const rentalLabels = await getApifyRentalCities().catch(() => []);
	for (const label of rentalLabels) {
		const [city, state] = label.split(",").map((part) => part.trim());
		if (city && state) add({
			city,
			state
		}, "rent");
	}
	for (const listing of staticListings) add(listing);
	try {
		await connectMongo();
		const records = await PropertyModel.find({
			country: "United States",
			status: { $in: ["published", "active"] },
			city: {
				$type: "string",
				$ne: ""
			}
		}).select("city state prefecture sourceListingId listingType foreclosureStatus").limit(5e4).lean();
		for (const record of records) add(record);
	} catch {}
	return [...groups.values()].map((group) => ({
		city: group.city,
		state: group.state,
		stateSlug: stateSlug(group.state),
		citySlug: locationSlug(group.city),
		rentalCount: group.rent.size,
		foreclosureCount: group.foreclosure.size,
		saleCount: group.sale.size
	})).filter((location) => location.citySlug).sort((a, b) => a.state.localeCompare(b.state) || a.city.localeCompare(b.city));
}
var LOCATION_DIRECTORY_CACHE_MS = 9e5;
var locationDirectoryCache;
var locationDirectoryPending;
async function buildLocationDirectory() {
	if (locationDirectoryCache && locationDirectoryCache.expiresAt > Date.now()) return locationDirectoryCache.items;
	if (!locationDirectoryPending) locationDirectoryPending = loadLocationDirectory().then((items) => {
		locationDirectoryCache = {
			items,
			expiresAt: Date.now() + LOCATION_DIRECTORY_CACHE_MS
		};
		return items;
	}).finally(() => {
		locationDirectoryPending = void 0;
	});
	return locationDirectoryPending;
}
var getUsLocationDirectory_createServerFn_handler = createServerRpc({
	id: "b8958bf96ed205253c2df1ff39a76e9088ea0fbac37afd5216671a4da24007ba",
	name: "getUsLocationDirectory",
	filename: "src/lib/rental-seo.functions.ts"
}, (opts) => getUsLocationDirectory.__executeServer(opts));
var getUsLocationDirectory = createServerFn({ method: "GET" }).handler(getUsLocationDirectory_createServerFn_handler, buildLocationDirectory);
var getRentalLocationPage_createServerFn_handler = createServerRpc({
	id: "0d062706bef3c8d79b5f2930af71eb1353be6073d788578b7a4e8974552f943f",
	name: "getRentalLocationPage",
	filename: "src/lib/rental-seo.functions.ts"
}, (opts) => getRentalLocationPage.__executeServer(opts));
var getRentalLocationPage = createServerFn({ method: "GET" }).validator((data) => data).handler(getRentalLocationPage_createServerFn_handler, async ({ data }) => {
	const location = (await buildLocationDirectory()).find((item) => item.stateSlug === data.state && item.citySlug === data.city);
	if (!location) return null;
	const rentals = await getApifyRentalInventory({
		city: location.city,
		state: location.state
	}).catch(() => []);
	const matches = (record) => locationSlug(record.city || record.location?.split(",")[0] || record.amenity?.split(",")[0] || "") === location.citySlug && getUsStateCode({
		...record.state ? { state: record.state } : {},
		...record.prefecture ? { prefecture: record.prefecture } : {}
	}) === location.state;
	const fixtures = staticListings.filter(matches).map((listing) => {
		const kind = /foreclos|auction|tax lien|reo|bank.?owned/i.test(`${listing.dealCategory ?? ""} ${(listing.tags ?? []).join(" ")}`) ? "foreclosure" : "sale";
		return {
			id: listing.id,
			title: listing.title,
			href: `/property/${encodeURIComponent(listing.id)}`,
			kind,
			...listing.priceUsd > 0 ? { price: listing.priceUsd } : {},
			...listing.images[0] ? { image: listing.images[0] } : {},
			...listing.address ? { address: listing.address } : {},
			...listing.bedrooms != null ? { bedrooms: listing.bedrooms } : {},
			...listing.bathrooms != null ? { bathrooms: listing.bathrooms } : {},
			source: listing.isTranchi ? "Tranchi" : "US property feed"
		};
	});
	let databaseItems = [];
	try {
		await connectMongo();
		const cityRegex = new RegExp(`^${location.city.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
		databaseItems = (await PropertyModel.find({
			country: "United States",
			status: { $in: ["published", "active"] },
			city: cityRegex
		}).select("_id sourceListingId title address city state price bedrooms bathrooms propertyType listingType foreclosureStatus source images").sort({ updatedAt: -1 }).limit(200).lean()).filter(matches).map((record) => {
			const kind = record.listingType === "rent" ? "rent" : /foreclos|auction|tax.?lien|reo|bank.?owned/i.test(`${record.foreclosureStatus ?? ""} ${record.propertyType ?? ""}`) ? "foreclosure" : "sale";
			const firstImage = Array.isArray(record.images) ? record.images[0] : void 0;
			const image = typeof firstImage === "string" ? firstImage : firstImage && typeof firstImage === "object" && "url" in firstImage ? firstImage.url : void 0;
			return {
				id: String(record._id),
				title: record.title,
				href: `/property/${encodeURIComponent(String(record._id))}`,
				kind,
				...record.price != null && record.price > 0 ? { price: record.price } : {},
				...typeof image === "string" ? { image } : {},
				...record.address ? { address: record.address } : {},
				...record.bedrooms != null ? { bedrooms: record.bedrooms } : {},
				...record.bathrooms != null ? { bathrooms: record.bathrooms } : {},
				...record.source ? { source: record.source } : {}
			};
		});
	} catch {}
	const rentalItems = rentals.map((listing) => ({
		id: listing.zpid,
		title: listing.buildingName || listing.addressLine1 || listing.address || `${location.city} rental home`,
		href: `/rentals/${encodeURIComponent(listing.zpid)}`,
		kind: "rent",
		...(listing.monthlyRent ?? listing.minRent ?? listing.price) != null ? { price: listing.monthlyRent ?? listing.minRent ?? listing.price } : {},
		...listing.imgSrc ? { image: listing.imgSrc } : {},
		...listing.address ? { address: listing.address } : {},
		...listing.beds != null ? { bedrooms: listing.beds } : {},
		...listing.bathrooms != null ? { bathrooms: listing.bathrooms } : {},
		source: listing.source ?? "Rental feed"
	}));
	const unique = /* @__PURE__ */ new Map();
	for (const item of [
		...fixtures,
		...databaseItems,
		...rentalItems
	]) unique.set(`${item.kind}:${item.id}`, item);
	return {
		location,
		items: [...unique.values()]
	};
});
var getRentalDetailForPage_createServerFn_handler = createServerRpc({
	id: "c6bb433626f6c6cbcd0fd9b55b883102e9092118012e23ed60d6b09153cbc6e6",
	name: "getRentalDetailForPage",
	filename: "src/lib/rental-seo.functions.ts"
}, (opts) => getRentalDetailForPage.__executeServer(opts));
var getRentalDetailForPage = createServerFn({ method: "GET" }).validator((data) => {
	if (!/^[A-Za-z0-9_-]{1,100}$/.test(data.id)) throw new Error("Invalid rental ID.");
	return data;
}).handler(getRentalDetailForPage_createServerFn_handler, async ({ data }) => getApifyRentalById(data.id).catch(() => null));
//#endregion
export { getRentalDetailForPage_createServerFn_handler, getRentalLocationPage_createServerFn_handler, getUsLocationDirectory_createServerFn_handler };
