import { mobilePublicFetch } from "./public-fetch";

export const publicApiOrigin = "https://kintsugi-homes-bwll.onrender.com";

export async function publicData<T>(path: string): Promise<T | null> {
  const response = await mobilePublicFetch(publicApiOrigin + path);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Rylestate listing data is temporarily unavailable.");
  return response.json() as Promise<T>;
}
