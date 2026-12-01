import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/property-intelligence._id-BtAfki3q.js
var $$splitComponentImporter = () => import("./property-intelligence._id-SuYBYgyc.mjs");
var Route = createFileRoute("/property-intelligence/$id")({
	validateSearch: (search) => ({
		address: typeof search["address"] === "string" ? search["address"].slice(0, 250) : void 0,
		propertyType: typeof search["propertyType"] === "string" ? search["propertyType"].slice(0, 40) : void 0,
		bedrooms: typeof search["bedrooms"] === "string" ? search["bedrooms"].slice(0, 10) : void 0,
		bathrooms: typeof search["bathrooms"] === "string" ? search["bathrooms"].slice(0, 10) : void 0,
		squareFootage: typeof search["squareFootage"] === "string" ? search["squareFootage"].slice(0, 12) : void 0,
		listingType: search["listingType"] === "rental" ? "rental" : "sale",
		sourceUrl: typeof search["sourceUrl"] === "string" ? search["sourceUrl"].slice(0, 2e3) : void 0
	}),
	head: () => ({ meta: [{ title: "Property Investment Analysis | Rylestate" }, {
		name: "description",
		content: "Review RentCast property details, valuation, comparable listings and investment estimates."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
