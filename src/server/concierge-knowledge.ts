import { z } from "zod";
import { PropertyModel } from "./models.ts";
import { connectMongo } from "./mongo.ts";
import { propertyDto } from "./property-service.ts";

export const conciergePropertyId = z.string().regex(/^[a-f\d]{24}$/i);
export async function conciergeProperty(id: string) {
  conciergePropertyId.parse(id);
  await connectMongo();
  const p = await PropertyModel.findOne({ _id: id, status: { $in: ["published", "active"] }, listingType: "rent" }).lean();
  if (!p) return null;
  const metadata = (p.metadata ?? {}) as Record<string, unknown>;
  return {
    ...propertyDto(p),
    currency: p.currency ?? null,
    listingType: p.listingType,
    features: p.features ?? [],
    deposit: typeof metadata["deposit"] === "number" || typeof metadata["deposit"] === "string" ? metadata["deposit"] : null,
    lease: typeof metadata["leaseDuration"] === "string" ? metadata["leaseDuration"] : null,
  };
}
export type ConciergeProperty = NonNullable<Awaited<ReturnType<typeof conciergeProperty>>>;
export function answerPropertyQuestion(p: ConciergeProperty, question: string) {
  const q = question.toLowerCase();
  const feature = /parking|garage/.test(q) ? "parking" : /pets?|dogs?|cats?/.test(q) ? "pet" :
    /furnished|furnishing/.test(q) ? "furnished" : null;
  if (feature) {
    const evidence = p.features.filter((f: string) => f.toLowerCase().includes(feature));
    return evidence.length ? "The listing states: " + evidence.join("; ") + "." :
      "I couldn't verify " + feature + " availability from this listing. Please contact the property manager to confirm.";
  }
  if (/deposit/.test(q)) return p.deposit !== null ? "Listed deposit: " + p.deposit : "The listing does not specify a deposit. Please confirm with the property manager.";
  if (/lease/.test(q)) return p.lease ?? "The listing does not specify lease terms. Please confirm with the property manager.";
  if (/bedroom/.test(q)) return p.bedrooms === null ? "The bedroom count is not listed." : "The listing has " + p.bedrooms + " bedrooms.";
  if (/bathroom/.test(q)) return p.bathrooms === null ? "The bathroom count is not listed." : "The listing has " + p.bathrooms + " bathrooms.";
  if (/rent|price|cost/.test(q)) return p.price === null ? "Rent is not listed." : "The listed rent is " + p.currency + " " + p.price + ".";
  if (/size|area|sqft/.test(q)) return p.areaSqft === null ? "Size is not listed." : "The listed area is " + p.areaSqft + " square feet.";
  if (/amenit/.test(q)) return p.features.length ? "Listed features: " + p.features.join(", ") + "." : "No amenities are specified in this listing.";
  return p.title + " is listed in " + (p.location || p.country || "an unspecified location") + ". Review the listing for details and confirm availability with the property manager.";
}
export async function compareConciergeProperties(ids: string[], lookup = conciergeProperty) {
  const unique = [...new Set(ids)];
  if (unique.length < 2 || unique.length > 4) throw new Error("Choose two to four different properties.");
  const properties = await Promise.all(unique.map(lookup));
  if (properties.some(p => !p)) return null;
  return {
    properties: properties as ConciergeProperty[],
    fields: ["price", "currency", "location", "propertyType", "bedrooms", "bathrooms", "areaSqft", "features", "deposit", "lease", "status"],
    explanation: "Compare the listed values below. Missing values require confirmation with the property manager.",
  };
}
export const affordabilityInput = z.object({
  monthlyRent: z.number().finite().min(0).max(100000000),
  monthlyIncome: z.number().finite().positive().max(100000000),
  monthlyExpenses: z.number().finite().min(0).max(100000000).optional(),
}).strict();
export function calculateAffordability(input: z.infer<typeof affordabilityInput>) {
  const { monthlyRent, monthlyIncome, monthlyExpenses = 0 } = affordabilityInput.parse(input);
  return {
    rentToIncomePercent: Math.round(monthlyRent / monthlyIncome * 10000) / 100,
    annualRent: monthlyRent * 12,
    remainingMonthlyIncome: monthlyIncome - monthlyRent - monthlyExpenses,
    note: "This calculation uses your inputs. Consider taxes and other expenses when planning a budget.",
  };
}
export function parseAffordabilityQuestion(message: string) {
  const amount = "(?:USD|CAD|GBP|EUR|JPY|INR|AUD|\\$|£|€|₹)?\\s*(\\d[\\d,]*(?:\\.\\d+)?)";
  const read = (pattern: string) => {
    const match = new RegExp(pattern, "i").exec(message);
    return match?.[1] ? Number(match[1].replaceAll(",", "")) : undefined;
  };
  const monthlyIncome = read("(?:income|salary|earn(?:ing)?s?)\\s*(?:is|of|:|=)?\\s*" + amount);
  const monthlyRent = read("(?:monthly\\s+)?rent\\s*(?:is|of|:|=)?\\s*" + amount) ??
    read(amount + "\\s*(?:per month\\s+)?(?:apartment|rental|rent)\\b");
  const monthlyExpenses = read("(?:utilities|expenses)\\s*(?:are|is|of|:|=)?\\s*" + amount);
  if (monthlyRent === undefined || monthlyIncome === undefined) return null;
  const result = affordabilityInput.safeParse({ monthlyRent, monthlyIncome, ...(monthlyExpenses !== undefined ? { monthlyExpenses } : {}) });
  return result.success ? result.data : null;
}
