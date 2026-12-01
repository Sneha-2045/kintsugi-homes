import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as canonicalLink } from "./seo-wwYcy39D.mjs";
import { t as getRentalDetailForPage } from "./rental-seo.functions-D9vwQR_F.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/rentals._id-B7PdIZoB.js
var $$splitComponentImporter = () => import("./rentals._id-BxX4e4WO.mjs");
var Route = createFileRoute("/rentals/$id")({
	loader: async ({ params }) => {
		const listing = await getRentalDetailForPage({ data: { id: params.id } });
		if (!listing) return null;
		return {
			id: listing.zpid,
			title: listing.buildingName || listing.addressLine1 || `Rental home in ${listing.city}`,
			address: listing.addressLine1 || listing.address || null,
			city: listing.city,
			state: listing.state,
			zipCode: listing.zipCode ?? null,
			price: listing.monthlyRent ?? listing.minRent ?? listing.price ?? null,
			bedrooms: listing.beds ?? null,
			bathrooms: listing.bathrooms ?? null,
			propertyType: listing.propertyType ?? null,
			status: listing.statusText || "For Rent",
			description: listing.description ?? null,
			amenities: listing.amenities ?? [],
			images: listing.imgSrc ? [listing.imgSrc] : [],
			availableDate: listing.availableDate ?? null,
			source: listing.source || "Apify rental feed",
			sourceUrl: listing.sourceUrl ?? listing.detailUrl ?? null
		};
	},
	head: ({ loaderData }) => {
		const title = loaderData ? `${loaderData.title} | Rylestate Rentals` : "Rental property | Rylestate";
		return {
			meta: [
				{ title },
				{
					name: "description",
					content: loaderData ? `View photos, rent, and home details for ${[
						loaderData.address,
						loaderData.city,
						loaderData.state
					].filter(Boolean).join(", ")}.` : "View this rental property's current details on Rylestate."
				},
				{
					property: "og:title",
					content: title
				}
			],
			links: loaderData ? [canonicalLink(`/rentals/${encodeURIComponent(loaderData.id)}`)] : []
		};
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
