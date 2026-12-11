import { Router, type Request, type Response } from "express";
import mongoose from "mongoose";
import Stripe from "stripe";
import { authenticate, type AuthenticatedRequest } from "./auth-router.ts";
import { Payment, StripeWebhookEvent, User } from "./models.ts";
import { activateMembershipForPayment } from "./membership-service.ts";

const router = Router();

const plans = {
  monthly: { label: "Rylestate Member — Monthly", amount: 900, interval: "month" as const },
  yearly: { label: "Rylestate Member — Yearly", amount: 9000, interval: "year" as const },
} as const;

type PlanId = keyof typeof plans;

class StripeRouteError extends Error {
  readonly expose = true;

  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

function stripeClient() {
  const key = process.env["STRIPE_SECRET_KEY"];
  if (!key) throw new StripeRouteError(503, "Payments are not configured yet.");
  return new Stripe(key);
}

function applicationUrl() {
  const value = process.env["CLIENT_URL"];
  if (!value) throw new StripeRouteError(503, "Payments are not configured yet.");
  return new URL(value).origin;
}

function selectedPlan(value: unknown): PlanId {
  if (value === "monthly" || value === "yearly") return value;
  throw new StripeRouteError(400, "Choose a valid membership plan.");
}

function requireSameOrigin(request: Request) {
  const origin = request.get("origin");
  if (!origin || origin !== applicationUrl())
    throw new StripeRouteError(403, "Request origin is not allowed.");
}

function authenticatedUser(request: Request) {
  const user = (request as AuthenticatedRequest).authUser;
  if (!user) throw new StripeRouteError(401, "Sign in to continue.");
  return user;
}

async function markSucceeded(
  paymentId: string,
  values: {
    paymentIntentId?: string;
    sessionId?: string;
    subscriptionId?: string;
    transactionId?: string;
    customerEmail?: string;
    amount?: number;
  },
) {
  const payment = await Payment.findByIdAndUpdate(
    { _id: paymentId, status: { $ne: "succeeded" } },
    {
      $set: {
        status: "succeeded",
        paidAt: new Date(),
        ...(values.amount != null ? { amount: values.amount } : {}),
        ...(values.paymentIntentId ? { stripePaymentIntentId: values.paymentIntentId } : {}),
        ...(values.sessionId ? { stripeCheckoutSessionId: values.sessionId } : {}),
        ...(values.subscriptionId ? { stripeSubscriptionId: values.subscriptionId } : {}),
        ...(values.transactionId ? { transactionId: values.transactionId } : {}),
        ...(values.customerEmail ? { customerEmail: values.customerEmail.toLowerCase() } : {}),
      },
      $unset: { failureMessage: 1 },
    },
    { new: true },
  );
  if (!payment) {
    await Payment.updateOne(
      { _id: paymentId },
      {
        $set: {
          ...(values.paymentIntentId ? { stripePaymentIntentId: values.paymentIntentId } : {}),
          ...(values.sessionId ? { stripeCheckoutSessionId: values.sessionId } : {}),
          ...(values.subscriptionId ? { stripeSubscriptionId: values.subscriptionId } : {}),
          ...(values.transactionId ? { transactionId: values.transactionId } : {}),
          ...(values.customerEmail ? { customerEmail: values.customerEmail.toLowerCase() } : {}),
          ...(values.amount != null ? { amount: values.amount } : {}),
        },
      },
    );
    return;
  }
  if (payment.kind !== "service") await activateMembershipForPayment(
    payment as unknown as {
      userId?: mongoose.Types.ObjectId;
      customerEmail?: string;
      plan: PlanId;
      _id: unknown;
      stripeSubscriptionId?: string;
    },
  );
}

async function agentServicesPrice(stripe: Stripe) {
  const lookupKey = "rylestate-professional-agent-services-custom-amount";
  const existing = await stripe.prices.list({ lookup_keys: [lookupKey], active: true, limit: 1 });
  if (existing.data[0]) return existing.data[0].id;
  const price = await stripe.prices.create({
    currency: "usd",
    lookup_key: lookupKey,
    product_data: { name: "Rylestate Professional Agent Services" },
    custom_unit_amount: { enabled: true, minimum: 50 },
  });
  return price.id;
}

router.post("/create-agent-services-checkout-session", async (request, response) => {
  requireSameOrigin(request);
  const stripe = stripeClient();
  const payment = await Payment.create({
    kind: "service",
    plan: "professional_agent_services",
    amount: 0,
    currency: "USD",
    status: "pending",
  });
  try {
    const priceId = await agentServicesPrice(stripe);
    const session = await stripe.checkout.sessions.create(
      {
        mode: "payment",
        submit_type: "pay",
        customer_creation: "always",
        client_reference_id: String(payment._id),
        metadata: {
          paymentId: String(payment._id),
          plan: "professional_agent_services",
          kind: "service",
        },
        payment_intent_data: {
          metadata: {
            paymentId: String(payment._id),
            plan: "professional_agent_services",
            kind: "service",
          },
        },
        line_items: [{ price: priceId, quantity: 1 }],
        success_url: `${applicationUrl()}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${applicationUrl()}/payment/cancelled?payment_id=${payment._id}`,
      },
      { idempotencyKey: `agent-services-checkout-${payment._id}` },
    );
    await Payment.updateOne({ _id: payment._id }, { $set: { stripeCheckoutSessionId: session.id } });
    return response.status(201).json({ id: session.id, url: session.url });
  } catch (error) {
    await Payment.updateOne(
      { _id: payment._id },
      {
        $set: {
          status: "failed",
          failureMessage:
            error instanceof Error ? error.message.slice(0, 1000) : "Could not start checkout.",
        },
      },
    );
    throw error;
  }
});

router.post("/create-checkout-session", authenticate, async (request, response) => {
  requireSameOrigin(request);
  const user = authenticatedUser(request);
  const planId = selectedPlan(request.body?.plan);
  const plan = plans[planId];
  const stripe = stripeClient();
  const existing = await Payment.findOne({
    userId: user.id,
    plan: planId,
    status: "pending",
    stripeCheckoutSessionId: { $exists: true },
    createdAt: { $gte: new Date(Date.now() - 30 * 60 * 1000) },
  }).sort({ createdAt: -1 });
  if (existing?.stripeCheckoutSessionId) {
    const existingSession = await stripe.checkout.sessions.retrieve(
      existing.stripeCheckoutSessionId,
    );
    if (existingSession.status === "open" && existingSession.url)
      return response.json({ id: existingSession.id, url: existingSession.url });
    await Payment.updateOne(
      { _id: existing._id, status: "pending" },
      { $set: { status: "cancelled" } },
    );
  }
  const payment = await Payment.create({
    userId: user.id,
    plan: planId,
    amount: plan.amount,
    currency: "USD",
    status: "pending",
  });
  const session = await stripe.checkout.sessions.create(
    {
      mode: "subscription",
      customer_email: user.email,
      client_reference_id: String(payment._id),
      metadata: { paymentId: String(payment._id), userId: user.id, plan: planId },
      subscription_data: {
        metadata: { paymentId: String(payment._id), userId: user.id, plan: planId },
      },
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            product_data: { name: plan.label },
            unit_amount: plan.amount,
            recurring: { interval: plan.interval },
          },
        },
      ],
      success_url: `${applicationUrl()}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${applicationUrl()}/payment/cancelled?payment_id=${payment._id}`,
    },
    { idempotencyKey: `membership-checkout-${payment._id}` },
  );
  await Payment.updateOne({ _id: payment._id }, { $set: { stripeCheckoutSessionId: session.id } });
  return response.status(201).json({ id: session.id, url: session.url });
});

