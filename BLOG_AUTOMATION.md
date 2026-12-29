# Rylestate blog automation

The root Express service runs at most three scheduled publications per Asia/Kolkata day, at 09:00, 14:00, and 19:00. MongoDB slot keys, daily-cap checks, and distributed leases prevent duplicate work across instances. Recovery workers resume eligible interrupted runs with bounded retry windows. A run is not marked published until validated content, a verified public image, MongoDB persistence, and the existing publication workflow succeed.

## Gemini article generation

Blog content uses Google's Gemini Developer API through its documented REST interface. `AI_PROVIDER=gemini`, `GEMINI_API_KEY`, and `GEMINI_MODEL` are required on the backend. The current default model is `gemini-4-hydrogen`; the model remains configurable. Readiness performs a read-only `GET /v1beta/models/{model}` and requires the model to advertise `generateContent`. It does not generate an article. Generation posts to `/v1beta/models/{model}:generateContent`, asks for JSON output, and validates the returned article before it enters the image and publication workflow.

Temporary network, quota/rate-limit, timeout, and server errors receive bounded retries with exponential delays. Invalid credentials and invalid model/request responses are reported as errors without logging the API key or provider response body. Startup recovery and scheduled recovery remain blocked unless Gemini model readiness and image-provider readiness pass.

Gemini is instructed to write original, evergreen housing education. It avoids unsupported market statistics, prices, rates, news, legal rules, financial claims, and external URLs. Validation rejects unverified numbers, legal claims, unchecked links, short articles, malformed headings, missing conclusions, and articles without five to seven FAQs. This reduces factual risk but does not replace editorial review.

## Images and publishing

After article validation and duplicate checks, the backend sends the title, category, image direction, and article content to Google's Gemini image model through the documented Interactions API. It requests a 16:9 image, validates the returned image bytes and dimensions, converts them to WebP with `sharp`, then uploads through the existing signed Cloudinary flow. Cloudinary's deterministic per-blog IDs let retries recover the same asset. Image URL, provider/model, Cloudinary IDs, dimensions, byte size, format, description, and alt text are saved to MongoDB before publication. Image failures keep the article unpublished and preserve eligible generated text for retry. Text and image readiness use separate read-only model metadata checks, and both verify Cloudinary credentials/access for image readiness.

GitHub synchronization creates `src/content/blogs/<slug>.md` on the configured branch and never overwrites an existing file. An identical file can be recovered after a lost API response; different content at that path is left untouched. GitHub sync retries without regenerating the article. Vercel deploys through the existing GitHub integration; the optional dashboard deployment check only reads deployment metadata.

Scheduled recovery resumes a draft with `contentValidatedAt` and a complete body without requesting Gemini text generation again. Persisted image-provider failures and legacy Replicate/Pexels/Pixabay markers remain eligible for recovery with Gemini image generation. Interrupted `running` slots are considered only after the stale-run interval; recovery also requires both the slot lease and global generation lease to be expired, followed by the normal atomic lease acquisition. The unique scheduled-key and slug indexes remain the final duplicate guards.

## Render backend environment

Configure these values on the existing Render backend. Keep API keys server-only; do not use `VITE_` prefixes.

```text
AI_PROVIDER=gemini
GEMINI_API_KEY=<Google AI Studio API key>
GEMINI_MODEL=gemini-4-hydrogen
BLOG_AUTOMATION_ENABLED=true
BLOG_DAILY_LIMIT=3
BLOG_TIMEZONE=Asia/Kolkata
BLOG_SCHEDULE_TIMES=09:00,14:00,19:00
CLOUDINARY_CLOUD_NAME=<Cloudinary cloud name>
CLOUDINARY_API_KEY=<Cloudinary API key>
CLOUDINARY_API_SECRET=<Cloudinary API secret>
GITHUB_TOKEN=<fine-grained token with repository contents read/write>
GITHUB_OWNER=Sneha-2045
GITHUB_REPO=kintsugi-homes
GITHUB_BRANCH=main
```

`GEMINI_API_KEY` and Cloudinary credentials must be configured in Render; the API key and Cloudinary API credentials are secrets. Text articles continue to use `GEMINI_MODEL`; featured images use the official `gemini-nano-banana-3` model through the Interactions API and do not require a second Gemini key or a separate image-provider variable. Image readiness first reads Gemini model and Cloudinary metadata, then performs a real 16:9 Gemini generation and signed Cloudinary upload if a successful readiness image is not already present from the last 24 hours. The probe uses a dedicated Cloudinary public ID and never creates or changes a blog record.

`OLLAMA_BASE_URL`, `OLLAMA_MODEL`, and `OLLAMA_PROXY_TOKEN` remain for the separate Location Intelligence integration; blog automation does not read them.

## Admin endpoints

Open `/admin/blogs` to view daily counts, schedule slot status, Gemini readiness, image-provider status, GitHub configuration, Vercel deployment status, recent runs, and errors. The existing admin-only route name is retained for compatibility:

- `GET /api/blogs/admin/test-llm` — read-only Gemini model metadata check. No content is generated.
- `POST /api/blogs/admin/test-image` — real Gemini image-generation and Cloudinary upload readiness test; the probe is reused for up to 24 hours.
- `GET /api/blogs/admin/deployment` — read-only latest Vercel production deployment check.
- `GET /api/blogs/admin/stats` — schedule, slot and automation status.
- `POST /api/blogs/generate` and `/api/blogs/generate-bulk` — admin-only generation operations.

Public articles continue to use existing `/articles` pages, SEO metadata, canonical URLs, Open Graph images, Article and breadcrumb JSON-LD, FAQ content/schema, and dynamic sitemap entries. Automated publication still requires a public HTTPS image URL and descriptive alt text.

## Safe verification

Use mocks for provider behavior and use an isolated non-production database and disposable GitHub repository for an end-to-end publishing test. Do not call generation endpoints or retry historical production records as a readiness check.

```sh
npm run test:blog-automation
npm run build:node
npm run build
```

Before production activation, verify in Render that `AI_PROVIDER`, `GEMINI_MODEL`, and `GEMINI_API_KEY` are present without exposing the key. Run the read-only Gemini and image readiness checks, then conduct one explicitly approved end-to-end run in an isolated environment and verify MongoDB, Cloudinary, GitHub, Vercel, the public article page, and sitemap. A readiness response alone does not prove content generation or publishing works.
