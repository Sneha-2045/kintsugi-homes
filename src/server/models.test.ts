import assert from "node:assert/strict";
import { test } from "node:test";
import {
  AuthSession,
  ApiRateLimit,
  AgentSyncLog,
  Blog,
  BlogAutomationRun,
  ChatSession,
  ChatMessage,
  ChatToolAudit,
  ContactInquiry,
  EmailVerificationToken,
  Favorite,
  JobLease,
  ListingIssueReport,
  KnowledgeBase,
  NewsletterSubscription,
  Negotiation,
  TenantCommunication,
  TenantMatch,
  TenantProfile,
  Notification,
  PasswordResetToken,
  PropertyComparison,
  PropertyGeocodeCache,
  PropertyModel,
  PropertyIntelligenceReport,
  PropertySyncLog,
  PropertySyncFailure,
  PropertyProviderControl,
  RealEstateAgent,
  RewardAccount,
  RewardTransaction,
  SavedCalculation,
  SavedSearch,
  SavedSearchEvent,
  SavedSearchMatch,
  SearchCache,
  StorageObject,
  User,
  UserPreference,
  mongoModels,
} from "./models.ts";

test("all application collections are registered as Mongoose models", () => {
  assert.deepEqual(
    mongoModels.map((model) => model.collection.collectionName).sort(),
    [
      "authSessions",
      "apiRateLimits",
      "backlinkOpportunities",
      "blogAutomationRuns",
      "blogAutomationSettings",
      "blogs",
      "conciergeEmbeddings",
      "conciergeEvents",
      "bookings",
      "careerApplications",
      "real_estate_agent_sync_logs",
      "real_estate_agents",
      "rentRewardAccounts",
      "rentRewardTransactions",
      "savedCalculations",
      "chat_sessions",
      "chat_messages",
      "chatToolAudits",
      "contactInquiries",
      "emailVerificationTokens",
      "favorites",
      "jobLeases",
      "listingIssueReports",
      "knowledgeBase",
      "landParcels",
      "landParcelSearchHistory",
      "landIntelligenceReports",
      "newsletterSubscriptions",
      "memberships",
      "mortgageRateHistoryCache",
      "mortgageRateRefreshState",
      "mortgageRateSnapshots",
      "negotiations",
      "tenantCommunications",
      "tenantMatches",
      "tenantProfiles",
      "notifications",
      "passwordResetTokens",
      "payments",
      "properties",
      "propertyGeocodeCache",
      "propertyIntelligenceReports",
      "propertyComparisons",
      "propertyProviderControls",
      "propertySyncLogs",
      "propertySyncFailures",
      "savedSearches",
      "savedSearchEvents",
      "savedSearchMatches",
      "searchCache",
      "storageObjects",
      "stripeWebhookEvents",
      "userPreferences",
      "users",
    ].sort(),
  );
});

test("blog image metadata is persisted and new image URLs do not default to placeholders", () => {
  assert.equal(
    (Blog.schema.path("featuredImage") as unknown as { defaultValue: unknown }).defaultValue,
    null,
  );
  assert.ok(Blog.schema.path("featuredImageProvider"));
  assert.ok(Blog.schema.path("featuredImageAttribution"));
  assert.ok(Blog.schema.path("featuredImagePublicId"));
  assert.ok(Blog.schema.path("featuredImageAssetId"));
  assert.ok(Blog.schema.path("featuredImageWidth"));
  assert.ok(Blog.schema.path("featuredImageHeight"));
  assert.ok(Blog.schema.path("featuredImageBytes"));
  assert.ok(Blog.schema.path("featuredImageFormat"));
  assert.ok(Blog.schema.path("imageFallbackProvider"));
  assert.ok(Blog.schema.path("contentValidatedAt"));
  assert.deepEqual(Blog.schema.path("imageStatus").options["enum"], [
    "pending",
    "generating",
    "ready",
    "failed",
  ]);
});

test("scheduled blog recovery is protected by unique slot and slug indexes", () => {
  assert.ok(
    Blog.schema
      .indexes()
      .some(([keys, options]) => keys["scheduledKey"] === 1 && options.unique === true),
  );
  assert.ok(
    Blog.schema.indexes().some(([keys, options]) => keys["slug"] === 1 && options.unique === true),
  );
  assert.ok(
    BlogAutomationRun.schema
      .indexes()
      .some(([keys, options]) => keys["scheduledKey"] === 1 && options.unique === true),
  );
});

test("property sync failures retain a resumable record reference", () => {
  assert.equal(PropertySyncFailure.schema.options.collection, "propertySyncFailures");
  for (const path of ["runId", "page", "recordIndex", "kind", "reason", "resolvedAt"])
    assert.ok(PropertySyncFailure.schema.path(path));
});

