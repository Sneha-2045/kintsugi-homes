import mongoose, { Schema, type InferSchemaType } from "mongoose";

const { ObjectId, Mixed } = Schema.Types;
const model = <T>(name: string, schema: Schema<T>) =>
  (mongoose.models[name] as mongoose.Model<T> | undefined) ?? mongoose.model<T>(name, schema);

const imageSchema = new Schema(
  {
    url: { type: String, required: true, trim: true },
    storageKey: { type: String, trim: true },
    altText: { type: String, trim: true, maxlength: 500 },
    sortOrder: { type: Number, min: 0, default: 0 },
    width: { type: Number, min: 0 },
    height: { type: Number, min: 0 },
  },
  { _id: true },
);

const geocodingSchema = new Schema(
  {
    status: { type: String, enum: ["pending", "geocoded", "failed"], index: true },
    provider: { type: String, trim: true },
    precision: { type: String, trim: true },
    addressKey: { type: String, trim: true, index: true },
    attemptedAt: { type: Date },
    error: { type: String, trim: true, maxlength: 300 },
  },
  { _id: false },
);

const propertySchema = new Schema(
  {
    source: {
      type: String,
      enum: ["admin", "auction", "automation", "repliers", "rentcast", "apify", "import"],
      required: true,
    },
    sourceListingId: { type: String, required: true, trim: true },
    legacyId: { type: String, trim: true, index: true },
    sourceUrl: { type: String, trim: true },
    sourceCreatedAt: { type: Date },
    sourceUpdatedAt: { type: Date },
    syncedAt: { type: Date, index: true },
    title: { type: String, required: true, trim: true, maxlength: 500 },
    price: { type: Number, min: 0 },
    currency: { type: String, required: true, default: "USD", uppercase: true, maxlength: 3 },
    country: { type: String, required: true, default: "United States", index: true },
    state: { type: String, trim: true, index: true },
    prefecture: { type: String, trim: true, index: true },
    city: { type: String, trim: true, index: true },
    address: { type: String, trim: true },
    postalCode: { type: String, trim: true },
    location: { type: String, trim: true },
    latitude: { type: Number, min: -90, max: 90 },
    longitude: { type: Number, min: -180, max: 180 },
    geoPoint: {
      type: { type: String, enum: ["Point"] },
      coordinates: {
        type: [Number],
        validate: (coordinates: number[]) => coordinates.length === 2,
      },
    },
    geocoding: { type: geocodingSchema },
    propertyType: { type: String, trim: true },
    foreclosureStatus: { type: String, trim: true, index: true },
    listingType: { type: String, enum: ["sale", "rent", "auction", "unknown"], default: "unknown" },
    bedrooms: { type: Number, min: 0 },
    bathrooms: { type: Number, min: 0 },
    landArea: { type: Number, min: 0 },
    buildingArea: { type: Number, min: 0 },
    yearBuilt: { type: Number, min: 0 },
    description: { type: String, maxlength: 30000 },
    features: { type: [String], default: [] },
    nearbyPlaces: { type: [String], default: [] },
    images: { type: [imageSchema], default: [] },
    status: {
      type: String,
      enum: ["draft", "published", "active", "pending", "sold", "inactive"],
      default: "published",
      index: true,
    },
    auctionDate: { type: Date, index: true },
    lastCheckedAt: { type: Date },
    createdBy: { type: ObjectId, ref: "User" },
    ownerId: { type: ObjectId, ref: "User", index: true },
    agentId: { type: ObjectId, ref: "User", index: true },
    metadata: { type: Mixed, default: {} },
  },
  { timestamps: true, collection: "properties", strict: true },
);
propertySchema.index({ source: 1, sourceListingId: 1 }, { unique: true });
propertySchema.index({ country: 1, currency: 1, listingType: 1, status: 1, price: 1 });
propertySchema.index({ status: 1, country: 1, createdAt: -1 });
propertySchema.index(
  { status: 1, country: 1, state: 1, city: 1, price: 1 },
  { collation: { locale: "en", strength: 2 } },
);
propertySchema.index(
  { propertyType: 1, bedrooms: 1, price: 1 },
  { collation: { locale: "en", strength: 2 } },
);
propertySchema.index({ postalCode: 1, status: 1, price: 1 });
propertySchema.index({ geoPoint: "2dsphere" }, { sparse: true });
propertySchema.index({ country: 1, status: 1, longitude: 1, latitude: 1 });
propertySchema.index({ country: 1, status: 1, "geocoding.status": 1, _id: 1 });
propertySchema.index({ country: 1, status: 1, _id: 1 });
propertySchema.index({ auctionDate: 1, status: 1 });
propertySchema.index({
  title: "text",
  address: "text",
  city: "text",
  state: "text",
  description: "text",
});

const userSchema = new Schema(
  {
    legacyAuthId: { type: String, unique: true, sparse: true, index: true },
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
    phone: { type: String, trim: true, maxlength: 40 },
    passwordHash: { type: String, select: false },
    displayName: { type: String, trim: true, maxlength: 160 },
    accountType: {
      type: String,
      enum: ["buyer", "seller", "tenant", "landlord"],
      default: "buyer",
    },
    profileImage: { type: String, trim: true, maxlength: 2000 },
    termsAcceptedAt: { type: Date },
    roles: { type: [String], enum: ["admin", "moderator", "user"], default: ["user"] },
    emailVerifiedAt: { type: Date },
    disabledAt: { type: Date },
    authMetadata: { type: Mixed, default: {} },
  },
  { timestamps: true, collection: "users" },
);
userSchema.index({ email: 1 }, { unique: true });

