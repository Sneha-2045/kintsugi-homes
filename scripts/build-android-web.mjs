import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";

const productionApiBase = "https://kintsugi-homes-bwll.onrender.com";
const configuredApiBase = process.env["VITE_API_BASE_URL"]?.trim().replace(/\/+$/, "");
const rejectedApiHosts = new Set([
  "rylestate.com",
  "www.rylestate.com",
  "kintsugi-homes.onrender.com",
]);
let apiBase = configuredApiBase || productionApiBase;
try {
  if (rejectedApiHosts.has(new URL(apiBase).hostname)) apiBase = productionApiBase;
} catch {
  throw new Error("VITE_API_BASE_URL must be a valid absolute HTTPS URL.");
}
if (!apiBase.startsWith("https://")) throw new Error("The Android production API must use HTTPS.");

// Keep the regular website build unchanged. The mobile build emits a SPA shell.
const result = spawnSync(process.execPath, ["node_modules/vite/bin/vite.js", "build"], {
  stdio: "inherit",
  env: {
    ...process.env,
    RYLESTATE_MOBILE_BUILD: "1",
    VITE_API_BASE_URL: apiBase,
  },
});
if (result.status !== 0) process.exit(result.status ?? 1);

const shell = await readFile("dist/client/_shell.html", "utf8");
await rm("mobile-dist", { recursive: true, force: true });
await mkdir("mobile-dist", { recursive: true });
for (const name of [
  "assets",
  "images",
  "favicon.ico",
  "favicon.png",
  "rylestate-logo-blue-black.png",
]) {
  await cp(`dist/client/${name}`, `mobile-dist/${name}`, { recursive: true });
}
await writeFile(
  "mobile-dist/index.html",
  shell.replace("</head>", '<link rel="stylesheet" href="/mobile.css"></head>'),
);
await cp("mobile-web/mobile.css", "mobile-dist/mobile.css");
await cp("mobile-web/offline.html", "mobile-dist/offline.html");
