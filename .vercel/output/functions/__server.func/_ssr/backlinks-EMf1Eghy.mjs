import { o as __toESM } from "../_runtime.mjs";
import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { t as PageShell } from "./PageShell-Bo6JPlxi.mjs";
import { t as supabase } from "./client-ThZTvqCV.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { t as AdminGate } from "./admin-D0Pt6q-A.mjs";
import { t as Button } from "./Button-CPGp28X8.mjs";
import { O as Plus, S as Save, T as RefreshCw, lt as ExternalLink } from "../_libs/lucide-react.mjs";
import { r as localApi } from "./api-gSiEXmg5.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/backlinks-EMf1Eghy.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var emptyForm = {
	domain: "",
	domainUrl: "https://",
	category: "Real estate publication",
	targetPage: "",
	contactName: "",
	contactEmail: "",
	authorityMetric: "",
	anchorText: "",
	guestPost: false
};
var statuses = [
	"prospect",
	"drafted",
	"sent",
	"responded",
	"acquired",
	"declined",
	"closed"
];
var inputClass = "min-h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground";
async function adminApi(path, init = {}) {
	const { data } = await supabase.auth.getSession();
	const headers = {};
	new Headers(init.headers).forEach((value, key) => {
		headers[key] = value;
	});
	if (data.session?.access_token) headers["Authorization"] = `Bearer ${data.session.access_token}`;
	return localApi(path, {
		...init,
		headers
	});
}
function BacklinksDashboard() {
	const [items, setItems] = (0, import_react.useState)([]);
	const [summary, setSummary] = (0, import_react.useState)(null);
	const [form, setForm] = (0, import_react.useState)(emptyForm);
	const [filter, setFilter] = (0, import_react.useState)("");
	const [message, setMessage] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [google, setGoogle] = (0, import_react.useState)(null);
	const load = (0, import_react.useCallback)(async () => {
		setBusy(true);
		try {
			const body = await adminApi("/api/admin/backlinks", { cache: "no-store" });
			setItems(body.items ?? []);
			setSummary(body.summary ?? null);
			setMessage("");
		} catch (error) {
			setMessage(error instanceof Error ? error.message : "Could not load records.");
		} finally {
			setBusy(false);
		}
	}, []);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	(0, import_react.useEffect)(() => {
		adminApi("/api/admin/backlinks/analytics", { cache: "no-store" }).then(setGoogle).catch((error) => setGoogle({ error: error instanceof Error ? error.message : "Google reports unavailable." }));
	}, []);
	const visible = (0, import_react.useMemo)(() => items.filter((item) => `${item.domain} ${item.category} ${item.targetPage ?? ""} ${item.outreachStatus}`.toLowerCase().includes(filter.toLowerCase())), [items, filter]);
	async function update(id, patch) {
		await adminApi(`/api/admin/backlinks/${encodeURIComponent(id)}`, {
			method: "PATCH",
			body: JSON.stringify(patch)
		});
		await load();
	}
	async function create(event) {
		event.preventDefault();
		setMessage("");
		const authority = Number(form.authorityMetric);
		const payload = {
			...form,
			authorityMetric: form.authorityMetric ? authority : void 0
		};
		delete payload.authorityMetric;
		if (form.authorityMetric) Object.assign(payload, { authorityMetric: authority });
		try {
			await adminApi("/api/admin/backlinks", {
				method: "POST",
				body: JSON.stringify(payload)
			});
		} catch (error) {
			setMessage(error instanceof Error ? error.message : "Could not save prospect.");
			return;
		}
		setForm(emptyForm);
		setMessage("Prospect saved.");
		await load();
	}
	async function draftOutreach(item) {
		const contact = item.contactName?.trim() || "there";
		const city = item.targetPage?.split("/").filter(Boolean).at(-1)?.replaceAll("-", " ") || "our US real estate resources";
		const draft = `Subject: Resource for your readers interested in ${city}\n\nHi ${contact},\n\nI found your work at ${item.domain} and thought this resource may help readers researching ${city}: ${item.targetPage || "[target Rylestate page]"}.\n\nRylestate maintains current US property and rental listings and is developing location-specific market resources. If it fits your editorial guidelines, would you consider referencing it? I’m happy to share the methodology or supporting data.\n\nThanks,\nRylestate`;
		await update(item.id, {
			outreachDraft: draft,
			outreachStatus: "drafted"
		});
	}
	async function remove(item) {
		if (!window.confirm(`Delete the prospect record for ${item.domain}?`)) return;
		try {
			await adminApi(`/api/admin/backlinks/${encodeURIComponent(item.id)}`, { method: "DELETE" });
			await load();
		} catch (error) {
			setMessage(error instanceof Error ? error.message : "Could not delete prospect.");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageShell, {
		title: "Backlink outreach",
		description: "Manage relevant editorial prospects, draft personalized outreach, record placements, and track follow-ups. No email is sent automatically.",
		children: [
			summary ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					["Prospects", summary.prospects],
					["Outreach active", summary.outreachActive],
					["Backlinks acquired", summary.acquired],
					["Acquired this month", summary.acquiredThisMonth],
					["Follow-ups due", summary.followUpsDue],
					["Verification needed", summary.verificationNeeded]
				].map(([label, value]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-border bg-card p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-2xl font-semibold",
						children: value
					})]
				}, label))
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mb-8 rounded-2xl border border-border bg-card p-5 md:p-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-semibold",
						children: "Monthly organic and referral report"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted-foreground",
						children: google?.dateRange ? `${google.dateRange.startDate} – ${google.dateRange.endDate}` : "Previous calendar month"
					}),
					!google ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-sm text-muted-foreground",
						children: "Loading Google Search Console and Analytics 4 reports…"
					}) : google.message || google.error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-sm text-muted-foreground",
						children: google.message || google.error
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 grid gap-6 md:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-medium",
							children: "Google Search Console"
						}), google.searchConsoleAvailable ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-sm text-muted-foreground",
							children: [
								(google.searchConsole?.rows ?? []).reduce((sum, row) => sum + Number(row.clicks?.value ?? 0), 0).toLocaleString(),
								" clicks · ",
								(google.searchConsole?.rows ?? []).reduce((sum, row) => sum + Number(row.impressions?.value ?? 0), 0).toLocaleString(),
								" impressions across reported pages"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-2 space-y-1 text-xs text-muted-foreground",
							children: google.searchConsole?.rows?.slice(0, 5).map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "break-all",
								children: [
									row.keys?.[0],
									" · ",
									row.clicks?.value ?? 0,
									" clicks"
								]
							}, row.keys?.[0]))
						})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted-foreground",
							children: "Not connected or access has not been granted."
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-medium",
							children: "GA4 referral traffic"
						}), google.analyticsAvailable ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-sm text-muted-foreground",
							children: [
								(google.analytics?.rows ?? []).reduce((sum, row) => sum + Number(row.metricValues?.[0]?.value ?? 0), 0).toLocaleString(),
								" sessions · ",
								(google.analytics?.rows ?? []).reduce((sum, row) => sum + Number(row.metricValues?.[1]?.value ?? 0), 0).toLocaleString(),
								" active users"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-2 space-y-1 text-xs text-muted-foreground",
							children: google.analytics?.rows?.slice(0, 8).map((row, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "break-all",
								children: [
									row.dimensionValues?.[0]?.value,
									" → ",
									row.dimensionValues?.[1]?.value,
									" · ",
									row.metricValues?.[0]?.value ?? 0,
									" sessions"
								]
							}, `${row.dimensionValues?.[0]?.value}-${row.dimensionValues?.[1]?.value}-${i}`))
						})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted-foreground",
							children: "Not connected or access has not been granted."
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 text-xs text-muted-foreground",
						children: "Google reporting requires server-only service account credentials and read access to the configured properties. Backlink verification and outreach status remain manually recorded."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mb-8 rounded-2xl border border-border bg-card p-5 md:p-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-semibold",
						children: "Add a prospect"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-4 mt-1 text-sm text-muted-foreground",
						children: "Prioritize relevant sites with real audiences. Store only public business contact details."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: (event) => void create(event),
						className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Domain (example.com)",
								value: form.domain,
								onChange: (e) => setForm({
									...form,
									domain: e.target.value
								}),
								required: true
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Website URL (HTTPS)",
								type: "url",
								value: form.domainUrl,
								onChange: (e) => setForm({
									...form,
									domainUrl: e.target.value
								}),
								required: true
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Category",
								value: form.category,
								onChange: (e) => setForm({
									...form,
									category: e.target.value
								}),
								required: true
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Target Rylestate page",
								value: form.targetPage,
								onChange: (e) => setForm({
									...form,
									targetPage: e.target.value
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Contact name",
								value: form.contactName,
								onChange: (e) => setForm({
									...form,
									contactName: e.target.value
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Contact email",
								type: "email",
								value: form.contactEmail,
								onChange: (e) => setForm({
									...form,
									contactEmail: e.target.value
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Authority score (optional, 0–100)",
								type: "number",
								min: "0",
								max: "100",
								value: form.authorityMetric,
								onChange: (e) => setForm({
									...form,
									authorityMetric: e.target.value
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Suggested natural anchor",
								value: form.anchorText,
								onChange: (e) => setForm({
									...form,
									anchorText: e.target.value
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-2 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: form.guestPost,
									onChange: (e) => setForm({
										...form,
										guestPost: e.target.checked
									})
								}), "Guest-post opportunity"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "sm:col-span-2 lg:col-span-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									type: "submit",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), " Save prospect"]
								})
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4 flex flex-wrap gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: `${inputClass} max-w-sm`,
					placeholder: "Filter by domain, category, page, status",
					value: filter,
					onChange: (e) => setFilter(e.target.value)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					onClick: () => void load(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4" }), " Refresh"]
				})]
			}),
			message ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "mb-4 text-sm text-muted-foreground",
				children: message
			}) : null,
			busy && !items.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Loading opportunities…"
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-4",
				children: visible.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "rounded-2xl border border-border bg-card p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-start justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: item.domainUrl,
									target: "_blank",
									rel: "noreferrer noopener",
									className: "inline-flex items-center gap-1 font-semibold hover:text-primary-light",
									children: [item.domain, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-3.5 w-3.5" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 text-sm text-muted-foreground",
									children: [
										item.category,
										item.authorityMetric != null ? ` · authority score ${item.authorityMetric}` : "",
										item.guestPost ? " · guest post" : ""
									]
								}),
								item.targetPage ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 break-all text-xs text-muted-foreground",
									children: ["Target: ", item.targetPage]
								}) : null
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									className: `${inputClass} w-36`,
									value: item.outreachStatus,
									onChange: (e) => void update(item.id, { outreachStatus: e.target.value }).catch((error) => setMessage(error.message)),
									children: statuses.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: s,
										children: s
									}, s))
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "text-sm text-destructive hover:underline",
									onClick: () => void remove(item),
									children: "Delete"
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									"aria-label": "Backlink URL",
									className: inputClass,
									placeholder: "Acquired backlink URL",
									value: item.backlinkUrl ?? "",
									onChange: (e) => setItems((all) => all.map((x) => x.id === item.id ? {
										...x,
										backlinkUrl: e.target.value
									} : x)),
									onBlur: (e) => void update(item.id, { backlinkUrl: e.target.value }).catch((error) => setMessage(error.message))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									"aria-label": "Anchor text",
									className: inputClass,
									placeholder: "Anchor text",
									value: item.anchorText ?? "",
									onChange: (e) => setItems((all) => all.map((x) => x.id === item.id ? {
										...x,
										anchorText: e.target.value
									} : x)),
									onBlur: (e) => void update(item.id, { anchorText: e.target.value }).catch((error) => setMessage(error.message))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									"aria-label": "Link type",
									className: inputClass,
									value: item.linkType,
									onChange: (e) => void update(item.id, { linkType: e.target.value }).catch((error) => setMessage(error.message)),
									children: [
										"unknown",
										"dofollow",
										"nofollow",
										"sponsored"
									].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: t }, t))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									"aria-label": "Verification status",
									className: inputClass,
									value: item.verificationStatus,
									onChange: (e) => void update(item.id, {
										verificationStatus: e.target.value,
										verifiedAt: (/* @__PURE__ */ new Date()).toISOString()
									}).catch((error) => setMessage(error.message)),
									children: [
										"not_checked",
										"verified",
										"missing",
										"redirected",
										"changed"
									].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: t }, t))
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 grid gap-3 sm:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-xs text-muted-foreground",
								children: ["Schedule follow-up", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "datetime-local",
									className: `${inputClass} mt-1`,
									value: item.followUpAt ? new Date(item.followUpAt).toISOString().slice(0, 16) : "",
									onChange: (e) => void update(item.id, { followUpAt: e.target.value ? new Date(e.target.value).toISOString() : "" }).catch((error) => setMessage(error.message))
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-xs text-muted-foreground",
								children: ["Acquired date", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "date",
									className: `${inputClass} mt-1`,
									value: item.acquiredAt ? new Date(item.acquiredAt).toISOString().slice(0, 10) : "",
									onChange: (e) => void update(item.id, { acquiredAt: e.target.value ? new Date(e.target.value).toISOString() : "" }).catch((error) => setMessage(error.message))
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 flex flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "outline",
								size: "sm",
								onClick: () => void draftOutreach(item).catch((error) => setMessage(error.message)),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "h-4 w-4" }), " Draft outreach"]
							}), item.contactEmail ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								className: "inline-flex min-h-9 items-center rounded-md border border-border px-3 text-sm hover:bg-elevated",
								href: `mailto:${encodeURIComponent(item.contactEmail)}?subject=${encodeURIComponent(`Editorial resource for ${item.domain}`)}&body=${encodeURIComponent(item.outreachDraft ?? "")}`,
								children: "Open in email app"
							}) : null]
						}),
						item.outreachDraft ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
							className: "mt-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
								className: "cursor-pointer text-sm font-medium",
								children: "Outreach draft"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								className: `${inputClass} mt-2 min-h-40 py-3`,
								value: item.outreachDraft,
								onChange: (e) => setItems((all) => all.map((x) => x.id === item.id ? {
									...x,
									outreachDraft: e.target.value
								} : x)),
								onBlur: (e) => void update(item.id, { outreachDraft: e.target.value }).catch((error) => setMessage(error.message))
							})]
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							"aria-label": "Notes",
							className: `${inputClass} mt-3 min-h-20 py-3`,
							placeholder: "Research notes, replies, or verification details",
							value: item.notes ?? "",
							onChange: (e) => setItems((all) => all.map((x) => x.id === item.id ? {
								...x,
								notes: e.target.value
							} : x)),
							onBlur: (e) => void update(item.id, { notes: e.target.value }).catch((error) => setMessage(error.message))
						})
					]
				}, item.id))
			}),
			!busy && !visible.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-xl border border-border p-8 text-center text-sm text-muted-foreground",
				children: "No backlink opportunities match this view."
			}) : null
		]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminGate, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BacklinksDashboard, {}) });
//#endregion
export { SplitComponent as component };
