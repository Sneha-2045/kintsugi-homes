//#region node_modules/.nitro/vite/services/ssr/assets/__23tanstack-start-server-fn-resolver-BU4vr8c8.js
var manifest = {
	"0302cb53546649a80eeaee4d002674557db752e0abc83efdd27dd60f636cc7c1": {
		functionName: "deleteSearch_createServerFn_handler",
		importer: () => import("./_ssr/saved-searches.functions-CJHn5iaJ.mjs")
	},
	"0d062706bef3c8d79b5f2930af71eb1353be6073d788578b7a4e8974552f943f": {
		functionName: "getRentalLocationPage_createServerFn_handler",
		importer: () => import("./_ssr/rental-seo.functions-BRBqm7vO.mjs")
	},
	"2d87aa8f5c3720866bd775ff59032880c1bad947fc9095dc8f4676456f0f321f": {
		functionName: "saveSearch_createServerFn_handler",
		importer: () => import("./_ssr/saved-searches.functions-CJHn5iaJ.mjs")
	},
	"a878ddc379aab092031ec966c0463e554e12676fbb071cf5b7dd170a8ec23033": {
		functionName: "listSavedSearches_createServerFn_handler",
		importer: () => import("./_ssr/saved-searches.functions-CJHn5iaJ.mjs")
	},
	"b8958bf96ed205253c2df1ff39a76e9088ea0fbac37afd5216671a4da24007ba": {
		functionName: "getUsLocationDirectory_createServerFn_handler",
		importer: () => import("./_ssr/rental-seo.functions-BRBqm7vO.mjs")
	},
	"bf6926156d523e5b8492e887dd25cc31db34be35c0b768683484b461d050a8d4": {
		functionName: "updateSearch_createServerFn_handler",
		importer: () => import("./_ssr/saved-searches.functions-CJHn5iaJ.mjs")
	},
	"c6bb433626f6c6cbcd0fd9b55b883102e9092118012e23ed60d6b09153cbc6e6": {
		functionName: "getRentalDetailForPage_createServerFn_handler",
		importer: () => import("./_ssr/rental-seo.functions-BRBqm7vO.mjs")
	},
	"d123c86794b21c3dfc0d21b7cd6c6b484a05b03dd15e8d892fbebe3bfa92daec": {
		functionName: "getRentalMarketReport_createServerFn_handler",
		importer: () => import("./_ssr/rental-report.functions-HtQKpPL6.mjs")
	},
	"dae822a78def9917e27b6d11b9dc7b9c3c5dbcaa292acd0142a1bd50b3663a5e": {
		functionName: "getMongoPropertyForPage_createServerFn_handler",
		importer: () => import("./_ssr/mongo-property.functions-uwj_A1LN.mjs")
	}
};
async function getServerFnById(id, access) {
	const serverFnInfo = manifest[id];
	if (!serverFnInfo) throw new Error("Server function info not found for " + id);
	const fnModule = serverFnInfo.module ??= await serverFnInfo.importer();
	if (!fnModule) throw new Error("Server function module not resolved for " + id);
	const action = fnModule[serverFnInfo.functionName];
	if (!action) throw new Error("Server function module export not resolved for serverFn ID: " + id);
	return action;
}
//#endregion
export { getServerFnById as t };
