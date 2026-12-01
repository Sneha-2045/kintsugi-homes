import { o as __toESM } from "../_runtime.mjs";
import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { t as PageShell } from "./PageShell-Bo6JPlxi.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { D as Printer, zt as ArrowLeft } from "../_libs/lucide-react.mjs";
import { a as calculateComparison, c as parseAssumptions, l as usePropertyComparison, n as ComparisonRemoveButton, r as DEFAULT_ASSUMPTIONS } from "./PropertyComparison-DpgT1atF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/compare-Ct_4lnf2.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ASSUMPTIONS_KEY = "rylest-property-comparison-assumptions-v1";
function ComparePage() {
	const { properties, clear } = usePropertyComparison();
	const [assumptions, setAssumptions] = (0, import_react.useState)(DEFAULT_ASSUMPTIONS);
	(0, import_react.useEffect)(() => {
		try {
			setAssumptions(parseAssumptions(JSON.parse(localStorage.getItem(ASSUMPTIONS_KEY) ?? "null")));
		} catch {
			try {
				localStorage.removeItem(ASSUMPTIONS_KEY);
			} catch {}
		}
	}, []);
	(0, import_react.useEffect)(() => {
		try {
			localStorage.setItem(ASSUMPTIONS_KEY, JSON.stringify(assumptions));
		} catch {}
	}, [assumptions]);
	const metrics = (0, import_react.useMemo)(() => properties.map((property) => calculateComparison(property, assumptions)), [properties, assumptions]);
	const comparablePrices = properties.length > 1 && properties.every((property) => property.currency === properties[0]?.currency && property.priceBasis === properties[0]?.priceBasis);
	const winners = (0, import_react.useMemo)(() => {
		const lowest = (values) => {
			const defined = values.filter((value) => value != null && Number.isFinite(value));
			if (defined.length < 2 || defined.length !== properties.length) return void 0;
			const best = Math.min(...defined);
			return values.map((value, index) => value === best ? properties[index]?.key : void 0).filter(Boolean);
		};
		const highest = (values) => {
			const defined = values.filter((value) => value != null && Number.isFinite(value));
			if (defined.length < 2 || defined.length !== properties.length) return void 0;
			const best = Math.max(...defined);
			return values.map((value, index) => value === best ? properties[index]?.key : void 0).filter(Boolean);
		};
		return {
			price: comparablePrices ? lowest(properties.map((property) => property.price)) : void 0,
			perSqFt: comparablePrices ? lowest(metrics.map((metric) => metric.pricePerSqFt)) : void 0,
			yield: comparablePrices ? highest(metrics.map((metric) => metric.grossYield)) : void 0,
			cashFlow: comparablePrices ? highest(metrics.map((metric) => metric.monthlyCashFlow)) : void 0
		};
	}, [
		properties,
		metrics,
		comparablePrices
	]);
	const setAssumption = (key, value) => setAssumptions((current) => ({
		...current,
		[key]: value
	}));
	const fmt = (value, currency = "USD") => value == null || !Number.isFinite(value) ? "Not available" : new Intl.NumberFormat("en-US", {
		style: "currency",
		currency,
		maximumFractionDigits: 0
	}).format(value);
	const percent = (value) => value == null || !Number.isFinite(value) ? "Not available" : `${value.toFixed(1)}%`;
	const number = (value, suffix = "") => value == null ? "Not available" : `${value.toLocaleString()}${suffix}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageShell, {
		title: "Compare properties",
		description: "Review property facts and investment estimates side by side.",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "comparison-print-hide mb-6 flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/us-properties",
					className: "inline-flex min-h-10 items-center gap-2 text-sm font-medium text-primary-light hover:underline",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), "Back to listings"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => window.print(),
						className: "inline-flex min-h-10 items-center gap-2 rounded-lg border border-border px-4 text-sm font-semibold hover:bg-elevated",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "h-4 w-4" }), "Print"]
					}), properties.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: clear,
						className: "min-h-10 rounded-lg border border-border px-4 text-sm font-semibold hover:bg-elevated",
						children: "Clear all"
					}) : null]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "mb-7",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-bold uppercase tracking-[0.18em] text-primary-light",
						children: "Investment comparison"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-2 text-3xl font-bold text-foreground md:text-4xl",
						children: "Compare properties side by side"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 max-w-3xl text-sm leading-6 text-muted-foreground",
						children: "Compare listing snapshots separately from estimated values and user-entered assumptions. A displayed price is not a confirmed acquisition price. Confirm current availability and terms with each original source."
					})
				]
			}),
			properties.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-border bg-card p-8 text-center md:p-12",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xl font-semibold",
						children: "No properties selected"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-muted-foreground",
						children: "Select properties from US or MLS listings to compare up to four options."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-5 flex justify-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/us-properties",
							className: "rounded-lg bg-primary px-4 py-2.5 font-semibold text-primary-foreground",
							children: "Browse US properties"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/properties",
							className: "rounded-lg border border-border px-4 py-2.5 font-semibold",
							children: "Browse MLS"
						})]
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				properties.length < 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-5 rounded-xl border border-blue-300/20 bg-blue-500/5 p-4 text-sm text-muted-foreground",
					children: "Select one more property to start a side-by-side comparison. You can keep browsing; this selection is saved in this browser."
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "comparison-scroll overflow-x-auto rounded-2xl border border-border bg-card",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full min-w-[760px] border-collapse text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "sticky left-0 z-20 w-48 border-b border-border bg-surface p-4 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground",
							children: "Property"
						}), properties.map((property) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("th", {
							className: "min-w-64 border-b border-border p-4 align-top text-left",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										property.image ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: property.image,
											alt: `Property image: ${property.name}`,
											loading: "lazy",
											className: "mb-3 aspect-[16/9] w-full max-w-72 rounded-xl bg-elevated object-cover"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mb-3 grid aspect-[16/9] w-full max-w-72 place-items-center rounded-xl bg-elevated text-xs text-muted-foreground",
											children: "Image unavailable"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary-light",
											children: property.sourceLabel
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
											className: "mt-2 font-bold text-foreground",
											children: property.name
										})
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ComparisonRemoveButton, { propertyKey: property.key })]
								}),
								winners.price?.includes(property.key) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-3 inline-flex rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-400",
									children: "Lowest available price"
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: property.detailHref,
									className: "comparison-print-hide mt-3 inline-block text-xs font-semibold text-primary-light underline underline-offset-4",
									children: "View full details"
								})
							]
						}, property.key))] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompareRow, {
								label: "Address",
								values: properties.map((p) => [p.address, [
									p.city,
									p.state,
									p.zipCode
								].filter(Boolean).join(", ")].filter(Boolean).join(" · ") || "Not available")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompareRow, {
								label: "Listing price",
								values: properties.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WinnerValue, {
									value: fmt(p.price, p.currency),
									winner: winners.price?.includes(p.key)
								}, p.key))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompareRow, {
								label: "Price basis",
								values: properties.map((p) => p.priceBasis === "mls-asking" ? "MLS asking price" : p.priceBasis === "rentcast-listing" ? "RentCast listed price or rent" : p.priceBasis === "auction-listed" ? "Auction/source-listed price" : p.priceBasis === "japan-listed" ? "Japan source-listed price" : p.priceBasis === "tranchi-reported" ? "Tranchi source-reported price" : "Source-reported price")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompareRow, {
								label: "Estimated market value",
								values: properties.map((p) => fmt(p.marketValue, p.currency))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompareRow, {
								label: "Estimated appraised value",
								values: properties.map((p) => fmt(p.appraisedValue, p.currency))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompareRow, {
								label: "Listing category / type",
								values: properties.map((p) => [p.category, p.propertyType].filter(Boolean).join(" · ") || "Not available")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompareRow, {
								label: "Listing status",
								values: properties.map((p) => p.status ?? "Not available")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompareRow, {
								label: "Bedrooms",
								values: properties.map((p) => number(p.bedrooms))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompareRow, {
								label: "Bathrooms",
								values: properties.map((p) => number(p.bathrooms))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompareRow, {
								label: "Interior area",
								values: properties.map((p) => number(p.areaSqFt, " sq ft"))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompareRow, {
								label: "Lot size",
								values: properties.map((p) => number(p.lotAreaSqFt, " sq ft"))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompareRow, {
								label: "Auction date",
								values: properties.map((p) => p.auctionDate ?? "Not applicable / unavailable")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompareRow, {
								label: "Last checked",
								values: properties.map((p) => {
									if (!p.lastCheckedAt) return "Not recorded";
									const date = new Date(p.lastCheckedAt);
									return Number.isNaN(date.getTime()) ? "Not recorded" : date.toLocaleDateString("en-US", {
										year: "numeric",
										month: "short",
										day: "numeric"
									});
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompareRow, {
								label: "Original listing source",
								values: properties.map((p) => p.sourceUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: p.sourceUrl,
									target: "_blank",
									rel: "noreferrer noopener",
									className: "text-primary-light underline",
									children: "Open source"
								}, p.key) : "Not provided by source")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("th", {
								colSpan: properties.length + 1,
								className: "border-y border-border bg-elevated/70 px-4 py-3 text-left font-semibold",
								children: [
									"Pricing analysis",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-normal text-muted-foreground",
										children: "· calculated where comparable source data exists"
									})
								]
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompareRow, {
								label: "Price per sq ft",
								values: properties.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WinnerValue, {
									value: metrics[i] ? fmt(metrics[i].pricePerSqFt, p.currency) : "Not available",
									winner: winners.perSqFt?.includes(p.key)
								}, p.key))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompareRow, {
								label: "Difference vs. estimated value",
								values: properties.map((p, i) => metrics[i]?.discountPercent == null ? "Not shown · price basis may not be comparable" : `${fmt((p.marketValue ?? 0) - (p.price ?? 0), p.currency)} (${percent(metrics[i]?.discountPercent)})`)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("th", {
								colSpan: properties.length + 1,
								className: "border-y border-border bg-elevated/70 px-4 py-3 text-left font-semibold",
								children: [
									"Rental analysis",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-normal text-muted-foreground",
										children: "· estimates only"
									})
								]
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompareRow, {
								label: "Estimated monthly rent",
								values: properties.map((p, i) => fmt(metrics[i]?.monthlyRent))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompareRow, {
								label: "Source-reported monthly cash flow (estimate)",
								values: properties.map((p) => fmt(p.reportedMonthlyCashFlow))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompareRow, {
								label: "Estimated annual rent",
								values: properties.map((p, i) => fmt(metrics[i]?.annualRent))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompareRow, {
								label: "Estimated gross rental yield vs. source price",
								values: properties.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WinnerValue, {
									value: percent(metrics[i]?.grossYield),
									winner: winners.yield?.includes(p.key)
								}, p.key))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompareRow, {
								label: "Estimated annual operating expenses",
								values: properties.map((p, i) => fmt(metrics[i]?.annualOperatingExpenses))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompareRow, {
								label: "Estimated monthly cash flow",
								values: properties.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WinnerValue, {
									value: fmt(metrics[i]?.monthlyCashFlow),
									winner: winners.cashFlow?.includes(p.key)
								}, p.key))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompareRow, {
								label: "Estimated annual debt payments",
								values: properties.map((p, i) => metrics[i]?.annualDebt ? fmt(metrics[i].annualDebt) : "Enter price, down payment, rate and term")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompareRow, {
								label: "Estimated upfront cash (down payment + entered renovation budget)",
								values: properties.map((p, i) => metrics[i]?.estimatedInitialCash == null ? "Enter source price and down payment" : `${fmt(metrics[i].estimatedInitialCash)}${assumptions.renovationBudget ? " including entered renovation budget" : " · renovation not included"}`)
							})
						] })]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "comparison-print-hide mt-8 rounded-2xl border border-border bg-card p-5 md:p-7",
					"aria-labelledby": "assumptions-heading",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-bold uppercase tracking-[0.16em] text-primary-light",
							children: "Optional calculator"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "assumptions-heading",
							className: "mt-2 text-2xl font-bold",
							children: "Investment assumptions"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 max-w-3xl text-sm leading-6 text-muted-foreground",
							children: "Every value below is an editable user estimate and applies to selected US dollar listings. Blank operating costs prevent cash-flow estimates from being shown. RentCast is not configured in this project."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Assumption, {
									label: "Expected monthly rent (override)",
									value: assumptions.monthlyRent,
									onChange: (v) => setAssumption("monthlyRent", v),
									prefix: "$"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Assumption, {
									label: "Down payment",
									value: assumptions.downPaymentPercent,
									onChange: (v) => setAssumption("downPaymentPercent", v),
									suffix: "%"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Assumption, {
									label: "Annual interest rate",
									value: assumptions.annualInterestRate,
									onChange: (v) => setAssumption("annualInterestRate", v),
									suffix: "%"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Assumption, {
									label: "Loan term",
									value: assumptions.loanTermYears,
									onChange: (v) => setAssumption("loanTermYears", v),
									suffix: "years"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Assumption, {
									label: "Estimated annual property tax",
									value: assumptions.annualPropertyTax,
									onChange: (v) => setAssumption("annualPropertyTax", v),
									prefix: "$"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Assumption, {
									label: "Estimated annual insurance",
									value: assumptions.annualInsurance,
									onChange: (v) => setAssumption("annualInsurance", v),
									prefix: "$"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Assumption, {
									label: "Estimated monthly maintenance",
									value: assumptions.monthlyMaintenance,
									onChange: (v) => setAssumption("monthlyMaintenance", v),
									prefix: "$"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Assumption, {
									label: "Vacancy allowance",
									value: assumptions.vacancyPercent,
									onChange: (v) => setAssumption("vacancyPercent", v),
									suffix: "%"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Assumption, {
									label: "Estimated monthly HOA",
									value: assumptions.monthlyHoa,
									onChange: (v) => setAssumption("monthlyHoa", v),
									prefix: "$"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Assumption, {
									label: "Renovation budget (cash required)",
									value: assumptions.renovationBudget,
									onChange: (v) => setAssumption("renovationBudget", v),
									prefix: "$"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-4 text-xs leading-5 text-muted-foreground",
							children: "Cash flow includes estimated rent less vacancy, tax, insurance, maintenance, HOA and principal-and-interest payments. Complete every operating-cost field plus the financing inputs. Renovation budget is shown as a separate initial-cost assumption and is not included in the monthly payment. Actual costs, financing and rent may differ."
						})
					]
				})
			] })
		]
	});
}
function CompareRow({ label, values }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
		className: "border-b border-border last:border-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
			scope: "row",
			className: "sticky left-0 z-10 w-48 bg-card px-4 py-3 text-left font-medium text-muted-foreground",
			children: label
		}), values.map((value, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
			className: "min-w-64 px-4 py-3 align-top text-foreground",
			children: value ?? "Not available"
		}, index))]
	});
}
function WinnerValue({ value, winner }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: winner ? "inline-flex rounded-lg bg-emerald-500/10 px-2 py-1 font-semibold text-emerald-400" : "",
		children: [value, winner ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "sr-only",
			children: " (best comparable value)"
		}) : null]
	});
}
function Assumption({ label, value, onChange, prefix, suffix }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "text-xs font-medium text-muted-foreground",
		children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "mt-1 flex min-h-11 items-center rounded-lg border border-border bg-background px-3 text-sm text-foreground focus-within:border-primary",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-muted-foreground",
					children: prefix
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "number",
					min: "0",
					step: "any",
					value,
					onChange: (event) => onChange(event.target.value),
					className: "min-w-0 flex-1 bg-transparent px-1.5 py-2 outline-none"
				}),
				suffix ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-muted-foreground",
					children: suffix
				}) : null
			]
		})]
	});
}
//#endregion
export { ComparePage as component };
