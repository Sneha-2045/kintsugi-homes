# Rylestate AI Property Concierge

The Concierge runs in the existing Express service. It searches the existing
`properties` collection and uses local Transformers.js CPU inference for
semantic ranking. It does not send queries or listing content to an inference
provider. The default model is `Xenova/all-MiniLM-L6-v2`, the Transformers.js
ONNX conversion of MiniLM. Its quantized model produces 384-dimensional vectors.
The first load may download public model files from Hugging Face. This is a
model artifact download, not hosted inference.

## Configuration

Set these variables on the Express service. No new secret is required.

| Variable | Default | Purpose |
| --- | --- | --- |
| `AI_PROPERTY_CONCIERGE_ENABLED` | `true` | Set to `false` to disable the widget and API. |
| `AI_EMBEDDING_MODEL` | `Xenova/all-MiniLM-L6-v2` | Compatible Transformers.js model ID. |
| `AI_EMBEDDING_DEVICE` | `cpu` | CPU is the supported execution device. |
| `AI_EMBEDDING_CACHE_ENABLED` | `true` | Persist property vectors in MongoDB and cache them in memory. |
| `AI_EMBEDDING_CACHE_DIR` | Library default | Writable directory for model artifacts. |
| `AI_EMBEDDING_OFFLINE` | `false` | Set to `true` to prohibit model downloads. |
| `AI_EMBEDDING_BATCH_SIZE` | `16` | Property inference batch size, capped at 32. |
| `AI_CONCIERGE_MAX_RESULTS` | `20` | Maximum results, capped at 20. |
| `AI_CONCIERGE_SESSION_TTL` | `86400` | Session lifetime in seconds, bounded between 300 and 604800. |
| `AI_CONCIERGE_WEIGHTS` | `0.25,0.25,0.20,0.20,0.10` | Budget, location, bedroom/type, semantic and amenity weights. Values are normalized. |

## API

All routes use the existing API origin, authentication and rate limiting.
Requests with numeric rental budgets must specify a currency unless a single
currency can be established from the location's active rental listings.

| Method and path | Request | Response |
| --- | --- | --- |
| `GET /api/ai-concierge/status` | None | Enabled flag, model state and search availability |
| `POST /api/ai-concierge/chat` | `message`, optional `sessionId`, `propertyId` or `propertyIds` | Session, intent, filters, content, properties and optional comparison |
| `POST /api/ai-concierge/search` | `filters`, optional `query` and `limit` | Ranked properties and semantic availability |
| `GET /api/ai-concierge/property/:id` | MongoDB property ID | Active rental details |
| `POST /api/ai-concierge/compare` | `propertyIds` containing two to four IDs | Listed values and comparison fields |
| `POST /api/ai-concierge/affordability` | `monthlyRent`, `monthlyIncome`, optional `monthlyExpenses` | Ratio, annual rent and remaining income |
| `GET /api/ai-concierge/history/:sessionId` | Owner session | Bounded conversation history |
| `DELETE /api/ai-concierge/history/:sessionId` | Owner session | 204 on deletion |
| `POST /api/ai-concierge/events` | `kind` of click or save, `propertyId`, `sessionId` | 204 on recording |
| `GET /api/ai-concierge/admin/analytics` | Admin authentication | Aggregate activity and model state |

Example chat body

```json
{"message":"Find two-bedroom apartments in Toronto under CAD 2500 with parking"}
```

Example structured search body

```json
{"filters":{"city":"Toronto","currency":"CAD","maxRent":2500,"bedrooms":2},"query":"quiet near transit"}
```

## Storage and privacy

The existing property records remain the source of truth. The new
`conciergeEmbeddings` collection stores a property ID, model name, content
fingerprint and vector. Listing management refreshes the affected cache entry.
A periodic sweep handles provider imports and removes stale cache entries.
Search validates active rental status and hard constraints before ranking.
Scores indicate relevance to a query and have no independent rating meaning.

Conversation data uses the existing chat collections with a Concierge
discriminator. Account sessions are restricted to the authenticated user.
Guests receive a random HttpOnly cookie whose hash identifies their sessions.
History is limited to 40 messages and expires through the existing TTL indexes.
The widget supports deletion. Common credentials, email addresses and long
numeric identifiers are redacted before messages are stored. Avoid entering
sensitive information. Analytics in `conciergeEvents` expire after 90 days
and contain aggregate dimensions and IDs, without message text. An enquiry is
recorded after a successful authenticated viewing request from a recommendation.
Save events are checked against the user's favorites.

The search API accepts validated fields only. It does not accept MongoDB
operators. Listing text is treated as data. Property details and comparisons
are derived from stored listing fields. Missing features are reported as unknown.
No vector index is created in Atlas.

## Render

Use the existing Node web service with `npm ci --include=dev --no-audit --no-fund
&& npm run build:node` as the build command and `npm run start:node` as the
start command. Keep the existing `MONGODB_URI`, `JWT_ACCESS_SECRET` and
`CLIENT_URL` settings. The Blueprint includes the Concierge defaults.

The model is loaded lazily. A background refresh begins one minute after
startup and repeats every six hours. The runtime needs outbound access to
Hugging Face for the initial download unless artifacts have been preloaded.
The default Render filesystem is ephemeral. A paid service can mount a
persistent disk and point `AI_EMBEDDING_CACHE_DIR` at a writable subdirectory,
such as `/var/data/transformers`. Render disks are available at runtime and
limit the service to one instance. See
[Render disk documentation](https://render.com/docs/disks).

Run `npm run prepare:concierge` on the runtime to load the model and report
dimensions, elapsed time and process RSS. After a successful warmup with a
persistent cache, `AI_EMBEDDING_OFFLINE=true` prevents further downloads.
Check `/api/ai-concierge/status` and the admin analytics section. Model memory
and CPU usage depend on the service and concurrent workload. Measure peak
usage on the actual instance before selecting a plan. A model failure leaves
keyword search available.

## Vercel

Deploy the existing frontend as usual with `npm run build:vercel`. Set
`VITE_API_BASE_URL` to the HTTPS origin of the Render Express service and
redeploy the frontend. Set Render's `CLIENT_URL` or `CLIENT_ORIGINS` to the
exact frontend origin. Guest sessions require cookies to be accepted across
origins. Browser third-party cookie restrictions can prevent guest history
from persisting when the sites have different registrable domains. Prefer
same-site custom domains or signed-in sessions in that case. Model settings
and database credentials belong on Render.

## Verification and limits

Run `npm run test:concierge` for deterministic backend, fallback, ownership,
and server-rendered widget tests. `npm run prepare:concierge` exercises real
local model loading and inference without a database. The first download
requires network access. Tests do not access production MongoDB.

Search considers at most 100 recent candidate listings before ranking. Strict
filters can return fewer results when listing fields are missing. Neighbourhood
information is shown only when present in listing metadata or text. Natural
language parsing is rule-based and may require clarification. The local model
is English-oriented. MongoDB Atlas data, Render resource limits and live
browser behavior must be verified in the deployment environment.
