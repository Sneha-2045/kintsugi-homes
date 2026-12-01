import { t as supabase } from "./client-ThZTvqCV.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/property-db-BSvphctZ.js
var SELECT = "*, property_images(id,url,storage_path,alt_text,sort_order)";
async function fetchAdminProperties() {
	const { data, error } = await supabase.from("properties").select(SELECT).order("updated_at", { ascending: false });
	if (error) throw error;
	return data;
}
async function fetchAdminProperty(id) {
	const { data, error } = await supabase.from("properties").select(SELECT).eq("id", id).maybeSingle();
	if (error) throw error;
	return data ?? null;
}
async function isCurrentUserAdmin() {
	const { data: userData } = await supabase.auth.getUser();
	const user = userData.user;
	if (!user) return false;
	const { data, error } = await supabase.rpc("has_role", {
		_user_id: user.id,
		_role: "admin"
	});
	if (error) return false;
	return Boolean(data);
}
//#endregion
export { fetchAdminProperty as n, isCurrentUserAdmin as r, fetchAdminProperties as t };
