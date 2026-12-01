import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { t as PageShell } from "./PageShell-Bo6JPlxi.mjs";
import { s as properties } from "./properties-DbiSiJnm.mjs";
import { t as PropertyCard } from "./PropertyCard-DHSWLe2W.mjs";
import { t as description } from "./japan-properties-BNGCoACL.mjs";
import { t as CountrySwitcher } from "./CountrySwitcher-BjDxWMqR.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/japan-properties-B0a8nF6b.js
var import_jsx_runtime = require_jsx_runtime();
function JapanPropertiesPage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageShell, {
		title: "Japan Properties",
		description,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mb-8",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CountrySwitcher, { active: "japan" })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "grid gap-6 sm:grid-cols-2 lg:grid-cols-3",
			children: properties.map((property) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PropertyCard, { property }) }, property.id))
		})]
	});
}
//#endregion
export { JapanPropertiesPage as component };
