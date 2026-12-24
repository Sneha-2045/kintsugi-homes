import { landIntelligenceRouter } from "../src/server/land-intelligence-router.ts";
import { locationRouter } from "../src/server/location-intelligence/router.ts";
import express from "express";
import { middleware } from "../.output/server/index.mjs";
import { authRouter } from "../src/server/auth-router.ts";
import { chatRouter, mongoRateLimit } from "../src/server/chat-router.ts";
import { propertySyncRouter } from "../src/server/property-sync-router.ts";
import { propertyRouter } from "../src/server/property-router.ts";
import { propertyAnalysisRouter } from "../src/server/property-analysis-router.ts";
import { tenantMatchingRouter } from "../src/server/tenant-matching-router.ts";
import { runPropertyIntelligenceWorker } from "../src/server/property-intelligence.service.ts";
import { adminAgentRouter, agentRouter } from "../src/server/agent-router.ts";
import { stripeRouter, stripeWebhook } from "../src/server/stripe-router.ts";
import { bookingRouter } from "../src/server/booking-router.ts";
import { calculationRouter } from "../src/server/calculation-router.ts";
import {
  mortgageRatesRouter,
  refreshPublishedMortgageRates,
} from "../src/server/mortgage-rates-router.ts";
import { userRouter } from "../src/server/user-router.ts";
import { uploadRouter } from "../src/server/upload-router.ts";
import { savedSearchRouter } from "../src/server/saved-search-router.ts";
import { rewardRouter } from "../src/server/reward-router.ts";
import { negotiationRouter } from "../src/server/negotiation-router.ts";
import {
  initializeMongo,
  ensureMongoIndexes,
  applicationReady,
  isMongoConnectivityError,
  mongoConnectionDiagnostics,
  safeMongoError,
} from "../src/server/mongo.ts";
import { seedKnowledgeBase } from "../src/server/knowledge-base.ts";
import { configuredAgentLocations, syncAgentsForLocation } from "../src/server/agent-service.ts";
import mongoose from "mongoose";
import { apiErrorHandler } from "../src/server/chat-router.ts";
import {
  getEnabledPropertySyncSources,
  runPropertySync,
} from "../src/server/property-sync.service.ts";
import { blogRouter } from "../src/server/blog-router.ts";
import { startBlogAutomation } from "../src/server/blog-automation.service.ts";
import { conciergeRouter } from "../src/server/concierge-router.ts";
import { refreshConciergeEmbeddings } from "../src/server/concierge-embedding.ts";

const app = express();
const port = Number.parseInt(process.env["PORT"] ?? "3000", 10);
const host = process.env["HOST"] ?? "0.0.0.0";

try {
  await initializeMongo();
} catch (error) {
  console.error("[startup] MongoDB initialization failed; the API server was not started.", {
    ...mongoConnectionDiagnostics(),
    error: safeMongoError(error),
  });
  await mongoose.disconnect().catch((disconnectError) => {
    console.error("[startup] MongoDB cleanup after initialization failure failed", {
      ...mongoConnectionDiagnostics(),
      error: safeMongoError(disconnectError),
    });
  });
  process.exit(1);
}

app.disable("x-powered-by");
app.set("trust proxy", 1);
const clientOrigin = process.env["CLIENT_URL"]
  ? new URL(process.env["CLIENT_URL"]).origin
  : undefined;
const clientOrigins = new Set(clientOrigin ? [clientOrigin] : []);
for (const configuredOrigin of (process.env["CLIENT_ORIGINS"] ?? "").split(",")) {
  const value = configuredOrigin.trim();
  if (!value) continue;
  try {
    clientOrigins.add(new URL(value).origin);
  } catch {
    throw new Error("CLIENT_ORIGINS must contain comma-separated valid origins.");
  }
}
if (clientOrigin) {
  const originUrl = new URL(clientOrigin);
  if (originUrl.hostname === "rylestate.com") clientOrigins.add("https://www.rylestate.com");
  if (originUrl.hostname === "www.rylestate.com") clientOrigins.add("https://rylestate.com");
}
if (process.env["NODE_ENV"] === "production" && !clientOrigin)
  throw new Error("CLIENT_URL is required in production.");
