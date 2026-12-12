import { Types } from "mongoose";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { resolveAuthUser } from "@/server/auth-router";
import { connectMongo, safeMongoError } from "@/server/mongo";
import { BacklinkOpportunity } from "@/server/models";

const statuses = [
  "prospect",
  "drafted",
  "sent",
  "responded",
  "acquired",
  "declined",
  "closed",
] as const;
const linkTypes = ["unknown", "dofollow", "nofollow", "sponsored"] as const;
const verificationStatuses = [
  "not_checked",
  "verified",
  "missing",
  "redirected",
  "changed",
] as const;
const url = z
  .string()
  .trim()
  .max(2048)
  .refine((value) => {
    try {
      return new URL(value).protocol === "https:";
    } catch {
      return false;
    }
  }, "Use a valid HTTPS URL.");

const fields = {
  domain: z.string().trim().min(1).max(253),
  domainUrl: url,
  submissionUrl: url.optional(),
  authorityMetric: z.number().min(0).max(100).optional(),
  category: z.string().trim().min(1).max(80),
  relevance: z.string().trim().max(1000).optional(),
  contactName: z.string().trim().max(160).optional(),
  contactEmail: z.union([z.literal(""), z.string().trim().email().max(254)]).optional(),
  outreachStatus: z.enum(statuses).optional(),
  outreachDraft: z.string().max(10000).optional(),
  responseNotes: z.string().max(5000).optional(),
  guestPost: z.boolean().optional(),
  backlinkUrl: z.union([z.literal(""), url]).optional(),
  targetPage: z.string().trim().max(2048).optional(),
  anchorText: z.string().trim().max(300).optional(),
  linkType: z.enum(linkTypes).optional(),
  acquiredAt: z.union([z.literal(""), z.coerce.date()]).optional(),
  submittedAt: z.union([z.literal(""), z.coerce.date()]).optional(),
  verificationStatus: z.enum(verificationStatuses).optional(),
  verifiedAt: z.union([z.literal(""), z.coerce.date()]).optional(),
  followUpAt: z.union([z.literal(""), z.coerce.date()]).optional(),
  notes: z.string().max(10000).optional(),
};
const createSchema = z.object(fields);
const updateSchema = z.object(fields).partial();

function cleanInput<T extends Record<string, unknown>>(value: T) {
  const out: Record<string, unknown> = { ...value };
  for (const key of ["acquiredAt", "submittedAt", "verifiedAt", "followUpAt"])
    if (out[key] === "") out[key] = null;
  if (typeof out["domain"] === "string")
    out["domain"] = out["domain"].toLowerCase().replace(/^www\./, "");
  return out;
}

async function requireAdmin(request: Request) {
  let user: Awaited<ReturnType<typeof resolveAuthUser>>;
  try {
    user = await resolveAuthUser(request);
  } catch {
    user = undefined;
  }
  if (user?.roles.includes("admin")) return user;
  return undefined;
}

function unauthorized() {
  return Response.json({ error: "Administrator access is required." }, { status: 401 });
}

