import { randomUUID } from "node:crypto";
import { Router, type NextFunction, type Request, type Response } from "express";
import { z } from "zod";
import { authenticate, type AuthenticatedRequest } from "./auth-router.ts";
import { connectMongo } from "./mongo.ts";
import { Favorite, Negotiation, Notification, PropertyModel, User } from "./models.ts";

export const negotiationRouter = Router();
const idParam = (request: Request) => {
  const value = request.params["id"];
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
};
const actorId = (request: Request) => (request as AuthenticatedRequest).authUser!.id;
const withRoute =
  (handler: (request: Request, response: Response) => Promise<unknown>) =>
  async (request: Request, response: Response, next: NextFunction) => {
    try {
      await handler(request, response);
    } catch (error) {
      next(error);
    }
  };
const mongoId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid negotiation ID.");
const createSchema = z
  .object({
    propertyId: z.string().trim().min(1).max(180),
    proposedPrice: z.number().finite().positive().max(1_000_000_000),
    phone: z
      .string()
      .trim()
      .regex(/^[+0-9().\-\s]{7,40}$/)
      .optional(),
    financingMethod: z.enum(["Cash", "Mortgage", "Other"]).optional(),
    preferredClosingDate: z.coerce.date().optional(),
    message: z.string().trim().max(2000).optional(),
  })
  .strict()
  .superRefine((value, context) => {
    if (value.preferredClosingDate) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (value.preferredClosingDate < today)
        context.addIssue({
          code: "custom",
          path: ["preferredClosingDate"],
          message: "Preferred closing date cannot be in the past.",
        });
    }
  });
const counterSchema = z
  .object({
    amount: z.number().finite().positive().max(1_000_000_000),
    message: z.string().trim().max(2000).optional(),
  })
  .strict();

const activeStatuses = ["pending", "counteroffer_received"] as const;
type PopulateQuery = {
  populate(path: string, select: string): PopulateQuery;
  lean(): unknown;
};
const populateNegotiation = (query: PopulateQuery) =>
  query
    .populate("propertyId", "title address city state price currency listingType images")
    .populate("tenantId", "displayName email accountType")
    .populate("ownerId", "displayName email accountType")
    .populate("agentId", "displayName email accountType")
    .lean();

async function notify(
  userId: unknown,
  negotiationId: unknown,
  type:
    | "negotiation_request"
    | "new_offer"
    | "counteroffer"
    | "accepted"
    | "rejected"
    | "withdrawn"
    | "expired",
  message: string,
) {
  await Notification.create({ userId, negotiationId, type, message });
}

async function expireForUser(userId: string) {
  const stale = await Negotiation.find({
    $or: [{ tenantId: userId }, { ownerId: userId }, { agentId: userId }],
    status: { $in: activeStatuses },
    expiresAt: { $lte: new Date() },
  })
    .select("_id tenantId ownerId agentId")
    .limit(100)
    .lean();
  for (const item of stale) {
    const updated = await Negotiation.findOneAndUpdate(
      { _id: item._id, status: { $in: activeStatuses }, expiresAt: { $lte: new Date() } },
      {
        $set: { status: "expired" },
        $unset: { activePairKey: 1 },
        $push: { offerHistory: { action: "expired", actorId: userId, createdAt: new Date() } },
      },
      { new: true },
    )
      .select("tenantId ownerId agentId")
      .lean();
    if (!updated) continue;
    const recipients = new Set([
      String(updated.tenantId),
      String(updated.ownerId),
      ...(updated.agentId ? [String(updated.agentId)] : []),
    ]);
    await Promise.all(
      [...recipients].map((recipient) =>
        notify(recipient, updated._id, "expired", "A negotiation expired without an agreement."),
      ),
    );
  }
}

negotiationRouter.use(authenticate);

