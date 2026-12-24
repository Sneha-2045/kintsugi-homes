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
  const previous = process.env.GOOGLE_MAPS_API_KEY;
  process.env.GOOGLE_MAPS_API_KEY = "test-secret-value-not-for-output";
  try {
    assert.ok(!JSON.stringify(locationHealth()).includes("test-secret-value-not-for-output"));
  } finally {
    if (previous === undefined) delete process.env.GOOGLE_MAPS_API_KEY;
    else process.env.GOOGLE_MAPS_API_KEY = previous;
  }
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

test("Google requests work with keys and no pricing or budget configuration", async () => {
  const { default: mongoose } = await import("mongoose");
  const previousEnv = { ...process.env };
  const previousDb = mongoose.connection.db;
  const previousState = mongoose.connection.readyState;
  const previousFetch = globalThis.fetch;
  try {
    for (const name of Object.keys(process.env)) {
      if (name.startsWith("LOCATION_COST_") || name.startsWith("LOCATION_SKU_")) delete process.env[name];
    }
    delete process.env.LOCATION_MONTHLY_BUDGET_LIMIT;
    delete process.env.LOCATION_DAILY_REQUEST_LIMIT;
    process.env.LOCATION_INTELLIGENCE_ENABLED = "true";
    for (const operation of ["MAPS", "PLACES", "ROUTES", "GEOCODING"]) {
      process.env[`GOOGLE_${operation}_API_KEY`] = "test-key";
    }
    mongoose.connection.readyState = 1;
    mongoose.connection.db = {
      collection: () => ({
        updateOne: async () => ({ matchedCount: 1 }),
        insertOne: async () => ({}),
      }),
    } as unknown as typeof previousDb;
    let calls = 0;
    globalThis.fetch = async () => {
      calls++;
      return Response.json({ places: [] });
    };
    assert.deepEqual(locationHealth().missingCredentialVariables, []);
    const result = await nearby({ center: { latitude: 1, longitude: 2 }, radius: 1000, categories: ["healthcare"] }, { userId: "test" });
    assert.deepEqual(result.places, []);
    assert.equal(calls, 1);
    globalThis.fetch = async () => Response.json({ error: { status: "RESOURCE_EXHAUSTED" } }, { status: 429 });
    await assert.rejects(
      nearby({ center: { latitude: 2, longitude: 2 }, radius: 1000, categories: ["healthcare"] }, { userId: "test" }),
      /provider quota exceeded/,
    );
  } finally {
    globalThis.fetch = previousFetch;
    mongoose.connection.db = previousDb;
    mongoose.connection.readyState = previousState;
    for (const name of Object.keys(process.env)) if (!(name in previousEnv)) delete process.env[name];
    Object.assign(process.env, previousEnv);
  }
});
