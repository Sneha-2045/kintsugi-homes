import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as Route } from "./rental-market-report-B4SdWD0Y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/rental-market-report-Dxn-aOSE.js
var import_jsx_runtime = require_jsx_runtime();
function money(value) {
	return value == null ? "Not enough priced listings" : new Intl.NumberFormat("en-US", {
		style: "currency",
		currency: "USD",
		maximumFractionDigits: 0
	}).format(value);
}
function RentalMarketReport() {
	const report = Route.useLoaderData();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "container-page py-10 md:py-16",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-bold uppercase tracking-[0.18em] text-primary-light",
				children: "Rylestate data report"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 text-3xl font-bold md:text-5xl",
				children: "US Rental Market Snapshot"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 max-w-3xl leading-7 text-muted-foreground",
				children: "A city-level view of asking rents in Rylestate’s current rental inventory. Use this report to compare markets and explore available homes; it is a listing snapshot, not a representative estimate of every rent in a city."
			}),
			!report ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-8 rounded-xl border border-border bg-card p-6 text-muted-foreground",
				children: "Current rental market data is temporarily unavailable. Please check again later."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
					className: "mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
					children: [
						["Active feed listings", report.listingCount.toLocaleString()],
						["Cities represented", report.cityCount.toLocaleString()],
						["Median listed rent", money(report.nationalMedian)],
						["Priced rent sample", report.rentSampleSize.toLocaleString()]
					].map(([label, value]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-border bg-card p-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-2xl font-semibold",
							children: value
						})]
					}, label))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-4 text-xs text-muted-foreground",
					children: [
						"Snapshot generated ",
						new Date(report.generatedAt).toLocaleString("en-US", {
							dateStyle: "medium",
							timeStyle: "short",
							timeZone: "UTC"
						}),
						" UTC."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mt-10",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-2xl font-semibold",
							children: "Rental listings by city"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm leading-6 text-muted-foreground",
							children: "Median asking rent uses listings with a positive monthly rent value. A city’s sample size is shown so readers can judge coverage."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-4 overflow-x-auto rounded-xl border border-border",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
								className: "w-full min-w-[620px] text-left text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
									className: "bg-elevated text-muted-foreground",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "p-3",
											children: "Market"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "p-3",
											children: "Listings"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "p-3",
											children: "Median asking rent"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "p-3",
											children: "Priced sample"
										})
									] })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: report.markets.map((market) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "border-t border-border",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-3",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
												className: "font-medium text-primary-light hover:underline",
												to: "/real-estate/$state/$city",
												params: {
													state: market.stateSlug,
													city: market.citySlug
												},
												children: [
													market.city,
													", ",
													market.state
												]
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-3",
											children: market.listingCount
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-3",
											children: money(market.medianRent)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-3",
											children: market.rentSampleSize
										})
									]
								}, `${market.state}/${market.citySlug}`)) })]
							})
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mt-10 rounded-xl border border-border bg-card p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-semibold",
							children: "Methodology and limitations"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm leading-6 text-muted-foreground",
							children: "This snapshot is calculated from Rylestate’s connected US rental listing feed at page load. Listings are grouped by the city and state supplied by the source. Median rent is the middle positive asking-rent value after sorting; listings with no valid price are excluded from the rent sample. Coverage reflects the current feed and can vary by city. Listings may be duplicated across source updates, unavailable properties can remain briefly, and rents can change. This report is not an appraisal or a complete measure of local market rent."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-3 text-sm text-muted-foreground",
							children: [
								"Browse ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									className: "text-primary-light hover:underline",
									to: "/properties",
									children: "available homes and rentals"
								}),
								" or read our ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									className: "text-primary-light hover:underline",
									to: "/articles",
									children: "property guides"
								}),
								"."
							]
						})
					]
				})
			] })
		]
	});
}
//#endregion
export { RentalMarketReport as component };
