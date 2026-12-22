import assert from "node:assert/strict";
import { test } from "node:test";
import { conciergeFilters, parseConciergeMessage } from "./concierge-nlp.ts";
import { cosine, embedTexts, embeddingStatus } from "./concierge-embedding.ts";
import { matchesRequirements, recommendationWeights, searchConcierge } from "./concierge-search.ts";
import { affordabilityInput, calculateAffordability, answerPropertyQuestion, conciergePropertyId, compareConciergeProperties, parseAffordabilityQuestion, type ConciergeProperty } from "./concierge-knowledge.ts";
import { conciergeIdentity } from "./concierge-session.ts";
import { conciergeRouter } from "./concierge-router.ts";

const listing = {
  _id: "123456789012345678901234", sourceListingId: "test", title: "Bright apartment",
  city: "Toronto", state: "Ontario", country: "Canada", currency: "CAD",
  price: 2200, bedrooms: 2, bathrooms: 1, propertyType: "Apartment",
  listingType: "rent", status: "published", features: ["Parking", "Furnished"],
  description: "Bright interiors near transit",
};

test("extracts budget, bedroom, type, amenities and currency from natural language", () => {
  const parsed = parseConciergeMessage("Find a furnished two-bedroom flat in Toronto under 2500 dollars with parking");
  assert.equal(parsed.intent, "property_search");
  assert.deepEqual(parsed.filters, { city: "Toronto", currency: "CAD", propertyType: "apartment", bedrooms: 2, furnished: true, amenities: ["parking"], maxRent: 2500 });
  assert.equal(parsed.needsCurrency, false);
});
test("follow-ups retain constraints and ranges and correct common city typos", () => {
  const first = parseConciergeMessage("Apartments in Tornto between 1800 and 2500");
  assert.equal(first.filters.city, "Toronto");
  assert.equal(first.filters.minRent, 1800);
  const second = parseConciergeMessage("Only furnished with parking", first.filters);
  assert.equal(second.filters.city, "Toronto");
  assert.equal(second.filters.maxRent, 2500);
  assert.equal(second.filters.furnished, true);
  assert.deepEqual(second.filters.amenities, ["parking"]);
  assert.equal(parseConciergeMessage("Rent under $2000").needsCurrency, true);
  assert.equal(parseConciergeMessage("Apartments in London under $2000").needsCurrency, true);
});
test("validates filters and rejects injected query operators", () => {
  assert.throws(() => conciergeFilters.parse({ $where: "evil" }));
  assert.throws(() => conciergeFilters.parse({ minRent: 4000, maxRent: 1000 }));
  assert.throws(() => conciergePropertyId.parse("not-an-id"));
});
test("hard requirements exclude inactive, sale, over-budget and missing features", () => {
  const filters = { city: "Toronto", maxRent: 2500, currency: "CAD", bedrooms: 2, propertyType: "apartment", amenities: ["parking"], furnished: true };
  assert.equal(matchesRequirements(listing, filters), true);
  for (const changed of [{ status: "inactive" }, { listingType: "sale" }, { price: 2501 }, { bedrooms: 1 }, { features: ["No parking", "Unfurnished"] }])
    assert.equal(matchesRequirements({ ...listing, ...changed }, filters), false);
});
test("semantic ranking respects hard filters and falls back after model failure", async () => {
  const deps = {
    load: async () => [listing, { ...listing, _id: "223456789012345678901234", title: "Quiet apartment" }, { ...listing, status: "inactive" }],
    embed: async () => [[1, 0]],
    vectors: async () => new Map([[listing._id, [0, 1]], ["223456789012345678901234", [1, 0]]]),
  };
  const ranked = await searchConcierge({ maxRent: 2500, currency: "CAD" }, "quiet", 20, deps);
  assert.equal(ranked.properties.length, 2);
  assert.equal(ranked.properties[0]?.title, "Quiet apartment");
  assert.equal(ranked.semanticAvailable, true);
  const fallback = await searchConcierge({ maxRent: 2500 }, "bright", 20, {
    ...deps, embed: async () => { throw new Error("Model unavailable"); },
  });
  assert.equal(fallback.semanticAvailable, false);
  assert.equal(fallback.properties.length, 2);
  const empty = await searchConcierge({ city: "Nowhere" }, "", 20, deps);
  assert.equal(empty.properties.length, 0);
});
test("cosine and normalized weights handle invalid or degenerate inputs", () => {
  assert.equal(cosine([1, 0], [1, 0]), 1);
  assert.equal(cosine([0, 0], [1, 0]), 0);
  assert.equal(cosine([1], [1, 2]), 0);
  assert.deepEqual(recommendationWeights("1,1,1,1,1"), [0.2, 0.2, 0.2, 0.2, 0.2]);
  assert.equal(recommendationWeights("bad").length, 5);
});
test("affordability uses supplied amounts and rejects invalid income", () => {
  const result = calculateAffordability({ monthlyRent: 2000, monthlyIncome: 6000, monthlyExpenses: 300 });
  assert.equal(result.rentToIncomePercent, 33.33);
  assert.equal(result.annualRent, 24000);
  assert.equal(result.remainingMonthlyIncome, 3700);
  assert.throws(() => affordabilityInput.parse({ monthlyRent: 10, monthlyIncome: 0 }));
  assert.equal(parseConciergeMessage("Calculate my rental affordability").intent, "rental_affordability");
  assert.deepEqual(parseAffordabilityQuestion("Can I afford a $2,000 apartment if my monthly income is $6,000?"), { monthlyRent: 2000, monthlyIncome: 6000 });
  assert.deepEqual(parseAffordabilityQuestion("Income 6000 and rent 2000 with utilities 300"), { monthlyRent: 2000, monthlyIncome: 6000, monthlyExpenses: 300 });
});
test("guest sessions are unguessable, scoped, and separate from account sessions", () => {
  const guest = conciergeIdentity();
  assert.ok(guest.newCookie);
  const again = conciergeIdentity(undefined, "rylestate_concierge=" + guest.newCookie);
  assert.deepEqual(again.filter, guest.filter);
  assert.notDeepEqual(conciergeIdentity().filter, guest.filter);
  assert.deepEqual(conciergeIdentity("user-id", "rylestate_concierge=" + guest.newCookie).filter, { userId: "user-id", "context.concierge": true });
});
test("property answers use listed evidence and comparisons reject missing properties", async () => {
  const property = {
    ...listing, id: listing._id, location: "Toronto", areaSqft: null, images: [],
    deposit: null, lease: null, features: ["No parking"],
  } as unknown as ConciergeProperty;
  assert.match(answerPropertyQuestion(property, "Does it have parking?"), /No parking/);
  assert.match(answerPropertyQuestion(property, "What is the deposit?"), /does not specify/);
  const other = { ...property, id: "223456789012345678901234" };
  const result = await compareConciergeProperties([property.id, other.id], async id => id === property.id ? property : other);
  assert.equal(result?.properties.length, 2);
  await assert.rejects(compareConciergeProperties([property.id, property.id], async () => property));
  assert.equal(await compareConciergeProperties([property.id, other.id], async () => null), null);
});
test("status exposes no secrets and disabled middleware refuses requests", async () => {
  const prior = process.env["AI_PROPERTY_CONCIERGE_ENABLED"];
  process.env["AI_PROPERTY_CONCIERGE_ENABLED"] = "false";
  try {
    const layers = conciergeRouter.stack as unknown as Array<{
      route?: { path: string; stack: Array<{ handle: Function }> };
      handle: Function;
    }>;
    const statusLayer = layers.find(layer => layer.route?.path === "/status");
    assert.ok(statusLayer?.route);
    let status: { enabled: boolean } | undefined;
    statusLayer.route.stack[0]!.handle({}, { json: (value: typeof status) => { status = value; } });
    assert.ok(status);
    assert.equal(status.enabled, false);
    assert.equal(JSON.stringify(status).includes("MONGODB_URI"), false);
    const middleware = layers.find(layer => !layer.route);
    assert.ok(middleware);
    let code = 0;
    await middleware.handle({}, { status: (n: number) => { code = n; return { json: () => {} }; } }, () => assert.fail("disabled middleware must stop"));
    assert.equal(code, 503);
  } finally {
    if (prior === undefined) delete process.env["AI_PROPERTY_CONCIERGE_ENABLED"];
    else process.env["AI_PROPERTY_CONCIERGE_ENABLED"] = prior;
  }
});
test("offline missing model fails safely without downloading weights", async () => {
  process.env["AI_EMBEDDING_OFFLINE"] = "true";
  process.env["AI_EMBEDDING_MODEL"] = "nonexistent-local-test-model";
  await assert.rejects(embedTexts(["test"]), /Local embedding model could not be loaded/);
  assert.equal(embeddingStatus().state, "failed");
});
