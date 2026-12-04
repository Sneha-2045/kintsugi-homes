import { createServerFn } from "@tanstack/react-start";
import { getListing } from "@/lib/repliers.server";

const object = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
const string = (value: unknown) => (typeof value === "string" ? value : undefined);
const scalar = (value: unknown) =>
  typeof value === "string" || typeof value === "number" ? value : undefined;

export const getRepliersListingForPage = createServerFn({ method: "GET" })
  .validator((data: { id: string }) => {
    if (!/^(?:(\d+)~)?([A-Za-z0-9_-]{1,80})$/.test(data.id)) {
      throw new Error("Invalid listing identifier.");
    }
    return data;
  })
  .handler(async ({ data }) => {
    try {
      const listing = await getListing(data.id);
      const address = object(listing.address);
      const details = object(listing.details);
      const permissions = object(listing.permissions);
      const images = Array.isArray(listing.images)
        ? listing.images.flatMap((image) => {
            if (typeof image === "string") return [image];
            const url = string(object(image)["url"]) ?? string(object(image)["path"]);
            return url ? [url] : [];
          })
        : [];
      return {
        mlsNumber: string(listing.mlsNumber),
        address: {
          streetNumber: string(address["streetNumber"]),
          streetName: string(address["streetName"]),
          streetSuffix: string(address["streetSuffix"]),
          display: string(address["display"]),
          city: string(address["city"]),
          state: string(address["state"]),
          zip: string(address["zip"]),
        },
        images,
        details: {
          propertyType: string(details["propertyType"]),
          numBedrooms:
            typeof details["numBedrooms"] === "number" ? details["numBedrooms"] : undefined,
          numBathrooms:
            typeof details["numBathrooms"] === "number" ? details["numBathrooms"] : undefined,
          sqft: typeof details["sqft"] === "number" ? details["sqft"] : undefined,
        },
        permissions: { displayAddressOnInternet: string(permissions["displayAddressOnInternet"]) },
        publicRemarks: string(listing["publicRemarks"]),
        listPrice: scalar(listing["listPrice"]),
        price: scalar(listing["price"]),
        office: { brokerageName: string(object(listing["office"])["brokerageName"]) },
        listOfficeName: string(listing["listOfficeName"]),
      };
    } catch {
      return null;
    }
  });
