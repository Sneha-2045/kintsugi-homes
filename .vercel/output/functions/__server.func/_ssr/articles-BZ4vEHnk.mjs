import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { t as PageShell } from "./PageShell-Bo6JPlxi.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as Volume2, k as Play } from "../_libs/lucide-react.mjs";
import { n as tranchiProperties, r as usListings, t as apifyForeclosures } from "./tranchi-properties-BBxbNZmr.mjs";
import { t as PropertyCard } from "./PropertyCard-DHSWLe2W.mjs";
import { t as articles } from "./articles-CkVsTs-N.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/articles-BZ4vEHnk.js
var import_jsx_runtime = require_jsx_runtime();
function ArticlesPage() {
	const featuredUsListings = [
		usListings.find((listing) => listing.sourceUrl?.includes("auction.com")),
		apifyForeclosures[0],
		tranchiProperties[0]
	].filter((listing) => Boolean(listing));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageShell, {
		title: "Guides you can listen to",
		description: "Every guide has an audio version. Written for buyers approaching the Japanese market from outside it.",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "grid gap-6 md:grid-cols-2 lg:grid-cols-3",
			children: articles.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-primary/40",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative aspect-16/10 overflow-hidden bg-elevated",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: a.image,
						alt: a.title,
						loading: "lazy",
						className: "h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-md bg-background/80 px-2.5 py-1 text-xs text-foreground backdrop-blur",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
							className: "h-3.5 w-3.5",
							"aria-hidden": "true"
						}), "Audio"]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-1 flex-col p-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs font-semibold uppercase tracking-wide text-destructive",
							children: [
								a.category,
								" · ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-muted-foreground",
									children: [a.readMinutes, " min"]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-3 font-serif text-2xl text-foreground",
							children: a.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm text-muted-foreground",
							children: a.excerpt
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "mt-auto inline-flex items-center gap-2 pt-5 text-sm font-semibold text-primary-light hover:text-primary",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {
								className: "h-4 w-4 fill-current",
								"aria-hidden": "true"
							}), "Play audio version"]
						})
					]
				})]
			}) }, a.id))
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mt-16",
			"aria-labelledby": "us-property-guides-heading",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-7 flex flex-wrap items-end justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-bold uppercase tracking-[0.18em] text-primary-light",
						children: "From the US market"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "us-property-guides-heading",
						className: "mt-2 text-3xl font-bold text-foreground",
						children: "Explore US property opportunities"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 max-w-2xl text-muted-foreground",
						children: "Browse auction, foreclosure, and investment listings alongside our property guides. Estimates are labeled where source pricing is unavailable."
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/us-properties",
					className: "inline-flex min-h-11 items-center rounded-lg bg-primary px-5 font-semibold text-primary-foreground transition hover:bg-primary/90",
					children: "Browse all US listings"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "grid gap-6 md:grid-cols-2 lg:grid-cols-3",
				children: featuredUsListings.map((property) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PropertyCard, { property }) }, property.id))
			})]
		})]
	});
}
//#endregion
export { ArticlesPage as component };
