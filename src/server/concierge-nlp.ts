import { z } from "zod";
import { stateCodes } from "../lib/us-states.ts";

export const conciergeFilters = z.object({
  city: z.string().trim().min(1).max(80).optional(),
  state: z.string().trim().min(1).max(80).optional(),
  country: z.string().trim().min(2).max(100).optional(),
  neighbourhood: z.string().trim().min(1).max(80).optional(),
  propertyType: z.string().max(60).optional(),
  minRent: z.number().finite().min(0).max(100000000).optional(),
  maxRent: z.number().finite().min(0).max(100000000).optional(),
  currency: z.string().regex(/^[A-Z]{3}$/).optional(),
  bedrooms: z.number().int().min(0).max(20).optional(),
  bathrooms: z.number().min(0).max(20).optional(),
  furnished: z.boolean().optional(),
  amenities: z.array(z.string().max(80)).max(15).optional(),
  leaseDuration: z.string().max(80).optional(),
  moveInDate: z.string().max(80).optional(),
  minArea: z.number().min(0).max(10000000).optional(),
}).strict().refine(f => f.minRent === undefined || f.maxRent === undefined || f.minRent <= f.maxRent, "Invalid rent range.");
export type ConciergeFilters = z.infer<typeof conciergeFilters>;
export type ConciergeIntent = "property_search" | "property_details" | "property_comparison" |
  "neighbourhood_search" | "rental_affordability" | "property_recommendation" |
  "property_faq" | "save_property" | "general_rental_question" | "follow_up_question";