const refreshSessionSchema = new Schema(
  {
    userId: { type: ObjectId, ref: "User", required: true, index: true },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
    revokedAt: { type: Date },
    userAgent: { type: String, maxlength: 1000 },
    ipHash: { type: String, maxlength: 128 },
  },
  { timestamps: true, collection: "authSessions" },
);
refreshSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const passwordResetSchema = new Schema(
  {
    userId: { type: ObjectId, ref: "User", required: true, index: true },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
    usedAt: { type: Date },
  },
  { timestamps: true, collection: "passwordResetTokens" },
);
passwordResetSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const emailVerificationSchema = new Schema(
  {
    userId: { type: ObjectId, ref: "User", required: true, index: true },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
    usedAt: { type: Date },
  },
  { timestamps: true, collection: "emailVerificationTokens" },
);
emailVerificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const savedSearchSchema = new Schema(
  {
    userId: { type: ObjectId, ref: "User", required: true },
    legacyId: { type: String, index: true },
    name: { type: String, required: true, trim: true, minlength: 1, maxlength: 80 },
    filters: { type: Mixed, required: true, default: {} },
    criteriaHash: { type: String, required: true, match: /^[a-f0-9]{64}$/ },
    alertsEnabled: { type: Boolean, default: false },
    alertFrequency: { type: String, enum: ["disabled", "daily", "weekly"], default: "disabled" },
    lastCheckedAt: { type: Date },
    lastMatchCount: { type: Number, min: 0 },
    matchCountCheckedAt: { type: Date },
    lastNotificationAt: { type: Date },
  },
  { timestamps: true, collection: "savedSearches" },
);
savedSearchSchema.index({ userId: 1, criteriaHash: 1 }, { unique: true });
savedSearchSchema.index(
  { alertFrequency: 1, lastCheckedAt: 1 },
  { partialFilterExpression: { alertsEnabled: true } },
);

const savedCalculationSchema = new Schema(
  {
    userId: { type: ObjectId, ref: "User", required: true, index: true },
    calculatorType: {
      type: String,
      enum: [
        "rental-yield-calculator",
        "property-roi-calculator",
        "mortgage-calculator",
        "rental-affordability-calculator",
        "investment-cash-flow-calculator",
        "property-comparison",
      ],
      required: true,
    },
    name: { type: String, required: true, trim: true, minlength: 1, maxlength: 80 },
    inputs: { type: Mixed, required: true },
    currency: { type: String, required: true, match: /^[A-Z]{3}$/ },
  },
  { timestamps: true, collection: "savedCalculations", strict: true },
);
savedCalculationSchema.index({ userId: 1, calculatorType: 1, updatedAt: -1 });
export const SavedCalculation = model("SavedCalculation", savedCalculationSchema);

const savedSearchMatchSchema = new Schema(
  {
    savedSearchId: { type: ObjectId, ref: "SavedSearch", required: true },
    source: { type: String, required: true },
    listingId: { type: String, required: true },
    listingState: { type: Mixed, default: {} },
    firstSeenAt: { type: Date, default: Date.now },
    lastSeenAt: { type: Date, default: Date.now },
  },
  { timestamps: true, collection: "savedSearchMatches" },
);
savedSearchMatchSchema.index({ savedSearchId: 1, source: 1, listingId: 1 }, { unique: true });

const savedSearchEventSchema = new Schema(
  {
    savedSearchId: { type: ObjectId, ref: "SavedSearch", required: true },
    source: { type: String, required: true },
    listingId: { type: String, required: true },
    eventType: {
      type: String,
      enum: ["new", "price_changed", "status_changed", "auction_changed"],
      required: true,
    },
    eventKey: { type: String, required: true, unique: true },
    previousValue: { type: Mixed },
    currentValue: { type: Mixed },
    sentAt: { type: Date },
  },
  { timestamps: true, collection: "savedSearchEvents" },
);
savedSearchEventSchema.index({ createdAt: 1 }, { partialFilterExpression: { sentAt: null } });

const issueReportSchema = new Schema(
  {
    legacyId: { type: String, index: true },
    listingId: { type: String, required: true, trim: true, minlength: 1, maxlength: 100 },
    issueType: {
      type: String,
      enum: ["price", "availability", "details", "source", "other"],
      required: true,
    },
    description: { type: String, required: true, trim: true, minlength: 10, maxlength: 2000 },
    contactEmail: { type: String, trim: true, maxlength: 254 },
    userId: { type: ObjectId, ref: "User" },
  },
  { timestamps: true, collection: "listingIssueReports" },
);
issueReportSchema.index({ createdAt: -1 });

const negotiationHistorySchema = new Schema(
  {
    action: {
      type: String,
      enum: ["offer", "counteroffer", "accepted", "rejected", "withdrawn", "expired"],
      required: true,
    },
    amount: { type: Number, min: 0 },
    actorId: { type: ObjectId, ref: "User", required: true },
    recipientId: { type: ObjectId, ref: "User" },
    message: { type: String, trim: true, maxlength: 2000 },
    createdAt: { type: Date, default: Date.now, required: true },
  },
  { _id: true },
);
const negotiationMessageSchema = new Schema(
  {
    senderId: { type: ObjectId, ref: "User", required: true },
    recipientId: { type: ObjectId, ref: "User", required: true },
    body: { type: String, required: true, trim: true, maxlength: 2000 },
    createdAt: { type: Date, default: Date.now, required: true },
  },
  { _id: true },
);
const negotiationSchema = new Schema(
  {
    negotiationId: { type: String, required: true, unique: true, index: true },
    propertyId: { type: ObjectId, ref: "Property", required: true, index: true },
    tenantId: { type: ObjectId, ref: "User", required: true, index: true },
    ownerId: { type: ObjectId, ref: "User", required: true, index: true },
    agentId: { type: ObjectId, ref: "User" },
    respondentId: { type: ObjectId, ref: "User", required: true, index: true },
    propertyAddress: { type: String, trim: true, maxlength: 1000 },
    askingPrice: { type: Number, min: 0 },
    offerPrice: { type: Number, min: 0 },
    fullName: { type: String, trim: true, maxlength: 160 },
    email: { type: String, trim: true, lowercase: true, maxlength: 254 },
    phone: { type: String, trim: true, maxlength: 40 },
    financingMethod: { type: String, enum: ["Cash", "Mortgage", "Other"], default: "Other" },
    preferredClosingDate: { type: Date },
    message: { type: String, trim: true, maxlength: 2000 },
    originalListingPrice: { type: Number, required: true, min: 0 },
    currentOffer: { type: Number, required: true, min: 0 },
    counterOfferPrice: { type: Number, min: 0 },
    negotiationType: { type: String, enum: ["rent", "sale"], required: true },
    messages: { type: [negotiationMessageSchema], default: [] },
    offerHistory: { type: [negotiationHistorySchema], default: [] },
    status: {
      type: String,
      enum: ["pending", "counteroffer_received", "accepted", "rejected", "withdrawn", "expired"],
      default: "pending",
      index: true,
    },
    activePairKey: { type: String, sparse: true, unique: true },
    expiresAt: { type: Date, required: true, index: true },
  },
  { timestamps: true, collection: "negotiations", strict: true },
);
negotiationSchema.index({ tenantId: 1, updatedAt: -1 });
negotiationSchema.index({ respondentId: 1, updatedAt: -1 });