negotiationRouter.get(
  "/properties",
  withRoute(async (request, response) => {
    await connectMongo();
    const userId = actorId(request);
    const rawQuery = typeof request.query["q"] === "string" ? request.query["q"].trim() : "";
    const query = rawQuery.slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const saved = await Favorite.find({ userId }).select("propertyId").lean();
    const savedIds = new Set(saved.map((item) => String(item.propertyId)));
    const filters: Record<string, unknown>[] = [
      {
        $or: [
          { ownerId: { $exists: true, $ne: null } },
          { agentId: { $exists: true, $ne: null } },
          { createdBy: { $exists: true, $ne: null } },
        ],
      },
    ];
    if (query)
      filters.push({
        $or: [
          { title: { $regex: query, $options: "i" } },
          { address: { $regex: query, $options: "i" } },
          { city: { $regex: query, $options: "i" } },
          { state: { $regex: query, $options: "i" } },
          { sourceListingId: { $regex: query, $options: "i" } },
        ],
      });
    const eligible = {
      status: { $in: ["published", "active"] },
      price: { $gt: 0 },
      $nor: [{ ownerId: userId }, { agentId: userId }, { createdBy: userId }],
      $and: [filters[0]!],
    };
    const [savedProperties, matches] = await Promise.all([
      savedIds.size
        ? PropertyModel.find({ _id: { $in: [...savedIds] }, ...eligible })
            .select("title address city state price currency propertyType listingType updatedAt")
            .lean()
        : [],
      PropertyModel.find({
        ...eligible,
        ...(query ? { $and: filters } : {}),
      })
        .select("title address city state price currency propertyType listingType updatedAt")
        .sort({ updatedAt: -1 })
        .limit(100)
        .lean(),
    ]);
    const rows = [
      ...new Map(
        [...savedProperties, ...matches].map((property) => [String(property._id), property]),
      ).values(),
    ];
    rows.sort((a, b) => Number(savedIds.has(String(b._id))) - Number(savedIds.has(String(a._id))));
    return response.json({
      properties: rows.map((property) => ({
        id: String(property._id),
        title: property.title,
        address: [property.address || property.title, property.city, property.state]
          .filter(Boolean)
          .join(", "),
        askingPrice: Number(property.price),
        currency: property.currency ?? "USD",
        listingType: property.listingType ?? "sale",
        isSaved: savedIds.has(String(property._id)),
      })),
    });
  }),
);

