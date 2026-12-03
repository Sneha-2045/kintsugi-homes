import mongoose from "mongoose";
import { Membership, Payment, User } from "./models.ts";

type MembershipPayment = {
  _id: unknown;
  userId?: mongoose.Types.ObjectId;
  customerEmail?: string;
  plan: "monthly" | "yearly";
  stripeSubscriptionId?: string;
};

export async function activateMembershipForPayment(payment: MembershipPayment) {
  const userId =
    payment.userId ??
    (payment.customerEmail
      ? (await User.findOne({ email: payment.customerEmail.toLowerCase() }).select("_id"))?._id
      : undefined);
  if (!userId) return;

  if (!payment.userId) {
    await Payment.updateOne(
      { _id: payment._id, userId: { $exists: false } },
      { $set: { userId, customerEmail: payment.customerEmail?.toLowerCase() } },
    );
  }

  await Membership.findOneAndUpdate(
    { userId },
    {
      $set: {
        plan: payment.plan,
        status: "active",
        stripeSubscriptionId: payment.stripeSubscriptionId,
        activatedAt: new Date(),
        lastPaymentId: payment._id,
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );
}

export async function claimGuestMembership(email: string, userId: mongoose.Types.ObjectId) {
  const normalizedEmail = email.trim().toLowerCase();
  const payment = await Payment.findOneAndUpdate(
    {
      userId: { $exists: false },
      customerEmail: normalizedEmail,
      kind: "membership",
      status: "succeeded",
    },
    { $set: { userId } },
    { sort: { paidAt: -1, createdAt: -1 }, new: true },
  );
  if (payment) {
    await activateMembershipForPayment(payment.toObject() as MembershipPayment);
  }
}
