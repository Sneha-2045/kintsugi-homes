import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { t as PageShell } from "./PageShell-Bo6JPlxi.mjs";
import { s as properties } from "./properties-DbiSiJnm.mjs";
import { t as PropertyCard } from "./PropertyCard-DHSWLe2W.mjs";
import { t as Route } from "./category._slug-D6TxSaOT.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/category._slug-00jqsQVE.js
var import_jsx_runtime = require_jsx_runtime();
function CategoryPage() {
	const { category } = Route.useLoaderData();
	const listings = properties.filter((p) => p.categorySlug === category.slug);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageShell, {
		title: category.title,
		description: `${category.description} — ${category.count.toLocaleString("en-US")} listings.`,
		children: listings.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "grid gap-6 sm:grid-cols-2 lg:grid-cols-3",
			children: listings.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PropertyCard, { property: p }) }, p.id))
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "rounded-xl border border-border bg-card p-10 text-center text-muted-foreground",
			children: "No sample listings in this category yet."
		})
	});
}
//#endregion
export { CategoryPage as component };
