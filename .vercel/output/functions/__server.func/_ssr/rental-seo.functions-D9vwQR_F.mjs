import { l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { t as createSsrRpc } from "./createSsrRpc-CwztVHOz.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/rental-seo.functions-D9vwQR_F.js
var getUsLocationDirectory = createServerFn({ method: "GET" }).handler(createSsrRpc("b8958bf96ed205253c2df1ff39a76e9088ea0fbac37afd5216671a4da24007ba"));
var getRentalLocationPage = createServerFn({ method: "GET" }).validator((data) => data).handler(createSsrRpc("0d062706bef3c8d79b5f2930af71eb1353be6073d788578b7a4e8974552f943f"));
var getRentalDetailForPage = createServerFn({ method: "GET" }).validator((data) => {
	if (!/^[A-Za-z0-9_-]{1,100}$/.test(data.id)) throw new Error("Invalid rental ID.");
	return data;
}).handler(createSsrRpc("c6bb433626f6c6cbcd0fd9b55b883102e9092118012e23ed60d6b09153cbc6e6"));
//#endregion
export { getRentalLocationPage as n, getUsLocationDirectory as r, getRentalDetailForPage as t };