app.use("/api", (request, response, next) => {
  const origin = request.get("origin");
  if (origin && clientOrigins.has(origin)) {
    response.setHeader("Access-Control-Allow-Origin", origin);
    response.setHeader("Access-Control-Allow-Credentials", "true");
    response.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    response.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, PUT, DELETE, OPTIONS");
    response.setHeader("Vary", "Origin");
  }
  if (request.method === "OPTIONS")
    return response.sendStatus(origin && clientOrigins.has(origin) ? 204 : 403);
  if (origin && clientOrigin && !clientOrigins.has(origin))
    return response.status(403).json({ error: "Origin not allowed." });
  return next();
});
app.get(["/health", "/__health"], (_request, response) => {
  return response.json({ ok: true });
});
app.get("/ready", async (_request, response) => {
  const ready = await applicationReady();
  return response.status(ready ? 200 : 503).json({ ready });
});
app.post("/api/stripe/webhook", express.raw({ type: "application/json" }), stripeWebhook);
app.use("/api/land-intelligence", express.json({ limit: "32kb" }), mongoRateLimit, landIntelligenceRouter);
app.use("/api/location-intelligence", express.json({ limit: "32kb" }), mongoRateLimit, locationRouter);
app.use("/api/admin/location-intelligence", express.json({ limit: "32kb" }), mongoRateLimit, (req, res, next) => {
  if (req.path === "/usage") return res.redirect(307, "/api/location-intelligence/usage");
  return next();
});
app.use("/api/auth", express.json({ limit: "32kb" }), mongoRateLimit, authRouter);
app.use("/api/chat", express.json({ limit: "32kb" }), mongoRateLimit, chatRouter);
app.use("/api/ai-concierge", express.json({ limit: "16kb" }), mongoRateLimit, conciergeRouter);
app.use("/api/admin/property-sync", express.json({ limit: "32kb" }), mongoRateLimit, propertySyncRouter);
app.use("/api/properties", express.json({ limit: "32kb" }), mongoRateLimit, propertyRouter);
app.use(
  "/api/admin/property-intelligence",
  express.json({ limit: "32kb" }),
  mongoRateLimit,
  propertyAnalysisRouter,
);
app.use(
  "/api/tenant-matching",
  express.json({ limit: "32kb" }),
  mongoRateLimit,
  tenantMatchingRouter,
);
app.use("/api/uploads", express.raw({ type: "image/*", limit: "8mb" }), uploadRouter);
app.use("/api/saved-searches", express.json({ limit: "32kb" }), mongoRateLimit, savedSearchRouter);
app.use("/api/calculations", express.json({ limit: "32kb" }), mongoRateLimit, calculationRouter);
app.use(
  "/api/mortgage-rates",
  express.json({ limit: "32kb" }),
  mongoRateLimit,
  mortgageRatesRouter,
);
app.use("/api/rewards", express.json({ limit: "32kb" }), mongoRateLimit, rewardRouter);
app.use("/api/negotiations", express.json({ limit: "32kb" }), mongoRateLimit, negotiationRouter);
app.use("/api/agents", express.json({ limit: "32kb" }), mongoRateLimit, agentRouter);
app.use("/api/admin/agents", express.json({ limit: "32kb" }), mongoRateLimit, adminAgentRouter);
app.use("/api/stripe", express.json({ limit: "32kb" }), mongoRateLimit, stripeRouter);
app.use("/api/bookings", express.json({ limit: "32kb" }), mongoRateLimit, bookingRouter);
app.use("/api/users", express.json({ limit: "32kb" }), mongoRateLimit, userRouter);
app.use("/api/blogs", express.json({ limit: "256kb" }), mongoRateLimit, blogRouter);

app.use((error, request, response, next) => {
  if (!request.path.startsWith("/api/")) return next(error);
  if (!request.path.startsWith("/api/auth")) return apiErrorHandler(error, request, response, next);
  if (isMongoConnectivityError(error)) {
    console.error("[API] database connection unavailable", {
      route: request.path,
      ...safeMongoError(error),
    });
    return response.status(503).json({
      error: "The database is temporarily unavailable. Please retry shortly.",
      code: "DATABASE_UNAVAILABLE",
    });
  }
  const status =
    Number.isInteger(error?.status) && error.status >= 400 && error.status < 600
      ? error.status
      : error?.name === "ZodError"
        ? 400
        : 500;
  const exposeMessage = error && typeof error === "object" && error.expose === true;
  response.status(status).json({
    error: status < 500 || exposeMessage ? error.message : "Request failed. Please try again.",
  });
});

// Nitro's Node middleware adapter serves the TanStack Start SSR app and its
// server routes. Keep request bodies untouched so streaming server functions
// and multipart endpoints continue to work.
app.use(middleware);

