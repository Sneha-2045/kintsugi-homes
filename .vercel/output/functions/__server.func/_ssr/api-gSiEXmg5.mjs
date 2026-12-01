//#region node_modules/.nitro/vite/services/ssr/assets/api-gSiEXmg5.js
var apiBase = ({
	"BASE_URL": "/",
	"DEV": false,
	"MODE": "production",
	"PROD": true,
	"SSR": true,
	"TSS_DEV_SERVER": "false",
	"TSS_DEV_SSR_STYLES_BASEPATH": "/",
	"TSS_DEV_SSR_STYLES_ENABLED": "true",
	"TSS_DISABLE_CSRF_MIDDLEWARE_WARNING": "false",
	"TSS_INLINE_CSS_ENABLED": "false",
	"TSS_ROUTER_BASEPATH": "",
	"TSS_SERVER_FN_BASE": "/_serverFn/",
	"VITE_API_URL": "https://kintsugi-homes.onrender.com",
	"VITE_STRIPE_PUBLISHABLE_KEY": "pk_live_51UOK9WJC5x8GXGTMw3l0JODBTOF5aVaBfV8nwcZzWcj5LIZ9Ix6Sp1dITJYkTFV8qZ7gfjcVQr3yErPB44VxtUmb00jclPiliv",
	"VITE_SUPABASE_PROJECT_ID": "pasywnsnzyiqqvxychgb",
	"VITE_SUPABASE_PUBLISHABLE_KEY": "sb_publishable_HMU2UgfwFFr_5q2vuSD_Nw_PstnCLaY",
	"VITE_SUPABASE_URL": "https://pasywnsnzyiqqvxychgb.supabase.co"
}["VITE_API_URL"] ?? {
	"BASE_URL": "/",
	"DEV": false,
	"MODE": "production",
	"PROD": true,
	"SSR": true,
	"TSS_DEV_SERVER": "false",
	"TSS_DEV_SSR_STYLES_BASEPATH": "/",
	"TSS_DEV_SSR_STYLES_ENABLED": "true",
	"TSS_DISABLE_CSRF_MIDDLEWARE_WARNING": "false",
	"TSS_INLINE_CSS_ENABLED": "false",
	"TSS_ROUTER_BASEPATH": "",
	"TSS_SERVER_FN_BASE": "/_serverFn/",
	"VITE_API_URL": "https://kintsugi-homes.onrender.com",
	"VITE_STRIPE_PUBLISHABLE_KEY": "pk_live_51UOK9WJC5x8GXGTMw3l0JODBTOF5aVaBfV8nwcZzWcj5LIZ9Ix6Sp1dITJYkTFV8qZ7gfjcVQr3yErPB44VxtUmb00jclPiliv",
	"VITE_SUPABASE_PROJECT_ID": "pasywnsnzyiqqvxychgb",
	"VITE_SUPABASE_PUBLISHABLE_KEY": "sb_publishable_HMU2UgfwFFr_5q2vuSD_Nw_PstnCLaY",
	"VITE_SUPABASE_URL": "https://pasywnsnzyiqqvxychgb.supabase.co"
}["VITE_API_BASE_URL"] ?? "").replace(/\/$/, "");
var accessTokenKey = "rylestate_access_token";
var accessToken = typeof window === "undefined" ? null : window.sessionStorage.getItem(accessTokenKey);
function setApiAccessToken(token) {
	accessToken = token;
	if (typeof window === "undefined") return;
	if (token) window.sessionStorage.setItem(accessTokenKey, token);
	else window.sessionStorage.removeItem(accessTokenKey);
}
var ApiError = class extends Error {
	status;
	constructor(status, message) {
		super(message);
		this.status = status;
	}
};
async function api(path, init = {}) {
	let response;
	try {
		response = await fetch(`${apiBase}${path}`, {
			...init,
			credentials: "include",
			headers: {
				"Content-Type": "application/json",
				...accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
				...init.headers ?? {}
			}
		});
	} catch {
		throw new ApiError(0, `Unable to reach the Rylestate API at ${apiBase || "this site"}. Check the API deployment and browser access.`);
	}
	const body = await response.json().catch(() => ({}));
	if (!response.ok) throw new ApiError(response.status, body.error ?? "Something went wrong. Please try again.");
	return body;
}
/** Calls a TanStack Start route on this origin while preserving the app's bearer session. */
async function localApi(path, init = {}) {
	let response;
	try {
		response = await fetch(path, {
			...init,
			credentials: "include",
			headers: {
				"Content-Type": "application/json",
				...accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
				...init.headers ?? {}
			}
		});
	} catch {
		throw new ApiError(0, "Unable to reach this site's admin API.");
	}
	const body = await response.json().catch(() => ({}));
	if (!response.ok) throw new ApiError(response.status, body.error ?? "Something went wrong. Please try again.");
	return body;
}
//#endregion
export { setApiAccessToken as i, api as n, localApi as r, ApiError as t };
