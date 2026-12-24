import assert from "node:assert/strict";
import { test } from "node:test";
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import {
  apifyDocument,
  listingIdentity,
  persistListingPage,
  retryListingFailures,
  retryDatabase,
} from "./property-ingestion.ts";
import { PropertyModel, PropertySyncFailure, PropertySyncLog } from "./models.ts";
import { publicInventory } from "./property-inventory-api.ts";
import { runPropertySync } from "./property-sync.service.ts";

const uri = process.env["TEST_MONGODB_URI"];
// Never accept a remote server or production database for these write tests.
if (uri && !/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/?$/.test(uri)) {
  throw new Error("TEST_MONGODB_URI must be a loopback MongoDB URI without a database name.");
}
const fixture = (id: string) =>
  apifyDocument({
    zpid: id,
    statusType: "FOR_RENT",
    addressLine1: `123 Test Street Unit ${id}`,
    city: "Test City",
    state: "CA",
    price: "$1,250",
    latitude: 999,
    longitude: -120,
  });

test("normalization preserves optional fields and rejects unsafe identities", () => {
  const doc = fixture("1")!;
  assert.equal(doc.price, 1250);
  assert.equal("geoPoint" in doc, false);
  assert.equal(apifyDocument({ zpid: "2", statusType: "FOR_SALE" }), null);
  assert.equal(apifyDocument({ buildingName: "Same name" }), null);
  assert.notEqual(
    listingIdentity(undefined, "123 Main Unit 1", "City", "CA", "rent"),
    listingIdentity(undefined, "123 Main Unit 2", "City", "CA", "rent"),
  );
});

test(
  "local MongoDB persistence, recovery, pagination and API retrieval",
  { skip: !uri },
  async () => {
    await mongoose.connect(uri!, {
      dbName: `rylestate_test_${randomUUID().replaceAll("-", "")}`,
      autoIndex: false,
      autoCreate: false,
    });
    const originalFetch = globalThis.fetch;
    const env = { ...process.env };
    try {
      await PropertyModel.createIndexes();
      const runId = String(new mongoose.Types.ObjectId());
      const first = await persistListingPage("apify", runId, "test:0", [
        fixture("1"),
        fixture("1"),
        null,
        fixture("2"),
      ]);
      assert.deepEqual([first.inserted, first.skipped, first.rejected], [2, 1, 1]);
      const updated = await persistListingPage("apify", runId, "test:1", [
        { ...fixture("1")!, price: 1500 },
      ]);
      assert.equal(updated.updated, 1);
      assert.equal(await PropertyModel.countDocuments({ source: "apify" }), 2);
      assert.equal((await PropertyModel.findOne({ sourceListingId: "1" }).lean())?.price, 1500);

      const bulk = PropertyModel.bulkWrite,
        update = PropertyModel.updateOne;
      Object.defineProperty(PropertyModel, "bulkWrite", {
        configurable: true,
        value: async (operations: unknown[]) => {
          await Reflect.apply(bulk, PropertyModel, [[operations[0]], { ordered: false }]);
          throw new Error("simulated partial batch failure");
        },
      });
      Object.defineProperty(PropertyModel, "updateOne", {
        configurable: true,
        value: function (...args: unknown[]) {
          if ((args[0] as { sourceListingId?: string }).sourceListingId === "4")
            return Promise.reject(new Error("simulated record failure"));
          return Reflect.apply(update, PropertyModel, args);
        },
      });
      try {
        const result = await persistListingPage("apify", runId, "test:2", [
          fixture("3"),
          fixture("4"),
        ]);
        assert.equal(result.updated, 1);
        assert.equal(result.databaseFailures, 1);
        assert.equal(
          await PropertySyncFailure.countDocuments({ runId, kind: "database", resolvedAt: null }),
          1,
        );
      } finally {
        Object.defineProperty(PropertyModel, "bulkWrite", { configurable: true, value: bulk });
        Object.defineProperty(PropertyModel, "updateOne", { configurable: true, value: update });
      }
      const recovered = await retryListingFailures(runId, "apify");
      assert.equal(recovered.remaining, 0);
      assert.equal(recovered.inserted, 1);

      process.env["APIFY_TOKEN"] = "local-test-token";
      process.env["PROPERTY_SYNC_APIFY_ENABLED"] = "true";
      delete process.env["APIFY_RENTAL_ACTOR_ID"];
      let requests = 0;
      let failSecondPage = true;
      globalThis.fetch = (async (input: string | URL | Request) => {
        const url = new URL(String(input));
        const offset = Number(url.searchParams.get("offset"));
        requests++;
        if (offset === 1000 && failSecondPage) return new Response("", { status: 401 });
        const length = offset === 0 ? 1000 : 1;
        const items = Array.from({ length }, (_, i) => ({
          zpid: String(10000 + offset + i),
          statusType: "FOR_RENT",
          city: "Test City",
          state: "CA",
        }));
        return Response.json(items, { headers: { "X-Apify-Pagination-Total": "1001" } });
      }) as typeof fetch;
      await assert.rejects(runPropertySync("apify"));
      const failedRun = await PropertySyncLog.findOne({ source: "apify", status: "failed" }).lean();
      assert.ok(failedRun);
      assert.equal(failedRun.nextCursor, "apify:1000");
      failSecondPage = false;
      const sync = await runPropertySync("apify", { resumeLatestIncomplete: true });
      assert.equal(sync.runId, String(failedRun._id));
      assert.equal(requests, 3);
      assert.equal(sync.recordsInserted, 1001);
      assert.equal(await PropertyModel.countDocuments({ source: "apify" }), 1005);
      const again = await runPropertySync("apify");
      assert.equal(again.recordsInserted, 0);
      assert.equal(await PropertyModel.countDocuments({ source: "apify" }), 1005);
      assert.equal(await PropertySyncLog.countDocuments({ status: "complete" }), 2);
      const page1 = await publicInventory(
        new URLSearchParams("type=lease&resultsPerPage=24&pageNum=1"),
      );
      const page2 = await publicInventory(
        new URLSearchParams("type=lease&resultsPerPage=24&pageNum=2"),
      );
      assert.equal(page1.count, 1005);
      assert.equal(page1.listings.length, 24);
      assert.notEqual(page1.listings[0]?.id, page2.listings[0]?.id);
      assert.equal((await publicInventory(new URLSearchParams("type=sale"))).count, 0);
      let attempts = 0;
      const recoveredValue = await retryDatabase(async () => {
        if (attempts++ === 0)
          throw Object.assign(new Error("temporary disconnect"), { name: "MongoNetworkError" });
        return "ready";
      });
      assert.equal(recoveredValue, "ready");
      assert.equal(attempts, 2);
      PropertyModel.schema.set("bufferCommands", false);
      PropertySyncFailure.schema.set("bufferCommands", false);
      await mongoose.disconnect();
      await assert.rejects(persistListingPage("apify", runId, "disconnected", [fixture("999999")]));
    } finally {
      globalThis.fetch = originalFetch;
      for (const key of Object.keys(process.env)) if (!(key in env)) delete process.env[key];
      Object.assign(process.env, env);
      await mongoose.disconnect();
    }
  },
);
