import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/CountrySwitcher-BjDxWMqR.js
var import_jsx_runtime = require_jsx_runtime();
var markets = [{
	id: "us",
	label: "US Properties",
	flag: "🇺🇸",
	to: "/us-properties"
}, {
	id: "japan",
	label: "Japan Properties",
	flag: "🇯🇵",
	to: "/japan-properties"
}];
function CountrySwitcher({ active }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
		"aria-label": "Switch property market",
		className: "inline-flex rounded-xl border border-border bg-surface/90 p-1",
		children: markets.map((market) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: market.to,
			"aria-current": active === market.id ? "page" : void 0,
			className: cn("inline-flex min-h-10 items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors sm:px-4", active === market.id ? "bg-primary font-extrabold text-primary-foreground shadow-sm ring-1 ring-inset ring-primary-light/50" : "text-muted-foreground hover:bg-elevated hover:text-foreground"),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				"aria-hidden": "true",
				children: market.flag
			}), market.label]
		}, market.id))
	});
}
//#endregion
export { CountrySwitcher as t };
