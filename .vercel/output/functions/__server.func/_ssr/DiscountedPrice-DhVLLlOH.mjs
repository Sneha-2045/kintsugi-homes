import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/DiscountedPrice-DhVLLlOH.js
var import_jsx_runtime = require_jsx_runtime();
function DiscountedPrice({ price, format, className = "", originalClassName = "text-sm text-muted-foreground", discountedClassName = "text-lg font-bold text-primary-light" }) {
	if (!Number.isFinite(price) || price <= 0) return null;
	const discountedPrice = Math.round(price * .6);
	const original = format(price);
	const discounted = format(discountedPrice);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `flex flex-wrap items-baseline gap-x-2 gap-y-1 ${className}`,
		"aria-label": `Original price ${original}; estimated 40 percent discount price ${discounted}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("del", {
				className: originalClassName,
				children: original
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: discountedClassName,
				children: discounted
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "rounded bg-success/15 px-1.5 py-0.5 text-xs font-semibold text-success",
				children: "40% off · estimate"
			})
		]
	});
}
//#endregion
export { DiscountedPrice as t };
