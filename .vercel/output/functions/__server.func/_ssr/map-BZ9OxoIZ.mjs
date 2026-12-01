import { o as __toESM } from "../_runtime.mjs";
import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { t as PageShell } from "./PageShell-Bo6JPlxi.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { B as MapPin, F as Minus, Mt as BedDouble, Nt as Bath, O as Plus, W as LocateFixed, h as SlidersHorizontal, n as X, p as Square, y as Search } from "../_libs/lucide-react.mjs";
import { n as tranchiProperties, r as usListings } from "./tranchi-properties-BBxbNZmr.mjs";
import { l as usePropertyComparison, s as fromProperty, t as CompareToggle } from "./PropertyComparison-DpgT1atF.mjs";
import { a as formatUsd, n as JAPAN_CENTER, s as properties } from "./properties-DbiSiJnm.mjs";
import { t as DiscountedPrice } from "./DiscountedPrice-DhVLLlOH.mjs";
import { n as estimateMissingPrice, t as estimateBasisLabel } from "./property-price-estimate-B_sF8bgn.mjs";
import { t as Route } from "./map-B5g8Qayj.mjs";
import { t as regions } from "./regions-CcVtVm6Z.mjs";
import { t as SubscribeForMore } from "./SubscribeForMore-fU0xme4v.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/map-BZ9OxoIZ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Return only coordinates supplied on the record or by its source geocoder. */
function explicitCoordinates(property) {
	const details = property.sourceDetails ?? {};
	const latitude = property.latitude ?? Number(details["geocodeLat"]);
	const longitude = property.longitude ?? Number(details["geocodeLng"]);
	if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return void 0;
	if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) return void 0;
	if (latitude === 0 && longitude === 0) return void 0;
	return {
		latitude,
		longitude
	};
}
var FOCUS_ZOOM = 14;
var OVERVIEW_ZOOM = 5;
var US_CENTER = {
	latitude: 39.5,
	longitude: -98.35
};
var mapPriceComps = [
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
function escapeHtml(value) {
	return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
var compactUsd = (amount) => new Intl.NumberFormat("en-US", {
	style: "currency",
	currency: "USD",
	notation: "compact",
	maximumFractionDigits: 0
}).format(amount);
function markerHtml(property, metric, active, markerStyle) {
	if (markerStyle === "intelligence") {
		const status = `${property.status ?? ""} ${property.dealCategory ?? ""}`.toLowerCase();
		const color = /auction/.test(status) ? "#ff8d76" : /pending/.test(status) ? "#f6c66a" : /under contract|contract/.test(status) ? "#75b9ff" : /sold/.test(status) ? "#b19aff" : /for sale|active|published/.test(status) ? "#65e6b5" : "#8fe5ee";
		return `<span class="property-intel-marker${active ? " is-active" : ""}" style="--marker-color:${color}"></span>`;
	}
	const price = property.priceUsd > 0 ? property.priceUsd : void 0;
	const estimate = price == null ? estimateMissingPrice({
		price: property.priceUsd,
		marketValue: property.estimatedMarketValue,
		appraisedValue: property.estimatedAppraisedValue,
		region: property.state || property.prefecture,
		city: property.city ?? property.location,
		area: property.floorArea,
		bedrooms: property.bedrooms
	}, mapPriceComps) : void 0;
	const rent = property.monthlyRentEstimate && property.monthlyRentEstimate > 0 ? property.monthlyRentEstimate : void 0;
	const amount = metric === "price" ? price == null ? estimate?.amount : price * .6 : metric === "rent" ? rent : price && rent ? rent * 12 / price * 100 : void 0;
	const label = amount === void 0 ? "N/A" : metric === "yield" ? `${amount.toFixed(1)}%` : `${metric === "price" && estimate ? "Est. " : ""}${compactUsd(amount)}`;
	return `<span class="map-price-pill map-price-${property.dealCategory?.toLowerCase().includes("foreclosure") || property.propertyType?.toLowerCase().includes("foreclosure") ? "foreclosure" : "standard"}${active ? " map-price-active" : ""}">${escapeHtml(label)}<span class="map-price-sr">${metric === "rent" ? " estimated monthly rent" : metric === "yield" ? " estimated gross yield" : " price after 40 percent discount"}</span></span>`;
}
function popupHtml(property, sourcePriceOnly = false) {
	const address = property.address || property.title;
	const place = [
		property.city || property.location,
		property.state || property.prefecture,
		property.zipCode
	].filter(Boolean).join(", ");
	const image = property.images[0];
	const priceLabel = property.auctionDate ? "reported auction price" : property.sourceDetails?.["sourceProvider"] === "Repliers" ? "MLS asking price" : "reported source price";
	const estimate = estimateMissingPrice({
		price: property.priceUsd,
		marketValue: property.estimatedMarketValue,
		appraisedValue: property.estimatedAppraisedValue,
		region: property.state || property.prefecture,
		city: property.city ?? property.location,
		area: property.floorArea,
		bedrooms: property.bedrooms
	}, mapPriceComps);
	const price = property.priceUsd > 0 && sourcePriceOnly ? `<p class="property-map-popup-price"><strong>${escapeHtml(formatUsd(property.priceUsd))}</strong><br /><small>Reported source price</small></p>` : property.priceUsd > 0 ? `<p class="property-map-popup-price"><del>${escapeHtml(formatUsd(property.priceUsd))}</del><br /><strong>${escapeHtml(formatUsd(Math.round(property.priceUsd * .6)))}</strong> <span class="property-map-popup-discount">40% off · estimate</span><br /><small>${priceLabel}</small></p>` : sourcePriceOnly ? "<p class=\"property-map-popup-price\">Price not reported</p>" : estimate ? `<p class="property-map-popup-price">Est. ${escapeHtml(formatUsd(estimate.amount))}<br /><small>${escapeHtml(estimateBasisLabel(estimate.basis))} · not source-listed</small></p>` : "<p class=\"property-map-popup-price\">Price unavailable</p>";
	const bedBath = [
		property.bedrooms != null ? `${property.bedrooms} bd` : "",
		property.bathrooms != null ? `${property.bathrooms} ba` : "",
		property.floorArea ? `${property.floorArea.toLocaleString()} sq ft` : ""
	].filter(Boolean).join(" · ");
	const detailHref = property.sourceDetails?.["sourceProvider"] === "Repliers" ? `/properties/${encodeURIComponent(property.sourceDetails["repliersId"] ?? property.id)}` : `/property/${encodeURIComponent(property.id)}`;
	return `<div class="property-map-popup">
    ${image ? `<img class="property-map-popup-image" src="${escapeHtml(image)}" alt="${escapeHtml(address)}" loading="lazy" />` : ""}
    <p class="property-map-popup-title">${escapeHtml(address)}</p><p class="property-map-popup-location">${escapeHtml(place)}</p>
    ${price}${bedBath ? `<p class="property-map-popup-location">${escapeHtml(bedBath)}</p>` : ""}
    <p class="property-map-popup-location">${escapeHtml(property.dealCategory || property.propertyType || "Property listing")}${property.status ? ` · ${escapeHtml(property.status)}` : ""}</p>
    ${property.estimatedMarketValue ? `<p class="property-map-popup-location">Est. market value ${escapeHtml(formatUsd(property.estimatedMarketValue))}</p>` : ""}
    ${property.monthlyRentEstimate ? `<p class="property-map-popup-location">Est. rent ${escapeHtml(formatUsd(property.monthlyRentEstimate))}/mo</p>` : ""}
    ${property.auctionDate ? `<p class="property-map-popup-location">Auction date ${escapeHtml(property.auctionDate)}</p>` : ""}
    ${property.lastCheckedAt ? `<p class="property-map-popup-location">Last checked ${escapeHtml(property.lastCheckedAt)}</p>` : ""}
    <div class="property-map-popup-actions"><a class="property-map-popup-link" href="${detailHref}">View Property</a><button type="button" class="property-map-popup-compare" data-compare-id="${escapeHtml(property.id)}">Compare</button></div>
    ${property.sourceUrl ? `<a class="property-map-source" href="${escapeHtml(property.sourceUrl)}" target="_blank" rel="noopener noreferrer">View source listing</a>` : ""}
  </div>`;
}
function PropertyMap({ properties, focusId, market = "japan", className, metric = "price", markerStyle = "price", onSelect, onCompare, onMapReady, darkTiles = false }) {
	const containerRef = (0, import_react.useRef)(null);
	const mapRef = (0, import_react.useRef)(null);
	const selectedRef = (0, import_react.useRef)(focusId);
	const propertiesRef = (0, import_react.useRef)(properties);
	const metricRef = (0, import_react.useRef)(metric);
	const markerStyleRef = (0, import_react.useRef)(markerStyle);
	const callbacksRef = (0, import_react.useRef)({
		onSelect,
		onCompare,
		onMapReady
	});
	selectedRef.current = focusId;
	propertiesRef.current = properties;
	metricRef.current = metric;
	markerStyleRef.current = markerStyle;
	callbacksRef.current = {
		onSelect,
		onCompare,
		onMapReady
	};
	(0, import_react.useEffect)(() => {
		const container = containerRef.current;
		if (!container) return;
		let cancelled = false;
		let map = null;
		let resizeObserver;
		const setup = async () => {
			const { default: L } = await import("../_libs/leaflet.mjs").then((n) => /* @__PURE__ */ __toESM(n.t()));
			globalThis.L = L;
			await import("../_libs/leaflet.markercluster.mjs").then((n) => /* @__PURE__ */ __toESM(n.t()));
			if (cancelled || !containerRef.current) return;
			const div = containerRef.current;
			if (div._leaflet_id) delete div._leaflet_id;
			const start = market === "us" ? US_CENTER : JAPAN_CENTER;
			map = L.map(div, {
				zoomControl: false,
				scrollWheelZoom: true
			}).setView([start.latitude, start.longitude], OVERVIEW_ZOOM);
			L.tileLayer(darkTiles ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
				maxZoom: 19,
				attribution: darkTiles ? "&copy; <a href=\"https://www.openstreetmap.org/copyright\">OpenStreetMap</a> &copy; <a href=\"https://carto.com/attributions\">CARTO</a>" : "&copy; <a href=\"https://www.openstreetmap.org/copyright\">OpenStreetMap</a>"
			}).addTo(map);
			const group = typeof L.markerClusterGroup === "function" ? L.markerClusterGroup({
				showCoverageOnHover: false,
				maxClusterRadius: 48,
				spiderfyOnMaxZoom: true,
				disableClusteringAtZoom: 16
			}) : L.layerGroup();
			const markers = /* @__PURE__ */ new Map();
			const icon = (property, active) => L.divIcon({
				className: "property-marker",
				html: markerHtml(property, metricRef.current, active, markerStyleRef.current),
				iconSize: markerStyleRef.current === "intelligence" ? [18, 18] : [86, 34],
				iconAnchor: markerStyleRef.current === "intelligence" ? [9, 9] : [43, 31],
				popupAnchor: markerStyleRef.current === "intelligence" ? [0, -9] : [0, -28]
			});
			for (const property of propertiesRef.current) {
				const coords = explicitCoordinates(property);
				if (!coords) continue;
				const marker = L.marker([coords.latitude, coords.longitude], {
					icon: icon(property, property.id === selectedRef.current),
					title: property.title,
					riseOnHover: true
				});
				marker.bindPopup(popupHtml(property, markerStyle === "intelligence"), {
					maxWidth: 320,
					closeButton: true
				});
				marker.on("click", () => callbacksRef.current.onSelect?.(property.id));
				marker.on("popupopen", (event) => {
					const button = event.popup.getElement()?.querySelector("[data-compare-id]");
					if (!button) return;
					L.DomEvent.disableClickPropagation(button);
					const compare = (e) => {
						e.preventDefault();
						e.stopPropagation();
						callbacksRef.current.onCompare?.(property);
					};
					button.addEventListener("click", compare, { once: true });
					event.popup.once("remove", () => button.removeEventListener("click", compare));
				});
				markers.set(property.id, marker);
				group.addLayer(marker);
			}
			map.addLayer(group);
			mapRef.current = map;
			callbacksRef.current.onMapReady?.(map);
			if (typeof ResizeObserver !== "undefined") {
				resizeObserver = new ResizeObserver(() => map?.invalidateSize({ pan: false }));
				resizeObserver.observe(container);
			}
			const positions = [...markers.values()];
			if (positions.length > 1) {
				const bounds = L.featureGroup(positions).getBounds();
				if (bounds.isValid()) map.fitBounds(bounds.pad(.12), { maxZoom: 11 });
			} else if (positions.length === 1) map.setView(positions[0].getLatLng(), 10);
			requestAnimationFrame(() => map?.invalidateSize());
			const focus = (id) => {
				if (!id || !map) return;
				const marker = markers.get(id);
				const property = propertiesRef.current.find((p) => p.id === id);
				const coords = property && explicitCoordinates(property);
				if (!marker || !coords) return;
				markers.forEach((m, markerId) => {
					const item = propertiesRef.current.find((p) => p.id === markerId);
					if (item) m.setIcon(icon(item, markerId === id));
				});
				const reveal = () => {
					map?.flyTo([coords.latitude, coords.longitude], FOCUS_ZOOM, { duration: .65 });
					marker.openPopup();
				};
				if ("zoomToShowLayer" in group && typeof group.zoomToShowLayer === "function") group.zoomToShowLayer(marker, reveal);
				else reveal();
			};
			window.setTimeout(() => focus(selectedRef.current), 0);
			container.__mapFocus = focus;
		};
		setup();
		return () => {
			cancelled = true;
			resizeObserver?.disconnect();
			callbacksRef.current.onMapReady?.(null);
			delete container.__mapFocus;
			map?.remove();
			mapRef.current = null;
			map = null;
		};
	}, [
		market,
		properties,
		metric,
		markerStyle,
		darkTiles
	]);
	(0, import_react.useEffect)(() => {
		const map = mapRef.current;
		if (!map) return;
		const update = () => {
			map.invalidateSize();
		};
		update();
	}, [metric]);
	(0, import_react.useEffect)(() => {
		containerRef.current?.__mapFocus?.(focusId);
	}, [focusId, properties]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		ref: containerRef,
		className: cn("property-map h-[min(70vh,780px)] min-h-[420px] w-full overflow-hidden rounded-2xl", className),
		role: "region",
		"aria-label": "Interactive property map"
	});
}
function uniqueListings(market) {
	const seen = /* @__PURE__ */ new Set();
	return (market === "us" ? usListings : properties).filter((property) => {
		const key = property.sourcePropertyId || property.id;
		if (seen.has(key)) return false;
		seen.add(key);
		return true;
	});
}
var LISTINGS = {
	japan: uniqueListings("japan"),
	us: uniqueListings("us")
};
var obj = (value) => value && typeof value === "object" && !Array.isArray(value) ? value : {};
var str = (value) => typeof value === "string" && value.trim() ? value.trim() : void 0;
var positive = (value) => {
	const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
	return Number.isFinite(n) && n > 0 ? n : void 0;
};
var coordinate = (value) => {
	const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
	return Number.isFinite(n) ? n : void 0;
};
var httpUrl = (value) => {
	if (typeof value !== "string") return void 0;
	try {
		const url = new URL(value);
		return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : void 0;
	} catch {
		return;
	}
};
function normalizeMls(raw) {
	const address = obj(raw["address"]);
	const details = obj(raw["details"]);
	const mlsId = str(raw["mlsNumber"] ?? raw["id"]);
	if (!mlsId) return void 0;
	const street = [
		address["streetNumber"],
		address["streetName"],
		address["streetSuffix"]
	].map(str).filter(Boolean).join(" ");
	const city = str(address["city"]) ?? str(raw["city"]);
	const state = str(address["state"]);
	const zip = str(address["zip"]);
	const title = str(address["display"]) ?? [
		street,
		city,
		state,
		zip
	].filter(Boolean).join(", ") ?? `MLS listing ${mlsId}`;
	const lat = coordinate(raw["latitude"] ?? address["latitude"] ?? obj(raw["map"])["latitude"]);
	const longitude = coordinate(raw["longitude"] ?? address["longitude"] ?? obj(raw["map"])["longitude"]);
	const sourceUrl = httpUrl(raw["sourceUrl"]);
	const bedrooms = positive(details["numBedrooms"]);
	const bathrooms = positive(details["numBathrooms"]);
	const floorArea = positive(details["sqft"]);
	const propertyType = str(details["propertyType"]);
	const status = str(raw["status"]);
	const images = Array.isArray(raw["images"]) ? raw["images"].flatMap((image) => {
		const path = typeof image === "string" ? image : str(obj(image)["url"] ?? obj(image)["path"]);
		if (!path) return [];
		try {
			const url = /^https?:\/\//i.test(path) ? new URL(path) : new URL(path.replace(/^\/+/, ""), "https://cdn.repliers.io/");
			if (!["https:", "http:"].includes(url.protocol)) return [];
			if (url.hostname === "cdn.repliers.io" && !url.searchParams.has("class")) url.searchParams.set("class", "medium");
			return [url.toString()];
		} catch {
			return [];
		}
	}) : [];
	return {
		id: `repliers-${mlsId}`,
		sourcePropertyId: mlsId,
		title,
		...street ? { address: street } : {},
		location: [city, state].filter(Boolean).join(", ") || "Location unavailable",
		...city ? { city } : {},
		...state ? { state } : {},
		...zip ? { zipCode: zip } : {},
		prefecture: state || "United States",
		regionSlug: "us",
		prefectureSlug: (state || "us").toLowerCase(),
		categorySlug: "mls-listing",
		priceUsd: positive(raw["listPrice"] ?? raw["price"]) ?? 0,
		...sourceUrl ? { sourceUrl } : {},
		addedDaysAgo: 0,
		images,
		tags: ["MLS listing"],
		extraTags: 0,
		...bedrooms !== void 0 ? { bedrooms } : {},
		...bathrooms !== void 0 ? { bathrooms } : {},
		...floorArea !== void 0 ? { floorArea } : {},
		...propertyType ? { propertyType } : {},
		dealCategory: "MLS listing",
		...status ? { status } : {},
		amenity: "",
		description: "Current MLS listing",
		...lat !== void 0 ? { latitude: lat } : {},
		...longitude !== void 0 ? { longitude } : {},
		sourceDetails: {
			sourceProvider: "Repliers",
			repliersId: mlsId
		}
	};
}
var text = (p) => [
	p.title,
	p.address,
	p.city,
	p.state,
	p.zipCode,
	p.location
].filter(Boolean).join(" ").toLowerCase();
var grossYield = (p) => p.priceUsd > 0 && (p.monthlyRentEstimate ?? 0) > 0 ? p.monthlyRentEstimate * 12 / p.priceUsd * 100 : void 0;
var money = (value) => new Intl.NumberFormat("en-US", {
	style: "currency",
	currency: "USD",
	maximumFractionDigits: 0
}).format(value);
function MapPage() {
	const { id, market } = Route.useSearch();
	const activeMarket = market ?? "japan";
	const isUs = activeMarket === "us";
	const base = LISTINGS[activeMarket];
	const [mlsListings, setMlsListings] = (0, import_react.useState)([]);
	const [mlsState, setMlsState] = (0, import_react.useState)("idle");
	const [mlsError, setMlsError] = (0, import_react.useState)("");
	const [query, setQuery] = (0, import_react.useState)("");
	const [minPrice, setMinPrice] = (0, import_react.useState)("");
	const [maxPrice, setMaxPrice] = (0, import_react.useState)("");
	const [propertyType, setPropertyType] = (0, import_react.useState)("all");
	const [minBeds, setMinBeds] = (0, import_react.useState)("");
	const [minBaths, setMinBaths] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)("all");
	const [minYield, setMinYield] = (0, import_react.useState)("");
	const [metric, setMetric] = (0, import_react.useState)("price");
	const [sidebarOpen, setSidebarOpen] = (0, import_react.useState)(true);
	const [selectedId, setSelectedId] = (0, import_react.useState)(id);
	const [map, setMap] = (0, import_react.useState)(null);
	const comparison = usePropertyComparison();
	const combinedBase = (0, import_react.useMemo)(() => {
		if (!isUs) return base;
		const seen = new Set(base.map((p) => p.sourcePropertyId || p.id));
		return [...base, ...mlsListings.filter((p) => !seen.has(p.sourcePropertyId || p.id))];
	}, [
		base,
		isUs,
		mlsListings
	]);
	const types = (0, import_react.useMemo)(() => [...new Set(combinedBase.map((p) => p.propertyType).filter((x) => Boolean(x)))].sort(), [combinedBase]);
	const categories = (0, import_react.useMemo)(() => [...new Set(combinedBase.map((p) => p.dealCategory || p.tags[0]).filter((x) => Boolean(x)))].sort(), [combinedBase]);
	const filtered = (0, import_react.useMemo)(() => combinedBase.filter((p) => {
		const price = p.priceUsd > 0 ? p.priceUsd : void 0;
		const yieldValue = grossYield(p);
		if (query.trim() && !text(p).includes(query.trim().toLowerCase())) return false;
		if (minPrice && (price === void 0 || price < Number(minPrice))) return false;
		if (maxPrice && (price === void 0 || price > Number(maxPrice))) return false;
		if (propertyType !== "all" && p.propertyType !== propertyType) return false;
		if (minBeds && (p.bedrooms == null || p.bedrooms < Number(minBeds))) return false;
		if (minBaths && (p.bathrooms == null || p.bathrooms < Number(minBaths))) return false;
		if (category !== "all" && (p.dealCategory || p.tags[0]) !== category) return false;
		if (minYield && (yieldValue == null || yieldValue < Number(minYield))) return false;
		return true;
	}), [
		combinedBase,
		query,
		minPrice,
		maxPrice,
		propertyType,
		minBeds,
		minBaths,
		category,
		minYield
	]);
	const visibleListings = (0, import_react.useMemo)(() => isUs ? filtered.slice(0, 20) : filtered, [filtered, isUs]);
	const hasMoreUsListings = isUs && filtered.length > visibleListings.length;
	const mappable = (0, import_react.useMemo)(() => visibleListings.filter((p) => explicitCoordinates(p)), [visibleListings]);
	const clear = () => {
		setQuery("");
		setMinPrice("");
		setMaxPrice("");
		setPropertyType("all");
		setMinBeds("");
		setMinBaths("");
		setCategory("all");
		setMinYield("");
	};
	const recenter = () => {
		if (!map) return;
		const points = mappable.map((p) => explicitCoordinates(p)).filter((p) => Boolean(p));
		if (points.length) map.fitBounds(points.map((p) => [p.latitude, p.longitude]), {
			padding: [40, 40],
			maxZoom: 11
		});
	};
	const focusSelected = () => {
		if (!map || !selectedId) return;
		const selected = mappable.find((p) => p.id === selectedId);
		const coords = selected ? explicitCoordinates(selected) : void 0;
		if (coords) map.flyTo([coords.latitude, coords.longitude], 14, { duration: .6 });
	};
	const selectProperty = (property) => setSelectedId(property.id);
	const loadMls = async () => {
		if (mlsState === "loading" || mlsState === "loaded") return;
		setMlsState("loading");
		setMlsError("");
		try {
			const response = await fetch("/api/properties?pageNum=1&resultsPerPage=48");
			const body = obj(await response.json());
			if (!response.ok) throw new Error(str(obj(body["error"])["message"]) || "MLS listings could not be loaded.");
			setMlsListings((Array.isArray(body["listings"]) ? body["listings"] : []).map((item) => normalizeMls(obj(item))).filter((p) => Boolean(p)));
			setMlsState("loaded");
		} catch (error) {
			setMlsState("error");
			setMlsError(error instanceof Error ? error.message : "MLS listings could not be loaded.");
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageShell, {
		title: isUs ? "US property investment map" : "Japan property map",
		description: isUs ? "Explore locally available US property opportunities on a searchable, filterable map." : "Explore Japanese property listings on the map.",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-5 flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
					className: "flex gap-2",
					"aria-label": "Choose listing country",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/map",
						search: { market: "japan" },
						className: `rounded-full border px-4 py-2 text-sm ${!isUs ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground"}`,
						children: "Japan"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/map",
						search: { market: "us" },
						className: `rounded-full border px-4 py-2 text-sm ${isUs ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground"}`,
						children: "United States"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 text-sm text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-4 w-4 text-primary" }), isUs && hasMoreUsListings ? `Showing ${visibleListings.length} of ${filtered.length} matches · ${mappable.length} mapped` : `${filtered.length} matches · ${mappable.length} mapped`]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mb-4 rounded-2xl border border-border bg-card p-3 shadow-sm",
				"aria-label": "Property filters",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-2 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "relative sm:col-span-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "sr-only",
									children: "Search address, city or ZIP"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-3 h-4 w-4 text-muted-foreground" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "h-10 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm",
									value: query,
									onChange: (e) => setQuery(e.target.value),
									placeholder: "Address, city or ZIP"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							"aria-label": "Minimum price",
							className: "h-10 rounded-lg border border-border bg-background px-3 text-sm",
							type: "number",
							min: "0",
							value: minPrice,
							onChange: (e) => setMinPrice(e.target.value),
							placeholder: "Min price"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							"aria-label": "Maximum price",
							className: "h-10 rounded-lg border border-border bg-background px-3 text-sm",
							type: "number",
							min: "0",
							value: maxPrice,
							onChange: (e) => setMaxPrice(e.target.value),
							placeholder: "Max price"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							"aria-label": "Property type",
							className: "h-10 rounded-lg border border-border bg-background px-3 text-sm",
							value: propertyType,
							onChange: (e) => setPropertyType(e.target.value),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "all",
								children: "All property types"
							}), types.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: t }, t))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							"aria-label": "Listing category",
							className: "h-10 rounded-lg border border-border bg-background px-3 text-sm",
							value: category,
							onChange: (e) => setCategory(e.target.value),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "all",
								children: "All categories"
							}), categories.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: t }, t))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							"aria-label": "Minimum bedrooms",
							className: "h-10 rounded-lg border border-border bg-background px-3 text-sm",
							type: "number",
							min: "0",
							value: minBeds,
							onChange: (e) => setMinBeds(e.target.value),
							placeholder: "Min beds"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							"aria-label": "Minimum bathrooms",
							className: "h-10 rounded-lg border border-border bg-background px-3 text-sm",
							type: "number",
							min: "0",
							value: minBaths,
							onChange: (e) => setMinBaths(e.target.value),
							placeholder: "Min baths"
						}),
						isUs && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							"aria-label": "Minimum gross rental yield",
							className: "h-10 rounded-lg border border-border bg-background px-3 text-sm",
							type: "number",
							min: "0",
							step: "0.1",
							value: minYield,
							onChange: (e) => setMinYield(e.target.value),
							placeholder: "Min yield %"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, { className: "h-4 w-4 text-primary" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground",
								children: "Marker metric"
							}),
							[
								"price",
								"rent",
								"yield"
							].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								disabled: item !== "price" && !isUs,
								onClick: () => setMetric(item),
								className: `rounded-md px-2.5 py-1.5 capitalize ${metric === item ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`,
								children: item === "rent" ? "Est. rent" : item === "yield" ? "Gross yield" : "Price"
							}, item))
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: clear,
						className: "inline-flex min-h-9 items-center gap-1 rounded-lg px-3 text-sm text-muted-foreground hover:bg-muted hover:text-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" }), "Clear filters"]
					})]
				})]
			}),
			isUs && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3",
				"aria-label": "MLS listings",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-semibold",
						children: "Repliers MLS listings"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Loads up to 48 current listings through the existing server API. Local foreclosure listings remain available independently."
					}),
					mlsError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "mt-1 text-xs text-destructive",
						children: mlsError
					}),
					mlsState === "loaded" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-xs text-muted-foreground",
						children: [mlsListings.length, " MLS listings loaded; only listings with valid coordinates are mapped."]
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => void loadMls(),
					disabled: mlsState === "loading" || mlsState === "loaded",
					className: "min-h-10 rounded-lg border border-border bg-background px-4 text-sm font-semibold hover:border-primary/50 disabled:opacity-60",
					children: mlsState === "loading" ? "Loading MLS…" : mlsState === "loaded" ? "MLS loaded" : mlsState === "error" ? "Retry MLS" : "Load MLS listings"
				})]
			}),
			hasMoreUsListings && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SubscribeForMore, { className: "mb-4" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `grid gap-4 ${sidebarOpen ? "lg:grid-cols-[minmax(280px,350px)_minmax(0,1fr)]" : "grid-cols-1"}`,
				children: [sidebarOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "max-h-[min(75vh,820px)] overflow-y-auto rounded-2xl border border-border bg-card p-3",
					"aria-label": "Property listings",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-3 flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "font-semibold",
								children: [
									"Listings",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-sm font-normal text-muted-foreground",
										children: [
											"(",
											visibleListings.length,
											hasMoreUsListings ? ` of ${filtered.length}` : "",
											")"
										]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "lg:hidden",
								onClick: () => setSidebarOpen(false),
								"aria-label": "Hide listings",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
							})]
						}),
						!visibleListings.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-dashed border-border p-6 text-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium",
								children: "No properties match these filters."
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "mt-2 text-sm text-primary",
								onClick: clear,
								children: "Clear filters"
							})]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "space-y-3",
							children: visibleListings.map((p) => {
								const coords = explicitCoordinates(p);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
									onClick: () => coords && selectProperty(p),
									onKeyDown: (event) => {
										if (coords && (event.key === "Enter" || event.key === " ")) {
											event.preventDefault();
											selectProperty(p);
										}
									},
									role: coords ? "button" : void 0,
									tabIndex: coords ? 0 : void 0,
									"aria-pressed": coords ? selectedId === p.id : void 0,
									className: `rounded-xl border p-3 transition ${selectedId === p.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"} ${coords ? "cursor-pointer" : ""}`,
									children: [
										p.images[0] && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: p.images[0],
											alt: p.address || p.title,
											loading: "lazy",
											className: "mb-3 h-36 w-full rounded-lg object-cover"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-start justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "line-clamp-2 text-sm font-semibold",
												children: p.address || p.title
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-1 text-xs text-muted-foreground",
												children: [
													p.city || p.location,
													p.state || p.prefecture,
													p.zipCode
												].filter(Boolean).join(", ")
											})] }), p.priceUsd > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DiscountedPrice, {
												price: p.priceUsd,
												format: money,
												className: "shrink-0 flex-col items-end gap-0",
												originalClassName: "text-[10px] text-muted-foreground",
												discountedClassName: "text-sm font-bold text-primary"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "shrink-0 text-sm font-bold text-primary",
												children: "Price n/a"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground",
											children: [
												p.bedrooms != null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BedDouble, { className: "h-3.5 w-3.5" }),
														p.bedrooms,
														" bd"
													]
												}),
												p.bathrooms != null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bath, { className: "h-3.5 w-3.5" }),
														p.bathrooms,
														" ba"
													]
												}),
												p.floorArea != null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, { className: "h-3.5 w-3.5" }),
														p.floorArea.toLocaleString(),
														" sqft"
													]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-2 text-xs text-muted-foreground",
											children: [
												p.dealCategory || p.propertyType || p.tags[0] || "Property",
												p.status ? ` · ${p.status}` : "",
												grossYield(p) != null ? ` · Est. gross yield ${grossYield(p).toFixed(1)}%` : ""
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-3 flex items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
												to: p.sourceDetails?.["sourceProvider"] === "Repliers" ? "/properties/$id" : "/property/$id",
												params: { id: p.sourceDetails?.["repliersId"] ?? p.id },
												onClick: (e) => e.stopPropagation(),
												className: "text-sm font-semibold text-primary hover:underline",
												children: "View property"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												onClick: (e) => e.stopPropagation(),
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompareToggle, { property: fromProperty(p) })
											})]
										}),
										!coords && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-2 text-xs text-amber-700 dark:text-amber-300",
											children: "Map location unavailable"
										})
									]
								}) }, p.sourcePropertyId || p.id);
							})
						}),
						!isUs && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 border-t border-border pt-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground",
								children: "Browse regions"
							}), regions.filter((r) => r.count > 0).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/region/$slug",
								params: { slug: r.slug },
								className: "flex justify-between py-1.5 text-sm hover:text-primary",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: r.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: r.count.toLocaleString() })]
							}, r.slug))]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "relative min-w-0",
					"aria-label": "Map and map controls",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "absolute left-3 top-3 z-[500] flex flex-wrap gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setSidebarOpen(!sidebarOpen),
									className: "rounded-lg border border-border bg-card/95 px-3 py-2 text-sm font-medium shadow",
									children: sidebarOpen ? "Hide listings" : "Show listings"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: recenter,
									className: "inline-flex items-center gap-1 rounded-lg border border-border bg-card/95 px-3 py-2 text-sm shadow",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocateFixed, { className: "h-4 w-4" }), "Recenter"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: focusSelected,
									disabled: !selectedId,
									className: "rounded-lg border border-border bg-card/95 px-3 py-2 text-sm shadow disabled:opacity-50",
									children: "Selected"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex overflow-hidden rounded-lg border border-border bg-card/95 shadow",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => map?.zoomIn(),
										"aria-label": "Zoom in",
										className: "grid h-10 w-10 place-items-center hover:bg-muted",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => map?.zoomOut(),
										"aria-label": "Zoom out",
										className: "grid h-10 w-10 place-items-center border-l border-border hover:bg-muted",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "h-4 w-4" })
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PropertyMap, {
							properties: mappable,
							focusId: selectedId,
							market: activeMarket,
							metric,
							onSelect: setSelectedId,
							onCompare: (p) => comparison.toggle(fromProperty(p)),
							onMapReady: setMap
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pointer-events-none absolute bottom-4 left-3 z-[500] rounded-lg border border-border bg-card/95 px-3 py-2 text-xs shadow",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mb-1 font-semibold",
									children: "Map legend"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "mr-1 inline-block h-2.5 w-2.5 rounded-full bg-blue-500" }), "Property listing"] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "mr-1 inline-block h-2.5 w-2.5 rounded-full bg-amber-500" }), "Foreclosure opportunity"] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-muted-foreground",
									children: "Cluster numbers group nearby listings"
								})
							]
						}),
						!mappable.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "absolute inset-x-5 bottom-20 z-[500] rounded-xl border border-amber-300 bg-card/95 p-3 text-sm shadow",
							children: "No filtered listings have reliable coordinates yet. Listings remain available in the sidebar until precise coordinates are supplied."
						})
					]
				})]
			})
		]
	});
}
//#endregion
export { MapPage as component };