export async function listBacklinks(request: Request) {
  if (!(await requireAdmin(request))) return unauthorized();
  try {
    await connectMongo();
    const items = await BacklinkOpportunity.find().sort({ updatedAt: -1 }).limit(1000).lean();
    const start = new Date();
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
    const next = new Date(start);
    next.setMonth(next.getMonth() + 1);
    const acquiredThisMonth = items.filter(
      (item) => item.acquiredAt && item.acquiredAt >= start && item.acquiredAt < next,
    ).length;
    const summary = {
      total: items.length,
      prospects: items.filter((item) => ["prospect", "drafted"].includes(item.outreachStatus))
        .length,
      outreachActive: items.filter((item) => ["sent", "responded"].includes(item.outreachStatus))
        .length,
      acquired: items.filter((item) => item.outreachStatus === "acquired").length,
      acquiredThisMonth,
      followUpsDue: items.filter(
        (item) =>
          item.followUpAt &&
          item.followUpAt <= new Date() &&
          !["acquired", "declined", "closed"].includes(item.outreachStatus),
      ).length,
      verificationNeeded: items.filter(
        (item) => item.backlinkUrl && item.verificationStatus === "not_checked",
      ).length,
    };
    return Response.json(
      { items: items.map((item) => ({ ...item, id: String(item._id) })), summary },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    console.error("[backlinks] List failed", safeMongoError(error));
    return Response.json({ error: "Backlink opportunities could not be loaded." }, { status: 503 });
  }
}

export async function createBacklink(request: Request) {
  const user = await requireAdmin(request);
  if (!user) return unauthorized();
  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid backlink opportunity." },
      { status: 400 },
    );
  try {
    await connectMongo();
    const created = await BacklinkOpportunity.create({
      ...cleanInput(parsed.data as Record<string, unknown>),
      createdBy: user.id,
    });
    return Response.json(
      { item: { ...created.toObject(), id: String(created._id) } },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("[backlinks] Create failed", safeMongoError(error));
    return Response.json({ error: "Backlink opportunity could not be saved." }, { status: 503 });
  }
}

export async function updateBacklink(request: Request, id: string) {
  if (!(await requireAdmin(request))) return unauthorized();
  if (!Types.ObjectId.isValid(id))
    return Response.json({ error: "Invalid opportunity ID." }, { status: 400 });
  const parsed = updateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid backlink update." },
      { status: 400 },
    );
  try {
    await connectMongo();
    const patch = cleanInput(parsed.data as Record<string, unknown>);
    if (parsed.data.outreachStatus === "sent" && parsed.data.submittedAt === undefined)
      patch["submittedAt"] = new Date();
    if (parsed.data.outreachStatus === "acquired" && parsed.data.acquiredAt === undefined)
      patch["acquiredAt"] = new Date();
    if (parsed.data.verificationStatus && parsed.data.verifiedAt === undefined)
      patch["verifiedAt"] = new Date();
    const item = await BacklinkOpportunity.findByIdAndUpdate(
      id,
      { $set: patch },
      { new: true, runValidators: true },
    ).lean();
    if (!item) return Response.json({ error: "Opportunity not found." }, { status: 404 });
    return Response.json(
      { item: { ...item, id: String(item._id) } },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("[backlinks] Update failed", safeMongoError(error));
    return Response.json({ error: "Backlink opportunity could not be updated." }, { status: 503 });
  }
}

export async function deleteBacklink(request: Request, id: string) {
  if (!(await requireAdmin(request))) return unauthorized();
  if (!Types.ObjectId.isValid(id))
    return Response.json({ error: "Invalid opportunity ID." }, { status: 400 });
  try {
    await connectMongo();
    const item = await BacklinkOpportunity.findByIdAndDelete(id);
    if (!item) return Response.json({ error: "Opportunity not found." }, { status: 404 });
    return Response.json({ deleted: true });
  } catch (error) {
    console.error("[backlinks] Delete failed", safeMongoError(error));
    return Response.json({ error: "Backlink opportunity could not be deleted." }, { status: 503 });
  }
}

function rollingQuarterRange() {
  const now = new Date();
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 3));
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - 89);
  const format = (date: Date) => date.toISOString().slice(0, 10);
  return { startDate: format(start), endDate: format(end) };
}

function searchConsoleRequest(
  siteUrl: string,
  authorization: Record<string, string>,
  dateRange: { startDate: string; endDate: string },
  dimensions?: string[],
  rowLimit = 250,
) {
  return fetch(
    `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`,
    {
      method: "POST",
      headers: authorization,
      body: JSON.stringify({ ...dateRange, ...(dimensions ? { dimensions } : {}), rowLimit }),
      signal: AbortSignal.timeout(15_000),
    },
  ).then(async (response) =>
    response.ok ? response.json() : Promise.reject(new Error("Search Console report unavailable.")),
  );
}

