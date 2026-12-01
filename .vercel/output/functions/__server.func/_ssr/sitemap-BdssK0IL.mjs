import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { r as getUsLocationDirectory } from "./rental-seo.functions-D9vwQR_F.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/sitemap-BdssK0IL.js
var $$splitComponentImporter = () => import("./sitemap-DLTW6AR3.mjs");
var Route = createFileRoute("/sitemap")({
	loader: () => getUsLocationDirectory(),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
