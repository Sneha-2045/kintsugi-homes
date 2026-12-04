type ListingSeoInput = {
  title?: string | null;
  location?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  zipCode?: string | null;
  propertyType?: string | null;
  type?: string | null;
  priceUsd?: number | null;
  price?: number | null;
  bedrooms?: number | null;
  bathrooms?: number | null;
  floorArea?: number | null;
  landArea?: number | null;
  description?: string | null;
  tags?: string[];
};

function text(value: unknown) {
  return typeof value === "string"
    ? value
        .replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
    : "";
}

function first(...values: unknown[]) {
  return values.map(text).find(Boolean) ?? "";
}

export function listingSeo(input: ListingSeoInput) {
  const location = first(input.address, input.location, input.city);
  const cityState = [text(input.city), text(input.state)].filter(Boolean).join(", ");
  const where = cityState || location || "United States";
  const kind = first(input.propertyType, input.type, input.title, "Property");
  const titlePlace = location && location !== where ? `${location}, ${where}` : where;
  const title = `${kind} in ${titlePlace} | Rylestate`;
  const price = Number(input.priceUsd ?? input.price);
  const details = [
    input.bedrooms != null ? `${input.bedrooms} bedrooms` : "",
    input.bathrooms != null ? `${input.bathrooms} bathrooms` : "",
    input.floorArea ? `${Number(input.floorArea).toLocaleString("en-US")} sq ft interior area` : "",
    input.landArea ? `${Number(input.landArea).toLocaleString("en-US")} sq ft lot` : "",
    input.tags?.length ? input.tags.slice(0, 2).map(text).filter(Boolean).join(" and ") : "",
  ].filter(Boolean);
  const description = [
    `${kind} in ${where}`,
    Number.isFinite(price) && price > 0
      ? `listed at $${Math.round(price).toLocaleString("en-US")}`
      : "",
    details.join(", "),
    text(input.description),
  ]
    .filter(Boolean)
    .join(". ")
    .replace(/\s+/g, " ")
    .slice(0, 160)
    .replace(/[\s.,;:-]+$/, "");

  return {
    title,
    description: description || `Explore ${kind.toLowerCase()} details in ${where} on Rylestate.`,
  };
}

export function rentalSeo(input: {
  title?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  propertyType?: string | null;
  price?: number | null;
  bedrooms?: number | null;
  bathrooms?: number | null;
  description?: string | null;
}) {
  const place = [text(input.city), text(input.state)].filter(Boolean).join(", ") || "United States";
  const address = first(input.address, input.title, "Rental home");
  const type = first(input.propertyType, "rental home");
  const title = `${type} at ${address}${place !== "United States" && !address.includes(place) ? `, ${place}` : ""} | Rylestate`;
  const price = Number(input.price);
  const facts = [
    Number.isFinite(price) && price > 0
      ? `$${Math.round(price).toLocaleString("en-US")}/month`
      : "",
    input.bedrooms != null ? `${input.bedrooms} bedrooms` : "",
    input.bathrooms != null ? `${input.bathrooms} bathrooms` : "",
  ].filter(Boolean);
  const description =
    `${type} at ${address}, ${place}${facts.length ? `: ${facts.join(", ")}` : ""}. ${text(input.description)}`
      .replace(/\s+/g, " ")
      .slice(0, 160)
      .replace(/[\s.,;:-]+$/, "");
  return { title, description };
}
