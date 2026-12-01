import { o as __toESM } from "../_runtime.mjs";
import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { Ot as BookmarkPlus } from "../_libs/lucide-react.mjs";
import { t as Modal } from "./Modal-DkCBuAjr.mjs";
import { t as createSavedSearch } from "./saved-searches.functions-CHZ6GdHz.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SaveSearchButton-B6A7f13j.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function SaveSearchButton({ filters, className = "" }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	const [name, setName] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [message, setMessage] = (0, import_react.useState)(null);
	const [loginNeeded, setLoginNeeded] = (0, import_react.useState)(false);
	async function submit(event) {
		event.preventDefault();
		setBusy(true);
		setMessage(null);
		setLoginNeeded(false);
		try {
			const result = await createSavedSearch({
				name,
				filters
			});
			setMessage(result.duplicate ? `You already have this search saved${result.name ? ` as “${result.name}”` : ""}.` : "Search saved. You can manage alerts from Saved Searches.");
			if (!result.duplicate) setName("");
		} catch (error) {
			const text = error instanceof Error ? error.message : "Could not save this search. Please try again.";
			setLoginNeeded(/unauthorized|bearer|token/i.test(text));
			setMessage(text);
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick: () => {
			setMessage(null);
			setOpen(true);
		},
		className: className || "inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 font-semibold text-foreground transition hover:border-primary/50 hover:bg-elevated",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookmarkPlus, {
			className: "h-4 w-4",
			"aria-hidden": "true"
		}), "Save Search"]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
		open,
		onClose: () => setOpen(false),
		title: "Save this search",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: (event) => void submit(event),
			className: "space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Keep these filters together so you can run this search again anytime." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block text-sm font-medium text-foreground",
					htmlFor: "saved-search-name",
					children: ["Search name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						autoFocus: true,
						id: "saved-search-name",
						required: true,
						maxLength: 80,
						value: name,
						onChange: (event) => setName(event.target.value),
						placeholder: "e.g. Houston under $200k",
						className: "mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-foreground"
					})]
				}),
				message ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: loginNeeded ? "alert" : "status",
					className: "rounded-lg border border-border bg-elevated p-3 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: loginNeeded ? "Please log in to save searches to your account." : message }), loginNeeded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/login",
						className: "mt-2 inline-block font-semibold text-primary-light underline",
						children: "Log in"
					}) : null]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs",
					children: "Sign in to keep saved searches synced to your account. Configure optional email alerts after saving."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					disabled: busy || !name.trim(),
					className: "inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-primary px-4 font-semibold text-primary-foreground disabled:opacity-60",
					children: busy ? "Saving…" : "Save search"
				})
			]
		})
	})] });
}
//#endregion
export { SaveSearchButton as t };
