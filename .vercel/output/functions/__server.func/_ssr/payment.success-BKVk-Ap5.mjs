import { o as __toESM } from "../_runtime.mjs";
import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { t as PageShell } from "./PageShell-Bo6JPlxi.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as Button } from "./Button-CPGp28X8.mjs";
import { G as LoaderCircle, ht as CircleCheck } from "../_libs/lucide-react.mjs";
import { n as api } from "./api-gSiEXmg5.mjs";
import { t as Route } from "./payment.success-DhaML7LW.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/payment.success-BKVk-Ap5.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PaymentSuccessPage() {
	const { session_id: sessionId } = Route.useSearch();
	const [status, setStatus] = (0, import_react.useState)("loading");
	const [message, setMessage] = (0, import_react.useState)("Verifying your payment securely…");
	(0, import_react.useEffect)(() => {
		if (!sessionId) {
			setStatus("error");
			setMessage("We could not find a payment reference.");
			return;
		}
		api(`/api/stripe/payment-status/${encodeURIComponent(sessionId)}`).then((data) => {
			const paymentStatus = data.payment?.status ?? "pending";
			setStatus(paymentStatus);
			setMessage(paymentStatus === "succeeded" ? "Your membership payment is confirmed. A receipt has been sent to your email." : paymentStatus === "pending" ? "Your payment is still being confirmed. We’ll email you as soon as it is complete." : "We could not confirm this payment. Please try again or contact support.");
		}).catch((error) => {
			setStatus("error");
			setMessage(error instanceof Error ? error.message : "Unable to verify payment.");
		});
	}, [sessionId]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageShell, {
		title: status === "succeeded" ? "Payment confirmed" : "Checking payment",
		description: message,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-xl rounded-2xl border border-border bg-card p-8 text-center",
			children: [
				status === "loading" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
					className: "mx-auto h-12 w-12 animate-spin text-primary",
					"aria-hidden": "true"
				}) : status === "succeeded" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
					className: "mx-auto h-12 w-12 text-success",
					"aria-hidden": "true"
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-5 text-sm leading-6 text-muted-foreground",
					children: message
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					className: "mt-7",
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/pricing",
						children: "Back to pricing"
					})
				})
			]
		})
	});
}
//#endregion
export { PaymentSuccessPage as component };
