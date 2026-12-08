# Property Intelligence

The admin dashboard at `/admin` now includes an inventory quality and pricing review panel. Its API is served by the existing Express/MongoDB backend at `/api/admin/property-intelligence`; every route requires the existing authenticated `admin` role.

## Analysis and storage

Reports and queue jobs are documents in MongoDB's `propertyIntelligenceReports` collection. The existing property model is reused. New admin listings are queued immediately after creation or update. A worker in the Render Express process runs every 15 seconds and also checks recently updated non-draft inventory, which covers imports that write through the existing property collection. Report fingerprints prevent reprocessing unchanged records. Jobs are persisted, retried up to four times with increasing delay, and failures are visible in report status. Manual re-analysis creates a new history record. The worker should run on a persistent Render web service; Vercel serverless functions do not run this queue worker.

Quality scores use deterministic, weighted completeness, description, images, location, pricing, amenities, and consistency checks. Rental estimates use the median and interquartile range of up to 100 active rental records in the same city, property type, and nearby bedroom count; estimates require at least three records and clearly expose sample size and confidence. The agent never creates comparable property records. Duplicate matches are suggestions for human review.

When `GEMINI_API_KEY` is configured on the backend, Gemini JSON output is used only to extract text-stated furnishing, parking, floor, and deposit details and to suggest listing improvements. Unknown extracted values remain unknown. Deterministic scoring, rental calculations, and duplicate checks do not use the model. If Gemini is not configured or unavailable, the feature falls back to structured listing data and rule-based recommendations. The model name/version is stored on each report.

## Endpoints

- `GET /api/admin/property-intelligence/stats`
- `GET /api/admin/property-intelligence/reports?q=search`
- `GET /api/admin/property-intelligence/reports/:propertyId` (latest report and history)
- `POST /api/admin/property-intelligence/analyze/:propertyId`
- `POST /api/admin/property-intelligence/reanalyze/:propertyId`
- `PATCH /api/admin/property-intelligence/reports/:reportId/review`
- `GET /api/admin/property-intelligence/audit?limit=50` (chatbot property-intelligence tool history)

The report lets an admin correct common missing listing fields (price, area, location, description, amenities, and image URLs) directly; corrections update the existing property record and queue a fresh report.

## Existing chatbot integration

Rylestate's existing `/api/chat` Gemini function-calling flow is the conversational entry point. Admins receive the seven property-intelligence tools (`analyse_property`, `analyse_new_properties`, `get_property_intelligence`, `find_duplicate_properties`, `get_low_quality_properties`, `get_overpriced_properties`, and `generate_property_intelligence_report`). Tool output comes from MongoDB and is returned as structured report cards/tables with status and links back to the admin report. Non-admins are not sent these tool declarations, and the tool runner checks the role again before execution. The chatbot tools only queue analysis or read reports; they do not change a listing. Listing corrections require an explicit admin action in the report screen.

Chatbot tool arguments, result, actor, status, and any execution error are saved in the `chatToolAudits` MongoDB collection. Admins can review recent property-intelligence tool events through the audit endpoint above. Chat session history is scoped to the authenticated user when signed in, rather than sharing ownership through the anonymous visitor cookie.

## Deployment

No additional environment variable is required. Keep `MONGODB_URI`, `JWT_ACCESS_SECRET`, and `GEMINI_API_KEY` configured on the existing Render service as applicable. MongoDB creates the new collection and indexes through the existing `initializeMongo()` model index setup at startup. Deploy the normal Vercel frontend and Render backend releases; the admin table calls the Render API through the existing `VITE_API_BASE_URL` configuration. Existing database records are analyzed in recently updated batches as the worker runs.
