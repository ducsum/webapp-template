# Verification contract

The web template includes a Playwright review crawl. It runs desktop and mobile Chromium projects, discovers reachable same-origin links, checks HTTP status, captures full-page screenshots, records console/runtime/network failures and runs axe-core accessibility scans.

Run from templates/web-saas:

    pnpm e2e

Artifacts are written under test-results and playwright-report. CI must upload both even when a test fails.

This crawl validates reachable routes only. Product-specific critical workflows still require explicit E2E tests with seeded test accounts and data. Native Expo verification additionally requires an Android/iOS export and device or emulator smoke test.
