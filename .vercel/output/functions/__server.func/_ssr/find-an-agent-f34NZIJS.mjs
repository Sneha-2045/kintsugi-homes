import { o as __toESM } from "../_runtime.mjs";
import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { B as MapPin, Rt as ArrowRight, a as Users, f as Star, h as SlidersHorizontal, s as Trophy, y as Search } from "../_libs/lucide-react.mjs";
import { t as Route } from "./find-an-agent-BXx5Edz6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/find-an-agent-f34NZIJS.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var AGENT_CACHE_TTL = 864e5;
function readAgentCache(key) {
	try {
		const cached = window.localStorage.getItem(key);
		if (!cached) return void 0;
		const parsed = JSON.parse(cached);
		if (!parsed.savedAt || Date.now() - parsed.savedAt > AGENT_CACHE_TTL || !Array.isArray(parsed.data?.agents)) {
			window.localStorage.removeItem(key);
			return;
		}
		return parsed.data;
	} catch {
		return;
	}
}
function FindAnAgentPage() {
	const initialSearch = Route.useSearch();
	const [page, setPage] = (0, import_react.useState)(1);
	const [data, setData] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [error, setError] = (0, import_react.useState)("");
	const [locationInput, setLocationInput] = (0, import_react.useState)(initialSearch.location ?? "");
	const [queryInput, setQueryInput] = (0, import_react.useState)(initialSearch.q ?? "");
	const [location, setLocation] = (0, import_react.useState)(initialSearch.location ?? "");
	const [query, setQuery] = (0, import_react.useState)(initialSearch.q ?? "");
	const [sortBy, setSortBy] = (0, import_react.useState)("sales");
	const [retryCount, setRetryCount] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		const controller = new AbortController();
		const search = new URLSearchParams({
			page: String(page),
			limit: "24",
			sortBy,
			sortOrder: "desc"
		});
		if (location) search.set("location", location);
		if (query) search.set("q", query);
		const cacheKey = `rylestate-agents-v2:${search.toString()}`;
		const cached = readAgentCache(cacheKey);
		let timedOut = false;
		if (cached) {
			setData(cached);
			setLoading(false);
		} else {
			setData(null);
			setLoading(true);
		}
		setError("");
		const timeoutId = window.setTimeout(() => {
			timedOut = true;
			controller.abort();
		}, 45e3);
		fetch(`/api/agents?${search.toString()}`, { signal: controller.signal }).then(async (response) => {
			if (!response.ok) {
				const payload = await response.json().catch(() => ({}));
				throw new Error(payload.error || "Agent search is temporarily unavailable.");
			}
			return response.json();
		}).then((result) => {
			setData(result);
			try {
				window.localStorage.setItem(cacheKey, JSON.stringify({
					savedAt: Date.now(),
					data: result
				}));
			} catch {}
		}).catch((reason) => {
			if (controller.signal.aborted && !timedOut) return;
			if (cached) return;
			if (timedOut) {
				setError("The agent directory is taking longer than usual to respond.");
				return;
			}
			setError(reason instanceof Error ? reason.message : "Agent search is temporarily unavailable.");
			setData(null);
		}).finally(() => {
			window.clearTimeout(timeoutId);
			if (!controller.signal.aborted || timedOut) setLoading(false);
		});
		return () => {
			window.clearTimeout(timeoutId);
			controller.abort();
		};
	}, [
		page,
		location,
		query,
		sortBy,
		retryCount
	]);
	const submitSearch = (event) => {
		event.preventDefault();
		setPage(1);
		setLocation(locationInput.trim());
		setQuery(queryInput.trim());
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background pb-20",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "relative isolate overflow-hidden border-b border-border bg-[#081526] text-white",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				"aria-hidden": "true",
				className: "absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_80%_10%,rgba(45,121,235,.34),transparent_42%),radial-gradient(ellipse_at_8%_100%,rgba(23,171,151,.16),transparent_45%)]"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "container-page py-12 md:py-16",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "inline-flex items-center gap-2 rounded-full border border-blue-200/20 bg-blue-200/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-blue-200",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, {
							className: "h-4 w-4",
							"aria-hidden": "true"
						}), " Agent directory · ranked by sales"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-4 max-w-3xl text-4xl font-bold tracking-tight md:text-6xl",
						children: "Find an agent who knows your market."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 max-w-2xl text-base leading-7 text-slate-300 md:text-lg",
						children: "Compare recent sales, client ratings, brokerages, and price ranges to find the right local fit for your next move."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: submitSearch,
						className: "mt-8 grid max-w-5xl gap-3 rounded-2xl border border-white/10 bg-slate-950/55 p-3 shadow-2xl shadow-black/20 md:grid-cols-[1fr_1fr_auto]",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex min-h-12 items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, {
										className: "h-5 w-5 shrink-0 text-blue-300",
										"aria-hidden": "true"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "sr-only",
										children: "City, state, or ZIP"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: locationInput,
										onChange: (event) => setLocationInput(event.target.value),
										placeholder: "City, state, or ZIP",
										className: "w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-400"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex min-h-12 items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
										className: "h-5 w-5 shrink-0 text-blue-300",
										"aria-hidden": "true"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "sr-only",
										children: "Agent name or brokerage"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: queryInput,
										onChange: (event) => setQueryInput(event.target.value),
										placeholder: "Agent name or brokerage",
										className: "w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-400"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "submit",
								className: "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-500 px-5 text-sm font-bold text-white transition hover:bg-blue-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-200",
								children: ["Search agents ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {
									className: "h-4 w-4",
									"aria-hidden": "true"
								})]
							})
						]
					})
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "container-page py-9",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col justify-between gap-5 sm:flex-row sm:items-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-2xl font-bold text-foreground",
						children: "Real estate agents"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted-foreground",
						children: loading ? "Loading agents from the directory…" : `${(data?.total ?? 0).toLocaleString()} agents · sorted by ${sortBy === "sales" ? "reported sales" : "rating and reviews"}`
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm text-muted-foreground",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, {
								className: "h-4 w-4 text-primary-light",
								"aria-hidden": "true"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "sr-only",
								children: "Sort agents"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: sortBy,
								onChange: (event) => {
									setSortBy(event.target.value === "rating" ? "rating" : "sales");
									setPage(1);
								},
								className: "bg-transparent font-semibold text-foreground outline-none",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "sales",
									children: "Most sales"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "rating",
									children: "Top rated"
								})]
							})
						]
					})]
				}),
				error ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: "alert",
					className: "mt-7 flex flex-col gap-4 rounded-xl border border-destructive/30 bg-destructive/10 p-5 text-sm text-foreground sm:flex-row sm:items-center sm:justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: error }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setRetryCount((count) => count + 1),
						className: "inline-flex min-h-10 shrink-0 items-center justify-center rounded-lg bg-primary px-4 font-semibold text-primary-foreground transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
						children: "Try again"
					})]
				}) : null,
				loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "status",
					className: "mt-7 rounded-xl border border-border bg-card p-8 text-center text-muted-foreground",
					children: "Loading agent records…"
				}) : null,
				!loading && !error && data?.agents.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-7 rounded-xl border border-border bg-card p-10 text-center text-muted-foreground",
					children: "No agents are currently available in the directory."
				}) : null,
				!loading && !error && data?.agents.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-7 grid gap-5 lg:grid-cols-2",
					children: data.agents.map((agent) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "group flex min-h-52 flex-col gap-5 rounded-2xl border border-border bg-card p-5 shadow-card transition hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-elevated sm:flex-row sm:items-center sm:p-6",
						children: [agent.profileImage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: agent.profileImage,
							alt: `${agent.name} headshot`,
							loading: "lazy",
							className: "h-28 w-28 shrink-0 rounded-full border border-border bg-elevated object-cover"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							"aria-label": `${agent.name} profile image unavailable`,
							className: "grid h-28 w-28 shrink-0 place-items-center rounded-full border border-primary/20 bg-primary/10 font-display text-3xl font-bold text-primary-light",
							children: agent.name.split(" ").map((part) => part[0]).slice(0, 2).join("")
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-start justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "text-xl font-bold text-foreground",
											children: agent.name
										}),
										agent.brokerage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 text-sm text-muted-foreground",
											children: agent.brokerage
										}) : null,
										(agent.city || agent.state || agent.zipCode) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-1 inline-flex items-center gap-1.5 text-sm text-muted-foreground",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, {
												className: "h-3.5 w-3.5 text-primary-light",
												"aria-hidden": "true"
											}), [
												agent.city,
												agent.state,
												agent.zipCode
											].filter(Boolean).join(", ")]
										})
									] }), agent.rating !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1 whitespace-nowrap text-sm font-semibold text-foreground",
										children: [
											agent.rating.toFixed(1),
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, {
												className: "h-4 w-4 fill-primary text-primary",
												"aria-hidden": "true"
											}),
											agent.reviewCount !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-normal text-muted-foreground",
												children: [
													"(",
													agent.reviewCount,
													")"
												]
											}) : null
										]
									}) : null]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-4 grid grid-cols-2 gap-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-xl bg-elevated p-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
												className: "block text-lg font-extrabold text-foreground",
												children: agent.salesLast12Months?.toLocaleString() ?? "—"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs text-muted-foreground",
												children: "sales last 12 months"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-xl bg-elevated p-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
												className: "block truncate text-base font-bold text-foreground",
												children: agent.salesPriceRange ?? "Varies"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs text-muted-foreground",
												children: "reported price range"
											})]
										}),
										agent.salesInSelectedCity !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "col-span-2 rounded-xl bg-elevated p-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
												className: "text-foreground",
												children: agent.salesInSelectedCity.toLocaleString()
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs text-muted-foreground",
												children: " sales in this market"
											})]
										}) : null
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: agent.zillowProfileUrl,
									target: "_blank",
									rel: "noreferrer",
									className: "mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary-light hover:text-foreground",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, {
											className: "h-4 w-4",
											"aria-hidden": "true"
										}),
										" View profile",
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											"aria-hidden": "true",
											children: "↗"
										})
									]
								})
							]
						})]
					}, agent.id))
				}) : null,
				data && data.totalPages > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
					"aria-label": "Agent result pages",
					className: "mt-8 flex items-center justify-center gap-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: page <= 1 || loading,
							onClick: () => setPage((current) => current - 1),
							className: "rounded-lg border border-border px-4 py-2 text-sm font-semibold text-foreground disabled:opacity-40",
							children: "Previous"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-sm text-muted-foreground",
							children: [
								"Page ",
								page,
								" of ",
								data.totalPages
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: page >= data.totalPages || loading,
							onClick: () => setPage((current) => current + 1),
							className: "rounded-lg border border-border px-4 py-2 text-sm font-semibold text-foreground disabled:opacity-40",
							children: "Next"
						})
					]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-8 text-xs text-muted-foreground",
					children: "Agent information may change. Confirm current details with the agent before making a decision."
				})
			]
		})]
	});
}
//#endregion
export { FindAnAgentPage as component };
