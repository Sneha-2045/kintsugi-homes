import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/properties.search-6icu6FVt.js
var $$splitComponentImporter = () => import("./properties.search-CNLM3VKs.mjs");
var validCategory = (value) => value === "rent" || value === "foreclosure" || value === "auction" || value === "investment" ? value : "buy";
var Route = createFileRoute("/properties/search")({
	validateSearch: (search) => ({
		category: validCategory(search["category"]),
		...typeof search["q"] === "string" ? { q: search["q"] } : {},
		...typeof search["minPrice"] === "string" ? { minPrice: search["minPrice"] } : {},
		...typeof search["maxPrice"] === "string" ? { maxPrice: search["maxPrice"] } : {},
		...typeof search["bedrooms"] === "string" ? { bedrooms: search["bedrooms"] } : {},
		...typeof search["bathrooms"] === "string" ? { bathrooms: search["bathrooms"] } : {},
		...typeof search["propertyType"] === "string" ? { propertyType: search["propertyType"] } : {},
		...typeof search["availability"] === "string" ? { availability: search["availability"] } : {},
		...typeof search["furnished"] === "string" ? { furnished: search["furnished"] } : {},
		...typeof search["leaseDuration"] === "string" ? { leaseDuration: search["leaseDuration"] } : {},
		...Array.isArray(search["amenity"]) ? { amenity: search["amenity"].filter((item) => typeof item === "string") } : typeof search["amenity"] === "string" ? { amenity: [search["amenity"]] } : {}
	}),
	head: () => ({ meta: [{ title: "Property Search Results | Rylestate" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
