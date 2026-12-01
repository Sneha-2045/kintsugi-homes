import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/properties-DAjuBLR2.js
var $$splitComponentImporter = () => import("./properties-B9kX6RwE.mjs");
var Route = createFileRoute("/properties")({
	validateSearch: (search) => ({
		city: typeof search.city === "string" ? search.city : void 0,
		region: typeof search.region === "string" ? search.region : void 0,
		kind: typeof search.kind === "string" ? search.kind : void 0,
		minPrice: typeof search.minPrice === "string" ? search.minPrice : void 0,
		maxPrice: typeof search.maxPrice === "string" ? search.maxPrice : void 0,
		minBedrooms: typeof search.minBedrooms === "string" ? search.minBedrooms : void 0
	}),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
