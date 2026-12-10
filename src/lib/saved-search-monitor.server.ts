import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { changedListingFields, listingEventKey, matchesSavedSearch, type MatchListing } from "@/lib/saved-search-matching";
import { connectMongo } from "@/server/mongo";
import { JobLease, PropertyModel, SavedSearch, SavedSearchEvent, SavedSearchMatch, User } from "@/server/models";

function hmac(value: string) { const secret = process.env["SAVED_SEARCH_UNSUBSCRIBE_SECRET"]; if (!secret) throw new Error("Saved search unsubscribe signing secret is not configured."); return createHmac("sha256", secret).update(value).digest("hex"); }
const html = (value: string) => value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);

type SavedSearchRecord = { _id: unknown; userId: unknown; name: string; filters: Record<string, string>; lastCheckedAt?: Date; lastNotificationAt?: Date; alertFrequency: string };
async function processSearch(search: SavedSearchRecord, counters: { checked: number; failed: number; discovered: number; emailed: number }) {
  const filters = search.filters as Record<string, string>;
  const query: Record<string, unknown> = { status: { $in: ["published", "active"] } };
  if (filters.source === "japan") query.country = "Japan";
  else if (filters.source === "us" || filters.source === "mls") query.country = "United States";
  if (filters.kind === "sale") query.listingType = "sale";
  if (filters.kind === "lease") query.listingType = "rent";
  if (filters.city) query.city = { $regex: filters.city.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  if (filters.state || filters.region) query.state = { $regex: (filters.state ?? filters.region ?? "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  if (filters.minPrice || filters.maxPrice) query.price = { ...(filters.minPrice ? { $gte: Number(filters.minPrice) } : {}), ...(filters.maxPrice ? { $lte: Number(filters.maxPrice) } : {}) };
  if (filters.category && filters.category !== "all") query.propertyType = { $regex: filters.category.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  if (filters.minBedrooms || filters.bedrooms) query.bedrooms = { $gte: Number(filters.minBedrooms ?? filters.bedrooms) };
  const properties = await PropertyModel.find(query).sort({ updatedAt: -1 }).limit(5000).lean();
  const listings: MatchListing[] = properties.map((property) => {
    const images = property.images ?? [];
    const firstImage = images[0];
    return { source: String(property.source ?? "inventory"), id: String(property.sourceListingId || property._id), title: property.title, category: property.propertyType ?? "", address: property.address ?? property.title, city: property.city ?? "", state: property.state ?? property.prefecture ?? "", price: typeof property.price === "number" ? property.price : null, status: property.status ?? null, image: typeof firstImage === "string" ? firstImage : firstImage?.url ?? null, url: `/properties/${encodeURIComponent(String(property.sourceListingId || property._id))}`, bedrooms: property.bedrooms ?? null, bathrooms: property.bathrooms ?? null, size: property.buildingArea ?? null, actualPrice: typeof property.price === "number", auctionDate: property.auctionDate?.toISOString?.() ?? null };
  });
  const matches = listings.filter((item) => matchesSavedSearch(item, filters));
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
  const user = await User.findById(String(search.userId)).select("email emailVerifiedAt").lean(); const apiKey = process.env["RESEND_API_KEY"]; const from = process.env["ALERT_FROM_EMAIL"]; const baseUrl = (process.env["APP_BASE_URL"] ?? "").replace(/\/$/, "");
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
