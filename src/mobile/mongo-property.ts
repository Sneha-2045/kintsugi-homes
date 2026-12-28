import { publicData } from "./public-data";

type Property = Record<string, unknown> & { images?: Array<string | { url?: string }>; buildingArea?: number | null };

export async function getMongoPropertyForPage({ data }: { data: { id: string } }) {
  const result = await publicData<{ property: Property }>(`/api/live-intelligence/${encodeURIComponent(data.id)}`);
  if (!result?.property) return null;
  const property = result.property;
  return {
    ...property,
    images: (property.images ?? []).flatMap((image) => typeof image === "string" ? [image] : image.url ? [image.url] : []),
    areaSqft: property.buildingArea ?? null,
  };
}