negotiationRouter.post(
  "/",
  withRoute(async (request, response) => {
    await connectMongo();
    const body = createSchema.parse(request.body);
    const tenantId = actorId(request);
    const clauses: Record<string, unknown>[] = [
      { legacyId: body.propertyId },
      { sourceListingId: body.propertyId },
    ];
    if (/^[a-f\d]{24}$/i.test(body.propertyId)) clauses.push({ _id: body.propertyId });
    const property = await PropertyModel.findOne({
      $or: clauses,
      status: { $in: ["published", "active"] },
    })
      .select(
        "_id legacyId sourceListingId title address city state price listingType ownerId agentId createdBy",
      )
      .lean();
    if (!property)
      return response
        .status(404)
        .json({ error: "This property is not available for negotiation." });
    const originalListingPrice = Number(property.price);
    if (!Number.isFinite(originalListingPrice) || originalListingPrice <= 0)
      return response
        .status(409)
        .json({ error: "A source-listed price is required before making an offer." });
    const ownerId = property.ownerId ?? property.createdBy;
    const agentId = property.agentId;
    const respondentId = agentId ?? ownerId;
    if (!respondentId)
      return response.status(409).json({
        error: "This listing does not have an assigned owner or agent who can receive offers.",
      });
    if (
      String(respondentId) === tenantId ||
      (ownerId && String(ownerId) === tenantId) ||
      (agentId && String(agentId) === tenantId)
    )
      return response
        .status(403)
        .json({ error: "You cannot negotiate on a property assigned to your account." });
    const negotiationId = randomUUID();
    const activePairKey = `${property._id}:${tenantId}`;
    const buyer = await User.findById(tenantId).select("displayName email phone").lean();
    if (!buyer) return response.status(401).json({ error: "Your account could not be verified." });
    const propertyAddress = [property.address || property.title, property.city, property.state]
      .filter(Boolean)
      .join(", ");
    const phone = body.phone ?? buyer.phone;
    if (!buyer.displayName?.trim() || !buyer.email || !phone)
      return response.status(409).json({
        error:
          "Complete your name, email, and phone number in profile settings before submitting an offer.",
      });
    const preferredClosingDate = body.preferredClosingDate;
    const offerHistory = [
      {
        action: "offer" as const,
        amount: body.proposedPrice,
        actorId: tenantId,
        recipientId: respondentId,
        ...(body.message ? { message: body.message } : {}),
        createdAt: new Date(),
      },
    ];
    try {
      const negotiation = await Negotiation.create({
        negotiationId,
        propertyId: property._id,
        tenantId,
        ...(ownerId ? { ownerId } : { ownerId: respondentId }),
        ...(agentId ? { agentId } : {}),
        respondentId,
        propertyAddress,
        askingPrice: originalListingPrice,
        offerPrice: body.proposedPrice,
        fullName: buyer.displayName ?? "",
        email: buyer.email,
        ...(phone ? { phone } : {}),
        financingMethod: body.financingMethod ?? "Other",
        ...(preferredClosingDate ? { preferredClosingDate } : {}),
        ...(body.message ? { message: body.message } : {}),
        originalListingPrice,
        currentOffer: body.proposedPrice,
        negotiationType: property.listingType === "rent" ? "rent" : "sale",
        ...(body.message
          ? { messages: [{ senderId: tenantId, recipientId: respondentId, body: body.message }] }
          : {}),
        offerHistory,
        status: "pending",
        activePairKey,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      });
      const propertyLabel = property.title || "your property";
      await notify(
        respondentId,
        negotiation._id,
        "negotiation_request",
        `A new offer was submitted for ${propertyLabel}.`,
      );
      return response
        .status(201)
        .json({ negotiation: await populateNegotiation(Negotiation.findById(negotiation._id)) });
    } catch (error) {
      if (error && typeof error === "object" && "code" in error && error.code === 11000)
        return response
          .status(409)
          .json({ error: "You already have an active negotiation for this property." });
      throw error;
    }
  }),
);

negotiationRouter.get(
  "/notifications",
  withRoute(async (request, response) => {
    await connectMongo();
    const userId = actorId(request);
    const [notifications, unreadCount] = await Promise.all([
      Notification.find({ userId })
        .sort({ createdAt: -1 })
        .limit(50)
        .populate("negotiationId", "negotiationId status")
        .lean(),
      Notification.countDocuments({ userId, readAt: null }),
    ]);
    return response.json({ notifications, unreadCount });
  }),
);

negotiationRouter.patch(
  "/notifications/:id/read",
  withRoute(async (request, response) => {
    await connectMongo();
    const id = mongoId.parse(idParam(request));
    const item = await Notification.findOneAndUpdate(
      { _id: id, userId: actorId(request) },
      { $set: { readAt: new Date() } },
      { new: true },
    ).lean();
    return item
      ? response.json({ notification: item })
      : response.status(404).json({ error: "Notification not found." });
  }),
);

negotiationRouter.get(
  "/my",
  withRoute(async (request, response) => {
    await connectMongo();
    const userId = actorId(request);
    await expireForUser(userId);
    const negotiations = await populateNegotiation(
      Negotiation.find({ tenantId: userId }).sort({ updatedAt: -1 }).limit(100),
    );
    return response.json({ negotiations });
  }),
);

