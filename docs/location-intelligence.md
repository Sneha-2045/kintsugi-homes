# Location Intelligence

The existing /land-intelligence page retains its Regrid parcel tools. Google nearby search, routes, geocoding and the Google map are separate, explicitly requested actions. Property details with coordinates link into the same experience.

## Deployment

Render backend variables

- REGRID_API_KEY — existing Regrid integration.
- LOCATION_INTELLIGENCE_ENABLED — set to true to allow Google requests.
- GOOGLE_PLACES_API_KEY, GOOGLE_ROUTES_API_KEY, GOOGLE_GEOCODING_API_KEY — backend credentials. GOOGLE_MAPS_API_KEY can supply a common backend fallback.
- LOCATION_MAX_RADIUS_METERS, LOCATION_MAX_NEARBY_RESULTS, LOCATION_MAX_ROUTES_PER_ANALYSIS — optional limits.
- LOCATION_DAILY_REQUEST_LIMIT — required total daily request cap.
- LOCATION_MONTHLY_BUDGET_LIMIT — required estimated USD monthly cap.
- LOCATION_COST_PLACES_USD, LOCATION_COST_ROUTES_USD, LOCATION_COST_GEOCODING_USD, LOCATION_COST_MAPS_USD — required positive conservative per-request or map-session USD ceilings for the corresponding operations. Set these using the applicable current Google SKU prices and field masks.
- LOCATION_SCORE_DISTANCE_KM and LOCATION_SCORE_WEIGHTS — optional score configuration. The weights value is a JSON object with positive healthcare, education, transport, shopping, recreation, food and employment values.
- OLLAMA_BASE_URL, OLLAMA_MODEL, OLLAMA_PROXY_TOKEN — existing chat integration for report generation.

Vercel frontend build variables

- VITE_API_BASE_URL — existing Render API origin.
- VITE_GOOGLE_MAPS_BROWSER_KEY — separate Maps JavaScript browser key, included in the client build.

Enable the relevant Google Maps Platform APIs and billing for the project. Deploy the Render backend and rebuild the Vercel frontend after setting the variables. Check /api/location-intelligence/health, /admin/location-intelligence and the Land Intelligence page. Configuration status indicates presence of keys, not successful provider authorization.

## Usage and data handling

Each attempted Google operation reserves a request and estimated cost in a shared UTC monthly MongoDB counter. Daily counts are maintained in the same document. Retries reserve additional budget. Requests are denied when the relevant cost or limits are missing or exhausted. Concurrent identical requests by the same user share an in-flight request. Actual Google billing can differ from estimates, and browser Maps usage is estimated at session creation. Google billing remains authoritative.

Google Places and Routes responses are displayed live and are not persisted as application caches or used to derive stored scores or AI reports. Google Maps content has storage and derived-content restrictions. Review the applicable [Google policies](https://developers.google.com/maps/documentation/places/web-service/policies) and service-specific terms before expanding this behavior. In-flight deduplication is not a persistent response cache.

Scores use independently supplied observations with source URLs. Missing categories remain unscored and coverage is shown. Reports use those observations and optional parcel notes. The AI selects an ordering and considerations from a constrained set, and the report renders the supplied facts. Observations require independent verification. Reports and job status are stored in the existing MongoDB database. Reports can be reopened by ID by their owner or an administrator and printed to PDF using the browser.

## Endpoints

- GET /api/location-intelligence/health
- POST /api/location-intelligence/geocode, nearby, routes, analyze, map-session
- POST /api/location-intelligence/reports/generate
- GET /api/location-intelligence/reports/:id
- GET /api/location-intelligence/score/:propertyId
- GET /api/properties/:propertyId/location-intelligence
- POST /api/location-intelligence/cache/refresh
- GET /api/admin/location-intelligence/usage

Paid operations and reports require a signed-in user. Usage and cache administration require an administrator. Cache refresh reports that no persistent Google response cache is active.
