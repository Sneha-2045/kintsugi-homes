import { test } from "node:test";
import assert from "node:assert/strict";
import { analyzeLocation, distanceMeters, locationHealth, nearby, scoreEvidence } from "./service.ts";

test("distance is zero at the same point and approximately one degree at the equator", () => {
  assert.equal(distanceMeters({ latitude: 0, longitude: 0 }, { latitude: 0, longitude: 0 }), 0);
  assert.ok(Math.abs(distanceMeters({ latitude: 0, longitude: 0 }, { latitude: 0, longitude: 1 }) - 111195) < 5);
});
test("missing evidence is not scored as zero", () => {
  const empty = scoreEvidence([]);
  assert.equal(empty.overall, null);
  assert.equal(empty.coveragePercent, 0);
  const partial = scoreEvidence([{ category: "healthcare", distanceKm: 2, source: "https://example.com" }]);
  assert.equal(partial.overall, 80);
  assert.equal(partial.coveragePercent, 20);
});
test("invalid coordinates and unverified evidence are rejected", async () => {
  await assert.rejects(analyzeLocation({ center: { latitude: 91, longitude: 0 }, evidence: [], independentSources: true }));
  await assert.rejects(nearby({ center: { latitude: 0, longitude: 0 }, radius: -1, categories: ["healthcare"] }, { userId: "test" }));
  await assert.rejects(analyzeLocation({ center: { latitude: 0, longitude: 0 }, evidence: [], independentSources: false }));
});
test("health does not expose keys", () => {
  const health = locationHealth();
  assert.equal(typeof health.configured.places, "boolean");
  assert.ok(!JSON.stringify(health).includes("API_KEY"));
});

test("missing provider configuration returns a clear error", async () => {
  const old = [process.env.GOOGLE_PLACES_API_KEY, process.env.GOOGLE_MAPS_API_KEY];
  delete process.env.GOOGLE_PLACES_API_KEY;
  delete process.env.GOOGLE_MAPS_API_KEY;
  try {
    await assert.rejects(nearby({ center: { latitude: 1, longitude: 2 }, radius: 1000, categories: ["healthcare"] }, { userId: "test" }), /not configured/);
  } finally {
    for (const [index, key] of ["GOOGLE_PLACES_API_KEY", "GOOGLE_MAPS_API_KEY"].entries()) {
      if (old[index] === undefined) delete process.env[key];
      else process.env[key] = old[index];
    }
  }
});
