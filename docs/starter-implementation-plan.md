# Starter Implementation Plan

This document turns Architecture v2 into executable starter acceptance criteria. The first delivery is intentionally narrow: a useful Web starter and a useful Expo starter, followed by one shared API contract.

## Current implementation status

| Slice | Status | Evidence / remaining work |
|---|---|---|
| Web starter shell | Initial implementation; CI passed | Next.js App Router, responsive dashboard shell, strict TS, Tailwind; GitHub Actions passed install, lint, typecheck and production build. Still needs committed lockfile, persistence, auth/API and E2E vertical slice |
| Expo starter shell | Initial implementation; CI passed | Expo Router tabs and three native screens; GitHub Actions passed install, TypeScript check and Android JS export. Still needs committed lockfile, physical-device/iOS smoke tests and shared API integration |
| Shared Task vertical slice | Implemented; CI pending | Shared contracts/domain/API client, Fastify routes, PostgreSQL/Drizzle schema and migration, Web + Expo Task screens, in-memory route tests and PostgreSQL integration test. Verify exact-commit CI and physical-device connectivity |
| Universal Task reference slice | Implemented; validation pending | Both clients now call the same versioned Task API and PostgreSQL-backed repository. Still needs green CI, lockfile and physical device smoke test |

## Slice 1 — Web starter (`templates/web-saas`)

**Purpose:** browser-first SaaS foundation with a polished, responsive shell and one complete vertical slice.

Required:
- Next.js App Router, React, TypeScript strict and pnpm.
- Tailwind CSS and web-specific component primitives.
- App shell with desktop sidebar, mobile navigation, header and account/settings entry points.
- Dashboard overview with realistic synthetic sample data.
- A small example resource flow: list, detail/create/edit, validation and empty/loading/error states.
- Zod schemas at form/API boundaries.
- Server-side domain/service boundary; UI components must not own business rules.
- PostgreSQL + Drizzle integration isolated behind server-only modules; local development may run without a database for the demo shell, but persistence features must fail with actionable configuration guidance.
- `.env.example` with names and descriptions only.
- Vitest unit tests and Playwright smoke test.
- README with install, dev, test, build and deployment instructions.
- CI for install, lint, typecheck, tests and production build.

Not in the first slice:
- A production identity provider integration.
- Billing, email delivery, object storage or multi-tenant RBAC implementation.
- A generic dynamic CRUD engine.
- Provider-specific production deployment automation.

## Slice 2 — Expo starter (`templates/expo-mobile`)

**Purpose:** native iOS/Android foundation that runs in Expo Go where possible and documents when a development build is required.

Required:
- Expo, Expo Router, React Native and TypeScript strict.
- Tab-based app shell with Home, Activity and Settings example screens.
- Platform-native safe-area, status bar, keyboard and navigation behavior.
- Typed API client contract, with an injectable transport/auth adapter.
- Loading, empty, offline, permission-denied and error states.
- Secure-storage abstraction; no tokens in AsyncStorage or source-controlled files.
- Zod validation for user-entered and server-returned data.
- Unit/component tests and documented Android/iOS smoke-test commands.
- README with install, start, platform run, test and build instructions.
- CI for static checks and tests; native build/signing may be a separately gated workflow.

Not in the first slice:
- App Store / Play Store credentials or submission.
- Push notifications, camera, location or background tasks.
- A real authentication provider.
- Offline-first data synchronization engine.

## Slice 3 — Shared contract proof

Create a small shared package consumed by both clients:
- API DTO/schema for the sample resource.
- Pure domain validation/formatting logic.
- Typed API client interface with injected fetch/transport.
- Contract tests proving web and Expo agree on request/response shapes.

A universal product is not complete until both clients call the same API contract and no domain rule is duplicated in UI code.

## Definition of done

- Fresh clone can be installed using documented commands.
- Lockfile and runtime/tool versions are committed.
- No placeholder import, broken route or dead script.
- Lint, typecheck, tests and production build pass for each implemented target.
- Secrets and privileged environment variables do not appear in client bundles.
- Screens cover loading, empty, success and error states.
- Documentation reflects actual commands and actual implementation.
- CI is green on the exact commit being proposed.

## Implementation order

1. Complete and validate Web starter; add persistence and test vertical slice.
2. Complete and validate Expo starter; verify on Android and iOS.
3. Extract shared contracts and prove both clients consume them.
4. Build one universal reference product.
5. Only then expand modules or build the scaffolder.


## Slice 4 — Shared package foundation (in progress)

Implemented in `packages/`:
- `contracts`: Zod Task request/response schemas and inferred types.
- `domain`: platform-neutral task status transitions and sorting rules.
- `api-client`: injectable fetch/token adapter and runtime response validation.
- `design-tokens`: semantic tokens with no UI framework dependency.

The root pnpm workspace now includes `packages/*` and `templates/*`. A dedicated CI job typechecks shared packages and runs domain unit tests.

**Still required before this becomes an end-to-end feature:** add the Fastify API service, PostgreSQL/Drizzle persistence and migrations; connect Next.js and Expo screens to the same API client; add API integration and client tests; generate and commit the workspace lockfile; verify Expo on physical Android/iOS devices.


## Slice 5 — Task API vertical slice (implementation added; validation pending)

Implemented:
- `templates/api-fastify`: Fastify 5 service with versioned Task routes.
- PostgreSQL 17 local service via Docker Compose.
- Drizzle schema, SQL migration, typed repository and connection lifecycle.
- Shared Zod contracts and domain transition rules used by the API.
- Route tests using Fastify injection and an in-memory repository.
- PostgreSQL integration test, enabled when `DATABASE_URL` is present.
- Next.js and Expo Task boards now use the same `@template/api-client` package.

Local startup order:
1. Start PostgreSQL with Docker Compose in `templates/api-fastify`.
2. Apply the Drizzle migration.
3. Start Fastify on port 4000.
4. Start Web on port 3000 or Expo with its API URL set to the development computer's LAN IP.

**Security boundary:** the reference API has no authentication, per-user authorization or tenant isolation. It is for local/trusted-LAN validation only and must not be exposed publicly.
