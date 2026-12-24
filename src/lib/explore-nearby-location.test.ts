import { test } from "node:test";
import assert from "node:assert/strict";
import { exploreNearbyRouteIdentity, nearbyPoint, usableNearbyAddress } from "./explore-nearby-location.ts";

test("Nearby accepts precise MongoDB, Repliers, sale, and rental coordinates", () => {
  for (const property of [
    { source: "MongoDB", latitude: 40.7128, longitude: -74.006 },
    { source: "Repliers", latitude: 34.0522, longitude: -118.2437 },
    { source: "sale", latitude: 41.8781, longitude: -87.6298 },
    { source: "rental", latitude: 25.7617, longitude: -80.1918 },
  ]) {
    assert.deepEqual(nearbyPoint(property.latitude, property.longitude), {
      latitude: property.latitude,
      longitude: property.longitude,
    });
  }
});

test("missing coordinates allow geocoding only with a usable property address", () => {
  assert.equal(nearbyPoint(undefined, undefined), null);
  assert.equal(usableNearbyAddress("88 Broad Street, New York, NY"), "88 Broad Street, New York, NY");
  assert.equal(usableNearbyAddress(undefined), null);
  assert.equal(usableNearbyAddress("Address unavailable"), null);
  assert.equal(nearbyPoint(91, -73), null);
});

test("keeps Repliers provider and board identity stable in nearby route URLs", () => {
  assert.deepEqual(exploreNearbyRouteIdentity("12345", "repliers"), {
    provider: "repliers",
    id: "repliers~12345",
  });
  assert.deepEqual(exploreNearbyRouteIdentity("123~ABC123"), {
    provider: "repliers",
    id: "repliers~123~ABC123",
  });
  assert.deepEqual(exploreNearbyRouteIdentity("repliers~123~ABC123"), {
    provider: "repliers",
    id: "repliers~123~ABC123",
  });
});

test("keeps Rylestate IDs and rejects missing or invalid property locations", () => {
  assert.deepEqual(exploreNearbyRouteIdentity("660d2f9a4c2874c5b9b0a124"), {
    provider: "rylestate",
    id: "660d2f9a4c2874c5b9b0a124",
  });
  assert.equal(usableNearbyAddress("Address withheld"), null);
});
