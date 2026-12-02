# Kintsugi Homes API

This directory contains a legacy API entry point that imports shared source files from the repository root. Do not deploy it with `backend` as Render's Root Directory: Node installs its packages under `backend/node_modules`, while the shared root source resolves packages from the repository root. The supported Render deployment is the root TanStack SSR + Express service defined in `render.yaml`.

## Deploy

1. Set Render's Root Directory to the repository root (leave it blank).
2. Use `npm ci --no-audit --no-fund && npm run build:node` as the build command.
3. Use `npm start` or `npm run start:node` as the start command.
4. Set the Render environment variables documented in the root README. Set `CLIENT_URL` to the deployed frontend URL. Set `CLIENT_ORIGINS` to additional exact origins only when needed; the apex and `www` Rylestate origins are paired automatically.
5. Configure Stripe webhooks to `https://YOUR_API_DOMAIN/api/stripe/webhook`.
6. Set `VITE_API_BASE_URL=https://YOUR_API_DOMAIN` in the frontend build environment, then rebuild the frontend.

The API exposes `/__health` for deployment health checks.
