import { test } from "node:test";
import assert from "node:assert/strict";
import { retryStartup } from "./mongo-startup.ts";

test("transient startup failures recover with bounded exponential backoff", async () => {
  const delays: number[] = [];
  let attempts = 0;
  const result = await retryStartup(async () => {
    if (++attempts < 4) throw new Error("temporarily unavailable");
    return "connected";
  }, () => true, { sleep: async (ms) => { delays.push(ms); } });
  assert.equal(result, "connected");
  assert.deepEqual(delays, [1000, 2000, 4000]);
});

test("persistent failures stop and permanent errors are not retried", async () => {
  let attempts = 0;
  const fail = async () => { attempts++; throw new Error("failure"); };
  await assert.rejects(retryStartup(fail, () => true, { attempts: 3, sleep: async () => {} }));
  assert.equal(attempts, 3);
  attempts = 0;
  await assert.rejects(retryStartup(fail, () => false, { sleep: async () => {} }));
  assert.equal(attempts, 1);
});
