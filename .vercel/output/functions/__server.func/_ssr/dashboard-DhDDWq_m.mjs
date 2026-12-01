import { o as __toESM } from "../_runtime.mjs";
import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { t as PageShell } from "./PageShell-Bo6JPlxi.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { b as Link, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as Button } from "./Button-CPGp28X8.mjs";
import { Et as Bookmark, St as CalendarDays, V as LogOut, dt as CreditCard, o as UserRound } from "../_libs/lucide-react.mjs";
import { n as useAuth } from "./AuthProvider-6-5gizdO.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/dashboard-DhDDWq_m.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var items = [
	{
		label: "Saved properties",
		text: "Review your shortlist.",
		to: "/saved-properties",
		icon: Bookmark
	},
	{
		label: "My bookings",
		text: "Manage property viewings.",
		to: "/profile",
		icon: CalendarDays
	},
	{
		label: "Payments",
		text: "Membership and payment history.",
		to: "/pricing",
		icon: CreditCard
	},
	{
		label: "Profile settings",
		text: "Update your account details.",
		to: "/profile",
		icon: UserRound
	}
];
function DashboardPage() {
	const { user, loading, logout } = useAuth();
	const navigate = useNavigate();
	(0, import_react.useEffect)(() => {
		if (!loading && !user) navigate({ to: "/login" });
	}, [
		loading,
		user,
		navigate
	]);
	if (!user) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageShell, {
		title: `Welcome${user.displayName ? `, ${user.displayName}` : ""}`,
		description: `${user.accountType ?? "Member"} account dashboard`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid gap-4 sm:grid-cols-2",
			children: items.map(({ label, text, to, icon: Icon }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to,
				className: "rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/50",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-5 w-5 text-primary-light" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-4 font-bold text-foreground",
						children: label
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted-foreground",
						children: text
					})
				]
			}, label))
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			type: "button",
			variant: "outline",
			className: "mt-6",
			onClick: () => {
				logout();
				navigate({ to: "/" });
			},
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "h-4 w-4" }), "Log out"]
		})]
	});
}
//#endregion
export { DashboardPage as component };
