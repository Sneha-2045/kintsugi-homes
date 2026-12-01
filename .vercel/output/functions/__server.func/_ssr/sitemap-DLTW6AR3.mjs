import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { t as PageShell } from "./PageShell-Bo6JPlxi.mjs";
import { B as MapPin, Lt as ArrowUpRight, ft as Compass, ot as FileText, wt as Building2 } from "../_libs/lucide-react.mjs";
import { r as usListings } from "./tranchi-properties-BBxbNZmr.mjs";
import { c as propertyCategories, o as moreProperties, r as bulkListings, s as properties } from "./properties-DbiSiJnm.mjs";
import { t as articles } from "./articles-CkVsTs-N.mjs";
import { c as stateNames } from "./us-states-BxZD4mdC.mjs";
import { t as Route } from "./sitemap-BdssK0IL.mjs";
import { t as prefectures } from "./prefectures-BD_ybI31.mjs";
import { t as regions } from "./regions-CcVtVm6Z.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/sitemap-DLTW6AR3.js
var import_jsx_runtime = require_jsx_runtime();
function LinkGroup({ title, description, icon: Icon, links }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-border bg-card p-6 md:p-7",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-5 flex items-start gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary-light",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
					className: "h-5 w-5",
					"aria-hidden": "true"
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-lg font-semibold text-foreground",
				children: title
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted-foreground",
				children: description
			})] })]
		}), links.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "grid gap-2 sm:grid-cols-2",
			children: links.map((link) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				href: link.href,
				className: "group flex min-h-10 items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-elevated hover:text-primary-light",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: link.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, {
					className: "h-4 w-4 shrink-0 opacity-0 transition-opacity group-hover:opacity-100",
					"aria-hidden": "true"
				})]
			}) }, `${link.href}-${link.label}`))
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: "No listings are currently available."
		})]
	});
}
function SitemapPage() {
	const locations = Route.useLoaderData();
	const demoJapanIds = /* @__PURE__ */ new Set([...bulkListings.map((property) => property.id), ...moreProperties.map((property) => property.id)]);
	const japanListingLinks = properties.filter((property) => property.sourceUrl && !demoJapanIds.has(property.id)).map((property) => ({
		label: property.title,
		href: `/property/${encodeURIComponent(property.id)}`
	}));
	const usListingLinks = usListings.filter((property) => property.sourceUrl && property.lastCheckedAt).map((property) => ({
		label: property.title,
		href: `/property/${encodeURIComponent(property.id)}`
	}));
	const locationGroups = /* @__PURE__ */ new Map();
	for (const location of locations) {
		stateNames[location.state] ?? location.state;
		const href = `/real-estate/${location.stateSlug}/${location.citySlug}`;
		const links = locationGroups.get(location.state) ?? [];
		links.push({
			label: `${location.city} Real Estate`,
			href
		});
		if (location.rentalCount) links.push({
			label: `${location.city} Rental Properties`,
			href
		});
		if (location.foreclosureCount) links.push({
			label: `${location.city} Foreclosure Homes`,
			href
		});
		if (location.saleCount) links.push({
			label: `${location.city} Homes for Sale`,
			href
		});
		locationGroups.set(location.state, links);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageShell, {
		title: "Explore the site",
		description: "A guide to the property listings, locations, resources and key pages on Real Estate.",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mb-7 rounded-2xl border border-border bg-card p-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl font-semibold",
					children: "Browse US real estate by location"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 max-w-3xl text-sm leading-6 text-muted-foreground",
					children: "Explore cities with available rental, foreclosure, and home-sale inventory from Rylestate’s connected listing feeds and active property records. Listings and availability vary by source."
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 gap-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LinkGroup, {
						title: "Main pages",
						description: "Start browsing or learn more about the service.",
						icon: Compass,
						links: [
							{
								label: "Home",
								href: "/"
							},
							{
								label: "Search properties",
								href: "/search"
							},
							{
								label: "Map view",
								href: "/map"
							},
							{
								label: "Consult an expert",
								href: "/consult"
							},
							{
								label: "Pricing",
								href: "/pricing"
							},
							{
								label: "Sign in",
								href: "/login"
							},
							{
								label: "Saved properties",
								href: "/saved"
							},
							{
								label: "Articles and guides",
								href: "/articles"
							}
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LinkGroup, {
						title: "Properties by country",
						description: "Browse available properties in each market.",
						icon: Building2,
						links: [
							{
								label: "🇺🇸 United States properties",
								href: "/us-properties"
							},
							{
								label: "🇯🇵 Japan properties",
								href: "/japan-properties"
							},
							...propertyCategories.filter((category) => category.count > 0).map((category) => ({
								label: `${category.title} in Japan`,
								href: `/category/${encodeURIComponent(category.slug)}`
							}))
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LinkGroup, {
						title: "Japan regions",
						description: "Explore Japanese property by region and prefecture.",
						icon: MapPin,
						links: [...regions.filter((region) => region.count > 0).map((region) => ({
							label: `${region.name} region`,
							href: `/region/${encodeURIComponent(region.slug)}`
						})), ...prefectures.filter((prefecture) => prefecture.count > 0).map((prefecture) => ({
							label: `${prefecture.name} Prefecture`,
							href: `/prefecture/${encodeURIComponent(prefecture.slug)}`
						}))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LinkGroup, {
						title: "Guides and articles",
						description: "Read practical guides and learn about Japanese homes.",
						icon: FileText,
						links: articles.map((article) => ({
							label: article.title,
							href: "/articles"
						}))
					}),
					japanListingLinks.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LinkGroup, {
						title: "Japan property listings",
						description: `${japanListingLinks.length} source-backed listings`,
						icon: Building2,
						links: japanListingLinks
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LinkGroup, {
						title: "US property listings",
						description: `${usListingLinks.length} source-backed listings`,
						icon: Building2,
						links: usListingLinks
					}),
					[...locationGroups.entries()].map(([state, links]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LinkGroup, {
						title: `${stateNames[state] ?? state} real estate`,
						description: "Browse inventory-backed rental, foreclosure, and home listing pages.",
						icon: MapPin,
						links
					}, state))
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-8 text-sm text-muted-foreground",
				children: [
					"Search engines can use the ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/sitemap.xml",
						className: "font-medium text-primary-light hover:underline",
						children: "XML sitemap"
					}),
					"."
				]
			})
		]
	});
}
//#endregion
export { SitemapPage as component };