const tenantLocationSchema = new Schema(
  {
    country: { type: String, required: true, trim: true, maxlength: 120 },
    state: { type: String, trim: true, maxlength: 120 },
    city: { type: String, trim: true, maxlength: 120 },
    neighborhoods: { type: [String], default: [] },
  },
  { _id: false },
);
const tenantProfileSchema = new Schema(
  {
    tenantId: { type: ObjectId, ref: "User", required: true, unique: true, index: true },
    fullName: { type: String, required: true, trim: true, maxlength: 160 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    phone: { type: String, trim: true, maxlength: 40 },
    communication: { type: String, enum: ["whatsapp", "email", "both"], default: "email" },
    contactConsent: { type: Boolean, default: false, required: true },
    locations: { type: [tenantLocationSchema], default: [] },
    propertyTypes: { type: [String], default: [] },
    minBudget: { type: Number, min: 0, required: true },
    maxBudget: { type: Number, min: 0, required: true },
    currency: { type: String, default: "USD", uppercase: true, minlength: 3, maxlength: 3 },
    bedrooms: { type: Number, min: 0 },
    bathrooms: { type: Number, min: 0 },
    minSize: { type: Number, min: 0 },
    preferences: { type: [String], default: [] },
    lifestyle: { type: [String], default: [] },
    moveIn: {
      type: String,
      enum: ["immediately", "15_days", "30_days", "2_3_months", "flexible"],
      default: "flexible",
    },
    flexibleBudget: { type: Boolean, default: false },
    rawRequirements: { type: String, maxlength: 4000 },
    understanding: { type: Mixed },
    active: { type: Boolean, default: true, index: true },
    lastMatchedAt: { type: Date },
  },
  { timestamps: true, collection: "tenantProfiles", strict: true },
);
tenantProfileSchema.index({ active: 1, "locations.city": 1, maxBudget: 1 });
const tenantMatchItemSchema = new Schema(
  {
    propertyId: { type: ObjectId, ref: "Property", required: true },
    score: { type: Number, required: true, min: 0, max: 100 },
    reasons: { type: [String], default: [] },
    missingPreferences: { type: [String], default: [] },
    compromises: { type: [String], default: [] },
    reviewedAt: { type: Date },
    reviewStatus: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    tenantResponse: { type: String, enum: ["interested", "rejected", "too_expensive"] },
    respondedAt: { type: Date },
  },
  { _id: false },
);
const tenantMatchSchema = new Schema(
  {
    tenantId: { type: ObjectId, ref: "User", required: true, index: true },
    profileId: { type: ObjectId, ref: "TenantProfile", required: true, index: true },
    status: {
      type: String,
      enum: ["pending", "complete", "failed"],
      default: "pending",
      index: true,
    },
    results: { type: [tenantMatchItemSchema], default: [] },
    error: { type: String, maxlength: 1000 },
    startedBy: { type: ObjectId, ref: "User", required: true },
    completedAt: { type: Date },
  },
  { timestamps: true, collection: "tenantMatches", strict: true },
);
tenantMatchSchema.index({ tenantId: 1, createdAt: -1 });
const tenantCommunicationSchema = new Schema(
  {
    tenantId: { type: ObjectId, ref: "User", required: true, index: true },
    matchId: { type: ObjectId, ref: "TenantMatch", required: true, index: true },
    channel: { type: String, enum: ["whatsapp", "email"], required: true },
    status: { type: String, enum: ["sent", "failed", "blocked", "unconfigured"], required: true },
    recipientMasked: { type: String, maxlength: 254 },
    messageId: { type: String, maxlength: 200 },
    error: { type: String, maxlength: 1000 },
    attemptedBy: { type: ObjectId, ref: "User", required: true },
  },
  { timestamps: true, collection: "tenantCommunications", strict: true },
);
tenantCommunicationSchema.index({ tenantId: 1, createdAt: -1 });

const notificationSchema = new Schema(
  {
    userId: { type: ObjectId, ref: "User", required: true, index: true },
    negotiationId: { type: ObjectId, ref: "Negotiation", required: true, index: true },
    type: {
      type: String,
      enum: [
        "negotiation_request",
        "new_offer",
        "counteroffer",
        "accepted",
        "rejected",
        "withdrawn",
        "expired",
      ],
      required: true,
    },
    message: { type: String, required: true, maxlength: 300 },
    readAt: { type: Date },
  },
  { timestamps: true, collection: "notifications", strict: true },
);
notificationSchema.index({ userId: 1, readAt: 1, createdAt: -1 });

const rewardAccountSchema = new Schema(
  {
    userId: { type: ObjectId, ref: "User", required: true, unique: true },
    points: { type: Number, min: 0, default: 0, required: true },
  },
  { timestamps: true, collection: "rentRewardAccounts" },
);
const rewardTransactionSchema = new Schema(
  {
    userId: { type: ObjectId, ref: "User", required: true, index: true },
    kind: { type: String, enum: ["earned", "redeemed"], required: true },
    points: { type: Number, min: 1, required: true },
    description: { type: String, required: true, maxlength: 300 },
    paymentReference: { type: String, sparse: true, unique: true },
    rewardName: { type: String, maxlength: 100 },
  },
  { timestamps: true, collection: "rentRewardTransactions" },
);
rewardTransactionSchema.index({ userId: 1, createdAt: -1 });

const careerApplicationSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    phone: { type: String, required: true, trim: true, minlength: 7, maxlength: 40 },
    position: { type: String, required: true, trim: true, maxlength: 120 },
    resume: { type: Schema.Types.Buffer, required: true, select: false },
    resumeContentType: { type: String, required: true, enum: ["application/pdf"] },
    resumeFilename: { type: String, required: true, maxlength: 180 },
    linkedinUrl: { type: String, trim: true, maxlength: 500 },
    introduction: { type: String, required: true, trim: true, minlength: 20, maxlength: 2000 },
    status: { type: String, enum: ["new", "reviewed", "archived"], default: "new", index: true },
  },
  { timestamps: true, collection: "careerApplications", strict: true },
);
careerApplicationSchema.index({ createdAt: -1 });

const favoriteSchema = new Schema(
  {
    userId: { type: ObjectId, ref: "User", required: true },
    propertyId: { type: ObjectId, ref: "Property", required: true },
  },
  { timestamps: true, collection: "favorites" },
);
favoriteSchema.index({ userId: 1, propertyId: 1 }, { unique: true });

