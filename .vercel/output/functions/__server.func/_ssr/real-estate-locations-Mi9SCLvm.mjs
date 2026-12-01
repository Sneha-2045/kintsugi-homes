import { c as stateNames } from "./us-states-BxZD4mdC.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/real-estate-locations-Mi9SCLvm.js
var locationSlug = (value) => value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
function stateSlug(code) {
	return locationSlug(stateNames[code.toUpperCase()] ?? code);
}
function groupRentalLocations(listings) {
	const locations = /* @__PURE__ */ new Map();
	for (const listing of listings) {
		const city = listing.city.trim().replace(/\s+/g, " ");
		const state = listing.state.trim().toUpperCase();
		if (!city || !/^[A-Z]{2}$/.test(state)) continue;
		const citySlug = locationSlug(city);
		if (!citySlug) continue;
		const key = `${state}/${citySlug}`;
		const existing = locations.get(key);
		if (existing) existing.count += 1;
		else locations.set(key, {
			city,
			state,
			stateSlug: stateSlug(state),
			citySlug,
			count: 1
		});
	}
	return [...locations.values()].sort((a, b) => a.state.localeCompare(b.state) || a.city.localeCompare(b.city));
}
//#endregion
export { locationSlug as n, stateSlug as r, groupRentalLocations as t };
