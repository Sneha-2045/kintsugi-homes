import { useCallback, useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ExternalLink, Plus, RefreshCw, Save } from "lucide-react";
import { AdminGate } from "./index";
import { Button } from "@/components/common/Button";
import { PageShell } from "@/components/layout/PageShell";
import { localApi } from "@/lib/api";

type Opportunity = {
  id: string;
  domain: string;
  domainUrl: string;
  submissionUrl?: string;
  authorityMetric?: number;
  category: string;
  relevance?: string;
  contactName?: string;
  contactEmail?: string;
  outreachStatus: string;
  outreachDraft?: string;
  responseNotes?: string;
  guestPost?: boolean;
  backlinkUrl?: string;
  targetPage?: string;
  anchorText?: string;
  linkType: string;
  acquiredAt?: string;
  submittedAt?: string;
  verificationStatus: string;
  verifiedAt?: string;
  followUpAt?: string;
  notes?: string;
};
type Summary = {
  total: number;
  prospects: number;
  outreachActive: number;
  acquired: number;
  acquiredThisMonth: number;
  followUpsDue: number;
  verificationNeeded: number;
};
type GoogleMetrics = {
  configured?: boolean;
  message?: string;
  error?: string;
  dateRange?: { startDate: string; endDate: string };
  searchConsoleAvailable?: boolean;
  analyticsAvailable?: boolean;
  searchConsole?: {
    rows?: Array<{
      keys?: string[];
      clicks?: { value?: string };
      impressions?: { value?: string };
      ctr?: { value?: string };
      position?: { value?: string };
    }>;
  } | null;
  searchConsoleQueryReport?: {
    rows?: Array<{
      keys?: string[];
      clicks?: { value?: string };
      impressions?: { value?: string };
      ctr?: { value?: string };
      position?: { value?: string };
    }>;
  } | null;
  searchConsoleQueryReportAvailable?: boolean;
  searchConsoleSummary?: {
    rows?: Array<{
      clicks?: { value?: string };
      impressions?: { value?: string };
      ctr?: { value?: string };
      position?: { value?: string };
    }>;
  } | null;
  searchConsoleSummaryAvailable?: boolean;
  analytics?: {
    rows?: Array<{
      dimensionValues?: Array<{ value?: string }>;
      metricValues?: Array<{ value?: string }>;
    }>;
  } | null;
};
type FormState = {
  domain: string;
  domainUrl: string;
  submissionUrl: string;
  category: string;
  relevance: string;
  targetPage: string;
  contactName: string;
  contactEmail: string;
  authorityMetric: string;
  anchorText: string;
  guestPost: boolean;
};
const emptyForm: FormState = {
  domain: "",
  domainUrl: "https://",
  submissionUrl: "",
  category: "Real estate publication",
  relevance: "",
  targetPage: "",
  contactName: "",
  contactEmail: "",
  authorityMetric: "",
  anchorText: "",
  guestPost: false,
};
const statuses = ["prospect", "drafted", "sent", "responded", "acquired", "declined", "closed"];
const inputClass =
  "min-h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground";

async function adminApi<T>(path: string, init: RequestInit = {}) {
  return localApi<T>(path, init);
}

