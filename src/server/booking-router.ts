import { Router } from "express";
import { z } from "zod";
import { authenticate, type AuthenticatedRequest } from "./auth-router.ts";
import { Booking, ChatSession, PropertyModel } from "./models.ts";
import { recordConciergeEvent } from "./concierge-analytics.ts";

const router = Router();
const bookingId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid booking ID.");
const createBooking = z
  .object({
    propertyId: z.string().min(1).max(120),
    bookingType: z.enum(["viewing", "consultation"]),
    bookingDate: z.string().datetime(),
    note: z.string().trim().max(2000).optional(),
    conciergeSessionId: z.string().regex(/^[a-f\d]{24}$/i).optional(),
  })
  .strict();

function userId(request: AuthenticatedRequest) {
  if (!request.authUser) throw new Error("Sign in to continue.");
  return request.authUser.id;
}

async function propertyId(value: string) {
  const clauses: Record<string, unknown>[] = [{ legacyId: value }, { sourceListingId: value }];
  if (/^[a-f\d]{24}$/i.test(value)) clauses.push({ _id: value });
  return PropertyModel.findOne({ $or: clauses, status: { $in: ["published", "active"] } }).select(
    "_id",
  );
}

router.post("/", authenticate, async (request, response, next) => {
  try {
    const body = createBooking.parse(request.body);
    const property = await propertyId(body.propertyId);
    if (!property) return response.status(404).json({ error: "Property not found." });
    const user = userId(request as AuthenticatedRequest);
    if (body.conciergeSessionId && !await ChatSession.exists({
      _id: body.conciergeSessionId, userId: user, "context.concierge": true,
      "context.recommendedIds": String(property._id), expiresAt: { $gt: new Date() },
    })) return response.status(400).json({ error: "Concierge conversation not found." });
    const date = new Date(body.bookingDate);
    if (date.getTime() <= Date.now())
      return response.status(400).json({ error: "Choose a future booking time." });
    const booking = await Booking.create({
      userId: user,
      propertyId: property._id,
      bookingType: body.bookingType,
      bookingDate: date,
      amount: 0,
      currency: "USD",
      paymentStatus: "not_required",
      bookingStatus: "requested",
      ...(body.note ? { note: body.note } : {}),
    });
    if (body.conciergeSessionId) await recordConciergeEvent("enquiry", {
      sessionId: body.conciergeSessionId, propertyId: property._id,
    });
    return response.status(201).json({ booking });
  } catch (error) {
    return next(error);
  }
});

router.get("/my-bookings", authenticate, async (request, response, next) => {
  try {
    const bookings = await Booking.find({ userId: userId(request as AuthenticatedRequest) })
      .sort({ bookingDate: -1 })
      .populate("propertyId", "title address city state images")
      .lean();
    return response.json({ bookings });
  } catch (error) {
    return next(error);
  }
});

router.get("/:id", authenticate, async (request, response, next) => {
  try {
    const id = bookingId.parse(request.params["id"]);
    const booking = await Booking.findOne({
      _id: id,
      userId: userId(request as AuthenticatedRequest),
    })
      .populate("propertyId", "title address city state images")
      .lean();
    return booking
      ? response.json({ booking })
      : response.status(404).json({ error: "Booking not found." });
  } catch (error) {
    return next(error);
  }
});

router.put("/:id/cancel", authenticate, async (request, response, next) => {
  try {
    const id = bookingId.parse(request.params["id"]);
    const booking = await Booking.findOneAndUpdate(
      {
        _id: id,
        userId: userId(request as AuthenticatedRequest),
        bookingStatus: { $ne: "cancelled" },
      },
      { $set: { bookingStatus: "cancelled" } },
      { new: true },
    );
    return booking
      ? response.json({ booking })
      : response.status(404).json({ error: "Booking not found." });
  } catch (error) {
    return next(error);
  }
});

export const bookingRouter = router;
