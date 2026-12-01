import { o as __toESM } from "../_runtime.mjs";
import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { t as PageShell } from "./PageShell-Bo6JPlxi.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as Button } from "./Button-CPGp28X8.mjs";
import { y as Search } from "../_libs/lucide-react.mjs";
import { s as properties } from "./properties-DbiSiJnm.mjs";
import { t as PropertyCard } from "./PropertyCard-DHSWLe2W.mjs";
import { t as Route } from "./search-BX7Hg1Mo.mjs";
import { t as SaveSearchButton } from "./SaveSearchButton-B6A7f13j.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/search-0a1dmvOD.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function SearchPage() {
	const { q } = Route.useSearch();
	const navigate = useNavigate();
	const [value, setValue] = (0, import_react.useState)(q ?? "");
	const term = (q ?? "").toLowerCase();
	const results = term ? properties.filter((p) => [
		p.location,
		p.title,
		p.prefecture,
		p.tags.join(" ")
	].join(" ").toLowerCase().includes(term)) : properties;
	const onSubmit = (e) => {
		e.preventDefault();
		navigate({
			to: "/search",
			search: { q: value.trim() || void 0 }
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageShell, {
		title: q ? `Results for “${q}”` : "Search properties",
		description: `${results.length} matching ${results.length === 1 ? "listing" : "listings"} from our mock index of Japanese property.`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-10 flex flex-col gap-3 sm:flex-row",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit,
				className: "flex flex-1 flex-col gap-3 sm:flex-row",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						htmlFor: "search-input",
						className: "sr-only",
						children: "Search query"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						id: "search-input",
						type: "search",
						value,
						onChange: (e) => setValue(e.target.value),
						placeholder: "Try \"kominka in Okayama\"",
						className: "h-13 flex-1 rounded-lg border border-border bg-card px-5 text-base text-foreground placeholder:text-subtle focus:outline-none focus:ring-2 focus:ring-primary"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "submit",
						size: "lg",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4" }), "Search"]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SaveSearchButton, { filters: {
				source: "japan",
				q: value.trim()
			} })]
		}), results.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "rounded-xl border border-border bg-card p-10 text-center text-muted-foreground",
			children: "No listings matched that search. Try a prefecture, a property type or a price band."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "grid gap-6 sm:grid-cols-2 lg:grid-cols-3",
			children: results.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PropertyCard, { property: p }) }, p.id))
		})]
	});
}
//#endregion
export { SearchPage as component };
