import { createHash } from "node:crypto";
import { PropertyIntelligenceReport, PropertyModel } from "./models.ts";
import { connectMongo } from "./mongo.ts";

const MODEL_VERSION = "ryl-property-intelligence-v1";
type Property = {
  _id: unknown; title?: string; price?: number; currency?: string; country?: string; state?: string;
  prefecture?: string; city?: string; address?: string; propertyType?: string; listingType?: string;
  bedrooms?: number; bathrooms?: number; buildingArea?: number; landArea?: number; description?: string;
  features?: string[]; nearbyPlaces?: string[]; images?: Array<{ url?: string }>; latitude?: number;
  longitude?: number; status?: string;
  ownerId?: unknown; agentId?: unknown;
};

function fingerprint(property: Property) {
  return createHash("sha256").update(JSON.stringify({
    title: property.title, price: property.price, currency: property.currency, country: property.country,
    state: property.state, city: property.city, address: property.address, propertyType: property.propertyType,
    listingType: property.listingType, bedrooms: property.bedrooms, bathrooms: property.bathrooms,
    buildingArea: property.buildingArea, landArea: property.landArea, description: property.description,
    features: property.features, nearbyPlaces: property.nearbyPlaces, images: property.images,
  })).digest("hex");
}

export async function enqueuePropertyAnalysis(propertyId: string, force = false) {
  await connectMongo();
  const property = await PropertyModel.findById(propertyId).lean() as Property | null;
  if (!property) return null;
  const hash = fingerprint(property);
  const latest = await PropertyIntelligenceReport.findOne({ propertyId }).sort({ createdAt: -1 }).lean();
  if (!force && latest?.fingerprint === hash && ["queued", "processing", "complete", "failed"].includes(latest.status)) return latest;
  return PropertyIntelligenceReport.create({ propertyId, fingerprint: hash, status: "queued", nextAttemptAt: new Date(), modelVersion: MODEL_VERSION });
}

/** Queues every non-draft listing that has never received an intelligence report. */
export async function enqueueNewPropertyAnalyses() {
  await connectMongo();
  const cursor = PropertyModel.aggregate([
    { $match: { status: { $ne: "draft" } } },
    { $lookup: { from: "propertyIntelligenceReports", localField: "_id", foreignField: "propertyId", as: "intelligenceReports" } },
    { $match: { "intelligenceReports.0": { $exists: false } } },
    { $sort: { updatedAt: 1, _id: 1 } },
    { $project: { _id: 1, title: 1, price: 1, currency: 1, country: 1, state: 1, prefecture: 1, city: 1, address: 1, propertyType: 1, listingType: 1, bedrooms: 1, bathrooms: 1, buildingArea: 1, landArea: 1, description: 1, features: 1, nearbyPlaces: 1, images: 1, latitude: 1, longitude: 1, updatedAt: 1 } },
  ]).cursor({ batchSize: 200 });
  let queued = 0;
  const samples: Array<{ propertyId: string; title: string; city?: string }> = [];
  let batch: Array<Record<string, unknown>> = [];
  const persist = async () => {
    if (!batch.length) return;
    const records = batch;
    batch = [];
    await PropertyIntelligenceReport.insertMany(records, { ordered: false });
    queued += records.length;
  };
  for await (const property of cursor) {
    batch.push({ propertyId: property._id, fingerprint: fingerprint(property as Property), status: "queued", nextAttemptAt: new Date(), modelVersion: MODEL_VERSION });
    if (samples.length < 50) samples.push({ propertyId: String(property._id), title: property.title, ...(property.city ? { city: property.city } : {}) });
    if (batch.length >= 500) await persist();
  }
  await persist();
  return { scanned: queued, queued, status: "accepted", properties: samples, ...(queued > samples.length ? { note: `Queued all ${queued} never-analysed listings. The response includes the first ${samples.length} listing references.` } : {}) };
}

function normalized(value: unknown) { return typeof value === "string" ? value.trim() : ""; }
function validNumber(value: unknown) { return typeof value === "number" && Number.isFinite(value) && value > 0; }

