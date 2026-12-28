import { Capacitor, CapacitorHttp } from "@capacitor/core";

/** Use the native transport for the location tools in the Android bundle. */
export async function mobileLocationFetch(url: string, init: RequestInit = {}): Promise<Response> {
  if (!Capacitor.isNativePlatform() || !url.includes("/api/location-intelligence/")) return fetch(url, init);
  if (init.signal?.aborted) throw new DOMException("Aborted", "AbortError");
  const binary = url.includes("/api/location-intelligence/photo?");
  const headers = Object.fromEntries(new Headers(init.headers).entries());
  const method = (init.method ?? "GET").toUpperCase();
  const data = typeof init.body === "string" ? JSON.parse(init.body) as unknown : undefined;
  let result;
  try {
    result = await CapacitorHttp.request({
      url, method, headers, ...(data !== undefined ? { data } : {}),
      responseType: binary ? "arraybuffer" : "json", connectTimeout: 10_000, readTimeout: 30_000,
    });
  } catch {
    if (init.signal?.aborted) throw new DOMException("Aborted", "AbortError");
    throw new TypeError("Unable to reach Rylestate location services.");
  }
  if (init.signal?.aborted) throw new DOMException("Aborted", "AbortError");
  const responseHeaders = new Headers(result.headers);
  if (result.status === 204 || result.status === 304) return new Response(null, { status: result.status, headers: responseHeaders });
  if (binary && result.status >= 200 && result.status < 300 && typeof result.data === "string") {
    const bytes = Uint8Array.from(atob(result.data), (character) => character.charCodeAt(0));
    return new Response(bytes, { status: result.status, headers: responseHeaders });
  }
  return new Response(JSON.stringify(result.data), { status: result.status, headers: responseHeaders });
}
