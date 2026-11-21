# Verification Engine v2

The web starter runs a Playwright route crawl in desktop and mobile Chromium projects.

Run from `templates/web-saas`:

```bash
pnpm verify
```

Evidence is written under `test-results/`:
- `verification/{desktop,mobile}.json`: route status, browser runtime/console errors, failed requests, HTTP errors, axe violations and interactive control inventory.
- `review-artifacts/screenshots/`: full-page desktop/mobile screenshots.
- `review-artifacts/dom/`: rendered DOM snapshots.
- `review-artifacts/accessibility/`: ARIA snapshots.
- `review.json`: combined report compatible with the local Human Review Dashboard.

The crawl starts at `/`, includes same-origin routes from `sitemap.xml`, follows same-origin links and stops at 100 unique routes. All axe violations are recorded; serious and critical violations fail the run. Same-origin HTTP errors, failed requests, console errors and page exceptions also fail verification.

CI uploads partial evidence even when browser verification fails. This route-level smoke test does not replace product-specific journey tests, production-build performance measurement, Lighthouse or load testing.