test("saved calculator scenarios are private to their account and retain inputs and currency", () => {
  assert.equal(SavedCalculation.schema.options.collection, "savedCalculations");
  assert.ok(SavedCalculation.schema.path("userId").isRequired);
  assert.ok(SavedCalculation.schema.path("inputs").isRequired);
  assert.ok(SavedCalculation.schema.path("calculatorType"));
});

test("property intelligence reports preserve analysis history, job state and review data", () => {
  assert.equal(PropertyIntelligenceReport.schema.options.collection, "propertyIntelligenceReports");
  assert.ok(PropertyIntelligenceReport.schema.path("fingerprint"));
  assert.ok(PropertyIntelligenceReport.schema.path("quality"));
  assert.ok(PropertyIntelligenceReport.schema.path("pricing"));
  assert.ok(PropertyIntelligenceReport.schema.path("duplicates"));
  assert.ok(PropertyIntelligenceReport.schema.path("reviewedAt"));
  assert.ok(
    PropertyIntelligenceReport.schema
      .indexes()
      .some(([keys]) => keys["propertyId"] === 1 && keys["createdAt"] === -1),
  );
});

test("properties have unique source IDs, searchable text and bounded coordinates", () => {
  assert.equal(PropertyModel.schema.path("sourceListingId").isRequired, true);
  assert.ok(
    PropertyModel.schema
      .indexes()
      .some(
        ([keys, options]) =>
          keys["source"] === 1 && keys["sourceListingId"] === 1 && options.unique === true,
      ),
  );
  assert.ok(PropertyModel.schema.indexes().some(([keys]) => keys["title"] === "text"));
  assert.equal(PropertyModel.schema.path("latitude").options["min"], -90);
  assert.equal(PropertyModel.schema.path("longitude").options["max"], 180);
  assert.ok(PropertyModel.schema.path("auctionDate"));
  assert.ok(PropertyModel.schema.path("foreclosureStatus"));
  assert.ok(PropertyModel.schema.indexes().some(([keys]) => keys["geoPoint"] === "2dsphere"));
  assert.ok(PropertyModel.schema.path("geocoding"));
  assert.ok(
    PropertyGeocodeCache.schema
      .indexes()
      .some(([keys, options]) => keys["addressKey"] === 1 && options.unique),
  );
});

test("user identity, roles, hashed sessions and reset tokens have uniqueness and expiry indexes", () => {
  assert.equal(User.schema.path("email").isRequired, true);
  assert.ok(User.schema.path("passwordHash").options["select"] === false);
  assert.ok(User.schema.indexes().some(([keys, options]) => keys["email"] === 1 && options.unique));
  assert.ok(
    AuthSession.schema
      .indexes()
      .some(([keys, options]) => keys["expiresAt"] === 1 && options.expireAfterSeconds === 0),
  );
  assert.ok(
    PasswordResetToken.schema
      .indexes()
      .some(([keys, options]) => keys["expiresAt"] === 1 && options.expireAfterSeconds === 0),
  );
  assert.ok(
    EmailVerificationToken.schema
      .indexes()
      .some(([keys, options]) => keys["expiresAt"] === 1 && options.expireAfterSeconds === 0),
  );
});

