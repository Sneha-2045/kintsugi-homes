//#region node_modules/.nitro/vite/services/ssr/assets/saved-properties-D7eluOWA.js
function propertyAddress(listing) {
	return listing.formattedAddress || [
		listing.addressLine1,
		listing.addressLine2,
		listing.city,
		listing.state,
		listing.zipCode
	].filter((part) => typeof part === "string" && part.trim().length > 0).join(", ");
}
function rentCastDetailHref(listing) {
	const sourceValue = listing.url ?? listing["listingUrl"] ?? listing["sourceUrl"];
	const sourceUrl = typeof sourceValue === "string" ? sourceValue : "";
	const safeSourceUrl = (() => {
		try {
			const url = new URL(sourceUrl);
			return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : "";
		} catch {
			return "";
		}
	})();
	const query = new URLSearchParams({
		address: propertyAddress(listing),
		listingType: listing.listingType,
		...listing.propertyType ? { propertyType: listing.propertyType } : {},
		...listing.bedrooms != null ? { bedrooms: String(listing.bedrooms) } : {},
		...listing.bathrooms != null ? { bathrooms: String(listing.bathrooms) } : {},
		...listing.squareFootage != null ? { squareFootage: String(listing.squareFootage) } : {},
		...safeSourceUrl ? { sourceUrl: safeSourceUrl } : {}
	});
	return `/property-intelligence/${encodeURIComponent(listing.id)}?${query.toString()}`;
}
function toRentCastComparison(listing) {
	const validUrl = (value) => {
		if (typeof value !== "string") return void 0;
		try {
			const url = new URL(value);
			return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : void 0;
		} catch {
			return;
		}
	};
	const image = listingImage(listing);
	return {
		key: `rentcast:${listing.listingType}:${listing.id}`,
		source: "rentcast",
		sourceLabel: "RentCast",
		name: propertyAddress(listing) || "Property address unavailable",
		address: listing.addressLine1 ?? listing.formattedAddress,
		city: listing.city,
		state: listing.state,
		zipCode: listing.zipCode,
		image,
		price: typeof listing.price === "number" && Number.isFinite(listing.price) ? listing.price : void 0,
		priceBasis: "rentcast-listing",
		currency: "USD",
		bedrooms: listing.bedrooms,
		bathrooms: listing.bathrooms,
		areaSqFt: listing.squareFootage,
		lotAreaSqFt: listing.lotSize,
		propertyType: listing.propertyType,
		status: listing.status,
		sourceUrl: validUrl(listing.url ?? listing["listingUrl"] ?? listing["sourceUrl"]),
		detailHref: rentCastDetailHref(listing)
	};
}
function listingImage(listing) {
	const images = listing["images"] ?? listing["photos"];
	const firstImage = Array.isArray(images) ? images[0] : void 0;
	const firstCandidate = typeof firstImage === "string" ? firstImage : firstImage && typeof firstImage === "object" ? firstImage["url"] ?? firstImage["src"] : void 0;
	const candidate = listing["image"] ?? listing["imageUrl"] ?? listing["photoUrl"] ?? firstCandidate;
	if (typeof candidate !== "string") return void 0;
	try {
		const url = new URL(candidate);
		return url.protocol === "https:" ? url.toString() : void 0;
	} catch {
		return;
	}
}
var STORAGE_KEY = "rylest-saved-properties-v1";
function loadSavedProperties() {
	try {
		const value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
		if (!Array.isArray(value)) return [];
		return value.filter((item) => Boolean(item && typeof item === "object" && typeof item.id === "string" && (item.listingType === "sale" || item.listingType === "rental") && typeof item.address === "string" && typeof item.detailHref === "string" && item.detailHref.startsWith("/property-intelligence/")));
	} catch {
		return [];
	}
}
function toSavedProperty(listing) {
	const sourceUrl = typeof listing.url === "string" && /^https?:\/\//i.test(listing.url) ? listing.url : void 0;
	return {
		id: listing.id,
		listingType: listing.listingType,
		address: listing.formattedAddress || listing.addressLine1 || "Property address unavailable",
		...listing.city ? { city: listing.city } : {},
		...listing.state ? { state: listing.state } : {},
		...listing.zipCode ? { zipCode: listing.zipCode } : {},
		...listing.propertyType ? { propertyType: listing.propertyType } : {},
		...listing.status ? { status: listing.status } : {},
		...typeof listing.price === "number" ? { price: listing.price } : {},
		...typeof listing.bedrooms === "number" ? { bedrooms: listing.bedrooms } : {},
		...typeof listing.bathrooms === "number" ? { bathrooms: listing.bathrooms } : {},
		...typeof listing.squareFootage === "number" ? { squareFootage: listing.squareFootage } : {},
		...listing.listedDate ? { listedDate: listing.listedDate } : {},
		detailHref: rentCastDetailHref(listing),
		...sourceUrl ? { sourceUrl } : {}
	};
}
function toggleSavedProperty(listing) {
	const key = `${listing.listingType}:${listing.id}`;
	const current = loadSavedProperties();
	const exists = current.some((item) => `${item.listingType}:${item.id}` === key);
	const updated = exists ? current.filter((item) => `${item.listingType}:${item.id}` !== key) : [toSavedProperty(listing), ...current].slice(0, 100);
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
		window.dispatchEvent(new Event("rylest-saved-properties-change"));
	} catch {
		throw new Error("Browser storage is unavailable. Try enabling storage to save properties.");
	}
	return {
		saved: !exists,
		properties: updated
	};
}
function removeSavedProperty(id, listingType) {
	const updated = loadSavedProperties().filter((item) => item.id !== id || item.listingType !== listingType);
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
		window.dispatchEvent(new Event("rylest-saved-properties-change"));
	} catch {}
	return updated;
}
//#endregion
export { toRentCastComparison as a, rentCastDetailHref as i, propertyAddress as n, toggleSavedProperty as o, removeSavedProperty as r, loadSavedProperties as t };
