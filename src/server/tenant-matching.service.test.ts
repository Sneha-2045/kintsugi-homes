import assert from "node:assert/strict";
import { test } from "node:test";
import { scoreTenantProperty } from "./tenant-matching.service.ts";

const baseProfile = {
  locations: [{ country: "United States", state: "Texas", city: "Austin", neighborhoods: [] }],
  propertyTypes: ["Apartment"], minBudget: 1500, maxBudget: 2000, currency: "USD", bedrooms: 2,
  bathrooms: 1, preferences: ["Parking", "Furnished"], lifestyle: ["Near offices"], moveIn: "flexible", flexibleBudget: false,
};
const baseProperty = {
  _id: "property-1", title: "Austin apartment", price: 1850, currency: "USD", country: "United States",
  state: "Texas", city: "Austin", propertyType: "Apartment", listingType: "rent", bedrooms: 2,
  bathrooms: 1, buildingArea: 900, features: ["Parking", "Furnished"], nearbyPlaces: ["Near offices"],
};

test("tenant matcher returns explainable score for a matching listing", () => {
  const match = scoreTenantProperty(baseProfile, baseProperty);
  assert.ok(match);
  assert.ok(match.score >= 80);
  assert.ok(match.reasons.some((reason) => reason.includes("Austin")));
  assert.equal(match.missingPreferences.length, 0);
});

test("tenant matcher enforces maximum rent and minimum bedroom requirements", () => {
  assert.equal(scoreTenantProperty(baseProfile, { ...baseProperty, price: 2001 }), null);
  assert.equal(scoreTenantProperty(baseProfile, { ...baseProperty, bedrooms: 1 }), null);
  assert.equal(scoreTenantProperty({ ...baseProfile, flexibleBudget: true }, { ...baseProperty, price: 2100 })?.score != null, true);
});

test("tenant matcher rejects wrong locations and currencies and reports missing amenities", () => {
  assert.equal(scoreTenantProperty(baseProfile, { ...baseProperty, city: "Dallas" }), null);
  assert.equal(scoreTenantProperty(baseProfile, { ...baseProperty, currency: "CAD" }), null);
  const match = scoreTenantProperty(baseProfile, { ...baseProperty, features: [] });
  assert.ok(match);
  assert.ok(match.missingPreferences.some((value) => value.includes("Parking")));
  assert.ok(match.missingPreferences.some((value) => value.includes("Furnished")));
});
