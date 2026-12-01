# Kintsugi Homes API

This is the separately deployable Express and MongoDB API. It must be deployed as a Node service, not a static site.

## Deploy

1. Set the service root directory to `backend`.
2. Use `npm install` for the build command and `npm start` for the start command.
3. Copy `.env.example` values into your deployment environment. Set `CLIENT_URL` to the deployed frontend URL. Set `CLIENT_ORIGINS` to additional exact origins only when needed; the apex and `www` Rylestate origins are paired automatically.
4. Configure Stripe webhooks to `https://YOUR_API_DOMAIN/api/stripe/webhook`.
5. Set `VITE_API_BASE_URL=https://YOUR_API_DOMAIN` in the frontend build environment, then rebuild the frontend.

The API exposes `/__health` for deployment health checks.
