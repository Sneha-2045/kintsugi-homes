import { _ as lazyRouteComponent, v as createFileRoute } from "./_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_id-BplOELpo.js
var $$splitComponentImporter = () => import("./_id-DbNAgy3L.mjs");
var Route = createFileRoute("/_authenticated/admin/$id")({
	head: () => ({ meta: [
		{ title: "Edit property — Real Estate admin" },
		{
			name: "description",
			content: "Edit an existing property listing and its image gallery."
		},
		{
			property: "og:title",
			content: "Edit property — Real Estate admin"
		},
		{
			property: "og:description",
			content: "Edit an existing property listing and its image gallery."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
