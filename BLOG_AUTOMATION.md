# Rylestate blog automation

The root Express service schedules one article at 09:00, 14:00, and 19:00 Asia/Kolkata (`BLOG_TIMEZONE`). Keep `BLOG_DAILY_LIMIT=3`. Each slot has a unique MongoDB key and a distributed lease. A ten-minute recovery job handles eligible transient failures and interrupted runs. New runs use a 24-hour retry window with increasing delays from ten to sixty minutes. Each generation makes up to three Ollama attempts. Image/provider failures use the same slot retry record and do not count as successful publications. Validated text is preserved in MongoDB so an image retry does not call Ollama again. Historical runs without the new retry policy marker are preserved and are not automatically retried.

The system uses a curated evergreen topic pool that rotates through the requested categories. It instructs Ollama not to generate current market statistics, prices, rates, news, legal rules, financial claims, or external URLs. Validation rejects unverified numbers, legal claims, unchecked links, short articles, malformed headings, missing conclusions, and articles without five to seven FAQs. This reduces factual-risk exposure but does not replace human editorial review; language models can still make unsupported qualitative claims.

After validation and duplicate checks, the backend generates one 16:9 WebP image with Replicate's `black-forest-labs/flux-schnell` model and uploads it to Cloudinary using a server-side signed upload. A deterministic per-blog Cloudinary public ID lets retries recover the same asset. Image URL, provider/model, Cloudinary IDs, dimensions, byte size, format, description, and alt text are saved to MongoDB before an article can be marked published. Image failure leaves the article unpublished and records the failure; the retry worker can resume from validated text. A published blog's `featuredImage` must be public HTTPS before GitHub sync. The GitHub Contents API creates `src/content/blogs/<slug>.md` with the featured image URL and alt text. Create-only behavior never overwrites an existing path. If an identical file is already present after a lost response, the retry recovers its commit SHA and URL; different content is never replaced. GitHub failures do not undo the MongoDB publication; the sync worker retries without generating another article.

Vercel is connected to the existing GitHub workflow. Optional Vercel API credentials let the admin dashboard read the latest production deployment state; this is a read-only check and does not create, redeploy, or promote a deployment. The dashboard distinguishes configured credentials from provider/model connectivity. A read-only connection check does not prove image generation or Cloudinary upload permissions; those are verified only by a successful production or approved non-production article run.

## Ollama service

Run Ollama on a persistent machine with enough memory for the selected model; monitor latency and memory before enabling scheduled production work.

```sh
ollama pull llama3.1:8b
OLLAMA_HOST=127.0.0.1:11434 ollama serve
```

Keep the Ollama port private. For a separate host, connect it through a private network or a TLS reverse proxy restricted to the Render service. The backend requires `OLLAMA_PROXY_TOKEN` and sends it as a Bearer token. Do not expose unauthenticated Ollama on the public internet.

For a MacBook Ollama instance, use the [Render Ollama tunnel guide](docs/ollama-render-tunnel.md) for a loopback-only Ollama listener, a bearer-authenticated Caddy proxy, and a Cloudflare Tunnel HTTPS hostname. The scheduler and recovery worker both hold scheduled generation until the live `/api/tags` check succeeds. Readiness errors include a sanitized endpoint host/class and common DNS, refusal, timeout, or reset causes; they never include the proxy token.

## Render configuration

Set these server-only environment variables on the existing Render web service:

```text
OLLAMA_BASE_URL=https://your-private-ollama-host
OLLAMA_MODEL=llama3.1:8b
OLLAMA_PROXY_TOKEN=<proxy token>
BLOG_IMAGE_PROVIDER=replicate
BLOG_IMAGE_MODEL=black-forest-labs/flux-schnell
REPLICATE_API_TOKEN=<Replicate API token>
CLOUDINARY_CLOUD_NAME=<Cloudinary cloud name>
CLOUDINARY_API_KEY=<Cloudinary API key>
CLOUDINARY_API_SECRET=<Cloudinary API secret>
GITHUB_TOKEN=<fine-grained token with Contents read/write access to Sneha-2045/kintsugi-homes>
GITHUB_OWNER=Sneha-2045
GITHUB_REPO=kintsugi-homes
GITHUB_BRANCH=main
BLOG_AUTOMATION_ENABLED=true
BLOG_DAILY_LIMIT=3
BLOG_TIMEZONE=Asia/Kolkata
BLOG_SCHEDULE_TIMES=09:00,14:00,19:00
# Optional, for read-only Vercel production deployment status in the admin dashboard:
VERCEL_API_TOKEN=<Vercel read-only/project-scoped API token>
VERCEL_PROJECT_ID=<Vercel project ID>
VERCEL_TEAM_ID=<optional Vercel team ID>
```

