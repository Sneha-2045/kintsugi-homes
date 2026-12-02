// Keep this aligned with the existing AI client, which already uses
// VITE_API_BASE_URL in deployed environments. VITE_API_URL remains supported
// for deployments created during the auth/Stripe rollout.
const apiBase = (import.meta.env["VITE_API_URL"] ?? import.meta.env["VITE_API_BASE_URL"] ?? "").replace(
  /\/$/,
  "",
);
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
    throw new ApiError(0, `Unable to reach the Rylestate API at ${apiLocation}. Check the API deployment and browser access.`);
  }
  const body = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok)
    throw new ApiError(response.status, body.error ?? "Something went wrong. Please try again.");
  return body;
}

export async function uploadApi<T>(path: string, file: File) {
  const response = await fetch(`${apiBase}${path}`, { method: "POST", body: file, credentials: "include", headers: { "Content-Type": file.type, ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}) } });
  const body = await response.json().catch(() => ({})) as T & { error?: string };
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
  if (!response.ok) throw new ApiError(response.status, body.error ?? "Something went wrong. Please try again.");
  return body;
}
