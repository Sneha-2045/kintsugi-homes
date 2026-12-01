import { o as __toESM } from "../_runtime.mjs";
import { t as require_mongoose } from "../_libs/mongoose+mpath+mquery+sift.mjs";
import { a as PropertyModel, c as SavedSearchMatch, s as SavedSearchEvent, u as connectMongo } from "./mongo-CrqWhViK.mjs";
import { c as stringType, i as enumType, n as booleanType, o as numberType, s as objectType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/property-service-CvL8TLFP.js
var import_mongoose = /* @__PURE__ */ __toESM(require_mongoose());
objectType({
	city: stringType().trim().min(1).max(80).optional(),
	state: stringType().trim().min(2).max(30).optional(),
	zipCode: stringType().trim().regex(/^\d{5}$/).optional(),
	minPrice: numberType().finite().min(0).max(1e8).optional(),
	maxPrice: numberType().finite().min(0).max(1e8).optional(),
	bedrooms: numberType().int().min(0).max(20).optional(),
	bathrooms: numberType().finite().min(0).max(20).optional(),
	minArea: numberType().finite().min(0).max(2e6).optional(),
	minLandArea: numberType().finite().min(0).max(1e7).optional(),
	propertyType: stringType().trim().min(1).max(60).optional(),
	foreclosureStatus: stringType().trim().min(1).max(80).optional(),
	q: stringType().trim().min(1).max(120).optional(),
	auctionOnly: booleanType().optional(),
	limit: numberType().int().min(1).max(20).optional(),
	offset: numberType().int().min(0).max(5e4).optional(),
	sortBy: enumType([
		"price",
		"auctionDate",
		"bedrooms",
		"area",
		"updatedAt"
	]).optional(),
	sortOrder: enumType(["asc", "desc"]).optional()
});
function finiteCoordinate(value) {
	return typeof value === "number" && Number.isFinite(value) ? value : null;
}
function propertyDto(property) {
	const coordinates = Array.isArray(property.geoPoint?.coordinates) ? property.geoPoint.coordinates : [property.longitude, property.latitude];
	return {
		id: String(property._id),
		sourceId: property.sourceListingId,
		title: property.title,
		price: property.price ?? null,
		currency: property.currency ?? "USD",
		address: property.address ?? null,
		city: property.city ?? null,
		state: property.state ?? null,
		zipCode: property.postalCode ?? null,
		location: [
			property.city,
			property.state,
			property.postalCode
		].filter(Boolean).join(", "),
		propertyType: property.propertyType ?? null,
		bedrooms: property.bedrooms ?? null,
		bathrooms: property.bathrooms ?? null,
		areaSqft: property.buildingArea ?? null,
		landArea: property.landArea ?? null,
		auctionDate: property.auctionDate ? new Date(property.auctionDate).toISOString().slice(0, 10) : null,
		status: property.status ?? null,
		foreclosureStatus: property.foreclosureStatus ?? property.metadata?.foreclosureStatus ?? null,
		description: String(property.description ?? "").slice(0, 5e3),
		images: (property.images ?? []).map((image) => typeof image === "string" ? image : image.url).filter((image) => typeof image === "string" && image.length > 0).slice(0, 5),
		source: property.source,
		sourceUrl: property.sourceUrl ?? null,
		latitude: finiteCoordinate(coordinates[1]),
		longitude: finiteCoordinate(coordinates[0]),
		lastCheckedAt: property.lastCheckedAt ?? null
	};
}
objectType({
	west: numberType().finite().min(-180).max(180),
	south: numberType().finite().min(-90).max(90),
	east: numberType().finite().min(-180).max(180),
	north: numberType().finite().min(-90).max(90),
	minPrice: numberType().finite().min(0).max(1e8).optional(),
	maxPrice: numberType().finite().min(0).max(1e8).optional(),
	propertyType: stringType().trim().min(1).max(60).optional(),
	q: stringType().trim().max(120).optional(),
	limit: numberType().int().min(1).max(5e3).default(1200),
	offset: numberType().int().min(0).max(5e4).default(0)
}).refine((value) => value.south < value.north, { message: "Map bounds must have south below north." }).refine((value) => value.minPrice === void 0 || value.maxPrice === void 0 || value.minPrice <= value.maxPrice, { message: "Minimum price cannot exceed maximum price." });
var IntelligencePageArgs = objectType({
	cursor: stringType().regex(/^[a-f\d]{24}$/i).optional(),
	pageSize: numberType().int().min(1).max(1e3).default(500)
});
/** Lightweight, cursor-paginated US inventory for the map and listings panel. */
async function getIntelligenceInventoryPage(input) {
	const args = IntelligencePageArgs.parse(input);
	await connectMongo();
	const query = {
		country: "United States",
		status: { $ne: "draft" }
	};
	if (args.cursor) query["_id"] = { $gt: new import_mongoose.Types.ObjectId(args.cursor) };
	const projection = [
		"_id",
		"sourceListingId",
		"legacyId",
		"title",
		"price",
		"currency",
		"country",
		"state",
		"city",
		"address",
		"postalCode",
		"location",
		"latitude",
		"longitude",
		"geoPoint",
		"propertyType",
		"foreclosureStatus",
		"listingType",
		"bedrooms",
		"bathrooms",
		"status",
		"auctionDate",
		"lastCheckedAt",
		"source",
		"sourceUrl",
		"images",
		"createdAt",
		"updatedAt",
		"metadata.previousPrice",
		"metadata.listedAt",
		"metadata.dealCategory",
		"metadata.tags",
		"metadata.isInvestment"
	].join(" ");
	const [total, records] = await Promise.all([PropertyModel.countDocuments({
		country: "United States",
		status: { $ne: "draft" }
	}), PropertyModel.find(query).select(projection).sort({ _id: 1 }).limit(args.pageSize + 1).lean()]);
	const hasMore = records.length > args.pageSize;
	if (hasMore) records.pop();
	const properties = records.map((record) => {
		const metadata = record.metadata ?? {};
		const geoCoordinates = Array.isArray(record.geoPoint?.coordinates) ? record.geoPoint.coordinates : [];
		const geoLongitude = geoCoordinates[0];
		const geoLatitude = geoCoordinates[1];
		const storedLatValid = typeof record.latitude === "number" && record.latitude >= -90 && record.latitude <= 90;
		const storedLngValid = typeof record.longitude === "number" && record.longitude >= -180 && record.longitude <= 180;
		const geoLatValid = typeof geoLatitude === "number" && geoLatitude >= -90 && geoLatitude <= 90;
		const geoLngValid = typeof geoLongitude === "number" && geoLongitude >= -180 && geoLongitude <= 180;
		const latitude = storedLatValid && storedLngValid ? record.latitude : geoLatValid && geoLngValid ? geoLatitude : null;
		const longitude = storedLatValid && storedLngValid ? record.longitude : geoLatValid && geoLngValid ? geoLongitude : null;
		return {
			id: String(record._id),
			sourceId: record.sourceListingId,
			legacyId: record.legacyId ?? null,
			title: record.title,
			price: record.price ?? null,
			currency: record.currency ?? "USD",
			country: record.country,
			state: record.state ?? null,
			city: record.city ?? null,
			address: record.address ?? null,
			zipCode: record.postalCode ?? null,
			location: record.location ?? null,
			latitude: typeof latitude === "number" && Number.isFinite(latitude) ? latitude : null,
			longitude: typeof longitude === "number" && Number.isFinite(longitude) ? longitude : null,
			propertyType: record.propertyType ?? null,
			foreclosureStatus: record.foreclosureStatus ?? null,
			listingType: record.listingType ?? null,
			bedrooms: record.bedrooms ?? null,
			bathrooms: record.bathrooms ?? null,
			status: record.status ?? null,
			auctionDate: record.auctionDate ?? null,
			lastCheckedAt: record.lastCheckedAt ?? null,
			source: record.source ?? null,
			sourceUrl: record.sourceUrl ?? null,
			images: (record.images ?? []).map((image) => image.url ?? image.path).filter(Boolean),
			dealCategory: metadata["dealCategory"] ?? null,
			tags: Array.isArray(metadata["tags"]) ? metadata["tags"] : [],
			isInvestment: metadata["isInvestment"] === true,
			createdAt: metadata["listedAt"] ?? null,
			updatedAt: record.updatedAt ?? null,
			recordCreatedAt: record.createdAt ?? null,
			previousPrice: typeof metadata["previousPrice"] === "number" ? metadata["previousPrice"] : null,
			geocodingStatus: record.geocoding?.status ?? null,
			geocodingPrecision: record.geocoding?.precision ?? null
		};
	});
	return {
		properties,
		total,
		geolocatedInPage: properties.reduce((count, property) => count + (property.latitude != null && property.longitude != null ? 1 : 0), 0),
		nextCursor: hasMore ? String(records[records.length - 1]?._id ?? "") : null,
		fetchedAt: (/* @__PURE__ */ new Date()).toISOString()
	};
}
/** Full MongoDB record for the selected map marker. */
async function getIntelligencePropertyDetail(id) {
	if (typeof id !== "string" || id.length < 1 || id.length > 120) throw new Error("Enter a valid property ID.");
	await connectMongo();
	const clauses = [{ legacyId: id }, { sourceListingId: id }];
	if (/^[a-f\d]{24}$/i.test(id)) clauses.push({ _id: new import_mongoose.Types.ObjectId(id) });
	const property = await PropertyModel.findOne({
		$or: clauses,
		country: "United States",
		status: { $ne: "draft" }
	}).lean();
	if (!property) return null;
	const metadata = property.metadata ?? {};
	const coordinates = Array.isArray(property.geoPoint?.coordinates) ? property.geoPoint.coordinates : [];
	const [matches, events] = await Promise.all([SavedSearchMatch.find({
		source: property.source,
		listingId: property.sourceListingId
	}).select("firstSeenAt lastSeenAt updatedAt").sort({ lastSeenAt: -1 }).limit(20).lean(), SavedSearchEvent.find({
		source: property.source,
		listingId: property.sourceListingId
	}).select("eventType createdAt previousValue currentValue").sort({ createdAt: -1 }).limit(20).lean()]);
	return {
		id: String(property._id),
		sourceId: property.sourceListingId,
		title: property.title,
		address: property.address ?? null,
		city: property.city ?? null,
		state: property.state ?? null,
		zipCode: property.postalCode ?? null,
		country: property.country,
		location: property.location ?? null,
		propertyType: property.propertyType ?? null,
		status: property.status ?? null,
		price: property.price ?? null,
		currency: property.currency ?? "USD",
		bedrooms: property.bedrooms ?? null,
		bathrooms: property.bathrooms ?? null,
		buildingArea: property.buildingArea ?? null,
		landArea: property.landArea ?? null,
		yearBuilt: property.yearBuilt ?? null,
		description: property.description ?? null,
		features: property.features ?? [],
		nearbyPlaces: property.nearbyPlaces ?? [],
		amenities: Array.isArray(metadata["amenities"]) ? metadata["amenities"] : [],
		garage: metadata["garage"] ?? null,
		parking: metadata["parking"] ?? null,
		condition: metadata["condition"] ?? metadata["propertyCondition"] ?? null,
		construction: metadata["construction"] ?? metadata["constructionType"] ?? null,
		images: (property.images ?? []).map((image) => ({
			url: image.url,
			altText: image.altText ?? null,
			sortOrder: image.sortOrder ?? 0,
			width: image.width ?? null,
			height: image.height ?? null
		})),
		source: property.source,
		sourceUrl: property.sourceUrl ?? null,
		listingType: property.listingType ?? null,
		foreclosureStatus: property.foreclosureStatus ?? null,
		auctionDate: property.auctionDate ?? null,
		createdAt: metadata["listedAt"] ?? null,
		recordCreatedAt: property.createdAt ?? null,
		listingDate: metadata["listedAt"] ?? null,
		updatedAt: property.updatedAt ?? null,
		lastCheckedAt: property.lastCheckedAt ?? null,
		recordedAvailabilityChecks: matches.map((match) => ({
			firstSeenAt: match.firstSeenAt,
			lastSeenAt: match.lastSeenAt,
			updatedAt: match.updatedAt
		})),
		recordedAvailabilityEvents: events.map((event) => ({
			type: event.eventType,
			date: event.createdAt,
			previousValue: event.previousValue ?? null,
			currentValue: event.currentValue ?? null
		})),
		latitude: property.latitude ?? coordinates[1] ?? null,
		longitude: property.longitude ?? coordinates[0] ?? null,
		previousPrice: typeof metadata["previousPrice"] === "number" ? metadata["previousPrice"] : null,
		geocoding: property.geocoding ?? metadata["geocoding"] ?? null
	};
}
async function getProperty(id) {
	if (typeof id !== "string" || id.length < 1 || id.length > 120) throw new Error("Enter a valid property ID.");
	await connectMongo();
	const clauses = [{ legacyId: id }, { sourceListingId: id }];
	if (/^[a-f\d]{24}$/i.test(id)) clauses.push({ _id: id });
	const property = await PropertyModel.findOne({
		$or: clauses,
		status: { $in: [
			"published",
			"active",
			"pending",
			"sold"
		] }
	}).lean();
	return property ? propertyDto(property) : null;
}
//#endregion
export { getIntelligencePropertyDetail as n, getProperty as r, getIntelligenceInventoryPage as t };
