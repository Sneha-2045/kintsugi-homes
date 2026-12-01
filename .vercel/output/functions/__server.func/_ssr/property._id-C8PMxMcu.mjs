import { X as notFound, _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as tranchiProperties, r as usListings, t as apifyForeclosures } from "./tranchi-properties-BBxbNZmr.mjs";
import { a as formatUsd, s as properties } from "./properties-DbiSiJnm.mjs";
import { t as canonicalLink } from "./seo-wwYcy39D.mjs";
import { l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { t as createSsrRpc } from "./createSsrRpc-CwztVHOz.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/property._id-C8PMxMcu.js
var getMongoPropertyForPage = createServerFn({ method: "GET" }).validator((data) => {
	if (typeof data?.id !== "string" || data.id.length < 1 || data.id.length > 120) throw new Error("Invalid property ID.");
	return { id: data.id };
}).handler(createSsrRpc("dae822a78def9917e27b6d11b9dc7b9c3c5dbcaa292acd0142a1bd50b3663a5e"));
var $$splitComponentImporter = () => import("./property._id-DHBpcRDm.mjs");
var $$splitNotFoundComponentImporter = () => import("./property._id-Bps77-Gw.mjs");
var $$splitErrorComponentImporter = () => import("./property._id-BBy5CRRN.mjs");
var Route = createFileRoute("/property/$id")({
	loader: async ({ params }) => {
		const japanProperty = properties.find((p) => p.id === params.id);
		const usProperty = usListings.find((p) => p.id === params.id);
		const foreclosureProperty = apifyForeclosures.find((p) => p.id === params.id);
		const tranchiProperty = tranchiProperties.find((p) => p.id === params.id || p.sourcePropertyId === params.id);
		let property = japanProperty ?? usProperty ?? tranchiProperty ?? foreclosureProperty;
		if (!property) {
			const record = await getMongoPropertyForPage({ data: { id: params.id } });
			if (record) {
				const isUsd = record.currency === "USD";
				property = {
					id: record.id,
					title: record.title,
					location: record.location || record.address || "United States",
					prefecture: record.state ?? "",
					regionSlug: "united-states",
					prefectureSlug: (record.state ?? "united-states").toLowerCase().replaceAll(" ", "-"),
					categorySlug: (record.propertyType ?? "property").toLowerCase().replaceAll(" ", "-"),
					priceUsd: isUsd ? record.price ?? 0 : 0,
					...record.currency === "JPY" && record.price != null ? { priceJpy: record.price } : {},
					addedDaysAgo: 0,
					images: record.images,
					tags: [record.propertyType, record.foreclosureStatus].filter((tag) => Boolean(tag)),
					extraTags: 0,
					...record.bedrooms != null ? { bedrooms: record.bedrooms } : {},
					...record.areaSqft != null ? { floorArea: record.areaSqft } : {},
					...record.landArea != null ? { landArea: record.landArea } : {},
					...record.auctionDate ? { auctionDate: record.auctionDate } : {},
					...record.propertyType ? { propertyType: record.propertyType } : {},
					amenity: record.source ? `Listing source: ${record.source}` : "Listing details",
					description: record.description || "No additional description is available in the current listing record.",
					...record.latitude != null ? { latitude: record.latitude } : {},
					...record.longitude != null ? { longitude: record.longitude } : {},
					...record.address ? { address: record.address } : {},
					...record.city ? { city: record.city } : {},
					...record.state ? { state: record.state } : {},
					...record.zipCode ? { zipCode: record.zipCode } : {},
					...record.bathrooms != null ? { bathrooms: record.bathrooms } : {},
					...record.status ? { status: record.status } : {},
					...record.sourceUrl ? { sourceUrl: record.sourceUrl } : {},
					...record.lastCheckedAt ? { lastCheckedAt: new Date(record.lastCheckedAt).toISOString().slice(0, 10) } : {}
				};
			}
		}
		if (!property) throw notFound();
		return { property };
	},
	head: ({ loaderData }) => {
		if (!loaderData) return { meta: [{ title: "Listing unavailable — Real Estate" }] };
		const priceLabel = loaderData.property.priceUsd > 0 ? formatUsd(loaderData.property.priceUsd) : "Price unavailable";
		const t = `${loaderData.property.location} — ${priceLabel} | Real Estate`;
		return {
			meta: [
				{ title: t },
				{
					name: "description",
					content: loaderData.property.description
				},
				{
					property: "og:title",
					content: t
				},
				{
					property: "og:description",
					content: loaderData.property.description
				}
			],
			links: [canonicalLink(`/property/${encodeURIComponent(loaderData.property.id)}`)]
		};
	},
	errorComponent: lazyRouteComponent($$splitErrorComponentImporter, "errorComponent"),
	notFoundComponent: lazyRouteComponent($$splitNotFoundComponentImporter, "notFoundComponent"),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
