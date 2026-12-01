import { o as __toESM } from "../_runtime.mjs";
import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { t as Button } from "./Button-CPGp28X8.mjs";
import { $ as Heart, B as MapPin, Mt as BedDouble, R as Maximize2, St as CalendarDays, _t as ChevronRight, d as Store, lt as ExternalLink, vt as ChevronLeft } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./Badge-1Tn9djyQ.mjs";
import { n as tranchiProperties, r as usListings } from "./tranchi-properties-BBxbNZmr.mjs";
import { l as usePropertyComparison, s as fromProperty, t as CompareToggle } from "./PropertyComparison-DpgT1atF.mjs";
import { a as formatUsd, i as formatJpy, s as properties } from "./properties-DbiSiJnm.mjs";
import { t as DiscountedPrice } from "./DiscountedPrice-DhVLLlOH.mjs";
import { t as ReportListingIssue } from "./ReportListingIssue-CsZbnPUw.mjs";
import { n as estimateMissingPrice, t as estimateBasisLabel } from "./property-price-estimate-B_sF8bgn.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/PropertyCard-DHSWLe2W.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var comparablePriceSignals = [
	...properties,
	...usListings,
	...tranchiProperties
].map((item) => ({
	price: item.priceUsd,
	region: item.state || item.prefecture,
	city: item.city ?? item.location,
	area: item.floorArea,
	bedrooms: item.bedrooms
}));
function PropertyCard({ property }) {
	const [index, setIndex] = (0, import_react.useState)(0);
	const [saved, setSaved] = (0, import_react.useState)(false);
	const comparison = usePropertyComparison();
	const comparisonProperty = fromProperty(property);
	const comparisonSelected = comparison.selected(comparisonProperty.key);
	const priceEstimate = estimateMissingPrice({
		price: property.priceUsd,
		marketValue: property.estimatedMarketValue,
		appraisedValue: property.estimatedAppraisedValue,
		region: property.state || property.prefecture,
		city: property.city ?? property.location,
		area: property.floorArea,
		bedrooms: property.bedrooms
	}, comparablePriceSignals);
	const images = Array.isArray(property.images) ? property.images : [];
	const total = images.length;
	const tags = property.tags.filter((tag, index, values) => values.findIndex((value) => value.trim().toLowerCase() === tag.trim().toLowerCase()) === index);
	const step = (dir) => setIndex((i) => (i + dir + total) % total);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: `group flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-elevated ${comparisonSelected ? "border-primary ring-2 ring-primary/40" : "border-border"}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative aspect-[4/3] overflow-hidden bg-elevated",
			children: [
				images[index] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: images[index],
					alt: `${property.title} in ${property.location}`,
					loading: "lazy",
					className: "h-full w-full object-cover"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid h-full place-items-center text-sm text-muted-foreground",
					children: "Property image unavailable"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/80 to-transparent" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute left-3 top-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: "solidBlue",
						size: "sm",
						children: property.lastCheckedAt ? `Checked ${(/* @__PURE__ */ new Date(`${property.lastCheckedAt}T00:00:00`)).toLocaleDateString("en-US")}` : "Freshness unverified"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setSaved((v) => !v),
					"aria-label": saved ? "Remove from saved" : "Save this property",
					"aria-pressed": saved,
					className: "absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-background/70 text-foreground backdrop-blur transition-colors hover:bg-background",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: cn("h-4.5 w-4.5", saved && "fill-destructive text-destructive") })
				}),
				total > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => step(-1),
						"aria-label": "Previous photo",
						className: "absolute left-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-background/60 text-foreground opacity-0 backdrop-blur transition-opacity hover:bg-background/90 focus-visible:opacity-100 group-hover:opacity-100",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "h-5 w-5" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => step(1),
						"aria-label": "Next photo",
						className: "absolute right-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-background/60 text-foreground opacity-0 backdrop-blur transition-opacity hover:bg-background/90 focus-visible:opacity-100 group-hover:opacity-100",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-5 w-5" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute bottom-4 right-4 flex items-center gap-1.5",
						children: images.map((src, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setIndex(i),
							"aria-label": `Show photo ${i + 1}`,
							className: cn("h-1.5 w-1.5 rounded-full transition-all", i === index ? "w-4 bg-foreground" : "bg-foreground/40")
						}, src))
					})
				] }) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "absolute bottom-3 left-3 rounded-md bg-background/90 px-3 py-1.5 text-foreground",
					children: [
						property.priceJpy == null ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mb-1 text-xs text-muted-foreground",
							children: "Approx. USD"
						}),
						property.priceUsd > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DiscountedPrice, {
							price: property.priceUsd,
							format: formatUsd,
							originalClassName: "text-xs text-muted-foreground",
							discountedClassName: "text-base font-bold text-primary-light",
							className: "gap-x-1"
						}) : priceEstimate ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm font-bold",
							children: ["Est. ", formatUsd(priceEstimate.amount)]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-0.5 max-w-52 text-[10px] leading-4 text-muted-foreground",
							children: [estimateBasisLabel(priceEstimate.basis), " · not source-listed"]
						})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-semibold",
							children: "Price unavailable"
						}),
						property.priceJpy != null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-1 border-t border-border/70 pt-1",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DiscountedPrice, {
								price: property.priceJpy,
								format: formatJpy,
								originalClassName: "text-[10px] text-muted-foreground",
								discountedClassName: "text-xs font-bold text-primary-light",
								className: "gap-x-1"
							})
						}) : null
					]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-1 flex-col p-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-lg font-bold text-foreground",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/property/$id",
						params: { id: property.id },
						className: "after:absolute hover:text-primary-light",
						children: property.location
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "mt-3 flex flex-wrap gap-1.5",
					children: [tags.map((tag, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: i === 0 || i === 3 ? "blue" : "neutral",
						size: "xs",
						children: tag
					}) }, tag)), property.extraTags > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
						variant: "neutral",
						size: "xs",
						children: ["+", property.extraTags]
					}) }) : null]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
					className: "mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground",
					children: [
						property.bedrooms ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BedDouble, {
									className: "h-4 w-4 text-subtle",
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
									className: "sr-only",
									children: "Bedrooms"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: property.bedrooms })
							]
						}) : null,
						property.landArea ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Maximize2, {
									className: "h-4 w-4 text-subtle",
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
									className: "sr-only",
									children: "Land area"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", { children: [property.landArea, "m²"] })
							]
						}) : null,
						property.floorArea ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Maximize2, {
									className: "h-4 w-4 text-subtle",
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
									className: "sr-only",
									children: "Floor area"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", { children: [property.floorArea, "m²"] })
							]
						}) : null,
						property.yearBuilt ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, {
									className: "h-4 w-4 text-subtle",
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
									className: "sr-only",
									children: "Year built"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: property.yearBuilt })
							]
						}) : null
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-4 flex items-center gap-2 border-t border-border pt-4 text-sm text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Store, {
						className: "h-4 w-4 text-success",
						"aria-hidden": "true"
					}), property.amenity]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "relative z-10 mt-4 border-t border-border pt-4",
					"aria-label": "Listing source and freshness",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
						className: "grid gap-3 text-sm sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
							className: "text-xs text-muted-foreground",
							children: "Listing source"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
							className: "mt-1 font-medium text-foreground",
							children: property.sourceUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: property.sourceUrl,
								target: "_blank",
								rel: "noreferrer noopener",
								className: "inline-flex items-center gap-1 text-primary-light underline underline-offset-4",
								children: ["View source ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, {
									className: "h-3.5 w-3.5",
									"aria-hidden": "true"
								})]
							}) : "Not provided"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
							className: "text-xs text-muted-foreground",
							children: "Last checked"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
							className: "mt-1 font-medium text-foreground",
							children: property.lastCheckedAt ? (/* @__PURE__ */ new Date(`${property.lastCheckedAt}T00:00:00`)).toLocaleDateString("en-US", {
								year: "numeric",
								month: "short",
								day: "numeric"
							}) : "Not recorded"
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportListingIssue, {
						listingId: property.id,
						compact: true
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					size: "sm",
					className: "relative z-10 mt-3 self-start",
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/map",
						search: {
							id: property.id,
							market: property.categorySlug === "foreclosure-sale" ? "us" : "japan"
						},
						onClick: (e) => e.stopPropagation(),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, {
							className: "h-4 w-4 text-primary-light",
							"aria-hidden": "true"
						}), "Show on Map"]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "relative z-10 mt-3 self-start",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompareToggle, { property: comparisonProperty })
				})
			]
		})]
	});
}
//#endregion
export { PropertyCard as t };
