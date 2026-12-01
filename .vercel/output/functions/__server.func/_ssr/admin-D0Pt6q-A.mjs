import { i as require_jsx_runtime, t as useQuery } from "../_libs/react+tanstack__react-query.mjs";
import { t as PageShell } from "./PageShell-Bo6JPlxi.mjs";
import { r as isCurrentUserAdmin } from "./property-db-BSvphctZ.mjs";
import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin-D0Pt6q-A.js
var import_jsx_runtime = require_jsx_runtime();
var $$splitComponentImporter = () => import("./admin-uSQce6YI.mjs");
var Route = createFileRoute("/_authenticated/admin/")({
	head: () => ({ meta: [
		{ title: "Property admin — Real Estate" },
		{
			name: "description",
			content: "Manage manually entered property listings."
		},
		{
			property: "og:title",
			content: "Property admin — Real Estate"
		},
		{
			property: "og:description",
			content: "Manage manually entered property listings."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
function AdminGate({ children }) {
	const { data: isAdmin, isPending } = useQuery({
		queryKey: ["is-admin"],
		queryFn: isCurrentUserAdmin
	});
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageShell, { title: "Loading…" });
	if (!isAdmin) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageShell, {
		title: "Admin access required",
		description: "Your account does not have the admin role yet. Ask an existing admin to grant it."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
}
//#endregion
export { Route as n, AdminGate as t };
