import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as canonicalLink } from "./seo-wwYcy39D.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/search-BX7Hg1Mo.js
var $$splitComponentImporter = () => import("./search-0a1dmvOD.mjs");
var Route = createFileRoute("/search")({
	validateSearch: (search) => ({ q: typeof search["q"] === "string" && search["q"].length > 0 ? search["q"] : void 0 }),
	head: ({ match }) => ({
		meta: [
			{ title: "Search Japanese Property — Real Estate" },
			{
				name: "description",
				content: "Search houses, akiya, land and apartments across all 47 Japanese prefectures."
			},
			{
				property: "og:title",
				content: "Search Japanese Property — Real Estate"
			},
			{
				property: "og:description",
				content: "Search houses, akiya, land and apartments across all 47 Japanese prefectures."
			},
			...match.search.q ? [{
				name: "robots",
				content: "noindex,follow"
			}] : []
		],
		links: [canonicalLink("/search")]
	}),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
