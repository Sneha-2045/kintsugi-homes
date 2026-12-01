import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { t as PageShell } from "./PageShell-Bo6JPlxi.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as Button } from "./Button-CPGp28X8.mjs";
import { t as Badge } from "./Badge-1Tn9djyQ.mjs";
import { a as formatUsd, i as formatJpy } from "./properties-DbiSiJnm.mjs";
import { t as DiscountedPrice } from "./DiscountedPrice-DhVLLlOH.mjs";
import { t as ReportListingIssue } from "./ReportListingIssue-CsZbnPUw.mjs";
import { n as canonicalUrl } from "./seo-wwYcy39D.mjs";
import { t as Route } from "./property._id-C8PMxMcu.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/property._id-DHBpcRDm.js
var import_jsx_runtime = require_jsx_runtime();
function PropertyDetails() {
	const { property } = Route.useLoaderData();
	const images = Array.isArray(property.images) ? property.images : [];
	const tags = property.tags.filter((tag, index, values) => values.findIndex((value) => value.trim().toLowerCase() === tag.trim().toLowerCase()) === index);
	const ld = {
		"@context": "https://schema.org",
		"@type": "RealEstateListing",
		name: property.title,
		url: canonicalUrl(`/property/${encodeURIComponent(property.id)}`),
		description: property.description,
		image: images,
		offers: !property.isTranchi && property.priceUsd > 0 ? {
			"@type": "Offer",
			price: property.priceUsd,
			priceCurrency: "USD"
		} : void 0
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
		type: "application/ld+json",
		dangerouslySetInnerHTML: { __html: JSON.stringify(ld) }
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageShell, {
		title: property.location,
		description: property.title,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "grid gap-4 md:grid-cols-2",
			children: images.map((src, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: i === 0 ? "md:col-span-2" : void 0,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src,
					alt: `${property.title} — photo ${i + 1}`,
					loading: i === 0 ? "eager" : "lazy",
					onError: (event) => {
						event.currentTarget.hidden = true;
						const fallback = event.currentTarget.nextElementSibling;
						if (fallback instanceof HTMLElement) fallback.hidden = false;
					},
					className: "aspect-16/9 w-full rounded-2xl border border-border object-cover"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					hidden: true,
					className: "grid aspect-16/9 place-items-center rounded-2xl border border-border bg-elevated text-sm text-muted-foreground",
					children: "Property photo unavailable"
				})]
			}, src))
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "flex flex-wrap gap-2",
					children: tags.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: "neutral",
						size: "sm",
						children: t
					}) }, t))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-8 text-2xl font-bold text-foreground",
					children: "About this property"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 leading-relaxed text-muted-foreground",
					children: property.description
				}),
				property.isTranchi ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mt-8 rounded-2xl border border-border bg-card p-5",
					"aria-labelledby": "investment-estimates",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "investment-estimates",
							className: "text-xl font-bold text-foreground",
							children: "Investment details"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-muted-foreground",
							children: "Figures below are estimates provided in the source data. They are not a verified sale price, valuation, rent, or return."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
							className: "mt-4 grid gap-3 sm:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl bg-elevated p-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
									className: "text-xs text-muted-foreground",
									children: "Reported source price"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
									className: "mt-1",
									children: property.priceUsd > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DiscountedPrice, {
										price: property.priceUsd,
										format: formatUsd,
										originalClassName: "text-xs text-muted-foreground",
										discountedClassName: "text-sm font-bold text-primary-light",
										className: "gap-x-1"
									}) : "Unavailable"
								})]
							}), [
								["Estimated appraised value", property.estimatedAppraisedValue ? formatUsd(property.estimatedAppraisedValue) : "Unavailable"],
								["Estimated market value", property.estimatedMarketValue ? formatUsd(property.estimatedMarketValue) : "Unavailable"],
								["Estimated monthly rent", property.monthlyRentEstimate ? `${formatUsd(property.monthlyRentEstimate)}/month` : "Unavailable"],
								["Estimated monthly cash flow", property.monthlyCashFlowEstimate != null ? `${formatUsd(property.monthlyCashFlowEstimate)}/month` : "Unavailable"],
								["Property status", property.status ?? "Unavailable"],
								["Lead status", property.leadStatus ?? "Unavailable"],
								["Source property ID", property.sourcePropertyId ?? "Unavailable"]
							].map(([label, value]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl bg-elevated p-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
									className: "text-xs text-muted-foreground",
									children: label
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
									className: "mt-1 font-semibold text-foreground",
									children: value
								})]
							}, label))]
						}),
						property.sourceDetails && Object.keys(property.sourceDetails).length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
							className: "mt-5 border-t border-border pt-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
								className: "cursor-pointer font-semibold text-foreground",
								children: "Additional source data"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
								className: "mt-4 grid gap-3 sm:grid-cols-2",
								children: Object.entries(property.sourceDetails).map(([key, value]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl bg-elevated p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
										className: "text-xs capitalize text-muted-foreground",
										children: key.replace(/([A-Z])/g, " $1").replaceAll("_", " ")
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
										className: "mt-1 break-words text-sm font-medium text-foreground",
										children: value
									})]
								}, key))
							})]
						}) : null
					]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mt-8 border-t border-border pt-6",
					"aria-labelledby": "source-title",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						id: "source-title",
						className: "text-lg font-semibold text-foreground",
						children: "Listing source & freshness"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
						className: "mt-3 grid gap-3 text-sm sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
							className: "text-muted-foreground",
							children: "Original listing"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
							className: "mt-1 font-medium text-foreground",
							children: property.sourceUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: property.sourceUrl,
								target: "_blank",
								rel: "noreferrer noopener",
								className: "text-primary-light underline underline-offset-4",
								children: "View source listing"
							}) : "Not provided"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
							className: "text-muted-foreground",
							children: "Last checked by Real Estate"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
							className: "mt-1 font-medium text-foreground",
							children: property.lastCheckedAt ? (/* @__PURE__ */ new Date(`${property.lastCheckedAt}T00:00:00`)).toLocaleDateString("en-US") : "Not recorded; freshness unverified"
						})] })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportListingIssue, { listingId: property.id }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "mt-8 text-lg font-semibold text-foreground",
					children: "Key facts"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
					className: "mt-4 grid gap-4 sm:grid-cols-2",
					children: [
						["Property type", property.propertyType ?? "—"],
						["Auction date", property.auctionDate ?? "—"],
						["Location", property.prefecture],
						["Bedrooms", property.bedrooms ? String(property.bedrooms) : "—"],
						...property.isTranchi ? [["Bathrooms", property.bathrooms ? String(property.bathrooms) : "—"]] : [],
						["Floor area", property.floorArea ? `${property.floorArea} ${property.isTranchi || property.prefecture === "Florida" ? "sq ft" : "m²"}` : "—"],
						["Land area", property.landArea ? `${property.landArea} ${property.prefecture === "Florida" ? "acres" : "m²"}` : "—"],
						["Year built", property.yearBuilt ? String(property.yearBuilt) : "—"],
						["Nearby", property.amenity]
					].map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-border bg-card p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
							className: "text-xs uppercase tracking-wide text-subtle",
							children: k
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
							className: "mt-1 font-medium text-foreground",
							children: v
						})]
					}, k))
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "h-fit rounded-2xl border border-border bg-card p-6",
				children: [
					property.isTranchi ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold uppercase tracking-wide text-muted-foreground",
						children: "Reported source price"
					}) : null,
					property.priceUsd > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DiscountedPrice, {
						price: property.priceUsd,
						format: formatUsd,
						originalClassName: "text-sm text-muted-foreground",
						discountedClassName: "text-3xl font-bold text-primary-light"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-3xl font-bold text-foreground",
						children: "Price unavailable"
					}),
					property.isTranchi ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm leading-6 text-muted-foreground",
						children: "Source data does not confirm current availability or acquisition terms. Verify the price and listing directly before making a decision."
					}) : null,
					property.priceJpy != null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DiscountedPrice, {
						price: property.priceJpy,
						format: formatJpy,
						className: "mt-2",
						originalClassName: "text-xs text-muted-foreground",
						discountedClassName: "text-sm font-bold text-primary-light"
					}),
					property.isTranchi && property.sourceUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						className: "mt-6 w-full",
						size: "lg",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: property.sourceUrl,
							target: "_blank",
							rel: "noreferrer noopener",
							children: "View original listing"
						})
					}) : property.isTranchi ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-6 rounded-lg bg-elevated p-3 text-sm text-muted-foreground",
						children: "Original source listing URL was not included in the supplied data."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						className: "mt-6 w-full",
						size: "lg",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/consult",
							children: "Enquire via partner"
						})
					}),
					!property.isTranchi ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						className: "mt-3 w-full",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/saved",
							children: "Save this property"
						})
					}) : null
				]
			})]
		})]
	})] });
}
//#endregion
export { PropertyDetails as component };
