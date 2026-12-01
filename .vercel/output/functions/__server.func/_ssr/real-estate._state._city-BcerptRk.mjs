import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as stateNames } from "./us-states-BxZD4mdC.mjs";
import { t as Route } from "./real-estate._state._city-BUztlLbF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/real-estate._state._city-BcerptRk.js
var import_jsx_runtime = require_jsx_runtime();
function LocationPage() {
	const data = Route.useLoaderData();
	if (!data) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "container-page py-16",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "text-3xl font-bold",
			children: "Location listings are unavailable"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-3 text-muted-foreground",
			children: "We could not load current real estate inventory for this location. Please try again later."
		})]
	});
	const { location, items } = data;
	const state = stateNames[location.state] ?? location.state;
	const money = (value) => value == null ? "Contact for price" : new Intl.NumberFormat("en-US", {
		style: "currency",
		currency: "USD",
		maximumFractionDigits: 0
	}).format(value);
	const rentals = items.filter((item) => item.kind === "rent");
	const foreclosures = items.filter((item) => item.kind === "foreclosure");
	const homesForSale = items.filter((item) => item.kind === "sale");
	const listingSection = (title, entries) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mt-10",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "text-2xl font-semibold",
			children: title
		}), entries.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3",
			children: entries.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
				className: "overflow-hidden rounded-2xl border border-border bg-card",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					href: item.href,
					className: "block",
					children: [item.image ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: item.image,
						alt: item.title,
						className: "aspect-[4/3] w-full object-cover",
						loading: "lazy"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "aspect-[4/3] bg-elevated" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xl font-semibold",
								children: [money(item.price), item.price != null && item.kind === "rent" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm font-normal text-muted-foreground",
									children: " / month"
								}) : null]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 font-medium",
								children: item.title
							}),
							item.address ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-muted-foreground",
								children: item.address
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-xs text-muted-foreground",
								children: [
									item.bedrooms != null ? `${item.bedrooms} bd` : "",
									item.bathrooms != null ? `${item.bathrooms} ba` : "",
									item.source ?? ""
								].filter(Boolean).join(" · ")
							})
						]
					})]
				})
			}, `${item.kind}:${item.id}`))
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-3 text-sm text-muted-foreground",
			children: "No current listings in this category."
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "container-page py-10 md:py-16",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
				"aria-label": "Breadcrumb",
				className: "mb-6 text-sm text-muted-foreground",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						children: "Home"
					}),
					" / ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/us-properties",
						children: "United States"
					}),
					" / ",
					state,
					" / ",
					location.city
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
				className: "text-3xl font-bold md:text-5xl",
				children: [
					location.city,
					", ",
					state,
					" Real Estate"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "mt-3 text-xl font-semibold",
				children: ["Rental Properties, Homes for Sale, and Foreclosures in ", location.city]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-3 max-w-3xl text-muted-foreground",
				children: [
					"Explore current rental properties, homes for sale, and foreclosure opportunities in ",
					location.city,
					", ",
					state,
					". Compare listing prices, photos, property types, and home details. Availability and prices can change; confirm details with the original listing source."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-sm text-muted-foreground",
				children: [items.length, " current listing links across rentals, homes for sale, and foreclosure opportunities"]
			}),
			listingSection(`Rental Properties in ${location.city}`, rentals),
			listingSection(`Foreclosure Homes in ${location.city}`, foreclosures),
			listingSection(`Homes for Sale in ${location.city}`, homesForSale),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-12",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xl font-semibold",
						children: "More location resources"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted-foreground",
						children: "Compare this market with current rental listings in other US cities."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						className: "mt-3 inline-block text-primary-light hover:underline",
						to: "/rental-market-report",
						children: "View the US rental market snapshot"
					})
				]
			})
		]
	});
}
//#endregion
export { LocationPage as component };
