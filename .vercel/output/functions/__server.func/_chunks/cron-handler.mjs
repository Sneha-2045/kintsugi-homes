import { n as HTTPError, r as defineHandler } from "../_libs/h3+rou3+srvx.mjs";
import { n as runCronTasks } from "./task.mjs";
import { timingSafeEqual } from "node:crypto";
//#region node_modules/nitro/dist/presets/vercel/runtime/cron-handler.mjs
var cron_handler_default = defineHandler(async (event) => {
	const cronSecret = process.env.CRON_SECRET;
	if (cronSecret) {
		const authHeader = event.req.headers.get("authorization") || "";
		const expected = `Bearer ${cronSecret}`;
		const a = Buffer.from(authHeader);
		const b = Buffer.from(expected);
		if (a.length !== b.length || !timingSafeEqual(a, b)) throw new HTTPError("Unauthorized", { status: 401 });
	}
	const cron = event.req.headers.get("x-vercel-cron-schedule");
	if (!cron) throw new HTTPError("Missing x-vercel-cron-schedule header", { status: 400 });
	await runCronTasks(cron, {
		context: { waitUntil: event.req.waitUntil },
		payload: { scheduledTime: Date.now() }
	});
	return { success: true };
});
//#endregion
export { cron_handler_default as default };
