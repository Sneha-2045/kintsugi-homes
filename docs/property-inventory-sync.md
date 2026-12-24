# Property inventory synchronization

The backend imports provider records into the existing `properties` collection. The
unique `source, sourceListingId` index is required. Imports check that it exists
before writing. They never remove records absent from a response.

## Configure Apify

Set `APIFY_TOKEN` and enable Apify in the admin property-data dashboard or with
`PROPERTY_SYNC_APIFY_ENABLED=true`. A fixed `APIFY_RENTAL_DATASET_ID` imports
that dataset repeatedly. To follow new results, schedule the desired actor in
Apify and set `APIFY_RENTAL_ACTOR_ID` to its ID or `owner~actor-name`.
The importer reads the latest successful run's dataset and pins it for the
duration of the import. It never starts a paid actor. Without either setting,
the legacy fixed dataset is used.

Check the run's recorded dataset and counts in the admin dashboard. A successful
sync with zero inserts can mean every provider ID already exists. Review
**Record issues** for invalid records or database failures. Resume a failed run
to retry pending writes and continue from its checkpoint. An interrupted
running job can be resumed after its lease expires.

## Other providers

Repliers requires explicit MLS storage/reuse approval and credentials.
RentCast requires an enabled manual pilot, JSON locations, request and spend
caps, and a configured per-request cost. Confirm the pilot in the dashboard
before any requests. Neither provider is enabled automatically by this change.

## Verification

After deployment, check the inventory dashboard and a rental search, then
compare the provider's dataset count with the run's retrieved, inserted,
updated, skipped and failed counts. Check the actual Atlas collection count
before and after an authorized import. Do not change `MONGODB_URI` or remove
existing listings to backfill.

The integration test requires a disposable loopback MongoDB instance:

```sh
TEST_MONGODB_URI=mongodb://127.0.0.1:27947 node --experimental-strip-types --experimental-transform-types --test src/server/property-ingestion.test.ts
```

Without `TEST_MONGODB_URI` the database test is skipped. The test refuses remote
URIs and uses a randomly named database on the local server.
