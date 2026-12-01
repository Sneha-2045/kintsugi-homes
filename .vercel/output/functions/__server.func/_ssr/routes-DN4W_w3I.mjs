import { o as __toESM } from "../_runtime.mjs";
import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { b as Link, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { t as Button } from "./Button-CPGp28X8.mjs";
import { A as Plane, B as MapPin, Ct as CalendarCheck, Ft as BadgeDollarSign, H as Lock, Ht as ArrowDownRight, It as BadgeCheck, Lt as ArrowUpRight, Mt as BedDouble, N as Music, Nt as Bath, Pt as BadgePercent, Q as Hotel, Rt as ArrowRight, St as CalendarDays, U as LockKeyhole, Y as LandPlot, Z as House, _ as ShieldCheck, b as SearchCheck, bt as Check, dt as CreditCard, f as Star, ft as Compass, h as SlidersHorizontal, i as Volume2, it as Gavel, k as Play, l as Ticket, m as Sparkles, n as X, q as Lightbulb, r as WalletCards, rt as Gift, s as Trophy, ut as Earth, wt as Building2, x as Scale, xt as ChartColumn, y as Search, yt as ChevronDown, z as Map$1 } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./Badge-1Tn9djyQ.mjs";
import { n as tranchiProperties, r as usListings } from "./tranchi-properties-BBxbNZmr.mjs";
import { a as formatUsd, s as properties } from "./properties-DbiSiJnm.mjs";
import { t as DiscountedPrice } from "./DiscountedPrice-DhVLLlOH.mjs";
import { t as PropertyCard } from "./PropertyCard-DHSWLe2W.mjs";
import { t as articles } from "./articles-CkVsTs-N.mjs";
import { n as api, t as ApiError } from "./api-gSiEXmg5.mjs";
import { a as getUsStateCode, c as stateNames, s as stateCodes } from "./us-states-BxZD4mdC.mjs";
import { n as useAuth } from "./AuthProvider-6-5gizdO.mjs";
import { t as regions } from "./regions-CcVtVm6Z.mjs";
import { t as Modal } from "./Modal-DkCBuAjr.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-DN4W_w3I.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var tabs = [
	"Buy",
	"Rent",
	"Foreclosure",
	"Auction",
	"Investment"
];
var markets = [
	{
		name: "Florida",
		detail: "Sunshine state deals"
	},
	{
		name: "Georgia",
		detail: "Atlanta & beyond"
	},
	{
		name: "North Carolina",
		detail: "New listings weekly"
	},
	{
		name: "Japan",
		detail: "Akiya & investment"
	}
];
function HeroSearch() {
	const navigate = useNavigate();
	const [tab, setTab] = (0, import_react.useState)("Foreclosure");
	const [query, setQuery] = (0, import_react.useState)("");
	const [budget, setBudget] = (0, import_react.useState)(32e4);
	const [rentalMin, setRentalMin] = (0, import_react.useState)("");
	const [rentalType, setRentalType] = (0, import_react.useState)("");
	const [rentalBeds, setRentalBeds] = (0, import_react.useState)("");
	const [rentalBaths, setRentalBaths] = (0, import_react.useState)("");
	const [rentalAvailability, setRentalAvailability] = (0, import_react.useState)("");
	const [rentalFurnished, setRentalFurnished] = (0, import_react.useState)("");
	const [rentalLease, setRentalLease] = (0, import_react.useState)("");
	const [rentalAmenities, setRentalAmenities] = (0, import_react.useState)([]);
	const [rentalMatches, setRentalMatches] = (0, import_react.useState)(null);
	const [rentalCountLoading, setRentalCountLoading] = (0, import_react.useState)(false);
	const matchingListings = usListings.filter((listing) => {
		if (!(listing.priceUsd > 0 && listing.priceUsd <= budget)) return false;
		const term = query.trim().toLowerCase();
		if (term && ![
			listing.title,
			listing.location,
			...listing.tags
		].filter(Boolean).join(" ").toLowerCase().includes(term)) return false;
		if (tab === "Foreclosure") return listing.dealCategory === "Foreclosure Sale" || listing.tags.includes("Foreclosure");
		if (tab === "Auction") return Boolean(listing.auctionDate) || listing.tags.includes("Auction");
		if (tab === "Investment") return listing.dealCategory === "Investment" || listing.tags.includes("Investment");
		return true;
	}).length;
	(0, import_react.useEffect)(() => {
		const params = new URLSearchParams(window.location.search);
		if (params.get("rentMode") !== "1") return;
		setTab("Rent");
		setQuery(params.get("rentQ") ?? "");
		setRentalMin(params.get("rentMin") ?? "");
		setBudget(Number(params.get("rentMax")) || 3200);
		setRentalType(params.get("rentType") ?? "");
		setRentalBeds(params.get("rentStudio") === "true" ? "0" : params.get("rentBeds") ?? "");
		setRentalBaths(params.get("rentBaths") ?? "");
		setRentalAvailability(params.get("rentAvailability") ?? "");
		setRentalFurnished(params.get("rentFurnished") ?? "");
		setRentalLease(params.get("rentLease") ?? "");
		setRentalAmenities(params.getAll("rentAmenity"));
	}, []);
	(0, import_react.useEffect)(() => {
		if (tab !== "Rent") return;
		const controller = new AbortController();
		const timer = window.setTimeout(async () => {
			setRentalCountLoading(true);
			try {
				const params = new URLSearchParams({
					offset: "0",
					maxRent: String(budget)
				});
				params.set("preview", "1");
				if (query.trim()) params.set("q", query.trim());
				if (rentalMin) params.set("minRent", rentalMin);
				if (rentalType) params.set("type", rentalType);
				if (rentalBeds === "0") params.set("studio", "true");
				else if (rentalBeds) params.set("beds", rentalBeds);
				if (rentalBaths) params.set("bathrooms", rentalBaths);
				if (rentalAvailability) params.set("availability", rentalAvailability);
				if (rentalFurnished) params.set("furnished", rentalFurnished);
				if (rentalLease) params.set("leaseDuration", rentalLease);
				rentalAmenities.forEach((amenity) => params.append("amenity", amenity));
				const response = await fetch(`/api/rentals?${params.toString()}`, { signal: controller.signal });
				if (!response.ok) throw new Error("Rental count unavailable");
				const result = await response.json();
				setRentalMatches(result.totalCount ?? 0);
			} catch {
				if (!controller.signal.aborted) setRentalMatches(null);
			} finally {
				if (!controller.signal.aborted) setRentalCountLoading(false);
			}
		}, 350);
		return () => {
			window.clearTimeout(timer);
			controller.abort();
		};
	}, [
		tab,
		budget,
		query,
		rentalMin,
		rentalType,
		rentalBeds,
		rentalBaths,
		rentalAvailability,
		rentalFurnished,
		rentalLease,
		rentalAmenities
	]);
	const searchResultsUrl = () => {
		const params = new URLSearchParams({
			category: tab.toLowerCase(),
			maxPrice: String(budget)
		});
		if (query.trim()) params.set("q", query.trim());
		if (tab === "Rent") {
			if (rentalMin) params.set("minPrice", rentalMin);
			if (rentalType) params.set("propertyType", rentalType);
			if (rentalBeds) params.set("bedrooms", rentalBeds);
			if (rentalBaths) params.set("bathrooms", rentalBaths);
			if (rentalAvailability) params.set("availability", rentalAvailability);
			if (rentalFurnished) params.set("furnished", rentalFurnished);
			if (rentalLease) params.set("leaseDuration", rentalLease);
			rentalAmenities.forEach((amenity) => params.append("amenity", amenity));
		}
		return `/properties/search?${params.toString()}`;
	};
	const onSubmit = (e) => {
		e.preventDefault();
		window.location.assign(searchResultsUrl());
	};
	const searchFor = (market) => {
		if (market === "Japan") navigate({
			to: "/search",
			search: { q: "Japan" }
		});
		else navigate({
			to: "/us-properties",
			search: { q: market }
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "relative isolate overflow-hidden border-b border-border bg-[#07111f]",
		"aria-labelledby": "hero-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: "/images/miami-1369.avif",
				alt: "",
				"aria-hidden": "true",
				fetchPriority: "high",
				className: "hero-photo absolute inset-0 h-full w-full object-cover object-center"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 z-[1] bg-[linear-gradient(90deg,rgba(5,12,23,.94)_0%,rgba(5,12,23,.82)_52%,rgba(5,12,23,.62)_100%)]" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 z-[1] bg-[radial-gradient(ellipse_at_78%_10%,rgba(42,91,157,.24),transparent_42%),linear-gradient(0deg,rgba(5,12,23,.45),transparent_48%)]" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "container-page relative z-10 py-12 sm:py-16 lg:py-20",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid min-w-0 items-center gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(340px,.72fr)] lg:gap-14",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "hero-enter min-w-0 max-w-3xl",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-semibold tracking-wide text-slate-200",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "relative flex h-2 w-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "relative inline-flex h-2 w-2 rounded-full bg-emerald-400" })]
								}), "PROPERTY SIGNAL · LIVE INVENTORY"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								id: "hero-title",
								className: "max-w-3xl break-words text-[clamp(2rem,8.5vw,3rem)] font-bold leading-[1.04] tracking-tight text-white sm:text-5xl lg:text-[68px]",
								children: tab === "Rent" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-primary-light",
									children: "Find Your Next Home to Rent."
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									"More than a property.",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-primary-light",
										children: "Your next opportunity."
									})
								] })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-5 max-w-xl text-base leading-7 text-slate-300 sm:text-lg",
								children: tab === "Rent" ? "Explore rental properties across all 50 U.S. states. Find a home that fits your lifestyle and budget." : "Discover exceptional homes, explore foreclosure opportunities, and find smarter ways to invest — all in one place."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-8 max-w-2xl overflow-hidden rounded-2xl border border-white/15 bg-[#111e30] shadow-2xl shadow-black/30",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										role: "group",
										"aria-label": "Choose property category",
										className: "no-scrollbar flex gap-1 overflow-x-auto border-b border-white/10 px-3 pt-2 sm:px-5",
										children: tabs.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												setTab(item);
												setBudget(item === "Rent" ? 3200 : 32e4);
											},
											"aria-pressed": tab === item,
											className: cn("relative px-4 py-3 text-sm font-semibold transition-colors", tab === item ? "text-white" : "text-slate-400 hover:text-white"),
											children: [item, tab === item && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-primary-light" })]
										}, item))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
										onSubmit,
										className: `grid gap-3 p-3 sm:p-4 ${tab === "Rent" ? "sm:grid-cols-2" : "sm:grid-cols-[minmax(0,1fr)_auto]"}`,
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												htmlFor: "hero-search",
												className: "sr-only",
												children: "Search by city, state, or ZIP code"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-white/15 bg-[#0b1422] px-4 focus-within:border-primary-light/70 focus-within:ring-2 focus-within:ring-primary/30",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-5 w-5 shrink-0 text-primary-light" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														id: "hero-search",
														type: "search",
														value: query,
														onChange: (e) => setQuery(e.target.value),
														placeholder: tab === "Rent" ? "City, state, ZIP or neighborhood" : "City, state, or ZIP code",
														className: "h-12 min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-slate-400"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														"aria-label": tab === "Rent" ? "Adjust maximum monthly rent" : "Adjust maximum home price",
														"aria-controls": "hero-budget",
														onClick: () => document.getElementById("hero-budget")?.focus(),
														className: "hidden rounded-md p-2 text-slate-300 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light sm:block",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, { className: "h-4 w-4" })
													})
												]
											}),
											tab === "Rent" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
													className: "sr-only",
													htmlFor: "rental-min",
													children: "Minimum monthly rent"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													id: "rental-min",
													type: "number",
													min: "0",
													value: rentalMin,
													onChange: (event) => setRentalMin(event.target.value),
													placeholder: "Min monthly rent",
													className: "h-12 min-w-0 rounded-xl border border-white/15 bg-[#0b1422] px-4 text-sm text-white outline-none placeholder:text-slate-400 focus:border-primary-light/70"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
													className: "sr-only",
													htmlFor: "rental-type",
													children: "Property type"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
													id: "rental-type",
													value: rentalType,
													onChange: (event) => setRentalType(event.target.value),
													className: "h-12 min-w-0 rounded-xl border border-white/15 bg-[#0b1422] px-4 text-sm text-white outline-none focus:border-primary-light/70",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "",
														children: "Any property type"
													}), [
														"Apartment",
														"House",
														"Condo",
														"Townhouse",
														"Studio",
														"Duplex"
													].map((type) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: type }, type))]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
													className: "sr-only",
													htmlFor: "rental-beds",
													children: "Bedrooms"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
													id: "rental-beds",
													value: rentalBeds,
													onChange: (event) => setRentalBeds(event.target.value),
													className: "h-12 min-w-0 rounded-xl border border-white/15 bg-[#0b1422] px-4 text-sm text-white outline-none focus:border-primary-light/70",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "",
															children: "Any bedrooms"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "0",
															children: "Studio"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "1",
															children: "1+ bedrooms"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "2",
															children: "2+ bedrooms"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "3",
															children: "3+ bedrooms"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "4",
															children: "4+ bedrooms"
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
													className: "sr-only",
													htmlFor: "rental-baths",
													children: "Bathrooms"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
													id: "rental-baths",
													value: rentalBaths,
													onChange: (event) => setRentalBaths(event.target.value),
													className: "h-12 min-w-0 rounded-xl border border-white/15 bg-[#0b1422] px-4 text-sm text-white outline-none focus:border-primary-light/70",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "",
														children: "Any bathrooms"
													}), [
														1,
														2,
														3,
														4
													].map((baths) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
														value: baths,
														children: [baths, "+ bathrooms"]
													}, baths))]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
													className: "sr-only",
													htmlFor: "rental-availability",
													children: "Availability"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
													id: "rental-availability",
													value: rentalAvailability,
													onChange: (event) => setRentalAvailability(event.target.value),
													className: "h-12 min-w-0 rounded-xl border border-white/15 bg-[#0b1422] px-4 text-sm text-white outline-none focus:border-primary-light/70",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "",
															children: "Any availability"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "now",
															children: "Available now"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "soon",
															children: "Available soon"
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
													className: "sr-only",
													htmlFor: "rental-furnished",
													children: "Furnishing"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
													id: "rental-furnished",
													value: rentalFurnished,
													onChange: (event) => setRentalFurnished(event.target.value),
													className: "h-12 min-w-0 rounded-xl border border-white/15 bg-[#0b1422] px-4 text-sm text-white outline-none focus:border-primary-light/70",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "",
															children: "Any furnishing"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "true",
															children: "Furnished"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "false",
															children: "Unfurnished"
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
													className: "sr-only",
													htmlFor: "rental-lease",
													children: "Lease duration"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
													id: "rental-lease",
													value: rentalLease,
													onChange: (event) => setRentalLease(event.target.value),
													className: "h-12 min-w-0 rounded-xl border border-white/15 bg-[#0b1422] px-4 text-sm text-white outline-none focus:border-primary-light/70",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "",
															children: "Any lease duration"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "short",
															children: "Short-term"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "long",
															children: "Long-term"
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
													className: "sm:col-span-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
														className: "mb-2 text-xs font-semibold text-slate-300",
														children: "Amenities"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "flex flex-wrap gap-x-4 gap-y-2",
														children: [
															"Pool",
															"Gym",
															"Parking",
															"Pet Friendly",
															"Laundry",
															"Dishwasher",
															"Balcony"
														].map((amenity) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
															className: "flex items-center gap-2 text-xs text-slate-300",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
																type: "checkbox",
																checked: rentalAmenities.includes(amenity),
																onChange: (event) => setRentalAmenities((current) => event.target.checked ? [...current, amenity] : current.filter((item) => item !== amenity)),
																className: "accent-blue-400"
															}), amenity]
														}, amenity))
													})]
												})
											] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												type: "submit",
												size: "lg",
												className: "h-12 rounded-xl px-6",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4" }),
													" ",
													tab === "Rent" ? "Search Rentals" : "Explore homes"
												]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-x-4 gap-y-2 px-5 pb-4 text-xs text-slate-400",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Popular:" }), [
											"Miami, FL",
											"Atlanta, GA",
											"Charlotte, NC"
										].map((place) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setQuery(place),
											className: "text-slate-200 underline decoration-white/20 underline-offset-4 transition hover:text-white",
											children: place
										}, place))]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-300",
								children: [tab === "Rent" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "font-mono text-white",
										children: rentalMatches?.toLocaleString("en-US") ?? "—"
									}),
									" ",
									"matching rental listings"
								] }) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, { className: "h-4 w-4 text-primary-light" }), " Auction dates shown when available"]
								})]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
						className: "hero-enter relative mx-auto w-full min-w-0 max-w-md [animation-delay:140ms] lg:mx-0 lg:justify-self-end",
						"aria-label": "Home affordability planner",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute -inset-3 rounded-[2rem] bg-primary/20 blur-2xl" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative rounded-[1.5rem] border border-white/15 bg-[#111e30] p-4 shadow-2xl sm:p-7",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col items-start gap-3 sm:flex-row sm:justify-between sm:gap-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 text-xs font-bold uppercase tracking-[.14em] text-primary-light",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4" }), " Smart home finder"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "mt-3 text-[clamp(1.25rem,6vw,1.5rem)] font-bold text-white",
										children: "Set your comfort zone"
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rounded-full border border-emerald-300/20 bg-emerald-300/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-200",
										children: "QUICK ESTIMATE"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-6 rounded-2xl border border-white/10 bg-[#0b1422] p-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-end justify-between gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-slate-400",
												children: tab === "Rent" ? "Monthly rental budget" : "Target home price"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "mt-1 font-mono text-3xl font-bold tracking-tight text-white",
												children: [
													"$",
													tab === "Rent" ? budget.toLocaleString() : budget.toLocaleString(),
													tab === "Rent" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "ml-1 text-sm font-medium text-slate-400",
														children: "/mo"
													}) : null
												]
											})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BadgeDollarSign, { className: "mb-1 h-7 w-7 text-primary-light" })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											id: "hero-budget",
											"aria-label": tab === "Rent" ? "Maximum monthly rental budget" : "Maximum home price",
											type: "range",
											min: tab === "Rent" ? "500" : "100000",
											max: tab === "Rent" ? "10000" : "800000",
											step: tab === "Rent" ? "100" : "10000",
											value: budget,
											onChange: (event) => setBudget(Number(event.target.value)),
											className: "mt-5 h-2 w-full cursor-pointer accent-blue-400"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-2 flex justify-between text-[11px] text-slate-500",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: tab === "Rent" ? "$500/mo" : "$100k" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: tab === "Rent" ? "$10k/mo" : "$800k" })]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-4 grid grid-cols-2 gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-white/10 bg-[#0b1422] p-4",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-slate-300",
											children: tab === "Rent" ? "Matching rental homes" : "Matching indexed listings"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-1 text-xl font-bold text-white",
											children: [tab === "Rent" ? rentalCountLoading ? "…" : rentalMatches?.toLocaleString() ?? "—" : matchingListings.toLocaleString(), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-medium text-slate-300",
												children: " homes"
											})]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-white/10 bg-[#0b1422] p-4",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-slate-300",
											children: "Search signal"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-1 flex items-center gap-1.5 text-sm font-semibold text-emerald-300",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "h-4 w-4" }), " Live listings"]
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										window.location.assign(searchResultsUrl());
									},
									className: "mt-5 flex w-full items-center justify-between rounded-xl bg-primary px-4 py-3.5 text-sm font-bold text-white transition hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#111e30]",
									children: [
										tab === "Rent" ? "Find rentals in my range" : "Find homes in my range",
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-3 text-[11px] leading-4 text-slate-400",
									children: tab === "Rent" ? "Rental matches are counted from the active nationwide rentals feed." : "Counts reflect priced listings in the selected property category."
								})
							]
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-12 border-t border-white/15 pt-5 sm:mt-14",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-3 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold uppercase tracking-[.16em] text-slate-400",
							children: "Explore markets"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDownRight, { className: "h-4 w-4 text-slate-500" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-2 gap-2 sm:grid-cols-4",
						children: markets.map((market) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => searchFor(market.name),
							className: "group flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#111e30] px-4 py-3 text-left transition hover:border-primary-light/40 hover:bg-[#172941]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-sm font-semibold text-white",
								children: market.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mt-0.5 block text-xs text-slate-400",
								children: market.detail
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "h-4 w-4 shrink-0 text-slate-500 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary-light" })]
						}, market.name))
					})]
				})]
			})
		]
	});
}
var listingPhoto = (index) => usListings[index]?.images?.find(Boolean) ?? "/images/miami-1369.avif";
var japanPhoto = properties[0]?.images?.find(Boolean) ?? "/images/miami-1369.avif";
var discoveries = [
	{
		number: "01",
		icon: Map$1,
		label: "See the market",
		title: "Explore homes on a map",
		body: "Scan available U.S. listings by place and get a feel for the neighborhoods on your shortlist.",
		action: "Open map",
		href: "/map",
		image: listingPhoto(0)
	},
	{
		number: "02",
		icon: Scale,
		label: "Make a shortlist",
		title: "Compare properties side by side",
		body: "Put the details that matter next to each other as you decide which homes deserve a closer look.",
		action: "Start comparing",
		href: "/compare",
		image: listingPhoto(5)
	},
	{
		number: "03",
		icon: ChartColumn,
		label: "Look beyond the listing",
		title: "Get a property intelligence brief",
		body: "Explore available property context and insights to guide your next research steps.",
		action: "Explore insights",
		href: "/property-intelligence",
		image: listingPhoto(12)
	},
	{
		number: "04",
		icon: Earth,
		label: "Take a different path",
		title: "Discover homes across Japan",
		body: "Browse distinctive homes, land, and akiya opportunities across Japan’s regions.",
		action: "Explore Japan",
		href: "/search?q=Japan",
		image: japanPhoto
	}
];
function HomeDiscovery() {
	const sectionRef = (0, import_react.useRef)(null);
	const [visible, setVisible] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const section = sectionRef.current;
		if (!section || typeof IntersectionObserver === "undefined") {
			setVisible(true);
			return;
		}
		const observer = new IntersectionObserver(([entry]) => {
			if (entry?.isIntersecting) {
				setVisible(true);
				observer.disconnect();
			}
		}, { threshold: .12 });
		observer.observe(section);
		return () => observer.disconnect();
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		ref: sectionRef,
		className: `home-reveal bg-background py-16 md:py-24 ${visible ? "is-visible" : ""}`,
		"aria-labelledby": "discovery-title",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "container-page",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col justify-between gap-6 md:flex-row md:items-end",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "max-w-2xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[.16em] text-primary-light",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4" }), " Your search, with more possibilities"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "discovery-title",
							className: "mt-3 text-3xl font-bold text-foreground md:text-4xl",
							children: "Where would you like to go next?"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-base leading-7 text-muted-foreground",
							children: "Go beyond the first search. Explore markets, compare your shortlist, and find the tools that fit your next move."
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					href: "/us-properties",
					className: "inline-flex min-h-11 items-center gap-2 self-start rounded-lg border border-border px-4 py-2.5 text-sm font-semibold text-foreground transition hover:border-primary/50 hover:bg-elevated md:self-auto",
					children: ["Browse all U.S. listings ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Compass, { className: "h-4 w-4 text-primary-light" })]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-4",
				children: discoveries.map((item) => {
					const Icon = item.icon;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "home-reveal-card",
						style: { animationDelay: `${Number(item.number) * 85}ms` },
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: item.href,
							className: "group relative flex h-full min-h-72 flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0b1422] p-5 shadow-lg shadow-black/10 transition duration-300 hover:-translate-y-1 hover:border-primary-light/60 hover:shadow-[0_22px_55px_-25px_rgba(59,130,246,.7)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transform-none motion-reduce:transition-none sm:p-6",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: item.image,
									alt: "",
									"aria-hidden": "true",
									loading: "lazy",
									className: "absolute inset-0 h-full w-full object-cover opacity-45 transition duration-700 ease-out group-hover:scale-110 group-hover:opacity-55 motion-reduce:transform-none motion-reduce:transition-none"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08111e] via-[#0b1422]/85 to-[#0b1422]/45 transition-colors duration-300 group-hover:via-[#0b1422]/75" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_5%,rgba(59,130,246,.22),transparent_38%)] opacity-60 transition-opacity group-hover:opacity-100" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "relative flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "grid h-11 w-11 place-items-center rounded-xl border border-white/20 bg-[#08111e]/80 text-blue-200 shadow-lg backdrop-blur-sm transition duration-300 group-hover:border-blue-200/50 group-hover:bg-blue-500/20",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-5 w-5" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono text-xs text-white/65",
										children: item.number
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "relative mt-7 text-xs font-bold uppercase tracking-[.12em] text-blue-100/90",
									children: item.label
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "relative mt-2 text-xl font-bold leading-snug text-white drop-shadow-sm",
									children: item.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "relative mt-2 flex-1 text-sm leading-6 text-slate-200",
									children: item.body
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "relative mt-5 inline-flex items-center gap-2 text-sm font-bold text-blue-200 transition-colors group-hover:text-white",
									children: [item.action, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" })]
								})
							]
						})
					}, item.number);
				})
			})]
		})
	});
}
var values = [
	{
		icon: Compass,
		title: "Discover more",
		text: "Explore foreclosure listings, U.S. homes, and distinctive Japanese properties from one place."
	},
	{
		icon: SearchCheck,
		title: "Search smarter",
		text: "Use location, price, and property details to narrow down the opportunities worth a closer look."
	},
	{
		icon: Earth,
		title: "Explore supported markets",
		text: "Move between U.S. states and Japan regions, with listings and market context in one experience."
	},
	{
		icon: ShieldCheck,
		title: "Make informed moves",
		text: "Compare available details, review listing sources, and know what to verify before taking a next step."
	}
];
function HomeValueSections() {
	const storyImage = usListings.find((listing) => listing.images?.[0])?.images?.[0] ?? "/images/miami-1369.avif";
	const ctaImage = properties.find((property) => property.images?.[0])?.images?.[0] ?? "/images/miami-1369.avif";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "bg-surface py-16 text-foreground md:py-24",
			"aria-labelledby": "why-title",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "container-page",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-3xl text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-bold uppercase tracking-[.18em] text-primary-light",
							children: "Why Rylestate"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "why-title",
							className: "mt-3 text-3xl font-bold tracking-tight text-foreground md:text-5xl",
							children: "Real estate discovery, made smarter."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-4 text-base leading-7 text-muted-foreground md:text-lg",
							children: "Useful tools and property context to help you explore at your own pace."
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4",
					children: values.map((item) => {
						const Icon = item.icon;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "group rounded-2xl border border-border bg-card p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-blue-950/10",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary-light transition-colors group-hover:bg-primary group-hover:text-primary-foreground",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-5 w-5" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "mt-5 text-lg font-bold text-card-foreground",
									children: item.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm leading-6 text-muted-foreground",
									children: item.text
								})
							]
						}, item.title);
					})
				})]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "bg-background py-16 md:py-24",
			"aria-labelledby": "story-title",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "container-page",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid overflow-hidden rounded-3xl border border-border bg-card shadow-elevated lg:grid-cols-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "group relative min-h-72 overflow-hidden sm:min-h-96",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: storyImage,
								alt: "Home currently listed in the Rylestate property index",
								loading: "lazy",
								className: "h-full min-h-72 w-full object-cover transition duration-700 group-hover:scale-105 sm:min-h-96 motion-reduce:transform-none motion-reduce:transition-none"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-transparent" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "absolute bottom-5 left-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-slate-950/50 px-3 py-2 text-xs font-semibold text-white backdrop-blur",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4 text-blue-200" }), " New ways to explore"]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col justify-center p-7 sm:p-10 lg:p-12",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-bold uppercase tracking-[.16em] text-primary-light",
								children: "A different kind of property search"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								id: "story-title",
								className: "mt-4 text-3xl font-bold leading-tight text-foreground md:text-4xl",
								children: "Your next opportunity is out there."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-4 max-w-xl text-base leading-7 text-muted-foreground",
								children: "From everyday homes to distinctive investment opportunities, discover a better way to explore real estate. Start with a place, a price range, or simply a possibility."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/us-properties",
								className: "mt-7 inline-flex min-h-12 w-fit items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground transition hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:ring-offset-2 focus-visible:ring-offset-card",
								children: ["Start exploring ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
							})
						]
					})]
				})
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "relative isolate overflow-hidden py-16 md:py-20",
			"aria-labelledby": "final-cta-title",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: ctaImage,
					alt: "",
					"aria-hidden": "true",
					loading: "lazy",
					className: "absolute inset-0 z-0 h-full w-full object-cover"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 z-[1] bg-[linear-gradient(90deg,rgba(5,12,23,.95),rgba(5,12,23,.76))]" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "container-page relative z-10",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mx-auto max-w-3xl text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-bold uppercase tracking-[.18em] text-blue-200",
								children: "Make your next move count"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								id: "final-cta-title",
								className: "mt-3 text-3xl font-bold text-white md:text-5xl",
								children: "The next move could be your best one yet."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-200 md:text-lg",
								children: "Explore properties, discover opportunities, and take the next step with Rylestate."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-7 flex flex-wrap justify-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									size: "lg",
									className: "h-12",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/us-properties",
										children: "Explore properties"
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									variant: "outline",
									size: "lg",
									className: "h-12 border-white/35 bg-white/10 text-white hover:bg-white/20",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/pricing",
										children: "Start your free trial"
									})
								})]
							})
						]
					})
				})
			]
		})
	] });
}
var categoryPhoto = (photoId) => `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=1200&q=80`;
var opportunities = [
	{
		title: "Foreclosure homes",
		description: "Find homes with a different path to ownership.",
		image: categoryPhoto("photo-1568605114967-8130f3a36994"),
		icon: House,
		href: "/us-properties?category=Foreclosure%20Sale"
	},
	{
		title: "Auction properties",
		description: "Explore listings with auction dates when provided.",
		image: categoryPhoto("photo-1600585154340-be6161a56a0c"),
		icon: Gavel,
		href: "/us-properties?category=Auction"
	},
	{
		title: "Investment opportunities",
		description: "Research properties and opportunities from multiple sources.",
		image: categoryPhoto("photo-1486406146926-c627a92ad1ab"),
		icon: Lightbulb,
		href: "/us-properties?category=Investment"
	},
	{
		title: "Apartments in Japan",
		description: "Explore compact city homes and apartment listings.",
		image: categoryPhoto("photo-1600607687939-ce8a6c25118c"),
		icon: Building2,
		href: "/category/apartment"
	},
	{
		title: "Land & plots",
		description: "Find a place to build, restore, or make your own.",
		image: categoryPhoto("photo-1516156008625-3a9d6067fab5"),
		icon: LandPlot,
		href: "/category/land"
	},
	{
		title: "Distinctive homes",
		description: "Browse homes across the U.S. and regions of Japan.",
		image: categoryPhoto("photo-1613490493576-7fde63acd811"),
		icon: Sparkles,
		href: "/search"
	}
];
function OpportunityCategories() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "bg-background py-16 text-foreground md:py-24",
		"aria-labelledby": "opportunities-title",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "container-page",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto max-w-3xl text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-bold uppercase tracking-[.18em] text-primary-light",
						children: "Explore opportunities"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "opportunities-title",
						className: "mt-3 text-3xl font-bold tracking-tight text-foreground md:text-5xl",
						children: "Every property has a possibility."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 text-base leading-7 text-muted-foreground md:text-lg",
						children: "Start with the kind of move you have in mind. See what’s available, then follow the details that matter to you."
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
				children: opportunities.map((item) => {
					const Icon = item.icon;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "min-w-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: item.href,
							className: "group relative flex min-h-72 overflow-hidden rounded-2xl border border-border bg-card shadow-md shadow-slate-900/10 transition duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-950/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: item.image,
									alt: "",
									"aria-hidden": "true",
									loading: "lazy",
									className: "absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110 motion-reduce:transform-none motion-reduce:transition-none"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-slate-950/15 transition-colors duration-300 group-hover:via-slate-950/60" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "relative mt-auto w-full p-5 sm:p-6",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "flex items-center justify-between",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "grid h-10 w-10 place-items-center rounded-xl border border-white/25 bg-slate-950/40 text-blue-200 backdrop-blur-sm",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-5 w-5" })
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "mt-5 text-xl font-bold text-white sm:text-2xl",
											children: item.title
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-2 max-w-sm text-sm leading-6 text-slate-200",
											children: item.description
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "mt-4 inline-flex items-center gap-2 text-sm font-bold text-blue-200 transition-colors group-hover:text-white",
											children: [
												"Explore category",
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" })
											]
										})
									]
								})
							]
						})
					}, item.title);
				})
			})]
		})
	});
}
function SectionHeader({ eyebrow, title, subtitle, action, align = "left", serif = false, className }) {
	const centered = align === "center";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("gap-6", centered ? "flex flex-col items-center text-center" : "grid grid-cols-[minmax(0,1fr)_auto] items-end", className),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: cn("min-w-0", centered && "max-w-3xl"),
			children: [
				eyebrow ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: cn("mb-4", centered && "flex justify-center"),
					children: eyebrow
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: cn("text-3xl font-bold text-foreground md:text-[44px] md:leading-[1.1]", serif && "font-serif tracking-normal"),
					children: title
				}),
				subtitle ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-base text-muted-foreground md:text-lg",
					children: subtitle
				}) : null
			]
		}), action ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "shrink-0",
			children: action
		}) : null]
	});
}
function PropertyCarousel({ properties }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3",
		children: properties.slice(0, 6).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
			className: "min-w-0",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PropertyCard, { property: p })
		}, p.id))
	}) });
}
var allUsListings = [...usListings, ...tranchiProperties];
var apifyListings = allUsListings.filter((property) => property.sourceDetails?.["foreclosureType"]);
var existingUsListings = allUsListings.filter((property) => !property.sourceDetails?.["foreclosureType"]);
function selectAcrossStates(listings, limit) {
	const buckets = /* @__PURE__ */ new Map();
	for (const listing of listings) {
		const state = listing.state ?? listing.prefecture ?? listing.location;
		const bucket = buckets.get(state) ?? [];
		bucket.push(listing);
		buckets.set(state, bucket);
	}
	for (const bucket of buckets.values()) bucket.sort((a, b) => Number(hasListingPhoto(b)) - Number(hasListingPhoto(a)));
	const selected = [];
	while (selected.length < limit) {
		let added = false;
		for (const bucket of buckets.values()) {
			const listing = bucket.shift();
			if (listing) {
				selected.push(listing);
				added = true;
				if (selected.length === limit) break;
			}
		}
		if (!added) break;
	}
	return selected;
}
var featuredUsListings = [...selectAcrossStates(apifyListings, 14), ...[...existingUsListings].sort((a, b) => Number(hasListingPhoto(b)) - Number(hasListingPhoto(a)))].slice(0, 20);
function hasListingPhoto(property) {
	return Array.isArray(property.images) && property.images.some((image) => Boolean(image?.trim()));
}
function FreshListings() {
	const [market, setMarket] = (0, import_react.useState)("us");
	const isJapan = market === "japan";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "bg-background py-16 md:py-24",
		"aria-labelledby": "fresh-title",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "container-page",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeader, {
					eyebrow: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: "blue",
						size: "md",
						children: "US & Japan inventory"
					}),
					title: "Homes Worth Discovering.",
					subtitle: isJapan ? "Handpicked homes and distinctive properties from across Japan. Confirm current price and availability with the listing publisher." : "Explore U.S. foreclosure homes and opportunities. Check each listing source for current details and sale terms.",
					action: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: isJapan ? "/search" : "/us-properties",
						search: isJapan ? { q: "Japan" } : {},
						className: "inline-flex items-center gap-2 text-sm font-semibold text-primary-light hover:text-primary",
						children: ["Browse all listings", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
					}),
					className: "mb-10"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "fresh-title",
					className: "sr-only",
					children: "Property listings by country"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-6 flex flex-wrap items-end justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-2xl font-semibold text-foreground",
						children: isJapan ? "Explore Japan" : "Explore U.S. opportunities"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted-foreground",
						children: isJapan ? "Japanese homes, akiya, land and apartments" : "Foreclosures, auctions, and bank-owned homes across U.S. markets"
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						role: "group",
						"aria-label": "Switch displayed properties",
						className: "inline-flex rounded-xl border border-border bg-surface p-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"aria-pressed": !isJapan,
							onClick: () => setMarket("us"),
							className: `inline-flex min-h-10 items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors sm:px-4 ${!isJapan ? "bg-primary font-extrabold text-primary-foreground shadow-sm ring-1 ring-inset ring-primary-light/50" : "text-muted-foreground hover:bg-elevated hover:text-foreground"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "🇺🇸"
							}), " United States"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"aria-pressed": isJapan,
							onClick: () => setMarket("japan"),
							className: `inline-flex min-h-10 items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors sm:px-4 ${isJapan ? "bg-primary font-extrabold text-primary-foreground shadow-sm ring-1 ring-inset ring-primary-light/50" : "text-muted-foreground hover:bg-elevated hover:text-foreground"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "🇯🇵"
							}), " Japan"]
						})]
					})]
				}), isJapan ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PropertyCarousel, { properties: properties.slice(0, 6) }) : allUsListings.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PropertyCarousel, { properties: featuredUsListings }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-4 text-sm text-muted-foreground",
					children: [
						"Showing 6 featured properties from ",
						allUsListings.length,
						" U.S. listings, including Zillow foreclosure, auction, and bank-owned inventory."
					]
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground",
					children: "No US listings are available right now."
				})] })
			]
		})
	});
}
var PAGE_SIZE = 20;
var states = [
	["AL", "Alabama"],
	["AK", "Alaska"],
	["AZ", "Arizona"],
	["AR", "Arkansas"],
	["CA", "California"],
	["CO", "Colorado"],
	["CT", "Connecticut"],
	["DE", "Delaware"],
	["FL", "Florida"],
	["GA", "Georgia"],
	["HI", "Hawaii"],
	["ID", "Idaho"],
	["IL", "Illinois"],
	["IN", "Indiana"],
	["IA", "Iowa"],
	["KS", "Kansas"],
	["KY", "Kentucky"],
	["LA", "Louisiana"],
	["ME", "Maine"],
	["MD", "Maryland"],
	["MA", "Massachusetts"],
	["MI", "Michigan"],
	["MN", "Minnesota"],
	["MS", "Mississippi"],
	["MO", "Missouri"],
	["MT", "Montana"],
	["NE", "Nebraska"],
	["NV", "Nevada"],
	["NH", "New Hampshire"],
	["NJ", "New Jersey"],
	["NM", "New Mexico"],
	["NY", "New York"],
	["NC", "North Carolina"],
	["ND", "North Dakota"],
	["OH", "Ohio"],
	["OK", "Oklahoma"],
	["OR", "Oregon"],
	["PA", "Pennsylvania"],
	["RI", "Rhode Island"],
	["SC", "South Carolina"],
	["SD", "South Dakota"],
	["TN", "Tennessee"],
	["TX", "Texas"],
	["UT", "Utah"],
	["VT", "Vermont"],
	["VA", "Virginia"],
	["WA", "Washington"],
	["WV", "West Virginia"],
	["WI", "Wisconsin"],
	["WY", "Wyoming"]
];
var emptyFilters = {
	q: "",
	type: "",
	minRent: "",
	maxRent: "",
	state: "",
	city: "",
	zipCode: "",
	neighborhood: "",
	beds: "",
	studio: false,
	bathrooms: "",
	sort: "",
	availability: "",
	furnished: "",
	leaseDuration: "",
	amenities: []
};
function filtersFromUrl() {
	if (typeof window === "undefined") return emptyFilters;
	const params = new URLSearchParams(window.location.search);
	return {
		q: params.get("rentQ") ?? "",
		type: params.get("rentType") ?? "",
		minRent: params.get("rentMin") ?? "",
		maxRent: params.get("rentMax") ?? "",
		state: params.get("rentState") ?? "",
		city: params.get("rentCity") ?? "",
		zipCode: params.get("rentZip") ?? "",
		neighborhood: params.get("rentNeighborhood") ?? "",
		beds: params.get("rentBeds") ?? "",
		studio: params.get("rentStudio") === "true",
		bathrooms: params.get("rentBaths") ?? "",
		sort: params.get("rentSort") ?? "",
		availability: params.get("rentAvailability") ?? "",
		furnished: params.get("rentFurnished") ?? "",
		leaseDuration: params.get("rentLease") ?? "",
		amenities: params.getAll("rentAmenity")
	};
}
function apiFilterParams(filters, offset) {
	const params = new URLSearchParams({ offset: String(offset) });
	if (filters.q.trim()) params.set("q", filters.q.trim());
	if (filters.type) params.set("type", filters.type);
	if (filters.minRent) params.set("minRent", filters.minRent);
	if (filters.maxRent) params.set("maxRent", filters.maxRent);
	if (filters.state) params.set("state", filters.state);
	if (filters.city.trim()) params.set("city", filters.city.trim());
	if (filters.zipCode.trim()) params.set("zipCode", filters.zipCode.trim());
	if (filters.neighborhood.trim()) params.set("neighborhood", filters.neighborhood.trim());
	if (filters.beds) params.set("beds", filters.beds);
	if (filters.studio) params.set("studio", "true");
	if (filters.bathrooms) params.set("bathrooms", filters.bathrooms);
	if (filters.sort) params.set("sort", filters.sort);
	if (filters.availability) params.set("availability", filters.availability);
	if (filters.furnished) params.set("furnished", filters.furnished);
	if (filters.leaseDuration) params.set("leaseDuration", filters.leaseDuration);
	filters.amenities.forEach((amenity) => params.append("amenity", amenity));
	return params;
}
function syncFiltersToUrl(filters) {
	const url = new URL(window.location.href);
	for (const [field, key] of Object.entries({
		q: "rentQ",
		type: "rentType",
		minRent: "rentMin",
		maxRent: "rentMax",
		state: "rentState",
		city: "rentCity",
		zipCode: "rentZip",
		neighborhood: "rentNeighborhood",
		beds: "rentBeds",
		studio: "rentStudio",
		bathrooms: "rentBaths",
		sort: "rentSort",
		availability: "rentAvailability",
		furnished: "rentFurnished",
		leaseDuration: "rentLease",
		amenities: "rentAmenity"
	})) {
		const value = filters[field];
		url.searchParams.delete(key);
		if (Array.isArray(value)) value.forEach((item) => url.searchParams.append(key, item));
		else if (value) url.searchParams.set(key, String(value));
	}
	window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
}
function cardTitle(listing) {
	return listing.buildingName || listing.addressLine1 || listing.address || `${listing.propertyType || "Rental home"} in ${listing.city}`;
}
function monthlyPrice(listing) {
	const label = listing.priceLabel?.trim().replace(/\s*\/\s*(?:mo|month)$/i, "");
	if (label) return label;
	const amount = listing.monthlyRent ?? listing.minRent ?? listing.price;
	return amount == null ? "Price unavailable" : `$${amount.toLocaleString()}`;
}
function ListingPhoto({ listing }) {
	const [failed, setFailed] = (0, import_react.useState)(false);
	if (!listing.imgSrc || failed) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex h-full w-full flex-col items-center justify-center gap-2 text-muted-foreground",
		"aria-label": "Property photo unavailable from Apify listing",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(House, {
			className: "h-10 w-10",
			"aria-hidden": "true"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-xs",
			children: "Photo unavailable"
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src: listing.imgSrc,
		alt: cardTitle(listing),
		loading: "lazy",
		onError: () => setFailed(true),
		className: "h-full w-full object-cover transition-transform group-hover:scale-105"
	});
}
function RentalListings() {
	const [rentals, setRentals] = (0, import_react.useState)([]);
	const [visibleCount, setVisibleCount] = (0, import_react.useState)(10);
	const [offset, setOffset] = (0, import_react.useState)(0);
	const [hasMore, setHasMore] = (0, import_react.useState)(true);
	const [matchingCount, setMatchingCount] = (0, import_react.useState)(0);
	const [stateCounts, setStateCounts] = (0, import_react.useState)({});
	const [statesResponded, setStatesResponded] = (0, import_react.useState)([]);
	const [rentalCities, setRentalCities] = (0, import_react.useState)([]);
	const [error, setError] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [liveSearchLoading, setLiveSearchLoading] = (0, import_react.useState)(false);
	const [liveSearchUnavailable, setLiveSearchUnavailable] = (0, import_react.useState)(false);
	const [draftFilters, setDraftFilters] = (0, import_react.useState)(filtersFromUrl);
	const [appliedFilters, setAppliedFilters] = (0, import_react.useState)(filtersFromUrl);
	const [filtersOpen, setFiltersOpen] = (0, import_react.useState)(false);
	const requestSequence = (0, import_react.useRef)(0);
	const activeRequestController = (0, import_react.useRef)(null);
	const loadPage = (0, import_react.useCallback)(async (nextOffset, filters, append) => {
		const requestId = ++requestSequence.current;
		activeRequestController.current?.abort();
		const controller = new AbortController();
		activeRequestController.current = controller;
		setLoading(true);
		setLiveSearchLoading(false);
		setLiveSearchUnavailable(false);
		setError("");
		try {
			const params = apiFilterParams(filters, nextOffset);
			const fetchResults = async () => {
				const response = await fetch(`/api/rentals?${params.toString()}`, {
					signal: controller.signal,
					cache: "no-store"
				});
				const body = await response.json();
				if (requestId !== requestSequence.current || controller.signal.aborted) return null;
				if (!response.ok) throw new Error(body.error?.message || "Rental listings could not be loaded.");
				const incoming = Array.isArray(body.listings) ? body.listings : [];
				if (append) setRentals((current) => {
					const ids = new Set(current.map((item) => item.zpid));
					return [...current, ...incoming.filter((item) => !ids.has(item.zpid))];
				});
				else setRentals(incoming);
				setOffset(nextOffset);
				setHasMore(Boolean(body.hasMore));
				setMatchingCount(body.totalCount ?? 0);
				setStateCounts(body.stateCounts || {});
				setStatesResponded(body.statesResponded || []);
				setLiveSearchUnavailable(body.apifySearch?.status === "unavailable");
				return body;
			};
			let body = await fetchResults();
			if (!body) return;
			if (body.apifySearch?.status === "running") {
				setLoading(false);
				setLiveSearchLoading(true);
				for (let attempt = 0; body.apifySearch?.status === "running" && attempt < 75; attempt++) {
					await new Promise((resolve) => window.setTimeout(resolve, 2500));
					if (requestId !== requestSequence.current || controller.signal.aborted) return;
					body = await fetchResults();
					if (!body) return;
				}
				setLiveSearchLoading(false);
				if (body.apifySearch?.status === "running") setError("The live rental search is taking longer than expected. Please try again.");
			} else if (body.apifySearch?.status === "unavailable" && body.totalCount === 0) setError("Live rental listings are temporarily unavailable. Please try again shortly.");
		} catch (loadError) {
			if (requestId !== requestSequence.current || controller.signal.aborted) return;
			setError(loadError instanceof Error ? loadError.message : "Rental listings could not be loaded.");
		} finally {
			if (requestId === requestSequence.current) {
				setLoading(false);
				setLiveSearchLoading(false);
			}
		}
	}, []);
	(0, import_react.useEffect)(() => {
		const urlFilters = filtersFromUrl();
		setDraftFilters(urlFilters);
		setAppliedFilters(urlFilters);
		loadPage(0, urlFilters, false);
	}, [loadPage]);
	(0, import_react.useEffect)(() => () => {
		requestSequence.current += 1;
		activeRequestController.current?.abort();
	}, []);
	(0, import_react.useEffect)(() => {
		const controller = new AbortController();
		fetch("/api/rentals?cities=1", {
			signal: controller.signal,
			cache: "force-cache"
		}).then(async (response) => {
			if (!response.ok) return;
			const body = await response.json();
			if (!controller.signal.aborted && Array.isArray(body.cities)) setRentalCities(body.cities.filter((city) => typeof city === "string"));
		}).catch(() => {});
		return () => controller.abort();
	}, []);
	const availableStateCount = Object.values(stateCounts).filter((count) => count != null && count > 0).length;
	const applyFilters = (filters) => {
		setDraftFilters(filters);
		setAppliedFilters(filters);
		syncFiltersToUrl(filters);
		setRentals([]);
		setVisibleCount(10);
		setOffset(0);
		setHasMore(true);
		loadPage(0, filters, false);
	};
	const updateDraft = (key, value) => {
		setDraftFilters((current) => ({
			...current,
			[key]: value
		}));
	};
	const removeFilter = (key) => {
		applyFilters({
			...appliedFilters,
			[key]: emptyFilters[key]
		});
	};
	const clearFilters = () => applyFilters(emptyFilters);
	const loadMore = () => {
		if (visibleCount < rentals.length) {
			setVisibleCount((count) => count + 10);
			return;
		}
		if (hasMore && !loading) {
			setVisibleCount((count) => count + 10);
			loadPage(offset + PAGE_SIZE, appliedFilters, true);
		}
	};
	const selectedChips = [
		...appliedFilters.q ? [{
			key: "q",
			label: `Location: ${appliedFilters.q}`
		}] : [],
		...appliedFilters.type ? [{
			key: "type",
			label: appliedFilters.type
		}] : [],
		...appliedFilters.minRent ? [{
			key: "minRent",
			label: `Min $${Number(appliedFilters.minRent).toLocaleString()}`
		}] : [],
		...appliedFilters.maxRent ? [{
			key: "maxRent",
			label: `Max $${Number(appliedFilters.maxRent).toLocaleString()}`
		}] : [],
		...appliedFilters.state ? [{
			key: "state",
			label: states.find(([code]) => code === appliedFilters.state)?.[1] ?? appliedFilters.state
		}] : [],
		...appliedFilters.city ? [{
			key: "city",
			label: `City: ${appliedFilters.city}`
		}] : [],
		...appliedFilters.zipCode ? [{
			key: "zipCode",
			label: `ZIP: ${appliedFilters.zipCode}`
		}] : [],
		...appliedFilters.neighborhood ? [{
			key: "neighborhood",
			label: `Area: ${appliedFilters.neighborhood}`
		}] : [],
		...appliedFilters.studio ? [{
			key: "studio",
			label: "Studio"
		}] : [],
		...appliedFilters.beds ? [{
			key: "beds",
			label: `${appliedFilters.beds}+ beds`
		}] : [],
		...appliedFilters.bathrooms ? [{
			key: "bathrooms",
			label: `${appliedFilters.bathrooms}+ baths`
		}] : [],
		...appliedFilters.availability ? [{
			key: "availability",
			label: appliedFilters.availability === "now" ? "Available now" : "Available soon"
		}] : [],
		...appliedFilters.furnished ? [{
			key: "furnished",
			label: appliedFilters.furnished === "true" ? "Furnished" : "Unfurnished"
		}] : [],
		...appliedFilters.leaseDuration ? [{
			key: "leaseDuration",
			label: `${appliedFilters.leaseDuration}-term lease`
		}] : [],
		...appliedFilters.amenities.length ? [{
			key: "amenities",
			label: `Amenities: ${appliedFilters.amenities.join(", ")}`
		}] : []
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		id: "rental-listings",
		className: "bg-surface py-16 md:py-24",
		"aria-labelledby": "rental-listings-title",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "container-page",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeader, {
					eyebrow: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: "green",
						size: "md",
						children: "FOR RENT · UNITED STATES"
					}),
					title: "Explore Rental Homes Across America.",
					subtitle: "Search real rental listings from across the United States and narrow your results by location, budget and home details.",
					className: "mb-10"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "rental-listings-title",
					className: "sr-only",
					children: "Explore rental homes across America"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: (event) => {
						event.preventDefault();
						applyFilters(draftFilters);
					},
					className: "mb-6 rounded-3xl border border-border bg-card p-4 shadow-lg sm:p-5",
					role: "search",
					"aria-label": "Search U.S. rentals",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-3 lg:grid-cols-[minmax(230px,1.5fr)_minmax(160px,1fr)_minmax(145px,.8fr)_minmax(145px,.8fr)_minmax(160px,1fr)_auto] lg:items-end",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-xs font-semibold text-muted-foreground",
									children: [
										"Location",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											list: "rental-city-options",
											value: draftFilters.q,
											onChange: (event) => updateDraft("q", event.target.value),
											placeholder: "City, state, ZIP or neighborhood",
											className: "mt-1.5 h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/30"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("datalist", {
											id: "rental-city-options",
											children: rentalCities.map((city) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: city }, city))
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-xs font-semibold text-muted-foreground",
									children: ["Property type", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: draftFilters.type,
										onChange: (event) => updateDraft("type", event.target.value),
										className: "mt-1.5 h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-primary",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "",
											children: "Any type"
										}), [
											"Apartment",
											"House",
											"Condo",
											"Townhouse",
											"Studio",
											"Duplex",
											"Single-family home",
											"Shared accommodation"
										].map((type) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: type }, type))]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-xs font-semibold text-muted-foreground",
									children: ["Min rent", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: "0",
										value: draftFilters.minRent,
										onChange: (event) => updateDraft("minRent", event.target.value),
										placeholder: "$ Min",
										className: "mt-1.5 h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-primary"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-xs font-semibold text-muted-foreground",
									children: ["Max rent", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: "0",
										value: draftFilters.maxRent,
										onChange: (event) => updateDraft("maxRent", event.target.value),
										placeholder: "$ Max",
										className: "mt-1.5 h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-primary"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-xs font-semibold text-muted-foreground",
									children: [
										"Move-in date ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-normal",
											children: "(feed unavailable)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "mt-1.5 flex h-11 items-center gap-2 rounded-xl border border-input bg-muted/50 px-3 text-sm text-muted-foreground",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "date",
												disabled: true,
												"aria-label": "Move-in date unavailable from current listings feed",
												className: "w-full bg-transparent text-sm outline-none"
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									type: "submit",
									size: "md",
									className: "h-11",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4" }), " Search"]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										type: "button",
										variant: filtersOpen ? "subtle" : "outline",
										size: "sm",
										onClick: () => setFiltersOpen((open) => !open),
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, { className: "h-4 w-4" }),
											" Advanced filters",
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: `h-4 w-4 transition-transform ${filtersOpen ? "rotate-180" : ""}` })
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "flex h-9 items-center gap-2 rounded-lg border border-border px-3 text-xs font-medium text-muted-foreground",
										children: ["Sort", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											value: draftFilters.sort,
											onChange: (event) => updateDraft("sort", event.target.value),
											className: "max-w-48 bg-transparent text-xs text-foreground outline-none",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "",
													children: "Recently Updated"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "price-asc",
													children: "Lowest Rent First"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "price-desc",
													children: "Highest Rent First"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "beds-desc",
													children: "Most Bedrooms"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "newest",
													children: "Newest Listings"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "oldest",
													children: "Oldest Listings"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "updated",
													children: "Recently Updated"
												})
											]
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-semibold text-foreground",
									"aria-live": "polite",
									children: loading ? "Updating matches…" : `${matchingCount.toLocaleString()} matching properties`
								}),
								liveSearchLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "w-full text-right text-xs text-muted-foreground",
									role: "status",
									children: "Loading live rentals for this location…"
								}) : null,
								liveSearchUnavailable && rentals.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "w-full text-right text-xs text-amber-300",
									role: "status",
									children: "Showing matching saved rentals; live results are temporarily unavailable."
								}) : null
							]
						}),
						filtersOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-5 space-y-4 border-t border-border pt-5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-4 lg:grid-cols-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
										open: true,
										className: "rounded-2xl border border-border bg-background/50 p-4",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
												className: "cursor-pointer list-none font-bold text-foreground",
												children: ["Price ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "ml-2 inline h-4 w-4" })]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "mt-4 flex flex-wrap gap-2",
												children: [
													{
														label: "Under $1,000",
														min: "",
														max: "999"
													},
													{
														label: "$1,000–$2,000",
														min: "1000",
														max: "2000"
													},
													{
														label: "$2,000–$3,000",
														min: "2000",
														max: "3000"
													},
													{
														label: "$3,000+",
														min: "3000",
														max: ""
													}
												].map((range) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => {
														updateDraft("minRent", range.min);
														updateDraft("maxRent", range.max);
													},
													className: `rounded-full border px-3 py-2 text-xs font-semibold transition hover:border-primary ${draftFilters.minRent === range.min && draftFilters.maxRent === range.max ? "border-primary bg-primary/10 text-primary-light" : "border-border text-foreground"}`,
													children: range.label
												}, range.label))
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-5 grid gap-4 sm:grid-cols-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
													className: "text-xs font-semibold text-muted-foreground",
													children: [
														"Minimum · $",
														Number(draftFilters.minRent || 0).toLocaleString(),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
															type: "range",
															min: "0",
															max: Math.max(1e3, Number(draftFilters.maxRent) || 1e4),
															step: "100",
															value: Math.min(Number(draftFilters.minRent) || 0, Number(draftFilters.maxRent) || 1e4),
															onChange: (event) => updateDraft("minRent", event.target.value === "0" ? "" : event.target.value),
															className: "mt-3 block w-full accent-primary",
															"aria-label": "Minimum monthly rent slider"
														})
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
													className: "text-xs font-semibold text-muted-foreground",
													children: [
														"Maximum ·",
														" ",
														draftFilters.maxRent ? `$${Number(draftFilters.maxRent).toLocaleString()}` : "Any",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
															type: "range",
															min: Number(draftFilters.minRent) || 0,
															max: "10000",
															step: "100",
															value: Number(draftFilters.maxRent) || 1e4,
															onChange: (event) => updateDraft("maxRent", event.target.value === "10000" ? "" : event.target.value),
															className: "mt-3 block w-full accent-primary",
															"aria-label": "Maximum monthly rent slider"
														})
													]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-4 grid gap-3 sm:grid-cols-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
													className: "text-xs font-semibold text-muted-foreground",
													children: ["Minimum monthly rent", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														type: "number",
														min: "0",
														value: draftFilters.minRent,
														onChange: (event) => updateDraft("minRent", event.target.value),
														className: "mt-1.5 h-10 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground"
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
													className: "text-xs font-semibold text-muted-foreground",
													children: ["Maximum monthly rent", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														type: "number",
														min: "0",
														value: draftFilters.maxRent,
														onChange: (event) => updateDraft("maxRent", event.target.value),
														className: "mt-1.5 h-10 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground"
													})]
												})]
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
										open: true,
										className: "rounded-2xl border border-border bg-background/50 p-4",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
											className: "cursor-pointer list-none font-bold text-foreground",
											children: ["Location ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "ml-2 inline h-4 w-4" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-4 grid gap-3 sm:grid-cols-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
													className: "text-xs font-semibold text-muted-foreground",
													children: ["State", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
														value: draftFilters.state,
														onChange: (event) => updateDraft("state", event.target.value),
														className: "mt-1.5 h-10 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "",
															children: "All 50 states"
														}), states.map(([code, name]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: code,
															children: name
														}, code))]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
													className: "text-xs font-semibold text-muted-foreground",
													children: ["City", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														value: draftFilters.city,
														onChange: (event) => updateDraft("city", event.target.value),
														placeholder: "Any city",
														className: "mt-1.5 h-10 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
													className: "text-xs font-semibold text-muted-foreground",
													children: ["ZIP code", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														value: draftFilters.zipCode,
														onChange: (event) => updateDraft("zipCode", event.target.value),
														inputMode: "numeric",
														maxLength: 10,
														placeholder: "Any ZIP",
														className: "mt-1.5 h-10 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
													className: "text-xs font-semibold text-muted-foreground",
													children: ["Neighborhood / address", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														value: draftFilters.neighborhood,
														onChange: (event) => updateDraft("neighborhood", event.target.value),
														placeholder: "Search address or building",
														className: "mt-1.5 h-10 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground"
													})]
												})
											]
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-4 lg:grid-cols-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
											open: true,
											className: "rounded-2xl border border-border bg-background/50 p-4",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
												className: "cursor-pointer list-none font-bold text-foreground",
												children: ["Property type ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "ml-2 inline h-4 w-4" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "mt-4 flex flex-wrap gap-2",
												children: [
													"Apartment",
													"House",
													"Condo",
													"Townhouse",
													"Studio",
													"Duplex",
													"Single-family home",
													"Shared accommodation"
												].map((type) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => updateDraft("type", draftFilters.type === type ? "" : type),
													className: `rounded-full border px-3 py-2 text-xs font-semibold transition hover:border-primary ${draftFilters.type === type ? "border-primary bg-primary/10 text-primary-light" : "border-border text-foreground"}`,
													children: type
												}, type))
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
											open: true,
											className: "rounded-2xl border border-border bg-background/50 p-4",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
												className: "cursor-pointer list-none font-bold text-foreground",
												children: ["Bedrooms ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "ml-2 inline h-4 w-4" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-4 flex flex-wrap gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => {
														updateDraft("studio", !draftFilters.studio);
														updateDraft("beds", "");
													},
													className: `rounded-full border px-3 py-2 text-xs font-semibold ${draftFilters.studio ? "border-primary bg-primary/10 text-primary-light" : "border-border text-foreground"}`,
													children: "Studio"
												}), [
													"1",
													"2",
													"3",
													"4"
												].map((beds) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => {
														updateDraft("beds", draftFilters.beds === beds ? "" : beds);
														updateDraft("studio", false);
													},
													className: `rounded-full border px-3 py-2 text-xs font-semibold ${draftFilters.beds === beds ? "border-primary bg-primary/10 text-primary-light" : "border-border text-foreground"}`,
													children: beds === "4" ? "4+ bedrooms" : `${beds} bedroom${beds === "1" ? "" : "s"}`
												}, beds))]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
											open: true,
											className: "rounded-2xl border border-border bg-background/50 p-4",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
												className: "cursor-pointer list-none font-bold text-foreground",
												children: ["Bathrooms ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "ml-2 inline h-4 w-4" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "mt-4 flex flex-wrap gap-2",
												children: [
													"1",
													"2",
													"3",
													"4"
												].map((baths) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => updateDraft("bathrooms", draftFilters.bathrooms === baths ? "" : baths),
													className: `rounded-full border px-3 py-2 text-xs font-semibold ${draftFilters.bathrooms === baths ? "border-primary bg-primary/10 text-primary-light" : "border-border text-foreground"}`,
													children: [baths, "+ baths"]
												}, baths))
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-4 lg:grid-cols-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
											className: "rounded-2xl border border-border bg-background/50 p-4",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
												className: "cursor-pointer list-none font-bold text-foreground",
												children: ["Amenities ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "ml-2 inline h-4 w-4" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3",
												children: [
													"Pool",
													"Gym",
													"Parking",
													"Pet Friendly",
													"Laundry",
													"Dishwasher",
													"Balcony"
												].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
													className: "flex items-center gap-2 text-xs text-foreground",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														type: "checkbox",
														checked: draftFilters.amenities.includes(item),
														onChange: (event) => updateDraft("amenities", event.target.checked ? [...draftFilters.amenities, item] : draftFilters.amenities.filter((amenity) => amenity !== item)),
														className: "accent-primary"
													}), item]
												}, item))
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
											className: "rounded-2xl border border-border bg-background/50 p-4",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
												className: "cursor-pointer list-none font-bold text-foreground",
												children: ["Lease & availability ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "ml-2 inline h-4 w-4" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-4 grid grid-cols-2 gap-2",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
														className: "flex items-center gap-2 text-xs text-foreground",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
															type: "radio",
															name: "rental-availability",
															checked: draftFilters.availability === "now",
															onChange: () => updateDraft("availability", "now"),
															className: "accent-primary"
														}), "Available now"]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
														className: "flex items-center gap-2 text-xs text-foreground",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
															type: "radio",
															name: "rental-availability",
															checked: draftFilters.availability === "soon",
															onChange: () => updateDraft("availability", "soon"),
															className: "accent-primary"
														}), "Available soon"]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
														className: "flex items-center gap-2 text-xs text-foreground",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
															type: "radio",
															name: "rental-furnished",
															checked: draftFilters.furnished === "true",
															onChange: () => updateDraft("furnished", "true"),
															className: "accent-primary"
														}), "Furnished"]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
														className: "flex items-center gap-2 text-xs text-foreground",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
															type: "radio",
															name: "rental-furnished",
															checked: draftFilters.furnished === "false",
															onChange: () => updateDraft("furnished", "false"),
															className: "accent-primary"
														}), "Unfurnished"]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
														className: "flex items-center gap-2 text-xs text-foreground",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
															type: "radio",
															name: "rental-lease",
															checked: draftFilters.leaseDuration === "short",
															onChange: () => updateDraft("leaseDuration", "short"),
															className: "accent-primary"
														}), "Short-term"]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
														className: "flex items-center gap-2 text-xs text-foreground",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
															type: "radio",
															name: "rental-lease",
															checked: draftFilters.leaseDuration === "long",
															onChange: () => updateDraft("leaseDuration", "long"),
															className: "accent-primary"
														}), "Long-term"]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => {
															updateDraft("availability", "");
															updateDraft("furnished", "");
															updateDraft("leaseDuration", "");
														},
														className: "text-left text-xs text-muted-foreground underline",
														children: "Clear lease filters"
													})
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
											className: "rounded-2xl border border-border bg-background/50 p-4",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
												className: "cursor-pointer list-none font-bold text-foreground",
												children: [
													"Additional filters",
													" ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "ml-2 text-xs font-normal text-muted-foreground",
														children: "Not in feed"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "ml-2 inline h-4 w-4" })
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "mt-4 grid grid-cols-2 gap-2",
												children: [
													"Verified listings",
													"Newly added",
													"Rent specials",
													"Utilities included",
													"No broker fee"
												].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
													className: "flex items-center gap-2 text-xs text-muted-foreground",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														type: "checkbox",
														disabled: true,
														className: "accent-primary"
													}), item]
												}, item))
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col justify-between gap-3 border-t border-border pt-4 sm:flex-row sm:items-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs leading-5 text-muted-foreground",
										children: "Filters marked unavailable aren’t included in the current listing feed. They won’t change results until the source provides those details."
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											type: "button",
											variant: "ghost",
											onClick: clearFilters,
											children: "Clear all filters"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											type: "submit",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4" }), " Apply filters"]
										})]
									})]
								})
							]
						})
					]
				}),
				selectedChips.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-5 flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mr-1 text-xs font-semibold text-muted-foreground",
							children: "Active filters"
						}),
						selectedChips.map(({ key, label }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => removeFilter(key),
							className: "inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary-light transition hover:bg-primary/20",
							children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-3.5 w-3.5" })]
						}, `${key}-${label}`)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: clearFilters,
							className: "ml-1 text-xs font-semibold text-muted-foreground underline underline-offset-4 hover:text-foreground",
							children: "Clear all"
						})
					]
				}),
				error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "alert",
					className: "mb-6 rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground",
					children: error
				}) : null,
				!rentals.length && loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-6 text-sm text-muted-foreground",
					children: "Loading active rentals across the United States…"
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3",
					children: rentals.slice(0, visibleCount).map((rental) => {
						const location = [rental.city, rental.state].join(", ");
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
							className: "group h-full overflow-hidden rounded-2xl border border-border bg-card shadow-card",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-elevated",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListingPhoto, { listing: rental }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "absolute left-3 top-3 rounded-full bg-card/95 px-2.5 py-1 text-xs font-semibold text-foreground",
									children: rental.statusText || "For Rent"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-lg font-bold text-foreground",
										children: cardTitle(rental)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-2 flex items-center gap-1.5 text-sm text-muted-foreground",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, {
												className: "h-4 w-4 shrink-0",
												"aria-hidden": "true"
											}),
											location || "United States",
											rental.zipCode ? ` ${rental.zipCode}` : ""
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-4 flex items-center justify-between border-t border-border pt-4",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xl font-bold text-foreground",
											children: [monthlyPrice(rental), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-sm font-medium text-muted-foreground",
												children: monthlyPrice(rental) !== "Price unavailable" ? "/mo" : ""
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "flex items-center gap-1.5 text-sm text-muted-foreground",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BedDouble, {
													className: "h-4 w-4",
													"aria-hidden": "true"
												}),
												rental.beds ?? "—",
												" beds"
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "flex items-center gap-1.5",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bath, {
													className: "h-4 w-4",
													"aria-hidden": "true"
												}),
												rental.bathrooms ?? "—",
												" baths"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: rental.propertyType || "Property type unavailable" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-3 text-xs text-muted-foreground",
										children: rental.statusText || "For Rent"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
										className: "mt-3 border-t border-border pt-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
											className: "cursor-pointer text-sm font-semibold text-primary-light",
											children: "View Details"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-2 space-y-1 text-xs leading-5 text-muted-foreground",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: [
													rental.addressLine1 || rental.address,
													rental.city,
													rental.state,
													rental.zipCode
												].filter(Boolean).join(", ") }),
												rental.availableDate ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Available: ", rental.availableDate] }) : null,
												rental.amenities?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Amenities: ", rental.amenities.join(", ")] }) : null
											]
										})]
									})
								]
							})]
						}) }, rental.zpid);
					})
				}),
				!loading && !error && rentals.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 rounded-2xl border border-border bg-card p-8 text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-lg font-bold text-foreground",
							children: "No rentals match these filters yet"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-muted-foreground",
							children: "Try widening your rent range, clearing a location filter, or choosing a different property type."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							className: "mt-5",
							variant: "outline",
							onClick: clearFilters,
							children: "Clear all filters"
						})
					]
				}) : null,
				rentals.length > 0 && (visibleCount < rentals.length || hasMore) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-8 flex justify-center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						size: "lg",
						onClick: loadMore,
						disabled: loading,
						children: loading ? "Loading rentals…" : "Load more rentals"
					})
				}) : null,
				statesResponded.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-4 text-sm text-muted-foreground",
					children: [
						matchingCount.toLocaleString(),
						" matching rentals · ",
						availableStateCount,
						" states with listings"
					]
				}) : null
			]
		})
	});
}
function initials(name) {
	return name.split(/\s+/).map((part) => part[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();
}
function AgentAvatar({ agent }) {
	const [imageFailed, setImageFailed] = (0, import_react.useState)(false);
	if (agent.profileImage && !imageFailed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src: agent.profileImage,
		alt: `${agent.name} profile`,
		loading: "lazy",
		onError: () => setImageFailed(true),
		className: "h-16 w-16 shrink-0 rounded-2xl border border-border object-cover transition duration-300 group-hover:scale-105"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid h-16 w-16 shrink-0 place-items-center rounded-2xl border border-primary/20 bg-primary/10 text-lg font-extrabold text-primary-light",
		children: initials(agent.name)
	});
}
function AgentSpotlight() {
	const [agents, setAgents] = (0, import_react.useState)([]);
	const [total, setTotal] = (0, import_react.useState)(0);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [error, setError] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const controller = new AbortController();
		const timeout = window.setTimeout(() => {
			setError(true);
			setLoading(false);
		}, 1e4);
		fetch("/api/agents?page=1&limit=6&sortBy=sales&sortOrder=desc", { signal: controller.signal }).then(async (response) => {
			if (!response.ok) throw new Error("Agent directory unavailable");
			return await response.json();
		}).then((result) => {
			setError(false);
			setAgents(Array.isArray(result.agents) ? result.agents : []);
			setTotal(Number.isFinite(result.total) ? result.total : 0);
		}).catch(() => {
			if (!controller.signal.aborted) setError(true);
		}).finally(() => {
			window.clearTimeout(timeout);
			if (!controller.signal.aborted) setLoading(false);
		});
		return () => {
			window.clearTimeout(timeout);
			controller.abort();
		};
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "bg-surface py-16 text-foreground md:py-24",
		"aria-labelledby": "agent-spotlight-title",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "container-page",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative isolate overflow-hidden rounded-[2rem] border border-white/10 bg-[#081526] px-6 py-8 text-white shadow-2xl shadow-slate-950/20 sm:px-9 sm:py-10 lg:px-12",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							"aria-hidden": "true",
							className: "absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_85%_0%,rgba(45,121,235,.38),transparent_40%),radial-gradient(ellipse_at_5%_100%,rgba(23,171,151,.16),transparent_45%)]"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col justify-between gap-8 md:flex-row md:items-end",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "max-w-2xl",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "inline-flex items-center gap-2 rounded-full border border-blue-300/20 bg-blue-300/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[.16em] text-blue-200",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
											className: "h-4 w-4",
											"aria-hidden": "true"
										}), " Find your local expert"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										id: "agent-spotlight-title",
										className: "mt-5 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl",
										children: "A better move starts with the right agent."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-4 max-w-xl text-base leading-7 text-slate-300 sm:text-lg",
										children: "Compare recent sales, client ratings, and typical price ranges, then explore an agent’s profile before you reach out."
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/find-an-agent",
								search: {
									location: void 0,
									q: void 0
								},
								className: "inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-950/30 transition hover:-translate-y-0.5 hover:bg-blue-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-200",
								children: ["Explore all agents ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {
									className: "h-4 w-4",
									"aria-hidden": "true"
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-5 text-sm text-slate-300",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, {
									className: "h-4 w-4 text-amber-300",
									"aria-hidden": "true"
								}), " Ranked by reported sales activity"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: loading ? "Loading agent directory…" : `${total.toLocaleString()} agent profiles` })]
						})
					]
				}),
				loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
					"aria-label": "Loading agent profiles",
					children: Array.from({ length: 3 }, (_, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-56 animate-pulse rounded-2xl border border-border bg-card" }, index))
				}) : error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "status",
					className: "mt-6 rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground",
					children: "Agent profiles are temporarily unavailable. Visit the directory to try again."
				}) : agents.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
					children: agents.map((agent, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "group relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-card transition duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-elevated sm:p-6",
						children: [
							agent.salesLast12Months !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "absolute right-5 top-5 inline-flex items-center gap-1 rounded-full border border-amber-400/20 bg-amber-400/10 px-2.5 py-1 text-xs font-bold text-amber-300",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, {
										className: "h-3.5 w-3.5",
										"aria-hidden": "true"
									}),
									" #",
									index + 1,
									" sales"
								]
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-4 pr-20",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentAvatar, { agent }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "truncate text-lg font-bold text-foreground",
										children: agent.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 truncate text-sm text-muted-foreground",
										children: agent.brokerage ?? "Agent profile"
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm",
								children: [(agent.city || agent.state) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1.5 text-muted-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, {
										className: "h-4 w-4 text-primary-light",
										"aria-hidden": "true"
									}), [agent.city, agent.state].filter(Boolean).join(", ")]
								}), agent.rating !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1 font-semibold text-foreground",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, {
											className: "h-4 w-4 fill-amber-400 text-amber-400",
											"aria-hidden": "true"
										}),
										agent.rating.toFixed(1),
										agent.reviewCount !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-normal text-muted-foreground",
											children: [
												"(",
												agent.reviewCount.toLocaleString(),
												" reviews)"
											]
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-5 grid grid-cols-2 gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl bg-elevated p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xl font-extrabold text-foreground",
										children: agent.salesLast12Months?.toLocaleString() ?? "—"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-xs leading-5 text-muted-foreground",
										children: "sales in last 12 months"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl bg-elevated p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "truncate text-base font-extrabold text-foreground",
										children: agent.salesPriceRange ?? "Varies"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-xs leading-5 text-muted-foreground",
										children: "reported price range"
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: agent.zillowProfileUrl,
								target: "_blank",
								rel: "noreferrer noopener",
								className: "mt-5 inline-flex items-center gap-2 text-sm font-bold text-primary-light transition-colors hover:text-foreground",
								children: ["View agent profile ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {
									className: "h-4 w-4",
									"aria-hidden": "true"
								})]
							})
						]
					}, agent.id))
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-6 rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground",
					children: "Agent profiles will appear here when the directory has records."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-center text-xs text-muted-foreground",
					children: "Sales and review figures come from the agent directory and may change. Confirm current details with each agent."
				})
			]
		})
	});
}
var lockedUsListings = usListings.filter((listing) => listing.priceUsd > 0).slice(0, 3);
function MemberPromo() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "bg-background pb-16 md:pb-24",
		"aria-labelledby": "members-title",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "container-page",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid min-w-0 gap-8 rounded-2xl border border-warning/60 bg-card/60 p-4 sm:gap-10 sm:p-6 md:p-10 lg:grid-cols-2 lg:gap-14 lg:p-14",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "orange",
							size: "md",
							children: "Members only"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "members-title",
							className: "mt-5 break-words text-[clamp(1.75rem,7vw,2.5rem)] font-bold leading-tight text-foreground",
							children: "Every new listing is members-only for its first 24 hours"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-5 max-w-xl text-base leading-relaxed text-muted-foreground",
							children: "These US properties are locked until their first day is up. Members get early access to new listings before they become public."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-8 flex flex-wrap items-center gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								size: "lg",
								className: "max-w-full whitespace-normal px-4 text-sm sm:px-7 sm:text-base",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/pricing",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "h-4 w-4" }), "Unlock with Free Trial"]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "$9/month · cancel anytime"
							})]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "min-w-0 space-y-4",
					children: lockedUsListings.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-center gap-4 rounded-xl border border-border bg-elevated/60 p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-elevated",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: l.images[0] ?? "",
									alt: "",
									"aria-hidden": "true",
									loading: "lazy",
									className: "h-full w-full scale-110 object-cover blur-md"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "absolute inset-0 grid place-items-center text-muted-foreground",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "h-5 w-5" })
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DiscountedPrice, {
									price: l.priceUsd,
									format: formatUsd,
									originalClassName: "text-xs text-muted-foreground",
									discountedClassName: "text-sm font-bold text-primary-light",
									className: "gap-x-1"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "truncate text-sm text-muted-foreground",
									children: l.location
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "orangeSoft",
								size: "xs",
								children: "<24h"
							})
						]
					}, l.id))
				})]
			})
		})
	});
}
var benefits = [
	{
		icon: Sparkles,
		title: "Points on every payment",
		text: "Earn points whenever your rent payment is confirmed."
	},
	{
		icon: BadgePercent,
		title: "Cashback & rent discounts",
		text: "Turn points into savings on rent or cashback benefits."
	},
	{
		icon: Gift,
		title: "Gift cards & special deals",
		text: "Choose gift cards, exclusive offers, and exciting extras."
	},
	{
		icon: CalendarCheck,
		title: "More for consistency",
		text: "Keep paying on time to unlock extra reward opportunities."
	}
];
var travelBenefits = [
	{
		icon: Plane,
		title: "Flight Miles",
		text: "Earn travel miles when each monthly rent payment succeeds."
	},
	{
		icon: Ticket,
		title: "Flight Rewards",
		text: "Build miles toward flight tickets, subject to future program and partner terms."
	},
	{
		icon: Gift,
		title: "Travel Vouchers",
		text: "Look forward to travel vouchers and lifestyle offers."
	},
	{
		icon: Hotel,
		title: "Hotel Discounts",
		text: "Discover hotel booking benefits and exclusive travel deals."
	}
];
function RentRewardsPromo() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "bg-surface py-16 md:py-24",
		"aria-labelledby": "rent-rewards-title",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "container-page",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative overflow-hidden rounded-[2rem] border border-blue-400/20 bg-gradient-to-br from-slate-950 via-blue-950 to-teal-950 p-5 shadow-2xl shadow-blue-950/25 sm:p-8 lg:p-12",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full bg-cyan-400/15 blur-3xl" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute -bottom-36 left-1/3 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mx-auto max-w-3xl text-center",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-2 rounded-full border border-cyan-200/20 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[.16em] text-cyan-100",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4 text-amber-300" }), " Rylestate Rent Rewards"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										id: "rent-rewards-title",
										className: "mt-5 text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl",
										children: "Your Rent Should Reward You!"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-3 text-lg font-bold text-cyan-200 sm:text-xl",
										children: "Pay Rent. Earn Rewards. Fly More!"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mx-auto mt-4 max-w-2xl text-base leading-7 text-blue-100 md:text-lg",
										children: "Pay your home rent through Rylestate and turn your biggest monthly expense into exciting travel rewards. Keep your existing points, cashback, rent discounts, gift cards, and exclusive offers, with travel rewards as an additional benefit."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-7",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											asChild: true,
											size: "lg",
											className: "bg-white text-blue-950 hover:bg-cyan-50",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
												to: "/rent-rewards",
												children: ["Explore Rent Rewards ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
											})
										})
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-10 grid gap-3 sm:grid-cols-2 xl:grid-cols-4",
								children: benefits.map(({ icon: Icon, title, text }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "rounded-2xl border border-white/10 bg-white/[.07] p-5 backdrop-blur transition duration-300 hover:-translate-y-1 hover:bg-white/[.11]",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "grid h-11 w-11 place-items-center rounded-xl bg-cyan-300/15 text-cyan-200",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-5 w-5" })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "mt-4 font-bold text-white",
											children: title
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-2 text-sm leading-6 text-blue-100/80",
											children: text
										})
									]
								}, title))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-8",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mb-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-xl font-bold text-white sm:text-2xl",
										children: "Take your rewards further"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-sm text-blue-100/75",
										children: "Travel and flight miles add another way to enjoy your monthly rent rewards."
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "grid gap-3 sm:grid-cols-2 xl:grid-cols-4",
									children: travelBenefits.map(({ icon: Icon, title, text }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "rounded-2xl border border-cyan-100/15 bg-cyan-200/[.06] p-5 transition duration-300 hover:-translate-y-1 hover:bg-cyan-200/[.1]",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "grid h-11 w-11 place-items-center rounded-xl bg-cyan-200/15 text-cyan-100",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-5 w-5" })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
												className: "mt-4 font-bold text-white",
												children: title
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-2 text-sm leading-6 text-blue-100/80",
												children: text
											})
										]
									}, title))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-5 grid gap-4 rounded-2xl border border-white/10 bg-slate-950/35 p-5 sm:p-6 md:grid-cols-[1fr_auto_1fr] md:items-center",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-bold uppercase tracking-[.14em] text-cyan-200",
											children: "A simple example"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-2 text-lg font-bold text-white",
											children: "$1,500 monthly rent"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 text-sm text-blue-100/75",
											children: "Earn 1 point per rent currency unit when payment succeeds."
										})
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-3 text-cyan-200 md:flex-col",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-px flex-1 bg-white/15 md:h-8 md:w-px" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-5 w-5 rotate-90 md:rotate-0" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-px flex-1 bg-white/15 md:h-8 md:w-px" })
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-4",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-amber-300/15 text-amber-200",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WalletCards, { className: "h-6 w-6" })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-2xl font-extrabold text-white",
											children: "1,500 points"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-blue-100/75",
											children: "Redeem for a rent discount, cashback, gift card, or offer."
										})] })]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-5 rounded-2xl border border-cyan-100/15 bg-cyan-200/[.06] p-5 sm:p-6",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-bold uppercase tracking-[.14em] text-cyan-200",
										children: "12-month flight miles example · illustrative only"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 text-base font-semibold text-white",
										children: "12 successful monthly rent payments build your travel rewards balance over time."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 text-sm leading-6 text-blue-100/75",
										children: "For example, paying $1,500 rent each month means $18,000 in rent paid over 12 months. The miles earned depend on a future published earning rate and configured travel partners; no miles total or flight is guaranteed."
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
								"aria-label": "How travel rewards work",
								children: [
									"Pay rent through Rylestate",
									"Earn miles after successful payments",
									"Accumulate miles with monthly payments",
									"Redeem for flights and travel benefits"
								].map((step, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start gap-3 rounded-xl border border-white/10 bg-white/[.04] p-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "grid h-7 w-7 shrink-0 place-items-center rounded-full bg-cyan-300/15 text-xs font-bold text-cyan-100",
										children: index + 1
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-medium leading-5 text-white",
										children: step
									})]
								}, step))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-4 text-center text-xs leading-5 text-blue-100/60",
								children: "On-time payment streaks may unlock extra points and bonus miles. Flight mile rates, airline and hotel partners, and redemption terms will be published when configured. Available redemption options and terms are shown in your rewards account."
							})
						]
					})
				]
			})
		})
	});
}
var plans = [{
	id: "monthly",
	name: "Monthly",
	badge: "Most popular",
	badgeVariant: "blue",
	price: "$9.00",
	period: "/month",
	note: "Free trial · cancel anytime",
	noteClass: "text-muted-foreground",
	cardVariant: "primary"
}, {
	id: "yearly",
	name: "Yearly",
	badge: "Best value",
	badgeVariant: "green",
	price: "$90.00",
	period: "/year",
	note: "Save $18 — 2 months free",
	noteClass: "text-success",
	cardVariant: "success"
}];
function PricingSection() {
	const [checkout, setCheckout] = (0, import_react.useState)(null);
	const [stripePlan, setStripePlan] = (0, import_react.useState)(null);
	const [startingPlan, setStartingPlan] = (0, import_react.useState)(null);
	const { user, loading } = useAuth();
	async function startStripeCheckout(plan) {
		if (loading) return;
		if (!user) {
			setStripePlan(null);
			setCheckout({
				plan: plan.name,
				method: "Sign in to your account before starting secure checkout."
			});
			return;
		}
		setStartingPlan(plan.id);
		try {
			const payload = await api("/api/stripe/create-checkout-session", {
				method: "POST",
				body: JSON.stringify({ plan: plan.id })
			});
			window.location.assign(payload.url);
		} catch (error) {
			setStripePlan(null);
			setCheckout({
				plan: plan.name,
				method: error instanceof ApiError && error.status === 401 ? "Please sign in before starting checkout." : error instanceof Error ? error.message : "Unable to start checkout."
			});
			setStartingPlan(null);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "bg-surface py-16 md:py-24",
		"aria-labelledby": "pricing-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "container-page",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeader, {
						align: "center",
						title: "Simple pricing",
						subtitle: "Browsing stays free forever. Membership is the head start. No hidden fees. No lock in.",
						className: "mb-12"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "pricing-title",
						className: "sr-only",
						children: "Membership pricing"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mx-auto max-w-4xl divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card",
						children: plans.map((plan) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-6 p-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:p-8",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "text-2xl font-bold text-foreground",
											children: plan.name
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
											variant: plan.badgeVariant,
											size: "xs",
											children: plan.badge.toUpperCase()
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-2 text-3xl font-bold text-foreground",
										children: [plan.price, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-base font-medium text-muted-foreground",
											children: plan.period
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: `mt-1 text-sm font-medium ${plan.noteClass}`,
										children: plan.note
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col gap-3 sm:flex-row",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									variant: plan.cardVariant,
									size: "lg",
									onClick: () => {
										if (!user) {
											startStripeCheckout(plan);
											return;
										}
										setStripePlan(plan);
									},
									disabled: startingPlan !== null,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { className: "h-4 w-4" }), startingPlan === plan.id ? "Opening secure checkout…" : "Pay securely with Stripe"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									variant: "paypal",
									size: "lg",
									onClick: () => setCheckout({
										plan: plan.name,
										method: "PayPal"
									}),
									children: ["Start with ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-bold italic",
										children: "PayPal"
									})]
								})]
							})]
						}, plan.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-5 text-center text-xs font-medium text-muted-foreground",
						children: ["Secure payments powered by ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-bold text-foreground",
							children: "stripe"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-8 text-center text-sm text-muted-foreground",
						children: [
							"Compare free and member plans on the",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/pricing",
								className: "text-primary-light underline underline-offset-4",
								children: "pricing page"
							}),
							"."
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Modal, {
				open: !!checkout,
				onClose: () => setCheckout(null),
				title: "Checkout",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: checkout?.method === "PayPal" ? "PayPal is not connected yet. Choose Stripe for secure card, wallet, Link, and eligible local payment methods." : checkout?.method }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
						className: "mt-4 space-y-2 rounded-lg border border-border bg-elevated p-4 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "text-muted-foreground",
								children: "Plan"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
								className: "font-semibold text-foreground",
								children: checkout?.plan
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "text-muted-foreground",
								children: "Method"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
								className: "font-semibold text-foreground",
								children: checkout?.method === "PayPal" ? "PayPal" : "Stripe"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "mt-5 w-full",
						onClick: () => setCheckout(null),
						children: "Got it"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
				open: !!stripePlan,
				onClose: () => startingPlan ? void 0 : setStripePlan(null),
				title: "Secure checkout",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "-mx-1 space-y-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-primary/30 bg-primary/10 p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-semibold text-foreground",
									children: "Rylestate Member"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 text-xs text-muted-foreground",
									children: [stripePlan?.name, " membership · cancel anytime"]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-lg font-bold text-foreground",
									children: stripePlan?.price
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
								className: "mt-4 space-y-2 border-t border-primary/20 pt-3 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Membership" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", { children: [stripePlan?.price, stripePlan?.period] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Taxes and fees" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: "Calculated by Stripe" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between text-sm font-bold text-foreground",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Total due today" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: stripePlan?.price })]
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-semibold text-foreground",
								children: "Pay with Stripe"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-xs leading-5 text-muted-foreground",
								children: "Stripe securely displays the payment methods available for your location."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-3 flex flex-wrap gap-2",
								"aria-label": "Supported payment methods",
								children: [
									"Visa",
									"Mastercard",
									"Amex",
									"Apple Pay",
									"Google Pay",
									"Link"
								].map((method) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded-md border border-border bg-elevated px-2.5 py-1 text-[11px] font-bold text-foreground",
									children: method
								}, method))
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-xs text-muted-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockKeyhole, {
								className: "h-4 w-4 shrink-0 text-success",
								"aria-hidden": "true"
							}), "Your payment details are entered only on Stripe’s secure checkout page."]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							className: "w-full",
							size: "lg",
							disabled: !stripePlan || startingPlan !== null,
							onClick: () => stripePlan && void startStripeCheckout(stripePlan),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BadgeCheck, { className: "h-4 w-4" }), startingPlan ? "Opening secure checkout…" : "Continue to Stripe"]
						})
					]
				})
			})
		]
	});
}
var rows = [
	{
		feature: "Search, map & original listing links",
		free: true,
		member: true
	},
	{
		feature: "Property views",
		free: "30 free",
		member: "Unlimited"
	},
	{
		feature: "See new listings (1,620/day) as they land",
		free: false,
		member: true
	},
	{
		feature: "Email alerts on saved searches & properties",
		free: "1 alert",
		member: "Unlimited"
	},
	{
		feature: "Full English property write-up & details",
		free: false,
		member: true
	},
	{
		feature: "Hazard, cost & population data",
		free: false,
		member: true
	},
	{
		feature: "Comparable sales from 780,000+ sold records",
		free: false,
		member: true
	},
	{
		feature: "Verified land rights & market pace data",
		free: false,
		member: true
	},
	{
		feature: "Export saved properties to CSV",
		free: false,
		member: true
	}
];
function CellValue({ value }) {
	if (value === true) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
		className: "mx-auto h-5 w-5 text-success",
		"aria-hidden": "true"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "sr-only",
		children: "Included"
	})] });
	if (value === false) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
		className: "mx-auto h-5 w-5 text-subtle",
		"aria-hidden": "true"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "sr-only",
		children: "Not included"
	})] });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "font-semibold text-foreground",
		children: value
	});
}
function MembershipComparison() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "bg-surface py-16 md:py-24",
		"aria-labelledby": "compare-title",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "container-page",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeader, {
					align: "center",
					title: "Browse free. Buy smarter as a member.",
					subtitle: "Searching, the map and original listing links are free — always. Members get the data that turns browsing into buying: 1,620 new listings daily, 24 hours early.",
					className: "mb-12"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "compare-title",
					className: "sr-only",
					children: "Free versus member comparison"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-3 md:hidden",
					children: rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "rounded-xl border border-border bg-card p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-semibold text-foreground",
							children: row.feature
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 grid grid-cols-2 gap-3 text-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-lg bg-elevated p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground",
									children: "Free"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CellValue, { value: row.free })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-lg bg-elevated p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mb-2 text-xs font-semibold uppercase tracking-wide text-primary-light",
									children: "Member"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CellValue, { value: row.member })]
							})]
						})]
					}, row.feature))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mx-auto hidden max-w-5xl overflow-x-auto rounded-2xl border border-border bg-card md:block",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full min-w-150 border-collapse text-left",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", {
								className: "sr-only",
								children: "What you get on the free and member plans"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "border-b border-border",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										scope: "col",
										className: "px-6 py-5 text-sm font-semibold text-muted-foreground",
										children: "What you get"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										scope: "col",
										className: "w-32 px-4 py-5 text-center text-sm font-semibold text-muted-foreground",
										children: "Free"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										scope: "col",
										className: "w-32 px-4 py-5 text-center text-sm font-semibold text-primary-light",
										children: "Member"
									})
								]
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "border-b border-border/60 last:border-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										scope: "row",
										className: "px-6 py-4 text-[15px] font-normal text-foreground",
										children: row.feature
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-4 py-4 text-center text-sm text-muted-foreground",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CellValue, { value: row.free })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-4 py-4 text-center text-sm",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CellValue, { value: row.member })
									})
								]
							}, row.feature)) })
						]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-10 flex flex-col items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						size: "lg",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/pricing",
							children: ["Start your 3-day free trial", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "$9/month · cancel anytime"
					})]
				})
			]
		})
	});
}
function AudioArticles() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "bg-background py-16 md:py-24",
		"aria-labelledby": "listen-title",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "container-page",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeader, {
					eyebrow: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
						variant: "blue",
						size: "md",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Music, {
							className: "h-3.5 w-3.5",
							"aria-hidden": "true"
						}), "Listen"]
					}),
					serif: true,
					title: "Articles You Can Listen To",
					subtitle: "Read or listen — every guide has an audio version you can play on the page or download as MP3.",
					action: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/articles",
						className: "inline-flex items-center gap-2 text-sm font-semibold text-primary-light hover:text-primary",
						children: ["All articles", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
					}),
					className: "mb-10"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "listen-title",
					className: "sr-only",
					children: "Articles you can listen to"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3",
					children: articles.map((article) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "min-w-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
							className: "group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-primary/40 sm:flex-row",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative h-44 shrink-0 overflow-hidden bg-elevated sm:h-auto sm:w-2/5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: article.image,
									alt: article.title,
									loading: "lazy",
									className: "h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-md bg-background/80 px-2.5 py-1 text-xs font-medium text-foreground backdrop-blur",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
										className: "h-3.5 w-3.5",
										"aria-hidden": "true"
									}), "Audio"]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex min-w-0 flex-1 flex-col p-4 sm:p-5 md:p-6",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wide text-destructive",
										children: [
											article.category,
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-subtle",
												children: "·"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-normal normal-case tracking-normal text-muted-foreground",
												children: [article.readMinutes, " min read"]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "mt-3 font-serif text-xl leading-snug text-foreground sm:text-2xl",
										children: article.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-3 line-clamp-2 text-sm text-muted-foreground",
										children: article.excerpt
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
										to: "/articles",
										className: "mt-auto inline-flex items-center gap-2 pt-5 text-sm font-semibold text-primary-light hover:text-primary",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {
												className: "h-4 w-4 fill-current",
												"aria-hidden": "true"
											}),
											"Listen or read",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })
										]
									})
								]
							})]
						})
					}, article.id))
				})
			]
		})
	});
}
var otherUsListings = usListings.length + tranchiProperties.length;
var pricedListings = usListings.filter((listing) => listing.priceUsd > 0);
var minPrice = Math.min(...pricedListings.map((listing) => listing.priceUsd));
var maxPrice = Math.max(...pricedListings.map((listing) => listing.priceUsd));
var formatPrice = (price) => new Intl.NumberFormat("en-US", {
	style: "currency",
	currency: "USD",
	maximumFractionDigits: 0,
	notation: "compact"
}).format(price);
var stats = [
	{
		value: `${formatPrice(minPrice)} – ${formatPrice(maxPrice)}`,
		discountedValue: `${formatPrice(Math.round(minPrice * .6))} – ${formatPrice(Math.round(maxPrice * .6))}`,
		label: "Asking prices shown",
		color: "text-primary-light",
		body: "Price data is shown when provided by the listing source. Confirm the current opening bid, fees and sale terms with the publisher."
	},
	{
		value: null,
		label: "US listings in our current index",
		color: "text-success",
		body: "Total foreclosure, MLS and investment listings in our US index. Check each source for current availability and sale terms."
	},
	{
		value: "Source links",
		label: "Review before you bid",
		color: "text-primary-light",
		body: "Listings link to their source when available. Research title, liens, occupancy, condition and local requirements before making a decision."
	}
];
var steps = [
	{
		title: "1 · Search US listings",
		body: "Browse foreclosure properties by location, price and the details available in each listing."
	},
	{
		title: "2 · Review the source",
		body: "Check the publisher for current auction dates, bidding rules, property condition and sale terms."
	},
	{
		title: "3 · Do your due diligence",
		body: "Contact the listing provider and qualified local professionals before you bid or make an offer."
	}
];
var quickLinks = [
	{
		label: "Florida Foreclosures",
		query: "Florida"
	},
	{
		label: "Georgia Foreclosures",
		query: "Georgia"
	},
	{
		label: "Miami Properties",
		query: "Miami"
	},
	{
		label: "Tampa Properties",
		query: "Tampa"
	},
	{
		label: "Orlando Properties",
		query: "Orlando"
	},
	{
		label: "Atlanta Properties",
		query: "Atlanta"
	}
];
function AkiyaInfo() {
	const [totalListings, setTotalListings] = (0, import_react.useState)(otherUsListings);
	(0, import_react.useEffect)(() => {
		const controller = new AbortController();
		fetch("/api/properties?pageNum=1&resultsPerPage=1", { signal: controller.signal }).then((response) => response.ok ? response.json() : null).then((data) => {
			if (typeof data?.count === "number" && Number.isFinite(data.count) && data.count >= 0) setTotalListings(otherUsListings + data.count);
		}).catch(() => void 0);
		return () => controller.abort();
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "bg-surface py-16 md:py-24",
		"aria-labelledby": "us-market-title",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "container-page",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-3xl text-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "us-market-title",
						className: "text-3xl font-bold text-foreground md:text-[44px]",
						children: "Explore US Foreclosure Properties"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-5 text-base leading-relaxed text-muted-foreground md:text-lg",
						children: [
							"Find homes listed for foreclosure sale across US markets. Listings may include auction dates, asking prices and property details;",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "font-semibold text-foreground",
								children: "always confirm current information and sale requirements with the original source"
							}),
							"."
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-12 grid gap-5 md:grid-cols-3",
					children: stats.map((stat) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-2xl border border-border bg-card p-7 text-center transition-colors hover:border-primary/40",
						children: [
							"discountedValue" in stat ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col items-center gap-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("del", {
										className: "text-sm text-muted-foreground",
										children: stat.value
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: `text-2xl font-bold md:text-3xl ${stat.color}`,
										children: stat.discountedValue
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rounded bg-success/15 px-1.5 py-0.5 text-xs font-semibold text-success",
										children: "40% off · estimate"
									})
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: `text-2xl font-bold md:text-3xl ${stat.color}`,
								children: stat.value ?? totalListings.toLocaleString("en-US")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "mt-2 text-base font-semibold text-foreground",
								children: stat.label
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-sm leading-relaxed text-muted-foreground",
								children: stat.body
							})
						]
					}, stat.label))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8 rounded-2xl border border-border bg-card p-7 md:p-10",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-center text-xs font-semibold uppercase tracking-[0.2em] text-subtle",
						children: "How it works"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
						className: "mt-8 grid gap-8 md:grid-cols-3",
						children: steps.map((step) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "text-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
								className: "text-lg font-semibold text-foreground",
								children: step.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm leading-relaxed text-muted-foreground",
								children: step.body
							})]
						}, step.title))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3",
					children: quickLinks.map((link) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/us-properties",
						search: { q: link.query },
						className: "inline-flex items-center gap-1.5 text-sm font-medium text-primary-light hover:text-primary",
						children: [link.label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-3.5 w-3.5" })]
					}) }, link.label))
				})
			]
		})
	});
}
function Accordion({ items, defaultOpen = 0 }) {
	const [open, setOpen] = (0, import_react.useState)(defaultOpen);
	const baseId = (0, import_react.useId)();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "space-y-3",
		children: items.map((item, i) => {
			const isOpen = open === i;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: cn("overflow-hidden rounded-xl border transition-colors", isOpen ? "border-border bg-card" : "border-border/70 bg-card/60 hover:bg-card"),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					id: `${baseId}-btn-${i}`,
					"aria-expanded": isOpen,
					"aria-controls": `${baseId}-panel-${i}`,
					onClick: () => setOpen(isOpen ? null : i),
					className: "flex w-full items-center justify-between gap-4 px-5 py-5 text-left text-base font-medium text-foreground md:px-7 md:text-lg",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.question }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
						"aria-hidden": "true",
						className: cn("h-5 w-5 shrink-0 text-subtle transition-transform duration-300", isOpen && "rotate-180")
					})]
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					id: `${baseId}-panel-${i}`,
					role: "region",
					"aria-labelledby": `${baseId}-btn-${i}`,
					className: cn("grid transition-all duration-300 ease-out", isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "overflow-hidden",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "px-5 pb-6 text-sm leading-relaxed text-muted-foreground md:px-7 md:text-[15px]",
							children: item.answer
						})
					})
				})]
			}, item.question);
		})
	});
}
var faqs = [
	{
		question: "What are US foreclosure properties?",
		answer: "These are properties listed in connection with a foreclosure sale or auction. The process and sale terms vary by property and location, so read the original listing and confirm details with its publisher."
	},
	{
		question: "How do foreclosure auctions work?",
		answer: "Each auction has its own schedule, registration requirements, bidding rules and payment terms. Start with the auction provider’s original listing, and contact them to confirm the current process before participating."
	},
	{
		question: "Can an auction date or price change?",
		answer: "Yes. Dates, opening bids and sale status can change, and a displayed price may not be the final purchase price. Confirm current information, fees and terms with the original listing source."
	},
	{
		question: "What should I check before bidding?",
		answer: "Review the sale terms and available property information carefully. Buyers often investigate title, liens, occupancy, condition, taxes, association fees and access; consult qualified local professionals about property-specific questions."
	},
	{
		question: "Can I inspect a property before an auction?",
		answer: "Inspection access depends on the property and sale provider. Check the original listing or contact the provider for authorized access. Do not enter a property without permission."
	},
	{
		question: "Does Rylestate sell the properties?",
		answer: "Rylestate helps you browse US property listings. When a source link is available, use it to confirm current details and contact the listing or auction provider directly."
	},
	{
		question: "Is Rylestate free to use?",
		answer: "You can browse the US listings on this site. Membership options and their features are shown on the pricing page."
	}
];
function FAQSection() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "bg-background py-16 md:py-24",
		"aria-labelledby": "faq-title",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "container-page",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "faq-title",
				className: "text-center text-3xl font-bold text-foreground md:text-[44px]",
				children: "Frequently Asked Questions"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mx-auto mt-12 max-w-4xl",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Accordion, {
					items: faqs,
					defaultOpen: 0
				})
			})]
		})
	});
}
var image = (photoId) => `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=1200&q=75`;
var fallbackMarketPhotos = [
	image("photo-1568605114967-8130f3a36994"),
	image("photo-1570129477492-45c003edd2be"),
	image("photo-1600585154340-be6161a56a0c"),
	image("photo-1605276374104-dee2a0ed3cd6"),
	image("photo-1583608205776-bfd35f0d9f83"),
	image("photo-1613490493576-7fde63acd811"),
	image("photo-1605146769289-440113cc3d00"),
	image("photo-1564013799919-ab600027ffc6"),
	image("photo-1512917774080-9991f1c4c750"),
	image("photo-1582268611958-ebfd161ef9cf"),
	image("photo-1600585154526-990dced4db0d"),
	image("photo-1600566753086-00f18fb6b3ea"),
	image("photo-1600607687644-c7171b42498f"),
	image("photo-1600607687939-ce8a6c25118c"),
	image("photo-1560448204-e02f11c3d0e2"),
	image("photo-1500382017468-9049fed747ef"),
	image("photo-1524413840807-0c3cb6fa808d"),
	image("photo-1502672260266-1c1ef2d93688"),
	image("photo-1493809842364-78817add7ffb")
];
var stateMarketPhotos = {
	Florida: "/images/miami-1369.avif",
	Texas: image("photo-1625278152200-ae2d1fc87c5f"),
	"North Carolina": image("photo-1676934556859-624fa21e2588"),
	Tennessee: image("photo-1715014258786-998a463ad77c"),
	Colorado: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/31/Denver%2C_Colorado_skyline.jpg/1280px-Denver%2C_Colorado_skyline.jpg",
	Georgia: image("photo-1634010727710-aeef03fa4cba"),
	Kansas: image("photo-1536622638768-9403a9d35a1a"),
	Iowa: "https://www.traveliowa.com/userdocs/cities/Skyline_at_night_-_Catch_Des_Moines.jpg?format=jpg&width=1200",
	Alabama: "https://alabama-travel.s3.amazonaws.com/uploads/area/image/2/birmingham_skyline_credit_ted_tucker.jpg"
};
var fallbackMarketImage = (name) => {
	const stateIndex = Object.keys(stateCodes).sort().indexOf(name);
	return fallbackMarketPhotos[(stateIndex < 0 ? 0 : stateIndex) % fallbackMarketPhotos.length];
};
var localUsMarkets = Array.from([...usListings, ...tranchiProperties].reduce((markets, listing) => {
	const code = getUsStateCode(listing);
	const name = code ? stateNames[code] : void 0;
	if (!code || !name) return markets;
	const current = markets.get(name) ?? {
		name,
		code,
		count: 0,
		image: stateMarketPhotos[name] ?? fallbackMarketImage(name)
	};
	current.count += 1;
	markets.set(name, current);
	return markets;
}, /* @__PURE__ */ new Map()));
function RegionGrid() {
	const [repliersCounts, setRepliersCounts] = (0, import_react.useState)({});
	const [repliersTotal, setRepliersTotal] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		const controller = new AbortController();
		fetch("/api/properties?aggregates=address.state&listings=false", { signal: controller.signal }).then((response) => response.ok ? response.json() : null).then((data) => {
			if (controller.signal.aborted || !data) return;
			const stateCounts = data.aggregates?.address?.state ?? {};
			const normalizedCounts = Object.fromEntries(Object.entries(stateCounts).flatMap(([code, count]) => {
				const name = stateNames[code.toUpperCase()];
				const numericCount = Number(count);
				return name && Number.isFinite(numericCount) ? [[name, numericCount]] : [];
			}));
			setRepliersCounts(normalizedCounts);
			setRepliersTotal(typeof data.count === "number" && Number.isFinite(data.count) ? data.count : Object.values(normalizedCounts).reduce((sum, count) => sum + count, 0));
		}).catch(() => void 0);
		return () => controller.abort();
	}, []);
	const localMarketMap = new Map(localUsMarkets);
	const usMarkets = Array.from(/* @__PURE__ */ new Set([...localMarketMap.keys(), ...Object.keys(repliersCounts)])).flatMap((name) => {
		const code = stateCodes[name];
		if (!code) return [];
		const local = localMarketMap.get(name);
		return [[name, {
			name,
			code,
			count: (local?.count ?? 0) + (repliersCounts[name] ?? 0),
			image: local?.image ?? stateMarketPhotos[name] ?? fallbackMarketImage(name)
		}]];
	}).sort((a, b) => b[1].count - a[1].count);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "bg-background py-16 md:py-24",
		"aria-labelledby": "regions-title",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "container-page",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeader, {
					align: "center",
					title: "Browse by Region",
					subtitle: `${(usListings.length + tranchiProperties.length + repliersTotal).toLocaleString("en-US")} US listings across all available states, then explore properties across Japan`,
					className: "mb-12"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "regions-title",
					className: "sr-only",
					children: "Browse by region"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "mb-5 text-xl font-semibold text-foreground",
					children: "US Markets"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mb-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5",
					children: usMarkets.map(([slug, market]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/us-properties",
						search: { state: market.code },
						className: "group relative block aspect-4/3 overflow-hidden rounded-xl border border-border",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: market.image,
								alt: `${market.name} real estate listings`,
								loading: "lazy",
								className: "h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "absolute inset-x-0 bottom-0 z-10 p-3 sm:p-4",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "block rounded-xl bg-slate-950/85 px-4 py-3 shadow-lg backdrop-blur-sm",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block text-lg font-bold text-white drop-shadow",
											children: market.name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "block text-sm font-medium text-white drop-shadow",
											children: [market.count.toLocaleString("en-US"), " listings"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-white/50 bg-white/10 px-3 py-2 text-sm font-semibold text-white transition-colors group-hover:bg-white/20",
											children: ["See listings", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
										})
									]
								})
							})
						]
					}) }, slug))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "mb-5 text-xl font-semibold text-foreground",
					children: "Japan Regions"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5",
					children: regions.filter((region) => region.count > 0).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/region/$slug",
						params: { slug: r.slug },
						className: "group relative block aspect-4/3 overflow-hidden rounded-xl border border-border",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: r.image,
								alt: `${r.name} region, Japan`,
								loading: "lazy",
								className: "h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "absolute inset-x-0 bottom-0 p-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-lg font-bold text-white",
									children: r.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "block text-sm text-white/75",
									children: [r.count.toLocaleString("en-US"), " properties"]
								})]
							})
						]
					}) }, r.slug))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-10 text-center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/map",
						className: "inline-flex items-center gap-2 text-sm font-semibold text-primary-light hover:text-primary",
						children: ["View All Locations", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
					})
				})
			]
		})
	});
}
var faqLd = {
	"@context": "https://schema.org",
	"@type": "FAQPage",
	mainEntity: faqs.map((f) => ({
		"@type": "Question",
		name: f.question,
		acceptedAnswer: {
			"@type": "Answer",
			text: f.answer
		}
	}))
};
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
			type: "application/ld+json",
			dangerouslySetInnerHTML: { __html: JSON.stringify(faqLd) }
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroSearch, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FreshListings, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RentalListings, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentSpotlight, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OpportunityCategories, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HomeDiscovery, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MemberPromo, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RentRewardsPromo, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PricingSection, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MembershipComparison, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AudioArticles, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AkiyaInfo, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RegionGrid, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HomeValueSections, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FAQSection, {})
	] });
}
//#endregion
export { Home as component };
