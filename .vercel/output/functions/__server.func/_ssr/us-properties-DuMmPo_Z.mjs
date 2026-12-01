import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as canonicalLink } from "./seo-wwYcy39D.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/us-properties-DuMmPo_Z.js
var description = "Explore US property opportunities with source-provided prices, property images, and clearly identified investment estimates.";
var $$splitComponentImporter = () => import("./us-properties-CfS7KPWD.mjs");
var title = "US Properties & Investment Opportunities | Rylestate";
var Route = createFileRoute("/us-properties")({
	validateSearch: (search) => ({
		q: typeof search["q"] === "string" && search["q"].length > 0 ? search["q"] : void 0,
		minPrice: typeof search["minPrice"] === "string" ? search["minPrice"] : void 0,
		maxPrice: typeof search["maxPrice"] === "string" ? search["maxPrice"] : void 0,
		state: typeof search["state"] === "string" ? search["state"] : void 0,
		city: typeof search["city"] === "string" ? search["city"] : void 0,
		category: typeof search["category"] === "string" ? search["category"] : void 0,
		bedrooms: typeof search["bedrooms"] === "string" ? search["bedrooms"] : void 0,
		status: typeof search["status"] === "string" ? search["status"] : void 0
	}),
	head: () => ({
		meta: [
			{ title },
			{
				name: "description",
				content: description
			},
			{
				property: "og:title",
				content: title
			},
			{
				property: "og:description",
				content: description
			}
		],
		links: [canonicalLink("/us-properties")]
	}),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { description as n, Route as t };
