import { publicData } from "./public-data";

export async function getRepliersListingForPage({ data }: { data: { id: string } }) {
  try {
    const id = data.id.startsWith("repliers~") ? data.id : `repliers~${data.id}`;
    return await publicData<Record<string, unknown>>(`/api/properties/${encodeURIComponent(id)}`);
  } catch {
    return null;
  }
}
