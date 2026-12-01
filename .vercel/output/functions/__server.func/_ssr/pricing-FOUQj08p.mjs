import { o as __toESM } from "../_runtime.mjs";
import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { t as PageShell } from "./PageShell-Bo6JPlxi.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { t as Button } from "./Button-CPGp28X8.mjs";
import { bt as Check } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./Badge-1Tn9djyQ.mjs";
import { n as api, t as ApiError } from "./api-gSiEXmg5.mjs";
import { n as useAuth } from "./AuthProvider-6-5gizdO.mjs";
import { t as Modal } from "./Modal-DkCBuAjr.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/pricing-FOUQj08p.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var tiers = [{
	name: "Free",
	price: "$0",
	period: "forever",
	badge: null,
	features: [
		"Search & map",
		"Original listing links",
		"20 US listings per search",
		"1 email alert"
	],
	cta: "Current plan",
	variant: "outline"
}, {
	name: "Member",
	price: "$9",
	period: "per month",
	badge: "Most popular",
	features: [
		"Unlimited property views",
		"New listings 24 hours early",
		"Full English write-ups",
		"Hazard, cost & population data",
		"Comparable sales",
		"CSV export",
		"Priority partner introductions",
		"Two survey report reviews",
		"Renovation cost modelling",
		"Direct chat with a specialist"
	],
	cta: "Start free trial",
	variant: "success"
}];
function PricingPage() {
	const [plan, setPlan] = (0, import_react.useState)(null);
	const [starting, setStarting] = (0, import_react.useState)(false);
	const { user, loading } = useAuth();
	async function startStripeCheckout() {
		if (plan !== "Member") return;
		if (loading) return;
		if (!user) {
			setPlan("Sign in to your account before starting secure checkout.");
			return;
		}
		setStarting(true);
		try {
			const payload = await api("/api/stripe/create-checkout-session", {
				method: "POST",
				body: JSON.stringify({ plan: "monthly" })
			});
			window.location.assign(payload.url);
		} catch (error) {
			setPlan(error instanceof ApiError && error.status === 401 ? "Please sign in before starting checkout." : error instanceof Error ? error.message : "Unable to start checkout.");
			setStarting(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageShell, {
		title: "Simple pricing",
		description: "Browsing stays free forever. Membership is the head start. No hidden fees, no lock in.",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mx-auto grid max-w-5xl gap-6 md:grid-cols-2",
			children: tiers.map((tier) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "flex flex-col rounded-2xl border border-border bg-card p-7 transition-colors hover:border-primary/40",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-xl font-bold text-foreground",
							children: tier.name
						}), tier.badge ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "blue",
							size: "xs",
							children: tier.badge.toUpperCase()
						}) : null]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-4 text-4xl font-bold text-foreground",
						children: [tier.price, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ml-2 text-sm font-medium text-muted-foreground",
							children: tier.period
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-6 flex-1 space-y-3",
						children: tier.features.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-start gap-2 text-sm text-muted-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
								className: "mt-0.5 h-4 w-4 shrink-0 text-success",
								"aria-hidden": "true"
							}), f]
						}, f))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: tier.variant,
						className: "mt-7 w-full",
						onClick: () => setPlan(tier.name),
						children: tier.cta
					})
				]
			}, tier.name))
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Modal, {
			open: !!plan,
			onClose: () => setPlan(null),
			title: "Checkout",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: plan === "Member" ? "Continue to Stripe’s secure checkout. Stripe shows cards, wallets, Link, and eligible local payment methods for the customer’s location." : plan }), plan === "Member" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				className: "mt-5 w-full",
				onClick: () => void startStripeCheckout(),
				disabled: starting,
				children: starting ? "Opening secure checkout…" : "Continue with Stripe"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				className: "mt-5 w-full",
				onClick: () => setPlan(null),
				children: "Close"
			})]
		})]
	});
}
//#endregion
export { PricingPage as component };
