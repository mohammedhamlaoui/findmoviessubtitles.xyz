# Local SEO dashboard

Run `npm run seo` from the repository root and open `.seo-report.html` locally. Re-run to refresh. The report is ignored by Git and may contain private search queries. Keep it outside public hosting.

The report reads the production sitemap, the last published inventory and navigation links on the home, language and guide indexes. It checks non-title paths without query strings using HEAD. Review redirects and failures separately. A sitemap URL count is different from indexed coverage.

## Optional Google Search Console access

Enable Search Console API in Google Cloud. Give a service account read access to the verified property. Set GOOGLE_APPLICATION_CREDENTIALS to the absolute path of its JSON key outside the repository, or use GSC_ACCESS_TOKEN with a short-lived webmasters.readonly OAuth token. Never put either value in public environment variables. GSC_SITE defaults to sc-domain:findmoviesubtitles.com. For a URL-prefix property use its exact verified URL including trailing slash.

The report uses a 28-day window ending three days ago. Query and page opportunities use the first 1,000 results per dimension. URL Inspection checks three sample URLs per run. Missing credentials and failed requests leave data unavailable. No submissions or indexing requests are made.

## Catalog

The existing daily GitHub workflow publishes catalog-data/inventory.json. A complete movie response replaces that title's release examples. Lists with fewer than three distinct labels are omitted. Genre and year pages need three verified films. Production caches data for one hour and can serve the bundled snapshot during outages.
