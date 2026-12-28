# Rylestate blog automation

The root Express service schedules one article at 09:00, 14:00, and 19:00 Asia/Kolkata by default (`BLOG_TIMEZONE`). Each slot has a unique MongoDB key and a distributed lease. A ten-minute recovery job handles eligible transient failures and interrupted runs. New runs use a 24-hour retry window with increasing delays from ten to sixty minutes. Each generation makes up to three Ollama attempts. Historical runs without the new retry policy marker are preserved and are not automatically retried.

The system uses a curated evergreen topic pool that rotates through the requested categories. It instructs Ollama not to generate current market statistics, prices, rates, news, legal rules, financial claims, or external URLs. Validation rejects unverified numbers, legal claims, unchecked links, short articles, malformed headings, missing conclusions, and articles without five to seven FAQs. This reduces factual-risk exposure but does not replace human editorial review; language models can still make unsupported qualitative claims.

After validation, each scheduled article is saved and published in the existing MongoDB `blogs` collection. The backend then creates a separate GitHub Contents API commit for `src/content/blogs/<slug>.md`. The create-only request never overwrites an existing path. If an identical file is already present after a lost response, the retry recovers its commit SHA and URL; a different file at that path is reported as an error and is never replaced. GitHub failures do not undo the published MongoDB article. A backend retry worker retries due GitHub syncs every ten minutes without generating another article. GitHub attempt count, status, file path, SHA, commit URL, and last error are stored on the blog record and shown in Admin → Blog automation.

## Ollama service

Run Ollama on a persistent machine with enough memory for the selected model; monitor latency and memory before enabling scheduled production work.

```sh
ollama pull llama3.1:8b
OLLAMA_HOST=127.0.0.1:11434 ollama serve
```

Keep the Ollama port private. For a separate host, connect it through a private network or a TLS reverse proxy restricted to the Render service. The backend requires `OLLAMA_PROXY_TOKEN` and sends it as a Bearer token. Do not expose unauthenticated Ollama on the public internet.

## Render configuration

Set these server-only environment variables on the existing Render web service:

```text
OLLAMA_BASE_URL=https://your-private-ollama-host
OLLAMA_MODEL=llama3.1:8b
OLLAMA_PROXY_TOKEN=<proxy token>
GITHUB_TOKEN=<fine-grained token with Contents read/write access to Sneha-2045/kintsugi-homes>
GITHUB_OWNER=Sneha-2045
GITHUB_REPO=kintsugi-homes
GITHUB_BRANCH=main
BLOG_AUTOMATION_ENABLED=true
BLOG_DAILY_LIMIT=3
BLOG_TIMEZONE=Asia/Kolkata
BLOG_SCHEDULE_TIMES=09:00,14:00,19:00
```

Keep both tokens in the existing Render backend environment only. Never use `VITE_` prefixes or send either token to the browser. The GitHub token needs permission to read and create contents in the named repository and branch. Render does not run Ollama for this service. Keep automation paused until the Ollama endpoint is reachable from Render and the dashboard shows the model is configured. The dashboard setting can pause or resume scheduled generation without changing Render environment variables. The scheduler uses the configured three times and timezone (default Asia/Kolkata); GitHub retry processing runs every ten minutes.

Deploy the root Express service and the Vercel frontend. The backend exposes public published article reads and admin-only generation/edit/delete/publish controls. Admin operations require the existing Rylestate admin role.

## Admin workflow and endpoints

Open `/admin/blogs` to view counts, today’s target, Ollama and GitHub readiness, recent activity, generation errors, publication state, and GitHub commit status/SHA/errors. Admins can pause or resume scheduled automation, optionally generate one or three articles manually, edit the article and metadata, publish or unpublish, and delete. Manual generation is not needed for the 09:00, 14:00, or 19:00 schedule.

- `GET /api/blogs` — published article listing.
- `GET /api/blogs/:slug` — one published article.
- `GET /api/blogs?admin=1` and `GET /api/blogs/admin/stats` — admin listing and status.
- `GET /api/blogs/admin/test-ollama` — read-only model discovery using Ollama's `/api/tags` endpoint. It does not run inference or save a check result. A successful listing confirms model presence, not successful generation.
- `POST /api/blogs/generate` and `POST /api/blogs/generate-bulk` — admin-only manual generation.
- `PUT /api/blogs/admin/automation` — admin-only automation switch.
- `PUT /api/blogs/:id`, `DELETE /api/blogs/:id`, `POST /api/blogs/:id/publish` — admin article controls.
- `/sitemap-blogs.xml` — live published article sitemap, listed in the sitemap index.

Generated articles are available in the existing `/articles` pages with SEO metadata, Article and breadcrumb JSON-LD, visible FAQ content with FAQ schema, contextual internal links, and dynamic sitemap entries. The featured image description and alt text are saved for an editor; the app does not claim to create or host an image.

## Local checks

For a GitHub integration test beyond mocks, use a separate disposable repository and branch with synthetic Markdown in an isolated environment. Verify create, identical-file recovery and different-file rejection there. Keep the test disconnected from the production repository and database.

```sh
npm ci
npm run test:blog-automation
npm run build:node
```

Verify a scheduled commit in Admin → Blog automation: the article should show `published` and GitHub `committed`, with a SHA and a `View commit` link. In GitHub, check the repository's commit history for a separate `Add automated blog: <title>` commit and confirm the file is under `src/content/blogs/`. A GitHub error remains visible on the article and is retried without calling Ollama again. Tests use mocked API responses and do not generate production content or write to MongoDB.

To exercise a real generation, configure a reachable Ollama host in a non-production environment, start the Express server against a disposable or approved MongoDB database, enable automation, and call `POST /api/blogs/generate` as an admin. Verify the published article via `GET /api/blogs/:slug` and `/sitemap-blogs.xml`. The scheduler also runs at the three configured local times; do not call the bulk endpoint in production merely to verify it.
