# Property Intelligence

The admin dashboard at `/admin` now includes an inventory quality and pricing review panel. Its API is served by the existing Express/MongoDB backend at `/api/admin/property-intelligence`; every route requires the existing authenticated `admin` role.

## Analysis and storage

Reports and queue jobs are documents in MongoDB's `propertyIntelligenceReports` collection. The existing property model is reused. New admin listings are queued immediately after creation or update. A worker in the Render Express process runs every 15 seconds and also checks recently updated non-draft inventory, which covers imports that write through the existing property collection. Report fingerprints prevent reprocessing unchanged records. Jobs are persisted, retried up to four times with increasing delay, and failures are visible in report status. Manual re-analysis creates a new history record. The worker should run on a persistent Render web service; Vercel serverless functions do not run this queue worker.

Quality scores use deterministic, weighted completeness, description, images, location, pricing, amenities, and consistency checks. Rental estimates use the median and interquartile range of up to 100 active rental records in the same city, property type, and nearby bedroom count; estimates require at least three records and clearly expose sample size and confidence. The agent never creates comparable property records. Duplicate matches are suggestions for human review.

Property extraction and recommendations are deterministic and use only fields present in each listing. Unknown values stay unknown. Quality scoring, rental calculations, and duplicate checks use the stored records and rule-based logic; no language-model API is needed. The report version identifies the deterministic analyzer.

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

Rylestate's existing `/api/chat` endpoint uses a deterministic natural-language parser and the same MongoDB-backed property services. The admin-only property-intelligence actions are `analyse_property`, `analyse_new_properties`, `get_property_intelligence`, `find_duplicate_properties`, `get_low_quality_properties`, `get_overpriced_properties`, and `generate_property_intelligence_report`. Server-side role checks protect internal reports. Tool results include execution status and render in the existing chat's intelligence panel. Chat analysis queues work or reads reports; it does not change listing fields.

Chatbot tool arguments, result, actor, status, and any execution error are saved in the `chatToolAudits` MongoDB collection. Admins can review recent property-intelligence tool events through the audit endpoint above. Chat session history is scoped to the authenticated user when signed in, rather than sharing ownership through the anonymous visitor cookie.

## Deployment

No AI-provider key is required for chat or property intelligence. Keep the existing `MONGODB_URI` and `JWT_ACCESS_SECRET` configured on the Render service. This implementation reuses the existing property and intelligence collections and adds no MongoDB collection or schema. Deploy the normal Vercel frontend and Render backend releases; the admin table calls the Render API through the existing `VITE_API_BASE_URL` configuration. Existing database records are analyzed in recently updated batches as the worker runs.