let stopBackground = () => {};
let shuttingDown = false;
const backgroundTimers = [];
function scheduleStartupTask(name, delay, task) {
  const timer = setTimeout(() => {
    if (shuttingDown) return;
    void Promise.resolve().then(task).catch((error) => {
      console.error("[background] Startup task failed", { operation: name, error: safeMongoError(error) });
    });
  }, delay);
  timer.unref();
  backgroundTimers.push(timer);
}
async function startBackgroundWork() {
const blogAutomationJobs = await startBlogAutomation();
const refreshConciergeCache = () => {
  if (process.env["AI_PROPERTY_CONCIERGE_ENABLED"] === "false") return;
  void refreshConciergeEmbeddings().catch(() =>
    console.warn("[concierge] Embedding refresh failed; keyword search remains available."),
  );
};
const conciergeWarmup = setTimeout(refreshConciergeCache, 60_000);
conciergeWarmup.unref();
const conciergeRefresh = setInterval(refreshConciergeCache, 6 * 60 * 60_000);
conciergeRefresh.unref();

const agentSyncDays = Number(process.env["AGENT_SYNC_INTERVAL_DAYS"] ?? 7);
const intelligenceInterval = setInterval(() => {
  void runPropertyIntelligenceWorker().catch((error) =>
    console.error("[property-intelligence] Worker failed", error),
  );
}, 15_000);
intelligenceInterval.unref();
void runPropertyIntelligenceWorker().catch((error) =>
  console.error("[property-intelligence] Worker startup failed", error),
);
if (Number.isFinite(agentSyncDays) && agentSyncDays >= 1) {
  const intervalMs = agentSyncDays * 24 * 60 * 60 * 1000;
  setInterval(() => {
    void configuredAgentLocations()
      .then(async (locations) => {
        for (const location of locations) {
          try {
            await syncAgentsForLocation(location, { skipIfRecent: true });
          } catch (error) {
            console.error(`Scheduled agent sync failed for ${location}:`, error);
          }
        }
      })
      .catch((error) => console.error("Could not load scheduled agent locations:", error));
  }, intervalMs).unref();
}
const propertySyncHours = Number(process.env["PROPERTY_SYNC_INTERVAL_HOURS"] ?? 24);
if (Number.isFinite(propertySyncHours) && propertySyncHours >= 1) {
  const syncEnabledFeeds = async () => {
    try {
      const enabledSources = await getEnabledPropertySyncSources();
      for (const source of enabledSources) {
        try {
          await runPropertySync(source, { resumeLatestIncomplete: true });
        } catch (error) {
          console.error(
            `[property-sync] ${source} sync failed`,
            error instanceof Error ? error.message : "Unknown error",
          );
        }
      }
    } catch (error) {
      console.error(
        "[property-sync] Could not load provider controls",
        error instanceof Error ? error.message : "Unknown error",
      );
    }
  };
  void syncEnabledFeeds();
  setInterval(() => void syncEnabledFeeds(), propertySyncHours * 60 * 60 * 1000).unref();
}
const mortgageRateRefreshHours = Number(process.env["MORTGAGE_RATE_REFRESH_HOURS"] ?? 24);
if (
  process.env["API_NINJAS_KEY"] &&
  Number.isFinite(mortgageRateRefreshHours) &&
  mortgageRateRefreshHours >= 1
) {
  const refresh = () =>
    void refreshPublishedMortgageRates().catch((error) => {
      console.error(
        "[mortgage-rates] Scheduled refresh failed",
        error instanceof Error ? error.message : "Unknown error",
      );
    });
  refresh();
  setInterval(refresh, mortgageRateRefreshHours * 60 * 60 * 1000).unref();
}
  return () => {
    for (const job of blogAutomationJobs) job.stop();
    clearTimeout(conciergeWarmup);
    clearInterval(conciergeRefresh);
    clearInterval(intelligenceInterval);
  };
}

const server = app.listen(port, host, () => {
  scheduleStartupTask("index-maintenance", 5000, ensureMongoIndexes);
  scheduleStartupTask("knowledge-base-seed (knowledgebases)", 10000, seedKnowledgeBase);
  scheduleStartupTask("background-workers", 15000, async () => {
    const stop = await startBackgroundWork();
    if (shuttingDown) stop();
    else stopBackground = stop;
  });
  console.info("Rylestate Express server listening", {
    host,
    port,
    ...mongoConnectionDiagnostics(),
  });
});

let shutdownPromise;
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, () => {
    if (shutdownPromise) return;
    console.info("[shutdown] Closing HTTP and MongoDB connections", {
      signal,
      ...mongoConnectionDiagnostics(),
    });
    const deadline = setTimeout(() => {
      console.error("[shutdown] Graceful shutdown deadline exceeded.");
      process.exit(1);
    }, 10000);
    deadline.unref();
    shutdownPromise = new Promise((resolve) => {
      shuttingDown = true;
      for (const timer of backgroundTimers) clearTimeout(timer);
      stopBackground();
      server.close((serverError) => {
        void mongoose
          .disconnect()
          .then(() => {
            if (serverError) {
              console.error("[shutdown] HTTP server close failed", safeMongoError(serverError));
              process.exitCode = 1;
            }
            console.info("[shutdown] MongoDB connection closed", mongoConnectionDiagnostics());
            clearTimeout(deadline);
            resolve();
            process.exit(process.exitCode ?? 0);
          })
          .catch((error) => {
            console.error("[shutdown] MongoDB disconnect failed", {
              ...mongoConnectionDiagnostics(),
              error: safeMongoError(error),
            });
            process.exitCode = 1;
            clearTimeout(deadline);
            resolve();
            process.exit(1);
          });
      });
      server.closeIdleConnections?.();
    });
  });
}