async function googleToken() {
  const email = process.env["GOOGLE_SERVICE_ACCOUNT_EMAIL"]?.trim();
  const key = process.env["GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY"]?.replaceAll("\\n", "\n");
  if (!email || !key) return null;
  const now = Math.floor(Date.now() / 1000);
  const assertion = jwt.sign(
    {
      iss: email,
      scope:
        "https://www.googleapis.com/auth/webmasters.readonly https://www.googleapis.com/auth/analytics.readonly",
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
    },
    key,
    { algorithm: "RS256" },
  );
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error("Google authorization failed.");
  const result = (await response.json()) as { access_token?: string };
  return result.access_token ?? null;
}

export async function backlinkAnalytics(request: Request) {
  if (!(await requireAdmin(request))) return unauthorized();
  const siteUrl = process.env["GOOGLE_SEARCH_CONSOLE_SITE_URL"]?.trim();
  const propertyId = process.env["GOOGLE_ANALYTICS_PROPERTY_ID"]?.trim();
  const dateRange = rollingQuarterRange();
  const configured = Boolean(
    process.env["GOOGLE_SERVICE_ACCOUNT_EMAIL"] &&
    process.env["GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY"],
  );
  if (!configured || (!siteUrl && !propertyId))
    return Response.json({
      configured: false,
      dateRange,
      message:
        "Set Google service account credentials and the Search Console site URL and/or GA4 property ID on the server to enable these reports.",
    });
  try {
    const token = await googleToken();
    if (!token) return Response.json({ configured: false, dateRange });
    const authorization = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
    const summaryTask = siteUrl
      ? searchConsoleRequest(siteUrl, authorization, dateRange, undefined, 1)
      : Promise.resolve(null);
    const queryTask = siteUrl
      ? searchConsoleRequest(siteUrl, authorization, dateRange, ["query"], 250)
      : Promise.resolve(null);
    const pageTask = siteUrl
      ? searchConsoleRequest(siteUrl, authorization, dateRange, ["page"], 25)
      : Promise.resolve(null);
    const analyticsTask =
      propertyId && /^\d+$/.test(propertyId)
        ? fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`, {
            method: "POST",
            headers: authorization,
            body: JSON.stringify({
              dateRanges: [{ ...dateRange }],
              dimensions: [{ name: "sessionSourceMedium" }, { name: "pagePath" }],
              metrics: [{ name: "sessions" }, { name: "activeUsers" }],
              dimensionFilter: {
                filter: {
                  fieldName: "sessionMedium",
                  stringFilter: { matchType: "EXACT", value: "referral" },
                },
              },
              limit: 50,
            }),
            signal: AbortSignal.timeout(15_000),
          }).then(async (response) =>
            response.ok
              ? response.json()
              : Promise.reject(new Error("Analytics referral report unavailable.")),
          )
        : Promise.resolve(null);
    const [summary, queries, pages, analytics] = await Promise.allSettled([
      summaryTask,
      queryTask,
      pageTask,
      analyticsTask,
    ]);
    return Response.json(
      {
        configured: true,
        dateRange,
        searchConsoleSummary: summary.status === "fulfilled" ? summary.value : null,
        searchConsoleSummaryAvailable: summary.status === "fulfilled" && summary.value != null,
        searchConsoleQueryReport: queries.status === "fulfilled" ? queries.value : null,
        searchConsoleQueryReportAvailable: queries.status === "fulfilled" && queries.value != null,
        searchConsole: pages.status === "fulfilled" ? pages.value : null,
        searchConsoleAvailable: pages.status === "fulfilled" && pages.value != null,
        analytics: analytics.status === "fulfilled" ? analytics.value : null,
        analyticsAvailable: analytics.status === "fulfilled" && analytics.value != null,
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch {
    return Response.json(
      {
        configured: true,
        dateRange,
        error:
          "Google reporting could not be loaded. Check server configuration and property permissions.",
      },
      { status: 503 },
    );
  }
}