function extract(property: Property) {
  const text = [property.description, property.title].filter(Boolean).join(" ");
  const area = /(?:carpet|built[- ]?up|living)\s*(?:area)?\s*[:\-]?\s*([\d,]+)\s*(sq\.?\s*ft|sqft|m²|sqm)/i.exec(text);
  const rooms = /\b(\d+)\s*(?:bhk|bed(?:room)?s?)\b/i.exec(text);
  const furnishing = /\b(fully furnished|semi furnished|unfurnished)\b/i.exec(text);
  const known = {
    propertyType: property.propertyType ?? null, bedrooms: property.bedrooms ?? (rooms?.[1] ? Number(rooms[1]) : null),
    bathrooms: property.bathrooms ?? null, buildingArea: property.buildingArea ?? (area?.[1] ? Number(area[1].replaceAll(",", "")) : null),
    landArea: property.landArea ?? null, furnishing: furnishing?.[1] ?? null,
    parking: (property.features ?? []).find((f: string) => /parking/i.test(f)) ?? null,
    floor: /\b(?:floor|storey)\s*(?:number\s*)?\d+\b/i.exec(text)?.[0] ?? null,
    amenities: property.features ?? [], location: [property.address, property.city, property.state, property.country].filter(Boolean).join(", "),
    monthlyRent: property.listingType === "rent" ? property.price ?? null : null,
    securityDeposit: null, nearbyFacilities: property.nearbyPlaces ?? [],
    description: property.description ?? null,
  };
  return known;
}

function score(property: Property) {
  const categories = {
    completeness: Math.round(([property.title, property.propertyType, property.bedrooms != null, property.bathrooms != null, validNumber(property.buildingArea), property.price != null, property.city || property.address, property.description, (property.features ?? []).length > 0, (property.images ?? []).length > 0].filter(Boolean).length / 10) * 100),
    description: Math.min(100, Math.round((normalized(property.description).length / 350) * 100)),
    images: Math.min(100, (property.images ?? []).length * 25),
    location: Math.min(100, [property.country, property.state || property.prefecture, property.city, property.address, validNumber(property.latitude) && validNumber(property.longitude)].filter(Boolean).length * 20),
    pricing: property.price == null ? 0 : property.price > 0 ? 100 : 0,
    amenities: Math.min(100, (property.features ?? []).length * 20),
    consistency: property.price != null && property.price < 0 || property.buildingArea != null && property.buildingArea <= 0 ? 0 : 100,
  };
  const weights = { completeness: .25, description: .15, images: .15, location: .15, pricing: .12, amenities: .08, consistency: .10 };
  const overall = Math.round(Object.entries(categories).reduce((sum, [key, value]) => sum + value * weights[key as keyof typeof weights], 0));
  const missing = [!property.price && "price", !property.buildingArea && "building area", !(property.city || property.address) && "location", !(property.images ?? []).length && "photographs", !property.description && "description", !(property.features ?? []).length && "amenities"].filter(Boolean) as string[];
  const inconsistencies = [] as string[];
  if (property.price != null && property.price <= 0) inconsistencies.push("Price must be greater than zero.");
  if (property.buildingArea != null && property.buildingArea <= 0) inconsistencies.push("Building area must be greater than zero.");
  if (property.bedrooms != null && property.bedrooms > 0 && !/\b\d+\s*(?:bhk|bed(?:room)?s?)\b/i.test(property.description ?? "") && property.bedrooms > 20) inconsistencies.push("Bedroom count is unusually high; please verify it.");
  return { overall, categories, missing, inconsistencies };
}

