import { X as notFound, _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as canonicalLink } from "./seo-wwYcy39D.mjs";
import { t as regions } from "./regions-CcVtVm6Z.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/region._slug-BbAVzUk-.js
var $$splitComponentImporter = () => import("./region._slug-CT5Akfr8.mjs");
var $$splitNotFoundComponentImporter = () => import("./region._slug-DfHuVOna.mjs");
var $$splitErrorComponentImporter = () => import("./region._slug-BVTdBwO3.mjs");
var Route = createFileRoute("/region/$slug")({
	loader: ({ params }) => {
		const region = regions.find((r) => r.slug === params.slug);
		if (!region) throw notFound();
		return { region };
	},
	head: ({ loaderData }) => {
		if (!loaderData) return { meta: [{ title: "Region unavailable — Real Estate" }] };
		const t = `Property for sale in ${loaderData.region.name}, Japan | Real Estate`;
		return {
			meta: [
				{ title: t },
				{
					name: "description",
					content: loaderData.region.blurb
				},
				{
					property: "og:title",
					content: t
				},
				{
					property: "og:description",
					content: loaderData.region.blurb
				}
			],
			links: [canonicalLink(`/region/${encodeURIComponent(loaderData.region.slug)}`)]
		};
	},
	errorComponent: lazyRouteComponent($$splitErrorComponentImporter, "errorComponent"),
	notFoundComponent: lazyRouteComponent($$splitNotFoundComponentImporter, "notFoundComponent"),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
