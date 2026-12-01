import { o as __toESM } from "../_runtime.mjs";
import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { t as PageShell } from "./PageShell-Bo6JPlxi.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { B as MapPin, C as Ruler, Et as Bookmark, Mt as BedDouble, Nt as Bath, Rt as ArrowRight, St as CalendarDays, h as SlidersHorizontal, kt as BookmarkCheck, pt as Clock3, y as Search } from "../_libs/lucide-react.mjs";
import { t as CompareToggle } from "./PropertyComparison-DpgT1atF.mjs";
import { t as DiscountedPrice } from "./DiscountedPrice-DhVLLlOH.mjs";
import { n as estimateMissingPrice, t as estimateBasisLabel } from "./property-price-estimate-B_sF8bgn.mjs";
import { t as SubscribeForMore } from "./SubscribeForMore-fU0xme4v.mjs";
import { a as toRentCastComparison, i as rentCastDetailHref, n as propertyAddress, o as toggleSavedProperty, t as loadSavedProperties } from "./saved-properties-D7eluOWA.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/property-intelligence-0LCuawF4.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function RentCastActions({ listing }) {
	const [saved, setSaved] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		const sync = () => setSaved(loadSavedProperties().some((item) => item.id === listing.id && item.listingType === listing.listingType));
		sync();
		window.addEventListener("rylest-saved-properties-change", sync);
		window.addEventListener("storage", sync);
		return () => {
			window.removeEventListener("rylest-saved-properties-change", sync);
			window.removeEventListener("storage", sync);
		};
	}, [listing.id, listing.listingType]);
	function toggle() {
		try {
			setSaved(toggleSavedProperty(listing).saved);
			setError("");
		} catch (cause) {
			setError(cause instanceof Error ? cause.message : "Could not save this property.");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-wrap gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			"aria-pressed": saved,
			onClick: toggle,
			className: "inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-semibold hover:bg-elevated",
			children: [saved ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookmarkCheck, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, { className: "h-4 w-4" }), saved ? "Saved" : "Save property"]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompareToggle, { property: toRentCastComparison(listing) })]
	}), error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		role: "status",
		className: "mt-2 text-xs text-amber-200",
		children: error
	}) : null] });
}
var initialFilters = {
	city: "",
	zipCode: "",
	state: "",
	propertyType: "",
	minPrice: "",
	maxPrice: "",
	bedrooms: "",
	bathrooms: "",
	minSquareFootage: "",
	maxSquareFootage: "",
	listingType: "sale"
};
var states = "AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY DC".split(" ");
var propertyTypes = [
	"Single Family",
	"Condo",
	"Townhouse",
	"Apartment",
	"Multi-Family",
	"Land"
];
function PropertyIntelligencePage() {
	const [filters, setFilters] = (0, import_react.useState)(initialFilters);
	const [listings, setListings] = (0, import_react.useState)([]);
	const [hasMore, setHasMore] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)("");
	const [searched, setSearched] = (0, import_react.useState)(false);
	const set = (key, value) => setFilters((current) => ({
		...current,
		[key]: value
	}));
	async function requestResults() {
		setBusy(true);
		setError("");
		setSearched(true);
		setListings([]);
		const params = new URLSearchParams();
		for (const [key, value] of Object.entries(filters)) if (value) params.set(key, value);
		params.set("offset", "0");
		try {
			const response = await fetch(`/api/property-intelligence?${params.toString()}`);
			const body = await response.json();
			if (!response.ok) {
				const record = body && typeof body === "object" ? body : {};
				const detail = record["error"] && typeof record["error"] === "object" ? record["error"] : {};
				throw new Error(typeof detail["message"] === "string" ? detail["message"] : "Property search failed. Please try again.");
			}
			if (!body || typeof body !== "object" || !Array.isArray(body.listings)) throw new Error("RentCast returned an unexpected search result. Please try again.");
			const result = body;
			setListings(result.listings.map((item) => ({
				...item,
				listingType: filters.listingType
			})));
			setHasMore(result.hasMore);
		} catch (cause) {
			setError(cause instanceof Error ? cause.message : "Property search failed. Please try again.");
		} finally {
			setBusy(false);
		}
	}
	function search(event) {
		event.preventDefault();
		requestResults();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageShell, {
		title: "Property Intelligence",
		description: "Discover real US properties and analyze their investment potential.",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "relative overflow-hidden rounded-3xl border border-border bg-card px-5 py-9 sm:px-8 sm:py-12",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-bold uppercase tracking-[0.2em] text-primary-light",
					children: "RentCast property data"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-3 max-w-4xl text-3xl font-bold leading-tight text-foreground sm:text-4xl lg:text-5xl",
					children: "Discover Properties. Analyze Investments. Make Smarter Decisions."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base",
					children: "Search active US sale and long-term rental listings, then review provider estimates and comparable properties."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: search,
					className: "mt-8 rounded-2xl border border-border bg-elevated p-4 sm:p-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-4 flex items-center gap-2 text-sm font-semibold text-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, { className: "h-4 w-4 text-primary-light" }), " Search filters"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "City",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: filters.city,
										onChange: (e) => set("city", e.target.value),
										maxLength: 80,
										placeholder: "Austin",
										className: inputClass
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "ZIP code",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: filters.zipCode,
										onChange: (e) => set("zipCode", e.target.value),
										inputMode: "numeric",
										maxLength: 5,
										placeholder: "78701",
										className: inputClass
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "State",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: filters.state,
										onChange: (e) => set("state", e.target.value),
										className: inputClass,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "",
											children: "Select state"
										}), states.map((state) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: state,
											children: state
										}, state))]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Listing type",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: filters.listingType,
										onChange: (e) => set("listingType", e.target.value),
										className: inputClass,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "sale",
											children: "For sale"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "rental",
											children: "For rent"
										})]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Property type",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: filters.propertyType,
										onChange: (e) => set("propertyType", e.target.value),
										className: inputClass,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "",
											children: "Any type"
										}), propertyTypes.map((type) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: type }, type))]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Minimum price",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: "0",
										max: "100000000",
										value: filters.minPrice,
										onChange: (e) => set("minPrice", e.target.value),
										placeholder: "$ Any",
										className: inputClass
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Maximum price",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: "0",
										max: "100000000",
										value: filters.maxPrice,
										onChange: (e) => set("maxPrice", e.target.value),
										placeholder: "$ Any",
										className: inputClass
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Bedrooms",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: filters.bedrooms,
										onChange: (e) => set("bedrooms", e.target.value),
										className: inputClass,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "",
											children: "Any"
										}), [
											1,
											2,
											3,
											4,
											5,
											6
										].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: n,
											children: n
										}, n))]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Bathrooms",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: filters.bathrooms,
										onChange: (e) => set("bathrooms", e.target.value),
										className: inputClass,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "",
											children: "Any"
										}), [
											1,
											2,
											3,
											4,
											5
										].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: n,
											children: n
										}, n))]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Minimum square feet",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: "0",
										max: "1000000",
										value: filters.minSquareFootage,
										onChange: (e) => set("minSquareFootage", e.target.value),
										placeholder: "Any",
										className: inputClass
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Maximum square feet",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: "0",
										max: "1000000",
										value: filters.maxSquareFootage,
										onChange: (e) => set("maxSquareFootage", e.target.value),
										placeholder: "Any",
										className: inputClass
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex items-end",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										disabled: busy,
										className: "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 font-bold text-primary-foreground transition hover:bg-primary-hover disabled:cursor-wait disabled:opacity-60",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4" }), busy && !listings.length ? "Searching…" : "Search Properties"]
									})
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-4 text-xs leading-5 text-muted-foreground",
							children: "Enter a city or ZIP code and a state. Listings and estimates are provided by RentCast; availability and property facts can change."
						})
					]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mt-9",
			"aria-live": "polite",
			children: [
				error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					role: "alert",
					className: "rounded-xl border border-rose-300/20 bg-rose-500/10 p-4 text-sm text-rose-100",
					children: error
				}) : null,
				searched && !error && listings.length === 0 && !busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl border border-border bg-card p-9 text-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xl font-bold",
						children: "No matching properties"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-muted-foreground",
						children: "Try a nearby city or adjust the filters. No sample listings are shown."
					})]
				}) : null,
				listings.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-4 flex flex-wrap items-end justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-bold uppercase tracking-[0.17em] text-primary-light",
							children: "RentCast results"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "mt-1 text-2xl font-bold text-foreground",
							children: [
								listings.length,
								" properties",
								hasMore ? " shown" : ""
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "RentCast listings are not direct MLS feeds."
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "grid gap-5 sm:grid-cols-2 lg:grid-cols-3",
						children: listings.map((listing) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListingCard, {
							listing,
							comparables: listings
						}) }, `${listing.listingType}:${listing.id}`))
					}),
					hasMore ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SubscribeForMore, { className: "mt-8" }) : null
				] }) : null
			]
		})]
	});
}
var inputClass = "mt-1.5 h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-ring";
function Field({ label, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "block text-xs font-medium text-muted-foreground",
		children: [label, children]
	});
}
function ListingCard({ listing, comparables }) {
	const address = propertyAddress(listing) || "Address unavailable";
	const priceEstimate = estimateMissingPrice({
		price: listing.price,
		region: listing.state,
		city: listing.city,
		area: listing.squareFootage,
		bedrooms: listing.bedrooms
	}, comparables.filter((item) => item.listingType === listing.listingType).map((item) => ({
		price: item.price,
		region: item.state,
		city: item.city,
		area: item.squareFootage,
		bedrooms: item.bedrooms
	})));
	const price = typeof listing.price === "number" && Number.isFinite(listing.price) ? new Intl.NumberFormat("en-US", {
		style: "currency",
		currency: "USD",
		maximumFractionDigits: 0
	}).format(listing.price) : priceEstimate ? `Est. ${new Intl.NumberFormat("en-US", {
		style: "currency",
		currency: "USD",
		maximumFractionDigits: 0
	}).format(priceEstimate.amount)}` : "Price unavailable";
	const facts = [
		listing.bedrooms != null ? {
			label: "Beds",
			value: listing.bedrooms.toLocaleString(),
			icon: BedDouble
		} : null,
		listing.bathrooms != null ? {
			label: "Baths",
			value: listing.bathrooms.toLocaleString(),
			icon: Bath
		} : null,
		listing.squareFootage != null ? {
			label: "Interior",
			value: `${listing.squareFootage.toLocaleString()} sq ft`,
			icon: Ruler
		} : null,
		listing.lotSize != null ? {
			label: "Lot",
			value: `${listing.lotSize.toLocaleString()} sq ft`,
			icon: MapPin
		} : null,
		listing.yearBuilt != null ? {
			label: "Built",
			value: String(listing.yearBuilt),
			icon: CalendarDays
		} : null,
		listing.daysOnMarket != null ? {
			label: "On market",
			value: `${listing.daysOnMarket} days`,
			icon: Clock3
		} : null
	].filter((fact) => fact !== null);
	const sourceUrlValue = listing.url ?? listing["listingUrl"] ?? listing["sourceUrl"];
	const sourceUrl = typeof sourceUrlValue === "string" && /^https:\/\//i.test(sourceUrlValue) ? sourceUrlValue : void 0;
	const listedDate = listing.listedDate ? new Date(listing.listedDate) : null;
	const listedDateLabel = listedDate && Number.isFinite(listedDate.getTime()) ? listedDate.toLocaleDateString("en-US", {
		year: "numeric",
		month: "short",
		day: "numeric"
	}) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-lg shadow-black/10",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between gap-3 border-b border-border bg-gradient-to-r from-blue-500/10 via-card to-card px-5 py-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-blue-200",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-4 w-4" }), "RentCast listing"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "rounded-full border border-blue-300/20 bg-blue-500/10 px-2.5 py-1 text-xs font-semibold text-blue-200",
				children: listing.status || "Status unavailable"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-1 flex-col p-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs font-semibold uppercase tracking-wide text-muted-foreground",
					children: [listing.listingType === "rental" ? "For rent" : "For sale", listing.propertyType ? ` · ${listing.propertyType}` : ""]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-2",
					children: [typeof listing.price === "number" && Number.isFinite(listing.price) && listing.price > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DiscountedPrice, {
						price: listing.price,
						format: (amount) => new Intl.NumberFormat("en-US", {
							style: "currency",
							currency: "USD",
							maximumFractionDigits: 0
						}).format(amount),
						originalClassName: "text-sm text-muted-foreground",
						discountedClassName: "text-2xl font-bold text-primary-light"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-3xl font-bold tracking-tight text-foreground",
						children: price
					}), priceEstimate ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-xs text-muted-foreground",
						children: [estimateBasisLabel(priceEstimate.basis), " · not source-listed"]
					}) : null] }), listing.listingType === "rental" && typeof listing.price === "number" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-sm font-medium text-muted-foreground",
						children: "/ month"
					}) : null]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "mt-3 flex min-h-12 items-start gap-2 font-semibold leading-6 text-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "mt-1 h-4 w-4 shrink-0 text-blue-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "line-clamp-2",
						children: address
					})]
				}),
				facts.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
					className: "mt-5 grid grid-cols-2 gap-2 border-y border-border py-3 sm:grid-cols-3",
					children: facts.map(({ label, value, icon: Icon }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg bg-elevated/60 px-3 py-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dt", {
							className: "flex items-center gap-1.5 text-xs text-muted-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-3.5 w-3.5" }), label]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
							className: "mt-1 text-sm font-semibold text-foreground",
							children: value
						})]
					}, label))
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-5 border-y border-border py-3 text-sm text-muted-foreground",
					children: "Detailed property facts aren’t available for this listing."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-auto pt-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mb-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-subtle",
							children: [listedDateLabel ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Listed ", listedDateLabel] }) : null, listing.lastSeenDate ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"Updated",
								" ",
								new Date(listing.lastSeenDate).toLocaleDateString("en-US", {
									month: "short",
									day: "numeric",
									year: "numeric"
								})
							] }) : null]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mb-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RentCastActions, { listing })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: rentCastDetailHref(listing),
								className: "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground hover:bg-primary-hover",
								children: ["Analyze property", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
							}), sourceUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: sourceUrl,
								target: "_blank",
								rel: "noreferrer",
								className: "text-center text-xs font-medium text-blue-200 underline-offset-4 hover:underline",
								children: "View original listing"
							}) : null]
						})
					]
				})
			]
		})]
	});
}
//#endregion
export { PropertyIntelligencePage as component };
