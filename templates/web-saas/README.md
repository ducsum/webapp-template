# web-saas

Status: **initial dashboard and shared Task API client integrated; CI validation pending**.

## Purpose

Browser-first SaaS foundation with a responsive workspace shell and a real Task workflow backed by the shared Fastify API.

## Stack

Next.js 16.4.5, React 19.2.3, TypeScript strict, Tailwind CSS 4, shared Zod contracts/API client, Fastify API, PostgreSQL and Drizzle.

## Run locally

Requirements: Node.js 22+ and pnpm 10+. Start PostgreSQL and Fastify first; see [API setup](../api-fastify/README.md).

From the repository root:

```bash
pnpm install
cp templates/web-saas/.env.example templates/web-saas/.env.local
pnpm --filter @template/web-saas dev
```

The default browser API URL is `http://localhost:4000`. Change `NEXT_PUBLIC_API_BASE_URL` in `.env.local` if the API runs elsewhere.

## Included

- Responsive workspace shell and dashboard.
- Task creation, listing and status updates through `@template/api-client`.
- Shared Task request/response schemas from `@template/contracts`.
- Runtime response validation and loading/empty/error UI states.
- The same persisted Task records are visible in the Expo starter.

## Quality checks

```bash
pnpm --filter @template/web-saas lint
pnpm --filter @template/web-saas typecheck
pnpm --filter @template/web-saas build
```

## Not production-ready

Authentication, tenant isolation, authorization, audit trail, rate limiting, E2E tests and production deployment configuration are not implemented. Do not expose the reference API to the public internet.
