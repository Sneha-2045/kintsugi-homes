import { r as getProperty } from "./property-service-CvL8TLFP.mjs";
import { l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { t as createServerRpc } from "./createServerRpc-CxD4EZ5P.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/mongo-property.functions-uwj_A1LN.js
var getMongoPropertyForPage_createServerFn_handler = createServerRpc({
	id: "dae822a78def9917e27b6d11b9dc7b9c3c5dbcaa292acd0142a1bd50b3663a5e",
	name: "getMongoPropertyForPage",
	filename: "src/lib/mongo-property.functions.ts"
}, (opts) => getMongoPropertyForPage.__executeServer(opts));
var getMongoPropertyForPage = createServerFn({ method: "GET" }).validator((data) => {
	if (typeof data?.id !== "string" || data.id.length < 1 || data.id.length > 120) throw new Error("Invalid property ID.");
	return { id: data.id };
}).handler(getMongoPropertyForPage_createServerFn_handler, async ({ data }) => getProperty(data.id));
//#endregion
export { getMongoPropertyForPage_createServerFn_handler };
