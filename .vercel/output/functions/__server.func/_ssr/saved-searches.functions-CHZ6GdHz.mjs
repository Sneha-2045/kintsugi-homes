import { l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { t as createSsrRpc } from "./createSsrRpc-CwztVHOz.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-Dcy-eaQM.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/saved-searches.functions-CHZ6GdHz.js
function cleanFilters(value) {
	if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Choose search filters before saving.");
	const output = {};
	const allowed = /* @__PURE__ */ new Set([
		"source",
		"q",
		"city",
		"region",
		"state",
		"kind",
		"minPrice",
		"maxPrice",
		"minBedrooms",
		"category",
		"bedrooms",
		"status"
	]);
	for (const [key, raw] of Object.entries(value)) {
		if (!allowed.has(key)) continue;
		if (typeof raw !== "string") continue;
		const text = raw.trim().slice(0, 120);
		if (text) output[key] = text;
	}
	if (!Object.keys(output).length) throw new Error("Add at least one filter before saving.");
	if (output.source && ![
		"mls",
		"us",
		"japan"
	].includes(output.source)) throw new Error("Unsupported search source.");
	if (output.kind && ![
		"all",
		"sale",
		"lease"
	].includes(output.kind)) throw new Error("Unsupported listing type.");
	for (const key of [
		"minPrice",
		"maxPrice",
		"minBedrooms",
		"bedrooms"
	]) {
		if (output[key] === void 0) continue;
		const number = Number(output[key]);
		const integerRequired = key === "minBedrooms" || key === "bedrooms";
		if (!Number.isFinite(number) || number < 0 || number > (integerRequired ? 20 : 1e9) || integerRequired && !Number.isInteger(number)) throw new Error(`Enter a valid ${integerRequired ? "bedroom count" : "price filter"}.`);
	}
	if (output.minPrice && output.maxPrice && Number(output.minPrice) > Number(output.maxPrice)) throw new Error("Minimum price must not exceed maximum price.");
	return Object.fromEntries(Object.entries(output).sort(([a], [b]) => a.localeCompare(b)));
}
var saveSearch = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((data) => ({
	name: typeof data?.name === "string" ? data.name.trim().slice(0, 80) : "",
	filters: cleanFilters(data?.filters)
})).handler(createSsrRpc("2d87aa8f5c3720866bd775ff59032880c1bad947fc9095dc8f4676456f0f321f"));
var createSavedSearch = (input) => saveSearch({ data: input });
var listSavedSearches = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("a878ddc379aab092031ec966c0463e554e12676fbb071cf5b7dd170a8ec23033"));
var updateSearch = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => input).handler(createSsrRpc("bf6926156d523e5b8492e887dd25cc31db34be35c0b768683484b461d050a8d4"));
var editSavedSearch = (input) => updateSearch({ data: input });
var deleteSearch = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => input).handler(createSsrRpc("0302cb53546649a80eeaee4d002674557db752e0abc83efdd27dd60f636cc7c1"));
var removeSavedSearch = (input) => deleteSearch({ data: input });
//#endregion
export { removeSavedSearch as i, editSavedSearch as n, listSavedSearches as r, createSavedSearch as t };