const preferenceSchema = new Schema(
  {
    userId: { type: ObjectId, ref: "User", required: true, unique: true },
    preferences: { type: Mixed, default: {} },
  },
  { timestamps: true, collection: "userPreferences" },
);

const comparisonSchema = new Schema(
  {
    userId: { type: ObjectId, ref: "User", required: true, unique: true },
    items: { type: [Mixed], default: [] },
    assumptions: { type: Mixed, default: {} },
  },
  { timestamps: true, collection: "propertyComparisons" },
);

const chatSessionSchema = new Schema(
  {
    userId: { type: ObjectId, ref: "User", index: true },
    visitorId: { type: String, index: true },
    title: { type: String, maxlength: 300 },
    currentPropertyId: { type: String, maxlength: 120 },
    context: { type: Mixed, default: {} },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true, collection: "chat_sessions" },
);
chatSessionSchema.index({ userId: 1, updatedAt: -1 });
chatSessionSchema.index({ visitorId: 1, updatedAt: -1 });
chatSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const chatMessageSchema = new Schema(
  {
    sessionId: { type: ObjectId, ref: "ChatSession", required: true, index: true },
    role: { type: String, enum: ["user", "assistant"], required: true },
    content: { type: String, required: true, maxlength: 30000 },
    toolCalls: { type: [String], default: [] },
    metadata: { type: Mixed, default: {} },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true, collection: "chat_messages" },
);
chatMessageSchema.index({ sessionId: 1, createdAt: -1 });
chatMessageSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const chatToolAuditSchema = new Schema(
  {
    sessionId: { type: ObjectId, ref: "ChatSession", index: true },
    userId: { type: ObjectId, ref: "User", index: true },
    toolName: { type: String, required: true, trim: true, maxlength: 100, index: true },
    arguments: { type: Mixed, default: {} },
    status: { type: String, enum: ["succeeded", "failed", "denied"], required: true, index: true },
    result: { type: Mixed },
    error: { type: String, maxlength: 1000 },
    expiresAt: { type: Date, required: true, index: true },
  },
  { timestamps: true, collection: "chatToolAudits", strict: true },
);
chatToolAuditSchema.index({ createdAt: -1 });

const knowledgeBaseSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true, maxlength: 300 },
    category: { type: String, required: true, index: true },
    content: { type: String, required: true, maxlength: 30000 },
    sourceUrl: { type: String, trim: true },
    reviewedAt: { type: Date },
    active: { type: Boolean, default: true, index: true },
  },
  { timestamps: true, collection: "knowledgeBase" },
);
knowledgeBaseSchema.index({ title: "text", content: "text" });

const apiRateLimitSchema = new Schema(
  {
    key: { type: String, required: true },
    windowStart: { type: Date, required: true },
    count: { type: Number, required: true, min: 1 },
    expiresAt: { type: Date, required: true },
  },
  { collection: "apiRateLimits", versionKey: false },
);
apiRateLimitSchema.index({ key: 1, windowStart: 1 }, { unique: true });
apiRateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const searchCacheSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    value: { type: Mixed, required: true },
    expiresAt: { type: Date, required: true },
  },
  { collection: "searchCache", versionKey: false },
);
searchCacheSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const contactInquirySchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 160 },
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
    subject: { type: String, maxlength: 300 },
    message: { type: String, required: true, maxlength: 10000 },
    status: { type: String, enum: ["new", "in_progress", "closed"], default: "new" },
  },
  { timestamps: true, collection: "contactInquiries" },
);

const newsletterSchema = new Schema(
  {
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
    status: { type: String, enum: ["subscribed", "unsubscribed"], default: "subscribed" },
    source: { type: String, maxlength: 200 },
    subscribedAt: { type: Date, default: Date.now },
    unsubscribedAt: { type: Date },
  },
  { timestamps: true, collection: "newsletterSubscriptions" },
);
newsletterSchema.index({ email: 1 }, { unique: true });

const paymentSchema = new Schema(
  {
    userId: { type: ObjectId, ref: "User", index: true },
    customerEmail: { type: String, lowercase: true, trim: true, maxlength: 254, index: true },
    bookingId: { type: ObjectId, ref: "Booking", index: true },
    kind: {
      type: String,
      enum: ["membership", "booking", "service"],
      default: "membership",
      index: true,
    },
    plan: {
      type: String,
      enum: ["monthly", "yearly", "professional_agent_services"],
      required: true,
    },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, required: true, uppercase: true, maxlength: 3 },
    status: {
      type: String,
      enum: ["pending", "processing", "succeeded", "failed", "cancelled", "refunded"],
      default: "pending",
      index: true,
    },
    stripePaymentIntentId: { type: String, unique: true, sparse: true, index: true },
    stripeCheckoutSessionId: { type: String, unique: true, sparse: true, index: true },
    stripeSubscriptionId: { type: String, sparse: true, index: true },
    transactionId: { type: String, sparse: true },
    failureMessage: { type: String, maxlength: 1000 },
    paidAt: { type: Date },
    refundedAt: { type: Date },
  },
  { timestamps: true, collection: "payments", strict: true },
);
paymentSchema.index({ userId: 1, createdAt: -1 });

const bookingSchema = new Schema(
  {
    userId: { type: ObjectId, ref: "User", required: true, index: true },
    propertyId: { type: ObjectId, ref: "Property", required: true, index: true },
    bookingType: { type: String, enum: ["viewing", "consultation"], required: true },
    bookingDate: { type: Date, required: true, index: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, required: true, default: "USD", uppercase: true, maxlength: 3 },
    paymentStatus: {
      type: String,
      enum: ["not_required", "pending", "paid", "failed", "refunded"],
      default: "not_required",
    },
    bookingStatus: {
      type: String,
      enum: ["requested", "confirmed", "cancelled"],
      default: "requested",
      index: true,
    },
    stripePaymentIntentId: { type: String, sparse: true, index: true },
    stripeCheckoutSessionId: { type: String, sparse: true, index: true },
    note: { type: String, trim: true, maxlength: 2000 },
  },
  { timestamps: true, collection: "bookings", strict: true },
);
bookingSchema.index({ userId: 1, bookingDate: -1 });

const membershipSchema = new Schema(
  {
    userId: { type: ObjectId, ref: "User", required: true, unique: true, index: true },
    plan: { type: String, enum: ["monthly", "yearly"], required: true },
    status: { type: String, enum: ["active", "cancelled", "past_due"], required: true },
    stripeSubscriptionId: { type: String, sparse: true, index: true },
    activatedAt: { type: Date, required: true },
    lastPaymentId: { type: ObjectId, ref: "Payment" },
  },
  { timestamps: true, collection: "memberships", strict: true },
);

