export type NearbyPoint = { latitude: number; longitude: number };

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