negotiationRouter.get(
  "/requests",
  withRoute(async (request, response) => {
    await connectMongo();
    const userId = actorId(request);
    await expireForUser(userId);
    const negotiations = await populateNegotiation(
      Negotiation.find({ $or: [{ ownerId: userId }, { agentId: userId }] })
        .sort({ updatedAt: -1 })
        .limit(100),
    );
    return response.json({ negotiations });
  }),
);

negotiationRouter.get(
  "/:id",
  withRoute(async (request, response) => {
    await connectMongo();
    const userId = actorId(request);
    const id = mongoId.parse(idParam(request));
    await expireForUser(userId);
    const negotiation = await populateNegotiation(
      Negotiation.findOne({
        _id: id,
        $or: [{ tenantId: userId }, { ownerId: userId }, { agentId: userId }],
      }),
    );
    return negotiation
      ? response.json({ negotiation })
      : response.status(404).json({ error: "Negotiation not found." });
  }),
);

negotiationRouter.put(
  "/:id",
  withRoute(async (request, response) => {
    await connectMongo();
    const id = mongoId.parse(idParam(request));
    const body = createSchema.parse(request.body);
    const userId = actorId(request);
    const buyer = await User.findById(userId).select("displayName email phone").lean();
    if (!buyer) return response.status(401).json({ error: "Your account could not be verified." });
    const current = await Negotiation.findOne({ _id: id, tenantId: userId, status: "pending" })
      .select("respondentId")
      .lean();
    if (!current)
      return response.status(404).json({ error: "Only your pending offers can be edited." });
    const now = new Date();
    const phone = body.phone ?? buyer.phone;
    const updated = await Negotiation.findOneAndUpdate(
      { _id: id, tenantId: userId, status: "pending" },
      {
        $set: {
          currentOffer: body.proposedPrice,
          offerPrice: body.proposedPrice,
          fullName: buyer.displayName ?? "",
          email: buyer.email,
          ...(phone ? { phone } : {}),
          financingMethod: body.financingMethod ?? "Other",
          preferredClosingDate: body.preferredClosingDate,
          message: body.message ?? "",
        },
        $push: {
          offerHistory: {
            action: "offer",
            amount: body.proposedPrice,
            actorId: userId,
            recipientId: current.respondentId,
            ...(body.message ? { message: body.message } : {}),
            createdAt: now,
          },
          ...(body.message
            ? {
                messages: {
                  senderId: userId,
                  recipientId: current.respondentId,
                  body: body.message,
                  createdAt: now,
                },
              }
            : {}),
        },
      },
      { new: true },
    );
    if (!updated)
      return response.status(409).json({ error: "This offer has already received a response." });
    await notify(
      current.respondentId,
      updated._id,
      "new_offer",
      "A buyer updated their pending offer.",
    );
    return response.json({ negotiation: await populateNegotiation(Negotiation.findById(id)) });
  }),
);