const stripeWebhookEventSchema = new Schema(
  {
    stripeEventId: { type: String, required: true, unique: true },
    type: { type: String, required: true },
    processedAt: { type: Date, required: true, default: Date.now },
  },
  { timestamps: true, collection: "stripeWebhookEvents", versionKey: false },
);

const syncLogSchema = new Schema(
  {
    source: { type: String, required: true, index: true },
    status: { type: String, enum: ["running", "complete", "failed"], required: true },
    startedAt: { type: Date, default: Date.now },
    finishedAt: { type: Date },
    recordsRead: { type: Number, min: 0, default: 0 },
    recordsWritten: { type: Number, min: 0, default: 0 },
    recordsInserted: { type: Number, min: 0, default: 0 },
    recordsUpdated: { type: Number, min: 0, default: 0 },
    recordsSkipped: { type: Number, min: 0, default: 0 },
    recordsRejected: { type: Number, min: 0, default: 0 },
    recordsValid: { type: Number, min: 0, default: 0 },
    databaseFailures: { type: Number, min: 0, default: 0 },
    retryCount: { type: Number, min: 0, default: 0 },
    scanComplete: { type: Boolean, default: false },
    nextCursor: { type: String },
    providerRequestsMade: { type: Number, min: 0, default: 0 },
    providerRecordsReturned: { type: Number, min: 0, default: 0 },
    estimatedCostUsd: { type: Number, min: 0, default: 0 },
    syncType: { type: String, enum: ["initial", "incremental"], default: "incremental" },
    cursor: { type: String },
    errorSummary: { type: String, maxlength: 4000 },
    metadata: { type: Mixed },
  },
  { timestamps: true, collection: "propertySyncLogs" },
);
syncLogSchema.index({ source: 1, startedAt: -1 });

// Failure IDs are deterministic per run/page/record, so replaying a page is safe.
const syncFailureSchema = new Schema(
  {
    _id: { type: String, required: true },
    runId: { type: ObjectId, required: true, index: true },
    source: { type: String, required: true },
    page: { type: String, required: true },
    recordIndex: { type: Number, min: 0 },
    sourceListingId: { type: String },
    kind: { type: String, enum: ["invalid", "database"], required: true },
    reason: { type: String, maxlength: 500, required: true },
    document: { type: Mixed },
    resolvedAt: { type: Date },
  },
  { timestamps: true, collection: "propertySyncFailures", autoCreate: false, autoIndex: false },
);

const providerSyncControlSchema = new Schema(
  {
    source: { type: String, enum: ["repliers", "apify", "rentcast"], required: true, unique: true },
    enabled: { type: Boolean, default: false },
    paused: { type: Boolean, default: false },
    permissionStatus: {
      type: String,
      enum: ["pending_confirmation", "approved", "not_approved"],
      default: "pending_confirmation",
    },
    updatedBy: { type: ObjectId, ref: "User" },
  },
  { timestamps: true, collection: "propertyProviderControls" },
);

const storageObjectSchema = new Schema(
  {
    legacyPath: { type: String, required: true, unique: true },
    objectKey: { type: String, required: true, unique: true },
    contentType: { type: String },
    size: { type: Number, min: 0 },
    etag: { type: String },
    url: { type: String },
    metadata: { type: Mixed },
    data: { type: Schema.Types.Buffer, select: false },
  },
  { timestamps: true, collection: "storageObjects" },
);

const monitorLeaseSchema = new Schema(
  {
    _id: { type: String, default: "saved-search-monitor" },
    lockedUntil: { type: Date },
    lastSearchId: { type: String },
    owner: { type: String },
  },
  { timestamps: true, collection: "jobLeases" },
);

const agentLocationSchema = new Schema(
  {
    locationKey: { type: String, required: true },
    city: { type: String, trim: true },
    state: { type: String, trim: true, uppercase: true },
    zipCode: { type: String, trim: true },
    salesInLocation: { type: Number, min: 0 },
    lastUpdatedAt: { type: Date, required: true },
  },
  { _id: false },
);

const realEstateAgentSchema = new Schema(
  {
    agentKey: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true, index: true },
    profileImage: { type: String, trim: true },
    brokerage: { type: String, trim: true, index: true },
    rating: { type: Number, min: 0, max: 5 },
    reviewCount: { type: Number, min: 0 },
    salesPriceRange: { type: String, trim: true },
    salesLast12Months: { type: Number, min: 0, index: true },
    salesInSearchedCity: { type: Number, min: 0 },
    city: { type: String, trim: true, index: true },
    state: { type: String, trim: true, uppercase: true, index: true },
    zipCode: { type: String, trim: true, index: true },
    locations: { type: [agentLocationSchema], default: [] },
    zillowProfileUrl: { type: String, required: true, trim: true },
    source: { type: String, required: true, default: "Zillow" },
    lastUpdatedAt: { type: Date, required: true, index: true },
  },
  { timestamps: true, collection: "real_estate_agents", strict: true },
);
realEstateAgentSchema.index({ city: 1, state: 1, rating: -1 });
realEstateAgentSchema.index({ zipCode: 1, rating: -1 });
realEstateAgentSchema.index({ name: "text", brokerage: "text" });
realEstateAgentSchema.index(
  { city: 1, state: 1, rating: -1, reviewCount: -1, salesLast12Months: -1, name: 1 },
  { collation: { locale: "en", strength: 2 } },
);
realEstateAgentSchema.index(
  { "locations.city": 1, "locations.state": 1, rating: -1, reviewCount: -1, name: 1 },
  { collation: { locale: "en", strength: 2 } },
);
realEstateAgentSchema.index(
  { zipCode: 1, rating: -1, reviewCount: -1, salesLast12Months: -1, name: 1 },
  { collation: { locale: "en", strength: 2 } },
);
realEstateAgentSchema.index({ rating: -1, reviewCount: -1, salesLast12Months: -1, name: 1 });
realEstateAgentSchema.index({ salesLast12Months: -1, rating: -1, reviewCount: -1, name: 1 });

