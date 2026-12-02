import mongoose from "mongoose";
import { mongoModels } from "./models.ts";
import { connectMongo } from "./mongo-connection.ts";

export { connectMongo, isMongoConnectivityError, safeMongoError } from "./mongo-connection.ts";

/** Creates declared indexes without dropping indexes on an existing database. */
export async function initializeMongo() {
  await connectMongo();
  await Promise.all(mongoModels.map((model) => model.createIndexes()));
  return mongoose;
}
