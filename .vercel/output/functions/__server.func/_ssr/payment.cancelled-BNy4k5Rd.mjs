import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { t as PageShell } from "./PageShell-Bo6JPlxi.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as Button } from "./Button-CPGp28X8.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/payment.cancelled-BNy4k5Rd.js
var import_jsx_runtime = require_jsx_runtime();
function PaymentCancelledPage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageShell, {
		title: "Checkout cancelled",
		description: "No payment was completed. You can return whenever you’re ready.",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-xl rounded-2xl border border-border bg-card p-8 text-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm leading-6 text-muted-foreground",
				children: "Your membership selection was saved only for this checkout attempt. No charge was made."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				className: "mt-7",
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/pricing",
					children: "Return to pricing"
				})
			})]
		})
	});
}
//#endregion
export { PaymentCancelledPage as component };
