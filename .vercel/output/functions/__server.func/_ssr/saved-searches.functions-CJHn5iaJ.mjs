import { l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { t as createServerRpc } from "./createServerRpc-CxD4EZ5P.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-Dcy-eaQM.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/saved-searches.functions-CJHn5iaJ.js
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
async function criteriaHash(filters) {
	const bytes = new TextEncoder().encode(JSON.stringify(filters));
	const digest = await crypto.subtle.digest("SHA-256", bytes);
	return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
var saveSearch_createServerFn_handler = createServerRpc({
	id: "2d87aa8f5c3720866bd775ff59032880c1bad947fc9095dc8f4676456f0f321f",
	name: "saveSearch",
	filename: "src/lib/saved-searches.functions.ts"
}, (opts) => saveSearch.__executeServer(opts));
var saveSearch = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((data) => ({
	name: typeof data?.name === "string" ? data.name.trim().slice(0, 80) : "",
	filters: cleanFilters(data?.filters)
})).handler(saveSearch_createServerFn_handler, async ({ data, context }) => {
	if (!data.name) throw new Error("Enter a name for this saved search.");
	const hash = await criteriaHash(data.filters);
	const { data: existing, error: lookupError } = await context.supabase.from("saved_searches").select("id, name").eq("user_id", context.userId).eq("criteria_hash", hash).maybeSingle();
	if (lookupError) throw lookupError;
	if (existing) return {
		duplicate: true,
		name: existing.name
	};
	const { error } = await context.supabase.from("saved_searches").insert({
		user_id: context.userId,
		name: data.name,
		filters: data.filters,
		criteria_hash: hash
	});
	if (error?.code === "23505") return {
		duplicate: true,
		name: data.name
	};
	if (error) throw error;
	return {
		duplicate: false,
		name: data.name
	};
});
var listSavedSearches_createServerFn_handler = createServerRpc({
	id: "a878ddc379aab092031ec966c0463e554e12676fbb071cf5b7dd170a8ec23033",
	name: "listSavedSearches",
	filename: "src/lib/saved-searches.functions.ts"
}, (opts) => listSavedSearches.__executeServer(opts));
var listSavedSearches = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(listSavedSearches_createServerFn_handler, async ({ context }) => {
	const { data, error } = await context.supabase.from("saved_searches").select("id, name, filters, alerts_enabled, alert_frequency, last_checked_at, last_match_count, match_count_checked_at, last_notification_at, created_at, criteria_hash").eq("user_id", context.userId).order("created_at", { ascending: false });
	if (error) throw error;
	return (data ?? []).map((row) => ({
		...row,
		filters: row.filters && typeof row.filters === "object" && !Array.isArray(row.filters) ? row.filters : {},
		alert_frequency: row.alert_frequency
	}));
});
var updateSearch_createServerFn_handler = createServerRpc({
	id: "bf6926156d523e5b8492e887dd25cc31db34be35c0b768683484b461d050a8d4",
	name: "updateSearch",
	filename: "src/lib/saved-searches.functions.ts"
}, (opts) => updateSearch.__executeServer(opts));
var updateSearch = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => input).handler(updateSearch_createServerFn_handler, async ({ data, context }) => {
	if (!/^[0-9a-f-]{36}$/i.test(data.id)) throw new Error("Invalid saved search.");
	const updates = {};
	if (data.name !== void 0) {
		const name = data.name.trim().slice(0, 80);
		if (!name) throw new Error("Search name cannot be empty.");
		updates.name = name;
	}
	if (data.filters !== void 0) {
		const filters = cleanFilters(data.filters);
		updates.filters = filters;
		updates.criteria_hash = await criteriaHash(filters);
	}
	if (data.alertFrequency !== void 0) {
		if (![
			"disabled",
			"daily",
			"weekly"
		].includes(data.alertFrequency)) throw new Error("Invalid alert frequency.");
		updates.alert_frequency = data.alertFrequency;
		updates.alerts_enabled = data.alertFrequency !== "disabled";
	}
	const { error } = await context.supabase.from("saved_searches").update(updates).eq("id", data.id).eq("user_id", context.userId);
	if (error?.code === "23505") throw new Error("A saved search with those filters already exists.");
	if (error) throw error;
	return { success: true };
});
var deleteSearch_createServerFn_handler = createServerRpc({
	id: "0302cb53546649a80eeaee4d002674557db752e0abc83efdd27dd60f636cc7c1",
	name: "deleteSearch",
	filename: "src/lib/saved-searches.functions.ts"
}, (opts) => deleteSearch.__executeServer(opts));
var deleteSearch = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => input).handler(deleteSearch_createServerFn_handler, async ({ data, context }) => {
	if (!/^[0-9a-f-]{36}$/i.test(data.id)) throw new Error("Invalid saved search.");
	const { error } = await context.supabase.from("saved_searches").delete().eq("id", data.id).eq("user_id", context.userId);
	if (error) throw error;
	return { success: true };
});
//#endregion
export { deleteSearch_createServerFn_handler, listSavedSearches_createServerFn_handler, saveSearch_createServerFn_handler, updateSearch_createServerFn_handler };
