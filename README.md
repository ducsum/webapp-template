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
- **Tooling:** pnpm workspace; AI product planning, deterministic manifest validation and scaffolding.

## First vertical slice: Task

The repository contains a reference Task workflow:
- `templates/web-saas` — Next.js UI.
- `templates/expo-mobile` — Expo UI.
- `templates/api-fastify` — Fastify REST API backed by PostgreSQL and Drizzle.
- `packages/contracts`, `packages/domain`, `packages/api-client` — shared validation, business rules and HTTP client.

This reference slice is for development validation, not production-secured use.

## Product generation

Product configuration is declared in a versioned `product.json` manifest. The first executable factory component is the manifest validator:

```bash
pnpm --filter @template/manifest-validator validate:examples
pnpm --filter @template/manifest-validator validate --manifest ./path/to/product.json
```

The AI Product Planning Engine turns a natural-language brief into a structured Product Specification and validated Product Manifest v2. It uses local Ollama by default; planning does not create files or invoke the scaffolder until you explicitly run the separate factory command. See [AI Product Planning](docs/ai-product-planning.md) and [Scaffolder v1](docs/scaffolder-v1.md).

## Repository map

```text
webapp-template/
├── templates/       # Web, Expo and API starters
├── modules/         # Optional capabilities with explicit contracts
├── packages/        # Shared platform-neutral code
├── tooling/         # Product planner, manifest validator, scaffolder and verification tools
├── examples/        # Reference products and manifests
├── docs/            # Architecture, contracts and implementation plans
└── .github/         # CI and release checks
```

## Engineering rules for AI agents

Read `AGENTS.md` and relevant architecture/template docs before changing code. Inspect current files and dependencies. Prefer small, typed, testable changes. Update tests and docs with behavior changes. Run lint, typecheck, tests and production builds for affected apps; report actual commands and failures.

## Current status

The Task vertical slice is implemented on the starter feature branch. The manifest validator is the first code-factory increment. The current draft starter PR still requires exact-commit CI validation, a committed workspace lockfile and physical Android/iOS smoke tests. No starter is production-ready until its security, tests, deployment and runtime acceptance criteria are met.