Keep Ollama, Replicate, Cloudinary API secret, GitHub, and Vercel tokens in the existing Render backend environment only. Never use `VITE_` prefixes or send them to the browser. The GitHub token needs permission to read and create contents in the named repository and branch. Render does not run Ollama for this service. Keep automation paused until the Ollama model check succeeds and Replicate/Cloudinary connectivity is verified. The dashboard's image check is read-only and does not generate or upload an image. Vercel status credentials are optional and only read deployment metadata. The dashboard setting can pause or resume scheduled generation without changing Render environment variables. The scheduler uses the configured three times and timezone; GitHub retry processing runs every ten minutes.

Deploy the root Express service and the Vercel frontend. The backend exposes public published article reads and admin-only generation/edit/delete/publish controls. Admin operations require the existing Rylestate admin role.

## Admin workflow and endpoints

Open `/admin/blogs` to view counts, today’s target, Ollama and GitHub readiness, recent activity, generation errors, publication state, and GitHub commit status/SHA/errors. Admins can pause or resume scheduled automation, optionally generate one or three articles manually, edit the article and metadata, publish or unpublish, and delete. Manual generation is not needed for the 09:00, 14:00, or 19:00 schedule.

- `GET /api/blogs` — published article listing.
- `GET /api/blogs/:slug` — one published article.
- `GET /api/blogs?admin=1` and `GET /api/blogs/admin/stats` — admin listing and status.
- `GET /api/blogs/admin/test-ollama` — read-only model discovery using Ollama's `/api/tags` endpoint. It does not run inference or save a check result. A successful listing confirms model presence, not successful generation.
- `GET /api/blogs/admin/test-image` — read-only Replicate model and Cloudinary account connectivity checks. It does not generate/upload an image; upload readiness is not claimed until a real article run succeeds.
- `GET /api/blogs/admin/deployment` — read-only latest production deployment check using optional Vercel API credentials.
- `POST /api/blogs/generate` and `POST /api/blogs/generate-bulk` — admin-only manual generation.
- `PUT /api/blogs/admin/automation` — admin-only automation switch.
- `PUT /api/blogs/:id`, `DELETE /api/blogs/:id`, `POST /api/blogs/:id/publish` — admin article controls.
- `/sitemap-blogs.xml` — live published article sitemap, listed in the sitemap index.

Generated articles are available in the existing `/articles` pages with the Cloudinary image used for Open Graph and Article JSON-LD, SEO metadata, Article and breadcrumb JSON-LD, visible FAQ content with FAQ schema, contextual internal links, and dynamic sitemap entries. New automation-generated articles cannot publish without a stored public HTTPS image and alt text.

## Local checks

For a GitHub integration test beyond mocks, use a separate disposable repository and branch with synthetic Markdown in an isolated environment. Verify create, identical-file recovery and different-file rejection there. Keep the test disconnected from the production repository and database.

```sh
npm ci
npm run test:blog-automation
npm run build:node
```

## Deployment checklist

1. In a non-production environment, provide a reachable Ollama host, `llama3.1:8b`, a Replicate API token, and Cloudinary credentials. Keep these values on the backend only.
2. Set `BLOG_IMAGE_PROVIDER=replicate`, `BLOG_IMAGE_MODEL=black-forest-labs/flux-schnell`, `BLOG_DAILY_LIMIT=3`, `BLOG_TIMEZONE=Asia/Kolkata`, and `BLOG_SCHEDULE_TIMES=09:00,14:00,19:00` in the backend environment. Verify GitHub repository and branch credentials as well.
3. Deploy the backend and frontend through the existing deployment workflow. This change does not deploy or alter production settings by itself.
4. Before enabling scheduled publishing, verify the admin read-only Ollama, image-provider, and Cloudinary connectivity checks. Confirm a successful end-to-end generated article in an isolated non-production database and repository, including image upload, MongoDB metadata, GitHub file creation, and Vercel deployment.
5. Verify the production schedule setting and automation switch explicitly with the owner. Keep it in its prior state until the checks above pass. No mocked check proves generation, upload, publication, or deployment works in production.

`VERCEL_API_TOKEN`, `VERCEL_PROJECT_ID`, and `VERCEL_TEAM_ID` are optional and only enable a read-only deployment status view. Vercel deployment remains driven by the existing GitHub integration; the blog engine does not deploy or promote a Vercel build.

Verify a scheduled commit in Admin → Blog automation: the article should show `published`, `imageStatus=ready`, a public Cloudinary URL, and GitHub `committed` with a SHA and a `View commit` link. Check the Vercel production status using its read-only dashboard check. In GitHub, confirm the file under `src/content/blogs/` includes the Cloudinary image URL and descriptive alt text. A GitHub error remains visible on the article and is retried without calling Ollama again. Tests use mocked API responses and do not generate production content or write to MongoDB.

To exercise a real generation, configure a reachable Ollama host in a non-production environment, start the Express server against a disposable or approved MongoDB database, enable automation, and call `POST /api/blogs/generate` as an admin. Verify the published article via `GET /api/blogs/:slug` and `/sitemap-blogs.xml`. The scheduler also runs at the three configured local times; do not call the bulk endpoint in production merely to verify it.
