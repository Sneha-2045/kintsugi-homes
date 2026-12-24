import { test } from "node:test";
import assert from "node:assert/strict";
import { nearbyPoint, usableNearbyAddress } from "./explore-nearby-location.ts";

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