negotiationRouter.post(
  "/:id/counteroffer",
  withRoute(async (request, response) => {
    await connectMongo();
    const id = mongoId.parse(idParam(request));
    const body = counterSchema.parse(request.body);
    const userId = actorId(request);
    const current = await Negotiation.findById(id)
      .select("tenantId ownerId agentId status propertyId")
      .lean();
    if (!current) return response.status(404).json({ error: "Negotiation not found." });
    const isTenant = String(current.tenantId) === userId;
    const isOwner =
      String(current.ownerId) === userId || (current.agentId && String(current.agentId) === userId);
    const expectedStatus = isTenant ? "counteroffer_received" : "pending";
    if ((!isTenant && !isOwner) || current.status !== expectedStatus)
      return response
        .status(409)
        .json({ error: "This negotiation is not awaiting a response from your account." });
    const recipientId = isTenant
      ? String(current.agentId ?? current.ownerId)
      : String(current.tenantId);
    const status = isTenant ? "pending" : "counteroffer_received";
    const now = new Date();
    const update = await Negotiation.findOneAndUpdate(
      {
        _id: id,
        status: expectedStatus,
        ...(isTenant ? { tenantId: userId } : { $or: [{ ownerId: userId }, { agentId: userId }] }),
      },
      {
        $set: {
          currentOffer: body.amount,
          offerPrice: body.amount,
          ...(isTenant ? {} : { counterOfferPrice: body.amount }),
          status,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
        $push: {
          offerHistory: {
            action: "counteroffer",
            amount: body.amount,
            actorId: userId,
            recipientId,
            ...(body.message ? { message: body.message } : {}),
            createdAt: now,
          },
          ...(body.message
            ? { messages: { senderId: userId, recipientId, body: body.message, createdAt: now } }
            : {}),
        },
      },
      { new: true },
    );
    if (!update)
      return response
        .status(409)
        .json({ error: "Another response was submitted. Refresh and try again." });
    await notify(
      recipientId,
      update._id,
      isTenant ? "new_offer" : "counteroffer",
      isTenant
        ? "A revised offer is waiting for your response."
        : "The property owner or agent sent a counteroffer.",
    );
    return response.json({
      negotiation: await populateNegotiation(Negotiation.findById(update._id)),
    });
  }),
);

async function decide(
  request: Request,
  response: Response,
  action: "accepted" | "rejected" | "withdrawn",
) {
  await connectMongo();
  const id = mongoId.parse(idParam(request));
  const userId = actorId(request);
  const current = await Negotiation.findById(id)
    .select("tenantId ownerId agentId status propertyId")
    .lean();
  if (!current) return response.status(404).json({ error: "Negotiation not found." });
  const isTenant = String(current.tenantId) === userId;
  const isOwner =
    String(current.ownerId) === userId || (current.agentId && String(current.agentId) === userId);
  if (action === "withdrawn" && !isTenant)
    return response
      .status(403)
      .json({ error: "Only the buyer or tenant who started the negotiation can withdraw it." });
  const expectedStatus = isTenant ? "counteroffer_received" : "pending";
  if (
    (!isTenant && !isOwner) ||
    (action === "withdrawn"
      ? !activeStatuses.includes(current.status as (typeof activeStatuses)[number])
      : current.status !== expectedStatus)
  )
    return response
      .status(409)
      .json({ error: "This negotiation cannot be changed by your account in its current status." });
  const recipientId = isTenant
    ? String(current.agentId ?? current.ownerId)
    : String(current.tenantId);
  const updated = await Negotiation.findOneAndUpdate(
    {
      _id: id,
      ...(action === "withdrawn"
        ? { status: { $in: activeStatuses } }
        : { status: expectedStatus }),
      ...(isTenant ? { tenantId: userId } : { $or: [{ ownerId: userId }, { agentId: userId }] }),
    },
    {
      $set: { status: action },
      $unset: { activePairKey: 1 },
      $push: { offerHistory: { action, actorId: userId, recipientId, createdAt: new Date() } },
    },
    { new: true },
  );
  if (!updated)
    return response
      .status(409)
      .json({ error: "Another response was submitted. Refresh and try again." });
  const type =
    action === "accepted" ? "accepted" : action === "rejected" ? "rejected" : "withdrawn";
  const message =
    action === "accepted"
      ? "An offer was accepted. This does not create a lease, sale, or payment."
      : action === "rejected"
        ? "An offer was rejected."
        : "A negotiation was withdrawn.";
  await notify(recipientId, updated._id, type, message);
  return response.json({
    negotiation: await populateNegotiation(Negotiation.findById(updated._id)),
  });
}

negotiationRouter.post(
  "/:id/accept",
  withRoute((request, response) => decide(request, response, "accepted")),
);
negotiationRouter.post(
  "/:id/reject",
  withRoute((request, response) => decide(request, response, "rejected")),
);
negotiationRouter.post(
  "/:id/withdraw",
  withRoute((request, response) => decide(request, response, "withdrawn")),
);
