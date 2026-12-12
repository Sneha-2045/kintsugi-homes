import { connectMongo } from "./mongo.ts";
import {
  MortgageRateHistoryCache,
  MortgageRateRefreshState,
  MortgageRateSnapshot,
} from "./models.ts";

const API_URL = "https://api.api-ninjas.com/v2/mortgagerate";
const DAY = 24 * 60 * 60 * 1000;
const periods = { "1m": 30, "3m": 90, "6m": 183, "1y": 365, "5y": 1826 } as const;
export type MortgageHistoryPeriod = keyof typeof periods;
type RateDto = { date: string; frm30: number; frm15: number; fetchedAt: Date };
export type CurrentMortgageRates =
  | {
      available: false;
      rates: null;
      previous: null;
      stale: false;
      warning: string;
    }
  | {
      available: true;
      rates: RateDto;
      previous: RateDto | null;
      stale: boolean;
      warning?: string;
    };

type ProviderRate = { date?: unknown; frm_30?: unknown; frm_15?: unknown };
const asRate = (value: unknown) => {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) && parsed > 0 && parsed < 100 ? parsed : undefined;
};
const asDate = (value: unknown) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? undefined : date;
};
const dateString = (date: Date) => date.toISOString().slice(0, 10);
const rangeFor = (period: MortgageHistoryPeriod, now = new Date()) => {
  const to = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const from = new Date(to.getTime() - periods[period] * DAY);
  return { from, to };
};
const freshUntil = (ms: number) => new Date(Date.now() + ms);
let currentRefresh: Promise<void> | undefined;

async function providerRequest(params: Record<string, string> = {}) {
  const key = process.env["API_NINJAS_KEY"];
  if (!key)
    throw Object.assign(new Error("Mortgage rate service is not configured."), {
      code: "NOT_CONFIGURED",
    });
  const url = new URL(API_URL);
  for (const [name, value] of Object.entries(params)) url.searchParams.set(name, value);
  const response = await fetch(url, {
    headers: { "X-Api-Key": key },
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    const err = new Error(
      response.status === 401 || response.status === 403
        ? "Mortgage rate provider rejected the configured subscription or credentials."
        : response.status === 429
          ? "Mortgage rate provider quota was reached. Cached data is being used when available."
          : `Mortgage rate provider returned HTTP ${response.status}.`,
    );
    Object.assign(err, {
      status: response.status,
      code:
        response.status === 429
          ? "RATE_LIMITED"
          : response.status === 401 || response.status === 403
            ? "PROVIDER_AUTH"
            : "PROVIDER_ERROR",
    });
    throw err;
  }
  const result: unknown = await response.json();
  if (!Array.isArray(result))
    throw new Error("Mortgage rate provider returned an unexpected response.");
  return result as ProviderRate[];
}

function parseRates(rows: ProviderRate[]) {
  return rows.flatMap((row) => {
    const publishedDate = asDate(row.date);
    const frm30 = asRate(row.frm_30);
    const frm15 = asRate(row.frm_15);
    return publishedDate && frm30 && frm15 ? [{ publishedDate, frm30, frm15 }] : [];
  });
}

async function storeRates(rows: ProviderRate[]) {
  const parsed = parseRates(rows);
  const fetchedAt = new Date();
  if (parsed.length)
    await MortgageRateSnapshot.bulkWrite(
      parsed.map((row) => ({
        updateOne: {
          filter: { publishedDate: row.publishedDate },
          update: { $set: { ...row, fetchedAt, source: "api-ninjas" } },
          upsert: true,
        },
      })),
      { ordered: false },
    );
  return parsed;
}

export async function refreshMortgageRates() {
  if (!process.env["API_NINJAS_KEY"]) return { refreshed: false, reason: "not-configured" };
  if (currentRefresh) {
    await currentRefresh;
    return { refreshed: true, coalesced: true };
  }
  currentRefresh = (async () => {
    await connectMongo();
    const state = await MortgageRateRefreshState.findById("current").lean();
    if (state?.retryAfter && new Date(state.retryAfter).getTime() > Date.now()) return;
    await MortgageRateRefreshState.findByIdAndUpdate(
      "current",
      { $set: { lastAttemptAt: new Date(), retryAfter: freshUntil(60 * 60 * 1000) } },
      { upsert: true },
    );
    try {
      await storeRates(await providerRequest());
      await MortgageRateRefreshState.findByIdAndUpdate(
        "current",
        { $set: { lastAttemptAt: new Date(), retryAfter: freshUntil(DAY), lastError: "" } },
        { upsert: true },
      );
    } catch (error) {
      await MortgageRateRefreshState.findByIdAndUpdate(
        "current",
        {
          $set: {
            lastError: errorMessage(error),
            retryAfter: freshUntil(60 * 60 * 1000),
          },
        },
        { upsert: true },
      );
      throw error;
    }
  })();
  try {
    await currentRefresh;
    return { refreshed: true };
  } finally {
    currentRefresh = undefined;
  }
}

export async function getCurrentMortgageRates(
  options: { refreshIfStale?: boolean } = {},
): Promise<CurrentMortgageRates> {
  await connectMongo();
  let latest = await MortgageRateSnapshot.findOne().sort({ publishedDate: -1 }).lean();
  if (
    options.refreshIfStale !== false &&
    (!latest || Date.now() - new Date(latest.fetchedAt).getTime() > DAY)
  ) {
    try {
      await refreshMortgageRates();
      latest = await MortgageRateSnapshot.findOne().sort({ publishedDate: -1 }).lean();
    } catch (error) {
      if (!latest)
        return {
          available: false,
          rates: null,
          previous: null,
          stale: false,
          warning: errorMessage(error),
        };
      return {
        available: true,
        rates: dto(latest),
        previous: await previousRate(latest.publishedDate),
        stale: true,
        warning: errorMessage(error),
      };
    }
  }
  if (!latest) {
    const state = await MortgageRateRefreshState.findById("current").lean();
    return {
      available: false,
      rates: null,
      previous: null,
      stale: false,
      warning:
        state?.lastError ||
        (process.env["API_NINJAS_KEY"]
          ? "No published rates are available yet."
          : "Mortgage rates are not configured yet."),
    };
  }
  return {
    available: true,
    rates: dto(latest),
    previous: await previousRate(latest.publishedDate),
    stale: Date.now() - new Date(latest.fetchedAt).getTime() > DAY,
  };
}

function dto(row: { publishedDate: Date; frm30: number; frm15: number; fetchedAt: Date }) {
  return {
    date: new Date(row.publishedDate).toISOString().slice(0, 10),
    frm30: row.frm30,
    frm15: row.frm15,
    fetchedAt: row.fetchedAt,
  };
}
async function previousRate(date: Date) {
  const row = await MortgageRateSnapshot.findOne({ publishedDate: { $lt: date } })
    .sort({ publishedDate: -1 })
    .lean();
  return row ? dto(row) : null;
}
function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Mortgage rates could not be refreshed.";
}

