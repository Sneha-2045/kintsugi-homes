import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { usListings } from "@/data/us-listings";
import { tranchiProperties } from "@/data/tranchi-properties";
import { properties as japanProperties } from "@/data/properties";
import { searchListings, type RepliersListing } from "@/lib/repliers.server";
import { changedListingFields, listingEventKey, matchesSavedSearch, type MatchListing } from "@/lib/saved-search-matching";
import { connectMongo } from "@/server/mongo";
import { JobLease, SavedSearch, SavedSearchEvent, SavedSearchMatch, User } from "@/server/models";

function statics(): MatchListing[] {
  const us: MatchListing[] = usListings.map((item) => ({ source: "us-static", id: item.id, title: item.title, category: item.dealCategory ?? item.propertyType ?? item.categorySlug, address: item.address ?? item.title, city: item.city ?? item.location, state: item.state ?? item.prefecture ?? "", price: item.priceUsd > 0 ? item.priceUsd : null, status: item.status ?? item.leadStatus ?? null, image: item.images[0] ?? null, url: `/property/${encodeURIComponent(item.id)}`, bedrooms: item.bedrooms ?? null, bathrooms: item.bathrooms ?? null, size: item.floorArea ?? null, actualPrice: false, auctionDate: item.auctionDate ?? null }));
  const tranchi: MatchListing[] = tranchiProperties.map((item) => ({ source: "tranchi-static", id: item.sourcePropertyId, title: item.title, category: item.dealCategory ?? item.propertyType ?? "", address: item.address ?? item.title, city: item.city ?? item.location, state: item.state ?? item.prefecture ?? "", price: item.priceUsd > 0 ? item.priceUsd : null, status: item.status ?? null, image: item.images[0] ?? null, url: `/property/${encodeURIComponent(item.sourcePropertyId)}`, bedrooms: item.bedrooms ?? null, bathrooms: item.bathrooms ?? null, size: item.floorArea ?? null, actualPrice: false, auctionDate: null }));
  return [...us, ...tranchi];
}
function japan(): MatchListing[] { return japanProperties.map((item) => ({ source: "japan-static", id: item.id, title: item.title, category: item.propertyType ?? "", address: item.location, city: item.location, state: item.prefecture, price: item.priceUsd > 0 ? item.priceUsd : null, status: null, image: item.images[0] ?? null, url: `/property/${encodeURIComponent(item.id)}`, bedrooms: item.bedrooms ?? null, bathrooms: item.bathrooms ?? null, size: item.floorArea ?? null, actualPrice: false, auctionDate: null })); }
function mapMls(item: RepliersListing): MatchListing {
  const address = (item.address ?? {}) as Record<string, unknown>; const details = (item.details ?? {}) as Record<string, unknown>;
  const text = (value: unknown) => typeof value === "string" || typeof value === "number" ? String(value) : "";
  const raw = Array.isArray(item.images) ? item.images[0] : null; const image = typeof raw === "string" ? raw : raw && typeof raw === "object" ? raw.url ?? raw.path ?? null : null;
  const price = Number(item["listPrice"] ?? item["price"]); const mlsNumber = text(item["mlsNumber"]); const boardId = text(item["boardId"]); const id = boardId ? `${boardId}~${mlsNumber}` : mlsNumber;
  return { source: "repliers", id, title: text(details["propertyType"]) || "MLS listing", category: text(details["propertyType"]), address: [address["streetNumber"], address["streetName"], address["streetSuffix"]].map(text).filter(Boolean).join(" "), city: text(address["city"]), state: text(address["state"]), price: Number.isFinite(price) && price > 0 ? price : null, status: text(item["status"]) || null, image: typeof image === "string" && /^https?:\/\//i.test(image) ? image : null, url: `/properties/${encodeURIComponent(id)}`, bedrooms: Number(details["numBedrooms"]) || null, bathrooms: Number(details["numBathrooms"]) || null, size: Number(details["sqft"]) || null, actualPrice: Number.isFinite(price) && price > 0, auctionDate: text(item["auctionDate"]) || null };
}
function mlsParams(filters: Record<string, string>) { const params = new URLSearchParams({ resultsPerPage: "48", pageNum: "1" }); const city = filters["city"]?.trim() ?? ""; if (/^\d{5}(?:-\d{4})?$/.test(city)) params.set("zip", city); else if (city) params.set("city", city); const region = filters["region"]?.trim() ?? ""; if (/^[a-z]{2}$/i.test(region)) params.set("state", region.toUpperCase()); else if (region) params.set("area", region); for (const key of ["kind", "minPrice", "maxPrice", "minBedrooms"]) if (filters[key] && !(key === "kind" && filters[key] === "all")) params.set(key === "kind" ? "type" : key, filters[key]); return params; }
function hmac(value: string) { const secret = process.env["SAVED_SEARCH_UNSUBSCRIBE_SECRET"]; if (!secret) throw new Error("Saved search unsubscribe signing secret is not configured."); return createHmac("sha256", secret).update(value).digest("hex"); }
const html = (value: string) => value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);

