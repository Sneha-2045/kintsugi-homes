import { o as __toESM } from "../_runtime.mjs";
import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { t as PageShell } from "./PageShell-Bo6JPlxi.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { B as MapPin, Lt as ArrowUpRight, Mt as BedDouble, Nt as Bath, p as Square } from "../_libs/lucide-react.mjs";
import { s as stateCodes } from "./us-states-BxZD4mdC.mjs";
import { t as Route } from "./properties.search-6icu6FVt.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/properties.search-CNLM3VKs.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var categoryTitles = {
	buy: "Homes Available for Sale Across the U.S.",
	rent: "Rental Homes Across the U.S.",
	foreclosure: "Explore Foreclosure Properties",
	auction: "Upcoming Property Auctions",
	investment: "Explore Real Estate Investment Opportunities"
};
var PAGE_SIZE = 24;
var rentalPageSize = 20;
var stateCodeFor = (value) => Object.entries(stateCodes).find(([name, code]) => name.toLowerCase() === value.trim().toLowerCase() || code.toLowerCase() === value.trim().toLowerCase())?.[1];
function money(value) {
	return value == null || !Number.isFinite(value) || value <= 0 ? "Price unavailable" : new Intl.NumberFormat("en-US", {
		style: "currency",
		currency: "USD",
		maximumFractionDigits: 0
	}).format(value);
}
function photoOf(images) {
	const image = images?.map((item) => typeof item === "string" ? item : item.url ?? item.path).find((value) => typeof value === "string" && Boolean(value.trim()));
	if (!image) return void 0;
	if (/^https?:\/\//i.test(image)) return image;
	if (image.startsWith("//")) return `https:${image}`;
	return `https://cdn.repliers.io/${image.replace(/^\/+/, "")}?class=medium`;
}
function repliersAddress(listing) {
	const address = listing.address ?? {};
	return [
		address.streetNumber,
		address.streetName,
		address.streetSuffix
	].filter(Boolean).join(" ");
}
function PropertySearchPage() {
	const search = Route.useSearch();
	const [page, setPage] = (0, import_react.useState)(1);
	const [listings, setListings] = (0, import_react.useState)([]);
	const [total, setTotal] = (0, import_react.useState)(0);
	const [pageCount, setPageCount] = (0, import_react.useState)(1);
	const [liveRentalCount, setLiveRentalCount] = (0, import_react.useState)(0);
	const [liveRentalUnits, setLiveRentalUnits] = (0, import_react.useState)();
	const [liveRentalLoading, setLiveRentalLoading] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(true);
	const [error, setError] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		setPage(1);
	}, [search]);
	(0, import_react.useEffect)(() => {
		const controller = new AbortController();
		const load = async () => {
			setBusy(true);
			setError("");
			setLiveRentalCount(0);
			setLiveRentalUnits(void 0);
			setLiveRentalLoading(false);
			try {
				if (search.category === "rent") {
					const params = new URLSearchParams({ offset: String((page - 1) * rentalPageSize) });
					if (search.q) params.set("q", search.q);
					if (search.minPrice) params.set("minRent", search.minPrice);
					if (search.maxPrice) params.set("maxRent", search.maxPrice);
					if (search.bedrooms === "0") params.set("studio", "true");
					else if (search.bedrooms) params.set("beds", search.bedrooms);
					if (search.bathrooms) params.set("bathrooms", search.bathrooms);
					if (search.propertyType) params.set("type", search.propertyType);
					if (search.availability) params.set("availability", search.availability);
					if (search.furnished) params.set("furnished", search.furnished);
					if (search.leaseDuration) params.set("leaseDuration", search.leaseDuration);
					search.amenity?.forEach((value) => params.append("amenity", value));
					const applyRentalResponse = (body) => {
						const rows = Array.isArray(body.listings) ? body.listings : [];
						setLiveRentalCount(Number(body.apifySearch?.returnedListings ?? 0));
						setLiveRentalUnits(body.apifySearch?.totalAvailableUnits);
						setListings(rows.map((item) => ({
							id: String(item.zpid),
							title: item.buildingName || item.addressLine1 || `Rental home in ${item.city}`,
							image: item.imgSrc || void 0,
							address: item.addressLine1 || item.address,
							city: item.city,
							state: item.state,
							zipCode: item.zipCode,
							price: item.monthlyRent ?? item.minRent ?? item.price,
							bedrooms: item.beds,
							bathrooms: item.bathrooms,
							type: item.propertyType,
							sqft: item.sqft,
							status: item.statusText || "For Rent",
							source: item.source || (item.sourceId ? "Rylestate property database" : "Apify rental feed"),
							sourceId: item.sourceId || item.zpid,
							availableDate: item.availableDate,
							amenities: item.amenities,
							detailHref: `/rentals/${encodeURIComponent(item.sourceId || item.zpid)}`
						})));
						setTotal(Number(body.totalCount ?? rows.length));
						setPageCount(Math.max(1, Math.ceil(Number(body.totalCount ?? rows.length) / rentalPageSize)));
						setLiveRentalLoading(body.apifySearch?.status === "running");
					};
					const fetchRentalResponse = async () => {
						const response = await fetch(`/api/rentals?${params}`, {
							signal: controller.signal,
							cache: "no-store"
						});
						const body = await response.json();
						if (!response.ok) throw new Error(body.error?.message ?? "Rental listings could not be loaded.");
						applyRentalResponse(body);
						return body;
					};
					let body = await fetchRentalResponse();
					setBusy(false);
					for (let attempt = 0; body.apifySearch?.status === "running" && attempt < 36; attempt += 1) {
						await new Promise((resolve) => window.setTimeout(resolve, 2500));
						if (controller.signal.aborted) break;
						body = await fetchRentalResponse();
					}
					return;
				}
				if (search.category === "buy") {
					const params = new URLSearchParams({
						pageNum: String(page),
						resultsPerPage: String(PAGE_SIZE),
						type: "sale"
					});
					const location = search.q?.trim() ?? "";
					if (/^\d{5}(?:-\d{4})?$/.test(location)) params.set("zip", location);
					else if (stateCodeFor(location)) params.set("state", stateCodeFor(location));
					else if (location.includes(",")) {
						const [city, state] = location.split(",").map((part) => part.trim());
						if (city) params.set("city", city);
						if (state && stateCodeFor(state)) params.set("state", stateCodeFor(state));
						else if (state) params.set("area", state);
					} else if (location) params.set("area", location);
					if (search.minPrice) params.set("minPrice", search.minPrice);
					if (search.maxPrice) params.set("maxPrice", search.maxPrice);
					if (search.bedrooms) params.set("minBedrooms", search.bedrooms);
					if (search.bathrooms) params.set("minBathrooms", search.bathrooms);
					if (search.propertyType) params.set("propertyType", search.propertyType);
					const response = await fetch(`/api/properties?${params}`, { signal: controller.signal });
					const body = await response.json();
					if (!response.ok) throw new Error(body.error?.message ?? "Sale listings could not be loaded.");
					const rows = Array.isArray(body.listings) ? body.listings : [];
					setListings(rows.map((item) => {
						const address = item.address ?? {};
						const id = `${item.boardId ? `${item.boardId}~` : ""}${item.mlsNumber ?? item.id}`;
						return {
							id,
							title: repliersAddress(item) || item.address?.display || item.details?.propertyType || "Home for sale",
							image: photoOf(item.images),
							address: repliersAddress(item) || address.display,
							city: address.city || item.city,
							state: address.state,
							zipCode: address.zip,
							price: Number(item.listPrice ?? item.price) || void 0,
							bedrooms: item.details?.numBedrooms,
							bathrooms: item.details?.numBathrooms,
							type: item.details?.propertyType,
							sqft: item.details?.sqft,
							status: item.status || "For Sale",
							source: item.office?.brokerageName || item.listOfficeName || "Repliers MLS",
							detailHref: `/properties/${encodeURIComponent(id)}`
						};
					}));
					setTotal(Number(body.count ?? rows.length));
					setPageCount(Math.max(1, Number(body.numPages ?? 1)));
					return;
				}
				const all = [];
				let cursor = "";
				do {
					const params = new URLSearchParams({ pageSize: "1000" });
					if (cursor) params.set("cursor", cursor);
					const response = await fetch(`/api/live-intelligence?${params}`, { signal: controller.signal });
					const body = await response.json();
					if (!response.ok) throw new Error(body.error || "Property listings could not be loaded.");
					if (Array.isArray(body.properties)) all.push(...body.properties);
					cursor = typeof body.nextCursor === "string" ? body.nextCursor : "";
				} while (cursor && !controller.signal.aborted);
				const term = search.q?.trim().toLowerCase() ?? "";
				const matching = all.filter((item) => {
					const haystack = [
						item.title,
						item.address,
						item.location,
						item.city,
						item.state,
						item.zipCode,
						item.propertyType,
						item.dealCategory,
						item.foreclosureStatus,
						...item.tags ?? []
					].filter(Boolean).join(" ").toLowerCase();
					if (term) {
						const stateCode = stateCodeFor(term);
						if (stateCode) {
							if (item.state?.toUpperCase() !== stateCode) return false;
						} else if (!term.split(/[\s,]+/).filter(Boolean).every((token) => haystack.includes(token) || stateCodeFor(token) != null && item.state?.toUpperCase() === stateCodeFor(token))) return false;
					}
					if (search.minPrice && (item.price == null || item.price < Number(search.minPrice))) return false;
					if (search.maxPrice && (item.price == null || item.price > Number(search.maxPrice))) return false;
					if (search.bedrooms && (item.bedrooms == null || item.bedrooms < Number(search.bedrooms))) return false;
					if (search.bathrooms && (item.bathrooms == null || item.bathrooms < Number(search.bathrooms))) return false;
					if (search.propertyType && !item.propertyType?.toLowerCase().includes(search.propertyType.toLowerCase())) return false;
					if (search.category === "foreclosure") return /foreclos/i.test(`${item.dealCategory ?? ""} ${item.foreclosureStatus ?? ""}`) && item.listingType !== "auction";
					if (search.category === "auction") return Boolean(item.auctionDate && Date.parse(item.auctionDate) >= Date.now());
					return item.isInvestment === true || /investment/i.test(`${item.dealCategory ?? ""} ${(item.tags ?? []).join(" ")}`);
				});
				const pageItems = matching.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
				setListings(pageItems.map((item) => ({
					id: item.id || item.sourceId || "",
					title: item.title || item.propertyType || "Property listing",
					image: photoOf(item.images),
					address: item.address || void 0,
					city: item.city || void 0,
					state: item.state || void 0,
					zipCode: item.zipCode || void 0,
					price: item.price ?? void 0,
					bedrooms: item.bedrooms ?? void 0,
					bathrooms: item.bathrooms ?? void 0,
					type: item.propertyType || void 0,
					sqft: item.buildingArea ?? void 0,
					status: item.status || (search.category === "auction" ? "Upcoming auction" : "Active listing"),
					source: item.source || "Rylestate property database",
					sourceId: item.sourceId || void 0,
					detailHref: `/property/${encodeURIComponent(item.id || item.sourceId || "")}`
				})));
				setTotal(matching.length);
				setPageCount(Math.max(1, Math.ceil(matching.length / PAGE_SIZE)));
			} catch (cause) {
				if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Listings could not be loaded.");
			} finally {
				if (!controller.signal.aborted) setBusy(false);
			}
		};
		load();
		return () => controller.abort();
	}, [search, page]);
	const countLabel = (0, import_react.useMemo)(() => `${total.toLocaleString()} matching properties`, [total]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageShell, {
		title: categoryTitles[search.category],
		description: `Browse actual ${search.category} listings across the United States.`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "container-page py-12 md:py-16",
			"aria-labelledby": "property-search-title",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs font-semibold uppercase tracking-[.16em] text-primary-light",
					children: [search.category, " listings"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					id: "property-search-title",
					className: "mt-2 text-3xl font-bold text-foreground md:text-5xl",
					children: categoryTitles[search.category]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-muted-foreground",
					"aria-live": "polite",
					children: busy ? "Loading actual listings…" : countLabel
				}),
				!busy && search.category === "rent" && liveRentalCount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-xs text-muted-foreground",
					"aria-live": "polite",
					children: [
						liveRentalCount.toLocaleString(),
						" live Zillow rentals loaded",
						liveRentalUnits != null ? ` · Zillow reports ${liveRentalUnits.toLocaleString()} available units in this search` : ""
					]
				}) : null,
				!busy && search.category === "rent" && liveRentalLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-slate-400",
					role: "status",
					children: "Loading more live rentals for this location…"
				}) : null,
				search.q || search.minPrice || search.maxPrice || search.bedrooms || search.bathrooms ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex flex-wrap gap-2 text-xs",
					children: [
						search.q ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "rounded-full border border-border bg-card px-3 py-1.5",
							children: ["Location: ", search.q]
						}) : null,
						search.minPrice ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "rounded-full border border-border bg-card px-3 py-1.5",
							children: ["Min $", Number(search.minPrice).toLocaleString()]
						}) : null,
						search.maxPrice ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "rounded-full border border-border bg-card px-3 py-1.5",
							children: ["Max $", Number(search.maxPrice).toLocaleString()]
						}) : null,
						search.bedrooms ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "rounded-full border border-border bg-card px-3 py-1.5",
							children: [search.bedrooms, "+ beds"]
						}) : null,
						search.bathrooms ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "rounded-full border border-border bg-card px-3 py-1.5",
							children: [search.bathrooms, "+ baths"]
						}) : null
					]
				}) : null,
				busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3",
					children: Array.from({ length: 6 }, (_, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-96 animate-pulse rounded-2xl bg-elevated" }, index))
				}) : error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					role: "alert",
					className: "mt-8 rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground",
					children: error
				}) : listings.length === 0 && liveRentalLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8 rounded-2xl border border-border bg-card p-10 text-center",
					role: "status",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "text-xl font-bold",
						children: ["Searching rentals in ", search.q || "your area"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted-foreground",
						children: "Showing matching saved listings as they load. Checking live rental inventory…"
					})]
				}) : listings.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8 rounded-2xl border border-border bg-card p-10 text-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xl font-bold",
						children: "No matching properties found"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted-foreground",
						children: "Try changing your location or widening your price and home filters."
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3",
					children: listings.map((listing) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "overflow-hidden rounded-2xl border border-border bg-card shadow-card",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: listing.detailHref,
							className: "block",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListingCardPhoto, {
								src: listing.image,
								alt: listing.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xl font-bold",
										children: [money(listing.price), search.category === "rent" && listing.price ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-sm font-medium text-muted-foreground",
											children: "/mo"
										}) : null]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "mt-2 text-base font-bold text-foreground",
										children: listing.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-2 flex items-start gap-1.5 text-sm text-muted-foreground",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "mt-0.5 h-4 w-4 shrink-0" }), [
											listing.address,
											listing.city,
											listing.state,
											listing.zipCode
										].filter(Boolean).join(", ") || "Address unavailable"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground",
										children: [
											listing.bedrooms != null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BedDouble, { className: "h-4 w-4" }),
													listing.bedrooms,
													" beds"
												]
											}) : null,
											listing.bathrooms != null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bath, { className: "h-4 w-4" }),
													listing.bathrooms,
													" baths"
												]
											}) : null,
											listing.sqft != null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, { className: "h-4 w-4" }),
													listing.sqft.toLocaleString(),
													" sqft"
												]
											}) : null
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-3 text-xs text-muted-foreground",
										children: [
											listing.type || "Property type unavailable",
											" ·",
											" ",
											listing.status || "Status unavailable"
										]
									}),
									listing.availableDate ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-1 text-xs text-muted-foreground",
										children: ["Available ", listing.availableDate]
									}) : null,
									listing.amenities?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-xs text-muted-foreground",
										children: listing.amenities.join(", ")
									}) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-3 text-xs text-muted-foreground",
										children: ["Source: ", listing.source || "Source unavailable"]
									})
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: listing.detailHref,
							className: "mx-5 mb-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white",
							children: ["View Property Details ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "h-4 w-4" })]
						})]
					}, listing.id))
				}),
				!busy && !error && pageCount > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8 flex justify-center gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: page <= 1,
							onClick: () => setPage((value) => value - 1),
							className: "rounded-lg border border-border px-4 py-2 text-sm disabled:opacity-40",
							children: "Previous"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "px-2 py-2 text-sm text-muted-foreground",
							children: [
								"Page ",
								page,
								" of ",
								pageCount
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: page >= pageCount,
							onClick: () => setPage((value) => value + 1),
							className: "rounded-lg border border-border px-4 py-2 text-sm disabled:opacity-40",
							children: "Next"
						})
					]
				}) : null
			]
		})
	});
}
function ListingCardPhoto({ src, alt }) {
	const [failed, setFailed] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "aspect-[4/3] bg-elevated",
		children: src && !failed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src,
			alt,
			className: "h-full w-full object-cover",
			loading: "lazy",
			onError: () => setFailed(true)
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid h-full place-items-center text-sm text-muted-foreground",
			children: "Photo unavailable"
		})
	});
}
//#endregion
export { PropertySearchPage as component };