router.post("/create-guest-checkout-session", async (request, response) => {
  requireSameOrigin(request);
  const planId = selectedPlan(request.body?.plan);
  const plan = plans[planId];
  const payment = await Payment.create({
    plan: planId,
    kind: "membership",
    amount: plan.amount,
    currency: "USD",
    status: "pending",
  });

  try {
    const session = await stripeClient().checkout.sessions.create(
      {
        mode: "subscription",
        client_reference_id: String(payment._id),
        metadata: { paymentId: String(payment._id), plan: planId, guest: "true" },
        subscription_data: { metadata: { paymentId: String(payment._id), plan: planId } },
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: "usd",
              product_data: { name: plan.label },
              unit_amount: plan.amount,
              recurring: { interval: plan.interval },
            },
          },
        ],
        success_url: `${applicationUrl()}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${applicationUrl()}/payment/cancelled?payment_id=${payment._id}`,
      },
      { idempotencyKey: `guest-membership-checkout-${payment._id}` },
    );

    await Payment.updateOne(
      { _id: payment._id },
      { $set: { stripeCheckoutSessionId: session.id } },
    );
    return response.status(201).json({ id: session.id, url: session.url });
  } catch (error) {
    await Payment.updateOne(
      { _id: payment._id, status: "pending" },
      { $set: { status: "failed" } },
    );
    if (error instanceof StripeRouteError) throw error;
    const stripeError = error as {
      type?: string;
      code?: string;
      statusCode?: number;
      requestId?: string;
    };
    console.error("[Stripe] guest checkout session creation failed", {
      type: stripeError?.type,
      code: stripeError?.code,
      statusCode: stripeError?.statusCode,
      requestId: stripeError?.requestId,
    });
    throw new StripeRouteError(502, "Secure checkout could not be started. Please try again.");
  }
});

