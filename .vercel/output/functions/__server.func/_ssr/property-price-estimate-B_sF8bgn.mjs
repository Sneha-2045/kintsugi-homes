//#region node_modules/.nitro/vite/services/ssr/assets/property-price-estimate-B_sF8bgn.js
function positiveNumber(value) {
	const amount = typeof value === "string" ? Number(value.replaceAll(",", "")) : value;
	return typeof amount === "number" && Number.isFinite(amount) && amount > 0 ? amount : void 0;
}
function normalized(value) {
	return value?.trim().toLocaleLowerCase("en-US").replace(/\s+/g, " ");
}
function median(values) {
	const sorted = [...values].sort((left, right) => left - right);
	const middle = Math.floor(sorted.length / 2);
	return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}
function roundEstimate(amount) {
	const increment = amount >= 1e6 ? 1e4 : amount >= 1e5 ? 5e3 : amount >= 1e4 ? 1e3 : 100;
	return Math.max(increment, Math.round(amount / increment) * increment);
}
/** Estimate only for display; source prices stay the authoritative value for filters and sorting. */
function estimateMissingPrice(subject, comparables) {
	if (positiveNumber(subject.price)) return void 0;
	const appraised = positiveNumber(subject.appraisedValue);
	if (appraised) return {
		amount: roundEstimate(appraised),
		basis: "appraisal"
	};
	const marketValue = positiveNumber(subject.marketValue);
	if (marketValue) return {
		amount: roundEstimate(marketValue),
		basis: "market-value"
	};
	const region = normalized(subject.region);
	if (!region) return void 0;
	const regional = comparables.filter((item) => normalized(item.region) === region && Boolean(positiveNumber(item.price)));
	if (regional.length < 2) return void 0;
	const city = normalized(subject.city);
	const local = city ? regional.filter((item) => normalized(item.city) === city) : [];
	const pool = local.length >= 2 ? local : regional;
	const basis = local.length >= 2 ? "local-comparables" : "regional-comparables";
	const targetArea = positiveNumber(subject.area);
	const targetBedrooms = positiveNumber(subject.bedrooms);
	if (targetArea) {
		const sizeComps = pool.filter((item) => {
			const area = positiveNumber(item.area);
			if (!area || area < targetArea * .45 || area > targetArea * 2.2) return false;
			const bedrooms = positiveNumber(item.bedrooms);
			return !targetBedrooms || !bedrooms || Math.abs(bedrooms - targetBedrooms) <= 2;
		});
		if (sizeComps.length >= 2) {
			const unitValues = sizeComps.flatMap((item) => {
				const price = positiveNumber(item.price);
				const area = positiveNumber(item.area);
				return price && area ? [price / area] : [];
			});
			if (unitValues.length >= 2) {
				const estimate = median(unitValues) * targetArea;
				if (Number.isFinite(estimate)) return {
					amount: roundEstimate(estimate),
					basis
				};
			}
		}
	}
	if (targetBedrooms) {
		const prices = pool.filter((item) => {
			const bedrooms = positiveNumber(item.bedrooms);
			return !bedrooms || Math.abs(bedrooms - targetBedrooms) <= 1;
		}).flatMap((item) => {
			const price = positiveNumber(item.price);
			return price ? [price] : [];
		});
		if (prices.length >= 2) return {
			amount: roundEstimate(median(prices)),
			basis
		};
	}
	const regionalPrices = pool.flatMap((item) => {
		const price = positiveNumber(item.price);
		return price ? [price] : [];
	});
	return regionalPrices.length >= 2 ? {
		amount: roundEstimate(median(regionalPrices)),
		basis
	} : void 0;
}
function estimateBasisLabel(basis) {
	switch (basis) {
		case "appraisal": return "Estimated appraised value";
		case "market-value": return "Estimated market value";
		case "local-comparables": return "Estimate from local comparables";
		case "regional-comparables": return "Estimate from regional listings";
	}
}
//#endregion
export { estimateMissingPrice as n, estimateBasisLabel as t };
