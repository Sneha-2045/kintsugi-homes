import { o as __toESM } from "../_runtime.mjs";
import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { b as Link, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as Button } from "./Button-CPGp28X8.mjs";
import { _ as ShieldCheck, ct as EyeOff, st as Eye } from "../_libs/lucide-react.mjs";
import { n as useAuth } from "./AuthProvider-6-5gizdO.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/signup-Dog5bwSs.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var input = "mt-2 h-12 w-full rounded-xl border border-border bg-elevated px-4 text-foreground outline-none focus:ring-2 focus:ring-primary";
function SignupPage() {
	const { signup } = useAuth();
	const navigate = useNavigate();
	const [form, setForm] = (0, import_react.useState)({
		displayName: "",
		email: "",
		phone: "",
		password: "",
		confirm: "",
		accountType: "buyer",
		terms: false
	});
	const [show, setShow] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const strength = form.password.length >= 12 ? "Strong" : form.password.length >= 8 ? "Good" : "Use 8+ characters";
	function update(key, value) {
		setForm((current) => ({
			...current,
			[key]: value
		}));
	}
	async function submit(event) {
		event.preventDefault();
		setError(null);
		if (form.password !== form.confirm) {
			setError("Passwords do not match.");
			return;
		}
		if (!form.terms) {
			setError("Accept the terms and privacy policy to continue.");
			return;
		}
		setBusy(true);
		try {
			await signup({
				displayName: form.displayName,
				email: form.email,
				phone: form.phone,
				password: form.password,
				accountType: form.accountType,
				termsAccepted: true
			});
			await navigate({ to: "/dashboard" });
		} catch (reason) {
			setError(reason instanceof Error ? reason.message : "Unable to create your account.");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grid min-h-[75vh] place-items-center bg-background px-4 py-16",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "w-full max-w-xl rounded-3xl border border-border bg-card p-7 shadow-elevated sm:p-9",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid h-11 w-11 place-items-center rounded-xl bg-success/15 text-success",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-5 w-5" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-5 text-xs font-bold uppercase tracking-[.18em] text-primary-light",
					children: "Become a member"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 text-3xl font-bold text-foreground",
					children: "Create your Rylestate account"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: (event) => void submit(event),
					className: "mt-7 grid gap-5 sm:grid-cols-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-sm font-semibold text-foreground sm:col-span-2",
							children: ["Full name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: input,
								value: form.displayName,
								onChange: (event) => update("displayName", event.target.value),
								required: true,
								minLength: 2
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-sm font-semibold text-foreground",
							children: ["Email address", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: input,
								type: "email",
								autoComplete: "email",
								value: form.email,
								onChange: (event) => update("email", event.target.value),
								required: true
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-sm font-semibold text-foreground",
							children: ["Phone number", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: input,
								type: "tel",
								autoComplete: "tel",
								value: form.phone,
								onChange: (event) => update("phone", event.target.value),
								required: true
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-sm font-semibold text-foreground sm:col-span-2",
							children: ["Account type", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: input,
								value: form.accountType,
								onChange: (event) => update("accountType", event.target.value),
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
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-sm font-semibold text-foreground",
							children: [
								"Password",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "relative block",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: `${input} pr-12`,
										type: show ? "text" : "password",
										autoComplete: "new-password",
										value: form.password,
										onChange: (event) => update("password", event.target.value),
										required: true,
										minLength: 8
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setShow(!show),
										className: "absolute bottom-3 right-3 text-muted-foreground",
										"aria-label": show ? "Hide password" : "Show password",
										children: show ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "h-5 w-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-5 w-5" })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "mt-1 block text-xs text-muted-foreground",
									children: ["Password strength: ", strength]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-sm font-semibold text-foreground",
							children: ["Confirm password", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: input,
								type: show ? "text" : "password",
								autoComplete: "new-password",
								value: form.confirm,
								onChange: (event) => update("confirm", event.target.value),
								required: true
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex gap-3 text-sm leading-5 text-muted-foreground sm:col-span-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "mt-1 h-4 w-4",
								type: "checkbox",
								checked: form.terms,
								onChange: (event) => update("terms", event.target.checked)
							}), "I agree to the Terms and Conditions and Privacy Policy."]
						}),
						error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "alert",
							className: "rounded-lg bg-destructive/10 p-3 text-sm text-destructive sm:col-span-2",
							children: error
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							className: "w-full sm:col-span-2",
							size: "lg",
							disabled: busy,
							children: busy ? "Creating account…" : "Create account"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-6 text-center text-sm text-muted-foreground",
					children: [
						"Already have an account?",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/login",
							className: "font-semibold text-primary-light hover:underline",
							children: "Sign in"
						})
					]
				})
			]
		})
	});
}
//#endregion
export { SignupPage as component };
