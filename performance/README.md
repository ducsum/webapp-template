# Performance Verification

PR CI measures the production Next.js build with Lighthouse and runs a bounded k6 smoke-load test against the Fastify `GET /health` endpoint.

## Local usage

From the repository root:

```bash
pnpm --filter @template/web-saas build
pnpm --filter @template/web-saas perf:lighthouse
```

For API load testing, start PostgreSQL, apply the API migrations, then run:

```bash
DATABASE_URL=postgres://... pnpm --filter @template/api-fastify db:migrate
DATABASE_URL=postgres://... pnpm --filter @template/api-fastify perf:k6
```

The k6 runner expects Docker to be available and starts/stops the API process itself.

## Budgets

Thresholds live in `performance/budget.json`. Lighthouse uses a production build and lab measurements for Performance score, LCP, CLS and Total Blocking Time (TBT). TBT is a lab diagnostic/proxy for main-thread blocking, not a replacement for INP. INP is a field Core Web Vital and should be measured with real-user monitoring (for example, the `web-vitals` library and an approved telemetry endpoint).

The initial k6 scenario uses 20 virtual users for 30 seconds against `GET /health`. It checks request failure rate and p95/p99 latency. This is a smoke-load baseline, not a capacity certification; tune the scenario and thresholds to the target deployment and expected traffic.

## Artifacts

- `test-results/performance/lighthouse/home.json`: full Lighthouse report.
- `test-results/performance/lighthouse/summary.json`: extracted metrics and budget checks.
- `test-results/performance/k6/summary.json`, `stdout.txt`, `stderr.txt`: k6 execution summary and logs.
