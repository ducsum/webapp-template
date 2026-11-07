# WebApp Template Factory

A versioned foundation for generating independent **Next.js web apps**, **Expo mobile apps**, and products that ship both.

## Product strategy

This repository is the source of truth for product archetypes, reusable modules, shared packages, manifest contracts and scaffolding tools. It is not a deployed product or an agent-orchestration runtime.

Every generated product gets its own Git repository, lockfile, database migrations, tests, environment configuration and deployment lifecycle. Generated products do not depend on this repository at runtime.

**Public is the default deployment visibility.** Products for internal use must explicitly declare `internal`.

Read [System Architecture v2](docs/system-architecture-v2.md) for the current direction.

## First-class platforms

- **Web:** Next.js App Router + React + TypeScript strict; Tailwind CSS.
- **Mobile:** Expo + Expo Router + React Native + TypeScript strict.
- **Backend:** Fastify + TypeScript for products shared by Web and Mobile.
- **Database:** PostgreSQL + Drizzle ORM + SQL migrations.
- **Contracts:** Zod schemas and inferred DTOs shared by clients and API.
- **Testing:** Vitest, Playwright for web E2E, and Expo/native smoke tests.
- **Tooling:** pnpm workspace; add Turborepo when generated products need task orchestration.

## First vertical slice: Task

The repository now contains a reference Task workflow:
- `templates/web-saas` — Next.js UI to create, list and update tasks.
- `templates/expo-mobile` — Expo UI using the same Task API.
- `templates/api-fastify` — Fastify REST API backed by PostgreSQL and Drizzle.
- `packages/contracts`, `packages/domain`, `packages/api-client` — shared validation, business rules and HTTP client.

See [Shared Packages](docs/shared-packages.md) and [API setup](templates/api-fastify/README.md). This is a development reference, not a production-secured service.

## Template catalog

Initial priority:
1. `web-saas` — browser-first SaaS starter.
2. `expo-mobile` — native mobile starter.
3. `api-fastify` — reusable backend API starter.
4. `universal-product` — separate Next.js + Expo apps with shared packages and API.
5. Specialized templates after the foundations are validated.

See [Template Catalog](docs/template-catalog.md).

## Repository map

```text
webapp-template/
├── templates/       # Web, Expo and API starters
├── modules/         # Optional capabilities with explicit contracts
├── packages/        # Shared platform-neutral code
├── tooling/         # Scaffolder and manifest validator
├── examples/        # Reference products
├── docs/            # Architecture, contracts and implementation plans
└── .github/         # CI and release checks
```

## Product generation

A validated `product.json` selects product identity, platform profile, pinned template/module versions, backend/database profile, branding, deployment visibility and required capabilities. The scaffolder will validate the manifest, resolve immutable sources, generate only selected components, run checks and record provenance. It must never write secrets into manifests or generated source.

## Engineering rules for AI agents

Read `AGENTS.md` and relevant architecture/template docs before changing code. Inspect current files and dependencies. Prefer small, typed, testable changes. Update tests and docs with behavior changes. Run lint, typecheck, tests and production builds for affected apps; report actual commands and failures.

## Current status

The first shared Task vertical slice has been implemented in the current draft PR. Exact-commit CI, lockfile generation and physical-device validation remain outstanding. No starter should be described as production-ready until its security, tests, deployment and runtime acceptance criteria are met.
