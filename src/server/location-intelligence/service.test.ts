import { test } from "node:test";
import assert from "node:assert/strict";
import { analyzeLocation, distanceMeters, locationHealth, nearby, scoreEvidence, amenityTypes } from "./service.ts";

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
  const previous = process.env["GOOGLE_MAPS_API_KEY"];
  process.env["GOOGLE_MAPS_API_KEY"] = "test-secret-value-not-for-output";
  try {
    assert.ok(!JSON.stringify(locationHealth()).includes("test-secret-value-not-for-output"));
  } finally {
    if (previous === undefined) delete process.env["GOOGLE_MAPS_API_KEY"];
    else process.env["GOOGLE_MAPS_API_KEY"] = previous;
  }
});

test("missing provider configuration returns a clear error", async () => {
  const old = [process.env["GOOGLE_PLACES_API_KEY"], process.env["GOOGLE_MAPS_API_KEY"]];
  delete process.env["GOOGLE_PLACES_API_KEY"];
  delete process.env["GOOGLE_MAPS_API_KEY"];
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
    delete process.env["LOCATION_MONTHLY_BUDGET_LIMIT"];
    delete process.env["LOCATION_DAILY_REQUEST_LIMIT"];
    process.env["LOCATION_INTELLIGENCE_ENABLED"] = "true";
    for (const operation of ["MAPS", "PLACES", "ROUTES", "GEOCODING"]) {
      process.env[`GOOGLE_${operation}_API_KEY`] = "test-key";
    }
    Reflect.set(mongoose.connection, "readyState", 1);
    Reflect.set(mongoose.connection, "db", {
      collection: () => ({
        updateOne: async () => ({ matchedCount: 1 }),
        insertOne: async () => ({}),
      }),
    } as unknown as typeof previousDb);
    let calls = 0;
    let request: { url: string; init: RequestInit | undefined } | undefined;
    globalThis.fetch = async (url, init) => {
      calls++;
      request = { url: String(url), init };
      return Response.json({ places: [] });
    };
    assert.deepEqual(locationHealth().missingCredentialVariables, []);
    const result = await nearby({ center: { latitude: 1, longitude: 2 }, radius: 1000, categories: ["healthcare"] }, { userId: "test" });
    assert.deepEqual(result.places, []);
    assert.equal(calls, 1);
    assert.equal(request?.url, "https://places.googleapis.com/v1/places:searchNearby");
    assert.equal(request?.init?.method, "POST");
    const headers = new Headers(request?.init?.headers);
    assert.equal(headers.get("Content-Type"), "application/json");
    assert.equal(headers.get("X-Goog-Api-Key"), "test-key");
    assert.equal(headers.get("X-Goog-FieldMask"), "places.id,places.displayName,places.formattedAddress,places.location,places.primaryType,places.rating,places.regularOpeningHours,places.googleMapsUri,places.attributions");
    assert.deepEqual(JSON.parse(String(request?.init?.body)), {
      includedTypes: ["hospital", "medical_clinic", "pharmacy"], maxResultCount: 20,
      rankPreference: "DISTANCE", locationRestriction: { circle: { center: { latitude: 1, longitude: 2 }, radius: 1000 } },
    });
    assert.ok(!Object.values(amenityTypes).flat().some(t => ["day_care", "place_of_worship"].includes(t)));
    const warnings: unknown[] = [];
    const originalWarn = console.warn;
    console.warn = (...args) => { warnings.push(args); };
    try {
      for (const [httpStatus, status, reason, expected] of [
        [400, "INVALID_ARGUMENT", "", /INVALID_ARGUMENT/],
        [403, "PERMISSION_DENIED", "", /PERMISSION_DENIED/],
        [403, "PERMISSION_DENIED", "SERVICE_DISABLED", /API is disabled/],
      ] as const) {
        globalThis.fetch = async () => Response.json({ error: {
          status, message: "Rejected test-key", details: [{ reason, fieldViolations: [
            { field: "includedTypes", description: "Invalid test-key" },
          ] }],
        } }, { status: httpStatus });
        await assert.rejects(nearby({ center: { latitude: 3, longitude: 2 }, radius: 1000, categories: ["education", "essentials"] }, { userId: "test" }), expected);
      }
      assert.ok(!JSON.stringify(warnings).includes("test-key"));
      assert.ok(JSON.stringify(warnings).includes("includedTypes"));
    } finally { console.warn = originalWarn; }
    globalThis.fetch = async () => Response.json({ error: { status: "RESOURCE_EXHAUSTED" } }, { status: 429 });
    await assert.rejects(
      nearby({ center: { latitude: 2, longitude: 2 }, radius: 1000, categories: ["healthcare"] }, { userId: "test" }),
      /provider quota exceeded/,
    );
  } finally {
    globalThis.fetch = previousFetch;
    Reflect.set(mongoose.connection, "db", previousDb);
    Reflect.set(mongoose.connection, "readyState", previousState);
    for (const name of Object.keys(process.env)) if (!(name in previousEnv)) delete process.env[name];
    Object.assign(process.env, previousEnv);
  }
});
