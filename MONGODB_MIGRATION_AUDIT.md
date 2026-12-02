# MongoDB and deployment status

## Current application paths

- MongoDB Atlas is the persistence layer for auth, property administration, saved searches, listing reports, rewards, uploads, and backlink opportunities.
- `src/server/mongo-connection.ts` shares one Mongoose connection promise across the root and standalone backend entry points, uses a bounded connection pool, and redacts URI credentials in connection errors.
- `render.yaml` runs the root TanStack SSR application inside the Express Node host. The deployment is not yet a separately deployed API-only service; the current browser API client points at the configured `VITE_API_URL`/`VITE_API_BASE_URL`.
- `npm run build` now builds the Vercel Nitro output directly. Sitemap generation and live-data validation are explicit scripts and are no longer run inside the Vercel build command, avoiding MongoDB and Apify network calls during builds.

## Data migration limits

MongoDB schemas and routes now replace the active application service calls. However, no database export, auth-user export, role export, or image-object export was available in this checkout. Existing users, saved searches, reward balances, property records, and image bytes from the former service therefore have not been reconciled or imported. The Mongo-backed auth service is now the only login path; users not already present in MongoDB will need an authorized account migration or account reset flow.

The MongoDB properties collection was empty during the last live API check, while public inventory is currently provided by the existing listing/API integrations and checked-in datasets. No property or rental source datasets were removed for this change.

## Deployment checks still require account access

The Vercel project setting that produced the reported unknown `cache-dir` setting is not stored in this repository. Confirm the project’s install command and remove any unsupported `npm_config_cache_dir` setting in Vercel if it remains configured. Vercel and Render credentials were not available to this workspace, so no production deployment or post-deploy readiness check was performed.

The backend still requires correctly configured Render environment values, including `MONGODB_URI`, `JWT_ACCESS_SECRET`, `CLIENT_URL`, and `APIFY_TOKEN`. The actual MongoDB Atlas Network Access allowlist and production credentials must be checked in the service dashboards.
