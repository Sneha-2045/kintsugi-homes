# Saved searches and email alerts

The Saved Searches link opens `/saved`. Authenticated users can save and edit searches from the Japanese, US, and MLS search pages. MongoDB stores owner-scoped search definitions, match snapshots, events, and the monitor lease. The Express routes validate sessions and user ownership.

## Email provider and environment

The monitor sends email through Resend. Configure these as server-side Render environment variables:

- `RESEND_API_KEY` — Resend API key permitted to send mail.
- `ALERT_FROM_EMAIL` — sender address on a verified Resend domain.
- `APP_BASE_URL` — canonical public site origin.
- `SAVED_SEARCH_UNSUBSCRIBE_SECRET` — long random secret used to sign unsubscribe links.
- `SAVED_SEARCH_CRON_SECRET` — optional secret for manual cron requests.
- `REPLIERS_API_KEY` — server-side credential for opted-in MLS searches.

Never put these secrets in `VITE_*` variables or client bundles. Only confirmed MongoDB user email addresses receive alerts.

## Scheduled monitoring

`/api/cron/saved-searches` runs the scheduled monitor and requires `Authorization: Bearer <SAVED_SEARCH_CRON_SECRET>` when the secret is set. Configure the scheduler in the production host to call it daily. The first successful search check establishes a baseline and does not send a burst of new-listing emails. Later checks identify new matches and supported MLS price, status, and auction-date changes. A MongoDB lease and unique event keys protect the scheduled work from overlap and replay.

## Source limits

Static listing records change only when refreshed in the repository. MLS monitoring uses the first 48 results returned for each saved search. The system omits exact matching counts where a live source count cannot be calculated reliably. Rental-yield alerts are not offered because current sources do not provide a consistent yield field.

The former database's historical searches and email delivery state require an authorized export before they can be recovered in MongoDB.
