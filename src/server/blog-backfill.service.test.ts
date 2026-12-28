import assert from "node:assert/strict";
import test from "node:test";
import { BACKFILL_FROM, BACKFILL_TO, buildBackfillSlotKeys } from "./blog-backfill.service.ts";

test("historical backfill enumerates exactly three slots per IST day from Dec 18 through Dec 28", () => {
  const slots = buildBackfillSlotKeys();
  assert.equal(BACKFILL_FROM, "2026-12-18");
  assert.equal(BACKFILL_TO, "2026-12-28");
  assert.equal(slots.length, 33);
  assert.deepEqual(
    slots.slice(0, 3).map((slot) => slot.scheduledKey),
    ["2026-12-18:09:00", "2026-12-18:14:00", "2026-12-18:19:00"],
  );
  assert.deepEqual(
    slots.slice(-3).map((slot) => slot.scheduledKey),
    ["2026-12-28:09:00", "2026-12-28:14:00", "2026-12-28:19:00"],
  );
  assert.deepEqual(
    slots.slice(0, 3).map(({ scheduledAt }) => scheduledAt.toISOString()),
    ["2026-12-18T03:30:00.000Z", "2026-12-18T08:30:00.000Z", "2026-12-18T13:30:00.000Z"],
  );
});

test("backfill rejects malformed or reversed date ranges", () => {
  assert.throws(() => buildBackfillSlotKeys("2026/12/18", "2026-12-28"));
  assert.throws(() => buildBackfillSlotKeys("2026-12-29", "2026-12-28"));
});
