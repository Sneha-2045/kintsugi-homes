import { o as __toESM } from "../_runtime.mjs";
import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { b as Link, p as useRouterState } from "../_libs/@tanstack/react-router+[...].mjs";
import { Bt as ArrowLeftRight, bt as Check, n as X } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/PropertyComparison-DpgT1atF.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function sanitizeComparisonProperties(value) {
	if (!Array.isArray(value)) return [];
	const hasControlCharacter = (value) => {
		return /[\u0000-\u001f]/.test(value);
	};
	const stringValue = (item, key) => typeof item[key] === "string" && item[key].length < 2e3 && !hasControlCharacter(item[key]) ? item[key] : void 0;
	return value.flatMap((entry) => {
		if (!entry || typeof entry !== "object") return [];
		const item = entry;
		const key = stringValue(item, "key");
		const name = stringValue(item, "name");
		const detailHref = stringValue(item, "detailHref");
		const source = item["source"];
		const currency = item["currency"];
		const priceBasis = item["priceBasis"];
		const price = item["price"];
		if (!key || key.length >= 250 || !name || !detailHref || !detailHref.startsWith("/property/") && !detailHref.startsWith("/properties/") && !detailHref.startsWith("/property-intelligence/") || ![
			"us",
			"japan",
			"mls",
			"rentcast"
		].includes(String(source)) || ![
			"mls-asking",
			"auction-listed",
			"tranchi-reported",
			"source-reported",
			"japan-listed",
			"rentcast-listing"
		].includes(String(priceBasis)) || currency !== "USD" && currency !== "JPY" || price != null && (typeof price !== "number" || !Number.isFinite(price))) return [];
		const numberValue = (field) => typeof item[field] === "number" && Number.isFinite(item[field]) ? item[field] : void 0;
		const image = stringValue(item, "image");
		const safeImage = image && !/^[a-z][a-z0-9+.-]*:/i.test(image) ? image.startsWith("//") ? void 0 : image : safeHttpUrl(image);
		return [{
			key,
			source,
			sourceLabel: stringValue(item, "sourceLabel") ?? "Property listing",
			name,
			address: stringValue(item, "address"),
			city: stringValue(item, "city"),
			state: stringValue(item, "state"),
			zipCode: stringValue(item, "zipCode"),
			image: safeImage,
			price: typeof price === "number" ? price : void 0,
			currency,
			priceBasis,
			marketValue: numberValue("marketValue"),
			appraisedValue: numberValue("appraisedValue"),
			bedrooms: numberValue("bedrooms"),
			bathrooms: numberValue("bathrooms"),
			areaSqFt: numberValue("areaSqFt"),
			lotAreaSqFt: numberValue("lotAreaSqFt"),
			propertyType: stringValue(item, "propertyType"),
			category: stringValue(item, "category"),
			status: stringValue(item, "status"),
			auctionDate: stringValue(item, "auctionDate"),
			sourceUrl: safeHttpUrl(item["sourceUrl"]),
			lastCheckedAt: stringValue(item, "lastCheckedAt"),
			monthlyRent: numberValue("monthlyRent"),
			reportedMonthlyCashFlow: numberValue("reportedMonthlyCashFlow"),
			detailHref
		}];
	}).slice(0, 4);
}
function toggleComparisonSelection(current, property) {
	if (current.some((item) => item.key === property.key)) return current.filter((item) => item.key !== property.key);
	return current.length >= 4 ? current : [...current, property];
}
function removeComparisonSelection(current, key) {
	return current.filter((item) => item.key !== key);
}
var DEFAULT_ASSUMPTIONS = {
	monthlyRent: "",
	downPaymentPercent: "",
	annualInterestRate: "",
	loanTermYears: "",
	annualPropertyTax: "",
	annualInsurance: "",
	monthlyMaintenance: "",
	vacancyPercent: "",
	monthlyHoa: "",
	renovationBudget: ""
};
var finitePositive = (value) => {
	const number = Number(value);
	return Number.isFinite(number) && number > 0 ? number : void 0;
};
var finiteNumber = (value) => {
	if (value == null || value === "") return void 0;
	const number = Number(value);
	return Number.isFinite(number) ? number : void 0;
};
var optionalNonNegative = (value) => {
	if (value.trim() === "") return void 0;
	const number = Number(value);
	return Number.isFinite(number) && number >= 0 ? number : void 0;
};
var safeHttpUrl = (value) => {
	if (typeof value !== "string") return void 0;
	try {
		const url = new URL(value);
		return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : void 0;
	} catch {
		return;
	}
};
function fromProperty(property) {
	const isMls = property.sourceDetails?.["sourceProvider"] === "Repliers";
	const isUs = [
		"texas",
		"georgia",
		"us"
	].includes(property.regionSlug) || property.isTranchi === true || isMls;
	const address = property.address ?? property.title;
	const sourceUrl = safeHttpUrl(property.sourceUrl);
	const provider = sourceUrl ? new URL(sourceUrl).hostname.replace(/^www\./i, "") : void 0;
	return {
		key: `${isMls ? "mls" : property.isTranchi ? "tranchi" : isUs ? "us" : "japan"}:${property.sourcePropertyId ?? property.id}`,
		source: isMls ? "mls" : isUs ? "us" : "japan",
		sourceLabel: isMls ? "Repliers MLS" : property.isTranchi ? "Tranchi AI" : provider ?? (isUs ? "US listing" : "Japan listing"),
		name: property.title,
		address,
		city: property.city,
		state: property.state ?? property.prefecture,
		zipCode: property.zipCode,
		image: property.images?.[0],
		price: finitePositive(property.priceJpy ?? property.priceUsd),
		priceBasis: isMls ? "mls-asking" : property.isTranchi ? "tranchi-reported" : isUs ? property.auctionDate || property.sourceUrl?.includes("auction.com") ? "auction-listed" : "source-reported" : "japan-listed",
		currency: property.priceJpy != null ? "JPY" : "USD",
		marketValue: finitePositive(property.estimatedMarketValue),
		appraisedValue: finitePositive(property.estimatedAppraisedValue),
		bedrooms: finitePositive(property.bedrooms),
		bathrooms: finitePositive(property.bathrooms),
		areaSqFt: finitePositive(property.floorArea) == null ? void 0 : property.priceJpy != null ? property.floorArea * 10.7639 : property.floorArea,
		lotAreaSqFt: finitePositive(property.landArea) == null ? void 0 : property.priceJpy != null ? property.landArea * 10.7639 : property.landArea,
		propertyType: property.propertyType,
		category: property.dealCategory ?? property.tags[0],
		status: property.status,
		auctionDate: property.auctionDate,
		sourceUrl,
		lastCheckedAt: property.lastCheckedAt ?? property.sourceDetails?.["lastFreshnessCheck"],
		monthlyRent: finitePositive(property.monthlyRentEstimate),
		reportedMonthlyCashFlow: finiteNumber(property.monthlyCashFlowEstimate),
		detailHref: isMls ? `/properties/${encodeURIComponent(property.sourceDetails?.["repliersId"] ?? property.id)}` : `/property/${encodeURIComponent(property.id)}`
	};
}
function fromMlsListing(listing) {
	const address = listing.address && typeof listing.address === "object" ? listing.address : {};
	const details = listing.details && typeof listing.details === "object" ? listing.details : {};
	const first = (Array.isArray(listing.images) ? listing.images : [])[0];
	const rawImage = typeof first === "string" ? first : first && typeof first === "object" ? first["url"] ?? first["path"] : void 0;
	const mls = String(listing.mlsNumber ?? listing.id ?? "");
	const boardId = listing.boardId;
	const image = typeof rawImage === "string" ? /^https?:\/\//i.test(rawImage) ? rawImage : `https://cdn.repliers.io/${rawImage.replace(/^\/+/, "")}?class=medium` : void 0;
	const value = (key) => typeof address[key] === "string" ? address[key] : void 0;
	const addr = [
		value("streetNumber"),
		value("streetName"),
		value("streetSuffix")
	].filter(Boolean).join(" ");
	return {
		key: `mls:${String(boardId ?? "")}:${mls}`,
		source: "mls",
		sourceLabel: "Repliers MLS",
		name: addr || "MLS listing",
		address: addr || void 0,
		city: value("city") ?? (typeof listing.city === "string" ? listing.city : void 0),
		state: value("state"),
		zipCode: value("zip"),
		image,
		price: finitePositive(listing.listPrice ?? listing.price),
		priceBasis: "mls-asking",
		currency: "USD",
		bedrooms: finitePositive(details["numBedrooms"]),
		bathrooms: finitePositive(details["numBathrooms"]),
		areaSqFt: finitePositive(details["sqft"]),
		propertyType: typeof details["propertyType"] === "string" ? details["propertyType"] : void 0,
		status: typeof listing.status === "string" ? listing.status : void 0,
		sourceUrl: safeHttpUrl(listing.sourceUrl),
		detailHref: `/properties/${encodeURIComponent(boardId ? `${boardId}~${mls}` : mls)}`
	};
}
function parseAssumptions(value) {
	if (!value || typeof value !== "object") return DEFAULT_ASSUMPTIONS;
	const record = value;
	return Object.fromEntries(Object.keys(DEFAULT_ASSUMPTIONS).map((key) => [key, typeof record[key] === "string" && record[key].length < 30 ? record[key] : DEFAULT_ASSUMPTIONS[key]]));
}
function calculateComparison(property, assumptions) {
	const area = property.areaSqFt;
	const price = property.price;
	const monthlyRent = property.currency === "USD" ? finitePositive(assumptions.monthlyRent) ?? property.monthlyRent : void 0;
	const downPercent = optionalNonNegative(assumptions.downPaymentPercent);
	const annualRate = optionalNonNegative(assumptions.annualInterestRate);
	const years = optionalNonNegative(assumptions.loanTermYears);
	const renovationBudget = optionalNonNegative(assumptions.renovationBudget);
	const vacancy = optionalNonNegative(assumptions.vacancyPercent);
	const downValid = downPercent != null && downPercent < 100;
	const loanInputsValid = annualRate != null && annualRate <= 100 && years != null && Number.isInteger(years) && years > 0 && years <= 50;
	const taxes = optionalNonNegative(assumptions.annualPropertyTax);
	const insurance = optionalNonNegative(assumptions.annualInsurance);
	const maintenance = optionalNonNegative(assumptions.monthlyMaintenance);
	const hoa = optionalNonNegative(assumptions.monthlyHoa);
	const vacancyValid = vacancy != null && vacancy < 100;
	const operatingInputsValid = taxes != null && insurance != null && maintenance != null && hoa != null;
	const monthlyPitiExpenses = taxes != null && insurance != null && maintenance != null && hoa != null ? (taxes + insurance) / 12 + maintenance + hoa : void 0;
	const pricePerSqFt = price != null && area != null && area > 0 ? price / area : void 0;
	const discountPercent = property.source === "us" && property.category?.toLowerCase().includes("foreclosure") === true && property.marketValue != null && price != null && property.currency === "USD" && property.marketValue > 0 ? (property.marketValue - price) / property.marketValue * 100 : void 0;
	const annualRent = monthlyRent != null ? monthlyRent * 12 : void 0;
	const grossYield = annualRent != null && price != null && price > 0 && property.currency === "USD" ? annualRent / price * 100 : void 0;
	let annualDebt = 0;
	if (price != null && property.currency === "USD" && downValid && loanInputsValid) {
		const principal = price * (1 - downPercent / 100);
		const periods = years * 12;
		const rate = annualRate / 1200;
		annualDebt = (rate === 0 ? principal / periods : principal * rate / (1 - Math.pow(1 + rate, -periods))) * 12;
	}
	const estimatedInitialCash = price != null && property.currency === "USD" && downValid ? price * (downPercent / 100) + (renovationBudget ?? 0) : void 0;
	const monthlyCashFlow = annualRent != null && vacancyValid && operatingInputsValid && price != null && downValid && loanInputsValid ? (annualRent * (1 - vacancy / 100) - monthlyPitiExpenses * 12 - annualDebt) / 12 : void 0;
	return {
		pricePerSqFt,
		discountPercent,
		annualRent,
		grossYield,
		annualOperatingExpenses: annualRent != null && vacancyValid && operatingInputsValid ? annualRent * vacancy / 100 + monthlyPitiExpenses * 12 : void 0,
		monthlyCashFlow,
		monthlyRent,
		annualDebt,
		estimatedInitialCash,
		operatingInputsValid
	};
}
var STORAGE_KEY = "rylest-property-comparison-v1";
var ComparisonContext = (0, import_react.createContext)(null);
function PropertyComparisonProvider({ children }) {
	const [properties, setProperties] = (0, import_react.useState)([]);
	const [hydrated, setHydrated] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		try {
			const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
			setProperties(sanitizeComparisonProperties(stored));
		} catch {
			try {
				localStorage.removeItem(STORAGE_KEY);
			} catch {}
		}
		setHydrated(true);
	}, []);
	(0, import_react.useEffect)(() => {
		if (!hydrated) return;
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(properties));
		} catch {}
	}, [properties, hydrated]);
	const value = (0, import_react.useMemo)(() => ({
		properties,
		toggle: (property) => setProperties((current) => {
			return toggleComparisonSelection(current, property);
		}),
		remove: (key) => setProperties((current) => removeComparisonSelection(current, key)),
		clear: () => setProperties([]),
		selected: (key) => properties.some((item) => item.key === key),
		limitReached: properties.length >= 4
	}), [properties]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ComparisonContext.Provider, {
		value,
		children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ComparisonToolbar, {})]
	});
}
function usePropertyComparison() {
	const value = (0, import_react.useContext)(ComparisonContext);
	if (!value) throw new Error("PropertyComparisonProvider is missing.");
	return value;
}
function CompareToggle({ property }) {
	const comparison = usePropertyComparison();
	const checked = comparison.selected(property.key);
	const blocked = comparison.limitReached && !checked;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		"aria-pressed": checked,
		disabled: blocked,
		onClick: () => comparison.toggle(property),
		title: blocked ? "Remove a property before adding another" : void 0,
		className: `inline-flex min-h-10 items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold transition ${checked ? "border-primary bg-primary/15 text-primary-light" : "border-border bg-background/90 text-foreground hover:border-primary/50"} disabled:cursor-not-allowed disabled:opacity-50`,
		children: [checked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
			className: "h-4 w-4",
			"aria-hidden": "true"
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeftRight, {
			className: "h-4 w-4",
			"aria-hidden": "true"
		}), checked ? "Compared" : "Compare"]
	});
}
function ComparisonToolbar() {
	const comparison = usePropertyComparison();
	const pathname = useRouterState({ select: (state) => state.location.pathname });
	if (!comparison.properties.length || pathname === "/compare") return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
		"aria-label": "Property comparison",
		className: "fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-4xl rounded-2xl border border-border bg-card/95 p-3 shadow-2xl backdrop-blur-xl sm:inset-x-6 sm:bottom-5 sm:flex sm:items-center sm:justify-between sm:gap-4 sm:px-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-w-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "font-semibold text-foreground",
				children: [comparison.properties.length, " of 4 properties selected"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: comparison.properties.length < 2 ? "Select 2–4 properties to compare." : "Ready for a side-by-side comparison."
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-2 flex items-center gap-2 sm:mt-0",
			children: [comparison.properties.length < 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				disabled: true,
				className: "inline-flex min-h-10 flex-1 items-center justify-center rounded-lg bg-elevated px-4 text-sm font-semibold text-muted-foreground sm:flex-none",
				children: "Compare Properties"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/compare",
				className: "inline-flex min-h-10 flex-1 items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover sm:flex-none",
				children: "Compare Properties"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: comparison.clear,
				className: "min-h-10 rounded-lg border border-border px-3 text-sm text-foreground hover:bg-elevated",
				children: "Clear all"
			})]
		})]
	});
}
function ComparisonRemoveButton({ propertyKey }) {
	const { remove } = usePropertyComparison();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		"aria-label": "Remove property from comparison",
		onClick: () => remove(propertyKey),
		className: "grid h-9 w-9 place-items-center rounded-full border border-border bg-background text-muted-foreground hover:text-foreground",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
	});
}
//#endregion
export { calculateComparison as a, parseAssumptions as c, PropertyComparisonProvider as i, usePropertyComparison as l, ComparisonRemoveButton as n, fromMlsListing as o, DEFAULT_ASSUMPTIONS as r, fromProperty as s, CompareToggle as t };
