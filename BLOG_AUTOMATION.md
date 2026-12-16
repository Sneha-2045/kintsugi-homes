# Rylestate blog automation

The root Express service schedules one article at 09:00, 14:00, and 19:00 Asia/Kolkata by default (`BLOG_TIMEZONE`). Each slot has a unique MongoDB key and a distributed lease, so concurrent Render instances cannot publish twice for one slot. A ten-minute recovery job retries failed or interrupted slots for the current local day. Each generation makes up to three Ollama attempts; a slot stops retrying after six persisted attempts. Articles are saved in the existing MongoDB database in the new `blogs` collection. Existing collections and documents are not changed.

The system uses a curated evergreen topic pool that rotates through the requested categories. It instructs Ollama not to generate current market statistics, prices, rates, news, legal rules, financial claims, or external URLs. Validation rejects unverified numbers, legal claims, unchecked links, short articles, malformed headings, missing conclusions, and articles without five to seven FAQs. This reduces factual-risk exposure but does not replace human editorial review; language models can still make unsupported qualitative claims. Review generated content in Admin → Blog automation.

## Ollama service

Run Ollama on a persistent machine with enough memory for the selected model. A 7B quantized model is a reasonable starting point for a CPU or modest GPU host; monitor latency and memory before enabling scheduled production work.

```sh
ollama pull qwen2.5:7b
OLLAMA_HOST=127.0.0.1:11434 ollama serve
```

Keep the Ollama port private. For a separate host, connect it through a private network or a TLS reverse proxy restricted to the Render service. The backend requires `OLLAMA_PROXY_TOKEN` and sends it as a Bearer token. Do not expose unauthenticated Ollama on the public internet.

## Render configuration

Set these server-only environment variables on the existing Render web service:

```text
OLLAMA_BASE_URL=https://your-private-ollama-host
OLLAMA_MODEL=qwen2.5:7b
OLLAMA_PROXY_TOKEN=<proxy token>
BLOG_AUTOMATION_ENABLED=true
BLOG_DAILY_LIMIT=3
BLOG_TIMEZONE=Asia/Kolkata
BLOG_SCHEDULE_TIMES=09:00,14:00,19:00
```

Use the timezone intended for the publishing audience. Render does not run Ollama for this service. Keep automation disabled until the Ollama endpoint is reachable from Render and the admin dashboard shows that the model is configured. The dashboard setting can pause or resume jobs without changing the Render environment.

Deploy the root Express service and the Vercel frontend. The backend exposes public published article reads and admin-only generation/edit/delete/publish controls. Admin operations require the existing Rylestate admin role.

## Admin workflow and endpoints

Open `/admin/blogs` to view counts, today’s target, provider readiness, recent activity, generation errors, and per-article logs. Admins can pause or resume scheduled automation, generate one or three articles manually, edit the article and metadata, publish or unpublish, and delete.

- `GET /api/blogs` — published article listing.
- `GET /api/blogs/:slug` — one published article.
- `GET /api/blogs?admin=1` and `GET /api/blogs/admin/stats` — admin listing and status.
- `POST /api/blogs/generate` and `POST /api/blogs/generate-bulk` — admin-only manual generation.
- `PUT /api/blogs/admin/automation` — admin-only automation switch.
- `PUT /api/blogs/:id`, `DELETE /api/blogs/:id`, `POST /api/blogs/:id/publish` — admin article controls.
- `/sitemap-blogs.xml` — live published article sitemap, listed in the sitemap index.

Generated articles are available in the existing `/articles` pages with SEO metadata, Article and breadcrumb JSON-LD, visible FAQ content with FAQ schema, contextual internal links, and dynamic sitemap entries. The featured image description and alt text are saved for an editor; the app does not claim to create or host an image.

## Local checks

```sh
npm ci
npm run test:blog-automation
npm run build:node
```

To exercise a real generation, configure a reachable Ollama host in a non-production environment, start the Express server against a disposable or approved MongoDB database, enable automation, and call `POST /api/blogs/generate` as an admin. Verify the published article via `GET /api/blogs/:slug` and `/sitemap-blogs.xml`. The scheduler also runs at the three configured local times; do not call the bulk endpoint in production merely to verify it.
