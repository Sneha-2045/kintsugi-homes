import { o as __toESM } from "../_runtime.mjs";
import { t as require_mongoose } from "../_libs/mongoose+mpath+mquery+sift.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/mongo-CrqWhViK.js
var import_mongoose = /* @__PURE__ */ __toESM(require_mongoose());
var { ObjectId, Mixed } = import_mongoose.Schema.Types;
var model = (name, schema) => import_mongoose.default.models[name] ?? import_mongoose.default.model(name, schema);
var imageSchema = new import_mongoose.Schema({
	url: {
		type: String,
		required: true,
		trim: true
	},
	storageKey: {
		type: String,
		trim: true
	},
	altText: {
		type: String,
		trim: true,
		maxlength: 500
	},
	sortOrder: {
		type: Number,
		min: 0,
		default: 0
	},
	width: {
		type: Number,
		min: 0
	},
	height: {
		type: Number,
		min: 0
	}
}, { _id: true });
var geocodingSchema = new import_mongoose.Schema({
	status: {
		type: String,
		enum: [
			"pending",
			"geocoded",
			"failed"
		],
		index: true
	},
	provider: {
		type: String,
		trim: true
	},
	precision: {
		type: String,
		trim: true
	},
	addressKey: {
		type: String,
		trim: true,
		index: true
	},
	attemptedAt: { type: Date },
	error: {
		type: String,
		trim: true,
		maxlength: 300
	}
}, { _id: false });
var propertySchema = new import_mongoose.Schema({
	source: {
		type: String,
		enum: [
			"admin",
			"auction",
			"automation",
			"repliers",
			"rentcast",
			"import"
		],
		required: true
	},
	sourceListingId: {
		type: String,
		required: true,
		trim: true
	},
	legacyId: {
		type: String,
		trim: true,
		index: true
	},
	sourceUrl: {
		type: String,
		trim: true
	},
	title: {
		type: String,
		required: true,
		trim: true,
		maxlength: 500
	},
	price: {
		type: Number,
		min: 0
	},
	currency: {
		type: String,
		required: true,
		default: "USD",
		uppercase: true,
		maxlength: 3
	},
	country: {
		type: String,
		required: true,
		default: "United States",
		index: true
	},
	state: {
		type: String,
		trim: true,
		index: true
	},
	prefecture: {
		type: String,
		trim: true,
		index: true
	},
	city: {
		type: String,
		trim: true,
		index: true
	},
	address: {
		type: String,
		trim: true
	},
	postalCode: {
		type: String,
		trim: true
	},
	location: {
		type: String,
		trim: true
	},
	latitude: {
		type: Number,
		min: -90,
		max: 90
	},
	longitude: {
		type: Number,
		min: -180,
		max: 180
	},
	geoPoint: {
		type: {
			type: String,
			enum: ["Point"]
		},
		coordinates: {
			type: [Number],
			validate: (coordinates) => coordinates.length === 2
		}
	},
	geocoding: { type: geocodingSchema },
	propertyType: {
		type: String,
		trim: true
	},
	foreclosureStatus: {
		type: String,
		trim: true,
		index: true
	},
	listingType: {
		type: String,
		enum: [
			"sale",
			"rent",
			"auction",
			"unknown"
		],
		default: "unknown"
	},
	bedrooms: {
		type: Number,
		min: 0
	},
	bathrooms: {
		type: Number,
		min: 0
	},
	landArea: {
		type: Number,
		min: 0
	},
	buildingArea: {
		type: Number,
		min: 0
	},
	yearBuilt: {
		type: Number,
		min: 0
	},
	description: {
		type: String,
		maxlength: 3e4
	},
	features: {
		type: [String],
		default: []
	},
	nearbyPlaces: {
		type: [String],
		default: []
	},
	images: {
		type: [imageSchema],
		default: []
	},
	status: {
		type: String,
		enum: [
			"draft",
			"published",
			"active",
			"pending",
			"sold",
			"inactive"
		],
		default: "published",
		index: true
	},
	auctionDate: {
		type: Date,
		index: true
	},
	lastCheckedAt: { type: Date },
	createdBy: {
		type: ObjectId,
		ref: "User"
	},
	metadata: {
		type: Mixed,
		default: {}
	}
}, {
	timestamps: true,
	collection: "properties",
	strict: true
});
propertySchema.index({
	source: 1,
	sourceListingId: 1
}, { unique: true });
propertySchema.index({
	status: 1,
	country: 1,
	createdAt: -1
});
propertySchema.index({
	status: 1,
	country: 1,
	state: 1,
	city: 1,
	price: 1
}, { collation: {
	locale: "en",
	strength: 2
} });
propertySchema.index({
	propertyType: 1,
	bedrooms: 1,
	price: 1
}, { collation: {
	locale: "en",
	strength: 2
} });
propertySchema.index({
	postalCode: 1,
	status: 1,
	price: 1
});
propertySchema.index({ geoPoint: "2dsphere" }, { sparse: true });
propertySchema.index({
	country: 1,
	status: 1,
	longitude: 1,
	latitude: 1
});
propertySchema.index({
	country: 1,
	status: 1,
	"geocoding.status": 1,
	_id: 1
});
propertySchema.index({
	country: 1,
	status: 1,
	_id: 1
});
propertySchema.index({
	auctionDate: 1,
	status: 1
});
propertySchema.index({
	title: "text",
	address: "text",
	city: "text",
	state: "text",
	description: "text"
});
var userSchema = new import_mongoose.Schema({
	legacyAuthId: {
		type: String,
		unique: true,
		sparse: true,
		index: true
	},
	email: {
		type: String,
		required: true,
		lowercase: true,
		trim: true,
		maxlength: 254
	},
	phone: {
		type: String,
		trim: true,
		maxlength: 40
	},
	passwordHash: {
		type: String,
		select: false
	},
	displayName: {
		type: String,
		trim: true,
		maxlength: 160
	},
	accountType: {
		type: String,
		enum: [
			"buyer",
			"seller",
			"tenant",
			"landlord"
		],
		default: "buyer"
	},
	profileImage: {
		type: String,
		trim: true,
		maxlength: 2e3
	},
	termsAcceptedAt: { type: Date },
	roles: {
		type: [String],
		enum: [
			"admin",
			"moderator",
			"user"
		],
		default: ["user"]
	},
	emailVerifiedAt: { type: Date },
	disabledAt: { type: Date },
	authMetadata: {
		type: Mixed,
		default: {}
	}
}, {
	timestamps: true,
	collection: "users"
});
userSchema.index({ email: 1 }, { unique: true });
var refreshSessionSchema = new import_mongoose.Schema({
	userId: {
		type: ObjectId,
		ref: "User",
		required: true,
		index: true
	},
	tokenHash: {
		type: String,
		required: true,
		unique: true
	},
	expiresAt: {
		type: Date,
		required: true
	},
	revokedAt: { type: Date },
	userAgent: {
		type: String,
		maxlength: 1e3
	},
	ipHash: {
		type: String,
		maxlength: 128
	}
}, {
	timestamps: true,
	collection: "authSessions"
});
refreshSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
var passwordResetSchema = new import_mongoose.Schema({
	userId: {
		type: ObjectId,
		ref: "User",
		required: true,
		index: true
	},
	tokenHash: {
		type: String,
		required: true,
		unique: true
	},
	expiresAt: {
		type: Date,
		required: true
	},
	usedAt: { type: Date }
}, {
	timestamps: true,
	collection: "passwordResetTokens"
});
passwordResetSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
var emailVerificationSchema = new import_mongoose.Schema({
	userId: {
		type: ObjectId,
		ref: "User",
		required: true,
		index: true
	},
	tokenHash: {
		type: String,
		required: true,
		unique: true
	},
	expiresAt: {
		type: Date,
		required: true
	},
	usedAt: { type: Date }
}, {
	timestamps: true,
	collection: "emailVerificationTokens"
});
emailVerificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
var savedSearchSchema = new import_mongoose.Schema({
	userId: {
		type: ObjectId,
		ref: "User",
		required: true
	},
	legacyId: {
		type: String,
		index: true
	},
	name: {
		type: String,
		required: true,
		trim: true,
		minlength: 1,
		maxlength: 80
	},
	filters: {
		type: Mixed,
		required: true,
		default: {}
	},
	criteriaHash: {
		type: String,
		required: true,
		match: /^[a-f0-9]{64}$/
	},
	alertsEnabled: {
		type: Boolean,
		default: false
	},
	alertFrequency: {
		type: String,
		enum: [
			"disabled",
			"daily",
			"weekly"
		],
		default: "disabled"
	},
	lastCheckedAt: { type: Date },
	lastMatchCount: {
		type: Number,
		min: 0
	},
	matchCountCheckedAt: { type: Date },
	lastNotificationAt: { type: Date }
}, {
	timestamps: true,
	collection: "savedSearches"
});
savedSearchSchema.index({
	userId: 1,
	criteriaHash: 1
}, { unique: true });
savedSearchSchema.index({
	alertFrequency: 1,
	lastCheckedAt: 1
}, { partialFilterExpression: { alertsEnabled: true } });
var savedSearchMatchSchema = new import_mongoose.Schema({
	savedSearchId: {
		type: ObjectId,
		ref: "SavedSearch",
		required: true
	},
	source: {
		type: String,
		required: true
	},
	listingId: {
		type: String,
		required: true
	},
	listingState: {
		type: Mixed,
		default: {}
	},
	firstSeenAt: {
		type: Date,
		default: Date.now
	},
	lastSeenAt: {
		type: Date,
		default: Date.now
	}
}, {
	timestamps: true,
	collection: "savedSearchMatches"
});
savedSearchMatchSchema.index({
	savedSearchId: 1,
	source: 1,
	listingId: 1
}, { unique: true });
var savedSearchEventSchema = new import_mongoose.Schema({
	savedSearchId: {
		type: ObjectId,
		ref: "SavedSearch",
		required: true
	},
	source: {
		type: String,
		required: true
	},
	listingId: {
		type: String,
		required: true
	},
	eventType: {
		type: String,
		enum: [
			"new",
			"price_changed",
			"status_changed",
			"auction_changed"
		],
		required: true
	},
	eventKey: {
		type: String,
		required: true,
		unique: true
	},
	previousValue: { type: Mixed },
	currentValue: { type: Mixed },
	sentAt: { type: Date }
}, {
	timestamps: true,
	collection: "savedSearchEvents"
});
savedSearchEventSchema.index({ createdAt: 1 }, { partialFilterExpression: { sentAt: null } });
var issueReportSchema = new import_mongoose.Schema({
	legacyId: {
		type: String,
		index: true
	},
	listingId: {
		type: String,
		required: true,
		trim: true,
		minlength: 1,
		maxlength: 100
	},
	issueType: {
		type: String,
		enum: [
			"price",
			"availability",
			"details",
			"source",
			"other"
		],
		required: true
	},
	description: {
		type: String,
		required: true,
		trim: true,
		minlength: 10,
		maxlength: 2e3
	},
	contactEmail: {
		type: String,
		trim: true,
		maxlength: 254
	},
	userId: {
		type: ObjectId,
		ref: "User"
	}
}, {
	timestamps: true,
	collection: "listingIssueReports"
});
issueReportSchema.index({ createdAt: -1 });
var careerApplicationSchema = new import_mongoose.Schema({
	fullName: {
		type: String,
		required: true,
		trim: true,
		minlength: 2,
		maxlength: 120
	},
	email: {
		type: String,
		required: true,
		trim: true,
		lowercase: true,
		maxlength: 254
	},
	phone: {
		type: String,
		required: true,
		trim: true,
		minlength: 7,
		maxlength: 40
	},
	position: {
		type: String,
		required: true,
		trim: true,
		maxlength: 120
	},
	resume: {
		type: import_mongoose.Schema.Types.Buffer,
		required: true,
		select: false
	},
	resumeContentType: {
		type: String,
		required: true,
		enum: ["application/pdf"]
	},
	resumeFilename: {
		type: String,
		required: true,
		maxlength: 180
	},
	linkedinUrl: {
		type: String,
		trim: true,
		maxlength: 500
	},
	introduction: {
		type: String,
		required: true,
		trim: true,
		minlength: 20,
		maxlength: 2e3
	},
	status: {
		type: String,
		enum: [
			"new",
			"reviewed",
			"archived"
		],
		default: "new",
		index: true
	}
}, {
	timestamps: true,
	collection: "careerApplications",
	strict: true
});
careerApplicationSchema.index({ createdAt: -1 });
var favoriteSchema = new import_mongoose.Schema({
	userId: {
		type: ObjectId,
		ref: "User",
		required: true
	},
	propertyId: {
		type: ObjectId,
		ref: "Property",
		required: true
	}
}, {
	timestamps: true,
	collection: "favorites"
});
favoriteSchema.index({
	userId: 1,
	propertyId: 1
}, { unique: true });
var preferenceSchema = new import_mongoose.Schema({
	userId: {
		type: ObjectId,
		ref: "User",
		required: true,
		unique: true
	},
	preferences: {
		type: Mixed,
		default: {}
	}
}, {
	timestamps: true,
	collection: "userPreferences"
});
var comparisonSchema = new import_mongoose.Schema({
	userId: {
		type: ObjectId,
		ref: "User",
		required: true,
		unique: true
	},
	items: {
		type: [Mixed],
		default: []
	},
	assumptions: {
		type: Mixed,
		default: {}
	}
}, {
	timestamps: true,
	collection: "propertyComparisons"
});
var chatSessionSchema = new import_mongoose.Schema({
	userId: {
		type: ObjectId,
		ref: "User",
		index: true
	},
	visitorId: {
		type: String,
		index: true
	},
	title: {
		type: String,
		maxlength: 300
	},
	currentPropertyId: {
		type: String,
		maxlength: 120
	},
	context: {
		type: Mixed,
		default: {}
	},
	expiresAt: {
		type: Date,
		required: true
	}
}, {
	timestamps: true,
	collection: "chat_sessions"
});
chatSessionSchema.index({
	userId: 1,
	updatedAt: -1
});
chatSessionSchema.index({
	visitorId: 1,
	updatedAt: -1
});
chatSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
var chatMessageSchema = new import_mongoose.Schema({
	sessionId: {
		type: ObjectId,
		ref: "ChatSession",
		required: true,
		index: true
	},
	role: {
		type: String,
		enum: ["user", "assistant"],
		required: true
	},
	content: {
		type: String,
		required: true,
		maxlength: 3e4
	},
	toolCalls: {
		type: [String],
		default: []
	},
	metadata: {
		type: Mixed,
		default: {}
	},
	expiresAt: {
		type: Date,
		required: true
	}
}, {
	timestamps: true,
	collection: "chat_messages"
});
chatMessageSchema.index({
	sessionId: 1,
	createdAt: -1
});
chatMessageSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
var knowledgeBaseSchema = new import_mongoose.Schema({
	slug: {
		type: String,
		required: true,
		unique: true,
		trim: true
	},
	title: {
		type: String,
		required: true,
		trim: true,
		maxlength: 300
	},
	category: {
		type: String,
		required: true,
		index: true
	},
	content: {
		type: String,
		required: true,
		maxlength: 3e4
	},
	sourceUrl: {
		type: String,
		trim: true
	},
	reviewedAt: { type: Date },
	active: {
		type: Boolean,
		default: true,
		index: true
	}
}, {
	timestamps: true,
	collection: "knowledgeBase"
});
knowledgeBaseSchema.index({
	title: "text",
	content: "text"
});
var apiRateLimitSchema = new import_mongoose.Schema({
	key: {
		type: String,
		required: true
	},
	windowStart: {
		type: Date,
		required: true
	},
	count: {
		type: Number,
		required: true,
		min: 1
	},
	expiresAt: {
		type: Date,
		required: true
	}
}, {
	collection: "apiRateLimits",
	versionKey: false
});
apiRateLimitSchema.index({
	key: 1,
	windowStart: 1
}, { unique: true });
apiRateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
var searchCacheSchema = new import_mongoose.Schema({
	key: {
		type: String,
		required: true,
		unique: true
	},
	value: {
		type: Mixed,
		required: true
	},
	expiresAt: {
		type: Date,
		required: true
	}
}, {
	collection: "searchCache",
	versionKey: false
});
searchCacheSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
var contactInquirySchema = new import_mongoose.Schema({
	name: {
		type: String,
		required: true,
		trim: true,
		maxlength: 160
	},
	email: {
		type: String,
		required: true,
		lowercase: true,
		trim: true,
		maxlength: 254
	},
	subject: {
		type: String,
		maxlength: 300
	},
	message: {
		type: String,
		required: true,
		maxlength: 1e4
	},
	status: {
		type: String,
		enum: [
			"new",
			"in_progress",
			"closed"
		],
		default: "new"
	}
}, {
	timestamps: true,
	collection: "contactInquiries"
});
var newsletterSchema = new import_mongoose.Schema({
	email: {
		type: String,
		required: true,
		lowercase: true,
		trim: true,
		maxlength: 254
	},
	status: {
		type: String,
		enum: ["subscribed", "unsubscribed"],
		default: "subscribed"
	},
	source: {
		type: String,
		maxlength: 200
	},
	subscribedAt: {
		type: Date,
		default: Date.now
	},
	unsubscribedAt: { type: Date }
}, {
	timestamps: true,
	collection: "newsletterSubscriptions"
});
newsletterSchema.index({ email: 1 }, { unique: true });
var paymentSchema = new import_mongoose.Schema({
	userId: {
		type: ObjectId,
		ref: "User",
		required: true,
		index: true
	},
	bookingId: {
		type: ObjectId,
		ref: "Booking",
		index: true
	},
	kind: {
		type: String,
		enum: ["membership", "booking"],
		default: "membership",
		index: true
	},
	plan: {
		type: String,
		enum: ["monthly", "yearly"],
		required: true
	},
	amount: {
		type: Number,
		required: true,
		min: 0
	},
	currency: {
		type: String,
		required: true,
		uppercase: true,
		maxlength: 3
	},
	status: {
		type: String,
		enum: [
			"pending",
			"processing",
			"succeeded",
			"failed",
			"cancelled",
			"refunded"
		],
		default: "pending",
		index: true
	},
	stripePaymentIntentId: {
		type: String,
		unique: true,
		sparse: true,
		index: true
	},
	stripeCheckoutSessionId: {
		type: String,
		unique: true,
		sparse: true,
		index: true
	},
	stripeSubscriptionId: {
		type: String,
		sparse: true,
		index: true
	},
	transactionId: {
		type: String,
		sparse: true
	},
	failureMessage: {
		type: String,
		maxlength: 1e3
	},
	paidAt: { type: Date },
	refundedAt: { type: Date }
}, {
	timestamps: true,
	collection: "payments",
	strict: true
});
paymentSchema.index({
	userId: 1,
	createdAt: -1
});
var bookingSchema = new import_mongoose.Schema({
	userId: {
		type: ObjectId,
		ref: "User",
		required: true,
		index: true
	},
	propertyId: {
		type: ObjectId,
		ref: "Property",
		required: true,
		index: true
	},
	bookingType: {
		type: String,
		enum: ["viewing", "consultation"],
		required: true
	},
	bookingDate: {
		type: Date,
		required: true,
		index: true
	},
	amount: {
		type: Number,
		required: true,
		min: 0
	},
	currency: {
		type: String,
		required: true,
		default: "USD",
		uppercase: true,
		maxlength: 3
	},
	paymentStatus: {
		type: String,
		enum: [
			"not_required",
			"pending",
			"paid",
			"failed",
			"refunded"
		],
		default: "not_required"
	},
	bookingStatus: {
		type: String,
		enum: [
			"requested",
			"confirmed",
			"cancelled"
		],
		default: "requested",
		index: true
	},
	stripePaymentIntentId: {
		type: String,
		sparse: true,
		index: true
	},
	stripeCheckoutSessionId: {
		type: String,
		sparse: true,
		index: true
	},
	note: {
		type: String,
		trim: true,
		maxlength: 2e3
	}
}, {
	timestamps: true,
	collection: "bookings",
	strict: true
});
bookingSchema.index({
	userId: 1,
	bookingDate: -1
});
var membershipSchema = new import_mongoose.Schema({
	userId: {
		type: ObjectId,
		ref: "User",
		required: true,
		unique: true,
		index: true
	},
	plan: {
		type: String,
		enum: ["monthly", "yearly"],
		required: true
	},
	status: {
		type: String,
		enum: [
			"active",
			"cancelled",
			"past_due"
		],
		required: true
	},
	stripeSubscriptionId: {
		type: String,
		sparse: true,
		index: true
	},
	activatedAt: {
		type: Date,
		required: true
	},
	lastPaymentId: {
		type: ObjectId,
		ref: "Payment"
	}
}, {
	timestamps: true,
	collection: "memberships",
	strict: true
});
var stripeWebhookEventSchema = new import_mongoose.Schema({
	stripeEventId: {
		type: String,
		required: true,
		unique: true
	},
	type: {
		type: String,
		required: true
	},
	processedAt: {
		type: Date,
		required: true,
		default: Date.now
	}
}, {
	timestamps: true,
	collection: "stripeWebhookEvents",
	versionKey: false
});
var syncLogSchema = new import_mongoose.Schema({
	source: {
		type: String,
		required: true,
		index: true
	},
	status: {
		type: String,
		enum: [
			"running",
			"complete",
			"failed"
		],
		required: true
	},
	startedAt: {
		type: Date,
		default: Date.now
	},
	finishedAt: { type: Date },
	recordsRead: {
		type: Number,
		min: 0,
		default: 0
	},
	recordsWritten: {
		type: Number,
		min: 0,
		default: 0
	},
	cursor: { type: String },
	errorSummary: {
		type: String,
		maxlength: 4e3
	},
	metadata: { type: Mixed }
}, {
	timestamps: true,
	collection: "propertySyncLogs"
});
syncLogSchema.index({
	source: 1,
	startedAt: -1
});
var storageObjectSchema = new import_mongoose.Schema({
	legacyPath: {
		type: String,
		required: true,
		unique: true
	},
	objectKey: {
		type: String,
		required: true,
		unique: true
	},
	contentType: { type: String },
	size: {
		type: Number,
		min: 0
	},
	etag: { type: String },
	url: { type: String },
	metadata: { type: Mixed }
}, {
	timestamps: true,
	collection: "storageObjects"
});
var monitorLeaseSchema = new import_mongoose.Schema({
	_id: {
		type: String,
		default: "saved-search-monitor"
	},
	lockedUntil: { type: Date },
	lastSearchId: { type: String },
	owner: { type: String }
}, {
	timestamps: true,
	collection: "jobLeases"
});
var agentLocationSchema = new import_mongoose.Schema({
	locationKey: {
		type: String,
		required: true
	},
	city: {
		type: String,
		trim: true
	},
	state: {
		type: String,
		trim: true,
		uppercase: true
	},
	zipCode: {
		type: String,
		trim: true
	},
	salesInLocation: {
		type: Number,
		min: 0
	},
	lastUpdatedAt: {
		type: Date,
		required: true
	}
}, { _id: false });
var realEstateAgentSchema = new import_mongoose.Schema({
	agentKey: {
		type: String,
		required: true,
		unique: true,
		index: true
	},
	name: {
		type: String,
		required: true,
		trim: true,
		index: true
	},
	profileImage: {
		type: String,
		trim: true
	},
	brokerage: {
		type: String,
		trim: true,
		index: true
	},
	rating: {
		type: Number,
		min: 0,
		max: 5
	},
	reviewCount: {
		type: Number,
		min: 0
	},
	salesPriceRange: {
		type: String,
		trim: true
	},
	salesLast12Months: {
		type: Number,
		min: 0,
		index: true
	},
	salesInSearchedCity: {
		type: Number,
		min: 0
	},
	city: {
		type: String,
		trim: true,
		index: true
	},
	state: {
		type: String,
		trim: true,
		uppercase: true,
		index: true
	},
	zipCode: {
		type: String,
		trim: true,
		index: true
	},
	locations: {
		type: [agentLocationSchema],
		default: []
	},
	zillowProfileUrl: {
		type: String,
		required: true,
		trim: true
	},
	source: {
		type: String,
		required: true,
		default: "Zillow"
	},
	lastUpdatedAt: {
		type: Date,
		required: true,
		index: true
	}
}, {
	timestamps: true,
	collection: "real_estate_agents",
	strict: true
});
realEstateAgentSchema.index({
	city: 1,
	state: 1,
	rating: -1
});
realEstateAgentSchema.index({
	zipCode: 1,
	rating: -1
});
realEstateAgentSchema.index({
	name: "text",
	brokerage: "text"
});
var agentSyncLogSchema = new import_mongoose.Schema({
	location: {
		type: String,
		required: true
	},
	status: {
		type: String,
		enum: [
			"running",
			"succeeded",
			"failed"
		],
		required: true
	},
	actorStatus: {
		type: String,
		trim: true
	},
	actorRunId: { type: String },
	datasetId: { type: String },
	recordsFetched: {
		type: Number,
		min: 0
	},
	recordsUpserted: {
		type: Number,
		min: 0
	},
	usageUsd: {
		type: Number,
		min: 0
	},
	error: {
		type: String,
		maxlength: 2e3
	},
	startedAt: {
		type: Date,
		required: true
	},
	finishedAt: { type: Date }
}, {
	timestamps: true,
	collection: "real_estate_agent_sync_logs"
});
agentSyncLogSchema.index({
	location: 1,
	createdAt: -1
});
var backlinkOpportunitySchema = new import_mongoose.Schema({
	domain: {
		type: String,
		required: true,
		trim: true,
		lowercase: true,
		maxlength: 253
	},
	domainUrl: {
		type: String,
		required: true,
		trim: true,
		maxlength: 2048
	},
	authorityMetric: {
		type: Number,
		min: 0,
		max: 100
	},
	category: {
		type: String,
		required: true,
		trim: true,
		maxlength: 80
	},
	contactName: {
		type: String,
		trim: true,
		maxlength: 160
	},
	contactEmail: {
		type: String,
		trim: true,
		lowercase: true,
		maxlength: 254
	},
	outreachStatus: {
		type: String,
		enum: [
			"prospect",
			"drafted",
			"sent",
			"responded",
			"acquired",
			"declined",
			"closed"
		],
		default: "prospect",
		index: true
	},
	outreachDraft: {
		type: String,
		maxlength: 1e4
	},
	responseNotes: {
		type: String,
		maxlength: 5e3
	},
	guestPost: {
		type: Boolean,
		default: false
	},
	backlinkUrl: {
		type: String,
		trim: true,
		maxlength: 2048
	},
	targetPage: {
		type: String,
		trim: true,
		maxlength: 2048
	},
	anchorText: {
		type: String,
		trim: true,
		maxlength: 300
	},
	linkType: {
		type: String,
		enum: [
			"unknown",
			"dofollow",
			"nofollow",
			"sponsored"
		],
		default: "unknown"
	},
	acquiredAt: { type: Date },
	verificationStatus: {
		type: String,
		enum: [
			"not_checked",
			"verified",
			"missing",
			"redirected",
			"changed"
		],
		default: "not_checked"
	},
	verifiedAt: { type: Date },
	followUpAt: { type: Date },
	notes: {
		type: String,
		maxlength: 1e4
	},
	createdBy: {
		type: String,
		required: true,
		maxlength: 120
	}
}, {
	timestamps: true,
	collection: "backlinkOpportunities"
});
backlinkOpportunitySchema.index({
	domain: 1,
	targetPage: 1
});
backlinkOpportunitySchema.index({
	followUpAt: 1,
	outreachStatus: 1
});
var User = model("User", userSchema);
var PropertyModel = model("Property", propertySchema);
var geocodeCacheSchema = new import_mongoose.Schema({
	addressKey: {
		type: String,
		required: true
	},
	normalizedAddress: {
		type: String,
		required: true
	},
	provider: {
		type: String,
		required: true
	},
	status: {
		type: String,
		enum: ["geocoded", "failed"],
		required: true
	},
	latitude: {
		type: Number,
		min: -90,
		max: 90
	},
	longitude: {
		type: Number,
		min: -180,
		max: 180
	},
	precision: { type: String },
	error: {
		type: String,
		maxlength: 300
	},
	attemptedAt: {
		type: Date,
		required: true
	}
}, {
	timestamps: true,
	collection: "propertyGeocodeCache"
});
geocodeCacheSchema.index({ addressKey: 1 }, { unique: true });
model("PropertyGeocodeCache", geocodeCacheSchema);
var AuthSession = model("AuthSession", refreshSessionSchema);
model("PasswordResetToken", passwordResetSchema);
model("EmailVerificationToken", emailVerificationSchema);
model("SavedSearch", savedSearchSchema);
var SavedSearchMatch = model("SavedSearchMatch", savedSearchMatchSchema);
var SavedSearchEvent = model("SavedSearchEvent", savedSearchEventSchema);
model("ListingIssueReport", issueReportSchema);
var CareerApplication = model("CareerApplication", careerApplicationSchema);
model("Favorite", favoriteSchema);
model("UserPreference", preferenceSchema);
model("PropertyComparison", comparisonSchema);
model("ChatSession", chatSessionSchema);
model("ChatMessage", chatMessageSchema);
model("KnowledgeBase", knowledgeBaseSchema);
model("ApiRateLimit", apiRateLimitSchema);
model("SearchCache", searchCacheSchema);
model("ContactInquiry", contactInquirySchema);
model("NewsletterSubscription", newsletterSchema);
model("Payment", paymentSchema);
model("Booking", bookingSchema);
model("Membership", membershipSchema);
model("StripeWebhookEvent", stripeWebhookEventSchema);
model("PropertySyncLog", syncLogSchema);
model("StorageObject", storageObjectSchema);
model("JobLease", monitorLeaseSchema);
var RealEstateAgent = model("RealEstateAgent", realEstateAgentSchema);
var AgentSyncLog = model("AgentSyncLog", agentSyncLogSchema);
var BacklinkOpportunity = model("BacklinkOpportunity", backlinkOpportunitySchema);
var connection;
/** Log actionable database failures without ever printing credentials embedded in a URI. */
function safeMongoError(error) {
	if (!(error instanceof Error)) return {
		name: "UnknownError",
		message: String(error).slice(0, 500)
	};
	const details = [];
	const seen = /* @__PURE__ */ new Set();
	const append = (candidate) => {
		if (!(candidate instanceof Error) || seen.has(candidate) || details.length >= 6) return;
		seen.add(candidate);
		const rawCode = "code" in candidate ? candidate.code : void 0;
		const code = typeof rawCode === "string" ? rawCode : "";
		const message = candidate.message.replace(/mongodb(?:\+srv)?:\/\/[^\s"'<>]+/gi, "mongodb://[redacted]").slice(0, 300);
		const detail = `${candidate.name || "Error"}${code ? ` (${code})` : ""}: ${message}`;
		if (!details.includes(detail)) details.push(detail);
		const reason = "reason" in candidate ? candidate.reason : void 0;
		if (reason instanceof Error) append(reason);
		if (reason && typeof reason === "object" && "servers" in reason && reason.servers instanceof Map) for (const server of reason.servers.values()) append(server?.error ?? server?.lastError);
		if ("cause" in candidate) append(candidate.cause);
	};
	append(error);
	return {
		name: error.name || "Error",
		message: details.join(" <- ").slice(0, 1600)
	};
}
/** Connects application persistence to the single Atlas database for Rylestate. */
function connectMongo() {
	if (import_mongoose.default.connection.readyState === 1) return Promise.resolve(import_mongoose.default);
	if (connection) return connection;
	const uri = process.env["MONGODB_URI"];
	if (!uri) throw new Error("MONGODB_URI is required to connect to the Rylestate database.");
	connection = import_mongoose.default.connect(uri, {
		dbName: "rylestate",
		bufferCommands: false,
		autoIndex: false,
		serverSelectionTimeoutMS: 1e4,
		connectTimeoutMS: 1e4
	}).catch((error) => {
		connection = void 0;
		throw error;
	});
	return connection;
}
//#endregion
export { PropertyModel as a, SavedSearchMatch as c, safeMongoError as d, CareerApplication as i, User as l, AuthSession as n, RealEstateAgent as o, BacklinkOpportunity as r, SavedSearchEvent as s, AgentSyncLog as t, connectMongo as u };
