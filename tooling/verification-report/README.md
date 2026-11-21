# Unified Verification Report

This package normalizes the existing Playwright review, Lighthouse budget and k6 budget summaries into one machine-readable quality-gate report.

From the repository root, after running browser, Lighthouse and k6 verification:

```bash
pnpm verification:aggregate
```

Output: `review-artifacts/verification.json`.

The report records source availability, normalized checks, commit SHA, aggregate status and failed-check counts. Missing source artifacts and missing/unknown checks fail closed. Use `--web`, `--lighthouse`, `--k6` and `--out` with the compiled CLI to override paths.

CI runs browser, Lighthouse and k6 evidence jobs, then a dependent aggregation job. The unified report is uploaded as the `unified-verification-report` artifact. A failed quality gate fails the workflow.