const agentSyncLogSchema = new Schema(
  {
    location: { type: String, required: true },
    status: { type: String, enum: ["running", "succeeded", "failed"], required: true },
    actorStatus: { type: String, trim: true },
    actorRunId: { type: String },
    datasetId: { type: String },
    recordsFetched: { type: Number, min: 0 },
    recordsUpserted: { type: Number, min: 0 },
    usageUsd: { type: Number, min: 0 },
    error: { type: String, maxlength: 2000 },
    startedAt: { type: Date, required: true },
    finishedAt: { type: Date },
  },
  { timestamps: true, collection: "real_estate_agent_sync_logs" },
);
agentSyncLogSchema.index({ location: 1, createdAt: -1 });

const backlinkOpportunitySchema = new Schema(
  {
    domain: { type: String, required: true, trim: true, lowercase: true, maxlength: 253 },
    domainUrl: { type: String, required: true, trim: true, maxlength: 2048 },
    submissionUrl: { type: String, trim: true, maxlength: 2048 },
    authorityMetric: { type: Number, min: 0, max: 100 },
    category: { type: String, required: true, trim: true, maxlength: 80 },
    relevance: { type: String, trim: true, maxlength: 1000 },
    contactName: { type: String, trim: true, maxlength: 160 },
    contactEmail: { type: String, trim: true, lowercase: true, maxlength: 254 },
    outreachStatus: {
      type: String,
      enum: ["prospect", "drafted", "sent", "responded", "acquired", "declined", "closed"],
      default: "prospect",
      index: true,
    },
    outreachDraft: { type: String, maxlength: 10000 },
    responseNotes: { type: String, maxlength: 5000 },
    guestPost: { type: Boolean, default: false },
    backlinkUrl: { type: String, trim: true, maxlength: 2048 },
    targetPage: { type: String, trim: true, maxlength: 2048 },
    anchorText: { type: String, trim: true, maxlength: 300 },
    linkType: {
      type: String,
      enum: ["unknown", "dofollow", "nofollow", "sponsored"],
      default: "unknown",
    },
    acquiredAt: { type: Date },
    submittedAt: { type: Date },
    verificationStatus: {
      type: String,
      enum: ["not_checked", "verified", "missing", "redirected", "changed"],
      default: "not_checked",
    },
    verifiedAt: { type: Date },
    followUpAt: { type: Date },
    notes: { type: String, maxlength: 10000 },
    createdBy: { type: String, required: true, maxlength: 120 },
  },
  { timestamps: true, collection: "backlinkOpportunities" },
);
backlinkOpportunitySchema.index({ domain: 1, targetPage: 1 });
backlinkOpportunitySchema.index({ followUpAt: 1, outreachStatus: 1 });

export const User = model("User", userSchema);
export const PropertyModel = model("Property", propertySchema);
const propertyIntelligenceReportSchema = new Schema(
  {
    propertyId: { type: ObjectId, ref: "Property", required: true, index: true },
    fingerprint: { type: String, required: true, index: true },
    analyzedAt: { type: Date, required: true, default: Date.now },
    status: {
      type: String,
      enum: ["queued", "processing", "complete", "failed"],
      required: true,
      index: true,
    },
    attempts: { type: Number, min: 0, default: 0 },
    nextAttemptAt: { type: Date, index: true },
    error: { type: String, maxlength: 1000 },
    extracted: { type: Mixed, default: {} },
    quality: { type: Mixed, default: {} },
    pricing: { type: Mixed, default: {} },
    duplicates: { type: Mixed, default: {} },
    missing: { type: [String], default: [] },
    inconsistencies: { type: [String], default: [] },
    recommendations: { type: [String], default: [] },
    modelVersion: { type: String, default: "deterministic-v1" },
    reviewedAt: { type: Date },
    reviewedBy: { type: ObjectId, ref: "User" },
  },
  { timestamps: true, collection: "propertyIntelligenceReports" },
);
propertyIntelligenceReportSchema.index({ propertyId: 1, createdAt: -1 });
propertyIntelligenceReportSchema.index({ status: 1, nextAttemptAt: 1 });
export const PropertyIntelligenceReport = model(
  "PropertyIntelligenceReport",
  propertyIntelligenceReportSchema,
);
const geocodeCacheSchema = new Schema(
  {
    addressKey: { type: String, required: true },
    normalizedAddress: { type: String, required: true },
    provider: { type: String, required: true },
    status: { type: String, enum: ["geocoded", "failed"], required: true },
    latitude: { type: Number, min: -90, max: 90 },
    longitude: { type: Number, min: -180, max: 180 },
    precision: { type: String },
    error: { type: String, maxlength: 300 },
    attemptedAt: { type: Date, required: true },
  },
  { timestamps: true, collection: "propertyGeocodeCache" },
);
geocodeCacheSchema.index({ addressKey: 1 }, { unique: true });
export const PropertyGeocodeCache = model("PropertyGeocodeCache", geocodeCacheSchema);
export const AuthSession = model("AuthSession", refreshSessionSchema);
export const PasswordResetToken = model("PasswordResetToken", passwordResetSchema);
export const EmailVerificationToken = model("EmailVerificationToken", emailVerificationSchema);
export const SavedSearch = model("SavedSearch", savedSearchSchema);
export const SavedSearchMatch = model("SavedSearchMatch", savedSearchMatchSchema);
export const SavedSearchEvent = model("SavedSearchEvent", savedSearchEventSchema);
export const ListingIssueReport = model("ListingIssueReport", issueReportSchema);
export const Negotiation = model("Negotiation", negotiationSchema);
export const TenantProfile = model("TenantProfile", tenantProfileSchema);
export const TenantMatch = model("TenantMatch", tenantMatchSchema);
export const TenantCommunication = model("TenantCommunication", tenantCommunicationSchema);
export const Notification = model("Notification", notificationSchema);
export const RewardAccount = model("RewardAccount", rewardAccountSchema);
export const RewardTransaction = model("RewardTransaction", rewardTransactionSchema);
export const CareerApplication = model("CareerApplication", careerApplicationSchema);
export const Favorite = model("Favorite", favoriteSchema);
export const UserPreference = model("UserPreference", preferenceSchema);
export const PropertyComparison = model("PropertyComparison", comparisonSchema);
export const ChatSession = model("ChatSession", chatSessionSchema);
export const ChatMessage = model("ChatMessage", chatMessageSchema);
export const ChatToolAudit = model("ChatToolAudit", chatToolAuditSchema);