const cities: Record<string, string> = {
  toronto: "CAD", vancouver: "CAD", montreal: "CAD", ottawa: "CAD",
  "new york": "USD", miami: "USD", chicago: "USD", houston: "USD", austin: "USD",
  "los angeles": "USD", boston: "USD", seattle: "USD", "san francisco": "USD",
  london: "", tokyo: "JPY", mumbai: "INR", delhi: "INR", bengaluru: "INR",
};
const amenities: Record<string, RegExp> = {
  parking: /\b(parking|garage|car space)\b/i,
  "pet friendly": /\b(pet.?friendly|pets? (allowed|welcome)|dogs?|cats?)\b/i,
  balcony: /\b(balcony|terrace)\b/i,
  laundry: /\b(laundry|washer|dryer)\b/i,
  elevator: /\b(elevator|lift)\b/i,
  gym: /\b(gym|fitness centre|fitness center)\b/i,
  pool: /\b(pool|swimming)\b/i,
};
const numbers: Record<string, number> = { zero: 0, studio: 0, one: 1, two: 2, three: 3, four: 4, five: 5 };
const types: Array<[RegExp, string]> = [
  [/\b(studio)\b/i, "studio"], [/\b(condo|condominium)s?\b/i, "condo"],
  [/\b(apartment|flat)s?\b/i, "apartment"], [/\b(house|home)s?\b/i, "house"],
  [/\b(townhouse|townhome)s?\b/i, "townhouse"],
];
function nearSpelling(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1 || Math.min(a.length, b.length) < 5) return false;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length >= b.length) i++;
    if (b.length >= a.length) j++;
  }
  return edits + (a.length - i) + (b.length - j) === 1;
}
export function parseConciergeMessage(message: string, previous: ConciergeFilters = {}) {
  const text = message.trim().toLowerCase();
  let intent: ConciergeIntent = "property_search";
  if (/\b(afford(?:able|ability)?|income|rent.to.income|budget calculator)\b/.test(text)) intent = "rental_affordability";
  else if (/\b(compare|comparison|difference between)\b/.test(text)) intent = "property_comparison";
  else if (/\b(save|favorite|favourite)\b/.test(text)) intent = "save_property";
  else if (/\b(neighbou?rhoods?|area guide)\b/.test(text)) intent = "neighbourhood_search";
  else if (/\b(does|is|are|what|how much|has|have)\b.*\b(parking|pets?|rent|deposit|bedrooms?|bathrooms?|available|furnished|lease|size)\b/.test(text)) intent = "property_faq";
  else if (/\b(details|tell me about|this property)\b/.test(text)) intent = "property_details";
  else if (/\b(recommend|suggest|best match)\b/.test(text)) intent = "property_recommendation";
  else if (/^(why|how|what is|what are)\b/.test(text)) intent = "general_rental_question";
  else if (/^(only|more|cheaper|also|with|without)\b|\bcheaper\b/.test(text)) intent = "follow_up_question";
  const filters: ConciergeFilters = { ...previous };
  let foundCity: string | undefined;
  for (const [city, currency] of Object.entries(cities)) {
    if (new RegExp("\\b" + city + "\\b", "i").test(text)) {
      foundCity = city;
      filters.city = city.replace(/\b\w/g, c => c.toUpperCase());
      if (currency) filters.currency = currency;
      else delete filters.currency;
      break;
    }
  }
  if (!foundCity) {
    const location = /\b(?:in|near|around)\s+([a-z][a-z .'-]{1,65}?)(?=\s+(?:under|below|with|for|within|above|over|between|at|that)\b|[,.!?]|$)/i.exec(message);
    if (location?.[1] && !/^(my|the|a|an|your)\b/i.test(location[1])) {
      const raw = location[1].trim().toLowerCase();
      const matches = Object.keys(cities).filter(city => nearSpelling(raw, city));
      const corrected = matches.length === 1 ? matches[0] : undefined;
      const isRegion = Object.keys(stateCodes).some(name => name.toLowerCase() === raw) ||
        /^(united states|united kingdom|canada|japan|india|australia)$/.test(raw);
      if (!isRegion) {
        filters.city = (corrected ?? raw).replace(/\b\w/g, c => c.toUpperCase());
        delete filters.currency;
        if (corrected && cities[corrected]) filters.currency = cities[corrected];
      }
    }
  }
  for (const [name, code] of Object.entries(stateCodes)) {
    if (new RegExp("(?:,\\s*|\\b(?:state of|in)\\s+)" + name + "\\b", "i").test(message)) {
      filters.state = code;
      break;
    }
  }
  const country = /\b(united states|united kingdom|canada|japan|india|australia)\b/i.exec(text);
  if (country?.[1]) filters.country = country[1].replace(/\b\w/g, c => c.toUpperCase());
  const neighbourhood = /\b(?:neighbou?rhood (?:of|called)|in the)\s+([a-z][a-z -]{1,60}?)(?=[,.!?]|\s+(?:with|under|for|near)\b|$)/i.exec(message);
  if (neighbourhood?.[1]) filters.neighbourhood = neighbourhood[1].trim();
  const type = types.find(([pattern]) => pattern.test(text));
  if (type) filters.propertyType = type[1];
  const bedroom = /\b(studio|zero|one|two|three|four|five|\d{1,2})[ -]*(?:bed(?:room)?s?|br)\b/.exec(text);
  if (bedroom?.[1]) filters.bedrooms = numbers[bedroom[1]] ?? Number(bedroom[1]);
  if (/\bstudio\b/.test(text)) filters.bedrooms = 0;
  const bathroom = /\b(one|two|three|four|\d{1,2})[ -]*bath(?:room)?s?\b/.exec(text);
  if (bathroom?.[1]) filters.bathrooms = numbers[bathroom[1]] ?? Number(bathroom[1]);
  if (/\bunfurnished\b/.test(text)) filters.furnished = false;
  else if (/\bfurnished\b/.test(text)) filters.furnished = true;
  const requested = Object.entries(amenities).filter(([, re]) => re.test(text)).map(([key]) => key);
  if (requested.length) filters.amenities = [...new Set([...(filters.amenities ?? []), ...requested])];
  const lease = /\b(\d{1,2})[ -]month(?:s)?(?: lease)?\b/i.exec(text);
  if (lease?.[1]) filters.leaseDuration = lease[1] + " month";
  const moveIn = /\bmove[ -]?in(?: date)?(?: on| by| from)?\s+(\d{4}-\d{2}-\d{2})\b/i.exec(text);
  if (moveIn?.[1]) filters.moveInDate = moveIn[1];
  const area = /\b(?:at least|minimum|min)\s+(\d[\d,]*)\s*(?:sq\.?\s*ft|square feet|sqft)\b/i.exec(text);
  if (area?.[1]) filters.minArea = Number(area[1].replaceAll(",", ""));
  const explicitCurrency = /\b(usd|cad|gbp|eur|jpy|inr|aud)\b/i.exec(text);
  if (explicitCurrency?.[1]) filters.currency = explicitCurrency[1].toUpperCase();
  const range = /\b(?:between\s+)?(\d[\d,]*)\s*(?:to|and|-)\s*(\d[\d,]*)\b/.exec(text);
  const max = /(?:under|below|up to|at most|less than|budget(?: of)?)\s*(?:usd|cad|gbp|eur|jpy|inr|aud|\$|£|€|₹)?\s*(\d[\d,]*)/i.exec(text);
  const amount = (s: string) => Number(s.replaceAll(",", ""));
  if (range?.[1] && range[2] && /rent|budget|between|under/.test(text)) {
    filters.minRent = amount(range[1]); filters.maxRent = amount(range[2]);
  } else if (max?.[1]) {
    filters.maxRent = amount(max[1]);
    if (filters.minRent !== undefined && filters.minRent > filters.maxRent) delete filters.minRent;
  }
  const exactRent = /\b(?:exactly|equal to)\s*(?:usd|cad|gbp|eur|jpy|inr|aud|\$|£|€|₹)?\s*(\d[\d,]*)/i.exec(text);
  if (exactRent?.[1] && /rent|budget|monthly/.test(text)) {
    filters.minRent = amount(exactRent[1]); filters.maxRent = amount(exactRent[1]);
  }
  const needsCurrency = (filters.maxRent !== undefined || filters.minRent !== undefined) && !filters.currency;
  return { intent, filters, needsCurrency };
}
