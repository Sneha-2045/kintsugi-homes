export type NearbyPoint = { latitude: number; longitude: number };

export type NearbyListingProvider = "rylestate" | "repliers";

/** Stable route identity for listing sources that can reuse the same MLS number. */
export function exploreNearbyRouteIdentity(id: string, provider?: NearbyListingProvider) {
  const resolvedProvider = provider ?? (id.includes("~") || id.startsWith("repliers~") ? "repliers" : "rylestate");
  return {
    provider: resolvedProvider,
    id: resolvedProvider === "repliers" && !id.startsWith("repliers~") ? `repliers~${id}` : id,
  } as const;
}

export function nearbyPoint(
  latitude: number | null | undefined,
  longitude: number | null | undefined,
): NearbyPoint | null {
  return typeof latitude === "number" &&
    Number.isFinite(latitude) &&
    Math.abs(latitude) <= 90 &&
    typeof longitude === "number" &&
    Number.isFinite(longitude) &&
    Math.abs(longitude) <= 180
    ? { latitude, longitude }
    : null;
}

export function usableNearbyAddress(address: string | null | undefined): string | null {
  const value = address?.trim();
  if (!value || /^(?:address unavailable|property address unavailable|location unavailable|address withheld)$/i.test(value)) {
    return null;
  }
  return value;
}