const conciergeEmbeddingSchema = new Schema(
  {
    propertyId: { type: ObjectId, required: true },
    model: { type: String, required: true },
    fingerprint: { type: String, required: true },
    vector: { type: [Number], required: true },
  },
  { timestamps: true, collection: "conciergeEmbeddings" },
);
conciergeEmbeddingSchema.index({ propertyId: 1, model: 1 }, { unique: true });
export const ConciergeEmbedding = model("ConciergeEmbedding", conciergeEmbeddingSchema);

const conciergeEventSchema = new Schema(
  {
    kind: {
      type: String,
      enum: ["session", "search", "recommendation", "click", "save", "enquiry"],
      required: true,
    },
    sessionId: { type: ObjectId },
    city: { type: String, maxlength: 80 },
    budgetRange: { type: String, maxlength: 40 },
    propertyType: { type: String, maxlength: 60 },
    propertyId: { type: ObjectId },
    resultCount: { type: Number, min: 0 },
    durationMs: { type: Number, min: 0 },
    fallback: { type: Boolean },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true, collection: "conciergeEvents" },
);
conciergeEventSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
conciergeEventSchema.index({ kind: 1, createdAt: -1 });
export const ConciergeEvent = model("ConciergeEvent", conciergeEventSchema);
export const KnowledgeBase = model("KnowledgeBase", knowledgeBaseSchema);
export const ApiRateLimit = model("ApiRateLimit", apiRateLimitSchema);
export const SearchCache = model("SearchCache", searchCacheSchema);
export const ContactInquiry = model("ContactInquiry", contactInquirySchema);
export const NewsletterSubscription = model("NewsletterSubscription", newsletterSchema);
export const Payment = model("Payment", paymentSchema);
export const Booking = model("Booking", bookingSchema);
export const Membership = model("Membership", membershipSchema);
export const StripeWebhookEvent = model("StripeWebhookEvent", stripeWebhookEventSchema);
export const PropertySyncLog = model("PropertySyncLog", syncLogSchema);
export const PropertySyncFailure = model("PropertySyncFailure", syncFailureSchema);
export const PropertyProviderControl = model("PropertyProviderControl", providerSyncControlSchema);
export const StorageObject = model("StorageObject", storageObjectSchema);
export const JobLease = model("JobLease", monitorLeaseSchema);
export const RealEstateAgent = model("RealEstateAgent", realEstateAgentSchema);
export const AgentSyncLog = model("AgentSyncLog", agentSyncLogSchema);
export const BacklinkOpportunity = model("BacklinkOpportunity", backlinkOpportunitySchema);

const blogFaqSchema = new Schema(
  {
    question: { type: String, required: true, trim: true, maxlength: 300 },
    answer: { type: String, required: true, trim: true, maxlength: 3000 },
  },
  { _id: false },
);
const blogSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    slug: { type: String, required: true, trim: true, lowercase: true, maxlength: 200 },
    content: { type: String, required: true, maxlength: 40000 },
    excerpt: { type: String, required: true, trim: true, maxlength: 320 },
    category: { type: String, required: true, trim: true, maxlength: 80 },
    tags: { type: [String], default: [] },
    metaTitle: { type: String, required: true, trim: true, maxlength: 70 },
    metaDescription: { type: String, required: true, trim: true, maxlength: 170 },
    keywords: { type: [String], default: [] },
    featuredImage: { type: String, default: null },
    featuredImageDescription: { type: String, maxlength: 500 },
    imageAlt: { type: String, required: true, trim: true, maxlength: 300 },
    featuredImageProvider: { type: String, trim: true, maxlength: 80 },
    featuredImagePublicId: { type: String, trim: true, maxlength: 300 },
    featuredImageAssetId: { type: String, trim: true, maxlength: 100 },
    featuredImageWidth: { type: Number, min: 1 },
    featuredImageHeight: { type: Number, min: 1 },
    featuredImageBytes: { type: Number, min: 1 },
    featuredImageFormat: { type: String, trim: true, maxlength: 20 },
    contentValidatedAt: { type: Date },
    imageStatus: {
      type: String,
      enum: ["pending", "generating", "ready", "failed"],
      default: "pending",
      index: true,
    },
    faqs: { type: [blogFaqSchema], default: [] },
    schema: { type: Mixed, default: {} },
    sources: { type: [String], default: [] },
    status: {
      type: String,
      enum: ["generating", "published", "failed", "draft"],
      default: "generating",
      index: true,
    },
    publishedAt: { type: Date },
    generationMethod: { type: String, default: "ollama" },
    topicKey: { type: String, index: true },
    scheduledKey: { type: String },
    generationError: { type: String, maxlength: 1000 },
    generationAttempts: { type: Number, default: 0, min: 0 },
    generationLog: { type: [String], default: [] },
    githubCommitStatus: { type: String, enum: ["pending", "committing", "committed", "failed"] },
    githubCommitSha: { type: String, trim: true, maxlength: 64 },
    githubCommitUrl: { type: String, trim: true, maxlength: 2000 },
    githubCommitPath: { type: String, trim: true, maxlength: 500 },
    githubCommitError: { type: String, trim: true, maxlength: 700 },
    githubCommitAttempts: { type: Number, default: 0, min: 0 },
    githubCommitLastAttemptAt: { type: Date },
    githubNextAttemptAt: { type: Date },
    githubCommittedAt: { type: Date },
    createdBy: { type: ObjectId, ref: "User" },
  },
  { timestamps: true, collection: "blogs", strict: true },
);
blogSchema.index({ slug: 1 }, { unique: true });
blogSchema.index({ scheduledKey: 1 }, { unique: true, sparse: true });
blogSchema.index({ status: 1, publishedAt: -1 });
blogSchema.index({ status: 1, githubCommitStatus: 1, githubNextAttemptAt: 1 });
export const Blog = model("Blog", blogSchema);

const blogAutomationSettingsSchema = new Schema(
  {
    _id: { type: String, default: "global" },
    enabled: { type: Boolean, default: true },
    updatedBy: { type: ObjectId, ref: "User" },
    lastOllamaCheckAt: { type: Date },
    lastOllamaCheckStatus: { type: String, enum: ["reachable", "unreachable"] },
    lastOllamaCheckError: { type: String, maxlength: 500 },
    lastOllamaLatencyMs: { type: Number, min: 0 },
  },
  { timestamps: true, collection: "blogAutomationSettings", strict: true },
);
export const BlogAutomationSettings = model("BlogAutomationSettings", blogAutomationSettingsSchema);

