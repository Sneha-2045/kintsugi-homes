import { Capacitor, CapacitorHttp } from "@capacitor/core";

const apiOrigin = "https://kintsugi-homes-bwll.onrender.com";
const trustedAppOrigin = "https://www.rylestate.com";

/** Use native HTTPS for JSON API requests and preserve the backend's first-party Origin check. */
export async function mobileLocationFetch(url: string, init: RequestInit = {}): Promise<Response> {
  const isBackendApi = url.startsWith(`${apiOrigin}/api/`);
  const isComplexBody =
    init.body !== undefined && init.body !== null && typeof init.body !== "string";
  const headers = new Headers(init.headers);
  const isBinaryResponse =
    url.includes("/api/location-intelligence/photo?") ||
    headers.get("Accept")?.includes("application/octet-stream") === true;
  if (!Capacitor.isNativePlatform() || !isBackendApi || isComplexBody || isBinaryResponse)
    return fetch(url, init);
  if (init.signal?.aborted) throw new DOMException("Aborted", "AbortError");
  headers.set("Origin", trustedAppOrigin);
  const method = (init.method ?? "GET").toUpperCase();
  const data = typeof init.body === "string" ? (JSON.parse(init.body) as unknown) : undefined;
  let result;
  try {
    result = await CapacitorHttp.request({
      url,
      method,
      headers: Object.fromEntries(headers.entries()),
      ...(data !== undefined ? { data } : {}),
      responseType: "json",
      connectTimeout: 10_000,
      readTimeout: 30_000,
    });
  } catch {
    if (init.signal?.aborted) throw new DOMException("Aborted", "AbortError");
    throw new TypeError("Unable to reach the Rylestate API.");
  }
  if (init.signal?.aborted) throw new DOMException("Aborted", "AbortError");
  const responseHeaders = new Headers(result.headers);
  if (result.status === 204 || result.status === 304)
    return new Response(null, { status: result.status, headers: responseHeaders });
  return new Response(JSON.stringify(result.data), {
    status: result.status,
    headers: responseHeaders,
  });
}
