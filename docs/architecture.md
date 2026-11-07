# Architecture Quick Reference

The current source of truth is [System Architecture v2](./system-architecture-v2.md). This page is a concise implementation reference; if anything conflicts, v2 wins.

## Platform profiles

- **Web:** Next.js App Router, React and TypeScript strict.
- **Mobile:** Expo, Expo Router, React Native and TypeScript strict.
- **Web + Mobile:** separate Next.js and Expo apps. They share stable contracts/domain packages and consume the same HTTP API.

Do not combine Next.js and Expo into one runtime or force one UI component library across web and native.

## Shared code boundary

Share:
- Zod schemas, DTOs and API contracts;
- domain types and pure business rules;
- typed API client abstractions;
- design tokens and product configuration;
- deterministic, platform-neutral utilities.

Keep separate:
- web/native UI components and navigation;
- browser/server/native platform APIs;
- platform-specific auth callbacks and secure storage;
- database access, secrets and provider SDKs (server only).

## Technology baseline

| Concern | Default |
|---|---|
| Web | Next.js App Router + React + TypeScript |
| Native | Expo + Expo Router + React Native + TypeScript |
| Web styling/components | Tailwind CSS + shadcn/ui |
| Native UI | React Native components and platform-appropriate libraries |
| Validation/contracts | Zod; publish JSON Schema for cross-language consumers |
| Database | PostgreSQL |
| ORM/migrations | Drizzle ORM + committed SQL migrations |
| Unit/integration tests | Vitest |
| Web E2E | Playwright |
| Package manager | pnpm |
| Monorepo tooling | Turborepo when multiple apps/packages exist |

## Backend profiles

- **Web-only, simple product:** Next.js Route Handlers / Server Actions may host the backend. Keep domain logic outside route handlers.
- **Mobile or Web + Mobile:** use a stable, versioned HTTP API. Initial preferred implementation is a TypeScript Fastify service with Zod validation and OpenAPI documentation.
- Never make Expo/mobile depend on Next.js Server Actions or direct database access.
- Do not start every product with microservices. Use the smallest backend shape that satisfies the selected profile.

## Data and tenancy

- Use explicit PostgreSQL migrations.
- Add user, organization/workspace, membership, role and permission models only when the product requires them.
- Enforce tenant scope and permissions in server-side data access.
- Prefer explicit permission keys (e.g. `documents.read`) over scattered role-name checks.
- Audit important mutations when the audit capability is enabled.
- Define retention/soft-delete policy per domain; do not apply soft delete indiscriminately.

## Deployment

- Public is the default visibility.
- Internal products must explicitly select `visibility: internal` and a private deployment target.
- Hosting is selected through deployment profiles/adapters; do not assume every Next.js feature works on every static or edge host.
- Expo app distribution and web hosting are separate deployment concerns.
- Secrets are injected by deployment environments and never committed or bundled into clients.

## Background work

Long-running imports, OCR, exports and AI processing should use a worker/job boundary with persisted job state. Do not hold an HTTP request open for long-running processing.

## Architecture principles for agents

1. Prefer explicit, discoverable files over excessive abstraction.
2. Keep dependencies directional: UI -> application/use-cases -> domain; infrastructure implements ports.
3. Make side effects visible at boundaries.
4. Generate types from a single contract where possible; do not duplicate API types manually.
5. Use dependency injection where it improves testability or isolates infrastructure.
6. Keep examples runnable and documentation aligned with the code.
