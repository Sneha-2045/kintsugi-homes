// VITE_API_BASE_URL is the current setting; keep VITE_API_URL as a fallback
// for older deployments while ensuring a stale alias cannot override it.
const productionApiBase = "https://kintsugi-homes-bwll.onrender.com";
const configuredApiBase = (
  import.meta.env["VITE_API_BASE_URL"] ??
  import.meta.env["VITE_API_URL"] ??
  ""
)
  .trim()
  .replace(/\/+$/, "");
const rejectedApiHosts = new Set([
  "rylestate.com",
  "www.rylestate.com",
  "kintsugi-homes.onrender.com",
]);
let apiBase = configuredApiBase || productionApiBase;
try {
  if (rejectedApiHosts.has(new URL(apiBase).hostname)) apiBase = productionApiBase;
} catch {
  apiBase = productionApiBase;
}
const accessTokenKey = "rylestate_access_token";

let accessToken =
  typeof window === "undefined" ? null : window.sessionStorage.getItem(accessTokenKey);

export function setApiAccessToken(token: string | null) {
  accessToken = token;
  if (typeof window === "undefined") return;
  if (token) window.sessionStorage.setItem(accessTokenKey, token);
  else window.sessionStorage.removeItem(accessTokenKey);
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function api<T>(path: string, init: RequestInit = {}) {
  let response: Response;
  try {
    response = await fetch(`${apiBase}${path}`, {
      ...init,
      credentials: "include",
      headers: {
        ...(init.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        ...(init.headers ?? {}),
      },
    });
  } catch {
    const apiLocation = apiBase || "this site";
    throw new ApiError(
      0,
      `Unable to reach the Rylestate API at ${apiLocation}. Check the API deployment and browser access.`,
    );
  }
  const body = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok)
    throw new ApiError(response.status, body.error ?? "Something went wrong. Please try again.");
  return body;
}

const pendingApiBlobs = new Map<string, Promise<Blob>>();
/** Fetches protected binary API content with the same session credentials as api(). */
export function apiBlob(path: string) {
  const pending = pendingApiBlobs.get(path);
  if (pending) return pending;
  const request = fetchApiBlob(path);
  pendingApiBlobs.set(path, request);
  void request
    .finally(() => {
      if (pendingApiBlobs.get(path) === request) pendingApiBlobs.delete(path);
    })
    .catch(() => {});
  return request;
}
async function fetchApiBlob(path: string) {
  let response: Response;
  try {
    response = await fetch(`${apiBase}${path}`, {
      credentials: "include",
      headers: {
        Accept: "application/octet-stream",
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
    });
  } catch {
    throw new ApiError(0, "Unable to reach the Rylestate API.");
  }
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { error?: string };
    throw new ApiError(response.status, body.error ?? "Image unavailable.");
  }
  return response.blob();
}

export async function uploadApi<T>(path: string, file: File) {
  const response = await fetch(`${apiBase}${path}`, {
    method: "POST",
    body: file,
    credentials: "include",
    headers: {
      "Content-Type": file.type,
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
  });
  const body = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok) throw new ApiError(response.status, body.error ?? "Upload failed.");
  return body;
}

/** Calls a TanStack Start route on this origin while preserving the app's bearer session. */
export async function localApi<T>(path: string, init: RequestInit = {}) {
  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        ...(init.headers ?? {}),
      },
    });
  } catch {
    throw new ApiError(0, "Unable to reach this site's admin API.");
  }
  const body = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok)
    throw new ApiError(response.status, body.error ?? "Something went wrong. Please try again.");
  return body;
}
