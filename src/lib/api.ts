const apiBase = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");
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
        "Content-Type": "application/json",
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        ...(init.headers ?? {}),
      },
    });
  } catch {
    const apiLocation = apiBase || "this site";
    throw new ApiError(
      0,
      `Unable to reach the payment server at ${apiLocation}. Verify VITE_API_URL and the backend deployment.`,
    );
  }
  const body = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok)
    throw new ApiError(response.status, body.error ?? "Something went wrong. Please try again.");
  return body;
}