export async function getMortgageRateHistory(period: MortgageHistoryPeriod) {
  await connectMongo();
  const { from, to } = rangeFor(period);
  const rangeKey = `${period}:${dateString(from)}:${dateString(to)}`;
  let cache = await MortgageRateHistoryCache.findOne({ rangeKey }).lean();
  if (!cache || new Date(cache.expiresAt).getTime() <= Date.now()) {
    const recentFailure = await MortgageRateHistoryCache.findOne({
      available: false,
      expiresAt: { $gt: new Date() },
    })
      .sort({ updatedAt: -1 })
      .lean();
    if (recentFailure) {
      cache = await MortgageRateHistoryCache.findOneAndUpdate(
        { rangeKey },
        {
          $set: {
            rangeKey,
            from,
            to,
            expiresAt: recentFailure.expiresAt,
            available: false,
            note: recentFailure.note,
          },
        },
        { upsert: true, new: true },
      ).lean();
    } else
      try {
        const rows = await providerRequest({
          min_date: dateString(from),
          max_date: dateString(to),
        });
        const parsed = await storeRates(rows);
        cache = await MortgageRateHistoryCache.findOneAndUpdate(
          { rangeKey },
          {
            $set: {
              rangeKey,
              from,
              to,
              expiresAt: freshUntil(30 * DAY),
              available: true,
              note: undefined,
            },
          },
          { upsert: true, new: true },
        ).lean();
        return {
          available: true,
          period,
          from: dateString(from),
          to: dateString(to),
          rates: parsed
            .sort((a, b) => a.publishedDate.getTime() - b.publishedDate.getTime())
            .map((r) => ({ date: dateString(r.publishedDate), frm30: r.frm30, frm15: r.frm15 })),
          note: null,
        };
      } catch (error) {
        const note = errorMessage(error);
        cache = await MortgageRateHistoryCache.findOneAndUpdate(
          { rangeKey },
          {
            $set: {
              rangeKey,
              from,
              to,
              expiresAt: freshUntil(60 * 60 * 1000),
              available: false,
              note,
            },
          },
          { upsert: true, new: true },
        ).lean();
      }
  }
  const rates = await MortgageRateSnapshot.find({ publishedDate: { $gte: from, $lte: to } })
    .sort({ publishedDate: 1 })
    .lean();
  return {
    available: Boolean(cache?.available),
    period,
    from: dateString(from),
    to: dateString(to),
    rates: rates.map((r) => ({
      date: dateString(new Date(r.publishedDate)),
      frm30: r.frm30,
      frm15: r.frm15,
    })),
    note: cache?.available
      ? null
      : (cache?.note ?? "Historical rates are not available from the configured subscription."),
  };
}

export function mortgageRatePeriod(value: unknown): MortgageHistoryPeriod | undefined {
  return typeof value === "string" && value in periods
    ? (value as MortgageHistoryPeriod)
    : undefined;
}
