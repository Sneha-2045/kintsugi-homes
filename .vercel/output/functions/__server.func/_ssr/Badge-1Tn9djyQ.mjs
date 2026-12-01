import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Badge-1Tn9djyQ.js
var import_jsx_runtime = require_jsx_runtime();
var badgeVariants = cva("inline-flex items-center gap-1.5 rounded-full font-semibold tracking-wide", {
	variants: {
		variant: {
			blue: "bg-primary/15 text-primary-light",
			solidBlue: "bg-primary text-primary-foreground",
			orange: "bg-warning text-[#0B1628]",
			orangeSoft: "bg-warning/15 text-warning",
			green: "bg-success/15 text-success",
			neutral: "bg-elevated text-muted-foreground border border-border",
			dark: "bg-background/80 text-foreground backdrop-blur-sm"
		},
		size: {
			xs: "px-2.5 py-0.5 text-[11px]",
			sm: "px-3 py-1 text-xs",
			md: "px-4 py-1.5 text-xs uppercase"
		}
	},
	defaultVariants: {
		variant: "blue",
		size: "sm"
	}
});
function Badge({ className, variant, size, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn(badgeVariants({
			variant,
			size
		}), className),
		children
	});
}
//#endregion
export { Badge as t };
