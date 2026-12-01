import { o as __toESM } from "../_runtime.mjs";
import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { t as PageShell } from "./PageShell-Bo6JPlxi.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as Button } from "./Button-CPGp28X8.mjs";
import { At as Bell, Et as Bookmark, M as Pencil, c as Trash2, jt as BellOff, pt as Clock3 } from "../_libs/lucide-react.mjs";
import { i as removeSavedSearch, n as editSavedSearch, r as listSavedSearches } from "./saved-searches.functions-CHZ6GdHz.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/saved-eOHUlElm.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function searchHref(search) {
	const filters = search.filters;
	const params = new URLSearchParams();
	for (const [key, value] of Object.entries(filters)) if (value && value !== "all") params.set(key, value);
	const source = filters.source;
	if (source === "mls") {
		params.delete("source");
		for (const [key, value] of Object.entries({
			region: "region",
			kind: "kind",
			minBedrooms: "minBedrooms"
		})) {
			const savedValue = params.get(key);
			params.delete(key);
			if (savedValue) params.set(value, savedValue);
		}
		return `/properties?${params.toString()}`;
	}
	if (source === "us") return `/us-properties?${params.toString()}`;
	return `/search${filters.q ? `?q=${encodeURIComponent(filters.q)}` : ""}`;
}
function prettyCriteria(filters) {
	const labels = {
		q: "Keywords",
		city: "City / ZIP",
		region: "State / market",
		state: "State",
		category: "Category",
		kind: "Listing type",
		minPrice: "Min price",
		maxPrice: "Max price",
		minBedrooms: "Bedrooms",
		bedrooms: "Bedrooms",
		status: "Status"
	};
	return Object.entries(filters).filter(([key, value]) => key !== "source" && Boolean(value) && value !== "all").map(([key, value]) => `${labels[key] ?? key}: ${value}`);
}
function SavedPage() {
	const [searches, setSearches] = (0, import_react.useState)([]);
	const [busy, setBusy] = (0, import_react.useState)(true);
	const [error, setError] = (0, import_react.useState)(null);
	const [editingId, setEditingId] = (0, import_react.useState)(null);
	const [draftName, setDraftName] = (0, import_react.useState)("");
	const [draftFilters, setDraftFilters] = (0, import_react.useState)({});
	const [notice, setNotice] = (0, import_react.useState)(null);
	const refresh = (0, import_react.useCallback)(async () => {
		setBusy(true);
		setError(null);
		try {
			setSearches(await listSavedSearches());
		} catch (cause) {
			const message = cause instanceof Error ? cause.message : "Could not load saved searches.";
			setError(/unauthorized|bearer|token/i.test(message) ? "Log in to see the saved searches in your account." : message);
		} finally {
			setBusy(false);
		}
	}, []);
	(0, import_react.useEffect)(() => {
		refresh();
	}, [refresh]);
	async function setFrequency(search, frequency) {
		setNotice(null);
		try {
			await editSavedSearch({
				id: search.id,
				alertFrequency: frequency
			});
			await refresh();
			setNotice(frequency === "disabled" ? "Email alerts disabled." : `${frequency[0]?.toUpperCase()}${frequency.slice(1)} email alerts enabled.`);
		} catch (cause) {
			setError(cause instanceof Error ? cause.message : "Could not update alert preferences.");
		}
	}
	function beginEdit(search) {
		setEditingId(search.id);
		setDraftName(search.name);
		setDraftFilters({ ...search.filters });
	}
	async function saveEdit(searchId) {
		try {
			await editSavedSearch({
				id: searchId,
				name: draftName,
				filters: draftFilters
			});
			setEditingId(null);
			await refresh();
			setNotice("Saved search updated.");
		} catch (cause) {
			setError(cause instanceof Error ? cause.message : "Could not update this saved search.");
		}
	}
	async function deleteSearch(search) {
		if (!window.confirm(`Delete “${search.name}”? Its saved filters and alert history will be removed.`)) return;
		try {
			await removeSavedSearch({ id: search.id });
			await refresh();
			setNotice("Saved search deleted.");
		} catch (cause) {
			setError(cause instanceof Error ? cause.message : "Could not delete this saved search.");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageShell, {
		title: "Saved Searches",
		description: "Rerun your searches and choose which ones send email alerts.",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-5 rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground",
				children: "Alerts use the confirmed email on your account. Listings are checked once daily; daily alerts are sent at most once per day, while weekly alerts are batched for Monday. Instant alerts are not available."
			}),
			notice ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "mb-5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-200",
				children: notice
			}) : null,
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "alert",
				className: "mb-6 rounded-xl border border-border bg-card p-6 text-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-foreground",
					children: error
				}), error.includes("Log in") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					className: "mt-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/login",
						children: "Log in"
					})
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					className: "mt-4",
					onClick: () => void refresh(),
					children: "Try again"
				})]
			}) : null,
			busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-xl border border-border bg-card p-8 text-center text-muted-foreground",
				children: "Loading saved searches…"
			}) : null,
			!busy && !error && searches.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid place-items-center rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, {
						className: "h-10 w-10 text-subtle",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-5 text-xl font-semibold text-foreground",
						children: "No saved searches yet"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 max-w-md text-muted-foreground",
						children: "Save filters from US Properties or MLS Listings to return to them here. You can turn on email alerts whenever you are ready."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 flex flex-wrap justify-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/us-properties",
								children: "Browse US properties"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							variant: "outline",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/properties",
								children: "Search MLS listings"
							})
						})]
					})
				]
			}) : null,
			!busy && searches.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "grid gap-5 lg:grid-cols-2",
				children: searches.map((search) => {
					const criteria = prettyCriteria(search.filters);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "rounded-2xl border border-border bg-card p-5 shadow-elevated md:p-6",
						children: editingId === search.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-sm font-medium text-foreground",
									children: ["Search name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: draftName,
										onChange: (event) => setDraftName(event.target.value),
										maxLength: 80,
										className: "mt-1 w-full rounded-lg border border-border bg-background px-3 py-2"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: "Edit any saved filter value. Clear a field to remove that criterion."
								}),
								Object.entries(draftFilters).map(([key, value]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-xs font-medium text-muted-foreground",
									children: [key, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value,
										onChange: (event) => setDraftFilters((current) => ({
											...current,
											[key]: event.target.value
										})),
										className: "mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
									})]
								}, key)),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										onClick: () => void saveEdit(search.id),
										children: "Save changes"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "outline",
										onClick: () => setEditingId(null),
										children: "Cancel"
									})]
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "text-xl font-bold text-foreground",
										children: search.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-sm text-muted-foreground",
										children: search.filters.source === "mls" ? "MLS listings" : search.filters.source === "us" ? "US properties" : "Property search"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: `inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${search.alerts_enabled ? "bg-primary/15 text-primary-light" : "bg-elevated text-muted-foreground"}`,
									children: [search.alerts_enabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "h-3.5 w-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BellOff, { className: "h-3.5 w-3.5" }), search.alerts_enabled ? `${search.alert_frequency} alerts` : "Alerts off"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-4 flex flex-wrap gap-2",
								children: criteria.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
									className: "rounded-full border border-border bg-elevated px-3 py-1 text-xs text-muted-foreground",
									children: item
								}, item))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-subtle",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock3, { className: "h-3.5 w-3.5" }),
										"Last checked:",
										" ",
										search.last_checked_at ? new Date(search.last_checked_at).toLocaleString() : "Not checked yet"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"Last alert:",
									" ",
									search.last_notification_at ? new Date(search.last_notification_at).toLocaleString() : "None"
								] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-5 flex flex-wrap gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										asChild: true,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
											href: searchHref(search),
											children: "Run Search"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm text-foreground",
										children: ["Email alerts", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											"aria-label": `Email alert frequency for ${search.name}`,
											value: search.alert_frequency,
											onChange: (event) => void setFrequency(search, event.target.value),
											className: "bg-transparent py-2 font-semibold",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "disabled",
													children: "Off"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "daily",
													children: "Daily"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "weekly",
													children: "Weekly"
												})
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										variant: "outline",
										onClick: () => beginEdit(search),
										"aria-label": `Edit ${search.name}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "h-4 w-4" }), "Edit"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										variant: "outline",
										onClick: () => void deleteSearch(search),
										"aria-label": `Delete ${search.name}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" }), "Delete"]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-xs text-subtle",
								children: search.last_match_count !== null && search.match_count_checked_at ? `${search.last_match_count.toLocaleString()} matching properties as of ${new Date(search.match_count_checked_at).toLocaleString()}.` : "Matching count is unavailable until a reliable source count is returned."
							})
						] })
					}, search.id);
				})
			}) : null
		]
	});
}
//#endregion
export { SavedPage as component };
