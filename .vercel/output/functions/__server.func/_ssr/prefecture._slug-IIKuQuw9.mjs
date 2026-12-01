import { X as notFound, _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as canonicalLink } from "./seo-wwYcy39D.mjs";
import { t as prefectures } from "./prefectures-BD_ybI31.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/prefecture._slug-IIKuQuw9.js
var $$splitComponentImporter = () => import("./prefecture._slug-CIAT_EUk.mjs");
var $$splitNotFoundComponentImporter = () => import("./prefecture._slug-0mAQ4jWs.mjs");
var $$splitErrorComponentImporter = () => import("./prefecture._slug-DHicmnBq.mjs");
var Route = createFileRoute("/prefecture/$slug")({
	loader: ({ params }) => {
		const prefecture = prefectures.find((p) => p.slug === params.slug);
		if (!prefecture) throw notFound();
		return { prefecture };
	},
	head: ({ loaderData }) => {
		if (!loaderData) return { meta: [{ title: "Prefecture unavailable — Real Estate" }] };
		const t = `${loaderData.prefecture.name} property for sale | Real Estate`;
		const d = `Browse ${loaderData.prefecture.count.toLocaleString("en-US")} houses, akiya, land and apartments listed in ${loaderData.prefecture.name} Prefecture.`;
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
			links: [canonicalLink(`/prefecture/${encodeURIComponent(loaderData.prefecture.slug)}`)]
		};
	},
	errorComponent: lazyRouteComponent($$splitErrorComponentImporter, "errorComponent"),
	notFoundComponent: lazyRouteComponent($$splitNotFoundComponentImporter, "notFoundComponent"),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
