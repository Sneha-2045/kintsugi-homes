import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as canonicalLink } from "./seo-wwYcy39D.mjs";
import { c as stateNames } from "./us-states-BxZD4mdC.mjs";
import { n as getRentalLocationPage } from "./rental-seo.functions-D9vwQR_F.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/real-estate._state._city-BUztlLbF.js
var $$splitComponentImporter = () => import("./real-estate._state._city-BcerptRk.mjs");
var Route = createFileRoute("/real-estate/$state/$city")({
	loader: async ({ params }) => getRentalLocationPage({ data: {
		state: params.state,
		city: params.city
	} }),
	head: ({ loaderData }) => {
		if (!loaderData) return { meta: [{ title: "Real estate listings | Rylestate" }] };
		const { city, state } = loaderData.location;
		const fullState = stateNames[state] ?? state;
		const title = `${city}, ${fullState} Real Estate, Rentals and Foreclosures | Rylestate`;
		const rentals = loaderData.items.filter((item) => item.kind === "rent").length;
		const sales = loaderData.items.filter((item) => item.kind !== "rent").length;
		return {
			meta: [
				{ title },
				{
					name: "description",
					content: `Browse ${rentals} rental listings and ${sales} home, foreclosure, and sale listings in ${city}, ${fullState}. View current local inventory on Rylestate.`
				},
				{
					property: "og:title",
					content: title
				},
				{
					property: "og:type",
					content: "website"
				}
			],
			links: [canonicalLink(`/real-estate/${loaderData.location.stateSlug}/${loaderData.location.citySlug}`)]
		};
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
