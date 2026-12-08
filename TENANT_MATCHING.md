# Tenant Matching Agent

The feature runs against published/active `rent` records in MongoDB. Tenant profiles and match runs are stored in `tenantProfiles` and `tenantMatches`; recommendation delivery attempts are stored in `tenantCommunications`.

## Matching behavior

`src/server/tenant-matching.service.ts` computes a weighted, explainable score using location, budget, property type, listing features, lifestyle evidence, and availability metadata. Weights default to 25/25/20/15/10/5. `TENANT_MATCH_WEIGHTS` may override these as a JSON object; provided values are normalized to 100. The maximum rent is a hard filter, with at most 10% headroom only when the tenant enables budget flexibility. Minimum bedroom, bathroom, and size values are also hard filters. If currency, location, features, or availability cannot be verified, a listing is excluded or the missing information is called out rather than inferred.

When `GEMINI_API_KEY` is configured, a tenant's optional natural-language note is sent without contact details for extraction of essential/optional preferences, conflicts, and follow-up questions. These are suggestions; the structured form fields alone control hard matching filters. No model result changes tenant requirements automatically.

## API and access

- `GET/PUT /api/tenant-matching/me`: read or save the authenticated user's own tenant profile.
- `POST /api/tenant-matching/me/match`, `GET /api/tenant-matching/me/matches`: run and retrieve that user's matches.
- `PATCH /api/tenant-matching/me/matches/:matchId/feedback`: record interest, rejection, or price feedback; rejected/price-sensitive options re-run matching while excluding those records. A maximum-budget update is only applied when the tenant explicitly confirms it.
- `/api/tenant-matching/admin/*`: admin-only counts, profiles, runs, human review, and delivery-attempt audit.
- Chat tool `find_my_tenant_property_matches`: runs matching for the authenticated user's own profile; chat tool audit logging uses the existing audit collection.

## Delivery status

The repository has no WhatsApp Business or recommendation email provider configured. Admin send actions therefore check consent/channel selection, record the attempt as blocked or unconfigured, and return an error without sending. Delivery requires a real provider integration and approved templates before those actions can send messages.
