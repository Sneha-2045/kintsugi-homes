import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as canonicalLink } from "./seo-wwYcy39D.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/map-B5g8Qayj.js
var $$splitComponentImporter = () => import("./map-BZ9OxoIZ.mjs");
var Route = createFileRoute("/map")({
	validateSearch: (search) => ({
		id: typeof search["id"] === "string" && search["id"].length > 0 ? search["id"] : void 0,
		market: search["market"] === "us" ? "us" : search["market"] === "japan" ? "japan" : void 0
	}),
	head: ({ match }) => ({
		meta: [
			{ title: "Interactive Property Investment Map | Rylestate" },
			{
				name: "description",
				content: "Search and compare available property listings on an interactive map. Explore US opportunities and Japanese homes with source-reported property details."
			},
			{
				property: "og:title",
				content: "Interactive Property Investment Map | Rylestate"
			},
			{
				property: "og:description",
				content: "Search property listings on an interactive map with filters and source details."
			},
			...match.search.id || match.search.market ? [{
				name: "robots",
				content: "noindex,follow"
			}] : []
		],
		links: [canonicalLink("/map")]
	}),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
