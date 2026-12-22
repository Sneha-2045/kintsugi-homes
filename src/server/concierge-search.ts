import { PropertyModel } from "./models.ts";
import { connectMongo } from "./mongo.ts";
import { conciergeFilters, type ConciergeFilters } from "./concierge-nlp.ts";
import { cosine, embedTexts, propertyVectors } from "./concierge-embedding.ts";
import { propertyDto } from "./property-service.ts";
import { stateCodes } from "../lib/us-states.ts";

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const exact = (s: string) => new RegExp("^" + escapeRegex(s) + "$", "i");
export async function resolveConciergeCurrency(filters: ConciergeFilters) {
  if (!filters.city && !filters.state && !filters.country) return undefined;
  await connectMongo();
  const scope: Record<string, unknown> = { status: { $in: ["published", "active"] }, listingType: "rent" };
  if (filters.city) scope["city"] = exact(filters.city);
  if (filters.state) scope["state"] = { $in: stateVariants(filters.state).map(exact) };
  if (filters.country) scope["country"] = exact(filters.country);
  const currencies: string[] = await PropertyModel.distinct("currency", scope);
  const valid = [...new Set(currencies.filter(c => /^[A-Z]{3}$/.test(c)))];
  return valid.length === 1 ? valid[0] : undefined;
}
const typeAliases: Record<string, string[]> = {
  apartment: ["apartment", "flat"], condo: ["condo", "condominium"],
  house: ["house", "home", "single family", "single-family"], townhouse: ["townhouse", "townhome"],
  studio: ["studio"],
};
function stateVariants(value: string) {
  const pair = Object.entries(stateCodes).find(([name, code]) => name.toLowerCase() === value.toLowerCase() || code === value.toUpperCase());
  return pair ? [pair[0], pair[1]] : [value];
}
const searchable = (p: { title?: string; description?: string | null; features?: string[]; city?: string | null }) =>
  [p.title, p.description, p.city, ...(p.features ?? [])].filter(Boolean).join(" ").toLowerCase();
