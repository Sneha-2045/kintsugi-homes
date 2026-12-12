# Rylestate SEO and backlink audit

Audit date: 2026-12-13

## Search performance baseline

The supplied three-month Search Console aggregate is 59 clicks, 2.13K impressions, 2.8% CTR, and average position 26.7. This describes a broad average across the selected property and date range. It does not mean that each search term ranks at position 26.7.

## OpenSEO live findings (December 12, 2026)

- The 50-page site audit reached its plan limit with 1,048 discovered URLs uncrawled. Most sitemap URLs it attempted were on the apex host and returned 308 redirects to `www`; the `www` homepage also declared the apex URL as its canonical (preferred URL). The local code now aligns these signals to `https://www.rylestate.com`, but the correction is not deployed or re-crawled yet.
- OpenSEO estimated 1 organic visit per month and 9 organic keywords. These are third-party estimates, not measured sessions. Search Console and GA4 are disconnected from the OpenSEO project.
- OpenSEO showed 53 backlinks from 49 referring domains. Its provider backlink spam score was 60 while the target domain score was 0; these are vendor metrics, not Google measurements. The sample includes unrelated pages with Pinterest-tool and paid-link/PBN anchors. This is a review flag, not proof of a Google penalty or intentional Rylestate link building.
- The live US/English SERP check on December 12 returned 20 organic results and no Rylestate result in the first 20 for `hokkaido house for sale` (320 estimated searches/month), `realforeclose miami` (590), or `houses for sale bank of america` (320). Volumes are estimates and query intent differs: the latter two are navigational or brand-specific and should not be treated as generic listing demand.
- `/region/hokkaido` showed 12 properties, but listing source and freshness were unverified and check dates were not recorded. It also showed estimated prices/discounts. Confirm provenance, freshness, and calculations before expanding SEO claims or promoting those figures.
- `/rental-market-report` showed a feed snapshot dated December 12, 2026: 500 active listings across 74 cities, median listed rent $1,648, and a priced sample of 500. The page states that this is not a representative census. This is a more suitable original resource for editorial citations when its source and methodology are kept visible.

## Live link prospecting

OpenSEO search surfaced PropTech Club's directory, PropTechList, and Unissu as potential manual listing opportunities, and PropTech Buzz as a possible launch/editorial outlet. These are unqualified candidates, not secured backlinks; re-check editorial rules, fees, indexability, audience fit, and submission URLs before adding them to the tracker. A relevant listing is not a substitute for editorial coverage of the rental-market snapshot or calculators. No submission or outreach was sent.

Google says most sites do not need the disavow tool; it is for cases with considerable spam/artificial links and a manual action or likely manual action after removal attempts. Do not disavow based on a vendor spam score alone. Review Search Console's manual actions and link report first: [Google's disavow guidance](https://support.google.com/webmasters/answer/2648487/).

No query-level export was supplied, and Search Console credentials are not configured in this local environment. Therefore this audit does not claim to have found irrelevant terms, specific winning keywords, or individual query rankings. The admin dashboard now retrieves actual query and landing-page rows from the configured Search Console property when server-side access is available. Google explains that average position is an aggregated metric and may vary by result type and search context: [Search Console average position](https://support.google.com/webmasters/answer/7042828).

## Existing SEO foundations

- Shared canonical URL helper, titles, descriptions, social metadata, and global Organization/WebSite structured data.
- Inventory-backed US city pages, Japan region and prefecture pages, article pages, and XML sitemap generation.
- `robots.txt`, sitemap index, separate property/location/article sitemaps, and `noindex` metadata on private or utility routes.
- Rental market report with live feed coverage and methodology disclosures.
- Existing article coverage for rental research, mortgages, auctions, and home buying.

## Changes in this update

- Aligned code-generated canonicals, structured data, robots sitemap reference, and checked-in sitemap URLs to `https://www.rylestate.com`, which is the host reached by the root domain's production redirect.
- Added BreadcrumbList structured data to inventory-backed US city, Japan region/prefecture, and article pages.
- Removed the duplicate article-page H1 while retaining the article's visible title.
- Expanded the existing admin backlink report to request aggregate Search Console metrics, query rows, and page rows for the last 90 complete days. It continues to use the server-side service account and admin authorization.
- Extended the existing backlink tracker with optional submission URL, relevance notes, and submitted date. Existing records are not backfilled or changed by this code update.
- Added one original rental-market comparison guide that links to existing reports and calculators and explains data coverage limits.

## Content opportunities to validate

The current page inventory suggests these useful topic clusters: rental yield and cash flow, comparing rental markets, property comparison, mortgage rates, and location-specific listing discovery. These are page-based themes only, not verified Search Console queries. Use the new query report to validate demand and relevance before prioritizing changes.

Keep location pages constrained to locations with connected listing records and meaningful unique information. Do not generate empty city or neighborhood pages just to target more phrases. Use dated samples, comparable counts, source links, and explicit coverage notes in market content. Rylestate's listing feed should not be described as a complete census or as completed lease transactions.

## Backlink prospecting guidance

Prioritize editorial opportunities that fit an existing original resource and audience. Candidates require manual qualification before being added or contacted:

- Real estate and housing publications that accept expert contributions and verify the author's experience. Review each publisher's current editorial guidelines first; [Inman's contributor guidance](https://www.inman.com/inman-contributor-guidelines-faq/) is an example of a publisher-specific process.
- PropTech directories or launch communities only when the product is ready for review and the listing follows their rules. [Product Hunt's launch guide](https://help.producthunt.com/en/articles/479557-how-to-post-a-product) describes its submission expectations.
- Housing researchers and data publishers where Rylestate can contribute a clearly documented sample, methodology, or useful correction. Relevant reference resources include [Zillow Research](https://www.zillow.com/research/data/) and the [Redfin Data Center](https://www.redfin.com/news/data-center/); their pages are research references, not confirmed backlink prospects.
- Local organizations only where the company has a real local presence or relationship. Google's [Business Profile eligibility](https://support.google.com/business/answer/13763036) excludes online-only businesses without in-person customer contact.

No backlink prospect was seeded into MongoDB and no email, submission, or outreach was sent. Add a prospect only after confirming the site, audience fit, submission rules, and a relevant target page. Do not buy links or request manipulative exact-match anchors.

## 90-day operating plan

1. **Days 1–30:** Configure read-only Search Console access, review query/page rows and the date range, and establish a baseline. Check canonical indexing, sitemap processing, and crawl errors in Search Console.
2. **Days 31–60:** Improve existing pages where query intent and page content genuinely match. Add source-backed methodology and dated evidence to market resources. Publish a new guide only when it contributes original utility beyond current coverage.
3. **Days 61–90:** Review changes against clicks, impressions, CTR, and landing-page performance. Manually verify any acquired links and note referral activity; do not equate link counts with ranking gains.

Core Web Vitals, a full external crawl, production Search Console query rows, and current backlink profile were not measured in this local code audit. The site owner should review these with authorized production tools before making claims about current rankings or link growth.

## Data and safety scope

This update does not connect to MongoDB, modify production data, create backlink records, send outreach, submit directory listings, or change credentials. Backlink model fields are optional schema additions; no database migration or bulk update is required.