test("saved-search, favorite, report, storage and operational collections declare required keys", () => {
  assert.equal(SavedSearch.schema.path("criteriaHash").isRequired, true);
  assert.ok(
    SavedSearchMatch.schema
      .indexes()
      .some(([keys, options]) => keys["savedSearchId"] === 1 && options.unique),
  );
  assert.ok(
    SavedSearchEvent.schema
      .indexes()
      .some(([keys, options]) => keys["eventKey"] === 1 && options.unique),
  );
  assert.ok(
    Favorite.schema.indexes().some(([keys, options]) => keys["userId"] === 1 && options.unique),
  );
  assert.equal(ListingIssueReport.schema.path("description").options["maxlength"], 2000);
  assert.equal(RewardAccount.schema.path("points").options["min"], 0);
  assert.equal(RewardTransaction.schema.path("paymentReference").options["unique"], true);
  assert.ok(
    StorageObject.schema
      .indexes()
      .some(([keys, options]) => keys["legacyPath"] === 1 && options.unique),
  );
  assert.equal(JobLease.schema.path("_id").options["default"], "saved-search-monitor");
  assert.equal(UserPreference.schema.path("userId").options["unique"], true);
  assert.equal(PropertyComparison.schema.path("userId").options["unique"], true);
  assert.ok(ChatSession.schema.indexes().some(([keys]) => keys["expiresAt"] === 1));
  assert.ok(ChatMessage.schema.path("sessionId"));
  assert.ok(ChatToolAudit.schema.path("toolName"));
  assert.ok(ChatToolAudit.schema.path("arguments"));
  assert.ok(ChatToolAudit.schema.path("status"));
  assert.ok(KnowledgeBase.schema.path("content"));
  assert.ok(ApiRateLimit.schema.path("count"));
  assert.ok(SearchCache.schema.path("expiresAt"));
  assert.ok(ContactInquiry.schema.path("message"));
  assert.equal(NewsletterSubscription.schema.path("email").isRequired, true);
  assert.ok(PropertySyncLog.schema.path("recordsWritten"));
  assert.ok(PropertySyncLog.schema.path("recordsInserted"));
  assert.ok(PropertySyncLog.schema.path("recordsUpdated"));
  assert.ok(PropertySyncLog.schema.path("recordsRejected"));
  assert.ok(PropertySyncLog.schema.path("syncType"));
  assert.ok(PropertySyncLog.schema.path("providerRequestsMade"));
  assert.ok(PropertySyncLog.schema.path("estimatedCostUsd"));
  assert.equal(
    PropertyProviderControl.schema.path("permissionStatus").options["default"],
    "pending_confirmation",
  );
  assert.ok(PropertyProviderControl.schema.path("paused"));
  assert.ok(PropertyModel.schema.path("sourceUpdatedAt"));
  assert.ok(PropertyModel.schema.path("syncedAt"));
  assert.ok((PropertyModel.schema.path("source").options["enum"] as string[]).includes("apify"));
});

test("real estate agents are stored separately with a unique deduplication key", () => {
  assert.equal(RealEstateAgent.collection.collectionName, "real_estate_agents");
  assert.equal(AgentSyncLog.collection.collectionName, "real_estate_agent_sync_logs");
  assert.equal(RealEstateAgent.schema.path("agentKey").isRequired, true);
  assert.ok(
    RealEstateAgent.schema
      .indexes()
      .some(([keys, options]) => keys["agentKey"] === 1 && options.unique === true),
  );
  assert.ok(RealEstateAgent.schema.path("locations"));
  assert.ok(RealEstateAgent.schema.path("zillowProfileUrl"));
});

test("negotiations retain offer history, status and a unique active pair key", () => {
  assert.equal(Negotiation.schema.path("tenantId").isRequired, true);
  assert.equal(Negotiation.schema.path("currentOffer").isRequired, true);
  assert.ok(Negotiation.schema.path("propertyAddress"));
  assert.ok(Negotiation.schema.path("askingPrice"));
  assert.ok(Negotiation.schema.path("offerPrice"));
  assert.ok(Negotiation.schema.path("fullName"));
  assert.ok(Negotiation.schema.path("email"));
  assert.ok(Negotiation.schema.path("phone"));
  assert.deepEqual(Negotiation.schema.path("financingMethod").options["enum"], [
    "Cash",
    "Mortgage",
    "Other",
  ]);
  assert.ok(Negotiation.schema.path("preferredClosingDate"));
  assert.ok(Negotiation.schema.path("message"));
  assert.ok(Negotiation.schema.path("counterOfferPrice"));
  assert.ok(Negotiation.schema.path("offerHistory"));
  assert.ok(
    Negotiation.schema
      .indexes()
      .some(([keys, options]) => keys["activePairKey"] === 1 && options.unique === true),
  );
  assert.equal(Notification.schema.path("userId").isRequired, true);
  assert.ok(Notification.schema.path("readAt"));
});

test("tenant matching data keeps profiles private and stores review and communication audit state", () => {
  assert.equal(TenantProfile.schema.options.collection, "tenantProfiles");
  assert.equal(TenantProfile.schema.path("tenantId").isRequired, true);
  assert.ok(
    TenantProfile.schema
      .indexes()
      .some(([keys, options]) => keys["tenantId"] === 1 && options.unique === true),
  );
  assert.ok(TenantProfile.schema.path("contactConsent"));
  assert.ok(TenantProfile.schema.path("locations"));
  assert.ok(TenantProfile.schema.path("maxBudget"));
  assert.equal(TenantMatch.schema.options.collection, "tenantMatches");
  assert.ok(TenantMatch.schema.path("results"));
  assert.ok(TenantMatch.schema.path("status"));
  assert.equal(TenantCommunication.schema.options.collection, "tenantCommunications");
  assert.ok(TenantCommunication.schema.path("status"));
  assert.ok(TenantCommunication.schema.path("attemptedBy"));
});
