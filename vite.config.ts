// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { fileURLToPath } from "node:url";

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
        rollupConfig.external = (id, importer, isResolved) => {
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
  plugins: [savedSearchCron as never],
  vite: {
    optimizeDeps: { exclude: ["maplibre-gl"] },
    // Only the Express host build requires a shared Mongoose singleton.
    ssr: {
      ...(process.env["NITRO_PRESET"] === "node-middleware" ? { external: ["mongoose"] } : {}),
      noExternal: ["maplibre-gl"],
    },
  },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
