import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BLOG_RETRY_POLICY_VERSION,
  blogRetryDeadline,
  nextBlogRetryAt,
  isBlogRetryDue,
  createBlogScheduleJobs,
  isLeaseAvailable,
} from "./blog-retry-policy.ts";

test("transient retries back off within the slot's 24-hour window", () => {
  const slot = new Date("2026-12-18T03:30:00Z");
  const deadline = blogRetryDeadline(slot);
  assert.equal(deadline.toISOString(), "2026-12-19T03:30:00.000Z");
  assert.equal(nextBlogRetryAt(1, deadline, slot)?.toISOString(), "2026-12-18T03:40:00.000Z");
  assert.equal(nextBlogRetryAt(8, deadline, slot)?.getTime(), slot.getTime() + 60 * 60_000);
  assert.equal(nextBlogRetryAt(1, deadline, new Date(+deadline - 60_000)), null);
});

test("legacy, premature and expired runs are never retried", () => {
  const now = new Date("2026-12-18T04:00:00Z");
  const run = {
    status: "failed",
    retryPolicyVersion: BLOG_RETRY_POLICY_VERSION,
    nextRetryAt: new Date(+now - 1),
    retryUntil: new Date(+now + 60_000),
  };
  assert.equal(isBlogRetryDue(run, now), true);
  assert.equal(isBlogRetryDue({ ...run, retryPolicyVersion: 0 }, now), false);
  assert.equal(isBlogRetryDue({ ...run, nextRetryAt: new Date(+now + 1) }, now), false);
  assert.equal(isBlogRetryDue({ ...run, retryUntil: now }, now), false);
  assert.equal(
    isBlogRetryDue({ ...run, status: "running", startedAt: new Date(+now - 19 * 60_000) }, now),
    false,
  );
  assert.equal(
    isBlogRetryDue({ ...run, status: "running", startedAt: new Date(+now - 21 * 60_000) }, now),
    true,
  );
});

test("slot recovery waits until both leases are expired", () => {
  const now = new Date("2026-12-29T20:40:00Z");
  assert.equal(isLeaseAvailable(null, now), true);
  assert.equal(isLeaseAvailable(new Date(+now - 1), now), true);
  assert.equal(isLeaseAvailable(new Date(+now + 1), now), false);
});

test("scheduler registers three IST slots and two recovery tasks without executing them", () => {
  const registrations: Array<{ expression: string; timezone: string; noOverlap: boolean }> = [];
  const neverRun = () => {
    throw new Error("A scheduled callback was executed");
  };
  const jobs = createBlogScheduleJobs(
    ["09:00", "14:00", "19:00"],
    "Asia/Kolkata",
    (expression, _callback, options) => {
      registrations.push({ expression, ...options });
      return expression;
    },
    neverRun,
    neverRun,
    neverRun,
  );
  assert.deepEqual(jobs, [
    "00 09 * * *",
    "00 14 * * *",
    "00 19 * * *",
    "*/10 * * * *",
    "*/10 * * * *",
  ]);
  assert.ok(registrations.every((job) => job.timezone === "Asia/Kolkata" && job.noOverlap));
});
