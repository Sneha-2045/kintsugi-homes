import { i as require_jsx_runtime, t as useQuery } from "./_libs/react+tanstack__react-query.mjs";
import { t as PageShell } from "./_ssr/PageShell-Bo6JPlxi.mjs";
import { n as fetchAdminProperty } from "./_ssr/property-db-BSvphctZ.mjs";
import { t as AdminGate } from "./_ssr/admin-D0Pt6q-A.mjs";
import { t as Route } from "./_id-BplOELpo.mjs";
import { t as PropertyForm } from "./_ssr/PropertyForm-Ltul0sCh.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_id-DbNAgy3L.js
var import_jsx_runtime = require_jsx_runtime();
function EditRoute() {
	const { id } = Route.useParams();
	const { data, isPending, error } = useQuery({
		queryKey: ["admin-property", id],
		queryFn: () => fetchAdminProperty(id)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminGate, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageShell, {
		title: "Edit property",
		description: "Update listing details, images and publication status.",
		children: [
			isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Loading…"
			}) : null,
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-destructive",
				children: error.message
			}) : null,
			data ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PropertyForm, { initial: data }) : null
		]
	}) });
}
//#endregion
export { EditRoute as component };
