import { i as require_jsx_runtime, t as useQuery } from "../_libs/react+tanstack__react-query.mjs";
import { t as PageShell } from "./PageShell-Bo6JPlxi.mjs";
import { r as isCurrentUserAdmin, t as fetchAdminProperties } from "./property-db-BSvphctZ.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as Button } from "./Button-CPGp28X8.mjs";
import { O as Plus } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./Badge-1Tn9djyQ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin-uSQce6YI.js
var import_jsx_runtime = require_jsx_runtime();
function AdminGate({ children }) {
	const { data: isAdmin, isPending } = useQuery({
		queryKey: ["is-admin"],
		queryFn: isCurrentUserAdmin
	});
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageShell, { title: "Loading…" });
	if (!isAdmin) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageShell, {
		title: "Admin access required",
		description: "Your account does not have the admin role yet. Ask an existing admin to grant it."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
}
function AdminList() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminGate, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(List, {}) });
}
function List() {
	const { data, isPending, error } = useQuery({
		queryKey: ["admin-properties"],
		queryFn: fetchAdminProperties
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageShell, {
		title: "Properties",
		description: "Manually entered listings you are authorized to reuse.",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-8 flex flex-wrap gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/admin/new",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), " Add property"]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "outline",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/admin/backlinks",
						children: "Backlink outreach"
					})
				})]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-destructive",
				children: error.message
			}) : null,
			isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Loading listings…"
			}) : null,
			data && data.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "No properties yet — add your first listing."
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "grid gap-4",
				children: data?.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: p.cover_image_url ?? p.property_images[0]?.url ?? "/placeholder.svg",
							alt: "",
							className: "h-16 w-24 rounded-lg object-cover"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "truncate font-semibold text-foreground",
								children: p.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-muted-foreground",
								children: [
									[
										p.city,
										p.prefecture,
										p.country
									].filter(Boolean).join(", "),
									" · ID ",
									p.source_listing_id
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: p.status === "published" ? "solidBlue" : "neutral",
							size: "sm",
							children: p.status
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							variant: "outline",
							size: "sm",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/admin/$id",
								params: { id: p.id },
								children: "Edit"
							})
						}),
						p.status === "published" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							variant: "ghost",
							size: "sm",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/property/$id",
								params: { id: p.id },
								children: "View"
							})
						}) : null
					]
				}, p.id))
			})
		]
	});
}
//#endregion
export { AdminGate, AdminList as component };
