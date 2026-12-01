import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as canonicalLink } from "./seo-wwYcy39D.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/find-an-agent-BXx5Edz6.js
var $$splitComponentImporter = () => import("./find-an-agent-f34NZIJS.mjs");
var Route = createFileRoute("/find-an-agent")({
	validateSearch: (search) => ({
		location: typeof search["location"] === "string" ? search["location"] : void 0,
		q: typeof search["q"] === "string" ? search["q"] : void 0
	}),
	head: () => ({
		meta: [{ title: "Real Estate Agents | Rylestate" }, {
			name: "description",
			content: "Browse the real estate agents available in the Rylestate directory."
		}],
		links: [canonicalLink("/find-an-agent")]
	}),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