router.post("/create-payment-intent", authenticate, async (request, response) => {
  requireSameOrigin(request);
  const user = authenticatedUser(request);
  const planId = selectedPlan(request.body?.plan);
  const plan = plans[planId];
  const payment = await Payment.create({
    userId: user.id,
    plan: planId,
    amount: plan.amount,
    currency: "USD",
  });
  const intent = await stripeClient().paymentIntents.create(
    {
      amount: plan.amount,
      currency: "usd",
      automatic_payment_methods: { enabled: true },
      metadata: { paymentId: String(payment._id), userId: user.id, plan: planId },
    },
    { idempotencyKey: `membership-intent-${payment._id}` },
  );
  await Payment.updateOne({ _id: payment._id }, { $set: { stripePaymentIntentId: intent.id } });
  return response
    .status(201)
    .json({ paymentId: String(payment._id), clientSecret: intent.client_secret });
});

router.get("/payment-status/:id", async (request, response) => {
  const id = request.params["id"];
  const payment = await Payment.findOne({
    stripeCheckoutSessionId: id,
  }).select(
    "userId kind plan amount currency status stripeCheckoutSessionId stripePaymentIntentId paidAt failureMessage",
  );
  if (!payment) throw new StripeRouteError(404, "Payment not found.");
  return response.json({
    payment,
    requiresAccount: payment.status === "succeeded" && !payment.userId,
  });
});

export async function stripeWebhook(request: Request, response: Response) {
  const signature = request.get("stripe-signature");
  const secret = process.env["STRIPE_WEBHOOK_SECRET"];
  if (!signature || !secret)
    return response.status(400).send("Webhook signature verification failed.");
  let event: Stripe.Event;
  try {
    event = stripeClient().webhooks.constructEvent(request.body, signature, secret);
  } catch {
    return response.status(400).send("Webhook signature verification failed.");
  }
  try {
    await StripeWebhookEvent.create({ stripeEventId: event.id, type: event.type });
  } catch (error: unknown) {
    if ((error as { code?: number }).code === 11000)
      return response.status(200).json({ received: true });
    throw error;
  }
  const object = event.data.object;
  if (event.type === "payment_intent.succeeded") {
    const intent = object as Stripe.PaymentIntent;
    const paymentId = intent.metadata["paymentId"];
    const transactionId =
      typeof intent.latest_charge === "string" ? intent.latest_charge : undefined;
    if (paymentId)
      await markSucceeded(paymentId, {
        paymentIntentId: intent.id,
        ...(transactionId ? { transactionId } : {}),
      });
  } else if (event.type === "payment_intent.payment_failed") {
    const intent = object as Stripe.PaymentIntent;
    await Payment.updateOne(
      { $or: [{ stripePaymentIntentId: intent.id }, { _id: intent.metadata["paymentId"] }] },
      {
        $set: {
          status: "failed",
          failureMessage: intent.last_payment_error?.message?.slice(0, 1000),
        },
      },
    );
  } else if (event.type === "checkout.session.completed") {
    const session = object as Stripe.Checkout.Session;
    const paymentId = session.client_reference_id ?? session.metadata?.["paymentId"];
    const subscriptionId =
      typeof session.subscription === "string" ? session.subscription : undefined;
    if (paymentId && session.payment_status === "paid")
      await markSucceeded(paymentId, {
        sessionId: session.id,
        customerEmail: session.customer_details?.email ?? session.customer_email ?? undefined,
        amount: session.amount_total ?? undefined,
        ...(subscriptionId ? { subscriptionId } : {}),
      });
  } else if (event.type === "checkout.session.expired") {
    const session = object as Stripe.Checkout.Session;
    await Payment.updateOne(
      { stripeCheckoutSessionId: session.id, status: { $in: ["pending", "processing"] } },
      { $set: { status: "cancelled" } },
    );
  } else if (event.type === "charge.refunded") {
    const charge = object as Stripe.Charge;
    if (typeof charge.payment_intent === "string")
      await Payment.updateOne(
        { stripePaymentIntentId: charge.payment_intent },
        { $set: { status: "refunded", refundedAt: new Date(), transactionId: charge.id } },
      );
  }
  return response.status(200).json({ received: true });
}

export const stripeRouter = router;
