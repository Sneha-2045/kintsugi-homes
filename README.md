# Rylestate

Rylestate is a React + TypeScript website built with Vite and TanStack Start. It includes Japan listing fixtures, checked-in US listings, RentCast Property Intelligence, Repliers MLS search, MongoDB-backed authentication and administration, booking/payment APIs, rental search, and the site-wide property assistant.

## Runtime architecture

- The Vercel build uses Nitro's Vercel preset (`npm run build`). Sitemap generation and validation are manual jobs (`npm run generate-sitemaps`, `npm run validate-sitemaps`) so production builds do not call MongoDB or Apify for sitemap data.
- `render.yaml` runs the TanStack SSR application through an Express Node host from the repository root. Render must install the root `package-lock.json` dependencies and start with `npm run start:node` (or `npm start`). It connects to MongoDB Atlas and serves the API routes. The current Render service is not an API-only backend; using `backend` as Render's Root Directory installs dependencies in a sibling `node_modules` directory that shared root source files cannot resolve.
- `src/server/mongo-connection.ts` owns the shared Mongoose connection promise and bounded pool configuration used by the root and standalone backend entry points.
- Authentication and user-owned features use the existing Express/MongoDB APIs. Admin routes validate MongoDB JWT sessions and roles on the server.
- Automated blog publishing uses the root Express service, the server-side Gemini API, MongoDB distributed slot leases, and the existing `/articles` pages. See [BLOG_AUTOMATION.md](BLOG_AUTOMATION.md) for provider, environment, deployment, and verification setup. Ollama remains a separate Location Intelligence integration.

## Deployment configuration

Configure production secrets in Vercel and Render service settings. Do not commit secrets or expose API keys through `VITE_*` variables.

Render requires `MONGODB_URI`, `JWT_ACCESS_SECRET`, `CLIENT_URL`, and `APIFY_TOKEN`, along with any integrations used by the enabled features (`RENTCAST_API_KEY`, `REPLIERS_API_KEY`, Stripe and Resend values). Land Intelligence uses backend-only `REGRID_API_KEY`; address geocoding and nearby mapped amenities use OpenStreetMap services and need no API key. The chat and property-intelligence assistant use deterministic parsing and do not require an LLM API key. Never add secrets to Vite variables. `JWT_ACCESS_SECRET` must contain at least 32 random bytes. Set `API_PUBLIC_URL` to the public Render API origin when uploaded images need absolute URLs. The frontend uses `VITE_API_BASE_URL` to reach that API.

Vercel should use the repository's default `npm install` and `npm run build` commands. No `cache-dir` or install override is defined in this repository. If an unsupported cache setting remains in the Vercel project dashboard, remove it there.

## Inventory and migration notes

The repository does not contain the complete foreclosure inventory or historical account, role, saved-search, reward, or storage-object exports from the former data service. The public inventory remains driven by existing APIs and checked-in datasets. Do not treat fixture counts as the full US listing inventory.

MongoDB can accept new admin-uploaded images. Existing image objects are not present in this checkout for migration. Historical account credentials and feature records also need an authorized source export before their records can be reconciled with MongoDB.

## Checks

- `npm run test:mongo-models`
- `npm run test:ai-services`
- `npm run test:comparison`
- `npm run build`
- `npm run build:node`

These checks do not establish that Vercel or Render production deployments are ready. Verify Atlas access, CORS, deployed environment variables, critical APIs, and service readiness after deploying with the project credentials.
