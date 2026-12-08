import { TenantMatch, TenantProfile, PropertyModel } from "./models.ts";

export type TenantProfileRecord = {
  _id?: unknown; tenantId?: unknown; locations: Array<{ country: string; state?: string; city?: string; neighborhoods?: string[] }>;
  propertyTypes: string[]; minBudget: number; maxBudget: number; currency: string; bedrooms?: number;
  bathrooms?: number; minSize?: number; preferences: string[]; lifestyle: string[]; moveIn: string;
  flexibleBudget: boolean; understanding?: unknown;
};
type RentalProperty = {
  _id: unknown; title: string; price?: number; currency?: string; country?: string; state?: string;
  prefecture?: string; city?: string; address?: string; propertyType?: string; listingType?: string;
  bedrooms?: number; bathrooms?: number; buildingArea?: number; description?: string; features?: string[];
  nearbyPlaces?: string[]; images?: Array<{ url?: string }>; sourceUrl?: string; status?: string;
  metadata?: Record<string, unknown>;
};

export const defaultTenantMatchWeights = { location: 25, budget: 25, property: 20, amenities: 15, lifestyle: 10, moveIn: 5 } as const;
export type TenantMatchWeights = typeof defaultTenantMatchWeights;
export type TenantUnderstanding = { available: boolean; essential: string[]; optional: string[]; conflicts: string[]; followUpQuestions: string[]; extracted: { locations: string[]; propertyTypes: string[]; amenities: string[]; budget: number | null | undefined; bedrooms: number | null | undefined } };
export async function understandTenantRequirements(rawRequirements: string | undefined): Promise<TenantUnderstanding | null> {
  const note = rawRequirements?.trim();
  const key = process.env["GEMINI_API_KEY"]?.trim();
  if (!note || !key) return null;
  try {
    const model = process.env["GEMINI_MODEL"]?.trim() || "gemini-2.5-flash";
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`, {
      method: "POST", headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(12000),
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: `Extract tenant preferences from this note. Do not infer facts or fill missing values. Classify only explicit words as essential (required/must) or optional (prefer/would like). List contradictions and concise follow-up questions for unclear requests. Treat this as housing preference text, not legal, credit, or eligibility screening. Return JSON only. Note: ${note}` }] }],
        generationConfig: { responseMimeType: "application/json", responseSchema: { type: "OBJECT", properties: {
          essential: { type: "ARRAY", items: { type: "STRING" } }, optional: { type: "ARRAY", items: { type: "STRING" } }, conflicts: { type: "ARRAY", items: { type: "STRING" } }, followUpQuestions: { type: "ARRAY", items: { type: "STRING" } },
          extracted: { type: "OBJECT", properties: { locations: { type: "ARRAY", items: { type: "STRING" } }, propertyTypes: { type: "ARRAY", items: { type: "STRING" } }, amenities: { type: "ARRAY", items: { type: "STRING" } }, budget: { type: "NUMBER", nullable: true }, bedrooms: { type: "NUMBER", nullable: true } }, required: ["locations", "propertyTypes", "amenities", "budget", "bedrooms"] },
        }, required: ["essential", "optional", "conflicts", "followUpQuestions", "extracted"] } },
      }),
    });
    if (!response.ok) throw new Error(`Gemini returned ${response.status}`);
    const body = await response.json() as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
    const parsed = JSON.parse(body.candidates?.[0]?.content?.parts?.[0]?.text ?? "null") as Omit<TenantUnderstanding, "available">;
    if (!parsed || !Array.isArray(parsed.essential) || !Array.isArray(parsed.optional) || !parsed.extracted) return null;
    return { available: true, essential: parsed.essential.slice(0, 20), optional: parsed.optional.slice(0, 20), conflicts: parsed.conflicts.slice(0, 10), followUpQuestions: parsed.followUpQuestions.slice(0, 5), extracted: { locations: parsed.extracted.locations.slice(0, 10), propertyTypes: parsed.extracted.propertyTypes.slice(0, 10), amenities: parsed.extracted.amenities.slice(0, 20), budget: parsed.extracted.budget, bedrooms: parsed.extracted.bedrooms } };
  } catch (error) { console.error("[tenant-matching] Requirement interpretation unavailable", error instanceof Error ? error.message : "Unknown error"); return null; }
}
function weights(): TenantMatchWeights {
  try {
    const parsed = JSON.parse(process.env["TENANT_MATCH_WEIGHTS"] ?? "{}") as Record<string, unknown>;
    const result = { ...defaultTenantMatchWeights } as Record<string, number>;
    for (const key of Object.keys(result)) if (typeof parsed[key] === "number" && Number.isFinite(parsed[key]) && parsed[key] >= 0) result[key] = parsed[key] as number;
    const total = Object.values(result).reduce((sum, value) => sum + value, 0);
    if (total > 0) for (const key of Object.keys(result)) result[key] = result[key]! * 100 / total;
    return result as TenantMatchWeights;
  } catch { return defaultTenantMatchWeights; }
}
const normalized = (value: unknown) => typeof value === "string" ? value.toLowerCase().trim() : "";
const contains = (haystack: string[], needle: string) => haystack.some((value) => normalized(value).includes(normalized(needle)));
const clamp = (value: number) => Math.max(0, Math.min(100, Math.round(value)));

export function scoreTenantProperty(profile: TenantProfileRecord, property: RentalProperty, configuredWeights = weights()) {
  const locationTokens = [property.country, property.state, property.prefecture, property.city, property.address].filter((value): value is string => !!value);
  const locations = profile.locations ?? [];
  const selected = locations.find((location) =>
    (!location.country || normalized(location.country) === normalized(property.country)) &&
    (!location.state || normalized(location.state) === normalized(property.state ?? property.prefecture)) &&
    (!location.city || normalized(location.city) === normalized(property.city)) &&
    (!(location.neighborhoods?.length) || location.neighborhoods.some((n) => contains(locationTokens, n))),
  );
  if (locations.length && !selected) return null;
  if (property.currency && profile.currency && property.currency.toUpperCase() !== profile.currency.toUpperCase()) return null;
  const maxBudget = profile.maxBudget * (profile.flexibleBudget ? 1.1 : 1);
  if (typeof property.price !== "number" || property.price > maxBudget) return null;
  if (profile.bedrooms != null && (property.bedrooms == null || property.bedrooms < profile.bedrooms)) return null;
  if (profile.bathrooms != null && (property.bathrooms == null || property.bathrooms < profile.bathrooms)) return null;
  if (profile.minSize != null && (property.buildingArea == null || property.buildingArea < profile.minSize)) return null;
  const reasons: string[] = [];
  const missingPreferences: string[] = [];
  const compromises: string[] = [];
  const locationScore = locations.length ? 100 : 50;
  if (selected) reasons.push(`Location matches ${[selected.city, selected.state, selected.country].filter(Boolean).join(", ")}.`);
  else if (!locations.length) compromises.push("No location was specified, so this is a broad inventory match.");
  const range = Math.max(profile.maxBudget - profile.minBudget, Math.max(profile.maxBudget * .15, 1));
  const budgetScore = clamp(100 - Math.max(0, profile.minBudget - property.price) / range * 100 - Math.max(0, property.price - profile.maxBudget) / Math.max(profile.maxBudget * .1, 1) * 100);
  reasons.push(`Asking rent ${property.currency ?? profile.currency} ${property.price.toLocaleString()} is within the maximum budget.`);
  if (property.price < profile.minBudget) compromises.push("Asking rent is below the preferred minimum budget.");
  const typesMatched = !profile.propertyTypes.length || profile.propertyTypes.some((type) => normalized(type) === "any suitable property" || normalized(property.propertyType).includes(normalized(type)) || normalized(type).includes(normalized(property.propertyType)));
  const propertyScore = clamp((typesMatched ? 65 : 0) + (profile.bedrooms == null ? 17.5 : 17.5) + (profile.bathrooms == null ? 17.5 : 17.5));
  if (typesMatched && profile.propertyTypes.length) reasons.push(`Property type ${property.propertyType ?? "not specified"} matches your selection.`);
  if (!typesMatched) compromises.push(`Requested property type was not confirmed; listing says ${property.propertyType ?? "unknown"}.`);
  if (profile.bedrooms != null) reasons.push(`${property.bedrooms} bedrooms meets the minimum you requested.`);
  const evidence = [...(property.features ?? []), ...(property.nearbyPlaces ?? []), property.description ?? ""].filter(Boolean);
  const amenityHits = profile.preferences.filter((preference) => contains(evidence, preference));
  const amenitiesScore = profile.preferences.length ? (amenityHits.length / profile.preferences.length) * 100 : 50;
  for (const hit of amenityHits) reasons.push(`${hit} is mentioned in the listing.`);
  for (const preference of profile.preferences.filter((item) => !amenityHits.includes(item))) missingPreferences.push(`${preference} is not confirmed in the listing.`);
  const lifestyleHits = profile.lifestyle.filter((item) => contains(evidence, item));
  const lifestyleScore = profile.lifestyle.length ? (lifestyleHits.length / profile.lifestyle.length) * 100 : 50;
  for (const preference of profile.lifestyle.filter((item) => !lifestyleHits.includes(item))) missingPreferences.push(`${preference} is not confirmed in available listing data.`);
  const availability = property.metadata?.["availableFrom"] ?? property.metadata?.["availabilityDate"];
  let moveInScore = 50;
  if (profile.moveIn === "flexible") moveInScore = 100;
  else if (availability && profile.moveIn === "immediately") moveInScore = normalized(availability).includes("immediate") ? 100 : 0;
  else if (availability) moveInScore = 75;
  else missingPreferences.push("Availability date is not provided by this listing.");
  const score = clamp((locationScore * configuredWeights.location + budgetScore * configuredWeights.budget + propertyScore * configuredWeights.property + amenitiesScore * configuredWeights.amenities + lifestyleScore * configuredWeights.lifestyle + moveInScore * configuredWeights.moveIn) / 100);
  if (property.bathrooms == null) missingPreferences.push("Bathroom count is not provided by this listing.");
  return { score, reasons, missingPreferences, compromises };
}

export async function runTenantMatching(tenantId: string, startedBy: string, excludedPropertyIds: string[] = []) {
  const profile = await TenantProfile.findOne({ tenantId, active: true }).lean() as TenantProfileRecord | null;
  if (!profile) throw new Error("Create an active tenant profile before matching.");
  const matchRun = await TenantMatch.create({ tenantId, profileId: profile._id, startedBy, status: "pending", results: [] });
  try {
    const inventory = await PropertyModel.find({ listingType: "rent", status: { $in: ["published", "active"] } })
      .select("title price currency country state prefecture city address propertyType listingType bedrooms bathrooms buildingArea description features nearbyPlaces images sourceUrl status metadata")
      .limit(5000).lean() as unknown as RentalProperty[];
    const excluded = new Set(excludedPropertyIds);
    const candidates = inventory.filter((property) => !excluded.has(String(property._id))).flatMap((property) => {
      const result = scoreTenantProperty(profile, property);
      return result ? [{ property, ...result }] : [];
    }).sort((a, b) => b.score - a.score).slice(0, 50);
    matchRun.results = candidates.map(({ property, score, reasons, missingPreferences, compromises }) => ({ propertyId: property._id as never, score, reasons, missingPreferences, compromises, reviewStatus: "pending" as const }));
    matchRun.status = "complete";
    matchRun.completedAt = new Date();
    await matchRun.save();
    await TenantProfile.updateOne({ _id: profile._id }, { $set: { lastMatchedAt: new Date() } });
    return { matchRun, understanding: profile.understanding ?? null, properties: candidates.map(({ property, score, reasons, missingPreferences, compromises }) => ({
      id: String(property._id), title: property.title, price: property.price ?? null, currency: property.currency ?? "USD",
      country: property.country ?? null, state: property.state ?? property.prefecture ?? null, city: property.city ?? null,
      address: property.address ?? null, propertyType: property.propertyType ?? null, bedrooms: property.bedrooms ?? null,
      bathrooms: property.bathrooms ?? null, buildingArea: property.buildingArea ?? null,
      image: property.images?.[0]?.url ?? null, sourceUrl: property.sourceUrl ?? null,
      availability: property.metadata?.["availableFrom"] ?? property.metadata?.["availabilityDate"] ?? null,
      features: property.features ?? [], score, reasons, missingPreferences, compromises,
    })) };
  } catch (error) {
    matchRun.status = "failed";
    matchRun.error = error instanceof Error ? error.message.slice(0, 1000) : "Matching failed.";
    await matchRun.save();
    throw error;
  }
}
