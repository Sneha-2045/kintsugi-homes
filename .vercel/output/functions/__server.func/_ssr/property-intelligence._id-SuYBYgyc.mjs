import { o as __toESM } from "../_runtime.mjs";
import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { t as PageShell } from "./PageShell-Bo6JPlxi.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { B as MapPin, lt as ExternalLink, zt as ArrowLeft } from "../_libs/lucide-react.mjs";
import { t as Route } from "./property-intelligence._id-BtAfki3q.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/property-intelligence._id-SuYBYgyc.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var initialAssumptions = {
	purchasePrice: "",
	downPayment: "20",
	interestRate: "7",
	loanTerm: "30",
	taxes: "",
	insurance: "",
	maintenance: "",
	vacancy: "5",
	management: "8"
};
function record(value) {
	return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}
function finite(value) {
	return typeof value === "number" && Number.isFinite(value) ? value : void 0;
}
function text(value) {
	return typeof value === "string" && value.trim() ? value : void 0;
}
function currency(value) {
	return value == null ? "Not available" : new Intl.NumberFormat("en-US", {
		style: "currency",
		currency: "USD",
		maximumFractionDigits: 0
	}).format(value);
}
function PropertyIntelligenceDetailPage() {
	const { id } = Route.useParams();
	const search = Route.useSearch();
	const [data, setData] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)("");
	const [assumptions, setAssumptions] = (0, import_react.useState)(initialAssumptions);
	(0, import_react.useEffect)(() => {
		const controller = new AbortController();
		if (!search.address) {
			setError("Property address details were not included. Return to search and open the property again.");
			return () => controller.abort();
		}
		const params = new URLSearchParams({ address: search.address });
		for (const key of [
			"propertyType",
			"bedrooms",
			"bathrooms",
			"squareFootage"
		]) if (search[key]) params.set(key, search[key]);
		fetch(`/api/property-intelligence/details?${params.toString()}`, { signal: controller.signal }).then(async (response) => {
			const body = await response.json();
			if (!response.ok) {
				const errorData = record(record(body)["error"]);
				throw new Error(text(errorData["message"]) ?? "Property details are unavailable.");
			}
			return body;
		}).then(setData).catch((cause) => {
			if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Property details are unavailable.");
		});
		return () => controller.abort();
	}, [
		search.address,
		search.propertyType,
		search.bedrooms,
		search.bathrooms,
		search.squareFootage
	]);
	const property = record(data?.property);
	const valuation = record(data?.valuation);
	const rent = record(data?.rent);
	const subject = record(valuation["subjectProperty"] ?? rent["subjectProperty"]);
	const address = text(property["formattedAddress"]) ?? text(subject["formattedAddress"]) ?? search.address ?? "Property details";
	const valueEstimate = finite(valuation["price"]);
	const rentEstimate = finite(rent["rent"]);
	const coordinates = [finite(property["latitude"]) ?? finite(subject["latitude"]), finite(property["longitude"]) ?? finite(subject["longitude"])];
	const sourceUrl = (() => {
		try {
			const url = new URL(search.sourceUrl ?? "");
			return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : void 0;
		} catch {
			return;
		}
	})();
	const purchasePrice = Number(assumptions.purchasePrice) || 0;
	const monthlyRent = rentEstimate ?? 0;
	const loanAmount = purchasePrice * (1 - Math.min(100, Math.max(0, Number(assumptions.downPayment) || 0)) / 100);
	const monthlyRate = (Number(assumptions.interestRate) || 0) / 1200;
	const months = Math.max(1, (Number(assumptions.loanTerm) || 30) * 12);
	const mortgage = loanAmount > 0 ? monthlyRate === 0 ? loanAmount / months : loanAmount * monthlyRate * (1 + monthlyRate) ** months / ((1 + monthlyRate) ** months - 1) : 0;
	const operatingExpenses = (Number(assumptions.taxes) || 0) / 12 + (Number(assumptions.insurance) || 0) / 12 + (Number(assumptions.maintenance) || 0) + monthlyRent * (Math.min(100, Number(assumptions.vacancy) || 0) / 100) + monthlyRent * (Math.min(100, Number(assumptions.management) || 0) / 100);
	const annualGross = monthlyRent * 12;
	const annualNOI = (monthlyRent - monthlyRent * (Math.min(100, Number(assumptions.vacancy) || 0) / 100) - (Number(assumptions.taxes) || 0) / 12 - (Number(assumptions.insurance) || 0) / 12 - (Number(assumptions.maintenance) || 0) - monthlyRent * (Math.min(100, Number(assumptions.management) || 0) / 100)) * 12;
	const cashFlow = monthlyRent - operatingExpenses - mortgage;
	const grossYield = purchasePrice > 0 ? annualGross / purchasePrice * 100 : void 0;
	const compsValue = Array.isArray(valuation["comparables"]) ? valuation["comparables"] : [];
	const compsRent = Array.isArray(rent["comparables"]) ? rent["comparables"] : [];
	const taxEntries = Object.values(record(property["propertyTaxes"])).map((entry) => record(entry)).filter((entry) => finite(entry["total"]) != null).sort((a, b) => Number(b["year"] ?? 0) - Number(a["year"] ?? 0));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageShell, {
		title: "Property intelligence",
		description: "RentCast property details and investment estimates.",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/property-intelligence",
				className: "mb-6 inline-flex items-center gap-2 text-sm font-semibold text-primary-light hover:underline",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), "Back to Property Intelligence"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "rounded-2xl border border-border bg-card p-6 sm:p-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-bold uppercase tracking-[0.18em] text-primary-light",
						children: "RentCast property analysis"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-2 text-2xl font-bold text-foreground sm:text-3xl",
						children: address
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted-foreground",
						children: "Data availability varies by property and market. Listing price, AVM estimates and user assumptions are shown separately."
					})
				]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				role: "alert",
				className: "mt-6 rounded-xl border border-amber-300/20 bg-amber-500/10 p-4 text-sm text-amber-100",
				children: error
			}) : !data ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-6 rounded-xl border border-border bg-card p-6 text-muted-foreground",
				children: "Loading property record, valuation and rent estimates…"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
							label: "Estimated market value",
							value: currency(valueEstimate),
							note: "RentCast AVM estimate"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
							label: "Estimated value range",
							value: finite(valuation["priceRangeLow"]) == null || finite(valuation["priceRangeHigh"]) == null ? "Not available" : `${currency(finite(valuation["priceRangeLow"]))} – ${currency(finite(valuation["priceRangeHigh"]))}`,
							note: "RentCast estimate range"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
							label: "Estimated monthly rent",
							value: currency(rentEstimate),
							note: "Long-term rental estimate"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
							label: "Listing price / rent",
							value: currency(finite(property["price"])),
							note: search.listingType === "rental" ? "RentCast rental listing" : "RentCast sale listing"
						})
					]
				}),
				text(record(data.property)["unavailable"]) || text(valuation["unavailable"]) || text(rent["unavailable"]) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "status",
					className: "mt-4 rounded-xl border border-amber-300/20 bg-amber-500/10 p-4 text-sm text-amber-100",
					children: [
						text(record(data.property)["unavailable"]),
						text(valuation["unavailable"]),
						text(rent["unavailable"])
					].filter(Boolean).join(" ")
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-2xl border border-border bg-card p-5 sm:p-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-xl font-bold",
								children: "Property facts"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
								className: "mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3",
								children: [
									["Property type", text(property["propertyType"]) ?? text(subject["propertyType"]) ?? search.propertyType],
									["Bedrooms", finite(property["bedrooms"]) ?? finite(subject["bedrooms"])],
									["Bathrooms", finite(property["bathrooms"]) ?? finite(subject["bathrooms"])],
									["Living area", finite(property["squareFootage"]) ?? finite(subject["squareFootage"])],
									["Lot size", finite(property["lotSize"]) ?? finite(subject["lotSize"])],
									["Year built", finite(property["yearBuilt"]) ?? finite(subject["yearBuilt"])]
								].map(([label, value]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
									label: String(label),
									value: typeof value === "number" ? value.toLocaleString() : typeof value === "string" ? value : void 0
								}, String(label)))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-5 grid gap-3 sm:grid-cols-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
									label: "Last recorded sale",
									value: text(property["lastSaleDate"]) ? `${new Date(String(property["lastSaleDate"])).toLocaleDateString("en-US")} · ${currency(finite(property["lastSalePrice"]))}` : void 0
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
									label: "Latest property tax",
									value: taxEntries[0] ? `${String(taxEntries[0]["year"] ?? "")} · ${currency(finite(taxEntries[0]["total"]))}/year` : void 0
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-5 flex flex-wrap gap-3",
								children: [coordinates[0] != null && coordinates[1] != null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: `https://www.openstreetmap.org/?mlat=${coordinates[0]}&mlon=${coordinates[1]}#map=16/${coordinates[0]}/${coordinates[1]}`,
									target: "_blank",
									rel: "noreferrer",
									className: "inline-flex min-h-10 items-center gap-2 rounded-lg border border-border px-3 text-sm font-semibold hover:bg-elevated",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-4 w-4" }), "View map"]
								}) : null, sourceUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: sourceUrl,
									target: "_blank",
									rel: "noreferrer",
									className: "inline-flex min-h-10 items-center gap-2 rounded-lg border border-border px-3 text-sm font-semibold hover:bg-elevated",
									children: ["Original listing", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-4 w-4" })]
								}) : null]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InvestmentCalculator, {
						assumptions,
						setAssumptions,
						valueEstimate,
						monthlyRent: rentEstimate,
						purchasePrice,
						annualGross,
						annualNOI,
						grossYield,
						cashFlow
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-7 grid gap-6 lg:grid-cols-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ComparableSection, {
						title: "Comparable sale properties",
						items: compsValue
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ComparableSection, {
						title: "Comparable rental properties",
						items: compsRent
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-7 rounded-xl border border-border bg-card p-4 text-xs leading-5 text-muted-foreground",
					children: "Estimates are informational and are not appraisals, lending decisions, confirmed sale prices, or guaranteed rental income. Verify facts and current availability independently."
				})
			] })
		]
	});
}
function Metric({ label, value, note }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border border-border bg-card p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold text-muted-foreground",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-xl font-bold text-foreground",
				children: value
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs text-subtle",
				children: note
			})
		]
	});
}
function Fact({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-lg bg-elevated p-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
			className: "text-xs text-muted-foreground",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
			className: "mt-1 font-semibold text-foreground",
			children: value || "Not available"
		})]
	});
}
function InvestmentCalculator({ assumptions, setAssumptions, valueEstimate, monthlyRent, purchasePrice, annualGross, annualNOI, grossYield, cashFlow }) {
	const fields = [
		[
			"purchasePrice",
			"Purchase price",
			"USD"
		],
		[
			"downPayment",
			"Down payment",
			"%"
		],
		[
			"interestRate",
			"Interest rate",
			"%"
		],
		[
			"loanTerm",
			"Loan term",
			"years"
		],
		[
			"taxes",
			"Property taxes",
			"USD/year"
		],
		[
			"insurance",
			"Insurance",
			"USD/year"
		],
		[
			"maintenance",
			"Maintenance",
			"USD/month"
		],
		[
			"vacancy",
			"Vacancy allowance",
			"%"
		],
		[
			"management",
			"Management fee",
			"% of rent"
		]
	];
	const value = (key, raw) => setAssumptions((current) => ({
		...current,
		[key]: raw
	}));
	const metrics = [
		["Estimated property value", currency(valueEstimate)],
		["Estimated monthly rent", currency(monthlyRent)],
		["Annual gross rental income", currency(annualGross)],
		["Estimated annual operating expenses", purchasePrice ? currency(annualGross - annualNOI) : "Enter a purchase price and assumptions"],
		["Estimated annual net operating income", currency(purchasePrice ? annualNOI : void 0)],
		["Gross rental yield", grossYield == null ? "Enter a purchase price" : `${grossYield.toFixed(2)}%`],
		["Estimated monthly cash flow", purchasePrice ? currency(cashFlow) : "Enter a purchase price"]
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-blue-300/20 bg-blue-500/5 p-5 sm:p-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-bold uppercase tracking-[0.17em] text-primary-light",
				children: "Investment calculator"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mt-1 text-xl font-bold",
				children: "Your assumptions"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-xs leading-5 text-muted-foreground",
				children: "RentCast supplies the value and rent estimates above. These inputs are your assumptions; all outputs are estimates."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 grid grid-cols-2 gap-3",
				children: fields.map(([key, label, suffix]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "text-xs text-muted-foreground",
					children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-1 flex h-10 items-center rounded-lg border border-border bg-background pr-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "number",
							min: "0",
							step: "any",
							value: assumptions[key],
							onChange: (e) => value(key, e.target.value),
							className: "min-w-0 flex-1 bg-transparent px-2 text-sm text-foreground outline-none"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px]",
							children: suffix
						})]
					})]
				}, key))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-5 space-y-2 border-t border-border pt-4",
				children: metrics.map(([label, metric]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between gap-3 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-muted-foreground",
						children: label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
						className: "text-right text-foreground",
						children: metric
					})]
				}, label))
			})
		]
	});
}
function ComparableSection({ title, items }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-border bg-card p-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "text-lg font-bold",
			children: title
		}), items.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-4 divide-y divide-border",
			children: items.slice(0, 5).map((item, index) => {
				const comp = record(item);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-start justify-between gap-3 py-3 first:pt-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold",
							children: text(comp["formattedAddress"]) ?? text(comp["addressLine1"]) ?? "Address unavailable"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-muted-foreground",
							children: [
								text(comp["city"]),
								text(comp["state"]),
								text(comp["propertyType"])
							].filter(Boolean).join(" · ") || "Property details unavailable"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-muted-foreground",
							children: [
								finite(comp["bedrooms"]) != null ? `${finite(comp["bedrooms"])} bd` : void 0,
								finite(comp["bathrooms"]) != null ? `${finite(comp["bathrooms"])} ba` : void 0,
								finite(comp["squareFootage"]) != null ? `${finite(comp["squareFootage"]).toLocaleString()} sq ft` : void 0
							].filter(Boolean).join(" · ") || ""
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
						className: "shrink-0",
						children: currency(finite(comp["price"]))
					})]
				}, String(comp["id"] ?? index));
			})
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-3 text-sm text-muted-foreground",
			children: "Comparable properties are not available for this address."
		})]
	});
}
//#endregion
export { PropertyIntelligenceDetailPage as component };
