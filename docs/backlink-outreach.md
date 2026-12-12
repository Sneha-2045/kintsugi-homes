# Backlink outreach and reporting

The admin workspace is available at `/admin/backlinks` and is linked from the property admin page. It stores editorial prospects in MongoDB, supports manual outreach stages and follow-up dates, drafts personalized messages, and records acquired link URLs, anchor text, link attributes, and verification status. It does not send mail, scrape prospect contacts, or crawl arbitrary URLs.

## Google reporting (optional)

Add these values to the server environment only; never prefix them with `VITE_`:

- `GOOGLE_SERVICE_ACCOUNT_EMAIL`
- `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` (PEM; newlines may be literal `\n`)
- `GOOGLE_SEARCH_CONSOLE_SITE_URL` (optional, such as `sc-domain:rylestate.com`)
- `GOOGLE_ANALYTICS_PROPERTY_ID` (optional GA4 numeric property ID)

Grant the service account read access to the Search Console property and GA4 property. The admin report queries the last 90 complete days (ending three days before the current date to allow Search Console data to settle). It shows aggregate Search Console clicks, impressions, CTR, average position, query rows, page rows, and GA4 referral sessions/active users. The Google API calls are made server-side and expose no credentials to the browser. If a property is not configured or access is missing, the other configured report remains available.

The query report is available in the admin workspace at `/admin/backlinks`. High impressions with low CTR and average positions outside the first page are review heuristics only; investigate the query, landing page, and search intent before editing content. Search Console average position is an aggregate metric, not a fixed rank for an individual query or user.

The tracker also supports an optional submission URL, relevance/audience-fit notes, and the date an opportunity was submitted. Moving an opportunity to `sent` records a submission date if one has not already been entered. These fields are optional and are not backfilled into existing records.

## Outreach practices

Research prospects individually, use public business contact information, and follow each publisher's editorial rules. The tool only prepares a draft and can open it in the administrator's email app; the administrator chooses whether and when to send it. Use the verification fields to record manual checks. Authority scores are optional third-party metrics and are not supplied or endorsed by Rylestate.

The public `/rental-market-report` page provides a live snapshot from the connected rental feed, with sample counts and methodology notes, and links to inventory-backed city pages. Its numbers describe Rylestate's feed and should not be presented as a representative census of local rents.