async function estimateRent(property: Property) {
  if (property.listingType !== "rent" || typeof property.price !== "number" || !validNumber(property.price)) return { available: false, confidence: "unavailable", reason: "A current rent listing is required for rental comparisons." };
  const location = property.city || property.prefecture;
  if (!location) return { available: false, confidence: "unavailable", reason: "Location is required to find comparable rentals." };
  const comparable = await PropertyModel.find({ _id: { $ne: property._id }, listingType: "rent", status: { $in: ["published", "active"] }, price: { $gt: 0 }, currency: property.currency ?? "USD", ...(property.country ? { country: property.country } : {}), ...(property.state ? { state: new RegExp(`^${escapeRegex(property.state)}$`, "i") } : {}), city: new RegExp(`^${escapeRegex(location)}$`, "i"), ...(property.propertyType ? { propertyType: new RegExp(`^${escapeRegex(property.propertyType)}$`, "i") } : {}), ...(property.bedrooms != null ? { bedrooms: { $gte: property.bedrooms - 1, $lte: property.bedrooms + 1 } } : {}) }).select("_id title price currency city state bedrooms buildingArea").limit(100).lean();
  const suitable = comparable.filter((item) => !property.buildingArea || !item.buildingArea || Math.abs(item.buildingArea - property.buildingArea) / property.buildingArea <= .35);
  if (suitable.length < 3) return { available: false, confidence: "low", reason: "Fewer than three comparable rental listings are recorded in this inventory.", sampleSize: suitable.length, comparables: suitable.map(toComparable) };
  const values = suitable.map((item) => item.price as number).sort((a, b) => a - b);
  const median = values[Math.floor(values.length / 2)]!;
  return { available: true, estimate: median, low: values[Math.floor((values.length - 1) * .25)]!, high: values[Math.ceil((values.length - 1) * .75)]!, confidence: suitable.length >= 10 ? "medium" : "low", sampleSize: suitable.length, comparables: suitable.slice(0, 20).map(toComparable), askingDifference: property.price - median, recommendation: property.price > median * 1.1 ? "Consider reviewing the asking rent; it is above the local inventory median." : property.price < median * .9 ? "Asking rent is below the local inventory median." : "Asking rent is within 10% of the local inventory median." };
}
function escapeRegex(value: string) { return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
function toComparable(item: any) { return { id: String(item._id), title: item.title, price: item.price, currency: item.currency, city: item.city, bedrooms: item.bedrooms, buildingArea: item.buildingArea }; }

async function duplicates(property: Property) {
  const query: Record<string, unknown>[] = [];
  if (property.address && property.city) query.push({ address: new RegExp(`^${escapeRegex(property.address)}$`, "i"), city: new RegExp(`^${escapeRegex(property.city)}$`, "i") });
  if (property.ownerId) query.push({ ownerId: property.ownerId });
  if (property.agentId) query.push({ agentId: property.agentId });
  if (typeof property.latitude === "number" && typeof property.longitude === "number") query.push({ latitude: { $gte: property.latitude - .0005, $lte: property.latitude + .0005 }, longitude: { $gte: property.longitude - .0005, $lte: property.longitude + .0005 } });
  if (property.city && property.bedrooms != null && typeof property.buildingArea === "number" && validNumber(property.buildingArea)) query.push({ city: new RegExp(`^${escapeRegex(property.city)}$`, "i"), bedrooms: property.bedrooms, buildingArea: { $gte: property.buildingArea * .9, $lte: property.buildingArea * 1.1 } });
  if (!query.length) return { suspected: false, matches: [] };
  const candidates = await PropertyModel.find({ _id: { $ne: property._id }, $or: query }).select("_id title address city bedrooms buildingArea images ownerId agentId").limit(30).lean();
  const matches = candidates.map((item) => {
    let points = 0;
    if (property.address && item.address && property.address.toLowerCase() === item.address.toLowerCase()) points += 45;
    if (property.ownerId && String(item.ownerId) === String(property.ownerId)) points += 35;
    if (property.agentId && String(item.agentId) === String(property.agentId)) points += 25;
    if (property.city && item.city && property.city.toLowerCase() === item.city.toLowerCase()) points += 15;
    if (property.bedrooms != null && item.bedrooms === property.bedrooms) points += 15;
    if (property.buildingArea && item.buildingArea && Math.abs(property.buildingArea - item.buildingArea) / property.buildingArea < .1) points += 15;
    if ((property.images ?? []).some((a: any) => (item.images ?? []).some((b: any) => a.url === b.url))) points += 30;
    return { id: String(item._id), title: item.title, address: item.address, similarity: Math.min(100, points) };
  }).filter((item) => item.similarity >= 45).sort((a, b) => b.similarity - a.similarity);
  return { suspected: matches.length > 0, matches };
}

async function aiSuggestions(property: Property, quality: ReturnType<typeof score>) {
  const key = process.env["GEMINI_API_KEY"];
  if (!key) return { extracted: extract(property), recommendations: quality.missing.map((item) => `Add ${item} to improve this listing.`), modelVersion: "deterministic-v1" };
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(key)}`, { method: "POST", headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(12000), body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: `Use only facts explicitly stated in this property listing. Never guess. Return JSON with extracted: {furnishing, parking, floor, securityDeposit}, recommendations: string array (up to 4). Unknown extracted values must be null.\nListing: ${JSON.stringify({ title: property.title, description: property.description, features: property.features, city: property.city, address: property.address })}` }] }], generationConfig: { responseMimeType: "application/json", responseSchema: { type: "OBJECT", properties: { extracted: { type: "OBJECT", properties: { furnishing: { type: "STRING", nullable: true }, parking: { type: "STRING", nullable: true }, floor: { type: "STRING", nullable: true }, securityDeposit: { type: "NUMBER", nullable: true } }, required: ["furnishing", "parking", "floor", "securityDeposit"] }, recommendations: { type: "ARRAY", items: { type: "STRING" } } }, required: ["extracted", "recommendations"] } } }) });
    if (!response.ok) throw new Error(`Gemini returned ${response.status}`);
    const body = await response.json() as any;
    const text = body.candidates?.[0]?.content?.parts?.[0]?.text;
    const result = JSON.parse(text);
    return { extracted: { ...extract(property), ...result.extracted }, recommendations: Array.isArray(result.recommendations) ? result.recommendations.slice(0, 4) : [], modelVersion: MODEL_VERSION };
  } catch (error) { console.error("[property-intelligence] AI suggestions unavailable", error); return { extracted: extract(property), recommendations: quality.missing.map((item) => `Add ${item} to improve this listing.`), modelVersion: "deterministic-fallback-v1" }; }
}

export async function analyzePropertyReport(reportId: string) {
  const report = await PropertyIntelligenceReport.findById(reportId);
  if (!report || report.status === "complete") return report;
  const property = await PropertyModel.findById(report.propertyId).lean() as Property | null;
  if (!property) { report.status = "failed"; report.error = "Property no longer exists."; await report.save(); return report; }
  report.status = "processing"; report.attempts += 1; await report.save();
  try {
    const quality = score(property);
    const [pricing, duplicate, ai] = await Promise.all([estimateRent(property), duplicates(property), aiSuggestions(property, quality)]);
    report.extracted = ai.extracted; report.quality = { overall: quality.overall, categories: quality.categories };
    report.pricing = pricing; report.duplicates = duplicate; report.missing = quality.missing;
    report.inconsistencies = quality.inconsistencies; report.recommendations = [...new Set([...ai.recommendations, ...(duplicate.suspected ? ["Review the possible duplicate matches before publishing changes."] : []), ...quality.inconsistencies])];
    report.modelVersion = ai.modelVersion; report.status = "complete"; report.error = undefined; report.nextAttemptAt = undefined;
  } catch (error) {
    report.status = report.attempts < 4 ? "queued" : "failed";
    report.error = error instanceof Error ? error.message.slice(0, 1000) : "Analysis failed.";
    report.nextAttemptAt = report.status === "queued" ? new Date(Date.now() + report.attempts * 30_000) : undefined;
    console.error("[property-intelligence] Analysis failed", report.error);
  }
  await report.save();
  return report;
}

export async function runPropertyIntelligenceWorker() {
  await connectMongo();
  await PropertyIntelligenceReport.updateMany(
    { status: "processing", updatedAt: { $lt: new Date(Date.now() - 5 * 60_000) } },
    { $set: { status: "queued", nextAttemptAt: new Date(), error: "Recovered a job interrupted by a server restart." } },
  );
  const queued = await PropertyIntelligenceReport.findOneAndUpdate({ status: "queued", $or: [{ nextAttemptAt: { $lte: new Date() } }, { nextAttemptAt: null }] }, { $set: { status: "processing" } }, { new: true }).select("_id").lean();
  if (queued) {
    await analyzePropertyReport(String(queued._id));
    return true;
  }
  const recent = await PropertyModel.find({ status: { $ne: "draft" } }).sort({ updatedAt: -1 }).limit(500).select("_id").lean();
  for (const property of recent) {
    const latest = await PropertyIntelligenceReport.findOne({ propertyId: property._id }).sort({ createdAt: -1 }).select("fingerprint status").lean();
    const full = await PropertyModel.findById(property._id).lean() as Property | null;
    if (full && (!latest || latest.fingerprint !== fingerprint(full))) await enqueuePropertyAnalysis(String(property._id));
  }
  return false;
}
