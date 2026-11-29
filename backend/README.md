# Kintsugi Homes API

This is the separately deployable Express and MongoDB API. It must be deployed as a Node service, not a static site.

## Deploy

1. Set the service root directory to `backend`.
2. Use `npm install` for the build command and `npm start` for the start command.
3. Copy `.env.example` values into your deployment environment. Set `CLIENT_URL` to the deployed frontend URL.
4. Configure Stripe webhooks to `https://YOUR_API_DOMAIN/api/stripe/webhook`.
5. Point the frontend API base URL to the new service domain before routing browser requests there.

The API exposes `/__health` for deployment health checks.
