import mongoose from "mongoose";
import { mongoModels } from "./models.ts";
import { connectMongo, isMongoConnectivityError, mongoConnectionDiagnostics, safeMongoError } from "./mongo-connection.ts";
import { retryStartup } from "./mongo-startup.ts";

export { connectMongo, isMongoConnectivityError, mongoConnectionDiagnostics, safeMongoError } from "./mongo-connection.ts";

let initialized = false;
let probe: Promise<boolean> | undefined;
let lastProbe: { at: number; ok: boolean } | undefined;

/** Coalesce readiness probes so health checks cannot fill the pool. */
export function mongoReady(force = false): Promise<boolean> {
  if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) return Promise.resolve(false);
  if (!force && lastProbe && Date.now() - lastProbe.at < 2000) return Promise.resolve(lastProbe.ok);
  if (probe) return probe;
  probe = mongoose.connection.db.command({ ping: 1 }, { maxTimeMS: 3000 })
    .then(() => true, () => false)
    .then((ok) => { lastProbe = { at: Date.now(), ok }; return ok; })
    .finally(() => { probe = undefined; });
  return probe;
}

export async function applicationReady() {
  return initialized && await mongoReady();
}

/** Only the shared connection and a successful ping are required to serve requests. */
export async function initializeMongo() {
  await retryStartup(async () => {
    await connectMongo();
    try {
      await mongoose.connection.db!.command({ ping: 1 }, { maxTimeMS: 3000 });
    } catch (error) {
      console.error("[startup] MongoDB ping failed", { operation: "ping", ...mongoConnectionDiagnostics(), error: safeMongoError(error) });
      throw error;
    }
  }, isMongoConnectivityError, {
    onRetry: (error, attempt, delayMs) => console.warn("[startup] Retrying MongoDB connection/ping", {
      attempt, delayMs, ...mongoConnectionDiagnostics(), error: safeMongoError(error),
    }),
  });
  initialized = true;
  return mongoose;
}

/** Nonessential index maintenance, serialized to avoid competing startup requests. */
export async function ensureMongoIndexes() {
  for (const model of mongoModels) {
    try {
      await model.createIndexes();
    } catch (error) {
      console.error("[mongodb] Index creation failed", {
        operation: "createIndexes", model: model.modelName,
        collection: model.collection.collectionName, error: safeMongoError(error),
      });
    }
  }
}
