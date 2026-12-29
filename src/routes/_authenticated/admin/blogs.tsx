import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "@/lib/api";
import { PageShell } from "@/components/layout/PageShell";
import { Button } from "@/components/common/Button";
import { isCurrentUserAdmin } from "@/lib/property-db";

type BlogItem = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  metaTitle: string;
  metaDescription: string;
  status: string;
  publishedAt?: string;
  generationMethod: string;
  generationAttempts: number;
  generationError?: string;
  generationLog: string[];
  githubCommitStatus: string;
  githubCommitSha?: string;
  githubCommitUrl?: string;
  githubCommitPath?: string;
  githubCommitError?: string;
  githubCommitAttempts: number;
  githubCommittedAt?: string;
  featuredImageDescription?: string;
  imageAlt?: string;
  featuredImage?: string | null;
  imageStatus?: string;
  featuredImageProvider?: string;
};
type Stats = {
  total: number;
  published: number;
  failed: number;
  generating: number;
  today: number;
  monthlyPublished: number;
  dailyTarget: number;
  enabled: boolean;
  timezone: string;
  scheduleTimes: string[];
  todaySlots: Array<{
    time: string;
    scheduledKey: string;
    status: string;
    attempts: number;
    nextRetryAt?: string | null;
    error?: string | null;
    blogSlug?: string | null;
    githubCommitStatus?: string | null;
  }>;
  llm: { provider: string; model: string; configured: boolean };
  githubConfigured: boolean;
  scheduler: {
    running: boolean;
    startedAt?: string | null;
    jobCount: number;
    nextScheduledAt?: string | null;
    lastExecution: null | {
      scheduledKey: string;
      status: string;
      startedAt?: string;
      finishedAt?: string;
      attempts: number;
      error?: string;
      blogSlug?: string;
      githubCommitStatus?: string;
      githubCommitSha?: string;
      githubCommitUrl?: string;
    };
  };
  image: {
    configured: boolean;
    provider: string;
    model: string;
    fallbackProvider: string | null;
  };
  vercel: { configured: boolean };
};
type GenerationResult = {
  blog: {
    id: string;
    title: string;
    slug: string;
    status: string;
    publishedAt?: string;
    githubCommitStatus?: string;
    githubCommitSha?: string;
    githubCommitUrl?: string;
    githubCommitError?: string;
  };
};

export const Route = createFileRoute("/_authenticated/admin/blogs")({
  head: () => ({ meta: [{ title: "Blog automation — Rylestate admin" }] }),
  component: () => (
    <BlogGate>
      <BlogAutomation />
    </BlogGate>
  ),
});

function BlogGate({ children }: { children: React.ReactNode }) {
  const { data: isAdmin, isPending } = useQuery({
    queryKey: ["is-admin"],
    queryFn: isCurrentUserAdmin,
  });
  if (isPending) return <PageShell title="Loading…" />;
  if (!isAdmin)
    return (
      <PageShell
        title="Admin access required"
        description="An admin account is required to manage automated articles."
      />
    );
  return <>{children}</>;
}