async function processSearch(search: any, counters: { checked: number; failed: number; discovered: number; emailed: number }) {
  let listings: MatchListing[] = [];
  if (search.filters.source === "mls") { const result = await searchListings(mlsParams(search.filters)); listings = result.listings.map(mapMls); }
  else if (search.filters.source === "us") listings = statics();
  else if (search.filters.source === "japan") listings = japan();
  const matches = listings.filter((item) => matchesSavedSearch(item, search.filters));
  for (const listing of matches) {
    const prior = await SavedSearchMatch.findOne({ savedSearchId: search._id, source: listing.source, listingId: listing.id }).lean();
    const state = { price: listing.actualPrice ? listing.price : null, status: listing.status, auctionDate: listing.auctionDate };
    if (!prior) {
      await SavedSearchMatch.updateOne({ savedSearchId: search._id, source: listing.source, listingId: listing.id }, { $setOnInsert: { savedSearchId: search._id, source: listing.source, listingId: listing.id, listingState: state } }, { upsert: true });
      if (search.lastCheckedAt) { const eventKey = listingEventKey(String(search._id), listing.source, listing.id, "new"); await SavedSearchEvent.updateOne({ eventKey }, { $setOnInsert: { savedSearchId: search._id, source: listing.source, listingId: listing.id, eventType: "new", eventKey, currentValue: listing } }, { upsert: true }); counters.discovered++; }
    } else {
      for (const change of changedListingFields(prior.listingState ?? {}, listing)) { const eventKey = listingEventKey(String(search._id), listing.source, listing.id, change.type, change.oldValue, change.newValue); await SavedSearchEvent.updateOne({ eventKey }, { $setOnInsert: { savedSearchId: search._id, source: listing.source, listingId: listing.id, eventType: change.type, eventKey, previousValue: change.oldValue, currentValue: listing } }, { upsert: true }); counters.discovered++; }
      await SavedSearchMatch.updateOne({ _id: prior._id }, { $set: { listingState: state, lastSeenAt: new Date() } });
    }
  }
  const now = new Date(); await SavedSearch.updateOne({ _id: search._id }, { $set: { lastCheckedAt: now, lastMatchCount: matches.length, matchCountCheckedAt: now } }); counters.checked++;
  const lastNotify = search.lastNotificationAt?.getTime() ?? 0; const elapsed = Date.now() - lastNotify;
  const eligible = search.alertFrequency === "daily" ? elapsed >= 23 * 3600000 : search.alertFrequency === "weekly" && now.getUTCDay() === 1 && elapsed >= 6 * 86400000;
  if (!eligible) return;
  const events = await SavedSearchEvent.find({ savedSearchId: search._id, sentAt: null }).sort({ createdAt: 1 }).limit(10).lean(); if (!events.length) return;
  const user = await User.findById(search.userId).select("email emailVerifiedAt").lean(); const apiKey = process.env["RESEND_API_KEY"]; const from = process.env["ALERT_FROM_EMAIL"]; const baseUrl = (process.env["APP_BASE_URL"] ?? "").replace(/\/$/, "");
  if (!user?.email || !user.emailVerifiedAt || !apiKey || !from || !baseUrl) return;
  const rows = events.map((event) => { const listing = event.currentValue as MatchListing; return `<p><strong>${html(listing.title || listing.address || "Property listing")}</strong><br>${html([listing.address, listing.city, listing.state].filter(Boolean).join(", "))}<br><a href="${baseUrl}${listing.url}">View property</a></p>`; }).join("");
  const unsubscribe = `${baseUrl}/api/alerts/unsubscribe?search=${search._id}&sig=${hmac(`${search._id}:${search.userId}`)}`;
  const response = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" }, body: JSON.stringify({ from, to: [user.email], subject: `${events.length} update${events.length === 1 ? "" : "s"} for ${search.name}`, html: `<div><h1>${html(search.name)}</h1>${rows}<p><a href="${unsubscribe}">Unsubscribe from this search</a></p></div>` }), signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`Email provider returned ${response.status}`);
  await SavedSearchEvent.updateMany({ _id: { $in: events.map((event) => event._id) } }, { $set: { sentAt: new Date() } }); await SavedSearch.updateOne({ _id: search._id }, { $set: { lastNotificationAt: new Date() } }); counters.emailed++;
}

export async function runSavedSearchMonitor() {
  await connectMongo(); const now = new Date(); const owner = randomUUID();
  try { await JobLease.findOneAndUpdate({ _id: "saved-search-monitor", $or: [{ lockedUntil: { $lte: now } }, { lockedUntil: null }, { lockedUntil: { $exists: false } }] }, { $set: { owner, lockedUntil: new Date(now.getTime() + 10 * 60_000) } }, { upsert: true }); }
  catch { return { checked: 0, failed: 0, discovered: 0, emailed: 0, lockSkipped: true }; }
  const counters = { checked: 0, failed: 0, discovered: 0, emailed: 0 };
  try { const searches = await SavedSearch.find({ alertsEnabled: true, alertFrequency: { $in: ["daily", "weekly"] } }).sort({ _id: 1 }).limit(50).lean(); for (const search of searches) { try { await processSearch(search, counters); } catch (error) { counters.failed++; console.error("[saved-search-monitor] Search processing failed", { searchId: String(search._id), errorName: error instanceof Error ? error.name : "UnknownError" }); } } return { ...counters, lockSkipped: false }; }
  finally { await JobLease.updateOne({ _id: "saved-search-monitor", owner }, { $set: { lockedUntil: new Date(0) }, $unset: { owner: 1 } }); }
}

export async function disableAlertsWithSignature(searchId: string, signature: string) {
  if (!/^[a-f\d]{24}$/i.test(searchId) || !/^[a-f\d]{64}$/i.test(signature)) return false;
  await connectMongo(); const search = await SavedSearch.findById(searchId).select("userId").lean(); if (!search) return false;
  const expected = Buffer.from(hmac(`${search._id}:${search.userId}`), "hex"); const supplied = Buffer.from(signature, "hex"); if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) return false;
  await SavedSearch.updateOne({ _id: search._id }, { $set: { alertsEnabled: false, alertFrequency: "disabled" } }); return true;
}
