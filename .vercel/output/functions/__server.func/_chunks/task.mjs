import { n as HTTPError } from "../_libs/h3+rou3+srvx.mjs";
//#region #nitro/virtual/tasks
var scheduledTasks = [{
	"cron": "0 12 * * *",
	"tasks": ["saved-searches:monitor"]
}];
var tasks = { "saved-searches:monitor": {
	meta: { description: "Check opted-in saved searches once per day." },
	resolve: () => import("../_tasks/saved-searches-monitor.mjs").then((r) => r.default || r)
} };
//#endregion
//#region node_modules/nitro/dist/runtime/internal/task.mjs
function defineTask(def) {
	if (typeof def.run !== "function") def.run = () => {
		throw new TypeError("Task must implement a `run` method!");
	};
	return def;
}
var __runningTasks__ = {};
async function runTask(name, { payload = {}, context = {} } = {}) {
	if (__runningTasks__[name]) return __runningTasks__[name];
	if (!(name in tasks)) throw new HTTPError({
		message: `Task \`${name}\` is not available!`,
		status: 404
	});
	if (!tasks[name].resolve) throw new HTTPError({
		message: `Task \`${name}\` is not implemented!`,
		status: 501
	});
	const handler = await tasks[name].resolve();
	const taskEvent = {
		name,
		payload,
		context
	};
	__runningTasks__[name] = handler.run(taskEvent);
	try {
		return await __runningTasks__[name];
	} finally {
		delete __runningTasks__[name];
	}
}
function getCronTasks(cron) {
	return (scheduledTasks || []).find((task) => task.cron === cron)?.tasks || [];
}
function runCronTasks(cron, ctx) {
	return Promise.all(getCronTasks(cron).map((name) => runTask(name, ctx)));
}
//#endregion
export { runCronTasks as n, defineTask as t };