const weightDefaults = [0.25, 0.25, 0.20, 0.20, 0.10];
export function recommendationWeights(raw = process.env["AI_CONCIERGE_WEIGHTS"]) {
  const values = raw?.split(",").map(Number);
  const weights = values?.length === 5 && values.every(v => Number.isFinite(v) && v >= 0) && values.some(v => v > 0) ? values : weightDefaults;
  const sum = weights.reduce((a, b) => a + b, 0);
  return weights.map(v => v / sum);
}
export function matchesRequirements(
  p: { price?: number | null; currency?: string | null; bedrooms?: number | null; bathrooms?: number | null; propertyType?: string | null; status?: string | null; listingType?: string | null; city?: string | null; state?: string | null; country?: string | null; buildingArea?: number | null; title?: string; description?: string | null; features?: string[]; metadata?: { neighbourhood?: unknown; neighborhood?: unknown } },
  f: ConciergeFilters,
) {
  if (!["published", "active"].includes(p.status ?? "") || p.listingType !== "rent") return false;
  const same = (a?: string | null, b?: string) => !b || a?.toLowerCase() === b.toLowerCase();
  if (!same(p.city, f.city) || (f.state && !stateVariants(f.state).some(v => same(p.state, v))) || !same(p.country, f.country) || !same(p.currency, f.currency)) return false;
  if (f.propertyType && !(typeAliases[f.propertyType.toLowerCase()] ?? [f.propertyType]).some(v => same(p.propertyType, v))) return false;
  if (f.maxRent !== undefined && (p.price == null || p.price > f.maxRent)) return false;
  if (f.minRent !== undefined && (p.price == null || p.price < f.minRent)) return false;
  if (f.bedrooms !== undefined && p.bedrooms !== f.bedrooms) return false;
  if (f.bathrooms !== undefined && p.bathrooms !== f.bathrooms) return false;
  if (f.minArea !== undefined && (p.buildingArea == null || p.buildingArea < f.minArea)) return false;
  const text = searchable(p);
  const has = (term: string) => {
    const pattern = escapeRegex(term).replace(/ /g, "[ -]");
    return new RegExp("\\b" + pattern + "\\b", "i").test(text) &&
      !new RegExp("(?:no|not|without)\\s+(?:\\w+\\s+){0,2}" + pattern + "\\b", "i").test(text);
  };
  const area = p.metadata?.neighbourhood ?? p.metadata?.neighborhood;
  if (f.neighbourhood && !(typeof area === "string" && area.toLowerCase() === f.neighbourhood.toLowerCase()) && !has(f.neighbourhood)) return false;
  if (f.furnished !== undefined) {
    if (f.furnished ? !has("furnished") || has("unfurnished") : !has("unfurnished")) return false;
  }
  if (f.amenities?.some(a => !has(a) && !(a === "pet friendly" && has("pets allowed")))) return false;
  if (f.leaseDuration && !has(f.leaseDuration)) return false;
  if (f.moveInDate && !has(f.moveInDate)) return false;
  return true;
}
export function scoreRecommendation(components: number[]) {
  return Math.round(recommendationWeights().reduce((sum, w, i) => sum + w * Math.max(0, Math.min(1, components[i] ?? 0)), 0) * 100);
}
type Candidate = Omit<Parameters<typeof propertyDto>[0], "metadata"> & {
  listingType?: string; features?: string[]; buildingArea?: number;
  metadata?: { foreclosureStatus?: string; neighbourhood?: unknown; neighborhood?: unknown };
};
type SearchDependencies = {
  load: (filter: Record<string, unknown>) => Promise<Candidate[]>;
  embed: typeof embedTexts;
  vectors: typeof propertyVectors;
};
const defaultSearchDependencies: SearchDependencies = {
  load: async filter => {
    await connectMongo();
    return PropertyModel.find(filter).sort({ updatedAt: -1 }).limit(100).lean();
  },
  embed: embedTexts,
  vectors: propertyVectors,
};
async function withSemanticDeadline<T>(work: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      work,
      new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error("Semantic search timed out.")), 15_000); }),
    ]);
  } finally { if (timer) clearTimeout(timer); }
}
export async function searchConcierge(filters: ConciergeFilters, query: string, limit?: number, dependencies = defaultSearchDependencies) {
  const f = conciergeFilters.parse(filters);
  const configuredMax = Math.max(1, Math.min(20, Math.floor(Number(process.env["AI_CONCIERGE_MAX_RESULTS"]) || 20)));
  const max = Math.max(1, Math.min(configuredMax, limit ?? configuredMax));
  const mongo: Record<string, unknown> = { status: { $in: ["published", "active"] }, listingType: "rent" };
  if (f.city) mongo["city"] = exact(f.city);
  if (f.state) mongo["state"] = { $in: stateVariants(f.state).map(exact) };
  if (f.country) mongo["country"] = exact(f.country);
  if (f.currency) mongo["currency"] = f.currency;
  if (f.propertyType) mongo["propertyType"] = { $in: (typeAliases[f.propertyType.toLowerCase()] ?? [f.propertyType]).map(exact) };
  if (f.bedrooms !== undefined) mongo["bedrooms"] = f.bedrooms;
  if (f.bathrooms !== undefined) mongo["bathrooms"] = f.bathrooms;
  if (f.minRent !== undefined || f.maxRent !== undefined)
    mongo["price"] = { ...(f.minRent !== undefined ? { $gte: f.minRent } : {}), ...(f.maxRent !== undefined ? { $lte: f.maxRent } : {}) };
  const candidates = (await dependencies.load(mongo)).filter(p => matchesRequirements(p, f));
  let queryVector: number[] | undefined;
  let vectors = new Map<string, number[]>();
  let fallback = process.env["AI_PROPERTY_CONCIERGE_ENABLED"] === "false";
  if (!fallback && candidates.length) {
    try {
      const semantic = await withSemanticDeadline((async () => ({
        query: await dependencies.embed([query.trim() || JSON.stringify(f)]),
        properties: await dependencies.vectors(candidates),
      }))());
      [queryVector] = semantic.query;
      vectors = semantic.properties;
    } catch { fallback = true; }
  }
  const words = query.toLowerCase().match(/[a-z]{3,}/g) ?? [];
  const preferences: RegExp[] = [
    /\b(quiet|peaceful|calm)\b/i, /\b(modern|contemporary|updated)\b/i,
    /\b(natural light|bright|sunny)\b/i, /\b(transit|subway|metro|public transportation)\b/i,
    /\b(work.from.home|home office|office space)\b/i, /\b(walkable|walkability)\b/i,
  ];
  const requestedPreferences = preferences.filter(pattern => pattern.test(query));
  const pool = fallback && requestedPreferences.length
    ? candidates.filter(p => requestedPreferences.some(pattern => pattern.test(searchable(p))))
    : candidates;
  const ranked = pool.map(p => {
    const text = searchable(p);
    const semantic = queryVector && vectors.get(String(p._id)) ? cosine(queryVector, vectors.get(String(p._id))!) :
      requestedPreferences.length
        ? requestedPreferences.filter(pattern => pattern.test(text)).length / requestedPreferences.length
        : words.filter(w => text.includes(w)).length / Math.max(1, words.length);
    const reasons = [
      ...(f.maxRent !== undefined ? ["Within your maximum rent"] : []),
      ...(f.city ? ["Matches your city"] : []),
      ...(f.bedrooms !== undefined ? ["Matches your bedroom count"] : []),
      ...(f.amenities ?? []).map(a => "Listing mentions " + a),
      ...(f.furnished !== undefined ? ["Matches furnishing preference"] : []),
    ];
    const applicable = [f.minRent !== undefined || f.maxRent !== undefined, Boolean(f.city || f.state || f.country || f.neighbourhood), f.bedrooms !== undefined || Boolean(f.propertyType), true, Boolean(f.amenities?.length || f.furnished !== undefined)];
    const weights = recommendationWeights();
    const denominator = weights.reduce((sum, w, i) => sum + (applicable[i] ? w : 0), 0);
    const score = denominator ? Math.round(weights.reduce((sum, w, i) => sum + (applicable[i] ? w * (i === 3 ? semantic : 1) : 0), 0) / denominator * 100) : 0;
    const metadata = p.metadata as { neighbourhood?: unknown; neighborhood?: unknown } | undefined;
    const area = metadata?.neighbourhood ?? metadata?.neighborhood;
    return { ...propertyDto(p), currency: p.currency ?? null, neighbourhood: typeof area === "string" ? area : null, matchScore: score, matchReasons: reasons.length ? reasons : ["Active rental listing"], };
  }).sort((a, b) => b.matchScore - a.matchScore).slice(0, max);
  return { properties: ranked, semanticAvailable: !fallback };
}
