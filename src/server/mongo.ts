import mongoose from "mongoose";
import { mongoModels } from "./models.ts";
import { connectMongo, mongoConnectionDiagnostics, safeMongoError } from "./mongo-connection.ts";

export {
  connectMongo,
  isMongoConnectivityError,
  mongoConnectionDiagnostics,
  safeMongoError,
} from "./mongo-connection.ts";

const INDEX_CREATION_CONCURRENCY = 3;

/** Creates declared indexes without dropping indexes on an existing database. */
export async function initializeMongo() {
  await connectMongo();
  console.info("[mongodb] Ensuring model indexes", {
    ...mongoConnectionDiagnostics(),
    modelCount: mongoModels.length,
    concurrency: INDEX_CREATION_CONCURRENCY,
  });
  for (let offset = 0; offset < mongoModels.length; offset += INDEX_CREATION_CONCURRENCY) {
    const batch = mongoModels.slice(offset, offset + INDEX_CREATION_CONCURRENCY);
    await Promise.all(
      batch.map(async (model) => {
        try {
          await model.createIndexes();
        } catch (error) {
          console.error("[mongodb] Model index initialization failed", {
            ...mongoConnectionDiagnostics(),
            model: model.modelName,
            collection: model.collection.collectionName,
            error: safeMongoError(error),
          });
          throw error;
        }
      }),
    );
  }
  console.info("[mongodb] Model indexes ready", {
    ...mongoConnectionDiagnostics(),
    modelCount: mongoModels.length,
  });
  return mongoose;
}
