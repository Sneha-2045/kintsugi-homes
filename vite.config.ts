// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { fileURLToPath } from "node:url";

const mobileBuild = process.env["RYLESTATE_MOBILE_BUILD"] === "1";
const mobileApiOrigin =
  process.env["VITE_API_BASE_URL"]?.trim().replace(/\/+$/, "") ||
  "https://kintsugi-homes-bwll.onrender.com";
const mobileApiPaths = {
  name: "rylestate-mobile-api-paths",
  enforce: "pre" as const,
  resolveId(source: string) {
    if (!mobileBuild) return undefined;
    const adapters: Record<string, string> = {
      "@/lib/mongo-property.functions": "mongo-property",
      "@/lib/repliers-seo.functions": "repliers-seo",
      "@/lib/rental-seo.functions": "rental-seo",
      "@/lib/rental-report.functions": "rental-report",
    };
    const normalized = source.replace(/\\/g, "/").replace(/\.tsx?$/, "");
    const match =
      /\/src\/lib\/(mongo-property|repliers-seo|rental-seo|rental-report)\.functions$/.exec(
        normalized,
      );
    const adapter = adapters[normalized] ?? match?.[1];
    if (adapter) return fileURLToPath(new URL(`./src/mobile/${adapter}.ts`, import.meta.url));
    return undefined;
  },
  transform(code: string, id: string) {
    if (!mobileBuild || !id.includes("/src/") || !/\.[jt]sx?(?:\?|$)/.test(id)) return undefined;
    if (id.replace(/\\/g, "/").split("?")[0]?.endsWith("/src/lib/api.ts")) {
      const transport = fileURLToPath(new URL("./src/mobile/location-fetch.ts", import.meta.url));
      return {
        code:
          `import { mobileLocationFetch } from "${transport}";\n` +
          code.replace(/\bfetch\(/g, "mobileLocationFetch("),
        map: null,
      };
    }
    // Some existing pages use fetch directly instead of the shared API client.
    let usesNativePublicFetch = false;
    const updated = code
      .replace(
        /\bfetch\((['"`])\/api\/(rentals|properties|live-intelligence|agents)(?=[/?`'"$])/g,
        (_match, quote: string, resource: string) => {
          usesNativePublicFetch = true;
          return `mobilePublicFetch(${JSON.stringify(mobileApiOrigin)} + ${quote}/api/${resource}`;
        },
      )
      .replace(
        /\bfetch\((['"`])\/api\//g,
        (_match, quote: string) => `fetch(${JSON.stringify(mobileApiOrigin)} + ${quote}/api/`,
      );
    if (updated !== code)
      return {
        code:
          (usesNativePublicFetch
            ? `import { mobilePublicFetch } from "${fileURLToPath(new URL("./src/mobile/public-fetch.ts", import.meta.url))}";\n`
            : "") + updated,
        map: null,
      };
    return undefined;
  },
};

const savedSearchCron = {
  name: "saved-search-cron",
  nitro: {
    name: "saved-search-cron",
    setup(nitro: {
      options: {
        experimental: { tasks?: boolean };
        tasks: Record<string, unknown>;
        scheduledTasks: Record<string, string | string[]>;
        rollupConfig?: { external?: unknown };
      };
    }) {
      nitro.options.experimental.tasks = true;
      // Render's Express host and Nitro SSR share one process, so they need the
      // same installed Mongoose singleton. Vercel runs SSR on its own and must
      // package Mongoose into the function rather than leave a bare import.
      if (process.env["NITRO_PRESET"] === "node-middleware") {
        const rollupConfig = (nitro.options.rollupConfig ??= {});
        const existingExternal = rollupConfig.external as
          | boolean
          | string
          | RegExp
          | Array<string | RegExp>
          | ((
              id: string,
              importer: string | undefined,
              isResolved: boolean,
            ) => boolean | string | null | undefined)
          | undefined;
        rollupConfig.external = (id: string, importer: string | undefined, isResolved: boolean) => {
          if (id === "mongoose" || id.startsWith("mongoose/")) return true;
          if (typeof existingExternal === "function")
            return existingExternal(id, importer, isResolved);
          if (Array.isArray(existingExternal))
            return existingExternal.some((rule) =>
              typeof rule === "string" ? id === rule : rule.test(id),
            );
          if (typeof existingExternal === "string") return id === existingExternal;
          if (existingExternal instanceof RegExp) return existingExternal.test(id);
          return existingExternal === true;
        };
      }
      nitro.options.tasks["saved-searches:monitor"] = {
        handler: fileURLToPath(new URL("./tasks/saved-searches-monitor.ts", import.meta.url)),
        description: "Check opted-in saved searches once per day.",
      };
      nitro.options.scheduledTasks["0 12 * * *"] = "saved-searches:monitor";
    },
  },
};

export default defineConfig({
  ...(mobileBuild ? { nitro: false as const } : {}),
  plugins: [savedSearchCron as never, ...(mobileBuild ? [mobileApiPaths as never] : [])],
  vite: {
    optimizeDeps: { exclude: ["maplibre-gl"] },
    // Only the Express host build requires a shared Mongoose singleton.
    ssr: {
      ...(process.env["NITRO_PRESET"] === "node-middleware" ? { external: ["mongoose"] } : {}),
      noExternal: ["maplibre-gl"],
    },
  },
  tanstackStart: {
    ...(mobileBuild ? { spa: { enabled: true, prerender: { crawlLinks: false } } } : {}),
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
