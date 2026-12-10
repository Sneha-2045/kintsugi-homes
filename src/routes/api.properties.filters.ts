import { createFileRoute } from "@tanstack/react-router";
import { connectMongo } from "@/server/mongo";
import { PropertyModel } from "@/server/models";

export const Route = createFileRoute("/api/properties/filters")({
  server: { handlers: { GET: async () => {
    try {
      await connectMongo();
      const rows = await PropertyModel.aggregate([
        { $match: { status: { $in: ["published", "active"] }, propertyType: { $type: "string", $ne: "" } } },
        { $group: { _id: "$propertyType" } },
        { $sort: { _id: 1 } },
      ]);
      return Response.json({ propertyTypes: rows.map((row) => row._id), basedOnCurrentResults: true });
    } catch {
      return Response.json({ error: "Property filters are unavailable." }, { status: 503 });
    }
  } } },
});
