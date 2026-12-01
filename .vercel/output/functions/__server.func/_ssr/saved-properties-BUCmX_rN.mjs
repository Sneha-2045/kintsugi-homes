import { o as __toESM } from "../_runtime.mjs";
import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { t as PageShell } from "./PageShell-Bo6JPlxi.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { Dt as BookmarkX } from "../_libs/lucide-react.mjs";
import { t as CompareToggle } from "./PropertyComparison-DpgT1atF.mjs";
import { t as DiscountedPrice } from "./DiscountedPrice-DhVLLlOH.mjs";
import { n as estimateMissingPrice, t as estimateBasisLabel } from "./property-price-estimate-B_sF8bgn.mjs";
import { a as toRentCastComparison, r as removeSavedProperty, t as loadSavedProperties } from "./saved-properties-D7eluOWA.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/saved-properties-BUCmX_rN.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function SavedPropertiesPage() {
	const [properties, setProperties] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		const sync = () => setProperties(loadSavedProperties());
		sync();
		window.addEventListener("rylest-saved-properties-change", sync);
		window.addEventListener("storage", sync);
		return () => {
			window.removeEventListener("rylest-saved-properties-change", sync);
			window.removeEventListener("storage", sync);
		};
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageShell, {
		title: "Saved Properties",
		description: "Properties saved from RentCast searches.",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "mb-7",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-bold uppercase tracking-[0.18em] text-primary-light",
					children: "Your shortlist"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 text-3xl font-bold",
					children: "Saved properties"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-muted-foreground",
					children: "These properties are saved in this browser. Sign-in syncing is not enabled for RentCast saves."
				})
			]
		}), !properties.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-2xl border border-border bg-card p-9 text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl font-semibold",
					children: "No saved properties yet"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-muted-foreground",
					children: "Save properties from your Property Intelligence search results to keep a shortlist here."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/property-intelligence",
					className: "mt-5 inline-flex min-h-11 items-center rounded-lg bg-primary px-4 font-semibold text-primary-foreground",
					children: "Search properties"
				})
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
			children: properties.map((property) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SavedPropertyCard, {
				property,
				comparables: properties,
				onRemove: () => setProperties(removeSavedProperty(property.id, property.listingType))
			}) }, `${property.listingType}:${property.id}`))
		})]
	});
}
function SavedPropertyCard({ property, comparables, onRemove }) {
	const listing = {
		...property,
		formattedAddress: property.address,
		listingType: property.listingType
	};
	const formatUsd = (amount) => new Intl.NumberFormat("en-US", {
		style: "currency",
		currency: "USD",
		maximumFractionDigits: 0
	}).format(amount);
	const priceEstimate = estimateMissingPrice({
		price: property.price,
		region: property.state,
		city: property.city,
		area: property.squareFootage,
		bedrooms: property.bedrooms
	}, comparables.filter((item) => item.listingType === property.listingType).map((item) => ({
		price: item.price,
		region: item.state,
		city: item.city,
		area: item.squareFootage,
		bedrooms: item.bedrooms
	})));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "rounded-2xl border border-border bg-card p-5",
		children: [
			typeof property.price === "number" && property.price > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DiscountedPrice, {
				price: property.price,
				format: formatUsd,
				discountedClassName: "text-xl font-bold text-primary-light"
			}) : priceEstimate ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xl font-bold",
				children: ["Est. ", formatUsd(priceEstimate.amount)]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-xs text-muted-foreground",
				children: [estimateBasisLabel(priceEstimate.basis), " · saved-listing comparables"]
			})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xl font-bold",
				children: "Price unavailable"
			}),
			property.listingType === "rental" && property.price != null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-sm font-medium text-muted-foreground",
				children: "/ month"
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mt-3 min-h-12 font-semibold",
				children: property.address
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted-foreground",
				children: [
					property.propertyType,
					property.city,
					property.state
				].filter(Boolean).join(" · ")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-xs text-subtle",
				children: [property.status ?? "Status unavailable", property.listedDate ? ` · Listed ${new Date(property.listedDate).toLocaleDateString("en-US")}` : ""]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompareToggle, { property: toRentCastComparison(listing) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: onRemove,
					className: "inline-flex min-h-10 items-center gap-2 rounded-lg border border-border px-3 text-sm font-semibold hover:bg-elevated",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookmarkX, { className: "h-4 w-4" }), "Remove"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: property.detailHref,
				className: "mt-4 inline-flex min-h-10 w-full items-center justify-center rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground",
				children: "Property details"
			})
		]
	});
}
//#endregion
export { SavedPropertiesPage as component };
