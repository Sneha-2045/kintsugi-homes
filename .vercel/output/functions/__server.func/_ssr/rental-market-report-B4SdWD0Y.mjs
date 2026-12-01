import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as canonicalLink } from "./seo-wwYcy39D.mjs";
import { l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { t as createSsrRpc } from "./createSsrRpc-CwztVHOz.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/rental-market-report-B4SdWD0Y.js
var getRentalMarketReport = createServerFn({ method: "GET" }).handler(createSsrRpc("d123c86794b21c3dfc0d21b7cd6c6b484a05b03dd15e8d892fbebe3bfa92daec"));
var $$splitComponentImporter = () => import("./rental-market-report-Dxn-aOSE.mjs");
var Route = createFileRoute("/rental-market-report")({
	loader: () => getRentalMarketReport(),
	head: () => ({
		meta: [{ title: "US Rental Market Snapshot | Rylestate" }, {
			name: "description",
			content: "Explore a city-by-city US rental market snapshot calculated from Rylestate's current rental listing feed, with transparent sample counts and methodology."
		}],
		links: [canonicalLink("/rental-market-report")]
	}),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
