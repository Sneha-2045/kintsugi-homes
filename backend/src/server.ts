import express from "express";
import mongoose from "mongoose";
import { adminAgentRouter, agentRouter } from "./agent-router.ts";
import { authRouter } from "./auth-router.ts";
import { bookingRouter } from "./booking-router.ts";
import { apiErrorHandler, chatRouter, mongoRateLimit } from "./chat-router.ts";
import { seedKnowledgeBase } from "./knowledge-base.ts";
import { initializeMongo, isMongoConnectivityError, safeMongoError } from "./mongo.ts";
import { landIntelligenceRouter } from "./land-intelligence-router.ts";
import { propertyRouter } from "./property-router.ts";
import { stripeRouter, stripeWebhook } from "./stripe-router.ts";
import { userRouter } from "./user-router.ts";

const app = express();
const port = Number.parseInt(process.env["PORT"] ?? "5000", 10);
const clientOrigin = process.env["CLIENT_URL"]
  ? new URL(process.env["CLIENT_URL"]!).origin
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

await initializeMongo();
await seedKnowledgeBase();

app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use("/api", (request, response, next) => {
  const origin = request.get("origin");
  if (origin && clientOrigins.has(origin)) {
    response.setHeader("Access-Control-Allow-Origin", origin);
    response.setHeader("Access-Control-Allow-Credentials", "true");
    response.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    response.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    response.setHeader("Vary", "Origin");
  }
  if (request.method === "OPTIONS")
    return response.sendStatus(origin && clientOrigins.has(origin) ? 204 : 403);
  if (origin && clientOrigin && !clientOrigins.has(origin))
    return response.status(403).json({ error: "Origin not allowed." });
  return next();
});
app.get("/__health", (_request, response) =>
  response
    .status(mongoose.connection.readyState === 1 ? 200 : 503)
    .json({ ok: mongoose.connection.readyState === 1 }),
);
app.post("/api/stripe/webhook", express.raw({ type: "application/json" }), stripeWebhook);
app.use("/api/auth", express.json({ limit: "32kb" }), mongoRateLimit, authRouter);
app.use("/api/users", express.json({ limit: "32kb" }), mongoRateLimit, userRouter);
app.use("/api/bookings", express.json({ limit: "32kb" }), mongoRateLimit, bookingRouter);
app.use("/api/stripe", express.json({ limit: "32kb" }), mongoRateLimit, stripeRouter);
app.use("/api/properties", express.json({ limit: "32kb" }), mongoRateLimit, propertyRouter);
app.use(
  "/api/land-intelligence",
  express.json({ limit: "32kb" }),
  mongoRateLimit,
  landIntelligenceRouter,
);
app.use("/api/agents", express.json({ limit: "32kb" }), mongoRateLimit, agentRouter);
app.use("/api/admin/agents", express.json({ limit: "32kb" }), mongoRateLimit, adminAgentRouter);
app.use("/api/chat", express.json({ limit: "32kb" }), mongoRateLimit, chatRouter);
app.use((error, request, response, next) => {
  if (!request.path.startsWith("/api/")) return next(error);
  if (isMongoConnectivityError(error)) {
    console.error("[API] database unavailable", safeMongoError(error));
    return response.status(503).json({ error: "The database is temporarily unavailable." });
  }
  return apiErrorHandler(error, request, response, next);
});

app.listen(port, "0.0.0.0", () => console.log(`Kintsugi Homes API listening on ${port}`));
