import { o as __toESM } from "../_runtime.mjs";
import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { t as PageShell } from "./PageShell-Bo6JPlxi.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { t as Button } from "./Button-CPGp28X8.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/consult-QVlGAC6Q.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var inputClass = "h-12 w-full rounded-lg border border-border bg-card px-4 text-foreground placeholder:text-subtle focus:outline-none focus:ring-2 focus:ring-primary";
function ConsultPage() {
	const [sent, setSent] = (0, import_react.useState)(false);
	const onSubmit = (e) => {
		e.preventDefault();
		setSent(true);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageShell, {
		title: "Consult an expert",
		description: "Tell us what you are looking for and one of our licensed partners will follow up. This demo form does not send anything.",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mx-auto max-w-3xl",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit,
				className: "space-y-4 rounded-2xl border border-border bg-card p-6 md:p-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "name",
							className: "mb-2 block text-sm font-medium text-foreground",
							children: "Name"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "name",
							required: true,
							className: inputClass,
							placeholder: "Your name"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "email",
							className: "mb-2 block text-sm font-medium text-foreground",
							children: "Email"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "email",
							type: "email",
							required: true,
							className: inputClass,
							placeholder: "you@example.com"
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						htmlFor: "topic",
						className: "mb-2 block text-sm font-medium text-foreground",
						children: "What do you need help with?"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						id: "topic",
						className: inputClass,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Buying a property" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Renovation & survey" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Relocation & paperwork" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Something else" })
						]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						htmlFor: "message",
						className: "mb-2 block text-sm font-medium text-foreground",
						children: "Message"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						id: "message",
						rows: 5,
						className: "w-full rounded-lg border border-border bg-card p-4 text-foreground placeholder:text-subtle focus:outline-none focus:ring-2 focus:ring-primary",
						placeholder: "Region, budget, timeline…"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						size: "lg",
						children: "Request a consultation"
					}),
					sent ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "status",
						className: "text-sm font-medium text-success",
						children: "Thanks — this is a demo, so nothing was actually sent."
					}) : null
				]
			})
		})
	});
}
//#endregion
export { ConsultPage as component };
