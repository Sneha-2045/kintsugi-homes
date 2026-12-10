import { createServerFn } from "@tanstack/react-start";
import { getPropertyListingDetail } from "@/server/property-service";

export const getRepliersListingForPage = createServerFn({ method: "GET" })
  .validator((data: { id: string }) => {
    if (!/^[A-Za-z0-9_~-]{1,120}$/.test(data.id)) throw new Error("Invalid listing identifier.");
    return data;
  })
  .handler(async ({ data }) => {
    try { return await getPropertyListingDetail(data.id); }
    catch { return null; }
  });