function BlogAutomation() {
  const client = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Partial<BlogItem>>({});
  const [generatedBlog, setGeneratedBlog] = useState<GenerationResult["blog"] | null>(null);
  const { data, isPending, error } = useQuery({
    queryKey: ["admin-blogs"],
    queryFn: () => api<{ blogs: BlogItem[]; total: number }>("/api/blogs?admin=1&limit=100"),
  });
  const {
    data: stats,
    error: statsError,
    isPending: statsPending,
    refetch: refetchStats,
  } = useQuery({
    queryKey: ["admin-blog-stats"],
    queryFn: () => api<Stats>("/api/blogs/admin/stats"),
    refetchInterval: 30_000,
  });
  const refresh = () =>
    Promise.all([
      client.invalidateQueries({ queryKey: ["admin-blogs"] }),
      client.invalidateQueries({ queryKey: ["admin-blog-stats"] }),
    ]);
  const generate = useMutation({
    mutationFn: (bulk: boolean) =>
      api<GenerationResult | { blogs: BlogItem[] }>(
        "/api/blogs/" + (bulk ? "generate-bulk" : "generate"),
        { method: "POST", body: "{}" },
      ),
    onSuccess: (result) => {
      if ("blog" in result) setGeneratedBlog(result.blog);
    },
    onSettled: () => void refresh(),
  });
  const toggle = useMutation({
    mutationFn: (enabled: boolean) =>
      api("/api/blogs/admin/automation", { method: "PUT", body: JSON.stringify({ enabled }) }),
    onSuccess: refresh,
  });
  const testLlm = useMutation({
    mutationFn: () =>
      api<{
        ok: boolean;
        provider: string;
        model: string;
        status: string;
        checkedAt: string;
        latencyMs: number;
        error: string | null;
      }>("/api/blogs/admin/test-llm", { method: "GET" }),
  });
  const testImage = useMutation({
    mutationFn: () =>
      api<{
        configured: boolean;
        provider: string;
        model: string;
        providerConnection: string;
        storageConnection: string;
        fallbackProvider: string | null;
        fallbackConfigured: boolean;
        fallbackConnection: string;
        uploadVerified: boolean;
        checkedAt: string;
        error: string | null;
      }>("/api/blogs/admin/test-image", { method: "GET" }),
  });
  const checkDeployment = useMutation({
    mutationFn: () =>
      api<{
        configured: boolean;
        status: string;
        checkedAt: string;
        deploymentUrl: string | null;
        commitSha: string | null;
        error: string | null;
      }>("/api/blogs/admin/deployment", { method: "GET" }),
  });
  const update = useMutation({
    mutationFn: ({ id, values }: { id: string; values: Partial<BlogItem> }) =>
      api(`/api/blogs/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(values) }),
    onSuccess: () => {
      setEditingId(null);
      void refresh();
    },
  });
  const publish = useMutation({
    mutationFn: ({ id, published }: { id: string; published: boolean }) =>
      api(`/api/blogs/${encodeURIComponent(id)}/publish`, {
        method: "POST",
        body: JSON.stringify({ published }),
      }),
    onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: (id: string) => api(`/api/blogs/${encodeURIComponent(id)}`, { method: "DELETE" }),
    onSuccess: refresh,
  });

  return (
    <PageShell
      title="Blog automation"
      description="Review generated articles, schedule settings, publishing status, and SEO details."
    >
      {statsPending && <p role="status">Loading automation statistics…</p>}
      {statsError && (
        <div role="alert" className="mb-4 rounded-lg border border-destructive/40 p-3">
          Automation statistics could not be loaded. Check the API connection. {statsError.message}
          <Button variant="outline" onClick={() => void refetchStats()}>
            Retry
          </Button>
        </div>
      )}
      {stats ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Total articles", stats.total],
              ["Published", stats.published],
              ["Failed", stats.failed],
              ["Published today", `${stats.today} / ${stats.dailyTarget}`],
              ["Published this month", stats.monthlyPublished],
            ].map(([label, value]) => (
              <div key={String(label)} className="rounded-xl border border-border bg-card p-4">
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="mt-1 text-2xl font-bold">{value}</p>
              </div>
            ))}
          </div>
          <section className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card p-5">
            <div>
              <h2 className="font-semibold">Daily schedule</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {stats.scheduleTimes.join(" · ")} ({stats.timezone}) · target {stats.dailyTarget}{" "}
                articles per day
              </p>
              <p className="mt-1 text-sm">
                Article generation: {stats.llm.provider} / {stats.llm.model} —{" "}
                {testLlm.data
                  ? testLlm.data.ok
                    ? `connection verified (${testLlm.data.latencyMs} ms)`
                    : `${testLlm.data.status}: ${testLlm.data.error}`
                  : stats.llm.configured
                    ? "configured; live connection has not been verified"
                    : "provider configuration is incomplete"}
                .
              </p>
              <p className="mt-1 text-sm">
                GitHub publishing{" "}
                {stats.githubConfigured
                  ? "is configured; write access has not been verified"
                  : "needs a backend token and repository settings"}
                .
              </p>
              <p className="mt-2 text-sm">
                Scheduler: {stats.scheduler.running ? "running" : "not running"} ·{" "}
                {stats.scheduler.jobCount} jobs
                {stats.scheduler.startedAt
                  ? ` · started ${new Date(stats.scheduler.startedAt).toLocaleString()}`
                  : ""}
              </p>
              <p className="mt-1 text-sm">
                Next scheduled run:{" "}
                {stats.scheduler.nextScheduledAt
                  ? new Date(stats.scheduler.nextScheduledAt).toLocaleString()
                  : "unavailable"}
              </p>
              {stats.scheduler.lastExecution ? (
                <div className="mt-1 text-sm">
                  <p>
                    Last execution: {stats.scheduler.lastExecution.status} ·{" "}
                    {stats.scheduler.lastExecution.scheduledKey} ·{" "}
                    {stats.scheduler.lastExecution.attempts} attempt(s)
                  </p>
                  {stats.scheduler.lastExecution.blogSlug ? (
                    <p>Blog: {stats.scheduler.lastExecution.blogSlug}</p>
                  ) : null}
                  {stats.scheduler.lastExecution.githubCommitSha ? (
                    <p className="break-all">
                      GitHub SHA: {stats.scheduler.lastExecution.githubCommitSha}
                    </p>
                  ) : null}
                  {stats.scheduler.lastExecution.githubCommitUrl ? (
                    <a
                      className="underline"
                      href={stats.scheduler.lastExecution.githubCommitUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open latest commit
                    </a>
                  ) : null}
                  {stats.scheduler.lastExecution.error ? (
                    <p role="alert" className="text-destructive">
                      {stats.scheduler.lastExecution.error}
                    </p>
                  ) : null}
                </div>
              ) : (
                <p className="mt-1 text-sm text-muted-foreground">
                  No scheduled execution has been recorded yet.
                </p>
              )}
              <div className="mt-3 space-y-1" aria-label="Today's scheduled blog slots">
                <p className="text-sm font-medium">Today’s scheduled slots</p>
                {stats.todaySlots.map((slot) => (
                  <p key={slot.scheduledKey} className="text-sm text-muted-foreground">
                    {slot.time} — {slot.status} · {slot.attempts} attempt(s)
                    {slot.blogSlug ? ` · ${slot.blogSlug}` : ""}
                    {slot.nextRetryAt
                      ? ` · retry ${new Date(slot.nextRetryAt).toLocaleString()}`
                      : ""}
                    {slot.error ? ` · ${slot.error}` : ""}
                  </p>
                ))}
              </div>
              <div className="mt-3 space-y-1 text-sm">
                <p>
                  Featured images: {stats.image.configured ? "configured" : "not fully configured"}{" "}
                  · {stats.image.provider} / {stats.image.model}
                  {stats.image.fallbackProvider
                    ? ` · fallback: ${stats.image.fallbackProvider}`
                    : ""}
                </p>
                <p>
                  Vercel status API:{" "}
                  {stats.vercel.configured
                    ? "configured; check to verify latest production deployment"
                    : "not configured"}
                </p>
              </div>
              {testLlm.data ? (
                <p
                  className={`mt-2 text-sm ${testLlm.data.ok ? "text-muted-foreground" : "text-destructive"}`}
                  role="status"
                >
                  Gemini readiness: {testLlm.data.status} · {testLlm.data.model} ·{" "}
                  {testLlm.data.latencyMs} ms
                  {testLlm.data.error
                    ? ` · ${testLlm.data.error}`
                    : " · model metadata verified; no content generated"}
                </p>
              ) : null}
              {testImage.data ? (
                <p
                  className={`mt-2 text-sm ${testImage.data.error ? "text-destructive" : "text-muted-foreground"}`}
                  role="status"
                >
                  Image checks at {new Date(testImage.data.checkedAt).toLocaleString()}:{" "}
                  {testImage.data.provider} {testImage.data.providerConnection}; Pixabay fallback{" "}
                  {testImage.data.fallbackProvider
                    ? `${testImage.data.fallbackConnection}${testImage.data.fallbackConfigured ? "" : " (not configured)"}`
                    : "not enabled"}
                  ; Cloudinary {testImage.data.storageConnection}; upload not exercised.
                  {testImage.data.error
                    ? ` ${testImage.data.error}`
                    : " Credentials and read access verified; no image was generated or uploaded."}
                </p>
              ) : null}
              {checkDeployment.data ? (
                <p
                  className={`mt-2 text-sm ${checkDeployment.data.status === "error" ? "text-destructive" : "text-muted-foreground"}`}
                  role="status"
                >
                  Vercel production deployment: {checkDeployment.data.status}
                  {checkDeployment.data.deploymentUrl
                    ? ` · ${checkDeployment.data.deploymentUrl}`
                    : ""}
                  {checkDeployment.data.commitSha ? ` · ${checkDeployment.data.commitSha}` : ""}
                  {checkDeployment.data.error ? ` · ${checkDeployment.data.error}` : ""}
                </p>
              ) : null}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                disabled={testLlm.isPending}
                onClick={() => testLlm.mutate()}
              >
                {testLlm.isPending ? "Checking Gemini…" : "Check Gemini readiness"}
              </Button>
              <Button
                variant="outline"
                disabled={testImage.isPending}
                onClick={() => testImage.mutate()}
              >
                {testImage.isPending ? "Checking image services…" : "Check image services"}
              </Button>
              <Button
                variant="outline"
                disabled={checkDeployment.isPending}
                onClick={() => checkDeployment.mutate()}
              >
                {checkDeployment.isPending ? "Checking Vercel…" : "Check Vercel deployment"}
              </Button>
              <Button
                variant="outline"
                disabled={toggle.isPending}
                onClick={() => toggle.mutate(!stats.enabled)}
              >
                {stats.enabled ? "Pause automation" : "Enable automation"}
              </Button>
              <Button
                variant="outline"
                disabled={generate.isPending}
                onClick={() => generate.mutate(false)}
              >
                Run Blog Generation Now
              </Button>
              <Button disabled={generate.isPending} onClick={() => generate.mutate(true)}>
                Generate three now
              </Button>
            </div>
          </section>
        </>
      ) : null}
      {generate.error ||
      toggle.error ||
      testLlm.error ||
      testImage.error ||
      checkDeployment.error ||
      update.error ||
      publish.error ||
      remove.error ? (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm"
        >
          {
            (
              generate.error ||
              toggle.error ||
              testLlm.error ||
              testImage.error ||
              checkDeployment.error ||
              update.error ||
              publish.error ||
              (remove.error as Error)
            ).message
          }
        </p>
      ) : null}
      {generatedBlog ? (
        <p className="mt-4 rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm">
          Generated “{generatedBlog.title}” —{" "}
          <a className="underline" href={`/articles/${generatedBlog.slug}`}>
            /articles/{generatedBlog.slug}
          </a>
          <span>
            {" · "}
            {generatedBlog.status}
            {" · ID "}
            {generatedBlog.id}
          </span>
          <span>
            {" · GitHub "}
            {generatedBlog.githubCommitStatus ?? "queued for synchronization"}
          </span>
          {generatedBlog.githubCommitUrl ? (
            <a
              className="ml-2 underline"
              href={generatedBlog.githubCommitUrl}
              target="_blank"
              rel="noreferrer"
            >
              View commit
            </a>
          ) : null}
          {generatedBlog.githubCommitError ? (
            <span className="block text-destructive">{generatedBlog.githubCommitError}</span>
          ) : null}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="mt-4 text-sm text-destructive">
          {(error as Error).message}
        </p>
      ) : null}
      {isPending ? (
        <p className="mt-6 text-sm text-muted-foreground">Loading blog activity…</p>
      ) : null}
      <ul className="mt-6 grid gap-4">
        {data?.blogs.map((blog) => (
          <li key={blog.id} className="rounded-xl border border-border bg-card p-5">
            {editingId === blog.id ? (
              <div className="grid gap-3">
                <label className="text-sm">
                  Title
                  <input
                    className="mt-1 w-full rounded-lg border border-border bg-background p-2"
                    value={draft.title ?? blog.title}
                    onChange={(event) => setDraft({ ...draft, title: event.target.value })}
                  />
                </label>
                <label className="text-sm">
                  Meta description
                  <input
                    className="mt-1 w-full rounded-lg border border-border bg-background p-2"
                    value={draft.metaDescription ?? blog.metaDescription}
                    onChange={(event) =>
                      setDraft({ ...draft, metaDescription: event.target.value })
                    }
                  />
                </label>
                <label className="text-sm">
                  Article Markdown
                  <textarea
                    rows={18}
                    className="mt-1 w-full rounded-lg border border-border bg-background p-3 font-mono text-sm"
                    value={draft.content ?? blog.content}
                    onChange={(event) => setDraft({ ...draft, content: event.target.value })}
                  />
                </label>
                <div className="flex gap-2">
                  <Button
                    disabled={update.isPending}
                    onClick={() => update.mutate({ id: blog.id, values: draft })}
                  >
                    Save changes
                  </Button>
                  <Button variant="outline" onClick={() => setEditingId(null)}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold uppercase tracking-wide text-primary-light">
                      {blog.category} · {blog.status}
                    </p>
                    <h2 className="mt-1 text-xl font-semibold">{blog.title}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      /articles/{blog.slug} · {blog.generationMethod} · {blog.generationAttempts}{" "}
                      attempt(s)
                    </p>
                    <p className="mt-2 text-sm">{blog.metaDescription}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Featured image: {blog.imageStatus ?? "legacy"}
                      {blog.featuredImageProvider ? ` · ${blog.featuredImageProvider}` : ""}
                      {blog.featuredImage ? (
                        <>
                          {" · "}
                          <a
                            className="underline"
                            href={blog.featuredImage}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Open image
                          </a>
                        </>
                      ) : (
                        " · not stored"
                      )}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditingId(blog.id);
                        setDraft({});
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={publish.isPending}
                      onClick={() =>
                        publish.mutate({ id: blog.id, published: blog.status !== "published" })
                      }
                    >
                      {blog.status === "published" ? "Unpublish" : "Publish"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={remove.isPending}
                      onClick={() => remove.mutate(blog.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
                {blog.featuredImageDescription || blog.imageAlt ? (
                  <div className="mt-3 rounded-lg bg-elevated p-3 text-sm">
                    <p>
                      <strong>Suggested featured image:</strong>{" "}
                      {blog.featuredImageDescription || "Not provided"}
                    </p>
                    <p className="mt-1">
                      <strong>Suggested alt text:</strong> {blog.imageAlt || "Not provided"}
                    </p>
                  </div>
                ) : null}
                {blog.generationError ? (
                  <p className="mt-3 text-sm text-destructive">{blog.generationError}</p>
                ) : null}
                <div className="mt-3 rounded-lg border border-border bg-elevated p-3 text-sm">
                  <p>
                    <strong>Publication:</strong> {blog.status}
                    {blog.publishedAt ? ` · ${new Date(blog.publishedAt).toLocaleString()}` : ""}
                  </p>
                  <p className="mt-1">
                    <strong>GitHub commit:</strong> {blog.githubCommitStatus} ·{" "}
                    {blog.githubCommitAttempts} attempt(s)
                  </p>
                  {blog.githubCommitPath ? (
                    <p className="mt-1 break-all">File: {blog.githubCommitPath}</p>
                  ) : null}
                  {blog.githubCommitSha ? (
                    <p className="mt-1 break-all">
                      SHA: {blog.githubCommitSha}{" "}
                      {blog.githubCommitUrl ? (
                        <a
                          className="underline"
                          href={blog.githubCommitUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          View commit
                        </a>
                      ) : null}
                    </p>
                  ) : null}
                  {blog.githubCommittedAt ? (
                    <p className="mt-1">
                      Committed: {new Date(blog.githubCommittedAt).toLocaleString()}
                    </p>
                  ) : null}
                  {blog.githubCommitError ? (
                    <p role="alert" className="mt-2 text-destructive">
                      GitHub error: {blog.githubCommitError}
                    </p>
                  ) : null}
                </div>
                {blog.generationLog.length ? (
                  <details className="mt-3 text-sm">
                    <summary className="cursor-pointer font-medium">Generation log</summary>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
                      {blog.generationLog.slice(-10).map((entry, index) => (
                        <li key={`${blog.id}-${index}`}>{entry}</li>
                      ))}
                    </ul>
                  </details>
                ) : null}
              </>
            )}
          </li>
        ))}
      </ul>
    </PageShell>
  );
}
