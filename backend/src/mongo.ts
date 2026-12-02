import mongoose from "mongoose";
import { mongoModels } from "./models.ts";
import { connectMongo } from "../../src/server/mongo-connection.ts";

export { connectMongo, isMongoConnectivityError, safeMongoError } from "../../src/server/mongo-connection.ts";

/** Creates backend model indexes using the process-wide shared Atlas connection. */
export async function initializeMongo() {
  await connectMongo();
  await Promise.all(mongoModels.map((model) => model.createIndexes()));
  return mongoose;
}
