import { testRepliersLive, repliersLiveStatus } from "./repliers-live.ts";
import { z } from "zod";
import { PropertyProviderControl, PropertySyncFailure } from "./models.ts";
import { connectMongo, safeMongoError } from "./mongo.ts";
import {
  getEnabledPropertySyncSources,
  propertyInventoryStatus,
  runPropertySync,
  type InventorySource,
} from "./property-sync.service.ts";

const sourceSchema = z.enum(["repliers", "apify", "rentcast"]);
const actionSchema = z
  .object({
    action: z.enum(["update-provider", "test-repliers"]).optional(),
    source: z.enum(["repliers", "apify", "rentcast", "all"]),
    runId: z
      .string()
      .regex(/^[a-f0-9]{24}$/i)
      .optional(),
    initial: z.boolean().optional(),
    confirmBillable: z.boolean().optional(),
    enabled: z.boolean().optional(),
    paused: z.boolean().optional(),
    permissionStatus: z.enum(["pending_confirmation", "approved", "not_approved"]).optional(),
  })
  .strict();

export async function propertySyncAdminGet(params: URLSearchParams) {
  const runId = params.get("runId");
  if (!runId) return propertyInventoryStatus();
  const after = params.get("after");
  if (!/^[a-f0-9]{24}$/i.test(runId) || (after && !/^[a-f0-9]{64}$/.test(after)))
    throw new Error("Invalid failure cursor.");
  await connectMongo();
  const rows = await PropertySyncFailure.find({ runId, ...(after ? { _id: { $gt: after } } : {}) })
    .sort({ _id: 1 })
    .limit(101)
    .select("_id source page recordIndex sourceListingId kind reason resolvedAt")
    .lean();
  return {
    failures: rows.slice(0, 100),
    nextCursor: rows.length > 100 ? String(rows[99]!._id) : null,
  };
}

export async function propertySyncAdminPost(input: unknown, userId: string) {
  const body = actionSchema.parse(input);
  await connectMongo();
  if (body.action === "test-repliers") {
    const results = await testRepliersLive();
    return { status: 200, body: { results, live: repliersLiveStatus() } };
  }
  if (body.action === "update-provider") {
    const source = sourceSchema.parse(body.source);
    if (source === "repliers" && body.enabled && body.permissionStatus !== "approved") {
      const existing = await PropertyProviderControl.findOne({ source }).lean();
      if ((body.permissionStatus ?? existing?.permissionStatus) !== "approved")
        throw new Error("Approve MLS storage and reuse permissions before enabling Repliers.");
    }
    const update: Record<string, unknown> = { updatedBy: userId };
    if (typeof body.enabled === "boolean") update["enabled"] = body.enabled;
    if (typeof body.paused === "boolean") update["paused"] = body.paused;
    if (source === "repliers" && body.permissionStatus) {
      update["permissionStatus"] = body.permissionStatus;
      if (body.permissionStatus !== "approved") update["enabled"] = false;
    }
    await PropertyProviderControl.findOneAndUpdate(
      { source },
      { $set: update },
      { upsert: true, returnDocument: "after" },
    );
    return { status: 200, body: await propertyInventoryStatus() };
  }
  if (body.source === "rentcast" && !body.confirmBillable)
    throw new Error("Confirm the RentCast pilot budget before starting or resuming this import.");
  const sources: InventorySource[] =
    body.source === "all" ? await getEnabledPropertySyncSources() : [body.source];
  if (body.runId && (sources.length !== 1 || body.source === "all"))
    throw new Error("Choose the provider for this run.");
  const results = [];
  for (const source of sources) {
    try {
      results.push(
        await runPropertySync(source, {
          ...(body.runId ? { resumeRunId: body.runId } : {}),
          ...(body.initial ? { syncType: "initial" as const } : {}),
          manualConfirmed: source === "rentcast" && body.confirmBillable === true,
        }),
      );
    } catch (error) {
      results.push({ source, status: "failed", error: safeMongoError(error).message });
    }
  }
  return {
    status: results.some((result) => result.status !== "complete") ? 502 : 200,
    body: { results },
  };
}