const blogAutomationRunSchema = new Schema(
  {
    scheduledKey: { type: String, required: true, trim: true },
    scheduledAt: { type: Date, required: true },
    status: { type: String, enum: ["running", "published", "failed", "skipped"], required: true },
    attempts: { type: Number, min: 0 },
    retryPolicyVersion: { type: Number },
    nextRetryAt: { type: Date },
    retryUntil: { type: Date },
    startedAt: { type: Date },
    finishedAt: { type: Date },
    error: { type: String, maxlength: 900 },
    skipReason: { type: String, maxlength: 200 },
    blogId: { type: ObjectId, ref: "Blog" },
    blogSlug: { type: String, trim: true, maxlength: 200 },
    githubCommitStatus: { type: String, enum: ["pending", "committing", "committed", "failed"] },
    githubCommitSha: { type: String, trim: true, maxlength: 64 },
    githubCommitUrl: { type: String, trim: true, maxlength: 2000 },
  },
  { timestamps: true, collection: "blogAutomationRuns", strict: true },
);
blogAutomationRunSchema.index({ scheduledKey: 1 }, { unique: true });
blogAutomationRunSchema.index({ scheduledAt: -1, status: 1 });
export const BlogAutomationRun = model("BlogAutomationRun", blogAutomationRunSchema);

const mortgageRateSnapshotSchema = new Schema(
  {
    publishedDate: { type: Date, required: true, unique: true, index: true },
    frm30: { type: Number, required: true, min: 0, max: 100 },
    frm15: { type: Number, required: true, min: 0, max: 100 },
    fetchedAt: { type: Date, required: true, index: true },
    source: { type: String, default: "api-ninjas" },
  },
  { timestamps: true, collection: "mortgageRateSnapshots" },
);
export const MortgageRateSnapshot = model("MortgageRateSnapshot", mortgageRateSnapshotSchema);

const mortgageRateHistoryCacheSchema = new Schema(
  {
    rangeKey: { type: String, required: true, unique: true },
    from: { type: Date, required: true },
    to: { type: Date, required: true },
    expiresAt: { type: Date, required: true, index: true },
    available: { type: Boolean, required: true },
    note: { type: String, maxlength: 300 },
  },
  { timestamps: true, collection: "mortgageRateHistoryCache" },
);
export const MortgageRateHistoryCache = model(
  "MortgageRateHistoryCache",
  mortgageRateHistoryCacheSchema,
);
const mortgageRateRefreshStateSchema = new Schema(
  {
    _id: { type: String, default: "current" },
    lastAttemptAt: { type: Date },
    retryAfter: { type: Date },
    lastError: { type: String, maxlength: 300 },
  },
  { timestamps: true, collection: "mortgageRateRefreshState" },
);
export const MortgageRateRefreshState = model(
  "MortgageRateRefreshState",
  mortgageRateRefreshStateSchema,
);

const landParcelSchema = new Schema(
  {
    parcelId: { type: String, required: true, unique: true, trim: true },
    apn: { type: String, trim: true },
    state: { type: String, uppercase: true, trim: true },
    county: { type: String, lowercase: true, trim: true },
    address: { type: String, required: true, trim: true },
    coordinates: { latitude: Number, longitude: Number },
    boundary: { type: Mixed },
    acreage: { type: Number, min: 0 },
    owner: { type: String, trim: true },
    landUse: { type: String, trim: true },
    source: { type: String, required: true, default: "Regrid" },
    sourceRetrievedAt: { type: Date, required: true },
    sourceData: { type: Mixed },
  },
  { timestamps: true, collection: "landParcels", strict: true },
);
export const LandParcelModel = model("LandParcel", landParcelSchema);

const landParcelSearchSchema = new Schema(
  {
    userId: { type: ObjectId, required: true, index: true },
    parcelId: { type: String, required: true, trim: true },
    query: { type: String, trim: true, maxlength: 300 },
    searchedAt: { type: Date, required: true, default: Date.now },
  },
  { timestamps: true, collection: "landParcelSearchHistory", strict: true },
);
landParcelSearchSchema.index({ userId: 1, parcelId: 1 }, { unique: true });
export const LandParcelSearch = model("LandParcelSearch", landParcelSearchSchema);

const landIntelligenceReportSchema = new Schema(
  {
    userId: { type: ObjectId, required: true, index: true },
    parcelId: { type: String, required: true, index: true, trim: true },
    apn: { type: String, trim: true },
    address: { type: String, required: true, trim: true },
    coordinates: {
      latitude: { type: Number, min: -90, max: 90 },
      longitude: { type: Number, min: -180, max: 180 },
    },
    boundary: { type: Mixed },
    parcel: { type: Mixed, required: true },
    analyses: { type: Mixed, required: true },
    feasibility: { type: Mixed, required: true },
    dataSources: { type: [Mixed], default: [] },
    retrievedAt: { type: Date, required: true, default: Date.now },
  },
  { timestamps: true, collection: "landIntelligenceReports", strict: true },
);
landIntelligenceReportSchema.index({ userId: 1, createdAt: -1 });
export const LandIntelligenceReport = model("LandIntelligenceReport", landIntelligenceReportSchema);

export const mongoModels: mongoose.Model<unknown>[] = [
  LandParcelModel,
  LandParcelSearch,
  LandIntelligenceReport,
  ConciergeEmbedding,
  ConciergeEvent,
  User,
  PropertyModel,
  PropertyIntelligenceReport,
  PropertyGeocodeCache,
  AuthSession,
  PasswordResetToken,
  EmailVerificationToken,
  SavedSearch,
  SavedCalculation,
  SavedSearchMatch,
  SavedSearchEvent,
  ListingIssueReport,
  Negotiation,
  TenantProfile,
  TenantMatch,
  TenantCommunication,
  Notification,
  RewardAccount,
  RewardTransaction,
  CareerApplication,
  Favorite,
  UserPreference,
  PropertyComparison,
  ChatSession,
  ChatMessage,
  ChatToolAudit,
  KnowledgeBase,
  ApiRateLimit,
  SearchCache,
  ContactInquiry,
  NewsletterSubscription,
  Payment,
  Booking,
  Membership,
  StripeWebhookEvent,
  PropertySyncLog,
  PropertySyncFailure,
  PropertyProviderControl,
  StorageObject,
  JobLease,
  RealEstateAgent,
  AgentSyncLog,
  BacklinkOpportunity,
  Blog,
  BlogAutomationSettings,
  BlogAutomationRun,
  MortgageRateSnapshot,
  MortgageRateHistoryCache,
  MortgageRateRefreshState,
];

export type UserDocument = InferSchemaType<typeof userSchema>;
