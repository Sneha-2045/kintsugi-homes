import assert from "node:assert/strict";
import { test } from "node:test";
import { parseChatSearch } from "./chat-assistant.service.ts";
import { understandTenantRequirements } from "./tenant-matching.service.ts";

test("chat search extracts real inventory filters from a natural language request", () => {
  assert.deepEqual(
    parseChatSearch("Find 2 bedroom rentals in Austin, TX under $2,000 with parking"),
    {
      listingType: "rent",
      state: "TX",
      country: "United States",
      city: "Austin",
      maxPrice: 2000,
      bedrooms: 2,
      amenities: ["parking"],
      limit: 8,
    },
  );
});

test("chat search handles sale budgets, ZIP codes, and shorthand amounts", () => {
  const filters = parseChatSearch("Show houses for sale under $350k in ZIP 78701");
  assert.equal(filters["listingType"], "sale");
  assert.equal(filters["maxPrice"], 350_000);
  assert.equal(filters["zipCode"], "78701");
  assert.equal(filters["propertyType"], "house");
});

test("a bedroom apartment search with a monthly-scale budget is treated as rent", () => {
  const filters = parseChatSearch("Find me a 2-bedroom apartment in Tampa under $2,000");
  assert.equal(filters["listingType"], "rent");
  assert.equal(filters["city"], "Tampa");
  assert.equal(filters["bedrooms"], 2);
  assert.equal(filters["maxPrice"], 2000);
});

test("follow-up search refinements preserve previous criteria", () => {
  const filters = parseChatSearch("with a pool", {
    filters: { listingType: "rent", city: "Austin", maxPrice: 2200 },
    resultIds: ["507f1f77bcf86cd799439011"],
  });
  assert.equal(filters["listingType"], "rent");
  assert.equal(filters["city"], "Austin");
  assert.equal(filters["maxPrice"], 2200);
  assert.deepEqual(filters["amenities"], ["pool"]);
});

test("chat search does not infer device location", () => {
  const filters = parseChatSearch("Find rentals near me");
  assert.equal(filters["listingType"], "rent");
  assert.equal(filters["city"], undefined);
  assert.equal(filters["state"], undefined);
});

test("radius filters require coordinates supplied by the user", () => {
  const filters = parseChatSearch("Find apartments within 10 miles of coordinates 27.95, -82.46");
  assert.equal(filters["latitude"], 27.95);
  assert.equal(filters["longitude"], -82.46);
  assert.equal(filters["radiusKm"], 16.09344);
});

test("tenant note extraction uses only explicit location, budget, room, and amenity text", async () => {
  const result = await understandTenantRequirements(
    "Must have parking and prefer a 2-bedroom apartment in Tampa under $2,000",
  );
  assert.equal(result?.available, true);
  assert.deepEqual(result?.extracted.locations, ["Tampa"]);
  assert.equal(result?.extracted.budget, 2000);
  assert.equal(result?.extracted.bedrooms, 2);
  assert.deepEqual(result?.extracted.amenities, ["parking"]);
});
