import { o as __toESM } from "../_runtime.mjs";
import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { t as PageShell } from "./PageShell-Bo6JPlxi.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { B as MapPin, Mt as BedDouble, Nt as Bath, R as Maximize2 } from "../_libs/lucide-react.mjs";
import { n as tranchiProperties, r as usListings } from "./tranchi-properties-BBxbNZmr.mjs";
import { l as usePropertyComparison, o as fromMlsListing, s as fromProperty, t as CompareToggle } from "./PropertyComparison-DpgT1atF.mjs";
import { a as formatUsd } from "./properties-DbiSiJnm.mjs";
import { t as DiscountedPrice } from "./DiscountedPrice-DhVLLlOH.mjs";
import { n as estimateMissingPrice, t as estimateBasisLabel } from "./property-price-estimate-B_sF8bgn.mjs";
import { a as getUsStateCode, s as stateCodes } from "./us-states-BxZD4mdC.mjs";
import { n as description, t as Route } from "./us-properties-DuMmPo_Z.mjs";
import { t as CountrySwitcher } from "./CountrySwitcher-BjDxWMqR.mjs";
import { t as SaveSearchButton } from "./SaveSearchButton-B6A7f13j.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/us-properties-CfS7KPWD.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function USPropertiesPage() {
	const search = Route.useSearch();
	const { q } = search;
	const [minPrice, setMinPrice] = (0, import_react.useState)(search.minPrice ?? "");
	const [maxPrice, setMaxPrice] = (0, import_react.useState)(search.maxPrice ?? "");
	const [state, setState] = (0, import_react.useState)(search.state ?? "");
	const [city, setCity] = (0, import_react.useState)(search.city ?? "");
	const [category, setCategory] = (0, import_react.useState)(search.category ?? "");
	const [bedrooms, setBedrooms] = (0, import_react.useState)(search.bedrooms ?? "");
	const [status, setStatus] = (0, import_react.useState)(search.status ?? "");
	const [sort, setSort] = (0, import_react.useState)("default");
	const [zillowVisibleCount, setZillowVisibleCount] = (0, import_react.useState)(60);
	const [mlsPage, setMlsPage] = (0, import_react.useState)(1);
	const [mlsListings, setMlsListings] = (0, import_react.useState)([]);
	const [mlsPages, setMlsPages] = (0, import_react.useState)(1);
	const [mlsBusy, setMlsBusy] = (0, import_react.useState)(true);
	const [mlsError, setMlsError] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		setMinPrice(search.minPrice ?? "");
		setMaxPrice(search.maxPrice ?? "");
		setState(search.state ?? "");
		setCity(search.city ?? "");
		setCategory(search.category ?? "");
		setBedrooms(search.bedrooms ?? "");
		setStatus(search.status ?? "");
	}, [
		search.minPrice,
		search.maxPrice,
		search.state,
		search.city,
		search.category,
		search.bedrooms,
		search.status
	]);
	(0, import_react.useEffect)(() => {
		setMlsPage(1);
	}, [
		city,
		state,
		minPrice,
		maxPrice,
		bedrooms
	]);
	(0, import_react.useEffect)(() => {
		const controller = new AbortController();
		const query = new URLSearchParams({
			pageNum: String(mlsPage),
			resultsPerPage: "48"
		});
		if (city.trim()) query.set("city", city.trim());
		if (/^[a-z]{2}$/i.test(state.trim())) query.set("state", state.trim().toUpperCase());
		else if (state.trim()) query.set("area", state.trim());
		if (category.trim() && category !== "Auction") query.set("propertyType", category.trim());
		if (minPrice) query.set("minPrice", minPrice);
		if (maxPrice) query.set("maxPrice", maxPrice);
		if (bedrooms) query.set("minBedrooms", bedrooms);
		setMlsBusy(true);
		setMlsError("");
		fetch(`/api/properties?${query}`, { signal: controller.signal }).then(async (response) => {
			const body = await response.json();
			if (!response.ok) {
				const message = typeof body.error === "string" ? body.error : body.error?.message;
				throw new Error(message ?? "MLS listings could not be loaded.");
			}
			const received = Array.isArray(body.listings) ? body.listings : [];
			setMlsListings((current) => mlsPage === 1 ? received : [...current, ...received.filter((item) => !current.some((old) => old.mlsNumber === item.mlsNumber && old.boardId === item.boardId))]);
			setMlsPages(Math.max(1, body.numPages ?? 1));
		}).catch((error) => {
			if (!controller.signal.aborted) setMlsError(error instanceof Error ? error.message : "MLS listings could not be loaded.");
		}).finally(() => {
			if (!controller.signal.aborted) setMlsBusy(false);
		});
		return () => controller.abort();
	}, [
		mlsPage,
		city,
		state,
		minPrice,
		maxPrice,
		bedrooms,
		category
	]);
	const term = q?.toLowerCase() ?? "";
	const selectedStateCode = stateCodes[state] ?? state.toUpperCase();
	const allUsListings = (0, import_react.useMemo)(() => [...tranchiProperties, ...usListings], []);
	const categories = [...new Set(allUsListings.flatMap((p) => [p.dealCategory, ...p.tags]).filter((v) => Boolean(v)))];
	const statuses = [...new Set(allUsListings.map((p) => p.status).filter((v) => Boolean(v)))];
	const listings = (0, import_react.useMemo)(() => {
		return allUsListings.filter((p) => {
			const price = p.priceUsd;
			const searchable = [
				p.title,
				p.location,
				p.dealCategory,
				p.leadStatus,
				...p.tags
			].join(" ").toLowerCase();
			const location = [
				p.city,
				p.state,
				p.prefecture,
				p.location
			].join(" ").toLowerCase();
			return (!term || searchable.includes(term)) && (!minPrice || price > 0 && price >= Number(minPrice)) && (!maxPrice || price > 0 && price <= Number(maxPrice)) && (!state || getUsStateCode(p) === selectedStateCode || location.includes(state.toLowerCase())) && (!city || location.includes(city.toLowerCase())) && (!category || (category === "Auction" ? Boolean(p.auctionDate) || p.tags.includes("Auction") : p.dealCategory === category || p.tags.includes(category))) && (!bedrooms || (p.bedrooms ?? 0) >= Number(bedrooms)) && (!status || p.status === status);
		}).sort((a, b) => {
			if (sort === "price-asc") return (a.priceUsd || Number.MAX_VALUE) - (b.priceUsd || Number.MAX_VALUE);
			if (sort === "price-desc") return (b.priceUsd || -1) - (a.priceUsd || -1);
			if (sort === "value-desc") return (b.estimatedAppraisedValue ?? b.estimatedMarketValue ?? -1) - (a.estimatedAppraisedValue ?? a.estimatedMarketValue ?? -1);
			if (sort === "cashflow-desc") return (b.monthlyCashFlowEstimate ?? -Infinity) - (a.monthlyCashFlowEstimate ?? -Infinity);
			return 0;
		});
	}, [
		allUsListings,
		term,
		minPrice,
		maxPrice,
		state,
		selectedStateCode,
		city,
		category,
		bedrooms,
		status,
		sort
	]);
	const auctionListings = prioritizePhotos(listings.filter((property) => !property.isTranchi && !property.sourceDetails?.["foreclosureType"]));
	const zillowListings = spreadAcrossStates(listings.filter((property) => Boolean(property.sourceDetails?.["foreclosureType"])));
	const automationListings = prioritizePhotos(listings.filter((property) => property.isTranchi)).slice(0, 8);
	const visibleMlsListings = (0, import_react.useMemo)(() => {
		const filtered = mlsListings.filter((item) => {
			const address = item.address ?? {};
			const searchable = [
				address.display,
				address.streetName,
				address.city,
				address.state,
				item.city,
				item.details?.propertyType
			].filter(Boolean).join(" ").toLowerCase();
			const itemPrice = Number(item.listPrice ?? item.price ?? 0);
			return (!term || searchable.includes(term)) && (!category || item.details?.propertyType === category) && (!status || item.status === status) && (!minPrice || itemPrice >= Number(minPrice)) && (!maxPrice || itemPrice <= Number(maxPrice)) && (!bedrooms || (item.details?.numBedrooms ?? 0) >= Number(bedrooms));
		});
		if (sort === "price-asc") filtered.sort((a, b) => Number(a.listPrice ?? a.price ?? Infinity) - Number(b.listPrice ?? b.price ?? Infinity));
		if (sort === "price-desc") filtered.sort((a, b) => Number(b.listPrice ?? b.price ?? 0) - Number(a.listPrice ?? a.price ?? 0));
		return prioritizePhotos(filtered);
	}, [
		mlsListings,
		term,
		category,
		status,
		minPrice,
		maxPrice,
		bedrooms,
		sort
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageShell, {
		title: q ? `US properties matching “${q}”` : "US Properties",
		description: q ? `${listings.length} matching US listings.` : description,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mb-8",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CountrySwitcher, { active: "us" })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			"aria-labelledby": "investment-heading",
			className: "mb-16",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-3xl border border-border bg-card p-6 shadow-elevated md:p-10",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold uppercase tracking-[0.18em] text-primary-light",
						children: "Curated US opportunities"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						id: "investment-heading",
						className: "mt-3 text-2xl font-bold text-foreground md:text-4xl",
						children: ["Find Your Next ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", { children: "$99k House." })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 max-w-4xl text-sm leading-7 text-muted-foreground md:text-base",
						children: "Explore handpicked US property opportunities, from foreclosure sales to below-market homes, with property images and investment insights to help you make informed decisions."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-8 grid gap-3 rounded-2xl border border-border bg-elevated p-4 sm:grid-cols-2 lg:grid-cols-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-xs font-medium text-muted-foreground",
								children: ["Minimum price", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									min: "0",
									value: minPrice,
									onChange: (e) => setMinPrice(e.target.value),
									placeholder: "$ Min",
									className: "mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-xs font-medium text-muted-foreground",
								children: ["Maximum price", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									min: "0",
									value: maxPrice,
									onChange: (e) => setMaxPrice(e.target.value),
									placeholder: "$ Max",
									className: "mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-xs font-medium text-muted-foreground",
								children: ["State", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: state,
									onChange: (e) => setState(e.target.value),
									placeholder: "State or code",
									className: "mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-xs font-medium text-muted-foreground",
								children: ["City", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: city,
									onChange: (e) => setCity(e.target.value),
									placeholder: "City",
									className: "mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-xs font-medium text-muted-foreground",
								children: ["Deal category", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: category,
									onChange: (e) => setCategory(e.target.value),
									className: "mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: "All categories"
									}), categories.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: v,
										children: v
									}, v))]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-xs font-medium text-muted-foreground",
								children: ["Bedrooms", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: bedrooms,
									onChange: (e) => setBedrooms(e.target.value),
									className: "mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: "Any"
									}), [
										1,
										2,
										3,
										4,
										5
									].map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
										value: v,
										children: [v, "+ bedrooms"]
									}, v))]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-xs font-medium text-muted-foreground",
								children: ["Property status", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									disabled: !statuses.length,
									value: status,
									onChange: (e) => setStatus(e.target.value),
									className: "mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-foreground disabled:opacity-60",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: statuses.length ? "Any status" : "Unavailable in source"
									}), statuses.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: v,
										children: v
									}, v))]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-xs font-medium text-muted-foreground",
								children: ["Sort by", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: sort,
									onChange: (e) => setSort(e.target.value),
									className: "mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-foreground",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "default",
											children: "Recommended"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "price-asc",
											children: "Price: low to high"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "price-desc",
											children: "Price: high to low"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "value-desc",
											children: "Estimated value"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "cashflow-desc",
											children: "Estimated cash flow"
										})
									]
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4 flex justify-end",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SaveSearchButton, {
							filters: {
								source: "us",
								q: q ?? "",
								minPrice,
								maxPrice,
								state,
								city,
								category,
								bedrooms,
								status
							},
							className: "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-background/70 px-4 font-semibold text-foreground transition hover:bg-elevated"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-5 text-sm text-muted-foreground",
						children: [
							auctionListings.length + zillowListings.length + automationListings.length + visibleMlsListings.length,
							" ",
							"matching US listings across Auction.com, Zillow, automation, and Repliers. Showing auctions first, followed by Zillow, up to 8 automation listings, then Repliers."
						]
					}),
					auctionListings.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListingGroup, {
						title: "Auction.com listings",
						count: auctionListings.length,
						children: auctionListings.map((property) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InvestmentCard, {
							property,
							comparables: allUsListings
						}, property.id))
					}) : null,
					zillowListings.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ListingGroup, {
						title: "Zillow foreclosure listings",
						count: zillowListings.length,
						children: [zillowListings.slice(0, zillowVisibleCount).map((property) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InvestmentCard, {
							property,
							comparables: allUsListings
						}, property.id)), zillowListings.length > zillowVisibleCount ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setZillowVisibleCount((count) => count + 60),
							className: "rounded-xl border border-border bg-card px-5 py-3 text-sm font-semibold text-foreground transition hover:bg-elevated md:col-span-2 lg:col-span-3",
							children: [
								"Load more Zillow listings (",
								zillowListings.length - zillowVisibleCount,
								" remaining)"
							]
						}) : null]
					}) : null,
					automationListings.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListingGroup, {
						title: "Automation listings · featured 8",
						count: automationListings.length,
						children: automationListings.map((property) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InvestmentCard, {
							property,
							comparables: allUsListings
						}, property.id))
					}) : null,
					visibleMlsListings.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListingGroup, {
						title: "Repliers MLS listings",
						count: visibleMlsListings.length,
						children: visibleMlsListings.map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MlsCard, {
							listing: item,
							comparables: [...visibleMlsListings.map((comp) => ({
								price: comp.listPrice ?? comp.price,
								region: comp.address?.state,
								city: comp.address?.city ?? comp.city,
								area: comp.details?.sqft,
								bedrooms: comp.details?.numBedrooms
							})), ...allUsListings.map((comp) => ({
								price: comp.priceUsd,
								region: comp.state,
								city: comp.city,
								area: comp.floorArea,
								bedrooms: comp.bedrooms
							}))]
						}, `${item.boardId ?? ""}-${item.mlsNumber ?? item.id ?? index}`))
					}) : null,
					mlsBusy && !visibleMlsListings.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-8 rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground",
						children: "Loading MLS listings…"
					}) : null,
					mlsError && !visibleMlsListings.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						role: "status",
						className: "mt-8 rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground",
						children: ["MLS listings are temporarily unavailable: ", mlsError]
					}) : null,
					!mlsBusy && !mlsError && !visibleMlsListings.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-8 rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground",
						children: "No MLS listings match these filters."
					}) : null,
					!mlsBusy && !mlsError && mlsPage < mlsPages ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setMlsPage((page) => page + 1),
						className: "mt-5 rounded-lg border border-border px-5 py-2.5 font-semibold text-foreground hover:bg-elevated",
						children: "Load more MLS listings"
					}) : null,
					!automationListings.length && !visibleMlsListings.length && !zillowListings.length && !auctionListings.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-6 rounded-2xl border border-border bg-card p-10 text-center text-muted-foreground",
						children: "No opportunities match these filters. Adjust your search to see more listings."
					}) : null
				]
			})
		})]
	});
}
function hasPhotos(value) {
	return Array.isArray(value.images) && value.images.some((image) => {
		if (typeof image === "string") return Boolean(image.trim());
		if (!image || typeof image !== "object") return false;
		const record = image;
		return Boolean(record.url || record.path);
	});
}
function prioritizePhotos(items) {
	return [...items].sort((a, b) => Number(hasPhotos(b)) - Number(hasPhotos(a)));
}
function spreadAcrossStates(items) {
	const buckets = /* @__PURE__ */ new Map();
	for (const item of prioritizePhotos(items)) {
		const key = item.state ?? item.prefecture ?? item.location;
		const bucket = buckets.get(key) ?? [];
		bucket.push(item);
		buckets.set(key, bucket);
	}
	const spread = [];
	while (true) {
		let added = false;
		for (const bucket of buckets.values()) {
			const item = bucket.shift();
			if (item) {
				spread.push(item);
				added = true;
			}
		}
		if (!added) return spread;
	}
}
function ListingGroup({ title, count, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mt-10",
		"aria-label": title,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
			className: "mb-5 text-xl font-bold text-foreground",
			children: [
				title,
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-sm font-normal text-muted-foreground",
					children: [
						"(",
						count,
						")"
					]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid gap-5 md:grid-cols-2 lg:grid-cols-3",
			children
		})]
	});
}
function MlsCard({ listing, comparables }) {
	const comparison = usePropertyComparison();
	const comparisonProperty = fromMlsListing(listing);
	const comparisonSelected = comparison.selected(comparisonProperty.key);
	const firstImage = Array.isArray(listing.images) ? listing.images[0] : void 0;
	const imagePath = typeof firstImage === "string" ? firstImage : firstImage?.url ?? firstImage?.path;
	const image = imagePath ? /^https?:\/\//i.test(imagePath) ? imagePath : `https://cdn.repliers.io/${imagePath.replace(/^\/+/, "")}?class=medium` : void 0;
	const address = listing.address ?? {};
	const label = [
		address.streetNumber,
		address.streetName,
		address.streetSuffix,
		address.city,
		address.state
	].filter(Boolean).join(" ") || address.display || listing.city || "MLS property";
	const identifier = listing.mlsNumber ?? listing.id;
	const hrefId = `${listing.boardId ? `${listing.boardId}~` : ""}${identifier}`;
	const price = Number(listing.listPrice ?? listing.price);
	const estimate = estimateMissingPrice({
		price,
		region: address.state,
		city: address.city ?? listing.city,
		area: listing.details?.sqft,
		bedrooms: listing.details?.numBedrooms
	}, comparables);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: `overflow-hidden rounded-2xl border bg-card shadow-card ${comparisonSelected ? "border-primary ring-2 ring-primary/40" : "border-border"}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/properties/$id",
				params: { id: hrefId },
				className: "group block",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "aspect-[4/3] bg-elevated",
					children: image ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: image,
						alt: label,
						loading: "lazy",
						className: "h-full w-full object-cover transition group-hover:scale-[1.02]"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid h-full place-items-center text-sm text-muted-foreground",
						children: "Photo unavailable"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-5",
					children: [
						price > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DiscountedPrice, {
							price,
							format: formatUsd,
							originalClassName: "text-sm text-muted-foreground",
							discountedClassName: "text-xl font-bold text-primary-light"
						}) : estimate ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xl font-bold",
							children: ["Est. ", formatUsd(estimate.amount)]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-xs text-muted-foreground",
							children: [estimateBasisLabel(estimate.basis), " · not source-listed"]
						})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xl font-bold",
							children: "Price unavailable"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
							className: "mt-2 flex items-center gap-1 text-base font-semibold text-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-4 w-4 shrink-0" }), label]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 flex flex-wrap gap-4 text-sm text-muted-foreground",
							children: [
								listing.details?.numBedrooms != null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [listing.details.numBedrooms, " beds"] }) : null,
								listing.details?.numBathrooms != null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [listing.details.numBathrooms, " baths"] }) : null,
								listing.details?.sqft != null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [listing.details.sqft.toLocaleString(), " sqft"] }) : null
							]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "border-t border-border px-5 py-3 text-xs text-muted-foreground",
				children: ["MLS listing · ", listing.office?.brokerageName ?? listing.listOfficeName ?? "Repliers"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "px-5 pb-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompareToggle, { property: comparisonProperty })
			})
		]
	});
}
function InvestmentCard({ property, comparables }) {
	const [imageFailed, setImageFailed] = (0, import_react.useState)(false);
	const image = Array.isArray(property.images) ? property.images[0] : void 0;
	const comparison = usePropertyComparison();
	const comparisonProperty = fromProperty(property);
	const comparisonSelected = comparison.selected(comparisonProperty.key);
	const fullLocation = [[property.city, property.state].filter(Boolean).join(", "), property.zipCode].filter(Boolean).join(" ") || "Location unavailable";
	const displayedValue = property.estimatedAppraisedValue ?? property.estimatedMarketValue;
	const estimate = estimateMissingPrice({
		price: property.priceUsd,
		appraisedValue: property.estimatedAppraisedValue,
		marketValue: property.estimatedMarketValue,
		region: property.state,
		city: property.city,
		area: property.floorArea,
		bedrooms: property.bedrooms
	}, comparables.map((item) => ({
		price: item.priceUsd,
		region: item.state,
		city: item.city,
		area: item.floorArea,
		bedrooms: item.bedrooms
	})));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: `h-full overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-lg transition hover:-translate-y-0.5 hover:border-primary/40 ${comparisonSelected ? "border-primary ring-2 ring-primary/40" : "border-border"}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/property/$id",
			params: { id: property.id },
			className: "group block",
			"aria-label": `View property: ${property.title}`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative aspect-[4/3] overflow-hidden bg-elevated",
				children: [
					image && !imageFailed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: image,
						alt: `${property.title} property`,
						loading: "lazy",
						sizes: "(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw",
						onError: () => setImageFailed(true),
						className: "h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid h-full place-items-center text-sm text-muted-foreground",
						children: "Property image unavailable"
					}),
					property.dealCategory && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "absolute left-3 top-3 rounded-full bg-popover/90 px-3 py-1 text-xs font-semibold text-primary-light backdrop-blur",
						children: property.dealCategory
					}),
					property.status && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "absolute right-3 top-3 rounded-full bg-elevated/95 px-3 py-1 text-xs font-semibold capitalize text-foreground",
						children: property.status
					})
				]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "p-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-medium uppercase tracking-wide text-primary-light",
					children: property.priceUsd > 0 ? "Reported price" : estimate ? "Estimated price" : "Price"
				}),
				property.priceUsd > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DiscountedPrice, {
					price: property.priceUsd,
					format: formatUsd,
					className: "mt-1",
					originalClassName: "text-sm text-muted-foreground",
					discountedClassName: "text-2xl font-bold text-foreground"
				}) : estimate ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-2xl font-bold text-foreground",
					children: ["Est. ", formatUsd(estimate.amount)]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-xs text-muted-foreground",
					children: [estimateBasisLabel(estimate.basis), " · not source-listed"]
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-2xl font-bold text-foreground",
					children: "Unavailable"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "mt-3 text-lg font-semibold leading-snug text-foreground",
					children: property.address ?? property.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 flex items-center gap-1.5 text-sm text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-4 w-4 shrink-0 text-primary-light" }), fullLocation]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
					className: "mt-4 flex flex-wrap gap-x-4 gap-y-2 border-b border-border pb-4 text-sm text-muted-foreground",
					children: [
						property.bedrooms != null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
							icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BedDouble, { className: "h-4 w-4" }),
							label: "Bedrooms",
							value: String(property.bedrooms)
						}),
						property.bathrooms != null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
							icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bath, { className: "h-4 w-4" }),
							label: "Bathrooms",
							value: String(property.bathrooms)
						}),
						property.floorArea ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
							icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Maximize2, { className: "h-4 w-4" }),
							label: "Square feet",
							value: property.floorArea.toLocaleString()
						}) : null
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
					className: "mt-4 grid grid-cols-2 gap-3 text-sm",
					children: [
						displayedValue != null && displayedValue > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
							label: "Estimated value",
							value: formatUsd(displayedValue)
						}),
						property.monthlyRentEstimate != null && property.monthlyRentEstimate > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
							label: "Est. monthly rent",
							value: `${formatUsd(property.monthlyRentEstimate)}/mo`
						}),
						property.monthlyCashFlowEstimate != null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
							label: "Est. monthly cash flow",
							value: `${formatUsd(property.monthlyCashFlowEstimate)}/mo`
						}),
						property.leadStatus && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
							label: "Lead status",
							value: property.leadStatus
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/property/$id",
					params: { id: property.id },
					className: "mt-5 flex min-h-11 items-center justify-center rounded-lg bg-blue-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300",
					children: "View Property"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompareToggle, { property: comparisonProperty })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-[11px] leading-5 text-muted-foreground",
					children: "Source figures may be estimates. Confirm price, availability, and terms independently."
				})
			]
		})]
	});
}
function Fact({ icon, label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-1.5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
			className: "sr-only",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", {
			className: "flex items-center gap-1.5",
			children: [icon, value]
		})]
	});
}
function Metric({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-lg bg-elevated p-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
			className: "text-xs text-muted-foreground",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
			className: "mt-1 font-semibold text-foreground",
			children: value
		})]
	});
}
//#endregion
export { USPropertiesPage as component };
