# WebApp Template Factory

A versioned foundation for generating independent **Next.js web apps**, **Expo mobile apps**, and products that ship both.

## Product strategy

This repository is the source of truth for product archetypes, reusable modules, shared packages, manifest contracts and scaffolding tools. It is not a deployed product or an agent-orchestration runtime.

Every generated product gets its own Git repository, lockfile, database migrations, tests, environment configuration and deployment lifecycle. Generated products do not depend on this repository at runtime.

**Public is the default deployment visibility.** Products for internal use must explicitly declare `internal`.

Read [System Architecture v2](docs/system-architecture-v2.md) for the current direction. The older v1 architecture remains as historical context for the wider software-factory proposal.

## First-class platforms

- **Web:** Next.js App Router + React + TypeScript strict; Tailwind CSS + shadcn/ui.
- **Mobile:** Expo + Expo Router + React Native + TypeScript strict.
- **Web + Mobile:** separate Next.js and Expo applications, sharing platform-neutral contracts and domain packages.
- **Backend:** Next.js Route Handlers may serve simple web-only products. Mobile and web-mobile products use a stable HTTP API; initial preferred service stack is Fastify + TypeScript.
- **Database:** PostgreSQL + Drizzle ORM + committed SQL migrations.
- **Validation:** Zod at external boundaries.
- **Testing:** Vitest, Playwright for web E2E, and an explicit Expo/native test strategy.
- **Tooling:** pnpm; add Turborepo when a generated product contains multiple apps/packages.

## Sharing policy

Share domain logic, types, schemas, API contracts, API client abstractions, design tokens and pure utilities. Keep web UI, native UI, navigation, platform APIs and server-only code separate. Never bundle database drivers or server secrets into browser/mobile apps.

## Template catalog

Initial priority:
1. `web-saas` — complete web SaaS starter.
2. `expo-mobile` — complete native mobile starter.
3. `universal-product` — separate Next.js + Expo apps with shared packages and API.
4. `web-admin`, `web-workflow`, `web-data-tool`, `web-content` — derived archetypes after the foundations are proven.

See [Template Catalog](docs/template-catalog.md).

## Repository map

```text
webapp-template/
├── templates/       # Runnable product archetypes
├── modules/         # Optional capabilities with explicit contracts
├── packages/        # Shared platform-neutral code
├── tooling/         # Scaffolder, generators and manifest validator
├── examples/        # Web, Expo and universal reference products
├── docs/            # Architecture, contracts, module and template docs
└── .github/         # CI and release checks
```

This is a target map, not a requirement to create empty folders prematurely. Add code only when it has a defined owner and acceptance criteria.

## Product generation

A validated `product.json` selects:
- Product identity and platform profile: `web`, `mobile` or `web-mobile`.
- Enabled frameworks and target platforms.
- Pinned template and module versions.
- Backend and database profile.
- Branding and safe design tokens.
- Deployment visibility and target.
- Required modules and permissions.

The scaffolder validates the manifest, resolves immutable sources, creates only the selected apps/packages, installs dependencies, runs checks and records provenance. It must never write secret values into manifests or generated source.

## Engineering rules for AI agents

Read `AGENTS.md` and the relevant architecture/template docs before changing code. Inspect current files and dependencies. Plan non-trivial changes. Prefer small, typed, testable changes. Do not invent routes, tables, permissions, APIs or environment variables. Update tests and docs with behavior changes. Run lint, typecheck, tests and production builds for affected apps; report actual commands and failures.

## Build sequence

1. Finalize architecture v2 and manifest/module contracts.
2. Build the complete web SaaS starter.
3. Build the complete Expo starter.
4. Prove shared packages and one web/API/mobile vertical slice.
5. Add core modules.
6. Build the manifest validator and scaffolder.
7. Derive specialized templates and publish versioned releases.

## Current status

Architecture and repository documentation are being aligned to v2. No template should be described as production-ready until its runnable implementation, tests, CI and reference product are present.