export const Route = createFileRoute("/_authenticated/admin/backlinks")({
  head: () => ({
    meta: [
      { title: "Backlink outreach | Rylestate admin" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: () => (
    <AdminGate>
      <BacklinksDashboard />
    </AdminGate>
  ),
});

function BacklinksDashboard() {
  const [items, setItems] = useState<Opportunity[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [filter, setFilter] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [google, setGoogle] = useState<GoogleMetrics | null>(null);
  const load = useCallback(async () => {
    setBusy(true);
    try {
      const body = await adminApi<{ items: Opportunity[]; summary: Summary }>(
        "/api/admin/backlinks",
        { cache: "no-store" },
      );
      setItems(body.items ?? []);
      setSummary(body.summary ?? null);
      setMessage("");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load records.");
    } finally {
      setBusy(false);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  useEffect(() => {
    void adminApi<GoogleMetrics>("/api/admin/backlinks/analytics", { cache: "no-store" })
      .then(setGoogle)
      .catch((error) =>
        setGoogle({
          error: error instanceof Error ? error.message : "Google reports unavailable.",
        }),
      );
  }, []);
  const visible = useMemo(
    () =>
      items.filter((item) =>
        `${item.domain} ${item.category} ${item.targetPage ?? ""} ${item.outreachStatus}`
          .toLowerCase()
          .includes(filter.toLowerCase()),
      ),
    [items, filter],
  );
  const queryRows = google?.searchConsoleQueryReport?.rows ?? [];
  const queryOpportunities = [...queryRows]
    .sort((a, b) => Number(b.impressions?.value ?? 0) - Number(a.impressions?.value ?? 0))
    .slice(0, 25);

  async function update(id: string, patch: Partial<Opportunity>) {
    await adminApi(`/api/admin/backlinks/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
    await load();
  }
  async function create(event: React.FormEvent) {
    event.preventDefault();
    setMessage("");
    const authority = Number(form.authorityMetric);
    const payload = {
      ...form,
      submissionUrl: form.submissionUrl || undefined,
      relevance: form.relevance || undefined,
      authorityMetric: form.authorityMetric ? authority : undefined,
    };
    delete (payload as Partial<typeof payload>).authorityMetric;
    if (form.authorityMetric) Object.assign(payload, { authorityMetric: authority });
    try {
      await adminApi("/api/admin/backlinks", { method: "POST", body: JSON.stringify(payload) });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save prospect.");
      return;
    }
    setForm(emptyForm);
    setMessage("Prospect saved.");
    await load();
  }
  async function draftOutreach(item: Opportunity) {
    const contact = item.contactName?.trim() || "there";
    const city =
      item.targetPage?.split("/").filter(Boolean).at(-1)?.replaceAll("-", " ") ||
      "our US real estate resources";
    const draft = `Subject: Resource for your readers interested in ${city}\n\nHi ${contact},\n\nI found your work at ${item.domain} and thought this resource may help readers researching ${city}: ${item.targetPage || "[target Rylestate page]"}.\n\nRylestate maintains current US property and rental listings and is developing location-specific market resources. If it fits your editorial guidelines, would you consider referencing it? I’m happy to share the methodology or supporting data.\n\nThanks,\nRylestate`;
    await update(item.id, { outreachDraft: draft, outreachStatus: "drafted" });
  }
  async function remove(item: Opportunity) {
    if (!window.confirm(`Delete the prospect record for ${item.domain}?`)) return;
    try {
      await adminApi(`/api/admin/backlinks/${encodeURIComponent(item.id)}`, { method: "DELETE" });
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not delete prospect.");
    }
  }

  return (
    <PageShell
      title="Backlink outreach"
      description="Manage relevant editorial prospects, draft personalized outreach, record placements, and track follow-ups. No email is sent automatically."
    >
      {summary ? (
        <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Prospects", summary.prospects],
            ["Outreach active", summary.outreachActive],
            ["Backlinks acquired", summary.acquired],
            ["Acquired this month", summary.acquiredThisMonth],
            ["Follow-ups due", summary.followUpsDue],
            ["Verification needed", summary.verificationNeeded],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-border bg-card p-4">
              <p className="text-sm text-muted-foreground">{label}</p>
              <p className="mt-1 text-2xl font-semibold">{value}</p>
            </div>
          ))}
        </div>
      ) : null}
      <section className="mb-8 rounded-2xl border border-border bg-card p-5 md:p-6">
        <h2 className="text-lg font-semibold">Search visibility and referral report</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Last 90 complete days ·{" "}
          {google?.dateRange
            ? `${google.dateRange.startDate} – ${google.dateRange.endDate}`
            : "Waiting for Google reporting"}
        </p>
        {!google ? (
          <p className="mt-3 text-sm text-muted-foreground">
            Loading Google Search Console and Analytics 4 reports…
          </p>
        ) : google.message || google.error ? (
          <p className="mt-3 text-sm text-muted-foreground">{google.message || google.error}</p>
        ) : (
          <div className="mt-4 grid gap-6 md:grid-cols-2">
            <div>
              <h3 className="font-medium">Google Search Console</h3>
              {google.searchConsoleAvailable ? (
                <>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {(google.searchConsole?.rows ?? [])
                      .reduce((sum, row) => sum + Number(row.clicks?.value ?? 0), 0)
                      .toLocaleString()}{" "}
                    clicks ·{" "}
                    {(google.searchConsole?.rows ?? [])
                      .reduce((sum, row) => sum + Number(row.impressions?.value ?? 0), 0)
                      .toLocaleString()}{" "}
                    impressions across reported pages
                  </p>
                  <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                    {google.searchConsole?.rows?.slice(0, 5).map((row) => (
                      <li key={row.keys?.[0]} className="break-all">
                        {row.keys?.[0]} · {row.clicks?.value ?? 0} clicks
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="mt-1 text-sm text-muted-foreground">
                  Not connected or access has not been granted.
                </p>
              )}
            </div>
            <div>
              <h3 className="font-medium">GA4 referral traffic</h3>
              {google.analyticsAvailable ? (
                <>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {(google.analytics?.rows ?? [])
                      .reduce((sum, row) => sum + Number(row.metricValues?.[0]?.value ?? 0), 0)
                      .toLocaleString()}{" "}
                    sessions ·{" "}
                    {(google.analytics?.rows ?? [])
                      .reduce((sum, row) => sum + Number(row.metricValues?.[1]?.value ?? 0), 0)
                      .toLocaleString()}{" "}
                    active users
                  </p>
                  <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                    {google.analytics?.rows?.slice(0, 8).map((row, i) => (
                      <li
                        key={`${row.dimensionValues?.[0]?.value}-${row.dimensionValues?.[1]?.value}-${i}`}
                        className="break-all"
                      >
                        {row.dimensionValues?.[0]?.value} → {row.dimensionValues?.[1]?.value} ·{" "}
                        {row.metricValues?.[0]?.value ?? 0} sessions
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="mt-1 text-sm text-muted-foreground">
                  Not connected or access has not been granted.
                </p>
              )}
            </div>
          </div>
        )}
        {google?.searchConsoleSummaryAvailable ? (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {(() => {
              const row = google.searchConsoleSummary?.rows?.[0];
              return [
                ["Search clicks", Number(row?.clicks?.value ?? 0).toLocaleString()],
                ["Impressions", Number(row?.impressions?.value ?? 0).toLocaleString()],
                ["Average CTR", `${(Number(row?.ctr?.value ?? 0) * 100).toFixed(1)}%`],
                ["Average position", Number(row?.position?.value ?? 0).toFixed(1)],
              ];
            })().map(([label, value]) => (
              <div key={label} className="rounded-xl border border-border bg-background p-3">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="mt-1 text-xl font-semibold">{value}</p>
              </div>
            ))}
          </div>
        ) : null}
        <div className="mt-6">
          <h3 className="font-medium">Search queries to review</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Near-page-one rows are positions 10–50. Low-CTR rows are below 1% with at least 20
            impressions; review query relevance manually before changing a page.
          </p>
          {google?.searchConsoleQueryReportAvailable ? (
            queryOpportunities.length ? (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs text-muted-foreground">
                      <th className="p-2">Query</th>
                      <th className="p-2">Clicks</th>
                      <th className="p-2">Impressions</th>
                      <th className="p-2">CTR</th>
                      <th className="p-2">Avg position</th>
                      <th className="p-2">Opportunity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {queryOpportunities.map((row, index) => {
                      const impressions = Number(row.impressions?.value ?? 0);
                      const position = Number(row.position?.value ?? 0);
                      const lowCtr = impressions >= 20 && Number(row.ctr?.value ?? 0) < 0.01;
                      const nearPageOne = position >= 10 && position <= 50;
                      return (
                        <tr
                          className="border-b border-border/60"
                          key={`${row.keys?.[0] ?? "query"}-${index}`}
                        >
                          <td className="max-w-[320px] p-2">
                            {row.keys?.[0] ?? "(query hidden by Google)"}
                          </td>
                          <td className="p-2">{Number(row.clicks?.value ?? 0).toLocaleString()}</td>
                          <td className="p-2">{impressions.toLocaleString()}</td>
                          <td className="p-2">{(Number(row.ctr?.value ?? 0) * 100).toFixed(1)}%</td>
                          <td className="p-2">{position.toFixed(1)}</td>
                          <td className="p-2 text-xs text-muted-foreground">
                            {[nearPageOne ? "Position 10–50" : "", lowCtr ? "CTR under 1%" : ""]
                              .filter(Boolean)
                              .join(" · ") || "Review relevance"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">
                Search Console returned no query rows for this period.
              </p>
            )
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">
              Query-level data is unavailable until Search Console credentials and access are
              configured on the backend.
            </p>
          )}
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          Google reporting requires server-only service account credentials and read access to the
          configured properties. Backlink verification and outreach status remain manually recorded.
        </p>
      </section>
      <section className="mb-8 rounded-2xl border border-border bg-card p-5 md:p-6">
        <h2 className="text-lg font-semibold">Add a prospect</h2>
        <p className="mb-4 mt-1 text-sm text-muted-foreground">
          Prioritize relevant sites with real audiences. Store only public business contact details.
        </p>
        <form
          onSubmit={(event) => void create(event)}
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
        >
          <input
            className={inputClass}
            placeholder="Domain (example.com)"
            value={form.domain}
            onChange={(e) => setForm({ ...form, domain: e.target.value })}
            required
          />
          <input
            className={inputClass}
            placeholder="Website URL (HTTPS)"
            type="url"
            value={form.domainUrl}
            onChange={(e) => setForm({ ...form, domainUrl: e.target.value })}
            required
          />
          <input
            className={inputClass}
            placeholder="Submission URL (optional)"
            type="url"
            value={form.submissionUrl}
            onChange={(e) => setForm({ ...form, submissionUrl: e.target.value })}
          />
          <input
            className={inputClass}
            placeholder="Category"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            required
          />
          <input
            className={inputClass}
            placeholder="Relevance / audience fit"
            value={form.relevance}
            onChange={(e) => setForm({ ...form, relevance: e.target.value })}
          />
          <input
            className={inputClass}
            placeholder="Target Rylestate page"
            value={form.targetPage}
            onChange={(e) => setForm({ ...form, targetPage: e.target.value })}
          />
          <input
            className={inputClass}
            placeholder="Contact name"
            value={form.contactName}
            onChange={(e) => setForm({ ...form, contactName: e.target.value })}
          />
          <input
            className={inputClass}
            placeholder="Contact email"
            type="email"
            value={form.contactEmail}
            onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
          />
          <input
            className={inputClass}
            placeholder="Authority score (optional, 0–100)"
            type="number"
            min="0"
            max="100"
            value={form.authorityMetric}
            onChange={(e) => setForm({ ...form, authorityMetric: e.target.value })}
          />
          <input
            className={inputClass}
            placeholder="Suggested natural anchor"
            value={form.anchorText}
            onChange={(e) => setForm({ ...form, anchorText: e.target.value })}
          />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.guestPost}
              onChange={(e) => setForm({ ...form, guestPost: e.target.checked })}
            />
            Guest-post opportunity
          </label>
          <div className="sm:col-span-2 lg:col-span-3">
            <Button type="submit">
              <Plus className="h-4 w-4" /> Save prospect
            </Button>
          </div>
        </form>
      </section>
      <div className="mb-4 flex flex-wrap gap-3">
        <input
          className={`${inputClass} max-w-sm`}
          placeholder="Filter by domain, category, page, status"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
        <Button variant="outline" onClick={() => void load()}>
          <RefreshCw className="h-4 w-4" /> Refresh
        </Button>
      </div>
      {message ? (
        <p role="status" className="mb-4 text-sm text-muted-foreground">
          {message}
        </p>
      ) : null}
      {busy && !items.length ? (
        <p className="text-sm text-muted-foreground">Loading opportunities…</p>
      ) : null}
      <ul className="space-y-4">
        {visible.map((item) => (
          <li key={item.id} className="rounded-2xl border border-border bg-card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <a
                  href={item.domainUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1 font-semibold hover:text-primary-light"
                >
                  {item.domain}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <p className="mt-1 text-sm text-muted-foreground">
                  {item.category}
                  {item.authorityMetric != null ? ` · authority score ${item.authorityMetric}` : ""}
                  {item.guestPost ? " · guest post" : ""}
                </p>
                {item.relevance ? (
                  <p className="mt-1 text-xs text-muted-foreground">Relevance: {item.relevance}</p>
                ) : null}
                {item.submissionUrl ? (
                  <a
                    href={item.submissionUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="mt-1 inline-flex items-center gap-1 text-xs text-primary-light hover:underline"
                  >
                    Open submission page <ExternalLink className="h-3 w-3" />
                  </a>
                ) : null}
                {item.targetPage ? (
                  <p className="mt-1 break-all text-xs text-muted-foreground">
                    Target: {item.targetPage}
                  </p>
                ) : null}
              </div>
              <div className="flex items-center gap-2">
                <select
                  className={`${inputClass} w-36`}
                  value={item.outreachStatus}
                  onChange={(e) =>
                    void update(item.id, { outreachStatus: e.target.value }).catch((error) =>
                      setMessage(error.message),
                    )
                  }
                >
                  {statuses.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <button
                  className="text-sm text-destructive hover:underline"
                  onClick={() => void remove(item)}
                >
                  Delete
                </button>
              </div>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <input
                aria-label="Backlink URL"
                className={inputClass}
                placeholder="Acquired backlink URL"
                value={item.backlinkUrl ?? ""}
                onChange={(e) =>
                  setItems((all) =>
                    all.map((x) => (x.id === item.id ? { ...x, backlinkUrl: e.target.value } : x)),
                  )
                }
                onBlur={(e) =>
                  void update(item.id, { backlinkUrl: e.target.value }).catch((error) =>
                    setMessage(error.message),
                  )
                }
              />
              <input
                aria-label="Anchor text"
                className={inputClass}
                placeholder="Anchor text"
                value={item.anchorText ?? ""}
                onChange={(e) =>
                  setItems((all) =>
                    all.map((x) => (x.id === item.id ? { ...x, anchorText: e.target.value } : x)),
                  )
                }
                onBlur={(e) =>
                  void update(item.id, { anchorText: e.target.value }).catch((error) =>
                    setMessage(error.message),
                  )
                }
              />
              <select
                aria-label="Link type"
                className={inputClass}
                value={item.linkType}
                onChange={(e) =>
                  void update(item.id, { linkType: e.target.value }).catch((error) =>
                    setMessage(error.message),
                  )
                }
              >
                {["unknown", "dofollow", "nofollow", "sponsored"].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
              <select
                aria-label="Verification status"
                className={inputClass}
                value={item.verificationStatus}
                onChange={(e) =>
                  void update(item.id, {
                    verificationStatus: e.target.value,
                    verifiedAt: new Date().toISOString(),
                  }).catch((error) => setMessage(error.message))
                }
              >
                {["not_checked", "verified", "missing", "redirected", "changed"].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <label className="text-xs text-muted-foreground">
                Date submitted
                <input
                  type="date"
                  className={`${inputClass} mt-1`}
                  value={
                    item.submittedAt ? new Date(item.submittedAt).toISOString().slice(0, 10) : ""
                  }
                  onChange={(e) =>
                    void update(item.id, {
                      submittedAt: e.target.value ? new Date(e.target.value).toISOString() : "",
                    }).catch((error) => setMessage(error.message))
                  }
                />
              </label>
              <label className="text-xs text-muted-foreground">
                Schedule follow-up
                <input
                  type="datetime-local"
                  className={`${inputClass} mt-1`}
                  value={
                    item.followUpAt ? new Date(item.followUpAt).toISOString().slice(0, 16) : ""
                  }
                  onChange={(e) =>
                    void update(item.id, {
                      followUpAt: e.target.value ? new Date(e.target.value).toISOString() : "",
                    }).catch((error) => setMessage(error.message))
                  }
                />
              </label>
              <label className="text-xs text-muted-foreground">
                Acquired date
                <input
                  type="date"
                  className={`${inputClass} mt-1`}
                  value={
                    item.acquiredAt ? new Date(item.acquiredAt).toISOString().slice(0, 10) : ""
                  }
                  onChange={(e) =>
                    void update(item.id, {
                      acquiredAt: e.target.value ? new Date(e.target.value).toISOString() : "",
                    }).catch((error) => setMessage(error.message))
                  }
                />
              </label>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => void draftOutreach(item).catch((error) => setMessage(error.message))}
              >
                <Save className="h-4 w-4" /> Draft outreach
              </Button>
              {item.contactEmail ? (
                <a
                  className="inline-flex min-h-9 items-center rounded-md border border-border px-3 text-sm hover:bg-elevated"
                  href={`mailto:${encodeURIComponent(item.contactEmail)}?subject=${encodeURIComponent(`Editorial resource for ${item.domain}`)}&body=${encodeURIComponent(item.outreachDraft ?? "")}`}
                >
                  Open in email app
                </a>
              ) : null}
            </div>
            {item.outreachDraft ? (
              <details className="mt-3">
                <summary className="cursor-pointer text-sm font-medium">Outreach draft</summary>
                <textarea
                  className={`${inputClass} mt-2 min-h-40 py-3`}
                  value={item.outreachDraft}
                  onChange={(e) =>
                    setItems((all) =>
                      all.map((x) =>
                        x.id === item.id ? { ...x, outreachDraft: e.target.value } : x,
                      ),
                    )
                  }
                  onBlur={(e) =>
                    void update(item.id, { outreachDraft: e.target.value }).catch((error) =>
                      setMessage(error.message),
                    )
                  }
                />
              </details>
            ) : null}
            <textarea
              aria-label="Notes"
              className={`${inputClass} mt-3 min-h-20 py-3`}
              placeholder="Research notes, replies, or verification details"
              value={item.notes ?? ""}
              onChange={(e) =>
                setItems((all) =>
                  all.map((x) => (x.id === item.id ? { ...x, notes: e.target.value } : x)),
                )
              }
              onBlur={(e) =>
                void update(item.id, { notes: e.target.value }).catch((error) =>
                  setMessage(error.message),
                )
              }
            />
          </li>
        ))}
      </ul>
      {!busy && !visible.length ? (
        <p className="rounded-xl border border-border p-8 text-center text-sm text-muted-foreground">
          No backlink opportunities match this view.
        </p>
      ) : null}
    </PageShell>
  );
}
