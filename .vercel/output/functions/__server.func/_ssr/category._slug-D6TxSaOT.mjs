import { X as notFound, _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as propertyCategories } from "./properties-DbiSiJnm.mjs";
import { t as canonicalLink } from "./seo-wwYcy39D.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/category._slug-D6TxSaOT.js
var $$splitComponentImporter = () => import("./category._slug-00jqsQVE.mjs");
var $$splitNotFoundComponentImporter = () => import("./category._slug-DoHahWfr.mjs");
var $$splitErrorComponentImporter = () => import("./category._slug-DgP5MKRu.mjs");
var Route = createFileRoute("/category/$slug")({
	loader: ({ params }) => {
		const category = propertyCategories.find((c) => c.slug === params.slug);
		if (!category) throw notFound();
		return { category };
	},
	head: ({ loaderData }) => {
		if (!loaderData) return { meta: [{ title: "Category unavailable — Real Estate" }] };
		const t = `${loaderData.category.title} for sale in Japan | Real Estate`;
		const d = `${loaderData.category.description} — ${loaderData.category.count.toLocaleString("en-US")} listings indexed in English.`;
		return {
			meta: [
				{ title: t },
				{
					name: "description",
					content: d
				},
				{
					property: "og:title",
					content: t
				},
				{
					property: "og:description",
					content: d
				}
			],
			links: [canonicalLink(`/category/${encodeURIComponent(loaderData.category.slug)}`)]
		};
	},
	errorComponent: lazyRouteComponent($$splitErrorComponentImporter, "errorComponent"),
	notFoundComponent: lazyRouteComponent($$splitNotFoundComponentImporter, "notFoundComponent"),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
