import { r as getApifyRentalInventory } from "./us-states-BxZD4mdC.mjs";
import { l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { t as createServerRpc } from "./createServerRpc-CxD4EZ5P.mjs";
import { t as groupRentalLocations } from "./real-estate-locations-Mi9SCLvm.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/rental-report.functions-HtQKpPL6.js
function median(values) {
	const sorted = [...values].sort((a, b) => a - b);
	if (!sorted.length) return null;
	const mid = Math.floor(sorted.length / 2);
	return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}
var getRentalMarketReport_createServerFn_handler = createServerRpc({
	id: "d123c86794b21c3dfc0d21b7cd6c6b484a05b03dd15e8d892fbebe3bfa92daec",
	name: "getRentalMarketReport",
	filename: "src/lib/rental-report.functions.ts"
}, (opts) => getRentalMarketReport.__executeServer(opts));
var getRentalMarketReport = createServerFn({ method: "GET" }).handler(getRentalMarketReport_createServerFn_handler, async () => {
	const listings = await getApifyRentalInventory().catch(() => null);
	if (!listings) return null;
	const locations = groupRentalLocations(listings);
	const inventoryByLocation = /* @__PURE__ */ new Map();
	for (const listing of listings) {
		const key = `${listing.state.toUpperCase()}/${listing.city.trim().toLowerCase()}`;
		const group = inventoryByLocation.get(key) ?? [];
		group.push(listing);
		inventoryByLocation.set(key, group);
	}
	const markets = locations.map((location) => {
		const local = inventoryByLocation.get(`${location.state}/${location.city.toLowerCase()}`) ?? [];
		const rents = local.map((listing) => listing.monthlyRent ?? listing.minRent ?? listing.price).filter((value) => typeof value === "number" && Number.isFinite(value) && value > 0);
		return {
			...location,
			listingCount: local.length,
			medianRent: median(rents),
			rentSampleSize: rents.length
		};
	}).sort((a, b) => b.listingCount - a.listingCount || a.city.localeCompare(b.city));
	const nationalRents = listings.map((listing) => listing.monthlyRent ?? listing.minRent ?? listing.price).filter((value) => typeof value === "number" && Number.isFinite(value) && value > 0);
	return {
		generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
		listingCount: listings.length,
		cityCount: locations.length,
		nationalMedian: median(nationalRents),
		rentSampleSize: nationalRents.length,
		markets: markets.slice(0, 60)
	};
});
//#endregion
export { getRentalMarketReport_createServerFn_handler };
