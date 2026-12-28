import test from "node:test";
import assert from "node:assert/strict";

const origin = "https://www.rylestate.com";
async function read(path) {
  const response = await fetch(origin + path, { signal: AbortSignal.timeout(30_000) });
  assert.equal(response.status, 200, `${path} returned HTTP ${response.status}`);
  return response.json();
}

test("public property inventory and detail", async (t) => {
  const page = await read("/api/live-intelligence?pageSize=1");
  assert.ok(Array.isArray(page.properties));
  if (!page.properties.length) return t.skip("No inventory returned");
  const detail = await read(`/api/live-intelligence/${encodeURIComponent(page.properties[0].id)}`);
  assert.equal(detail.property.id, page.properties[0].id);
});

test("public rental filters and detail", async (t) => {
  const query = new URLSearchParams({ city: "Miami", state: "FL", minRent: "1000", maxRent: "5000", offset: "0" });
  const page = await read(`/api/rentals?${query}`);
  assert.ok(Array.isArray(page.listings));
  if (!page.listings.length) return t.skip("No matching rentals returned");
  const first = page.listings[0];
  assert.ok(first.monthlyRent >= 1000 && first.monthlyRent <= 5000);
  const detail = await read(`/api/rentals/${encodeURIComponent(first.sourceId || first.zpid)}`);
  assert.ok(detail.id);
});

test("public sale listing search", async (t) => {
  const query = new URLSearchParams({ source: "repliers", type: "sale", pageNum: "1", resultsPerPage: "48" });
  const page = await read(`/api/properties?${query}`);
  assert.ok(Array.isArray(page.listings));
  if (!page.listings.length) return t.skip("No Repliers sale listings returned");
  assert.ok(page.listings[0].mlsNumber || page.listings[0].id);
});
