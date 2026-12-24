import { ZodError } from "zod";
import { analyzeLocation, generateLocationReport, geocode, getLocationReport, locationHealth, LocationError, nearby, propertyLocation, routes, usageReport, reserveMap } from "./service.ts";

type User = { id: string; roles: string[] };
export async function locationDispatch(method: string, path: string, body: unknown, user: User | null | undefined) {
  if (method === "GET" && path === "health") return locationHealth();
  if (!user) throw new LocationError(401, "Sign in to use Location Intelligence.");
  const admin = user.roles.includes("admin");
  const ctx = { userId: user.id };
  if (method === "GET" && path === "usage") {
    if (!admin) throw new LocationError(403, "Admin access required.");
    return usageReport();
  }
  if (method === "POST" && path === "cache/refresh") {
    if (!admin) throw new LocationError(403, "Admin access required.");
    return { message: "No persistent Google content cache is enabled." };
  }
  if (method === "POST" && path === "map-session") return reserveMap(ctx);
  if (method === "POST" && path === "nearby") return nearby(body, ctx);
  if (method === "POST" && path === "routes") return routes(body, ctx);
  if (method === "POST" && path === "geocode") return geocode(body, ctx);
  if (method === "POST" && path === "analyze") return analyzeLocation(body);
  if (method === "POST" && path === "reports/generate") return generateLocationReport(body, ctx);
  const report = /^reports\/([a-f\d]{24})$/i.exec(path);
  if (method === "GET" && report) return getLocationReport(report[1]!, ctx, admin);
  const property = /^(?:property|score)\/([a-z\d_~-]{1,120})$/i.exec(path);
  if (method === "GET" && property) return propertyLocation(property[1]!, ctx);
  throw new LocationError(404, "Location endpoint not found.");
}
export function locationFailure(error: unknown) {
  if (error instanceof LocationError) return { status: error.status, body: { error: error.message } };
  if (error instanceof ZodError) return { status: 400, body: { error: "Invalid location request." } };
  return { status: 503, body: { error: "Location Intelligence is temporarily unavailable." } };
}
