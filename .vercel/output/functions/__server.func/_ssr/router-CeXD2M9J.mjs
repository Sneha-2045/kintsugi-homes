import { o as __toESM } from "../_runtime.mjs";
import { i as require_jsx_runtime, n as QueryClientProvider } from "../_libs/react+tanstack__react-query.mjs";
import { t as createClient } from "../_libs/supabase__supabase-js.mjs";
import { t as supabase } from "./client-ThZTvqCV.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { S as useRouter, _ as lazyRouteComponent, b as Link, d as Scripts, f as HeadContent, g as Outlet, h as createRouter, p as useRouterState, q as redirect, v as createFileRoute, y as createRootRouteWithContext } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as QueryClient } from "../_libs/tanstack__query-core.mjs";
import { n as Route$41 } from "./admin-D0Pt6q-A.mjs";
import { t as Route$42 } from "../_id-BplOELpo.mjs";
import { t as Button } from "./Button-CPGp28X8.mjs";
import { B as MapPin, Et as Bookmark, G as LoaderCircle, I as MessageCircle, K as Linkedin, L as Menu, Lt as ArrowUpRight, P as Moon, V as LogOut, c as Trash2, gt as ChevronUp, j as Phone, m as Sparkles, n as X, nt as GitCompareArrows, o as UserRound, t as Youtube, u as Sun, v as Send } from "../_libs/lucide-react.mjs";
import { n as tranchiProperties, r as usListings, t as apifyForeclosures } from "./tranchi-properties-BBxbNZmr.mjs";
import { i as PropertyComparisonProvider } from "./PropertyComparison-DpgT1atF.mjs";
import { s as properties } from "./properties-DbiSiJnm.mjs";
import { n as title$2, t as description$1 } from "./careers-GWckaPNu.mjs";
import { t as canonicalLink } from "./seo-wwYcy39D.mjs";
import { t as Route$43 } from "./category._slug-D6TxSaOT.mjs";
import { t as require_mongoose } from "../_libs/mongoose+mpath+mquery+sift.mjs";
import { a as PropertyModel, d as safeMongoError, i as CareerApplication, l as User, n as AuthSession, o as RealEstateAgent, r as BacklinkOpportunity, t as AgentSyncLog, u as connectMongo } from "./mongo-CrqWhViK.mjs";
import { a as literalType, c as stringType, i as enumType, l as unionType, n as booleanType, o as numberType, r as coerce, s as objectType, t as arrayType } from "../_libs/zod.mjs";
import { n as getIntelligencePropertyDetail, t as getIntelligenceInventoryPage } from "./property-service-CvL8TLFP.mjs";
import { t as ApifyClient } from "../_libs/apify-client+[...].mjs";
import { c as stateNames, i as getApifyRentals, n as getApifyRentalCities, o as requestApifyRentalsByLocation, s as stateCodes, t as getApifyRentalById } from "./us-states-BxZD4mdC.mjs";
import { n as useAuth, t as AuthProvider } from "./AuthProvider-6-5gizdO.mjs";
import { t as Route$44 } from "./find-an-agent-BXx5Edz6.mjs";
import { t as description$2 } from "./japan-properties-BNGCoACL.mjs";
import { t as Route$45 } from "./map-B5g8Qayj.mjs";
import { t as Route$46 } from "./properties-DAjuBLR2.mjs";
import { t as Route$47 } from "./rental-market-report-B4SdWD0Y.mjs";
import { t as Route$48 } from "./search-BX7Hg1Mo.mjs";
import { t as Route$49 } from "./sitemap-BdssK0IL.mjs";
import { t as Route$50 } from "./us-properties-DuMmPo_Z.mjs";
import { t as Route$51 } from "./payment.success-DhaML7LW.mjs";
import { t as Route$52 } from "./prefecture._slug-IIKuQuw9.mjs";
import { t as Route$53 } from "./properties._id-1QSX89S_.mjs";
import { t as Route$54 } from "./properties.search-6icu6FVt.mjs";
import { t as Route$55 } from "./property-intelligence._id-BtAfki3q.mjs";
import { t as Route$56 } from "./property._id-C8PMxMcu.mjs";
import { t as Route$57 } from "./region._slug-BbAVzUk-.mjs";
import { t as Route$58 } from "./rentals._id-B7PdIZoB.mjs";
import { t as Route$59 } from "./real-estate._state._city-BUztlLbF.mjs";
import { t as bcryptjs_default } from "../_libs/bcryptjs.mjs";
import { t as require_express } from "../_libs/express+[...].mjs";
import { t as require_jsonwebtoken } from "../_libs/jsonwebtoken+[...].mjs";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { Buffer as Buffer$1 } from "node:buffer";
//#region node_modules/.nitro/vite/services/ssr/assets/router-CeXD2M9J.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var import_mongoose = /* @__PURE__ */ __toESM(require_mongoose());
var import_express = require_express();
var import_jsonwebtoken = /* @__PURE__ */ __toESM(require_jsonwebtoken());
function isNewSupabaseApiKey(value) {
	return value.startsWith("sb_publishable_") || value.startsWith("sb_secret_");
}
function createSupabaseFetch(supabaseKey) {
	return (input, init) => {
		const headers = new Headers(typeof Request !== "undefined" && input instanceof Request ? input.headers : void 0);
		if (init?.headers) new Headers(init.headers).forEach((value, key) => headers.set(key, value));
		if (isNewSupabaseApiKey(supabaseKey) && headers.get("Authorization") === `Bearer ${supabaseKey}`) headers.delete("Authorization");
		headers.set("apikey", supabaseKey);
		return fetch(input, {
			...init,
			headers
		});
	};
}
function createSupabaseAdminClient() {
	const SUPABASE_URL = process.env["SUPABASE_URL"];
	const SUPABASE_SERVICE_ROLE_KEY = process.env["SUPABASE_SERVICE_ROLE_KEY"];
	if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
		const message = `Missing Supabase environment variable(s): ${[...!SUPABASE_URL ? ["SUPABASE_URL"] : [], ...!SUPABASE_SERVICE_ROLE_KEY ? ["SUPABASE_SERVICE_ROLE_KEY"] : []].join(", ")}. Connect Supabase in Lovable Cloud.`;
		console.error(`[Supabase] ${message}`);
		throw new Error(message);
	}
	return createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
		global: { fetch: createSupabaseFetch(SUPABASE_SERVICE_ROLE_KEY) },
		auth: {
			storage: void 0,
			persistSession: false,
			autoRefreshToken: false
		}
	});
}
var _supabaseAdmin;
var supabaseAdmin = new Proxy({}, { get(_, prop, receiver) {
	if (!_supabaseAdmin) _supabaseAdmin = createSupabaseAdminClient();
	return Reflect.get(_supabaseAdmin, prop, receiver);
} });
var styles_default = "/assets/styles-C5Nk0AmK.css";
function reportLovableError(error, context = {}) {
	if (typeof window === "undefined") return;
	window.__lovableEvents?.captureException?.(error, {
		source: "react_error_boundary",
		route: window.location.pathname,
		...context
	}, {
		mechanism: "react_error_boundary",
		handled: false,
		severity: "error"
	});
	const message = error instanceof Response ? `Response ${error.status}${error.url ? ` at ${error.url}` : ""}` : error instanceof Error ? error.message : String(error);
	const stack = error instanceof Error ? error.stack : void 0;
	window.__lovableReportRuntimeError?.({
		message,
		...stack !== void 0 && { stack },
		filename: window.location.pathname
	});
}
function BrandMark({ className = "" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src: "/rylestate-logo-blue-black.png",
		alt: "Rylestate.com",
		className: `rounded-md bg-white p-1 ${className}`,
		width: 640,
		height: 200
	});
}
function applyTheme(theme) {
	const root = document.documentElement;
	root.dataset["theme"] = theme;
	root.classList.toggle("dark", theme === "dark");
	root.style.colorScheme = theme;
	root.classList.add("theme-transition");
	try {
		localStorage.setItem("rylestate-theme", theme);
	} catch {}
	window.setTimeout(() => root.classList.remove("theme-transition"), 320);
}
function ThemeToggle() {
	const [theme, setTheme] = (0, import_react.useState)("dark");
	(0, import_react.useEffect)(() => {
		setTheme(document.documentElement.dataset["theme"] === "light" ? "light" : "dark");
	}, []);
	const nextTheme = theme === "dark" ? "light" : "dark";
	const label = `Switch to ${nextTheme === "light" ? "Light" : "Dark"} Mode`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick: () => {
			applyTheme(nextTheme);
			setTheme(nextTheme);
		},
		"aria-label": label,
		title: label,
		"aria-pressed": theme === "light",
		className: "grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-border bg-elevated text-foreground transition-colors hover:border-primary/50 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
		children: [theme === "dark" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sun, {
			className: "theme-toggle-icon h-4.5 w-4.5",
			"aria-hidden": "true"
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Moon, {
			className: "theme-toggle-icon h-4.5 w-4.5",
			"aria-hidden": "true"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "sr-only",
			children: label
		})]
	});
}
var navItems = [
	{
		label: "US Properties",
		to: "/us-properties",
		icon: "🇺🇸"
	},
	{
		label: "MLS Listings",
		to: "/properties"
	},
	{
		label: "Property Intelligence",
		to: "/property-intelligence"
	},
	{
		label: "Live Intelligence",
		to: "/live-intelligence"
	},
	{
		label: "Japan Properties",
		to: "/japan-properties",
		icon: "🇯🇵"
	},
	{
		label: "Search",
		to: "/search"
	},
	{
		label: "Find an Agent",
		to: "/find-an-agent"
	},
	{
		label: "Map",
		to: "/map"
	},
	{
		label: "Articles",
		to: "/articles"
	},
	{
		label: "Saved Searches",
		to: "/saved"
	},
	{
		label: "Saved Properties",
		to: "/saved-properties"
	},
	{
		label: "Compare",
		to: "/compare"
	},
	{
		label: "Pricing",
		to: "/pricing"
	},
	{
		label: "Rent Rewards",
		to: "/rent-rewards"
	},
	{
		label: "Careers",
		to: "/careers"
	},
	{
		label: "Consult",
		to: "/consult"
	}
];
var primaryNavItems = [
	{
		label: "Buy",
		href: "/us-properties"
	},
	{
		label: "Foreclosure",
		href: "/us-properties?category=Foreclosure%20Sale"
	},
	{
		label: "Auctions",
		href: "/us-properties?category=Auction"
	},
	{
		label: "Investment",
		href: "/us-properties?category=Investment"
	},
	{
		label: "Explore markets",
		href: "/map"
	},
	{
		label: "Live Intelligence",
		href: "/live-intelligence"
	},
	{
		label: "Careers",
		href: "/careers"
	}
];
function Brand() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/",
		className: "flex shrink-0 items-center leading-none",
		"aria-label": "Rylestate.com — home",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandMark, { className: "h-auto w-28 min-[360px]:w-32 sm:w-40 md:w-48" })
	});
}
function Navbar() {
	const [open, setOpen] = (0, import_react.useState)(false);
	const { user, logout } = useAuth();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
		className: "sticky top-0 z-50 w-full border-b border-border bg-surface/95 backdrop-blur",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
			"aria-label": "Main",
			className: "container-page flex h-16 min-w-0 items-center gap-2 py-2 sm:h-18 sm:gap-4 sm:py-3 xl:gap-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Brand, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "hidden flex-1 items-center justify-center gap-1 2xl:flex",
					children: primaryNavItems.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: item.href,
						className: "rounded-lg px-3 py-2 text-sm font-semibold text-muted-foreground transition-all hover:bg-elevated hover:text-foreground",
						children: item.label
					}) }, item.href))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/live-intelligence",
					className: "hidden rounded-lg px-3 py-2 text-sm font-semibold text-muted-foreground transition-all hover:bg-elevated hover:text-foreground xl:inline-flex 2xl:hidden",
					activeProps: { className: "!bg-elevated !text-foreground" },
					children: "Live Intelligence"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/careers",
					className: "hidden rounded-lg px-3 py-2 text-sm font-semibold text-muted-foreground transition-all hover:bg-elevated hover:text-foreground xl:inline-flex 2xl:hidden",
					activeProps: { className: "!bg-elevated !text-foreground" },
					children: "Careers"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ml-auto hidden items-center gap-3 2xl:flex",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: "tel:+18886933908",
							className: "inline-flex items-center gap-2 rounded-md px-2 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-elevated",
							"aria-label": "Call +1 (888) 693-3908",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, {
								className: "h-4 w-4",
								"aria-hidden": "true"
							}), "Call (888) 693-3908"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThemeToggle, {}),
						user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/dashboard",
							className: "inline-flex items-center gap-2 px-2 text-[15px] font-medium text-muted-foreground transition-colors hover:text-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserRound, { className: "h-4 w-4" }), user.displayName ?? "Dashboard"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => void logout(),
							className: "inline-flex items-center gap-2 px-2 text-sm font-medium text-muted-foreground hover:text-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "h-4 w-4" }), "Log out"]
						})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/login",
							className: "px-2 text-[15px] font-medium text-muted-foreground transition-colors hover:text-foreground",
							children: "Log in"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							size: "md",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/signup",
								children: "Start Free Trial"
							})
						})] })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ml-auto flex items-center gap-2 2xl:hidden",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThemeToggle, {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: "tel:+18886933908",
							className: "inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 text-sm font-semibold text-foreground hover:bg-elevated",
							"aria-label": "Call +1 (888) 693-3908",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, {
									className: "h-4 w-4",
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "hidden min-[360px]:inline md:hidden",
									children: "Call"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "hidden md:inline",
									children: "(888) 693-3908"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							size: "sm",
							className: "hidden sm:inline-flex",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: user ? "/dashboard" : "/signup",
								children: user ? "Dashboard" : "Free Trial"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": open ? "Close menu" : "Open menu",
							"aria-expanded": open,
							onClick: () => setOpen((v) => !v),
							className: "grid h-11 w-11 place-items-center rounded-md border border-border text-foreground",
							children: open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-5 w-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, { className: "h-5 w-5" })
						})
					]
				})
			]
		}), open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "border-t border-border bg-surface 2xl:hidden",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "container-page flex flex-col py-3",
				children: [[...navItems, ...user ? [{
					label: "My Dashboard",
					to: "/dashboard"
				}, {
					label: "Profile Settings",
					to: "/profile"
				}] : [{
					label: "Log in",
					to: "/login"
				}, {
					label: "Sign up",
					to: "/signup"
				}]].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: item.to,
					onClick: () => setOpen(false),
					className: "block rounded-md px-2 py-3 text-base font-medium text-muted-foreground hover:bg-elevated hover:text-foreground",
					activeProps: { className: "!bg-primary !font-extrabold !text-primary-foreground shadow-sm ring-1 ring-inset ring-primary-light/50" },
					children: ["icon" in item ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						className: "mr-2 inline-block align-[-1px]",
						children: item.icon
					}) : null, item.label]
				}) }, item.to)), user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => {
						setOpen(false);
						logout();
					},
					className: "flex w-full items-center gap-2 rounded-md px-2 py-3 text-left text-base font-medium text-muted-foreground hover:bg-elevated hover:text-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "h-4 w-4" }), "Log out"]
				}) }) : null]
			})
		}) : null]
	});
}
var propertyLinks = [
	{
		label: "US Foreclosure Properties",
		to: "/us-properties"
	},
	{
		label: "Upcoming Auctions",
		to: "/us-properties"
	},
	{
		label: "Florida Listings",
		to: "/us-properties"
	},
	{
		label: "Georgia Listings",
		to: "/us-properties"
	},
	{
		label: "North Carolina Listings",
		to: "/us-properties"
	},
	{
		label: "Browse All US Properties",
		to: "/us-properties"
	}
];
var regionLinks = [
	{
		label: "Florida",
		query: "Florida"
	},
	{
		label: "Georgia",
		query: "Georgia"
	},
	{
		label: "North Carolina",
		query: "North Carolina"
	}
];
var companyLinks = [
	{
		label: "US Property Listings",
		to: "/us-properties"
	},
	{
		label: "US Rental Market Snapshot",
		to: "/rental-market-report"
	},
	{
		label: "Live Intelligence",
		to: "/live-intelligence"
	},
	{
		label: "Auction Listing FAQs",
		to: "/"
	},
	{
		label: "About Us",
		to: "/consult"
	},
	{
		label: "Careers",
		to: "/careers"
	},
	{
		label: "FAQ",
		to: "/"
	},
	{
		label: "Contact",
		to: "/consult"
	},
	{
		label: "Consult an Expert",
		to: "/consult"
	}
];
var popularSearches = [
	{
		label: "Miami, Florida",
		query: "Miami"
	},
	{
		label: "Tampa, Florida",
		query: "Tampa"
	},
	{
		label: "Orlando, Florida",
		query: "Orlando"
	},
	{
		label: "Atlanta, Georgia",
		query: "Atlanta"
	},
	{
		label: "Florida Foreclosures",
		query: "Florida"
	},
	{
		label: "Georgia Foreclosures",
		query: "Georgia"
	}
];
var linkClass = "text-sm text-muted-foreground transition-colors hover:text-primary-light";
var businessAddress = "2438 Industrial Blvd #590, Abilene, TX 79605";
function ColumnTitle({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
		className: "mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-subtle",
		children
	});
}
function Footer() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
		className: "border-t border-border bg-background",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "container-page grid gap-10 py-14 md:grid-cols-2 xl:grid-cols-5 xl:gap-8 xl:py-20",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lg:pr-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandMark, { className: "h-auto w-40" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground",
								children: "Rylestate helps you find US foreclosure listings and auction opportunities. Confirm current details and sale terms with the original listing source."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-5 flex gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: "https://www.linkedin.com/company/143959298/",
										target: "_blank",
										rel: "noreferrer noopener",
										"aria-label": "Rylestate on LinkedIn",
										className: "inline-grid h-10 w-10 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary-light",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Linkedin, { className: "h-5 w-5" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: "https://in.pinterest.com/Rylestate/",
										target: "_blank",
										rel: "noreferrer noopener",
										"aria-label": "Rylestate on Pinterest",
										className: "inline-grid h-10 w-10 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary-light",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-serif text-xl font-bold",
											"aria-hidden": "true",
											children: "P"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: "https://www.youtube.com/@Rylestate",
										target: "_blank",
										rel: "noreferrer noopener",
										"aria-label": "Rylestate on YouTube",
										className: "inline-grid h-10 w-10 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary-light",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Youtube, { className: "h-5 w-5" })
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ColumnTitle, { children: "Properties" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-2.5",
						children: propertyLinks.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: l.to,
							className: linkClass,
							children: l.label
						}) }, l.label))
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ColumnTitle, { children: "US Markets" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-2.5",
						children: regionLinks.map((region) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/us-properties",
							search: { q: region.query },
							className: linkClass,
							children: region.label
						}) }, region.label))
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ColumnTitle, { children: "Company" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "space-y-2.5",
						children: [companyLinks.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: l.to,
							className: linkClass,
							children: l.label
						}) }, l.label)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: "/sitemap",
							className: linkClass,
							children: "Sitemap"
						}) })]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ColumnTitle, { children: "Account" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "space-y-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/login",
								className: linkClass,
								children: "Sign In"
							}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/pricing",
								className: linkClass,
								children: "Start Free Trial"
							}) })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-8",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ColumnTitle, { children: "Popular Searches" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "space-y-2.5",
								children: popularSearches.map((search) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/us-properties",
									search: { q: search.query },
									className: linkClass,
									children: search.label
								}) }, search.label))
							})]
						})
					] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "border-t border-border",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "container-page grid gap-6 py-6 sm:grid-cols-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ColumnTitle, { children: "Company Details" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Menmint LLC"
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ColumnTitle, { children: "Contact Details" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col items-start gap-2 text-sm sm:flex-row sm:gap-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("address", {
								className: "not-italic text-muted-foreground",
								children: businessAddress
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "mailto:support@rylestate.com",
								className: linkClass,
								children: "support@rylestate.com"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "tel:+18886933908",
								className: linkClass,
								children: "+1 888 693 3908"
							})
						]
					})] })]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "border-t border-border",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "container-page flex flex-col gap-3 py-6 text-xs text-subtle sm:flex-row sm:items-center sm:justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Prices are indicative, may change, and exclude acquisition costs." }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/sitemap",
						className: linkClass,
						children: "Sitemap"
					})]
				})
			})
		]
	});
}
function BackToTop() {
	const [visible, setVisible] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const onScroll = () => setVisible(window.scrollY > 400);
		onScroll();
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => window.removeEventListener("scroll", onScroll);
	}, []);
	if (!visible) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		"aria-label": "Back to top",
		onClick: () => window.scrollTo({
			top: 0,
			behavior: "smooth"
		}),
		className: "fixed bottom-6 right-6 z-50 grid h-13 w-13 place-items-center rounded-full bg-primary text-primary-foreground shadow-elevated transition-colors hover:bg-primary-hover",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, { className: "h-6 w-6" })
	});
}
var apiRoot = ({
	"BASE_URL": "/",
	"DEV": false,
	"MODE": "production",
	"PROD": true,
	"SSR": true,
	"TSS_DEV_SERVER": "false",
	"TSS_DEV_SSR_STYLES_BASEPATH": "/",
	"TSS_DEV_SSR_STYLES_ENABLED": "true",
	"TSS_DISABLE_CSRF_MIDDLEWARE_WARNING": "false",
	"TSS_INLINE_CSS_ENABLED": "false",
	"TSS_ROUTER_BASEPATH": "",
	"TSS_SERVER_FN_BASE": "/_serverFn/",
	"VITE_API_URL": "https://kintsugi-homes.onrender.com",
	"VITE_STRIPE_PUBLISHABLE_KEY": "pk_live_51UOK9WJC5x8GXGTMw3l0JODBTOF5aVaBfV8nwcZzWcj5LIZ9Ix6Sp1dITJYkTFV8qZ7gfjcVQr3yErPB44VxtUmb00jclPiliv",
	"VITE_SUPABASE_PROJECT_ID": "pasywnsnzyiqqvxychgb",
	"VITE_SUPABASE_PUBLISHABLE_KEY": "sb_publishable_HMU2UgfwFFr_5q2vuSD_Nw_PstnCLaY",
	"VITE_SUPABASE_URL": "https://pasywnsnzyiqqvxychgb.supabase.co"
}["VITE_API_BASE_URL"] ?? "").replace(/\/$/, "");
var welcome = "Hi! Welcome to Rylestate. I'm your AI Property Assistant.\n\nI can help you discover foreclosure properties, compare listings, understand auctions and explore real estate investment opportunities across the United States.\n\nTell me what you're looking for, and I'll help you find the right properties.";
var suggestions = [
	"Find properties under $300K",
	"Show foreclosure properties in Florida",
	"Find upcoming auctions",
	"Compare properties",
	"Help me evaluate an investment",
	"Explain how foreclosure auctions work"
];
function propertyContextFromPath(path) {
	const match = path.match(/^\/(?:property|property-intelligence)\/([^/]+)/);
	if (!match) return void 0;
	try {
		return decodeURIComponent(match[1]);
	} catch {
		return;
	}
}
function priceLabel(property) {
	if (typeof property.price !== "number") return "Price unavailable";
	try {
		return new Intl.NumberFormat("en-US", {
			style: "currency",
			currency: property.currency || "USD",
			maximumFractionDigits: 0
		}).format(property.price);
	} catch {
		return "$" + Math.round(property.price).toLocaleString("en-US");
	}
}
function AIAssistant() {
	const pathname = useRouterState({ select: (state) => state.location.pathname });
	const propertyId = (0, import_react.useMemo)(() => propertyContextFromPath(pathname), [pathname]);
	const [open, setOpen] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [draft, setDraft] = (0, import_react.useState)("");
	const [sessionId, setSessionId] = (0, import_react.useState)();
	const [messages, setMessages] = (0, import_react.useState)([{
		id: "welcome",
		role: "assistant",
		content: welcome
	}]);
	const [notice, setNotice] = (0, import_react.useState)("");
	const [compareIds, setCompareIds] = (0, import_react.useState)([]);
	const bodyRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		fetch(apiRoot + "/api/chat/session", {
			credentials: "include",
			headers: { Accept: "application/json" }
		}).then(async (response) => response.ok ? response.json() : null).then(async (session) => {
			if (!session?.sessionId || cancelled) return;
			setSessionId(session.sessionId);
			const response = await fetch(apiRoot + "/api/chat/history/" + encodeURIComponent(session.sessionId), { credentials: "include" });
			if (!response.ok) return;
			const history = await response.json();
			if (!cancelled && history.messages?.length) setMessages(history.messages.map((message, index) => ({
				...message,
				id: "history-" + index
			})));
		}).catch(() => {});
		return () => {
			cancelled = true;
		};
	}, []);
	(0, import_react.useEffect)(() => {
		if (open && bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
	}, [
		messages,
		open,
		busy
	]);
	const sendMessage = async (text) => {
		const message = text.trim();
		if (!message || busy) return;
		setNotice("");
		setDraft("");
		setMessages((current) => [...current, {
			id: crypto.randomUUID(),
			role: "user",
			content: message
		}]);
		setBusy(true);
		try {
			const response = await fetch(apiRoot + "/api/chat", {
				method: "POST",
				credentials: "include",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					message,
					...sessionId ? { sessionId } : {},
					...propertyId ? { propertyId } : {}
				})
			});
			const result = await response.json();
			if (!response.ok || !result.message) throw new Error(result.error || "The assistant could not respond. Please try again.");
			if (result.sessionId) setSessionId(result.sessionId);
			setMessages((current) => [...current, {
				id: crypto.randomUUID(),
				role: "assistant",
				content: result.message.content,
				properties: result.message.properties
			}]);
		} catch (error) {
			setNotice(error instanceof Error ? error.message : "The assistant could not respond. Please try again.");
		} finally {
			setBusy(false);
		}
	};
	const clearConversation = async () => {
		if (busy) return;
		try {
			if (sessionId) await fetch(apiRoot + "/api/chat/history/" + encodeURIComponent(sessionId), {
				method: "DELETE",
				credentials: "include"
			});
			setSessionId(void 0);
			setMessages([{
				id: "welcome",
				role: "assistant",
				content: welcome
			}]);
			setNotice("");
		} catch {
			setNotice("Could not clear this conversation. Please try again.");
		}
	};
	const submit = (event) => {
		event.preventDefault();
		sendMessage(draft);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [open ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-label": "Rylestate AI Property Assistant",
		className: "fixed bottom-5 right-4 z-[60] flex h-[min(720px,calc(100dvh-6rem))] w-[min(440px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl sm:right-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex items-center gap-3 border-b border-border bg-surface px-4 py-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid h-10 w-10 place-items-center rounded-xl bg-primary/15 text-primary-light",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-5 w-5" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-semibold text-foreground",
							children: "Rylestate AI"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Property discovery and foreclosure research"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => void clearConversation(),
						disabled: busy,
						"aria-label": "Clear conversation",
						title: "Clear conversation",
						className: "rounded-lg p-2 text-muted-foreground hover:bg-elevated hover:text-foreground disabled:opacity-50",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setOpen(false),
						"aria-label": "Close assistant",
						className: "rounded-lg p-2 text-muted-foreground hover:bg-elevated hover:text-foreground",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-5 w-5" })
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				ref: bodyRef,
				className: "flex-1 space-y-4 overflow-y-auto px-4 py-4",
				"aria-live": "polite",
				children: [
					messages.map((message) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: message.role === "user" ? "ml-8" : "mr-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: message.role === "user" ? "ml-auto max-w-[95%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-primary px-4 py-3 text-sm text-primary-foreground" : "max-w-[98%] whitespace-pre-wrap rounded-2xl rounded-bl-md bg-elevated px-4 py-3 text-sm leading-relaxed text-foreground",
							children: message.content
						}), message.properties?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 space-y-3",
							children: [message.role === "assistant" && message.properties.length > 1 && /compar/i.test(message.content) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "overflow-x-auto rounded-xl border border-border bg-surface",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
									className: "w-full min-w-[420px] text-left text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
										className: "border-b border-border text-muted-foreground",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "p-2",
											children: "Detail"
										}), message.properties.slice(0, 5).map((property) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "p-2",
											children: property.city || "Listing"
										}, property.id))]
									}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: [
										["Price", (property) => priceLabel(property)],
										["Location", (property) => property.location || "Unavailable"],
										["Bedrooms", (property) => property.bedrooms ?? "Unavailable"],
										["Bathrooms", (property) => property.bathrooms ?? "Unavailable"],
										["Area", (property) => property.areaSqft != null ? property.areaSqft.toLocaleString() + " sqft" : "Unavailable"],
										["Auction", (property) => property.auctionDate || "Unavailable"],
										["Price / sqft", (property) => property.price != null && property.areaSqft ? "$" + (property.price / property.areaSqft).toFixed(2) : "Unavailable"]
									].map(([label, getValue]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
										className: "border-b border-border last:border-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "p-2 font-medium text-muted-foreground",
											children: String(label)
										}), message.properties.slice(0, 5).map((property) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2 text-foreground",
											children: String(getValue(property))
										}, property.id))]
									}, String(label))) })]
								})
							}) : null, message.properties.slice(0, 8).map((property) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
								className: "overflow-hidden rounded-xl border border-border bg-surface",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative aspect-[16/9] bg-elevated",
									children: [property.images?.[0] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: property.images[0],
										alt: property.title,
										loading: "lazy",
										className: "h-full w-full object-cover"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "grid h-full place-items-center text-sm text-muted-foreground",
										children: "Property image unavailable"
									}), property.auctionDate ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "absolute bottom-2 left-2 rounded-full bg-background/90 px-2.5 py-1 text-xs font-medium text-foreground",
										children: ["Auction ", property.auctionDate]
									}) : null]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-semibold text-foreground",
											children: priceLabel(property)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "mt-1 line-clamp-2 text-sm font-medium text-foreground",
											children: property.title
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-1 flex items-center gap-1 text-xs text-muted-foreground",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-3.5 w-3.5" }), property.location || "US location unavailable"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-2 text-xs text-muted-foreground",
											children: [
												property.bedrooms != null ? property.bedrooms + " beds" : null,
												property.bathrooms != null ? property.bathrooms + " baths" : null,
												property.areaSqft != null ? property.areaSqft.toLocaleString() + " sqft" : null
											].filter(Boolean).join(" · ") || "Details unavailable"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-3 flex flex-wrap gap-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
													href: "/property/" + encodeURIComponent(property.id),
													className: "inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary-hover",
													children: ["View property ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "h-3.5 w-3.5" })]
												}),
												property.latitude != null && property.longitude != null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
													href: "https://maps.google.com/?q=" + property.latitude + "," + property.longitude,
													target: "_blank",
													rel: "noreferrer",
													className: "inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-xs font-medium text-foreground hover:bg-elevated",
													children: "Map"
												}) : null,
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => {
														fetch(apiRoot + "/api/properties/save", {
															method: "POST",
															credentials: "include",
															headers: { "Content-Type": "application/json" },
															body: JSON.stringify({ propertyId: property.id })
														}).then(async (response) => {
															const body = await response.json().catch(() => ({}));
															setNotice(response.ok ? "Property saved to your account." : body.error || (response.status === 401 ? "Sign in to your Rylestate MongoDB account to save properties." : "Could not save this property."));
														}).catch(() => setNotice("Could not save this property."));
													},
													className: "inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-xs font-medium text-foreground hover:bg-elevated",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, { className: "h-3.5 w-3.5" }), "Save"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => {
														const next = compareIds.includes(property.id) ? compareIds : [...compareIds, property.id].slice(-5);
														setCompareIds(next);
														if (next.length < 2) {
															setNotice("Choose one more listing to compare.");
															return;
														}
														setCompareIds([]);
														sendMessage("Compare these property listings using their current records: " + next.join(", "));
													},
													className: "inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-xs font-medium text-foreground hover:bg-elevated",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GitCompareArrows, { className: "h-3.5 w-3.5" }),
														"Compare ",
														compareIds.includes(property.id) ? "selected" : ""
													]
												})
											]
										})
									]
								})]
							}, property.id))]
						}) : null]
					}, message.id)),
					busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 text-sm text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), "Searching the current Rylestate inventory…"]
					}) : null,
					notice ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "status",
						className: "rounded-lg bg-warning/10 px-3 py-2 text-xs text-warning",
						children: notice
					}) : null,
					!sessionId && messages.length === 1 && !busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "pt-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mb-2 text-xs font-medium text-muted-foreground",
							children: "Try asking"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-2",
							children: suggestions.map((suggestion) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => void sendMessage(suggestion),
								className: "rounded-full border border-border bg-surface px-3 py-2 text-xs text-foreground transition-colors hover:border-primary/50 hover:bg-elevated",
								children: suggestion
							}, suggestion))
						})]
					}) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: submit,
				className: "border-t border-border bg-surface p-3",
				children: [
					propertyId ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mb-2 truncate text-xs text-primary-light",
						children: ["Asking about listing ", propertyId]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-end gap-2 rounded-xl border border-border bg-background p-2 focus-within:ring-2 focus-within:ring-primary/50",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							value: draft,
							onChange: (event) => setDraft(event.target.value),
							onKeyDown: (event) => {
								if (event.key === "Enter" && !event.shiftKey) {
									event.preventDefault();
									sendMessage(draft);
								}
							},
							rows: 1,
							maxLength: 4e3,
							placeholder: "Ask about a property or foreclosure…",
							className: "max-h-28 min-h-10 flex-1 resize-y bg-transparent px-2 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground",
							"aria-label": "Message the property assistant"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: busy || !draft.trim(),
							"aria-label": "Send message",
							className: "grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground transition-opacity hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4" })
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-center text-[10px] leading-relaxed text-muted-foreground",
						children: "Listing details can change. Verify current status and sale terms with the listing source. AI responses are informational."
					})
				]
			})
		]
	}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onClick: () => setOpen((value) => !value),
		"aria-label": open ? "Close Rylestate AI" : "Open Rylestate AI Property Assistant",
		className: "fixed bottom-6 right-24 z-[60] grid h-14 w-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-elevated transition hover:scale-105 hover:bg-primary-hover",
		title: "Ask Rylestate AI",
		children: open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-6 w-6" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "h-6 w-6" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "sr-only",
			children: "Rylestate AI Property Assistant"
		})] })
	})] });
}
function NotFoundComponent() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-[70vh] items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-7xl font-bold text-foreground",
					children: "404"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-4 text-xl font-semibold text-foreground",
					children: "Page not found"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "The page you're looking for doesn't exist or has been moved."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover",
						children: "Go home"
					})
				})
			]
		})
	});
}
function ErrorComponent({ error, reset }) {
	console.error(error);
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		reportLovableError(error, { boundary: "tanstack_root_error_component" });
	}, [error]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-[70vh] items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-xl font-semibold tracking-tight text-foreground",
					children: "This page didn't load"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "Something went wrong on our end. You can try refreshing or head back home."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-wrap justify-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							router.invalidate();
							reset();
						},
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover",
						children: "Try again"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/",
						className: "inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-elevated",
						children: "Go home"
					})]
				})
			]
		})
	});
}
var Route$40 = createRootRouteWithContext()({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: "US Foreclosure Properties & Auctions | Rylestate.com" },
			{
				name: "description",
				content: "Browse US foreclosure properties and upcoming auctions across Florida, Georgia and North Carolina. Japan listings are also available. Confirm current details with the original source."
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				property: "og:site_name",
				content: "Rylestate.com"
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			}
		],
		links: [
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "preconnect",
				href: "https://fonts.googleapis.com"
			},
			{
				rel: "preconnect",
				href: "https://fonts.gstatic.com",
				crossOrigin: "anonymous"
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&family=Instrument+Serif:ital@0;1&display=swap"
			},
			{
				rel: "icon",
				href: "/favicon.ico",
				type: "image/x-icon",
				sizes: "any"
			},
			{
				rel: "icon",
				href: "/favicon.png",
				type: "image/png",
				sizes: "256x256"
			}
		]
	}),
	shellComponent: RootShell,
	component: RootComponent,
	notFoundComponent: NotFoundComponent,
	errorComponent: ErrorComponent
});
function RootShell({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "en",
		className: "dark",
		"data-theme": "dark",
		suppressHydrationWarning: true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("head", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", { dangerouslySetInnerHTML: { __html: `(()=>{try{const saved=localStorage.getItem("rylestate-theme");const theme=saved==="light"||saved==="dark"?saved:(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");const root=document.documentElement;root.dataset.theme=theme;root.classList.toggle("dark",theme==="dark");root.style.colorScheme=theme}catch{document.documentElement.dataset.theme="dark";document.documentElement.classList.add("dark")}})();` } }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})] })]
	});
}
var organizationLd = {
	"@context": "https://schema.org",
	"@graph": [{
		"@type": "Organization",
		name: "Rylestate.com",
		url: "https://rylestate.com",
		description: "Search US foreclosure properties and upcoming auctions, with Japanese property listings also available.",
		address: {
			"@type": "PostalAddress",
			streetAddress: "2438 Industrial Blvd #590",
			addressLocality: "Abilene",
			addressRegion: "TX",
			postalCode: "79605",
			addressCountry: "US"
		}
	}, {
		"@type": "WebSite",
		name: "Rylestate.com",
		url: "https://rylestate.com",
		potentialAction: {
			"@type": "SearchAction",
			target: "https://rylestate.com/us-properties?q={search_term_string}",
			"query-input": "required name=search_term_string"
		}
	}]
};
function RootComponent() {
	const { queryClient } = Route$40.useRouteContext();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QueryClientProvider, {
		client: queryClient,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PropertyComparisonProvider, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
				type: "application/ld+json",
				dangerouslySetInnerHTML: { __html: JSON.stringify(organizationLd) }
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navbar, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				id: "main",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Footer, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BackToTop, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AIAssistant, {})
		] }) })
	});
}
var $$splitComponentImporter$20 = () => import("./routes-DN4W_w3I.mjs");
var title$1 = "US Foreclosure Properties & Auctions | Rylestate.com";
var description = "Browse US foreclosure properties and upcoming auctions across Florida, Georgia and North Carolina. Japan property listings are also available. Review listing sources and confirm current details with the publisher.";
var Route$39 = createFileRoute("/")({
	head: () => ({
		meta: [
			{ title: title$1 },
			{
				name: "description",
				content: description
			},
			{
				property: "og:title",
				content: title$1
			},
			{
				property: "og:description",
				content: description
			}
		],
		links: [canonicalLink("/")]
	}),
	component: lazyRouteComponent($$splitComponentImporter$20, "component")
});
var $$splitComponentImporter$19 = () => import("./route-Di7iQBCH.mjs");
var Route$38 = createFileRoute("/_authenticated")({
	ssr: false,
	head: () => ({ meta: [{
		name: "robots",
		content: "noindex,nofollow"
	}] }),
	beforeLoad: async () => {
		const { data, error } = await supabase.auth.getUser();
		if (error || !data.user) throw redirect({ to: "/login" });
		return { user: data.user };
	},
	component: lazyRouteComponent($$splitComponentImporter$19, "component")
});
var $$splitComponentImporter$18 = () => import("./articles-BZ4vEHnk.mjs");
var Route$37 = createFileRoute("/articles")({
	head: () => ({
		meta: [
			{ title: "Guides & Audio Articles — Real Estate" },
			{
				name: "description",
				content: "Guides on Japanese architecture, akiya renovation and buying property in Japan — read or listen."
			},
			{
				property: "og:title",
				content: "Guides & Audio Articles — Real Estate"
			},
			{
				property: "og:description",
				content: "Guides on Japanese architecture, akiya renovation and buying property in Japan — read or listen."
			}
		],
		links: [canonicalLink("/articles")]
	}),
	component: lazyRouteComponent($$splitComponentImporter$18, "component")
});
var $$splitComponentImporter$17 = () => import("./careers-Ch28gVH_.mjs");
var Route$36 = createFileRoute("/careers")({
	head: () => ({
		meta: [
			{ title: title$2 },
			{
				name: "description",
				content: description$1
			},
			{
				property: "og:title",
				content: title$2
			},
			{
				property: "og:description",
				content: description$1
			},
			{
				name: "robots",
				content: "index,follow"
			}
		],
		links: [canonicalLink("/careers")]
	}),
	component: lazyRouteComponent($$splitComponentImporter$17, "component")
});
var $$splitComponentImporter$16 = () => import("./compare-Ct_4lnf2.mjs");
var Route$35 = createFileRoute("/compare")({
	head: () => ({ meta: [{ title: "Compare Properties | Rylestate" }, {
		name: "description",
		content: "Compare property facts, source prices, valuations, rental estimates and transparent investment assumptions side by side."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$16, "component")
});
var $$splitComponentImporter$15 = () => import("./consult-QVlGAC6Q.mjs");
var Route$34 = createFileRoute("/consult")({
	head: () => ({
		meta: [
			{ title: "Consult an Expert — Real Estate" },
			{
				name: "description",
				content: "Book a consultation with a licensed Japanese brokerage, surveyor or relocation specialist."
			},
			{
				property: "og:title",
				content: "Consult an Expert — Real Estate"
			},
			{
				property: "og:description",
				content: "Book a consultation with a licensed Japanese brokerage, surveyor or relocation specialist."
			}
		],
		links: [canonicalLink("/consult")]
	}),
	component: lazyRouteComponent($$splitComponentImporter$15, "component")
});
var $$splitComponentImporter$14 = () => import("./dashboard-DhDDWq_m.mjs");
var Route$33 = createFileRoute("/dashboard")({ component: lazyRouteComponent($$splitComponentImporter$14, "component") });
var $$splitComponentImporter$13 = () => import("./japan-properties-B0a8nF6b.mjs");
var title = "Japan Properties | Real Estate";
var Route$32 = createFileRoute("/japan-properties")({
	head: () => ({
		meta: [
			{ title },
			{
				name: "description",
				content: description$2
			},
			{
				property: "og:title",
				content: title
			},
			{
				property: "og:description",
				content: description$2
			}
		],
		links: [canonicalLink("/japan-properties")]
	}),
	component: lazyRouteComponent($$splitComponentImporter$13, "component")
});
var $$splitComponentImporter$12 = () => import("./live-intelligence-rtfHLkIi.mjs");
var Route$31 = createFileRoute("/live-intelligence")({
	head: () => ({ meta: [{ title: "Live Property Intelligence | Rylestate" }, {
		name: "description",
		content: "Explore Rylestate property availability and verified listing updates on an interactive map."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$12, "component")
});
var $$splitComponentImporter$11 = () => import("./login-DrPRnsu4.mjs");
var Route$30 = createFileRoute("/login")({ component: lazyRouteComponent($$splitComponentImporter$11, "component") });
var $$splitComponentImporter$10 = () => import("./pricing-FOUQj08p.mjs");
var Route$29 = createFileRoute("/pricing")({
	head: () => ({ meta: [
		{
			name: "robots",
			content: "noindex,follow"
		},
		{ title: "Pricing — Real Estate Membership" },
		{
			name: "description",
			content: "Browsing is free forever. Membership is $9 per month and unlocks early access, property insights, and buyer tools."
		},
		{
			property: "og:title",
			content: "Pricing — Real Estate Membership"
		},
		{
			property: "og:description",
			content: "Browsing is free forever. Membership is $9 per month and unlocks early access, property insights, and buyer tools."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$10, "component")
});
var $$splitComponentImporter$9 = () => import("./profile-B-q8sYYT.mjs");
var Route$28 = createFileRoute("/profile")({ component: lazyRouteComponent($$splitComponentImporter$9, "component") });
var $$splitComponentImporter$8 = () => import("./property-intelligence-0LCuawF4.mjs");
var Route$27 = createFileRoute("/property-intelligence")({
	head: () => ({ meta: [{ title: "Property Intelligence | Rylestate" }, {
		name: "description",
		content: "Search real US sale and rental listings and review property value, rent and investment estimates."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$8, "component")
});
var $$splitComponentImporter$7 = () => import("./rent-rewards-DeNyywPQ.mjs");
var Route$26 = createFileRoute("/rent-rewards")({ component: lazyRouteComponent($$splitComponentImporter$7, "component") });
var $$splitComponentImporter$6 = () => import("./saved-eOHUlElm.mjs");
var Route$25 = createFileRoute("/saved")({
	head: () => ({ meta: [
		{
			name: "robots",
			content: "noindex,follow"
		},
		{ title: "Saved Searches — Rylestate" },
		{
			name: "description",
			content: "Manage saved property searches and email alerts."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$6, "component")
});
var $$splitComponentImporter$5 = () => import("./saved-properties-BUCmX_rN.mjs");
var Route$24 = createFileRoute("/saved-properties")({
	head: () => ({ meta: [{ title: "Saved Properties | Rylestate" }, {
		name: "description",
		content: "Review properties saved from RentCast searches."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$5, "component")
});
var $$splitComponentImporter$4 = () => import("./signup-Dog5bwSs.mjs");
var Route$23 = createFileRoute("/signup")({ component: lazyRouteComponent($$splitComponentImporter$4, "component") });
var $$splitComponentImporter$3 = () => import("./rewards-CrcsYpjl.mjs");
var Route$22 = createFileRoute("/_authenticated/rewards")({ component: lazyRouteComponent($$splitComponentImporter$3, "component") });
var ACTOR_ID = "blackfalcondata/zillow-agent-leads-scraper";
var PAGE_SIZE$2 = 1e3;
var cachedAgentDirectory;
function textValue(value) {
	if (typeof value !== "string" && typeof value !== "number") return void 0;
	const valueText = String(value).trim();
	return valueText && !/^(null|undefined|n\/a|-)$/i.test(valueText) ? valueText : void 0;
}
function firstText(item, fields) {
	for (const field of fields) {
		const value = textValue(item[field]);
		if (value) return value;
	}
}
function numericValue(value) {
	const text = textValue(value);
	if (!text) return void 0;
	const match = text.replaceAll(",", "").match(/\d+(?:\.\d+)?/);
	if (!match) return void 0;
	const numeric = Number(match[0]);
	return Number.isFinite(numeric) ? numeric : void 0;
}
function normalizedLocation(label) {
	const normalized = label.trim();
	const zipMatch = normalized.match(/\b(\d{5})(?:-\d{4})?\b/);
	const withoutZip = zipMatch ? normalized.replace(zipMatch[0], "").replace(/[\s,]+$/, "").trim() : normalized;
	const stateMatch = withoutZip.match(/(?:,\s*|\s+)([a-z]{2})$/i);
	const state = stateMatch?.[1]?.toUpperCase();
	const city = stateMatch ? withoutZip.slice(0, stateMatch.index).replace(/[,\s]+$/, "").trim() || void 0 : zipMatch ? withoutZip || void 0 : normalized || void 0;
	const zipCode = zipMatch?.[1];
	return {
		label,
		...city ? { city } : {},
		...state ? { state } : {},
		...zipCode ? { zipCode } : {}
	};
}
function zillowProfile(value) {
	if (!value) return void 0;
	try {
		const url = new URL(value.startsWith("/") ? `https://www.zillow.com${value}` : value);
		if (url.protocol !== "https:" || !/(^|\.)zillow\.com$/i.test(url.hostname)) return void 0;
		return url.toString();
	} catch {
		return;
	}
}
function mapActorItem(item, location) {
	const name = firstText(item, [
		"displayName",
		"agentName",
		"NAME",
		"name",
		"agent_name"
	]);
	const profileUrl = zillowProfile(firstText(item, [
		"profileUrl",
		"url",
		"PROFILE_LINK",
		"profileLink",
		"profile_url",
		"zillowProfileUrl"
	]));
	if (!name || !profileUrl) return void 0;
	const brokerage = firstText(item, [
		"businessName",
		"brokerageName",
		"AGENCY_NAME",
		"agencyName",
		"brokerage",
		"teamName",
		"TEAM_NAME"
	]);
	const rating = numericValue(item["rating"] ?? item["reviewAverage"] ?? item["REVIEW_AVERAGE"]);
	const reviewCount = numericValue(item["reviewCount"] ?? item["REVIEW_COUNT"] ?? item["reviews"]);
	const salesPriceRange = firstText(item, [
		"salesPriceRange",
		"priceRange",
		"TEAM_PRICE_RANGE"
	]);
	const salesLast12Months = numericValue(item["recentSalesCount"] ?? item["salesLast12Months"] ?? item["TEAM_SALES_LAST_12_MONTHS"] ?? item["sales_12_months"]);
	const salesInSearchedCity = numericValue(item["salesInSearchArea"] ?? item["salesInLocation"] ?? item["TEAM_SALES_IN_LOCATION"] ?? item["sales_in_location"]);
	const image = firstText(item, [
		"photoUrl",
		"imageUrl",
		"profileImage",
		"IMAGE_URL",
		"profile_image"
	]);
	const data = {
		name,
		zillowProfileUrl: profileUrl,
		source: "Zillow",
		lastUpdatedAt: /* @__PURE__ */ new Date()
	};
	if (image && /^https:\/\//i.test(image)) data["profileImage"] = image;
	if (brokerage) data["brokerage"] = brokerage;
	if (rating !== void 0 && rating >= 0 && rating <= 5) data["rating"] = rating;
	if (reviewCount !== void 0) data["reviewCount"] = reviewCount;
	if (salesPriceRange) data["salesPriceRange"] = salesPriceRange;
	if (salesLast12Months !== void 0) data["salesLast12Months"] = salesLast12Months;
	if (salesInSearchedCity !== void 0) data["salesInSearchedCity"] = salesInSearchedCity;
	if (location.city) data["city"] = location.city;
	if (location.state) data["state"] = location.state;
	if (location.zipCode) data["zipCode"] = location.zipCode;
	const profileIdentity = firstText(item, ["zuid", "username"]) ?? profileUrl;
	return {
		agentKey: `zillow:${createHash("sha256").update(profileIdentity.toLowerCase()).digest("hex")}`,
		data,
		location,
		salesInSearchedCity
	};
}
function mergeMappedAgents(items, location) {
	const mapped = /* @__PURE__ */ new Map();
	for (const item of items) {
		const agent = mapActorItem(item, location);
		if (!agent) continue;
		const previous = mapped.get(agent.agentKey);
		if (!previous) mapped.set(agent.agentKey, agent);
		else mapped.set(agent.agentKey, {
			...previous,
			data: {
				...previous.data,
				...agent.data
			}
		});
	}
	return [...mapped.values()];
}
async function upsertAgentItems(locationLabel, items) {
	const location = normalizedLocation(locationLabel);
	const mapped = mergeMappedAgents(items, location);
	if (mapped.length === 0) throw new Error(`The Actor returned no usable agent records for ${locationLabel}. Check its source access and output data.`);
	const now = /* @__PURE__ */ new Date();
	const locationKey = `${location.city ?? ""}|${location.state ?? ""}|${location.zipCode ?? ""}`.toLowerCase();
	const operations = mapped.map((agent) => {
		const locationEntry = {
			locationKey,
			...location.city ? { city: location.city } : {},
			...location.state ? { state: location.state } : {},
			...location.zipCode ? { zipCode: location.zipCode } : {},
			...agent.salesInSearchedCity !== void 0 ? { salesInLocation: agent.salesInSearchedCity } : {},
			lastUpdatedAt: now
		};
		const setValues = { ...agent.data };
		delete setValues["lastUpdatedAt"];
		const pipeline = [{ $set: {
			...setValues,
			agentKey: agent.agentKey,
			lastUpdatedAt: now
		} }, ...location.city || location.state || location.zipCode ? [{ $set: { locations: { $let: {
			vars: {
				currentLocations: { $ifNull: ["$locations", []] },
				previousLocation: { $arrayElemAt: [{ $filter: {
					input: { $ifNull: ["$locations", []] },
					as: "existing",
					cond: { $eq: ["$$existing.locationKey", locationKey] }
				} }, 0] }
			},
			in: { $concatArrays: [{ $filter: {
				input: "$$currentLocations",
				as: "existing",
				cond: { $ne: ["$$existing.locationKey", locationKey] }
			} }, [{ $mergeObjects: [{ $ifNull: ["$$previousLocation", {}] }, locationEntry] }]] }
		} } } }] : []];
		return { updateOne: {
			filter: { agentKey: agent.agentKey },
			update: pipeline,
			upsert: true
		} };
	});
	const result = await RealEstateAgent.bulkWrite(operations);
	return {
		recordsFetched: items.length,
		recordsMapped: mapped.length,
		recordsUpserted: result.upsertedCount + result.modifiedCount
	};
}
async function saveAgentDataset(locationLabel, items) {
	await connectMongo();
	return upsertAgentItems(locationLabel, items);
}
async function searchStoredAgents(args) {
	await connectMongo();
	const clauses = [];
	const location = args.location ? normalizedLocation(args.location) : void 0;
	const city = args.city ?? location?.city;
	const state = args.state ?? location?.state;
	const zipCode = args.zipCode ?? location?.zipCode;
	if (city || state || zipCode) {
		const locationMatch = {};
		if (city) locationMatch["city"] = new RegExp(`^${escapeRegex$1(city)}$`, "i");
		if (state) locationMatch["state"] = new RegExp(`^${escapeRegex$1(state)}$`, "i");
		if (zipCode) locationMatch["zipCode"] = new RegExp(`^${escapeRegex$1(zipCode)}(?:-\\d{4})?$`);
		clauses.push({ $or: [{ ...locationMatch }, { locations: { $elemMatch: locationMatch } }] });
	}
	if (args.q?.trim()) {
		const expression = new RegExp(escapeRegex$1(args.q.trim()), "i");
		clauses.push({ $or: [{ name: expression }, { brokerage: expression }] });
	}
	const filter = clauses.length ? { $and: clauses } : {};
	const direction = args.sortOrder === "asc" ? 1 : -1;
	const sort = args.sortBy === "sales" ? {
		salesLast12Months: direction,
		rating: direction,
		reviewCount: direction,
		name: 1
	} : {
		rating: direction,
		reviewCount: direction,
		salesLast12Months: direction,
		name: 1
	};
	const skip = (args.page - 1) * args.limit;
	const [agents, total] = await Promise.all([RealEstateAgent.find(filter).sort(sort).skip(skip).limit(args.limit).lean(), RealEstateAgent.countDocuments(filter)]);
	const selectedLocationKey = city || state || zipCode ? `${city ?? ""}|${state ?? ""}|${zipCode ?? ""}`.toLowerCase() : void 0;
	return {
		agents: agents.map((agent) => {
			const locationRecord = selectedLocationKey ? agent.locations?.find((item) => (city ? item.city?.toLowerCase() === city.toLowerCase() : true) && (state ? item.state?.toLowerCase() === state.toLowerCase() : true) && (zipCode ? item.zipCode === zipCode : true)) : void 0;
			return {
				...agent,
				id: String(agent._id),
				...locationRecord?.salesInLocation !== void 0 ? { salesInSelectedCity: locationRecord.salesInLocation } : {}
			};
		}),
		total,
		page: args.page,
		limit: args.limit,
		totalPages: Math.ceil(total / args.limit)
	};
}
/** Read the latest completed Apify dataset as a fast fallback when MongoDB is unavailable or empty. */
async function searchApifyAgentDirectory(args) {
	const token = process.env["APIFY_TOKEN"];
	if (!token) throw new Error("APIFY_TOKEN is not configured on this server.");
	if (!cachedAgentDirectory || cachedAgentDirectory.expiresAt <= Date.now()) {
		const client = new ApifyClient({ token });
		const run = await client.actor(ACTOR_ID).lastRun({ status: "SUCCEEDED" }).get();
		if (!run?.defaultDatasetId) throw new Error("No completed Zillow agent dataset is available.");
		const items = [];
		for (let offset = 0;; offset += PAGE_SIZE$2) {
			const result = await client.dataset(run.defaultDatasetId).listItems({
				offset,
				limit: PAGE_SIZE$2
			});
			items.push(...result.items);
			if (result.items.length < PAGE_SIZE$2) break;
		}
		const mapped = mergeMappedAgents(items, normalizedLocation("Texas City, TX"));
		cachedAgentDirectory = {
			expiresAt: Date.now() + 3e5,
			agents: mapped.map((agent) => ({
				...agent.data,
				id: agent.agentKey
			}))
		};
	}
	const location = args.location ? normalizedLocation(args.location) : void 0;
	const city = args.city ?? location?.city;
	const state = args.state ?? location?.state;
	const zipCode = args.zipCode ?? location?.zipCode;
	const query = args.q?.trim().toLowerCase();
	let agents = cachedAgentDirectory.agents.filter((agent) => {
		if (city && String(agent["city"] ?? "").toLowerCase() !== city.toLowerCase()) return false;
		if (state && String(agent["state"] ?? "").toLowerCase() !== state.toLowerCase()) return false;
		if (zipCode && String(agent["zipCode"] ?? "") !== zipCode) return false;
		if (query && !`${String(agent["name"] ?? "")} ${String(agent["brokerage"] ?? "")}`.toLowerCase().includes(query)) return false;
		return true;
	});
	agents = agents.sort((left, right) => {
		const fields = args.sortBy === "sales" ? [
			"salesLast12Months",
			"rating",
			"reviewCount"
		] : [
			"rating",
			"reviewCount",
			"salesLast12Months"
		];
		for (const field of fields) {
			const leftValue = Number(left[field] ?? 0);
			const rightValue = Number(right[field] ?? 0);
			if (leftValue !== rightValue) return (leftValue - rightValue) * (args.sortOrder === "asc" ? 1 : -1);
		}
		return String(left["name"] ?? "").localeCompare(String(right["name"] ?? ""));
	});
	const total = agents.length;
	const offset = (args.page - 1) * args.limit;
	return {
		agents: agents.slice(offset, offset + args.limit),
		total,
		page: args.page,
		limit: args.limit,
		totalPages: Math.ceil(total / args.limit)
	};
}
function escapeRegex$1(value) {
	return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
async function getStoredAgent(id) {
	await connectMongo();
	const agent = await RealEstateAgent.findOne({ $or: [.../^[a-f\d]{24}$/i.test(id) ? [{ _id: id }] : [], { agentKey: id }] }).lean();
	return agent ? {
		...agent,
		id: String(agent._id)
	} : void 0;
}
async function syncAgentsForLocation(locationLabel, options = {}) {
	const token = process.env["APIFY_TOKEN"];
	if (!token) throw new Error("APIFY_TOKEN is not configured on this server.");
	await connectMongo();
	if (options.skipIfRecent) {
		const intervalHours = Number(process.env["AGENT_SYNC_MIN_INTERVAL_HOURS"] ?? Number(process.env["AGENT_SYNC_INTERVAL_DAYS"] ?? 7) * 24);
		const since = /* @__PURE__ */ new Date(Date.now() - Math.max(1, intervalHours) * 60 * 60 * 1e3);
		if (await AgentSyncLog.findOne({
			location: locationLabel,
			status: "succeeded",
			finishedAt: { $gte: since }
		}).select("_id").lean()) return {
			location: locationLabel,
			skipped: true
		};
	}
	const startedAt = /* @__PURE__ */ new Date();
	const log = await AgentSyncLog.create({
		location: locationLabel,
		status: "running",
		startedAt
	});
	let runId;
	let actorStatus;
	let datasetId;
	let usageUsd;
	let recordsFetched = 0;
	try {
		const client = new ApifyClient({ token });
		const run = await client.actor(ACTOR_ID).call({
			agentLocations: [locationLabel],
			maxResults: Number(process.env["AGENT_ACTOR_ITEM_LIMIT"] ?? 0),
			incrementalMode: false,
			compact: false
		});
		runId = run.id;
		datasetId = run.defaultDatasetId;
		actorStatus = run.status;
		if (run.status !== "SUCCEEDED") throw new Error(`Apify Actor run ${run.status.toLowerCase()}${run.id ? ` (${run.id})` : ""}.`);
		usageUsd = typeof run.usageTotalUsd === "number" ? run.usageTotalUsd : void 0;
		const dataset = client.dataset(datasetId);
		const items = [];
		for (let offset = 0;; offset += PAGE_SIZE$2) {
			const page = await dataset.listItems({
				offset,
				limit: PAGE_SIZE$2
			});
			items.push(...page.items);
			if (page.items.length < PAGE_SIZE$2) break;
		}
		const saved = await saveAgentDataset(locationLabel, items);
		recordsFetched = saved.recordsFetched;
		const recordsUpserted = saved.recordsUpserted;
		await AgentSyncLog.updateOne({ _id: log._id }, { $set: {
			status: "succeeded",
			actorStatus,
			actorRunId: runId,
			datasetId,
			recordsFetched,
			recordsUpserted,
			...usageUsd !== void 0 ? { usageUsd } : {},
			finishedAt: /* @__PURE__ */ new Date()
		} });
		return {
			location: locationLabel,
			actorRunId: runId,
			recordsFetched,
			recordsUpserted,
			...usageUsd !== void 0 ? { usageUsd } : {}
		};
	} catch (error) {
		const message = error instanceof Error ? error.message : "Unknown Actor sync failure.";
		await AgentSyncLog.updateOne({ _id: log._id }, { $set: {
			status: "failed",
			...actorStatus ? { actorStatus } : {},
			...runId ? { actorRunId: runId } : {},
			...datasetId ? { datasetId } : {},
			recordsFetched,
			...usageUsd !== void 0 ? { usageUsd } : {},
			error: message.slice(0, 2e3),
			finishedAt: /* @__PURE__ */ new Date()
		} });
		throw error;
	}
}
var router = (0, import_express.Router)();
var ACCESS_COOKIE = "rylestate_access";
var REFRESH_COOKIE = "rylestate_refresh";
var ACCESS_TTL_MS = 9e5;
var REFRESH_TTL_MS = 2592e6;
var AuthError = class extends Error {
	status;
	expose = true;
	constructor(status, message) {
		super(message);
		this.status = status;
	}
};
function digest(value) {
	return createHash("sha256").update(value).digest("hex");
}
function newToken() {
	return randomBytes(48).toString("base64url");
}
function accessSecret() {
	const secret = process.env["JWT_ACCESS_SECRET"];
	if (!secret || Buffer.byteLength(secret) < 32) throw new AuthError(503, "Authentication is not configured on this server.");
	return secret;
}
function baseUrl() {
	const value = process.env["APP_BASE_URL"] ?? process.env["CLIENT_URL"];
	if (!value) throw new AuthError(503, "Authentication email is not configured on this server.");
	try {
		const parsed = new URL(value);
		if (parsed.protocol !== "https:" && true) throw new Error("HTTPS required");
		return parsed.origin;
	} catch {
		throw new AuthError(503, "Authentication email is not configured on this server.");
	}
}
function safeUser(user) {
	return {
		id: String(user._id),
		email: user.email,
		...user.displayName ? { displayName: user.displayName } : {},
		...user.phone ? { phone: user.phone } : {},
		...user.accountType ? { accountType: user.accountType } : {},
		roles: user.roles ?? ["user"]
	};
}
function setCookies(response, accessToken, refreshToken) {
	const secure = true;
	const sameSite = "none";
	response.cookie(ACCESS_COOKIE, accessToken, {
		httpOnly: true,
		secure,
		sameSite,
		path: "/",
		maxAge: ACCESS_TTL_MS
	});
	response.cookie(REFRESH_COOKIE, refreshToken, {
		httpOnly: true,
		secure,
		sameSite,
		path: "/api/auth",
		maxAge: REFRESH_TTL_MS
	});
}
function clearCookies(response) {
	const secure = true;
	const sameSite = "none";
	response.clearCookie(ACCESS_COOKIE, {
		httpOnly: true,
		secure,
		sameSite,
		path: "/"
	});
	response.clearCookie(REFRESH_COOKIE, {
		httpOnly: true,
		secure,
		sameSite,
		path: "/api/auth"
	});
}
function requestHeader(request, name) {
	if (typeof request.headers.get === "function") return request.headers.get(name) ?? void 0;
	const value = request.headers[name.toLowerCase()];
	return Array.isArray(value) ? value[0] : value;
}
function cookieValue(request, name) {
	const header = requestHeader(request, "cookie");
	if (!header) return void 0;
	for (const part of header.split(";")) {
		const separator = part.indexOf("=");
		if (separator < 0 || part.slice(0, separator).trim() !== name) continue;
		try {
			return decodeURIComponent(part.slice(separator + 1).trim());
		} catch {
			return;
		}
	}
}
function accessToken(request) {
	const authorization = requestHeader(request, "authorization");
	if (authorization?.startsWith("Bearer ")) return authorization.slice(7).trim();
	return cookieValue(request, ACCESS_COOKIE);
}
function signAccessToken(user) {
	return import_jsonwebtoken.default.sign({
		email: user.email,
		roles: user.roles
	}, accessSecret(), {
		algorithm: "HS256",
		subject: user.id,
		issuer: "rylestate",
		audience: "rylestate-web",
		expiresIn: "15m"
	});
}
async function issueSession(request, response, user) {
	const refreshToken = newToken();
	await AuthSession.create({
		userId: user.id,
		tokenHash: digest(refreshToken),
		expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
		userAgent: request.get("user-agent")?.slice(0, 1e3),
		ipHash: request.ip ? digest(request.ip) : void 0
	});
	const token = signAccessToken(user);
	setCookies(response, token, refreshToken);
	return token;
}
function requestOrigin(request) {
	const origin = request.get("origin");
	if (!origin) return void 0;
	try {
		return new URL(origin).origin;
	} catch {
		return;
	}
}
router.use((request, _response, next) => {
	if (request.method === "GET" || request.method === "HEAD" || request.method === "OPTIONS") return next();
	let expectedOrigin;
	try {
		expectedOrigin = baseUrl();
	} catch (error) {
		return next(error);
	}
	if (requestOrigin(request) !== expectedOrigin) return next(new AuthError(403, "Request origin is not allowed."));
	return next();
});
async function signup(request, response) {
	await connectMongo();
	const email = typeof request.body?.email === "string" ? request.body.email.trim().toLowerCase() : "";
	const password = typeof request.body?.password === "string" ? request.body.password : "";
	const displayName = typeof request.body?.displayName === "string" ? request.body.displayName.trim() : "";
	const phone = typeof request.body?.phone === "string" ? request.body.phone.trim() : "";
	const accountType = request.body?.accountType;
	const termsAccepted = request.body?.termsAccepted === true;
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) throw new AuthError(400, "Enter a valid email address.");
	if (password.length < 8 || password.length > 128) throw new AuthError(400, "Password must be at least 8 characters.");
	if (displayName.length > 160) throw new AuthError(400, "Name is too long.");
	if (!/^[+0-9().\-\s]{7,40}$/.test(phone)) throw new AuthError(400, "Enter a valid phone number.");
	if (![
		"buyer",
		"seller",
		"tenant",
		"landlord"
	].includes(accountType)) throw new AuthError(400, "Choose a valid account type.");
	if (!termsAccepted) throw new AuthError(400, "Accept the terms and privacy policy to continue.");
	if (await User.exists({ email })) throw new AuthError(409, "An account with that email already exists.");
	const user = new User({
		email,
		passwordHash: await bcryptjs_default.hash(password, 12),
		displayName: displayName || void 0,
		phone,
		accountType,
		termsAcceptedAt: /* @__PURE__ */ new Date(),
		emailVerifiedAt: /* @__PURE__ */ new Date(),
		roles: ["user"]
	});
	await user.save();
	const safe = safeUser(user);
	const accessToken = await issueSession(request, response, safe);
	return response.status(201).json({
		user: safe,
		accessToken
	});
}
router.post("/register", signup);
router.post("/signup", signup);
router.post("/login", async (request, response) => {
	await connectMongo();
	const email = typeof request.body?.email === "string" ? request.body.email.trim().toLowerCase() : "";
	const password = typeof request.body?.password === "string" ? request.body.password : "";
	const user = await User.findOne({ email }).select("+passwordHash");
	const matches = user?.passwordHash ? await bcryptjs_default.compare(password, user.passwordHash) : false;
	if (!user || !matches || user.disabledAt) throw new AuthError(401, "Email or password is incorrect.");
	const safe = safeUser(user);
	const accessToken = await issueSession(request, response, safe);
	return response.json({
		user: safe,
		accessToken
	});
});
router.post("/refresh", async (request, response) => {
	await connectMongo();
	const current = cookieValue(request, REFRESH_COOKIE);
	if (!current || current.length > 256) throw new AuthError(401, "Session expired. Please sign in again.");
	const replacement = newToken();
	const session = await AuthSession.findOneAndUpdate({
		tokenHash: digest(current),
		revokedAt: null,
		expiresAt: { $gt: /* @__PURE__ */ new Date() }
	}, { $set: {
		tokenHash: digest(replacement),
		expiresAt: new Date(Date.now() + REFRESH_TTL_MS)
	} }, { new: true });
	if (!session) throw new AuthError(401, "Session expired. Please sign in again.");
	const user = await User.findById(session.userId);
	if (!user || user.disabledAt) {
		await AuthSession.updateOne({ _id: session._id }, { $set: { revokedAt: /* @__PURE__ */ new Date() } });
		throw new AuthError(401, "Session expired. Please sign in again.");
	}
	const safe = safeUser(user);
	const accessToken = signAccessToken(safe);
	setCookies(response, accessToken, replacement);
	return response.json({
		user: safe,
		accessToken
	});
});
router.post("/logout", async (request, response) => {
	await connectMongo();
	const refresh = cookieValue(request, REFRESH_COOKIE);
	if (refresh) await AuthSession.updateOne({
		tokenHash: digest(refresh),
		revokedAt: null
	}, { $set: { revokedAt: /* @__PURE__ */ new Date() } });
	clearCookies(response);
	return response.status(204).end();
});
router.get("/me", authenticate, (request, response) => {
	const user = request.authUser;
	return response.json({ user });
});
async function resolveAuthUser(request) {
	await connectMongo();
	const token = accessToken(request);
	if (!token) return void 0;
	const claims = import_jsonwebtoken.default.verify(token, accessSecret(), {
		algorithms: ["HS256"],
		issuer: "rylestate",
		audience: "rylestate-web"
	});
	if (typeof claims === "string" || typeof claims.sub !== "string") return void 0;
	const user = await User.findById(claims.sub).select("email displayName phone accountType roles disabledAt");
	if (!user || user.disabledAt) return void 0;
	return {
		id: String(user._id),
		email: user.email,
		...user.displayName ? { displayName: user.displayName } : {},
		...user.phone ? { phone: user.phone } : {},
		...user.accountType ? { accountType: user.accountType } : {},
		roles: user.roles ?? ["user"]
	};
}
async function authenticate(request, _response, next) {
	try {
		const user = await resolveAuthUser(request);
		if (!user) throw new AuthError(401, "Sign in to continue.");
		request.authUser = user;
		return next();
	} catch (error) {
		if (error instanceof AuthError) return next(error);
		if (error instanceof import_jsonwebtoken.default.JsonWebTokenError || error instanceof import_jsonwebtoken.default.TokenExpiredError) return next(new AuthError(401, "Sign in to continue."));
		return next(error);
	}
}
if (process.env["MONGODB_URI"]) connectMongo().catch((error) => {
	console.error("[agents] MongoDB warm-up failed", safeMongoError(error));
});
function searchArgs(url, forceQuery) {
	const query = url.searchParams;
	const integer = (name, fallback) => {
		const parsed = Number(query.get(name));
		return Number.isInteger(parsed) ? parsed : fallback;
	};
	return {
		...query.has("city") ? { city: query.get("city") } : {},
		...query.has("state") ? { state: query.get("state") } : {},
		...query.has("zipCode") ? { zipCode: query.get("zipCode") } : {},
		...query.has("location") ? { location: query.get("location") } : {},
		...forceQuery ?? query.get("q") ? { q: forceQuery ?? query.get("q") } : {},
		page: Math.max(1, integer("page", 1)),
		limit: Math.min(1e3, Math.max(1, integer("limit", 24))),
		sortBy: query.get("sortBy") === "sales" ? "sales" : "rating",
		sortOrder: query.get("sortOrder") === "asc" ? "asc" : "desc"
	};
}
var mongoDirectoryUnavailableUntil = 0;
var MONGO_DIRECTORY_TIMEOUT_MS = 1500;
async function listAgents(request, forceQuery) {
	try {
		if (request.signal.aborted) return new Response(null, { status: 499 });
		const args = searchArgs(new URL(request.url), forceQuery);
		if (Date.now() < mongoDirectoryUnavailableUntil) {
			const fallback = await searchApifyAgentDirectory(args);
			if (request.signal.aborted) return new Response(null, { status: 499 });
			return Response.json(fallback, { headers: { "Cache-Control": "private, no-store" } });
		}
		try {
			let timeoutId;
			const stored = await Promise.race([searchStoredAgents(args), new Promise((_resolve, reject) => {
				timeoutId = setTimeout(() => reject(/* @__PURE__ */ new Error("MongoDB directory lookup timed out.")), MONGO_DIRECTORY_TIMEOUT_MS);
			})]).finally(() => {
				if (timeoutId) clearTimeout(timeoutId);
			});
			if (request.signal.aborted) return new Response(null, { status: 499 });
			if (stored.total > 0) return Response.json(stored, { headers: { "Cache-Control": "private, no-store" } });
		} catch (error) {
			if (request.signal.aborted) return new Response(null, { status: 499 });
			mongoDirectoryUnavailableUntil = Date.now() + 6e4;
			if (error instanceof Error && error.message === "MongoDB directory lookup timed out.") console.warn(`[agents] MongoDB directory lookup exceeded ${MONGO_DIRECTORY_TIMEOUT_MS}ms; using Apify fallback.`);
			else console.error("[agents] MongoDB directory unavailable; using the latest Apify dataset", safeMongoError(error));
		}
		const fallback = await searchApifyAgentDirectory(args);
		if (request.signal.aborted) return new Response(null, { status: 499 });
		return Response.json(fallback, { headers: { "Cache-Control": "private, no-store" } });
	} catch (error) {
		if (request.signal.aborted) return new Response(null, { status: 499 });
		console.error("[agents] Directory request failed", error instanceof Error ? error.name : "UnknownError");
		return Response.json({ error: "Agent search is temporarily unavailable." }, { status: 503 });
	}
}
async function readAgent(id) {
	try {
		const agent = await getStoredAgent(id);
		if (!agent) return Response.json({ error: "Agent not found." }, { status: 404 });
		return Response.json({ agent }, { headers: { "Cache-Control": "private, no-store" } });
	} catch (error) {
		console.error("[agents] Agent lookup failed", safeMongoError(error));
		return Response.json({
			error: "The agent database is temporarily unavailable. Please retry shortly.",
			code: "DATABASE_UNAVAILABLE"
		}, { status: 503 });
	}
}
var syncSchema = objectType({
	locations: arrayType(stringType().trim().min(2).max(120)).min(1).max(20).optional(),
	location: stringType().trim().min(2).max(120).optional()
}).refine((value) => Boolean(value.location || value.locations?.length), { message: "Provide a location or a list of locations." });
async function syncAgents(request) {
	let user;
	try {
		user = await resolveAuthUser(request);
	} catch {
		return Response.json({ error: "Sign in as an administrator to sync agents." }, { status: 401 });
	}
	if (!user) return Response.json({ error: "Sign in as an administrator to sync agents." }, { status: 401 });
	if (!user.roles.includes("admin")) return Response.json({ error: "You do not have permission to sync agents." }, { status: 403 });
	let body;
	try {
		body = await request.json();
	} catch {
		return Response.json({ error: "Provide valid JSON." }, { status: 400 });
	}
	const parsed = syncSchema.safeParse(body);
	if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid sync request." }, { status: 400 });
	const locations = parsed.data.locations ?? (parsed.data.location ? [parsed.data.location] : []);
	try {
		const results = [];
		for (const location of [...new Set(locations)]) results.push(await syncAgentsForLocation(location));
		return Response.json({ results }, { headers: { "Cache-Control": "no-store" } });
	} catch {
		return Response.json({ error: "Agent sync failed. Check the sync log for details." }, { status: 503 });
	}
}
var Route$21 = createFileRoute("/api/agents")({ server: { handlers: { GET: ({ request }) => listAgents(request) } } });
var MAX_PAGE_SIZE = 1e3;
function pageArgs(url) {
	const requested = Number(url.searchParams.get("pageSize") ?? 500);
	if (!Number.isInteger(requested) || requested < 1 || requested > MAX_PAGE_SIZE) throw new Error(`pageSize must be between 1 and ${MAX_PAGE_SIZE}.`);
	const cursor = url.searchParams.get("cursor") || void 0;
	return {
		pageSize: requested,
		...cursor ? { cursor } : {}
	};
}
function getRecordedListingSnapshot() {
	const seen = /* @__PURE__ */ new Set();
	return apifyForeclosures.flatMap((listing) => {
		const id = listing.id;
		if (!id || seen.has(id) || !Number.isFinite(listing.latitude) || !Number.isFinite(listing.longitude) || listing.latitude < -90 || listing.latitude > 90 || listing.longitude < -180 || listing.longitude > 180) return [];
		seen.add(id);
		const auction = /auction/i.test(`${listing.dealCategory ?? ""} ${listing.categorySlug}`);
		return [{
			id,
			title: listing.title,
			address: listing.address ?? null,
			city: listing.city ?? null,
			state: listing.state ?? null,
			zipCode: listing.zipCode ?? null,
			location: listing.location,
			latitude: listing.latitude,
			longitude: listing.longitude,
			price: listing.priceUsd,
			currency: "USD",
			status: listing.status ?? null,
			foreclosureStatus: listing.dealCategory ?? null,
			listingType: auction ? "auction" : null,
			auctionDate: listing.auctionDate ?? null,
			lastCheckedAt: listing.lastCheckedAt ?? null,
			sourceUrl: listing.sourceUrl ?? null,
			propertyType: listing.propertyType ?? null,
			images: listing.images ?? [],
			dealCategory: listing.dealCategory ?? null,
			tags: listing.tags ?? [],
			isInvestment: listing.tags?.some((tag) => /investment/i.test(tag)) ?? false,
			bedrooms: listing.bedrooms ?? null,
			bathrooms: listing.bathrooms ?? null,
			buildingArea: listing.floorArea ?? null,
			landArea: listing.landArea ?? null,
			yearBuilt: listing.yearBuilt ?? null,
			previousPrice: null,
			createdAt: null,
			updatedAt: null
		}];
	});
}
function snapshotResponse(args) {
	const properties = getRecordedListingSnapshot();
	const offset = args.cursor?.startsWith("snapshot:") ? Number(args.cursor.slice(9)) : 0;
	if (!Number.isInteger(offset) || offset < 0 || offset > properties.length) throw new Error("Invalid recorded inventory cursor.");
	const page = properties.slice(offset, offset + args.pageSize);
	const hasMore = offset + page.length < properties.length;
	return Response.json({
		properties: page,
		total: properties.length,
		nextCursor: hasMore ? `snapshot:${offset + page.length}` : null,
		fetchedAt: (/* @__PURE__ */ new Date()).toISOString(),
		dataSource: "recorded-snapshot"
	}, { headers: {
		"Cache-Control": "private, max-age=30, stale-while-revalidate=60",
		"X-Rylestate-Inventory-Source": "recorded-snapshot"
	} });
}
var Route$20 = createFileRoute("/api/live-intelligence")({ server: { handlers: { GET: async ({ request }) => {
	let args;
	try {
		args = pageArgs(new URL(request.url));
	} catch (error) {
		return Response.json({ error: error instanceof Error ? error.message : "Invalid inventory page." }, { status: 400 });
	}
	try {
		if (args.cursor?.startsWith("snapshot:")) return snapshotResponse(args);
		const data = await getIntelligenceInventoryPage(args);
		if (data.total === 0 && !args.cursor && getRecordedListingSnapshot().length) return snapshotResponse(args);
		return Response.json({
			...data,
			dataSource: "mongodb"
		}, { headers: {
			"Cache-Control": "private, max-age=30, stale-while-revalidate=60",
			"X-Rylestate-Inventory-Source": "mongodb"
		} });
	} catch (error) {
		console.error("[live-intelligence] MongoDB inventory request failed", safeMongoError(error));
		if (getRecordedListingSnapshot().length) return snapshotResponse(args);
		return Response.json({
			error: "The property database is temporarily unavailable. Please retry shortly.",
			code: "DATABASE_UNAVAILABLE"
		}, { status: 503 });
	}
} } } });
var API_URL = "https://api.repliers.io/listings";
var RepliersError = class extends Error {
	status;
	code;
	retryable;
	retryAfter;
	constructor(status, code, message, retryable = false, retryAfter) {
		super(message);
		this.status = status;
		this.code = code;
		this.retryable = retryable;
		this.retryAfter = retryAfter;
		this.name = "RepliersError";
	}
};
function apiKey$1() {
	const value = process.env["REPLIERS_API_KEY"]?.trim();
	if (!value) {
		logRepliersFailure({ code: "CONFIGURATION_MISSING" });
		throw new RepliersError(503, "CONFIGURATION_MISSING", "MLS search is not configured on this server. Add the Repliers API key and redeploy.");
	}
	return value;
}
function logRepliersFailure(details) {
	console.error("[Repliers] MLS request failed", details);
}
function upstreamMessage(body) {
	try {
		const parsed = JSON.parse(body);
		if (typeof parsed === "string") return parsed.slice(0, 1e3);
		if (Array.isArray(parsed)) return parsed.map((entry) => entry && typeof entry === "object" && "msg" in entry ? String(entry.msg) : "").filter(Boolean).join(" ").slice(0, 1e3);
		if (parsed && typeof parsed === "object") {
			const record = parsed;
			return [
				record["message"],
				record["error"],
				record["msg"]
			].filter((value) => typeof value === "string").join(" ").slice(0, 1e3);
		}
	} catch {}
	return body.slice(0, 1e3);
}
function upstreamError(status, detail, retryAfter) {
	const text = detail.toLowerCase();
	if (status === 401) return new RepliersError(502, "AUTHENTICATION_FAILED", "Repliers rejected the server credentials. Verify the API key in the Repliers portal and deployment settings.");
	if (status === 403) return new RepliersError(403, "MARKET_ACCESS_DENIED", "Repliers denied access to this search. Check MLS market coverage, account permissions, and any Repliers firewall rules.");
	if (status === 404 || status === 400 && /market|board|coverage|location|city/.test(text)) return new RepliersError(422, "UNSUPPORTED_MARKET", "Repliers could not serve this market or location. Check that it is included in the account’s MLS coverage.");
	if (status === 400) return new RepliersError(400, "INVALID_SEARCH", "Repliers rejected the search filters. Review the location and filter values.");
	if (status === 429) return new RepliersError(503, "RATE_LIMITED", "The MLS provider is rate limiting searches. Please retry shortly.", true, retryAfter);
	if (status === 408 || status >= 500) return new RepliersError(503, "UPSTREAM_UNAVAILABLE", "The MLS provider is temporarily unavailable. Please try again.", true, retryAfter);
	return new RepliersError(502, "UPSTREAM_FAILURE", "The MLS provider could not complete the request.");
}
async function request(url, method = "GET") {
	const key = apiKey$1();
	let response;
	try {
		response = await fetch(url, {
			method,
			headers: {
				"REPLIERS-API-KEY": key,
				Accept: "application/json"
			},
			signal: AbortSignal.timeout(12e3)
		});
	} catch (cause) {
		const causeName = cause instanceof Error ? cause.name : "UnknownError";
		const timedOut = causeName === "TimeoutError" || causeName === "AbortError";
		const error = new RepliersError(503, timedOut ? "UPSTREAM_TIMEOUT" : "UPSTREAM_UNAVAILABLE", timedOut ? "The MLS provider took too long to respond. Please try again." : "The MLS provider is temporarily unreachable. Please try again.", true);
		logRepliersFailure({
			code: error.code,
			causeName
		});
		throw error;
	}
	if (!response.ok) {
		let body = "";
		try {
			body = await response.text();
		} catch {}
		const error = upstreamError(response.status, upstreamMessage(body), response.headers.get("retry-after") ?? void 0);
		logRepliersFailure({
			code: error.code,
			status: response.status
		});
		throw error;
	}
	try {
		return await response.json();
	} catch (cause) {
		const causeName = cause instanceof Error ? cause.name : "UnknownError";
		const error = new RepliersError(502, "INVALID_UPSTREAM_RESPONSE", "The MLS provider returned an unreadable response.");
		logRepliersFailure({
			code: error.code,
			status: response.status,
			causeName
		});
		throw error;
	}
}
function publicListing(item) {
	const permissions = item.permissions;
	if (!permissions) return true;
	if (permissions.displayInternetEntireListing === "N" || permissions.displayPublic === "N") return false;
	return true;
}
function filterPublicListings(data) {
	if (!data || typeof data !== "object") throw new RepliersError(502, "INVALID_UPSTREAM_RESPONSE", "The MLS provider returned an unexpected listings response.");
	const response = data;
	if (!Array.isArray(response.listings)) {
		if (response.aggregates && typeof response.aggregates === "object") return {
			...response,
			listings: []
		};
		throw new RepliersError(502, "INVALID_UPSTREAM_RESPONSE", "The MLS provider returned an unexpected listings response.");
	}
	return {
		...response,
		listings: response.listings.filter(publicListing)
	};
}
function validateFilters(params) {
	const allowed = /* @__PURE__ */ new Set([
		"city",
		"state",
		"area",
		"zip",
		"neighborhood",
		"type",
		"minPrice",
		"maxPrice",
		"propertyType",
		"minBedrooms",
		"minBaths",
		"minSqft",
		"maxSqft",
		"sortBy",
		"pageNum",
		"resultsPerPage",
		"aggregates",
		"listings"
	]);
	for (const name of params.keys()) if (!allowed.has(name)) throw new RepliersError(400, "INVALID_SEARCH", `Unsupported search filter: ${name}.`);
	for (const name of allowed) {
		const values = params.getAll(name);
		if (values.length > 1) throw new RepliersError(400, "INVALID_SEARCH", `Only one ${name} value may be provided.`);
		const value = values[0]?.trim();
		if (value && (value.length > 100 || /[<>\u0000-\u001f]/.test(value))) throw new RepliersError(400, "INVALID_SEARCH", `Invalid ${name} filter.`);
	}
	for (const name of [
		"minPrice",
		"maxPrice",
		"minBedrooms",
		"minBaths",
		"minSqft",
		"maxSqft"
	]) {
		const value = params.get(name);
		if (value != null && (!/^\d+(\.\d+)?$/.test(value) || Number(value) < 0 || Number(value) > 1e9)) throw new RepliersError(400, "INVALID_SEARCH", `Invalid ${name} filter.`);
	}
	if (Number(params.get("minPrice") ?? 0) > Number(params.get("maxPrice") ?? Number.MAX_SAFE_INTEGER)) throw new RepliersError(400, "INVALID_SEARCH", "Minimum price must not exceed maximum price.");
	if (Number(params.get("minSqft") ?? 0) > Number(params.get("maxSqft") ?? Number.MAX_SAFE_INTEGER)) throw new RepliersError(400, "INVALID_SEARCH", "Minimum square footage must not exceed maximum square footage.");
	if (params.get("type") && !["sale", "lease"].includes(params.get("type"))) throw new RepliersError(400, "INVALID_SEARCH", "Listing type must be sale or lease.");
	if (params.get("aggregates") && !["address.state", "details.propertyType"].includes(params.get("aggregates"))) throw new RepliersError(400, "INVALID_SEARCH", "Unsupported aggregate field.");
	if (params.get("listings") && !["true", "false"].includes(params.get("listings"))) throw new RepliersError(400, "INVALID_SEARCH", "Invalid listings option.");
	for (const name of ["pageNum", "resultsPerPage"]) {
		const value = params.get(name);
		if (value != null && !/^\d+$/.test(value)) throw new RepliersError(400, "INVALID_SEARCH", `Invalid ${name}.`);
	}
	const pageNum = Number(params.get("pageNum") ?? 1);
	const resultsPerPage = Number(params.get("resultsPerPage") ?? 24);
	if (!Number.isInteger(pageNum) || pageNum < 1 || pageNum > 1e4) throw new RepliersError(400, "INVALID_SEARCH", "Invalid page number.");
	if (!Number.isInteger(resultsPerPage) || resultsPerPage < 1 || resultsPerPage > 48) throw new RepliersError(400, "INVALID_SEARCH", "Invalid page size.");
	if (params.get("zip") && !/^\d{5}(?:-\d{4})?$/.test(params.get("zip"))) throw new RepliersError(400, "INVALID_SEARCH", "Enter a valid US ZIP code.");
	if (params.get("state") && !/^[A-Za-z]{2}$/.test(params.get("state"))) throw new RepliersError(400, "INVALID_SEARCH", "State must be a two-letter code.");
	return {
		pageNum,
		resultsPerPage
	};
}
async function searchListings(params) {
	const { pageNum, resultsPerPage } = validateFilters(params);
	const url = new URL(API_URL);
	for (const [name, value] of params) {
		const clean = value.trim();
		if (clean) url.searchParams.set(name, clean);
	}
	url.searchParams.set("pageNum", String(pageNum));
	url.searchParams.set("resultsPerPage", String(resultsPerPage));
	url.searchParams.set("status", "A");
	url.searchParams.set("displayInternetEntireListing", "Y");
	url.searchParams.set("displayPublic", "Y");
	return filterPublicListings(await request(url));
}
async function getListing(id) {
	const match = /^(?:(\d+)~)?([A-Za-z0-9_-]{1,80})$/.exec(id);
	if (!match) throw new RepliersError(400, "INVALID_SEARCH", "Invalid listing identifier.");
	const url = new URL(`${API_URL}/${encodeURIComponent(match[2])}`);
	if (match[1]) url.searchParams.set("boardId", match[1]);
	const data = await request(url);
	if (!data || typeof data !== "object") throw new RepliersError(502, "INVALID_UPSTREAM_RESPONSE", "The MLS provider returned an unexpected listing response.");
	const listing = data["listing"] ?? data;
	if (!listing.mlsNumber) throw new RepliersError(502, "INVALID_UPSTREAM_RESPONSE", "The MLS provider returned an unexpected listing response.");
	if (!publicListing(listing)) throw new RepliersError(404, "LISTING_NOT_FOUND", "This listing is not publicly available.");
	return listing;
}
function errorResponse(error) {
	const known = error instanceof RepliersError ? error : new RepliersError(500, "UPSTREAM_FAILURE", "Unexpected listing service error.");
	if (!(error instanceof RepliersError)) logRepliersFailure({
		code: known.code,
		status: known.status
	});
	const headers = new Headers({ "Cache-Control": "no-store" });
	if (known.retryAfter && /^\d+$/.test(known.retryAfter)) headers.set("Retry-After", known.retryAfter);
	return Response.json({ error: {
		code: known.code,
		message: known.message,
		retryable: known.retryable
	} }, {
		status: known.status,
		headers
	});
}
var Route$19 = createFileRoute("/api/properties")({ server: { handlers: { GET: async ({ request }) => {
	try {
		const data = await searchListings(new URL(request.url).searchParams);
		return Response.json(data, { headers: { "Cache-Control": "private, max-age=10, stale-while-revalidate=10" } });
	} catch (error) {
		return errorResponse(error);
	}
} } } });
var API_BASE = "https://api.rentcast.io/v1";
var PAGE_SIZE$1 = 20;
"AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(" ");
"CA TX FL NY WA IL GA AZ CO NV NC NJ MA TN OR VA PA MI OH AL AK AR CT DE HI ID IN IA KS KY LA ME MD MN MS MO MT NE NH NM ND OK RI SC SD UT VT WV WI WY".split(" ");
var STATE_CODES = new Set("AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY DC".split(" "));
var PROPERTY_TYPES = /* @__PURE__ */ new Set([
	"Single Family",
	"Condo",
	"Townhouse",
	"Apartment",
	"Multi-Family",
	"Land"
]);
var RentCastError = class extends Error {
	status;
	code;
	retryable;
	constructor(status, code, message, retryable = false) {
		super(message);
		this.status = status;
		this.code = code;
		this.retryable = retryable;
		this.name = "RentCastError";
	}
};
function boundedText(raw, name, maxLength = 80) {
	const value = raw?.trim() ?? "";
	if (value.length > maxLength || /[\u0000-\u001f]/.test(value)) throw new RentCastError(400, "INVALID_SEARCH", `Enter a valid ${name}.`);
	return value;
}
function rangeValue(minRaw, maxRaw, label, max) {
	const parse = (raw) => {
		if (raw == null || raw.trim() === "") return void 0;
		const value = Number(raw);
		if (!Number.isSafeInteger(value) || value < 0 || value > max) throw new RentCastError(400, "INVALID_SEARCH", `Enter a valid ${label}.`);
		return value;
	};
	const min = parse(minRaw);
	const high = parse(maxRaw);
	if (min != null && high != null && min > high) throw new RentCastError(400, "INVALID_SEARCH", `Minimum ${label} must not exceed maximum ${label}.`);
	return {
		min,
		max: high
	};
}
function parseRentCastFilters(params) {
	const city = boundedText(params.get("city"), "city", 80);
	const zipCode = boundedText(params.get("zipCode"), "ZIP code", 5);
	const state = boundedText(params.get("state"), "state", 2).toUpperCase();
	if (!state || !STATE_CODES.has(state)) throw new RentCastError(400, "INVALID_SEARCH", "Select a valid US state.");
	if (zipCode && !/^\d{5}$/.test(zipCode)) throw new RentCastError(400, "INVALID_SEARCH", "Enter a 5-digit ZIP code.");
	const propertyType = boundedText(params.get("propertyType"), "property type", 40);
	if (propertyType && !PROPERTY_TYPES.has(propertyType)) throw new RentCastError(400, "INVALID_SEARCH", "Choose a supported property type.");
	const listingType = params.get("listingType") || "sale";
	if (listingType !== "sale" && listingType !== "rental") throw new RentCastError(400, "INVALID_SEARCH", "Choose sale or rental listings.");
	const bedrooms = rangeValue(params.get("bedrooms"), params.get("bedrooms"), "bedroom count", 20).min;
	const bathrooms = rangeValue(params.get("bathrooms"), params.get("bathrooms"), "bathroom count", 20).min;
	const price = rangeValue(params.get("minPrice"), params.get("maxPrice"), "price", 1e8);
	const area = rangeValue(params.get("minSquareFootage"), params.get("maxSquareFootage"), "square footage", 1e6);
	const rawOffset = params.get("offset") ?? "0";
	const offset = Number(rawOffset);
	if (!Number.isSafeInteger(offset) || offset < 0 || offset % PAGE_SIZE$1 !== 0) throw new RentCastError(400, "INVALID_SEARCH", "Invalid results page. Please search again.");
	return {
		...city ? { city } : {},
		...zipCode ? { zipCode } : {},
		state,
		...propertyType ? { propertyType } : {},
		...price.min != null ? { minPrice: price.min } : {},
		...price.max != null ? { maxPrice: price.max } : {},
		...bedrooms != null ? { bedrooms } : {},
		...bathrooms != null ? { bathrooms } : {},
		...area.min != null ? { minSquareFootage: area.min } : {},
		...area.max != null ? { maxSquareFootage: area.max } : {},
		listingType,
		offset
	};
}
function range(min, max) {
	if (min == null && max == null) return void 0;
	return `${min ?? ""}:${max ?? ""}`;
}
function buildListingUrl(filters) {
	const endpoint = filters.listingType === "sale" ? "listings/sale" : "listings/rental/long-term";
	const url = new URL(`${API_BASE}/${endpoint}`);
	if (filters.city) url.searchParams.set("city", filters.city);
	if (filters.zipCode) url.searchParams.set("zipCode", filters.zipCode);
	url.searchParams.set("state", filters.state);
	if (filters.propertyType) url.searchParams.set("propertyType", filters.propertyType);
	url.searchParams.set("status", "Active");
	const price = range(filters.minPrice, filters.maxPrice);
	const squareFootage = range(filters.minSquareFootage, filters.maxSquareFootage);
	if (price) url.searchParams.set("price", price);
	if (filters.bedrooms != null) url.searchParams.set("bedrooms", String(filters.bedrooms));
	if (filters.bathrooms != null) url.searchParams.set("bathrooms", String(filters.bathrooms));
	if (squareFootage) url.searchParams.set("squareFootage", squareFootage);
	url.searchParams.set("limit", String(PAGE_SIZE$1));
	url.searchParams.set("offset", String(filters.offset));
	url.searchParams.set("includeTotalCount", "true");
	return url;
}
var responseCache = /* @__PURE__ */ new Map();
var MAX_CACHE_ENTRIES = 80;
function cacheGet(key) {
	const entry = responseCache.get(key);
	if (!entry) return void 0;
	if (entry.expires <= Date.now()) {
		responseCache.delete(key);
		return;
	}
	return entry;
}
function cacheSet(key, value, headers, ttlMs) {
	if (responseCache.size >= MAX_CACHE_ENTRIES) {
		const firstKey = responseCache.keys().next().value;
		if (firstKey) responseCache.delete(firstKey);
	}
	responseCache.set(key, {
		expires: Date.now() + ttlMs,
		value,
		headers
	});
}
function apiKey() {
	const key = process.env["RENTCAST_API_KEY"]?.trim();
	if (!key) throw new RentCastError(503, "CONFIGURATION_MISSING", "Property Intelligence is not configured on this server yet. Add the RENTCAST_API_KEY secret and redeploy.");
	return key;
}
function classifyUpstream(status) {
	if (status === 401) return new RentCastError(502, "AUTHENTICATION_FAILED", "RentCast rejected the server credentials. Check the API key in the hosting dashboard.");
	if (status === 403) return new RentCastError(403, "MARKET_ACCESS_DENIED", "RentCast denied this request. Check your subscription and endpoint access.");
	if (status === 404) return new RentCastError(422, "UNSUPPORTED_MARKET", "RentCast has no data for this location or property.");
	if (status === 429) return new RentCastError(429, "RATE_LIMITED", "RentCast API quota or rate limit reached. Please try again later.", true);
	if (status === 400 || status === 422) return new RentCastError(400, "INVALID_SEARCH", "RentCast could not use these search filters. Check the location and property details.");
	if (status === 408 || status >= 500) return new RentCastError(503, "UPSTREAM_UNAVAILABLE", "RentCast is temporarily unavailable. Please try again.", true);
	return new RentCastError(502, "UPSTREAM_FAILURE", "RentCast could not complete the request.");
}
async function rentCastGet(url, ttlMs = 6e4) {
	const key = apiKey();
	const cached = cacheGet(url.toString());
	if (cached) return {
		value: cached.value,
		headers: cached.headers
	};
	let response;
	try {
		response = await fetch(url, {
			headers: {
				"X-Api-Key": key,
				Accept: "application/json"
			},
			signal: AbortSignal.timeout(12e3)
		});
	} catch (cause) {
		const timedOut = cause instanceof Error && (cause.name === "TimeoutError" || cause.name === "AbortError");
		throw new RentCastError(503, timedOut ? "UPSTREAM_TIMEOUT" : "UPSTREAM_UNAVAILABLE", timedOut ? "RentCast took too long to respond. Please try again." : "Could not connect to RentCast. Please try again.", true);
	}
	if (!response.ok) {
		const error = classifyUpstream(response.status);
		console.error("[RentCast] API request failed", {
			code: error.code,
			status: response.status
		});
		throw error;
	}
	let value;
	try {
		value = await response.json();
	} catch {
		throw new RentCastError(502, "INVALID_UPSTREAM_RESPONSE", "RentCast returned an unreadable response.");
	}
	if (!value || typeof value !== "object") throw new RentCastError(502, "INVALID_UPSTREAM_RESPONSE", "RentCast returned an unexpected response.");
	const headers = new Headers({ "X-Total-Count": response.headers.get("X-Total-Count") ?? "" });
	cacheSet(url.toString(), value, headers, ttlMs);
	return {
		value,
		headers
	};
}
async function searchRentCast(params) {
	const filters = parseRentCastFilters(params);
	const result = await rentCastGet(buildListingUrl(filters));
	if (!Array.isArray(result.value)) throw new RentCastError(502, "INVALID_UPSTREAM_RESPONSE", "RentCast returned an unexpected listings response.");
	const listings = result.value.filter((item) => Boolean(item && typeof item === "object" && typeof item["id"] === "string"));
	const totalCount = Number(result.headers.get("X-Total-Count")) || void 0;
	return {
		listings,
		offset: filters.offset,
		limit: PAGE_SIZE$1,
		hasMore: totalCount != null ? totalCount > filters.offset + listings.length : listings.length === PAGE_SIZE$1,
		totalCount
	};
}
function detailsAddress(params) {
	const address = boundedText(params.get("address"), "property address", 250);
	if (!address || !/[A-Za-z]/.test(address)) throw new RentCastError(400, "INVALID_SEARCH", "A complete property address is required for investment details.");
	const propertyType = boundedText(params.get("propertyType"), "property type", 40);
	if (propertyType && !PROPERTY_TYPES.has(propertyType)) throw new RentCastError(400, "INVALID_SEARCH", "Choose a supported property type.");
	const query = new URLSearchParams({ address });
	if (propertyType) query.set("propertyType", propertyType);
	for (const key of [
		"bedrooms",
		"bathrooms",
		"squareFootage"
	]) {
		const raw = params.get(key);
		if (raw == null || raw === "") continue;
		const value = Number(raw);
		if (!Number.isFinite(value) || value < 0 || value > 1e6) throw new RentCastError(400, "INVALID_SEARCH", `Enter valid ${key}.`);
		query.set(key, String(value));
	}
	return query;
}
async function optionalDetails(endpoint, query) {
	const url = new URL(`${API_BASE}/${endpoint}`);
	query.forEach((value, key) => url.searchParams.set(key, value));
	try {
		return (await rentCastGet(url, 216e5)).value;
	} catch (error) {
		if (error instanceof RentCastError && [
			400,
			403,
			422
		].includes(error.status)) return { unavailable: error.message };
		throw error;
	}
}
async function getRentCastDetails(params) {
	const query = detailsAddress(params);
	const [records, valuation, rent] = await Promise.all([
		optionalDetails("properties", query),
		optionalDetails("avm/value", query),
		optionalDetails("avm/rent/long-term", query)
	]);
	return {
		property: Array.isArray(records) ? records[0] ?? null : records,
		valuation,
		rent
	};
}
function rentCastErrorResponse(error) {
	const normalized = error instanceof RentCastError ? error : new RentCastError(500, "UPSTREAM_FAILURE", "Property search failed unexpectedly. Please try again.");
	if (normalized.status >= 500) console.error("[RentCast] request error", { code: normalized.code });
	return Response.json({ error: {
		code: normalized.code,
		message: normalized.message,
		retryable: normalized.retryable
	} }, {
		status: normalized.status,
		headers: { "Cache-Control": "no-store" }
	});
}
var Route$18 = createFileRoute("/api/property-intelligence")({ server: { handlers: { GET: async ({ request }) => {
	try {
		const data = await searchRentCast(new URL(request.url).searchParams);
		return Response.json(data, { headers: { "Cache-Control": "private, max-age=45, stale-while-revalidate=60" } });
	} catch (error) {
		return rentCastErrorResponse(error);
	}
} } } });
var PAGE_SIZE = 20;
var escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
var stateCodeFor = (value) => Object.entries(stateCodes).find(([name, code]) => name.toLowerCase() === value.trim().toLowerCase() || code.toLowerCase() === value.trim().toLowerCase())?.[1];
function rentalSearchLocation(params) {
	const q = params.get("q")?.trim().slice(0, 120);
	const city = params.get("city")?.trim().slice(0, 100);
	const state = params.get("state")?.trim().slice(0, 100);
	const zipCode = params.get("zipCode")?.trim().slice(0, 10);
	const neighborhood = params.get("neighborhood")?.trim().slice(0, 100);
	const rawLocation = q || (city && state ? `${city}, ${state}` : city || state || zipCode || neighborhood || "");
	if (!rawLocation) return "";
	if (/^\d{5}-?\d{4}$/.test(rawLocation)) return rawLocation.slice(0, 5);
	if (/^(?:new york|new york city|nyc)$/i.test(rawLocation)) return "New York, NY";
	const parts = rawLocation.split(",").map((part) => part.trim());
	if (parts.length > 1) {
		const stateCode = stateCodeFor(parts.at(-1));
		if (stateCode) return `${parts.slice(0, -1).join(", ")}, ${stateCode}`;
	}
	const trailingState = rawLocation.match(/^(.+?)\s+([A-Za-z]{2}|[A-Za-z]+)$/);
	if (trailingState) {
		const stateCode = stateCodeFor(trailingState[2] ?? "");
		if (stateCode) return `${trailingState[1]}, ${stateCode}`;
	}
	return rawLocation;
}
var Route$17 = createFileRoute("/api/rentals")({ server: { handlers: { GET: async ({ request }) => {
	try {
		const params = new URL(request.url).searchParams;
		if (params.get("cities") === "1") {
			const cities = await getApifyRentalCities();
			return Response.json({ cities }, { headers: { "Cache-Control": "public, max-age=900, stale-while-revalidate=3600" } });
		}
		const numberParam = (key, max) => {
			const raw = params.get(key);
			if (!raw) return void 0;
			const parsed = Number(raw);
			if (!Number.isSafeInteger(parsed) || parsed < 0 || parsed > max) throw new Error(`Invalid ${key} filter.`);
			return parsed;
		};
		const offset = numberParam("offset", 5e4) ?? 0;
		if (offset % PAGE_SIZE) throw new Error("Invalid rental page.");
		const minRent = numberParam("minRent", 1e6);
		const maxRent = numberParam("maxRent", 1e6);
		if (minRent !== void 0 && maxRent !== void 0 && minRent > maxRent) throw new Error("Minimum rent must be less than or equal to maximum rent.");
		const beds = numberParam("beds", 20);
		const bathrooms = numberParam("bathrooms", 20);
		const rawSort = params.get("sort") ?? "";
		const sort = [
			"price-asc",
			"price-desc",
			"beds-desc",
			"newest",
			"oldest",
			"updated"
		].includes(rawSort) ? rawSort : "updated";
		const query = {
			country: "United States",
			status: { $in: ["published", "active"] },
			listingType: "rent"
		};
		const q = params.get("q")?.trim().slice(0, 120) ?? "";
		const searchFields = [
			"title",
			"address",
			"location",
			"city",
			"state",
			"postalCode"
		];
		if (q) query["$and"] = (stateCodeFor(q) ? [q] : q.split(/[\s,]+/)).filter(Boolean).slice(0, 8).map((token) => ({ $or: [...searchFields.map((field) => ({ [field]: {
			$regex: escapeRegex(token),
			$options: "i"
		} })), ...stateCodeFor(token) ? [{ state: { $in: [stateCodeFor(token), stateNames[stateCodeFor(token)]] } }] : []] }));
		for (const [param, field] of [
			["state", "state"],
			["city", "city"],
			["zipCode", "postalCode"],
			["neighborhood", "address"]
		]) {
			const value = params.get(param)?.trim().slice(0, 100);
			if (value && param === "state") {
				const stateCode = stateCodeFor(value);
				query[field] = stateCode ? { $in: [stateCode, stateNames[stateCode]] } : {
					$regex: escapeRegex(value),
					$options: "i"
				};
			} else if (value) query[field] = {
				$regex: escapeRegex(value),
				$options: "i"
			};
		}
		const type = params.get("type")?.trim().slice(0, 80);
		const isStudio = type?.toLowerCase() === "studio" || params.get("studio") === "true";
		if (isStudio) query["bedrooms"] = 0;
		else if (type && type.toLowerCase() === "house") query["propertyType"] = {
			$regex: "single.?family|house|home",
			$options: "i"
		};
		else if (type) query["propertyType"] = {
			$regex: escapeRegex(type),
			$options: "i"
		};
		if (minRent !== void 0 || maxRent !== void 0) query["price"] = {
			...minRent !== void 0 ? { $gte: minRent } : {},
			...maxRent !== void 0 ? { $lte: maxRent } : {}
		};
		if (beds !== void 0) if (isStudio) query["$and"] = [...Array.isArray(query["$and"]) ? query["$and"] : [], { bedrooms: { $gte: beds } }];
		else query["bedrooms"] = { $gte: beds };
		if (bathrooms !== void 0) query["bathrooms"] = { $gte: bathrooms };
		const amenities = params.getAll("amenity").map((value) => value.trim().slice(0, 60)).filter(Boolean).slice(0, 12);
		if (amenities.length) query["features"] = { $all: amenities.map((value) => new RegExp(escapeRegex(value), "i")) };
		if (params.get("furnished") === "true") query["$and"] = [...Array.isArray(query["$and"]) ? query["$and"] : [], { $or: [{ "metadata.furnished": true }, { features: /furnished/i }] }];
		if (params.get("furnished") === "false") query["$and"] = [...Array.isArray(query["$and"]) ? query["$and"] : [], { $or: [{ "metadata.furnished": false }, { features: /unfurnished/i }] }];
		const leaseDuration = params.get("leaseDuration")?.trim().slice(0, 40);
		if (leaseDuration) query["metadata.leaseDuration"] = {
			$regex: escapeRegex(leaseDuration),
			$options: "i"
		};
		const availability = params.get("availability");
		if (availability === "now") {
			const todayString = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
			query["$and"] = [...Array.isArray(query["$and"]) ? query["$and"] : [], { $or: [
				{ "metadata.availableDate": { $lte: /* @__PURE__ */ new Date() } },
				{ "metadata.availableDate": { $lte: todayString } },
				{ "metadata.availability": /available now|immediately/i }
			] }];
		} else if (availability === "soon") {
			const soon = /* @__PURE__ */ new Date();
			soon.setDate(soon.getDate() + 60);
			const todayString = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
			const soonString = soon.toISOString().slice(0, 10);
			query["$and"] = [...Array.isArray(query["$and"]) ? query["$and"] : [], { $or: [
				{ "metadata.availableDate": {
					$gt: /* @__PURE__ */ new Date(),
					$lte: soon
				} },
				{ "metadata.availableDate": {
					$gt: todayString,
					$lte: soonString
				} },
				{ "metadata.availability": /available soon|upcoming/i }
			] }];
		}
		const sortSpec = sort === "price-asc" ? {
			price: 1,
			_id: 1
		} : sort === "price-desc" ? {
			price: -1,
			_id: 1
		} : sort === "beds-desc" ? {
			bedrooms: -1,
			_id: 1
		} : sort === "newest" ? {
			createdAt: -1,
			_id: -1
		} : sort === "oldest" ? {
			createdAt: 1,
			_id: 1
		} : {
			updatedAt: -1,
			_id: -1
		};
		const useApifyFeed = amenities.length === 0 && !availability && !params.has("furnished") && !leaseDuration;
		const location = rentalSearchLocation(params);
		const apifyFilters = {
			...q && !location ? { q } : {},
			...type ? { type } : {},
			...minRent !== void 0 ? { minRent } : {},
			...maxRent !== void 0 ? { maxRent } : {},
			...params.get("state") ? { state: stateCodeFor(params.get("state")) ?? params.get("state").toUpperCase() } : {},
			...params.get("city") ? { city: params.get("city") } : {},
			...params.get("zipCode") ? { zipCode: params.get("zipCode") } : {},
			...params.get("neighborhood") ? { neighborhood: params.get("neighborhood") } : {},
			...beds !== void 0 && !isStudio ? { beds } : {},
			...bathrooms !== void 0 ? { bathrooms } : {},
			...isStudio ? { studio: true } : {},
			...sort === "price-asc" || sort === "price-desc" || sort === "beds-desc" ? { sort } : {}
		};
		const apifyListings = [];
		let apifyUnavailable = false;
		if (useApifyFeed) try {
			const feedFilters = {
				...apifyFilters,
				...location && q ? { q } : {}
			};
			for (let apifyOffset = 0; apifyOffset < 5e4; apifyOffset += PAGE_SIZE) {
				const page = await getApifyRentals(apifyOffset, feedFilters);
				apifyListings.push(...page.listings);
				if (!page.hasMore) break;
			}
		} catch {
			apifyUnavailable = true;
		}
		let liveApifySearch;
		let liveApifySearchStatus;
		const liveActorCanMatchFilters = amenities.length === 0 && !availability && !params.has("furnished") && !leaseDuration;
		if (location && liveActorCanMatchFilters && params.get("preview") !== "1") {
			const searchState = requestApifyRentalsByLocation(location, apifyFilters);
			liveApifySearchStatus = searchState.status;
			if (searchState.status === "ready") {
				liveApifySearch = searchState.result;
				apifyListings.push(...liveApifySearch.listings);
			}
		}
		const mongoListings = (await connectMongo().then(() => PropertyModel.find(query).collation({
			locale: "en",
			strength: 2
		}).sort(sortSpec).limit(5e4).lean()).catch((error) => {
			if (!useApifyFeed) throw error;
			return [];
		})).map((record) => {
			const image = (Array.isArray(record.images) ? record.images : []).map((item) => typeof item === "string" ? item : item && typeof item === "object" && "url" in item ? item.url : void 0).find((url) => typeof url === "string" && /^https:\/\//.test(url));
			const availableDate = record.metadata?.availableDate instanceof Date ? record.metadata.availableDate.toISOString().slice(0, 10) : typeof record.metadata?.availableDate === "string" ? record.metadata.availableDate : void 0;
			return {
				zpid: record.sourceListingId || String(record._id),
				...record.sourceListingId ? { sourceId: record.sourceListingId } : {},
				...record.address ? {
					address: record.address,
					addressLine1: record.address
				} : {},
				city: record.city ?? "",
				state: record.state ?? "",
				...record.postalCode ? { zipCode: record.postalCode } : {},
				...record.price != null ? {
					price: record.price,
					monthlyRent: record.price
				} : {},
				...record.bedrooms != null ? { beds: record.bedrooms } : {},
				...record.bathrooms != null ? { bathrooms: record.bathrooms } : {},
				...record.propertyType ? { propertyType: record.propertyType } : {},
				...availableDate ? { availableDate } : {},
				amenities: Array.isArray(record.features) ? record.features : [],
				...record.updatedAt instanceof Date ? { updatedAt: record.updatedAt.toISOString() } : {},
				...record.createdAt instanceof Date ? { createdAt: record.createdAt.toISOString() } : {},
				statusType: "FOR_RENT",
				statusText: "For Rent",
				buildingName: record.title,
				source: record.source || "Rylestate property database",
				imgSrc: image ?? ""
			};
		});
		if (apifyUnavailable && liveApifySearchStatus !== "running" && mongoListings.length === 0 && apifyListings.length === 0) throw new Error("Rental data sources are unavailable.");
		const listingBySourceId = /* @__PURE__ */ new Map();
		for (const listing of mongoListings) listingBySourceId.set(`source:${listing.zpid}`, listing);
		for (const listing of apifyListings) if (!listingBySourceId.has(`source:${listing.zpid}`)) listingBySourceId.set(`source:${listing.zpid}`, listing);
		const allListings = [...listingBySourceId.values()];
		if (sort === "price-asc") allListings.sort((a, b) => (a.monthlyRent ?? a.minRent ?? a.price ?? Number.POSITIVE_INFINITY) - (b.monthlyRent ?? b.minRent ?? b.price ?? Number.POSITIVE_INFINITY));
		else if (sort === "price-desc") allListings.sort((a, b) => (b.monthlyRent ?? b.minRent ?? b.price ?? Number.NEGATIVE_INFINITY) - (a.monthlyRent ?? a.minRent ?? a.price ?? Number.NEGATIVE_INFINITY));
		else if (sort === "beds-desc") allListings.sort((a, b) => (b.beds ?? Number.NEGATIVE_INFINITY) - (a.beds ?? Number.NEGATIVE_INFINITY));
		else if (sort === "newest" || sort === "oldest" || sort === "updated") allListings.sort((a, b) => {
			const aDate = Date.parse(sort === "newest" || sort === "oldest" ? a.createdAt ?? "" : a.updatedAt ?? "");
			const bDate = Date.parse(sort === "newest" || sort === "oldest" ? b.createdAt ?? "" : b.updatedAt ?? "");
			const direction = sort === "oldest" ? 1 : -1;
			return ((Number.isFinite(aDate) ? aDate : 0) - (Number.isFinite(bDate) ? bDate : 0)) * direction;
		});
		const total = allListings.length;
		const listings = allListings.slice(offset, offset + PAGE_SIZE);
		const stateCounts = {};
		for (const listing of allListings) stateCounts[listing.state] = (stateCounts[listing.state] ?? 0) + 1;
		const data = {
			listings,
			offset,
			limit: PAGE_SIZE,
			totalCount: total,
			hasMore: offset + listings.length < total,
			apifySearch: liveApifySearch ? {
				status: "ready",
				returnedListings: liveApifySearch.listings.length,
				...liveApifySearch.totalAvailable != null ? { totalAvailableUnits: liveApifySearch.totalAvailable } : {},
				...liveApifySearch.pagesFetched != null ? { pagesFetched: liveApifySearch.pagesFetched } : {},
				...liveApifySearch.stopReason ? { stopReason: liveApifySearch.stopReason } : {}
			} : liveApifySearchStatus ? { status: liveApifySearchStatus } : void 0,
			stateCounts,
			statesResponded: Object.keys(stateCounts)
		};
		return Response.json(data, { headers: { "Cache-Control": location ? "private, no-store" : "public, max-age=60, stale-while-revalidate=300" } });
	} catch (error) {
		return Response.json({ error: {
			code: error instanceof Error && error.message.startsWith("Invalid") ? "INVALID_SEARCH" : "RENTALS_UNAVAILABLE",
			message: error instanceof Error && error.message.startsWith("Invalid") ? error.message : "Rental listings could not be loaded."
		} }, { status: error instanceof Error && error.message.startsWith("Invalid") ? 400 : 503 });
	}
} } } });
var $$splitComponentImporter$2 = () => import("./payment.cancelled-BNy4k5Rd.mjs");
var Route$16 = createFileRoute("/payment/cancelled")({ component: lazyRouteComponent($$splitComponentImporter$2, "component") });
var $$splitComponentImporter$1 = () => import("./backlinks-EMf1Eghy.mjs");
var Route$15 = createFileRoute("/_authenticated/admin/backlinks")({
	head: () => ({ meta: [{ title: "Backlink outreach | Rylestate admin" }, {
		name: "robots",
		content: "noindex,nofollow"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
var $$splitComponentImporter = () => import("./new-rRX4bbSe.mjs");
var Route$14 = createFileRoute("/_authenticated/admin/new")({
	head: () => ({ meta: [
		{ title: "Add property — Real Estate admin" },
		{
			name: "description",
			content: "Manually add an authorized property listing with images."
		},
		{
			property: "og:title",
			content: "Add property — Real Estate admin"
		},
		{
			property: "og:description",
			content: "Manually add an authorized property listing with images."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
var statuses = [
	"prospect",
	"drafted",
	"sent",
	"responded",
	"acquired",
	"declined",
	"closed"
];
var linkTypes = [
	"unknown",
	"dofollow",
	"nofollow",
	"sponsored"
];
var verificationStatuses = [
	"not_checked",
	"verified",
	"missing",
	"redirected",
	"changed"
];
var url = stringType().trim().max(2048).refine((value) => {
	try {
		return new URL(value).protocol === "https:";
	} catch {
		return false;
	}
}, "Use a valid HTTPS URL.");
var fields = {
	domain: stringType().trim().min(1).max(253),
	domainUrl: url,
	authorityMetric: numberType().min(0).max(100).optional(),
	category: stringType().trim().min(1).max(80),
	contactName: stringType().trim().max(160).optional(),
	contactEmail: unionType([literalType(""), stringType().trim().email().max(254)]).optional(),
	outreachStatus: enumType(statuses).optional(),
	outreachDraft: stringType().max(1e4).optional(),
	responseNotes: stringType().max(5e3).optional(),
	guestPost: booleanType().optional(),
	backlinkUrl: unionType([literalType(""), url]).optional(),
	targetPage: stringType().trim().max(2048).optional(),
	anchorText: stringType().trim().max(300).optional(),
	linkType: enumType(linkTypes).optional(),
	acquiredAt: unionType([literalType(""), coerce.date()]).optional(),
	verificationStatus: enumType(verificationStatuses).optional(),
	verifiedAt: unionType([literalType(""), coerce.date()]).optional(),
	followUpAt: unionType([literalType(""), coerce.date()]).optional(),
	notes: stringType().max(1e4).optional()
};
var createSchema = objectType(fields);
var updateSchema = objectType(fields).partial();
function cleanInput(value) {
	const out = { ...value };
	for (const key of [
		"acquiredAt",
		"verifiedAt",
		"followUpAt"
	]) if (out[key] === "") out[key] = null;
	if (typeof out["domain"] === "string") out["domain"] = out["domain"].toLowerCase().replace(/^www\./, "");
	return out;
}
async function requireAdmin(request) {
	let user;
	try {
		user = await resolveAuthUser(request);
	} catch {
		user = void 0;
	}
	if (user?.roles.includes("admin")) return user;
	const authorization = request.headers.get("authorization") ?? "";
	const token = authorization.startsWith("Bearer ") ? authorization.slice(7).trim() : "";
	if (!token) return void 0;
	try {
		const { supabaseAdmin } = await import("./client.server-DsoOrBXD.mjs");
		const { data, error } = await supabaseAdmin.auth.getUser(token);
		if (error || !data.user) return void 0;
		const role = await supabaseAdmin.rpc("has_role", {
			_user_id: data.user.id,
			_role: "admin"
		});
		return !role.error && role.data ? { id: data.user.id } : void 0;
	} catch {
		return;
	}
}
function unauthorized() {
	return Response.json({ error: "Administrator access is required." }, { status: 401 });
}
async function listBacklinks(request) {
	if (!await requireAdmin(request)) return unauthorized();
	try {
		await connectMongo();
		const items = await BacklinkOpportunity.find().sort({ updatedAt: -1 }).limit(1e3).lean();
		const start = /* @__PURE__ */ new Date();
		start.setDate(1);
		start.setHours(0, 0, 0, 0);
		const next = new Date(start);
		next.setMonth(next.getMonth() + 1);
		const acquiredThisMonth = items.filter((item) => item.acquiredAt && item.acquiredAt >= start && item.acquiredAt < next).length;
		const summary = {
			total: items.length,
			prospects: items.filter((item) => ["prospect", "drafted"].includes(item.outreachStatus)).length,
			outreachActive: items.filter((item) => ["sent", "responded"].includes(item.outreachStatus)).length,
			acquired: items.filter((item) => item.outreachStatus === "acquired").length,
			acquiredThisMonth,
			followUpsDue: items.filter((item) => item.followUpAt && item.followUpAt <= /* @__PURE__ */ new Date() && ![
				"acquired",
				"declined",
				"closed"
			].includes(item.outreachStatus)).length,
			verificationNeeded: items.filter((item) => item.backlinkUrl && item.verificationStatus === "not_checked").length
		};
		return Response.json({
			items: items.map((item) => ({
				...item,
				id: String(item._id)
			})),
			summary
		}, { headers: { "Cache-Control": "private, no-store" } });
	} catch (error) {
		console.error("[backlinks] List failed", safeMongoError(error));
		return Response.json({ error: "Backlink opportunities could not be loaded." }, { status: 503 });
	}
}
async function createBacklink(request) {
	const user = await requireAdmin(request);
	if (!user) return unauthorized();
	const parsed = createSchema.safeParse(await request.json().catch(() => null));
	if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid backlink opportunity." }, { status: 400 });
	try {
		await connectMongo();
		const created = await BacklinkOpportunity.create({
			...cleanInput(parsed.data),
			createdBy: user.id
		});
		return Response.json({ item: {
			...created.toObject(),
			id: String(created._id)
		} }, {
			status: 201,
			headers: { "Cache-Control": "no-store" }
		});
	} catch (error) {
		console.error("[backlinks] Create failed", safeMongoError(error));
		return Response.json({ error: "Backlink opportunity could not be saved." }, { status: 503 });
	}
}
async function updateBacklink(request, id) {
	if (!await requireAdmin(request)) return unauthorized();
	if (!import_mongoose.Types.ObjectId.isValid(id)) return Response.json({ error: "Invalid opportunity ID." }, { status: 400 });
	const parsed = updateSchema.safeParse(await request.json().catch(() => null));
	if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid backlink update." }, { status: 400 });
	try {
		await connectMongo();
		const patch = cleanInput(parsed.data);
		if (parsed.data.outreachStatus === "acquired" && parsed.data.acquiredAt === void 0) patch["acquiredAt"] = /* @__PURE__ */ new Date();
		if (parsed.data.verificationStatus && parsed.data.verifiedAt === void 0) patch["verifiedAt"] = /* @__PURE__ */ new Date();
		const item = await BacklinkOpportunity.findByIdAndUpdate(id, { $set: patch }, {
			new: true,
			runValidators: true
		}).lean();
		if (!item) return Response.json({ error: "Opportunity not found." }, { status: 404 });
		return Response.json({ item: {
			...item,
			id: String(item._id)
		} }, { headers: { "Cache-Control": "no-store" } });
	} catch (error) {
		console.error("[backlinks] Update failed", safeMongoError(error));
		return Response.json({ error: "Backlink opportunity could not be updated." }, { status: 503 });
	}
}
async function deleteBacklink(request, id) {
	if (!await requireAdmin(request)) return unauthorized();
	if (!import_mongoose.Types.ObjectId.isValid(id)) return Response.json({ error: "Invalid opportunity ID." }, { status: 400 });
	try {
		await connectMongo();
		if (!await BacklinkOpportunity.findByIdAndDelete(id)) return Response.json({ error: "Opportunity not found." }, { status: 404 });
		return Response.json({ deleted: true });
	} catch (error) {
		console.error("[backlinks] Delete failed", safeMongoError(error));
		return Response.json({ error: "Backlink opportunity could not be deleted." }, { status: 503 });
	}
}
function previousMonthRange() {
	const now = /* @__PURE__ */ new Date();
	const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));
	const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 0));
	const format = (date) => date.toISOString().slice(0, 10);
	return {
		startDate: format(start),
		endDate: format(end)
	};
}
async function googleToken() {
	const email = process.env["GOOGLE_SERVICE_ACCOUNT_EMAIL"]?.trim();
	const key = process.env["GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY"]?.replaceAll("\\n", "\n");
	if (!email || !key) return null;
	const now = Math.floor(Date.now() / 1e3);
	const assertion = import_jsonwebtoken.default.sign({
		iss: email,
		scope: "https://www.googleapis.com/auth/webmasters.readonly https://www.googleapis.com/auth/analytics.readonly",
		aud: "https://oauth2.googleapis.com/token",
		iat: now,
		exp: now + 3600
	}, key, { algorithm: "RS256" });
	const response = await fetch("https://oauth2.googleapis.com/token", {
		method: "POST",
		headers: { "Content-Type": "application/x-www-form-urlencoded" },
		body: new URLSearchParams({
			grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
			assertion
		}),
		signal: AbortSignal.timeout(15e3)
	});
	if (!response.ok) throw new Error("Google authorization failed.");
	return (await response.json()).access_token ?? null;
}
async function backlinkAnalytics(request) {
	if (!await requireAdmin(request)) return unauthorized();
	const siteUrl = process.env["GOOGLE_SEARCH_CONSOLE_SITE_URL"]?.trim();
	const propertyId = process.env["GOOGLE_ANALYTICS_PROPERTY_ID"]?.trim();
	const dateRange = previousMonthRange();
	if (!Boolean(process.env["GOOGLE_SERVICE_ACCOUNT_EMAIL"] && process.env["GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY"]) || !siteUrl && !propertyId) return Response.json({
		configured: false,
		dateRange,
		message: "Set Google service account credentials and the Search Console site URL and/or GA4 property ID on the server to enable these reports."
	});
	try {
		const token = await googleToken();
		if (!token) return Response.json({
			configured: false,
			dateRange
		});
		const authorization = {
			Authorization: `Bearer ${token}`,
			"Content-Type": "application/json"
		};
		const tasks = [Promise.resolve(null), Promise.resolve(null)];
		if (siteUrl) tasks[0] = fetch(`https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`, {
			method: "POST",
			headers: authorization,
			body: JSON.stringify({
				...dateRange,
				dimensions: ["page"],
				rowLimit: 25
			}),
			signal: AbortSignal.timeout(15e3)
		}).then(async (response) => response.ok ? response.json() : Promise.reject(/* @__PURE__ */ new Error("Search Console report unavailable.")));
		if (propertyId && /^\d+$/.test(propertyId)) tasks[1] = fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`, {
			method: "POST",
			headers: authorization,
			body: JSON.stringify({
				dateRanges: [{ ...dateRange }],
				dimensions: [{ name: "sessionSourceMedium" }, { name: "pagePath" }],
				metrics: [{ name: "sessions" }, { name: "activeUsers" }],
				dimensionFilter: { filter: {
					fieldName: "sessionMedium",
					stringFilter: {
						matchType: "EXACT",
						value: "referral"
					}
				} },
				limit: 50
			}),
			signal: AbortSignal.timeout(15e3)
		}).then(async (response) => response.ok ? response.json() : Promise.reject(/* @__PURE__ */ new Error("Analytics referral report unavailable.")));
		const [search, analytics] = await Promise.allSettled(tasks);
		return Response.json({
			configured: true,
			dateRange,
			searchConsole: search.status === "fulfilled" ? search.value : null,
			searchConsoleAvailable: search.status === "fulfilled" && search.value != null,
			analytics: analytics.status === "fulfilled" ? analytics.value : null,
			analyticsAvailable: analytics.status === "fulfilled" && analytics.value != null
		}, { headers: { "Cache-Control": "private, no-store" } });
	} catch {
		return Response.json({
			configured: true,
			dateRange,
			error: "Google reporting could not be loaded. Check server configuration and property permissions."
		}, { status: 503 });
	}
}
var Route$13 = createFileRoute("/api/admin/backlinks")({ server: { handlers: {
	GET: ({ request }) => listBacklinks(request),
	POST: ({ request }) => createBacklink(request)
} } });
var Route$12 = createFileRoute("/api/agents/$id")({ server: { handlers: { GET: ({ params }) => readAgent(params.id) } } });
var Route$11 = createFileRoute("/api/agents/search")({ server: { handlers: { GET: ({ request }) => {
	const query = new URL(request.url).searchParams.get("q")?.trim();
	if (!query) return Response.json({ error: "Enter an agent name or brokerage to search." }, { status: 400 });
	return listAgents(request, query);
} } } });
function matchesSavedSearch(listing, filters) {
	const term = [
		listing.title,
		listing.category,
		listing.address,
		listing.city,
		listing.state
	].join(" ").toLowerCase();
	const q = filters.q?.trim().toLowerCase();
	const city = (filters.city ?? "").trim().toLowerCase();
	const region = (filters.state ?? filters.region ?? "").trim().toLowerCase();
	if (q && !term.includes(q)) return false;
	if (city && !listing.city.toLowerCase().includes(city) && !listing.address.toLowerCase().includes(city)) return false;
	if (region && !listing.state.toLowerCase().includes(region)) return false;
	if (filters.minPrice && (listing.price == null || listing.price < Number(filters.minPrice))) return false;
	if (filters.maxPrice && (listing.price == null || listing.price > Number(filters.maxPrice))) return false;
	const bedrooms = filters.minBedrooms ?? filters.bedrooms;
	if (bedrooms && (listing.bedrooms == null || listing.bedrooms < Number(bedrooms))) return false;
	if (filters.status && listing.status?.toLowerCase() !== filters.status.toLowerCase()) return false;
	if (filters.category && !(listing.category ?? "").toLowerCase().includes(filters.category.toLowerCase())) return false;
	return true;
}
function changedListingFields(previous, current) {
	const changes = [];
	if (current.actualPrice && previous.price != null && current.price != null && previous.price !== current.price) changes.push({
		type: "price_changed",
		oldValue: previous.price,
		newValue: current.price
	});
	if (previous.status && current.status && previous.status !== current.status) changes.push({
		type: "status_changed",
		oldValue: previous.status,
		newValue: current.status
	});
	if (previous.auctionDate && current.auctionDate && previous.auctionDate !== current.auctionDate) changes.push({
		type: "auction_changed",
		oldValue: previous.auctionDate,
		newValue: current.auctionDate
	});
	return changes;
}
function listingEventKey(searchId, source, listingId, type, oldValue, newValue) {
	return [
		searchId,
		source,
		listingId,
		type,
		oldValue,
		newValue
	].filter((value) => value !== void 0).join(":");
}
function mapStaticListings() {
	const mapRecord = (item, source, id) => ({
		source,
		id,
		title: item.title,
		category: item.dealCategory ?? item.propertyType ?? item.categorySlug,
		address: item.address ?? item.title,
		city: item.city ?? item.location,
		state: item.state ?? item.prefecture ?? "",
		price: item.priceUsd > 0 ? item.priceUsd : null,
		status: item.status ?? item.leadStatus ?? null,
		image: item.images[0] ?? null,
		url: `/property/${encodeURIComponent(item.id)}`,
		bedrooms: item.bedrooms ?? null,
		bathrooms: item.bathrooms ?? null,
		size: item.floorArea ?? null,
		actualPrice: false,
		auctionDate: item.auctionDate ?? null
	});
	return [...usListings.map((item) => mapRecord(item, "us-static", item.id)), ...tranchiProperties.map((item) => mapRecord(item, "tranchi-static", item.sourcePropertyId))];
}
function mapJapanListings() {
	return properties.map((item) => ({
		source: "japan-static",
		id: item.id,
		title: item.title,
		category: item.propertyType,
		address: item.location,
		city: item.location,
		state: item.prefecture,
		price: item.priceUsd > 0 ? item.priceUsd : null,
		status: null,
		image: item.images[0] ?? null,
		url: `/property/${encodeURIComponent(item.id)}`,
		bedrooms: item.bedrooms ?? null,
		bathrooms: item.bathrooms ?? null,
		size: item.floorArea ?? null,
		actualPrice: false,
		auctionDate: null
	}));
}
function repliersParams(filters) {
	const params = new URLSearchParams({
		resultsPerPage: "48",
		pageNum: "1"
	});
	const location = filters.city?.trim() ?? "";
	if (/^\d{5}(?:-\d{4})?$/.test(location)) params.set("zip", location);
	else if (location) params.set("city", location);
	const region = filters.region?.trim() ?? "";
	if (/^[a-z]{2}$/i.test(region)) params.set("state", region.toUpperCase());
	else if (region) params.set("area", region);
	if (filters.kind && filters.kind !== "all") params.set("type", filters.kind);
	if (filters.minPrice) params.set("minPrice", filters.minPrice);
	if (filters.maxPrice) params.set("maxPrice", filters.maxPrice);
	if (filters.minBedrooms) params.set("minBedrooms", filters.minBedrooms);
	return params;
}
function mapMls(item) {
	const address = item.address ?? {};
	const details = item.details ?? {};
	const text = (value) => typeof value === "string" || typeof value === "number" ? String(value) : "";
	const rawImage = (Array.isArray(item.images) ? item.images : [])[0];
	const image = typeof rawImage === "string" ? rawImage : rawImage && typeof rawImage === "object" ? rawImage.url ?? rawImage.path ?? null : null;
	const mlsNumber = text(item.mlsNumber);
	const boardId = text(item.boardId);
	const id = boardId ? `${boardId}~${mlsNumber}` : mlsNumber;
	const price = Number(item.listPrice ?? item.price);
	return {
		source: "repliers",
		id,
		title: text(details.propertyType) || "MLS listing",
		category: text(details.propertyType),
		address: [
			address.streetNumber,
			address.streetName,
			address.streetSuffix
		].map(text).filter(Boolean).join(" "),
		city: text(address.city),
		state: text(address.state),
		price: Number.isFinite(price) && price > 0 ? price : null,
		status: text(item.status) || null,
		image: typeof image === "string" && /^https?:\/\//i.test(image) ? image : null,
		url: `/properties/${encodeURIComponent(id)}`,
		bedrooms: Number(details.numBedrooms) || null,
		bathrooms: Number(details.numBathrooms) || null,
		size: Number(details.sqft) || null,
		actualPrice: Number.isFinite(price) && price > 0,
		auctionDate: text(item.auctionDate) || null
	};
}
function escapeHtml(value) {
	return value.replace(/[&<>"']/g, (char) => ({
		"&": "&amp;",
		"<": "&lt;",
		">": "&gt;",
		"\"": "&quot;",
		"'": "&#39;"
	})[char] ?? char);
}
function resultsUrl(search, baseUrl) {
	const filters = search.filters;
	if (filters.source === "japan") return `${baseUrl}/search${filters.q ? `?q=${encodeURIComponent(filters.q)}` : ""}`;
	const params = new URLSearchParams();
	const keys = filters.source === "mls" ? [
		"city",
		"region",
		"kind",
		"minPrice",
		"maxPrice",
		"minBedrooms"
	] : [
		"q",
		"minPrice",
		"maxPrice",
		"state",
		"city",
		"category",
		"bedrooms",
		"status"
	];
	for (const key of keys) if (filters[key]) params.set(key, filters[key]);
	return `${baseUrl}${filters.source === "mls" ? "/properties" : "/us-properties"}${params.size ? `?${params.toString()}` : ""}`;
}
async function unsubscribeSignature(searchId, userId) {
	const secret = process.env["SAVED_SEARCH_UNSUBSCRIBE_SECRET"];
	if (!secret) throw new Error("Missing unsubscribe signing secret");
	const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), {
		name: "HMAC",
		hash: "SHA-256"
	}, false, ["sign"]);
	const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${searchId}:${userId}`));
	return Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
async function sendDigest(search, email, events) {
	const apiKey = process.env["RESEND_API_KEY"];
	const from = process.env["ALERT_FROM_EMAIL"];
	const baseUrl = process.env["APP_BASE_URL"]?.replace(/\/$/, "");
	if (!apiKey || !from || !baseUrl) throw new Error("Email alert provider is not configured");
	const unsubscribe = `${baseUrl}/api/alerts/unsubscribe?search=${encodeURIComponent(search.id)}&sig=${await unsubscribeSignature(search.id, search.user_id)}`;
	const rows = events.map((event) => {
		const listing = event.current_value;
		const title = escapeHtml(listing.title || listing.address || "Property listing");
		const address = escapeHtml([
			listing.address,
			listing.city,
			listing.state
		].filter(Boolean).join(", "));
		const price = listing.price == null ? "Price unavailable" : new Intl.NumberFormat("en-US", {
			style: "currency",
			currency: "USD",
			maximumFractionDigits: 0
		}).format(listing.price);
		const priceLabel = listing.actualPrice ? "List price" : "Reported price";
		const reason = event.event_type === "new" ? "New match for your saved search" : event.event_type === "price_changed" ? "Listing price changed" : event.event_type === "status_changed" ? "Listing status changed" : "Auction date changed";
		const previous = event.previous_value == null ? "" : escapeHtml(String(event.previous_value));
		const change = event.event_type === "price_changed" ? `<p>Price changed from <strong>$${previous}</strong> to <strong>${price}</strong>.</p>` : event.event_type === "status_changed" ? `<p>Status changed from <strong>${previous}</strong> to <strong>${escapeHtml(listing.status ?? "Unavailable")}</strong>.</p>` : event.event_type === "auction_changed" ? `<p>Auction date changed from <strong>${previous}</strong> to <strong>${escapeHtml(listing.auctionDate ?? "Unavailable")}</strong>.</p>` : "";
		return `<article style="padding:20px 0;border-bottom:1px solid #334155">${listing.image ? `<img src="${escapeHtml(listing.image)}" alt="" width="560" style="display:block;width:100%;max-width:560px;border-radius:12px;margin:0 0 14px" />` : ""}<p style="color:#93c5fd">${escapeHtml(reason)}</p><h2 style="font-size:20px;margin:8px 0">${title}</h2><p>${address}</p><p>Matches your saved search criteria.</p><p><strong>${priceLabel}: ${price}</strong>${listing.status ? ` · ${escapeHtml(listing.status)}` : ""}</p>${change}${listing.bedrooms != null ? `<p>${listing.bedrooms} beds${listing.bathrooms != null ? ` · ${listing.bathrooms} baths` : ""}${listing.size ? ` · ${listing.size.toLocaleString()} sq ft` : ""}</p>` : ""}<p><a href="${baseUrl}${listing.url}" style="color:#60a5fa">View property</a></p></article>`;
	}).join("");
	const html = `<div style="font-family:Arial,sans-serif;background:#0b1423;color:#f8fafc;padding:28px;max-width:640px;margin:auto"><p style="color:#93c5fd">RYLESTATE · SAVED SEARCH ALERT</p><h1 style="font-size:26px">${escapeHtml(search.name)}</h1><p>We found ${events.length} new or changed ${events.length === 1 ? "listing" : "listings"} for your saved search.</p>${rows}<p style="margin-top:24px"><a href="${resultsUrl(search, baseUrl)}" style="color:#60a5fa">View matching properties</a> · <a href="${baseUrl}/saved" style="color:#60a5fa">Manage saved searches</a> · <a href="${unsubscribe}" style="color:#94a3b8">Unsubscribe from this search</a></p></div>`;
	const response = await fetch("https://api.resend.com/emails", {
		method: "POST",
		headers: {
			Authorization: `Bearer ${apiKey}`,
			"Content-Type": "application/json"
		},
		body: JSON.stringify({
			from,
			to: [email],
			subject: `${events.length} update${events.length === 1 ? "" : "s"} for ${search.name}`,
			html
		}),
		signal: AbortSignal.timeout(15e3)
	});
	if (!response.ok) throw new Error(`Email provider returned ${response.status}`);
}
async function runMonitorUnlocked() {
	const { data: cursorRow } = await db.from("saved_search_monitor_lock").select("last_search_id").eq("id", true).maybeSingle();
	const cursor = cursorRow?.last_search_id;
	let query = db.from("saved_searches").select("id, user_id, name, filters, alerts_enabled, alert_frequency, last_notification_at, last_checked_at").eq("alerts_enabled", true).in("alert_frequency", ["daily", "weekly"]).order("id").limit(50);
	if (cursor) query = query.gt("id", cursor);
	let { data: searches, error } = await query;
	if (error) throw error;
	if ((!searches || searches.length === 0) && cursor) {
		const wrapped = await db.from("saved_searches").select("id, user_id, name, filters, alerts_enabled, alert_frequency, last_notification_at, last_checked_at").eq("alerts_enabled", true).in("alert_frequency", ["daily", "weekly"]).order("id").limit(50);
		searches = wrapped.data;
		error = wrapped.error;
		if (error) throw error;
	}
	const results = {
		checked: 0,
		failed: 0,
		discovered: 0,
		emailed: 0
	};
	const staticListings = mapStaticListings();
	const japanListings = mapJapanListings();
	for (const search of searches ?? []) try {
		let listings = [];
		let sourceMatchCount = null;
		if (search.filters.source === "mls") try {
			const response = await searchListings(repliersParams(search.filters));
			listings = response.listings.map(mapMls);
			sourceMatchCount = typeof response.count === "number" && Number.isInteger(response.count) && response.count >= 0 ? response.count : response.listings.length < 48 ? response.listings.length : null;
		} catch (cause) {
			console.warn("[saved-search-monitor] MLS source unavailable for one search", cause instanceof Error ? cause.name : "UnknownError");
			results.failed++;
			continue;
		}
		else if (search.filters.source === "us") listings = staticListings;
		else if (search.filters.source === "japan") listings = japanListings;
		else listings = [];
		const matches = listings.filter((listing) => matchesSavedSearch(listing, search.filters));
		const supportedMlsCountFilters = /* @__PURE__ */ new Set([
			"source",
			"city",
			"region",
			"kind",
			"minPrice",
			"maxPrice",
			"minBedrooms"
		]);
		const upstreamCountIsExact = Object.keys(search.filters).every((key) => supportedMlsCountFilters.has(key));
		const matchCount = search.filters.source !== "mls" ? matches.length : sourceMatchCount !== null && upstreamCountIsExact ? sourceMatchCount : listings.length < 48 ? matches.length : null;
		for (const listing of matches) {
			const { data: existing, error: readError } = await db.from("saved_search_matches").select("id, listing_state").eq("saved_search_id", search.id).eq("source", listing.source).eq("listing_id", listing.id).maybeSingle();
			if (readError) throw readError;
			const state = {
				price: listing.actualPrice ? listing.price : null,
				status: listing.status,
				auctionDate: listing.auctionDate
			};
			if (!existing) {
				const { error: insertError } = await db.from("saved_search_matches").insert({
					saved_search_id: search.id,
					source: listing.source,
					listing_id: listing.id,
					listing_state: state
				});
				if (insertError) throw insertError;
				if (search.last_checked_at) {
					const eventKey = listingEventKey(search.id, listing.source, listing.id, "new");
					const { error: eventError } = await db.from("saved_search_events").upsert({
						saved_search_id: search.id,
						source: listing.source,
						listing_id: listing.id,
						event_type: "new",
						event_key: eventKey,
						current_value: listing
					}, {
						onConflict: "event_key",
						ignoreDuplicates: true
					});
					if (eventError) throw eventError;
					results.discovered++;
				}
			} else {
				const previous = existing.listing_state;
				const changes = changedListingFields(previous, listing);
				for (const { type, oldValue, newValue } of changes) {
					const eventKey = listingEventKey(search.id, listing.source, listing.id, type, oldValue, newValue);
					const { error: eventError } = await db.from("saved_search_events").upsert({
						saved_search_id: search.id,
						source: listing.source,
						listing_id: listing.id,
						event_type: type,
						event_key: eventKey,
						previous_value: oldValue,
						current_value: listing
					}, {
						onConflict: "event_key",
						ignoreDuplicates: true
					});
					if (eventError) throw eventError;
					results.discovered++;
				}
				const { error: updateMatchError } = await db.from("saved_search_matches").update({
					listing_state: state,
					last_seen_at: (/* @__PURE__ */ new Date()).toISOString()
				}).eq("id", existing.id);
				if (updateMatchError) throw updateMatchError;
			}
		}
		const checkedAt = (/* @__PURE__ */ new Date()).toISOString();
		const { error: markError } = await db.from("saved_searches").update({
			last_checked_at: checkedAt,
			last_match_count: matchCount,
			match_count_checked_at: checkedAt
		}).eq("id", search.id);
		if (markError) throw markError;
		results.checked++;
		const now = Date.now();
		const notifiedAt = search.last_notification_at ? Date.parse(search.last_notification_at) : 0;
		if (!(search.alert_frequency === "daily" ? now - notifiedAt >= 828e5 : (/* @__PURE__ */ new Date()).getUTCDay() === 1 && now - notifiedAt >= 5184e5)) continue;
		const { data: events, error: eventsError } = await db.from("saved_search_events").select("*").eq("saved_search_id", search.id).is("sent_at", null).order("created_at", { ascending: true }).limit(10);
		if (eventsError) throw eventsError;
		if (!events?.length) continue;
		const { data: userData, error: userError } = await supabaseAdmin.auth.admin.getUserById(search.user_id);
		if (userError) throw userError;
		const email = userData.user?.email;
		if (!email || !userData.user?.email_confirmed_at) continue;
		await sendDigest(search, email, events);
		const ids = events.map((event) => event.id);
		const { error: sentError } = await db.from("saved_search_events").update({ sent_at: (/* @__PURE__ */ new Date()).toISOString() }).in("id", ids);
		if (sentError) throw sentError;
		await db.from("saved_searches").update({ last_notification_at: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", search.id);
		results.emailed++;
	} catch (cause) {
		results.failed++;
		console.error("[saved-search-monitor] Search processing failed", {
			searchId: search.id,
			errorName: cause instanceof Error ? cause.name : "UnknownError"
		});
	}
	if (searches?.length) {
		const { error: cursorError } = await db.from("saved_search_monitor_lock").update({ last_search_id: searches[searches.length - 1].id }).eq("id", true);
		if (cursorError) throw cursorError;
	}
	return results;
}
async function runSavedSearchMonitor() {
	const { data: acquired, error } = await db.rpc("acquire_saved_search_monitor_lock");
	if (error) throw error;
	if (!acquired) return {
		checked: 0,
		failed: 0,
		discovered: 0,
		emailed: 0,
		lockSkipped: true
	};
	try {
		return {
			...await runMonitorUnlocked(),
			lockSkipped: false
		};
	} finally {
		const { error: releaseError } = await db.rpc("release_saved_search_monitor_lock");
		if (releaseError) console.error("[saved-search-monitor] Could not release monitor lock", releaseError.message);
	}
}
async function disableAlertsWithSignature(searchId, signature) {
	const { data: search, error } = await db.from("saved_searches").select("id, user_id").eq("id", searchId).maybeSingle();
	if (error || !search) return false;
	const expected = await unsubscribeSignature(search.id, search.user_id);
	if (signature.length !== expected.length) return false;
	let mismatch = 0;
	for (let index = 0; index < expected.length; index++) mismatch |= expected.charCodeAt(index) ^ signature.charCodeAt(index);
	if (mismatch !== 0) return false;
	const { error: updateError } = await db.from("saved_searches").update({
		alerts_enabled: false,
		alert_frequency: "disabled"
	}).eq("id", search.id);
	return !updateError;
}
function page(message, form = "") {
	return new Response(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Saved search alerts</title></head><body style="margin:0;background:#0b1423;color:#f8fafc;font:16px Arial,sans-serif"><main style="max-width:520px;margin:12vh auto;padding:32px;border:1px solid #334155;border-radius:16px;background:#172235"><h1 style="margin-top:0">Saved search alerts</h1><p>${message}</p>${form}</main></body></html>`, { headers: {
		"Content-Type": "text/html; charset=utf-8",
		"Cache-Control": "no-store"
	} });
}
var Route$10 = createFileRoute("/api/alerts/unsubscribe")({ server: { handlers: {
	GET: async ({ request }) => {
		const url = new URL(request.url);
		const search = url.searchParams.get("search") ?? "";
		const sig = url.searchParams.get("sig") ?? "";
		if (!/^[0-9a-f-]{36}$/i.test(search) || !/^[0-9a-f]{64}$/i.test(sig)) return page("This unsubscribe link is invalid or expired.");
		return page("Confirm to stop email alerts for this saved search.", `<form method="post"><input type="hidden" name="search" value="${search}"><input type="hidden" name="sig" value="${sig}"><button style="border:0;border-radius:8px;background:#3b82f6;color:white;padding:12px 18px;font-weight:bold">Unsubscribe from this search</button></form>`);
	},
	POST: async ({ request }) => {
		const form = await request.formData();
		const search = String(form.get("search") ?? "");
		const sig = String(form.get("sig") ?? "");
		if (!/^[0-9a-f-]{36}$/i.test(search) || !/^[0-9a-f]{64}$/i.test(sig)) return page("This unsubscribe link is invalid or expired.");
		try {
			return page(await disableAlertsWithSignature(search, sig) ? "Email alerts for this saved search are now turned off." : "This unsubscribe link is invalid or expired.");
		} catch {
			return page("We could not update your alert preference. Please try again later.");
		}
	}
} } });
var MAX_RESUME_BYTES = 5242880;
var allowedPositions = /* @__PURE__ */ new Set([
	"Frontend Developer",
	"Backend Developer",
	"Full Stack Developer",
	"UI/UX Designer",
	"Digital Marketing Executive",
	"SEO Specialist",
	"Business Development Executive",
	"Sales & Partnerships Associate",
	"Real Estate Operations Executive",
	"Customer Success Executive",
	"General Application"
]);
var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
var phonePattern = /^[+\d().\s-]{7,40}$/;
function fail(message, status) {
	return Response.json({
		ok: false,
		message
	}, {
		status,
		headers: { "Cache-Control": "no-store" }
	});
}
async function submitCareerApplication(request) {
	if (Number(request.headers.get("content-length") ?? 0) > 5373952) return fail("Your application is too large. Resume files must be no larger than 5 MB.", 413);
	const origin = request.headers.get("origin");
	if (origin && origin !== new URL(request.url).origin) return fail("Invalid request origin.", 403);
	let form;
	try {
		form = await request.formData();
	} catch {
		return fail("Please submit the application form again.", 400);
	}
	if (String(form.get("website") ?? "").trim()) return Response.json({ ok: true }, {
		status: 201,
		headers: { "Cache-Control": "no-store" }
	});
	const fullName = String(form.get("fullName") ?? "").trim();
	const email = String(form.get("email") ?? "").trim().toLowerCase();
	const phone = String(form.get("phone") ?? "").trim();
	const position = String(form.get("position") ?? "").trim();
	const linkedin = String(form.get("linkedin") ?? "").trim();
	const introduction = String(form.get("introduction") ?? "").trim();
	const resume = form.get("resume");
	if (fullName.length < 2 || fullName.length > 120) return fail("Enter your full name (2–120 characters).", 400);
	if (email.length > 254 || !emailPattern.test(email)) return fail("Enter a valid email address.", 400);
	if (!phonePattern.test(phone)) return fail("Enter a valid phone number.", 400);
	if (!allowedPositions.has(position)) return fail("Select a listed role or general application.", 400);
	if (introduction.length < 20 || introduction.length > 2e3) return fail("Your introduction must be between 20 and 2,000 characters.", 400);
	if (linkedin) try {
		const url = new URL(linkedin);
		if (url.protocol !== "https:" || !/(^|\.)linkedin\.com$/i.test(url.hostname)) throw new Error();
	} catch {
		return fail("Enter a valid LinkedIn profile URL.", 400);
	}
	if (!(resume instanceof File)) return fail("Upload your resume as a PDF.", 400);
	if (resume.size < 8 || resume.size > MAX_RESUME_BYTES) return fail("Your PDF must be no larger than 5 MB.", 400);
	if (resume.type !== "application/pdf") return fail("Only PDF resumes are accepted.", 400);
	const resumeBytes = new Uint8Array(await resume.arrayBuffer());
	if (new TextDecoder().decode(resumeBytes.subarray(0, 5)) !== "%PDF-") return fail("The uploaded file is not a valid PDF.", 400);
	try {
		await connectMongo();
		await CareerApplication.create({
			fullName,
			email,
			phone,
			position,
			resume: Buffer$1.from(resumeBytes),
			resumeContentType: "application/pdf",
			resumeFilename: `${randomUUID()}.pdf`,
			...linkedin ? { linkedinUrl: linkedin } : {},
			introduction
		});
	} catch (error) {
		console.error("[Careers] Application save failed:", safeMongoError(error));
		return fail("We could not save your application. Please try again later.", 503);
	}
	return Response.json({ ok: true }, {
		status: 201,
		headers: { "Cache-Control": "no-store" }
	});
}
var Route$9 = createFileRoute("/api/careers/applications")({ server: { handlers: { POST: ({ request }) => submitCareerApplication(request) } } });
var Route$8 = createFileRoute("/api/cron/saved-searches")({ server: { handlers: { GET: async ({ request }) => {
	const secret = process.env["SAVED_SEARCH_CRON_SECRET"];
	const authorization = request.headers.get("authorization") ?? "";
	if (!secret || authorization !== `Bearer ${secret}`) return Response.json({ error: "Unauthorized" }, {
		status: 401,
		headers: { "Cache-Control": "no-store" }
	});
	try {
		const summary = await runSavedSearchMonitor();
		return Response.json(summary, { headers: { "Cache-Control": "no-store" } });
	} catch (error) {
		console.error("[saved-search-monitor] Scheduled run failed", error instanceof Error ? error.name : "UnknownError");
		return Response.json({ error: "Monitor run failed" }, {
			status: 500,
			headers: { "Cache-Control": "no-store" }
		});
	}
} } } });
var Route$7 = createFileRoute("/api/live-intelligence/$id")({ server: { handlers: { GET: async ({ params }) => {
	const snapshot = apifyForeclosures.find((listing) => listing.id === params.id);
	if (snapshot) return Response.json({
		dataSource: "recorded-snapshot",
		property: {
			...snapshot,
			price: snapshot.priceUsd,
			currency: "USD",
			source: "Recorded Rylestate snapshot",
			sourceUrl: snapshot.sourceUrl ?? null,
			images: (snapshot.images ?? []).map((url, index) => ({
				url,
				sortOrder: index
			})),
			features: snapshot.tags ?? [],
			buildingArea: snapshot.floorArea ?? null,
			lastCheckedAt: snapshot.lastCheckedAt ?? null
		}
	}, { headers: { "Cache-Control": "private, max-age=60" } });
	try {
		const property = await getIntelligencePropertyDetail(params.id);
		if (!property) return Response.json({ error: "Property not found." }, { status: 404 });
		return Response.json({
			dataSource: "mongodb",
			property
		}, { headers: { "Cache-Control": "private, max-age=15, stale-while-revalidate=30" } });
	} catch (error) {
		console.error("[live-intelligence] Property detail request failed", safeMongoError(error));
		return Response.json({ error: "Property details are temporarily unavailable." }, { status: 503 });
	}
} } } });
var Route$6 = createFileRoute("/api/properties/$id")({ server: { handlers: { GET: async ({ params }) => {
	try {
		return Response.json(await getListing(params.id), { headers: { "Cache-Control": "private, max-age=10" } });
	} catch (error) {
		return errorResponse(error);
	}
} } } });
var Route$5 = createFileRoute("/api/properties/filters")({ server: { handlers: { GET: async () => {
	try {
		const listings = (await searchListings(new URLSearchParams("resultsPerPage=48"))).listings ?? [];
		return Response.json({
			propertyTypes: [...new Set(listings.map((x) => x.details?.propertyType ?? x.propertyType).filter(Boolean))],
			basedOnCurrentResults: true
		});
	} catch (error) {
		return errorResponse(error);
	}
} } } });
var Route$4 = createFileRoute("/api/property-intelligence/details")({ server: { handlers: { GET: async ({ request }) => {
	try {
		const data = await getRentCastDetails(new URL(request.url).searchParams);
		return Response.json(data, { headers: { "Cache-Control": "private, max-age=300, stale-while-revalidate=900" } });
	} catch (error) {
		return rentCastErrorResponse(error);
	}
} } } });
var Route$3 = createFileRoute("/api/rentals/$id")({ server: { handlers: { GET: async ({ params }) => {
	try {
		const id = params.id;
		const conditions = [{ sourceListingId: id }, { legacyId: id }];
		if (/^[a-f\d]{24}$/i.test(id)) conditions.push({ _id: new import_mongoose.Types.ObjectId(id) });
		const record = await (async () => {
			try {
				await connectMongo();
				return await PropertyModel.findOne({
					$or: conditions,
					country: "United States",
					listingType: "rent",
					status: { $in: ["published", "active"] }
				}).lean();
			} catch {
				return null;
			}
		})();
		if (record) return Response.json({
			id: String(record._id),
			title: record.title,
			address: record.address ?? null,
			city: record.city ?? null,
			state: record.state ?? null,
			zipCode: record.postalCode ?? null,
			price: record.price ?? null,
			bedrooms: record.bedrooms ?? null,
			bathrooms: record.bathrooms ?? null,
			buildingArea: record.buildingArea ?? null,
			propertyType: record.propertyType ?? null,
			status: record.status,
			description: record.description ?? null,
			amenities: record.features ?? [],
			images: (record.images ?? []).map((image) => typeof image === "string" ? image : image && typeof image === "object" && "url" in image ? image.url : void 0).filter((image) => typeof image === "string"),
			availableDate: record.metadata?.availableDate ?? null,
			source: record.source,
			sourceUrl: record.sourceUrl ?? null
		});
		const listing = await getApifyRentalById(id);
		if (!listing) return Response.json({ error: "Rental listing not found." }, { status: 404 });
		return Response.json({
			id: listing.zpid,
			title: listing.buildingName || listing.addressLine1 || `Rental home in ${listing.city}`,
			address: listing.addressLine1 || listing.address || null,
			city: listing.city,
			state: listing.state,
			zipCode: listing.zipCode ?? null,
			price: listing.monthlyRent ?? listing.minRent ?? listing.price ?? null,
			bedrooms: listing.beds ?? null,
			bathrooms: listing.bathrooms ?? null,
			propertyType: listing.propertyType ?? null,
			status: listing.statusText || "For Rent",
			description: listing.description ?? null,
			amenities: listing.amenities ?? [],
			images: [listing.imgSrc],
			availableDate: listing.availableDate ?? null,
			source: listing.source || "Apify rental feed",
			sourceUrl: listing.sourceUrl ?? listing.detailUrl ?? null
		});
	} catch {
		return Response.json({ error: "Rental details could not be loaded." }, { status: 503 });
	}
} } } });
var Route$2 = createFileRoute("/api/admin/agents/sync")({ server: { handlers: { POST: ({ request }) => syncAgents(request) } } });
var Route$1 = createFileRoute("/api/admin/backlinks/$id")({ server: { handlers: {
	PATCH: ({ request, params }) => updateBacklink(request, params.id),
	DELETE: ({ request, params }) => deleteBacklink(request, params.id)
} } });
var Route = createFileRoute("/api/admin/backlinks/analytics")({ server: { handlers: { GET: ({ request }) => backlinkAnalytics(request) } } });
var IndexRoute = Route$39.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$40
});
var AuthenticatedRouteRoute = Route$38.update({
	id: "/_authenticated",
	getParentRoute: () => Route$40
});
var ArticlesRoute = Route$37.update({
	id: "/articles",
	path: "/articles",
	getParentRoute: () => Route$40
});
var CareersRoute = Route$36.update({
	id: "/careers",
	path: "/careers",
	getParentRoute: () => Route$40
});
var CompareRoute = Route$35.update({
	id: "/compare",
	path: "/compare",
	getParentRoute: () => Route$40
});
var ConsultRoute = Route$34.update({
	id: "/consult",
	path: "/consult",
	getParentRoute: () => Route$40
});
var DashboardRoute = Route$33.update({
	id: "/dashboard",
	path: "/dashboard",
	getParentRoute: () => Route$40
});
var FindAnAgentRoute = Route$44.update({
	id: "/find-an-agent",
	path: "/find-an-agent",
	getParentRoute: () => Route$40
});
var JapanPropertiesRoute = Route$32.update({
	id: "/japan-properties",
	path: "/japan-properties",
	getParentRoute: () => Route$40
});
var LiveIntelligenceRoute = Route$31.update({
	id: "/live-intelligence",
	path: "/live-intelligence",
	getParentRoute: () => Route$40
});
var LoginRoute = Route$30.update({
	id: "/login",
	path: "/login",
	getParentRoute: () => Route$40
});
var MapRoute = Route$45.update({
	id: "/map",
	path: "/map",
	getParentRoute: () => Route$40
});
var PricingRoute = Route$29.update({
	id: "/pricing",
	path: "/pricing",
	getParentRoute: () => Route$40
});
var ProfileRoute = Route$28.update({
	id: "/profile",
	path: "/profile",
	getParentRoute: () => Route$40
});
var PropertiesRoute = Route$46.update({
	id: "/properties",
	path: "/properties",
	getParentRoute: () => Route$40
});
var PropertyIntelligenceRoute = Route$27.update({
	id: "/property-intelligence",
	path: "/property-intelligence",
	getParentRoute: () => Route$40
});
var RentRewardsRoute = Route$26.update({
	id: "/rent-rewards",
	path: "/rent-rewards",
	getParentRoute: () => Route$40
});
var RentalMarketReportRoute = Route$47.update({
	id: "/rental-market-report",
	path: "/rental-market-report",
	getParentRoute: () => Route$40
});
var SavedRoute = Route$25.update({
	id: "/saved",
	path: "/saved",
	getParentRoute: () => Route$40
});
var SavedPropertiesRoute = Route$24.update({
	id: "/saved-properties",
	path: "/saved-properties",
	getParentRoute: () => Route$40
});
var SearchRoute = Route$48.update({
	id: "/search",
	path: "/search",
	getParentRoute: () => Route$40
});
var SignupRoute = Route$23.update({
	id: "/signup",
	path: "/signup",
	getParentRoute: () => Route$40
});
var SitemapRoute = Route$49.update({
	id: "/sitemap",
	path: "/sitemap",
	getParentRoute: () => Route$40
});
var UsPropertiesRoute = Route$50.update({
	id: "/us-properties",
	path: "/us-properties",
	getParentRoute: () => Route$40
});
var AuthenticatedRewardsRoute = Route$22.update({
	id: "/rewards",
	path: "/rewards",
	getParentRoute: () => AuthenticatedRouteRoute
});
var ApiAgentsRoute = Route$21.update({
	id: "/api/agents",
	path: "/api/agents",
	getParentRoute: () => Route$40
});
var ApiLiveIntelligenceRoute = Route$20.update({
	id: "/api/live-intelligence",
	path: "/api/live-intelligence",
	getParentRoute: () => Route$40
});
var ApiPropertiesRoute = Route$19.update({
	id: "/api/properties",
	path: "/api/properties",
	getParentRoute: () => Route$40
});
var ApiPropertyIntelligenceRoute = Route$18.update({
	id: "/api/property-intelligence",
	path: "/api/property-intelligence",
	getParentRoute: () => Route$40
});
var ApiRentalsRoute = Route$17.update({
	id: "/api/rentals",
	path: "/api/rentals",
	getParentRoute: () => Route$40
});
var CategorySlugRoute = Route$43.update({
	id: "/category/$slug",
	path: "/category/$slug",
	getParentRoute: () => Route$40
});
var PaymentCancelledRoute = Route$16.update({
	id: "/payment/cancelled",
	path: "/payment/cancelled",
	getParentRoute: () => Route$40
});
var PaymentSuccessRoute = Route$51.update({
	id: "/payment/success",
	path: "/payment/success",
	getParentRoute: () => Route$40
});
var PrefectureSlugRoute = Route$52.update({
	id: "/prefecture/$slug",
	path: "/prefecture/$slug",
	getParentRoute: () => Route$40
});
var PropertiesIdRoute = Route$53.update({
	id: "/$id",
	path: "/$id",
	getParentRoute: () => PropertiesRoute
});
var PropertiesSearchRoute = Route$54.update({
	id: "/search",
	path: "/search",
	getParentRoute: () => PropertiesRoute
});
var PropertyIntelligenceIdRoute = Route$55.update({
	id: "/$id",
	path: "/$id",
	getParentRoute: () => PropertyIntelligenceRoute
});
var PropertyIdRoute = Route$56.update({
	id: "/property/$id",
	path: "/property/$id",
	getParentRoute: () => Route$40
});
var RegionSlugRoute = Route$57.update({
	id: "/region/$slug",
	path: "/region/$slug",
	getParentRoute: () => Route$40
});
var RentalsIdRoute = Route$58.update({
	id: "/rentals/$id",
	path: "/rentals/$id",
	getParentRoute: () => Route$40
});
var AuthenticatedAdminIndexRoute = Route$41.update({
	id: "/admin/",
	path: "/admin/",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAdminIdRoute = Route$42.update({
	id: "/admin/$id",
	path: "/admin/$id",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAdminBacklinksRoute = Route$15.update({
	id: "/admin/backlinks",
	path: "/admin/backlinks",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAdminNewRoute = Route$14.update({
	id: "/admin/new",
	path: "/admin/new",
	getParentRoute: () => AuthenticatedRouteRoute
});
var ApiAdminBacklinksRoute = Route$13.update({
	id: "/api/admin/backlinks",
	path: "/api/admin/backlinks",
	getParentRoute: () => Route$40
});
var ApiAgentsIdRoute = Route$12.update({
	id: "/$id",
	path: "/$id",
	getParentRoute: () => ApiAgentsRoute
});
var ApiAgentsSearchRoute = Route$11.update({
	id: "/search",
	path: "/search",
	getParentRoute: () => ApiAgentsRoute
});
var ApiAlertsUnsubscribeRoute = Route$10.update({
	id: "/api/alerts/unsubscribe",
	path: "/api/alerts/unsubscribe",
	getParentRoute: () => Route$40
});
var ApiCareersApplicationsRoute = Route$9.update({
	id: "/api/careers/applications",
	path: "/api/careers/applications",
	getParentRoute: () => Route$40
});
var ApiCronSavedSearchesRoute = Route$8.update({
	id: "/api/cron/saved-searches",
	path: "/api/cron/saved-searches",
	getParentRoute: () => Route$40
});
var ApiLiveIntelligenceIdRoute = Route$7.update({
	id: "/$id",
	path: "/$id",
	getParentRoute: () => ApiLiveIntelligenceRoute
});
var ApiPropertiesIdRoute = Route$6.update({
	id: "/$id",
	path: "/$id",
	getParentRoute: () => ApiPropertiesRoute
});
var ApiPropertiesFiltersRoute = Route$5.update({
	id: "/filters",
	path: "/filters",
	getParentRoute: () => ApiPropertiesRoute
});
var ApiPropertyIntelligenceDetailsRoute = Route$4.update({
	id: "/details",
	path: "/details",
	getParentRoute: () => ApiPropertyIntelligenceRoute
});
var ApiRentalsIdRoute = Route$3.update({
	id: "/$id",
	path: "/$id",
	getParentRoute: () => ApiRentalsRoute
});
var RealEstateStateCityRoute = Route$59.update({
	id: "/real-estate/$state/$city",
	path: "/real-estate/$state/$city",
	getParentRoute: () => Route$40
});
var ApiAdminAgentsSyncRoute = Route$2.update({
	id: "/api/admin/agents/sync",
	path: "/api/admin/agents/sync",
	getParentRoute: () => Route$40
});
var ApiAdminBacklinksIdRoute = Route$1.update({
	id: "/$id",
	path: "/$id",
	getParentRoute: () => ApiAdminBacklinksRoute
});
var ApiAdminBacklinksAnalyticsRoute = Route.update({
	id: "/analytics",
	path: "/analytics",
	getParentRoute: () => ApiAdminBacklinksRoute
});
var AuthenticatedRouteRouteChildren = {
	AuthenticatedRewardsRoute,
	AuthenticatedAdminIdRoute,
	AuthenticatedAdminBacklinksRoute,
	AuthenticatedAdminNewRoute,
	AuthenticatedAdminIndexRoute
};
var AuthenticatedRouteRouteWithChildren = AuthenticatedRouteRoute._addFileChildren(AuthenticatedRouteRouteChildren);
var PropertiesRouteChildren = {
	PropertiesIdRoute,
	PropertiesSearchRoute
};
var PropertiesRouteWithChildren = PropertiesRoute._addFileChildren(PropertiesRouteChildren);
var PropertyIntelligenceRouteChildren = { PropertyIntelligenceIdRoute };
var PropertyIntelligenceRouteWithChildren = PropertyIntelligenceRoute._addFileChildren(PropertyIntelligenceRouteChildren);
var ApiAgentsRouteChildren = {
	ApiAgentsIdRoute,
	ApiAgentsSearchRoute
};
var ApiAgentsRouteWithChildren = ApiAgentsRoute._addFileChildren(ApiAgentsRouteChildren);
var ApiLiveIntelligenceRouteChildren = { ApiLiveIntelligenceIdRoute };
var ApiLiveIntelligenceRouteWithChildren = ApiLiveIntelligenceRoute._addFileChildren(ApiLiveIntelligenceRouteChildren);
var ApiPropertiesRouteChildren = {
	ApiPropertiesIdRoute,
	ApiPropertiesFiltersRoute
};
var ApiPropertiesRouteWithChildren = ApiPropertiesRoute._addFileChildren(ApiPropertiesRouteChildren);
var ApiPropertyIntelligenceRouteChildren = { ApiPropertyIntelligenceDetailsRoute };
var ApiPropertyIntelligenceRouteWithChildren = ApiPropertyIntelligenceRoute._addFileChildren(ApiPropertyIntelligenceRouteChildren);
var ApiRentalsRouteChildren = { ApiRentalsIdRoute };
var ApiRentalsRouteWithChildren = ApiRentalsRoute._addFileChildren(ApiRentalsRouteChildren);
var ApiAdminBacklinksRouteChildren = {
	ApiAdminBacklinksIdRoute,
	ApiAdminBacklinksAnalyticsRoute
};
var rootRouteChildren = {
	IndexRoute,
	AuthenticatedRouteRoute: AuthenticatedRouteRouteWithChildren,
	ArticlesRoute,
	CareersRoute,
	CompareRoute,
	ConsultRoute,
	DashboardRoute,
	FindAnAgentRoute,
	JapanPropertiesRoute,
	LiveIntelligenceRoute,
	LoginRoute,
	MapRoute,
	PricingRoute,
	ProfileRoute,
	PropertiesRoute: PropertiesRouteWithChildren,
	PropertyIntelligenceRoute: PropertyIntelligenceRouteWithChildren,
	RentRewardsRoute,
	RentalMarketReportRoute,
	SavedRoute,
	SavedPropertiesRoute,
	SearchRoute,
	SignupRoute,
	SitemapRoute,
	UsPropertiesRoute,
	ApiAgentsRoute: ApiAgentsRouteWithChildren,
	ApiLiveIntelligenceRoute: ApiLiveIntelligenceRouteWithChildren,
	ApiPropertiesRoute: ApiPropertiesRouteWithChildren,
	ApiPropertyIntelligenceRoute: ApiPropertyIntelligenceRouteWithChildren,
	ApiRentalsRoute: ApiRentalsRouteWithChildren,
	CategorySlugRoute,
	PaymentCancelledRoute,
	PaymentSuccessRoute,
	PrefectureSlugRoute,
	PropertyIdRoute,
	RegionSlugRoute,
	RentalsIdRoute,
	ApiAdminBacklinksRoute: ApiAdminBacklinksRoute._addFileChildren(ApiAdminBacklinksRouteChildren),
	ApiAlertsUnsubscribeRoute,
	ApiCareersApplicationsRoute,
	ApiCronSavedSearchesRoute,
	RealEstateStateCityRoute,
	ApiAdminAgentsSyncRoute
};
var routeTree = Route$40._addFileChildren(rootRouteChildren)._addFileTypes();
var getRouter = () => {
	const queryClient = new QueryClient();
	return createRouter({
		routeTree,
		context: { queryClient },
		scrollRestoration: true,
		defaultPreloadStaleTime: 0
	});
};
//#endregion
export { getRouter, supabaseAdmin as t };
