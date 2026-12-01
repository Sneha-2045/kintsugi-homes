import { o as __toESM } from "../_runtime.mjs";
import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { t as PageShell } from "./PageShell-Bo6JPlxi.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { b as Link, g as Outlet, p as useRouterState } from "../_libs/@tanstack/react-router+[...].mjs";
import { B as MapPin, Mt as BedDouble, Nt as Bath, p as Square, y as Search } from "../_libs/lucide-react.mjs";
import { l as usePropertyComparison, o as fromMlsListing, t as CompareToggle } from "./PropertyComparison-DpgT1atF.mjs";
import { a as formatUsd } from "./properties-DbiSiJnm.mjs";
import { t as DiscountedPrice } from "./DiscountedPrice-DhVLLlOH.mjs";
import { n as estimateMissingPrice, t as estimateBasisLabel } from "./property-price-estimate-B_sF8bgn.mjs";
import { t as Route } from "./properties-DAjuBLR2.mjs";
import { t as SaveSearchButton } from "./SaveSearchButton-B6A7f13j.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/properties-B9kX6RwE.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function money(value) {
	if (value == null || value === "") return "Contact for price";
	const amount = Number(value);
	return Number.isFinite(amount) && amount > 0 ? new Intl.NumberFormat("en-US", {
		style: "currency",
		currency: "USD",
		maximumFractionDigits: 0
	}).format(amount) : "Contact for price";
}
function imageOf(listing) {
	const img = listing.images?.[0];
	if (!img) return "";
	const path = typeof img === "string" ? img : img?.url ?? img?.path ?? "";
	if (typeof path !== "string" || !path.trim()) return "";
	try {
		const url = /^https?:\/\//i.test(path) ? new URL(path) : new URL(path.replace(/^\/+/, ""), "https://cdn.repliers.io/");
		if (url.hostname === "cdn.repliers.io" && !url.searchParams.has("class")) url.searchParams.set("class", "medium");
		return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : "";
	} catch {
		return "";
	}
}
function PropertiesPage() {
	const initialSearch = Route.useSearch();
	const pathname = useRouterState({ select: (state) => state.location.pathname });
	const comparison = usePropertyComparison();
	const [city, setCity] = (0, import_react.useState)(initialSearch.city ?? "");
	const [stateOrMarket, setStateOrMarket] = (0, import_react.useState)(initialSearch.region ?? "");
	const [kind, setKind] = (0, import_react.useState)(initialSearch.kind ?? "all");
	const [minPrice, setMinPrice] = (0, import_react.useState)(initialSearch.minPrice ?? "");
	const [maxPrice, setMaxPrice] = (0, import_react.useState)(initialSearch.maxPrice ?? "");
	const [minBedrooms, setMinBedrooms] = (0, import_react.useState)(initialSearch.minBedrooms ?? "");
	const [page, setPage] = (0, import_react.useState)(1);
	const [data, setData] = (0, import_react.useState)({});
	const [busy, setBusy] = (0, import_react.useState)(true);
	const [error, setError] = (0, import_react.useState)(null);
	const [retryCount, setRetryCount] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		setCity(initialSearch.city ?? "");
		setStateOrMarket(initialSearch.region ?? "");
		setKind(initialSearch.kind ?? "all");
		setMinPrice(initialSearch.minPrice ?? "");
		setMaxPrice(initialSearch.maxPrice ?? "");
		setMinBedrooms(initialSearch.minBedrooms ?? "");
	}, [
		initialSearch.city,
		initialSearch.region,
		initialSearch.kind,
		initialSearch.minPrice,
		initialSearch.maxPrice,
		initialSearch.minBedrooms
	]);
	(0, import_react.useEffect)(() => {
		if (pathname !== "/properties") return;
		const controller = new AbortController();
		const timer = window.setTimeout(async () => {
			setBusy(true);
			setError(null);
			const query = new URLSearchParams({
				pageNum: String(page),
				resultsPerPage: "24"
			});
			const location = city.trim();
			if (/^\d{5}(?:-\d{4})?$/.test(location)) query.set("zip", location);
			else if (location) query.set("city", location);
			const region = stateOrMarket.trim();
			if (/^[a-z]{2}$/i.test(region)) query.set("state", region.toUpperCase());
			else if (region) query.set("area", region);
			if (kind !== "all") query.set("type", kind);
			if (minPrice) query.set("minPrice", minPrice);
			if (maxPrice) query.set("maxPrice", maxPrice);
			if (minBedrooms) query.set("minBedrooms", minBedrooms);
			try {
				const response = await fetch(`/api/properties?${query}`, { signal: controller.signal });
				const body = await response.json();
				if (!response.ok) {
					const failure = body.error;
					setError(typeof failure === "string" ? {
						message: failure,
						retryable: response.status >= 500
					} : failure ?? {
						message: "Could not load listings.",
						retryable: response.status >= 500
					});
					return;
				}
				if (!Array.isArray(body.listings)) {
					setError({
						message: "The listing service returned an unexpected response. Please try again.",
						retryable: true
					});
					return;
				}
				setData(body);
			} catch (cause) {
				if (!controller.signal.aborted) setError({
					message: cause instanceof Error ? cause.message : "Could not load listings.",
					retryable: true
				});
			} finally {
				if (!controller.signal.aborted) setBusy(false);
			}
		}, 250);
		return () => {
			clearTimeout(timer);
			controller.abort();
		};
	}, [
		pathname,
		city,
		stateOrMarket,
		kind,
		page,
		minPrice,
		maxPrice,
		minBedrooms,
		retryCount
	]);
	const listings = data.listings ?? [];
	const errorMessage = typeof error?.message === "string" ? error.message : "Could not load listings.";
	if (pathname !== "/properties") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageShell, {
		title: "Find a home",
		description: "Search current public MLS listings. Listing availability and details may change.",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mb-4 flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:flex-wrap",
				onSubmit: (event) => {
					event.preventDefault();
					setPage(1);
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "sr-only",
						htmlFor: "listing-city",
						children: "City or ZIP code"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						id: "listing-city",
						value: city,
						onChange: (event) => {
							setCity(event.target.value);
							setPage(1);
						},
						placeholder: "City or ZIP code",
						className: "min-h-12 flex-1 rounded-lg border border-border bg-background px-4 text-foreground"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "sr-only",
						htmlFor: "listing-region",
						children: "State or market"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						id: "listing-region",
						value: stateOrMarket,
						onChange: (event) => {
							setStateOrMarket(event.target.value);
							setPage(1);
						},
						placeholder: "State (e.g. TX) or market",
						className: "min-h-12 flex-1 rounded-lg border border-border bg-background px-4 text-foreground"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "sr-only",
						htmlFor: "listing-type",
						children: "Listing type"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						id: "listing-type",
						value: kind,
						onChange: (event) => {
							setKind(event.target.value);
							setPage(1);
						},
						className: "min-h-12 rounded-lg border border-border bg-background px-4 text-foreground",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "all",
								children: "All listings"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "sale",
								children: "Buy"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "lease",
								children: "Rent"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "sr-only",
						htmlFor: "listing-min-price",
						children: "Minimum price"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						id: "listing-min-price",
						inputMode: "numeric",
						value: minPrice,
						onChange: (event) => setMinPrice(event.target.value),
						placeholder: "Min price",
						className: "min-h-12 w-full rounded-lg border border-border bg-background px-3 text-foreground sm:w-32"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "sr-only",
						htmlFor: "listing-max-price",
						children: "Maximum price"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						id: "listing-max-price",
						inputMode: "numeric",
						value: maxPrice,
						onChange: (event) => setMaxPrice(event.target.value),
						placeholder: "Max price",
						className: "min-h-12 w-full rounded-lg border border-border bg-background px-3 text-foreground sm:w-32"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "sr-only",
						htmlFor: "listing-beds",
						children: "Minimum bedrooms"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						id: "listing-beds",
						value: minBedrooms,
						onChange: (event) => setMinBedrooms(event.target.value),
						className: "min-h-12 rounded-lg border border-border bg-background px-3 text-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "Any beds"
						}), [
							1,
							2,
							3,
							4,
							5
						].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
							value: n,
							children: [n, "+ beds"]
						}, n))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						className: "inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-6 font-semibold text-primary-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4" }), "Search"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mb-7 flex justify-end",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SaveSearchButton, { filters: {
					source: "mls",
					city,
					region: stateOrMarket,
					kind,
					minPrice,
					maxPrice,
					minBedrooms
				} })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-5 text-sm text-muted-foreground",
				"aria-live": "polite",
				children: busy ? "Loading listings…" : error ? errorMessage : `${Number(data.count ?? listings.length).toLocaleString()} listings`
			}),
			busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-5 sm:grid-cols-2 lg:grid-cols-3",
				children: Array.from({ length: 6 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-80 animate-pulse rounded-2xl bg-elevated" }, i))
			}) : error ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "alert",
				className: "rounded-xl border border-border bg-card p-8 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold text-foreground",
						children: errorMessage
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted-foreground",
						children: error.code ? `Error code: ${error.code}` : "Check the server’s Repliers configuration and account access."
					}),
					error.retryable ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setRetryCount((value) => value + 1),
						className: "mt-5 rounded-lg bg-primary px-5 py-2.5 font-semibold text-primary-foreground",
						children: "Try again"
					}) : null
				]
			}) : listings.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-border bg-card p-10 text-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-foreground",
					children: [
						"No current public listings were returned for",
						" ",
						[city, stateOrMarket].filter(Boolean).join(", ") || "these filters",
						"."
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "Try another city, state, market, or ZIP code."
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-5 sm:grid-cols-2 lg:grid-cols-3",
				children: listings.map((item, i) => {
					const address = item.address ?? {};
					const location = [
						address.streetNumber,
						address.streetName,
						address.streetSuffix,
						address.city,
						address.state
					].filter(Boolean).join(" ") || (address.display ?? item.city ?? "Location details unavailable");
					const mls = item.mlsNumber ?? item.id ?? String(i);
					const photo = imageOf(item);
					const displayAddress = item.permissions?.displayAddressOnInternet === "N" ? [address.city, address.state].filter(Boolean).join(", ") || "Address withheld" : location;
					const listingId = item.boardId ? `${item.boardId}~${mls}` : String(mls);
					const comparisonProperty = fromMlsListing(item);
					const comparisonSelected = comparison.selected(comparisonProperty.key);
					const priceEstimate = estimateMissingPrice({
						price: item.listPrice ?? item.price,
						region: address.state,
						city: address.city ?? item.city,
						area: item.details?.sqft,
						bedrooms: item.details?.numBedrooms
					}, listings.map((comp) => ({
						price: comp.listPrice ?? comp.price,
						region: comp.address?.state,
						city: comp.address?.city ?? comp.city,
						area: comp.details?.sqft,
						bedrooms: comp.details?.numBedrooms
					})));
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: `overflow-hidden rounded-2xl border bg-card shadow-card ${comparisonSelected ? "border-primary ring-2 ring-primary/40" : "border-border"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/properties/$id",
								params: { id: listingId },
								className: "block",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "aspect-[4/3] bg-elevated",
									children: photo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListingPhoto, {
										src: photo,
										alt: ""
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "grid h-full place-items-center text-sm text-muted-foreground",
										children: "Photo unavailable"
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-5",
									children: [
										Number(item.listPrice ?? item.price) > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DiscountedPrice, {
											price: Number(item.listPrice ?? item.price),
											format: formatUsd,
											originalClassName: "text-sm text-muted-foreground",
											discountedClassName: "text-xl font-bold text-primary-light"
										}) : priceEstimate ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xl font-bold",
											children: ["Est. ", formatUsd(priceEstimate.amount)]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-1 text-xs text-muted-foreground",
											children: [estimateBasisLabel(priceEstimate.basis), " · not source-listed"]
										})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xl font-bold",
											children: money(item.listPrice ?? item.price)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
											className: "mt-2 flex items-center gap-1 text-base font-semibold",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-4 w-4 shrink-0" }), displayAddress]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-4 flex flex-wrap gap-4 text-sm text-muted-foreground",
											children: [
												item.details?.numBedrooms != null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BedDouble, { className: "h-4 w-4" }),
														item.details.numBedrooms,
														" beds"
													]
												}),
												item.details?.numBathrooms != null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bath, { className: "h-4 w-4" }),
														item.details.numBathrooms,
														" baths"
													]
												}),
												item.details?.sqft != null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, { className: "h-4 w-4" }),
														item.details.sqft,
														" sqft"
													]
												})
											]
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "border-t border-border px-5 py-3 text-xs text-muted-foreground",
								children: [
									"Listing brokerage:",
									" ",
									item.office?.brokerageName ?? item.listOfficeName ?? "See listing details",
									" · Data provided through Repliers"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "relative z-10 px-5 pb-4",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompareToggle, { property: comparisonProperty })
							})
						]
					}, mls);
				})
			}),
			!busy && !error && Number(data.numPages ?? 0) > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-8 flex items-center justify-center gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						disabled: page <= 1,
						onClick: () => setPage((n) => n - 1),
						className: "rounded-lg border border-border px-4 py-2 disabled:opacity-40",
						children: "Previous"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-sm text-muted-foreground",
						children: [
							"Page ",
							page,
							" of ",
							data.numPages
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						disabled: page >= Number(data.numPages),
						onClick: () => setPage((n) => n + 1),
						className: "rounded-lg border border-border px-4 py-2 disabled:opacity-40",
						children: "Next"
					})
				]
			})
		]
	});
}
function ListingPhoto({ src, alt }) {
	const [failed, setFailed] = (0, import_react.useState)(false);
	return failed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid h-full place-items-center text-sm text-muted-foreground",
		children: "Photo unavailable"
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src,
		alt,
		loading: "lazy",
		className: "h-full w-full object-cover",
		onError: () => setFailed(true)
	});
}
//#endregion
export { PropertiesPage as component };
