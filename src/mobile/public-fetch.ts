import { Capacitor, CapacitorHttp } from "@capacitor/core";

/** Read public listing data through the Android HTTP transport. */
export async function mobilePublicFetch(url: string, init: RequestInit = {}): Promise<Response> {
  if (!Capacitor.isNativePlatform() || (init.method && init.method.toUpperCase() !== "GET")) {
    return fetch(url, init);
  }
  if (init.signal?.aborted) throw new DOMException("Aborted", "AbortError");
  let result;
  try {
    result = await CapacitorHttp.get({
      url, responseType: "json", connectTimeout: 10_000, readTimeout: 15_000,
    });
  } catch {
    if (init.signal?.aborted) throw new DOMException("Aborted", "AbortError");
    throw new TypeError("Unable to reach Rylestate. Check your connection and try again.");
  }
  if (init.signal?.aborted) throw new DOMException("Aborted", "AbortError");
  return new Response(result.status === 204 ? null : JSON.stringify(result.data), {
    status: result.status,
    headers: { "Content-Type": "application/json" },
  });
}
