import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { t as PageShell } from "./PageShell-Bo6JPlxi.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as properties } from "./properties-DbiSiJnm.mjs";
import { t as PropertyCard } from "./PropertyCard-DHSWLe2W.mjs";
import { t as prefectures } from "./prefectures-BD_ybI31.mjs";
import { t as Route } from "./region._slug-BbAVzUk-.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/region._slug-CT5Akfr8.js
var import_jsx_runtime = require_jsx_runtime();
function RegionPage() {
	const { region } = Route.useLoaderData();
	const listings = properties.filter((p) => p.regionSlug === region.slug);
	const localPrefectures = prefectures.filter((p) => p.regionSlug === region.slug);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageShell, {
		title: `${region.name} ${region.nameJa}`,
		description: `${region.blurb} ${region.count.toLocaleString("en-US")} properties indexed.`,
		children: [localPrefectures.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mb-10 flex flex-wrap gap-2",
			children: localPrefectures.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/prefecture/$slug",
				params: { slug: p.slug },
				className: "inline-block rounded-full border border-border bg-card px-4 py-2 text-sm text-muted-foreground hover:border-primary/50 hover:text-foreground",
				children: p.name
			}) }, p.slug))
		}) : null, listings.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "grid gap-6 sm:grid-cols-2 lg:grid-cols-3",
			children: listings.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PropertyCard, { property: p }) }, p.id))
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "rounded-xl border border-border bg-card p-10 text-center text-muted-foreground",
			children: "No sample listings for this region in the demo dataset."
		})]
	});
}
//#endregion
export { RegionPage as component };
