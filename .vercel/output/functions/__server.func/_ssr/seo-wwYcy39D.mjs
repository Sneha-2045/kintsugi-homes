//#region node_modules/.nitro/vite/services/ssr/assets/seo-wwYcy39D.js
var SITE_ORIGIN = "https://rylestate.com";
function canonicalUrl(pathname) {
	const path = pathname === "/" ? "/" : `/${pathname.replace(/^\/+|\/+$/g, "")}`;
	return new URL(path, SITE_ORIGIN).toString();
}
function canonicalLink(pathname) {
	return {
		rel: "canonical",
		href: canonicalUrl(pathname)
	};
}
//#endregion
export { canonicalUrl as n, canonicalLink as t };
