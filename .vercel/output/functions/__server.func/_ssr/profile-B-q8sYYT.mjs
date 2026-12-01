import { o as __toESM } from "../_runtime.mjs";
import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { t as PageShell } from "./PageShell-Bo6JPlxi.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as Button } from "./Button-CPGp28X8.mjs";
import { V as LogOut } from "../_libs/lucide-react.mjs";
import { n as api } from "./api-gSiEXmg5.mjs";
import { n as useAuth } from "./AuthProvider-6-5gizdO.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/profile-B-q8sYYT.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ProfilePage() {
	const { user, loading, logout, refresh } = useAuth();
	const navigate = useNavigate();
	const [form, setForm] = (0, import_react.useState)({
		displayName: "",
		phone: "",
		accountType: "buyer"
	});
	const [message, setMessage] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!loading && !user) navigate({ to: "/login" });
		if (user) setForm({
			displayName: user.displayName ?? "",
			phone: user.phone ?? "",
			accountType: user.accountType ?? "buyer"
		});
	}, [
		loading,
		user,
		navigate
	]);
	async function save(event) {
		event.preventDefault();
		await api("/api/users/profile", {
			method: "PUT",
			body: JSON.stringify(form)
		});
		await refresh();
		setMessage("Profile updated.");
	}
	if (!user) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageShell, {
		title: "Profile settings",
		description: "Manage your Rylestate account information.",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: (event) => void save(event),
			className: "mx-auto max-w-2xl space-y-5 rounded-2xl border border-border bg-card p-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block text-sm font-semibold",
					children: ["Email", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "mt-2 h-11 w-full rounded-lg border border-border bg-elevated px-3 text-muted-foreground",
						value: user.email,
						disabled: true
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block text-sm font-semibold",
					children: ["Full name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "mt-2 h-11 w-full rounded-lg border border-border bg-elevated px-3",
						value: form.displayName,
						onChange: (event) => setForm({
							...form,
							displayName: event.target.value
						}),
						required: true
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block text-sm font-semibold",
					children: ["Phone", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "mt-2 h-11 w-full rounded-lg border border-border bg-elevated px-3",
						value: form.phone,
						onChange: (event) => setForm({
							...form,
							phone: event.target.value
						}),
						required: true
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block text-sm font-semibold",
					children: ["Account type", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: "mt-2 h-11 w-full rounded-lg border border-border bg-elevated px-3",
						value: form.accountType,
						onChange: (event) => setForm({
							...form,
							accountType: event.target.value
						}),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "buyer",
								children: "Buyer"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "seller",
								children: "Seller"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "tenant",
								children: "Tenant"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "landlord",
								children: "Landlord"
							})
						]
					})]
				}),
				message ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-success",
					children: message
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, { children: "Save changes" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						variant: "outline",
						onClick: () => {
							logout();
							navigate({ to: "/" });
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "h-4 w-4" }), "Log out"]
					})]
				})
			]
		})
	});
}
//#endregion
export { ProfilePage as component };
