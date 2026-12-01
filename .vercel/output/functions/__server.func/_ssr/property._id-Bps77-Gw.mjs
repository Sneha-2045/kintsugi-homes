import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { t as PageShell } from "./PageShell-Bo6JPlxi.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as Button } from "./Button-CPGp28X8.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/property._id-Bps77-Gw.js
var import_jsx_runtime = require_jsx_runtime();
var SplitNotFoundComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageShell, {
	title: "Listing not found",
	description: "This property is no longer in our index.",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
		asChild: true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/search",
			children: "Back to search"
		})
	})
});
//#endregion
export { SplitNotFoundComponent as notFoundComponent };
