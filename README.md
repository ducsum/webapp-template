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

Product configuration is declared in a versioned `product.json` manifest. Validate manifests with:

```bash
pnpm --filter @template/manifest-validator validate:examples
pnpm --filter @template/manifest-validator validate --manifest ./path/to/product.json
```

The AI Product Planning Engine turns a natural-language brief into a structured Product Specification, a validated domain/capability Feature Map, and a Product Manifest v2. It uses local Ollama by default. The Feature Map describes product capabilities, not pages or navigation; Sitemap generation is a separate planning artifact. Generate an implementation plan, review the exact planning artifacts, record an explicit approval, then scaffold:

```bash
pnpm planning:run -- plan --request ./brief.md --out ./planning-output
pnpm planning:tasks -- --spec ./planning-output/product-spec.json --out ./planning-output/implementation-plan.json

pnpm factory:approve -- --spec ./planning-output/product-spec.json --manifest ./planning-output/product.json --plan ./planning-output/implementation-plan.json --out ./planning-output/approval.json --approved-by "Product owner"

pnpm factory:create -- --spec ./planning-output/product-spec.json --manifest ./planning-output/product.json --plan ./planning-output/implementation-plan.json --approval ./planning-output/approval.json --out ../generated-product
```

The approval is a local, auditable operator decision bound to the SHA-256 hashes of the reviewed files. It detects stale planning artifacts but is **not** cryptographic identity verification or a tamper-proof authorization service. See [AI Product Planning](docs/ai-product-planning.md), [Scaffolder v1](docs/scaffolder-v1.md), and [Human approval before scaffolding](tooling/product-factory/README.md).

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


## CI and cost policy

Pull requests run the required correctness suite. Expensive Lighthouse and k6 performance checks run on `main` or by manual dispatch, not on every PR. See [CI Cost, Runner and Quality Gate Policy](docs/ci-cost-and-runner-policy.md). GitHub-hosted runners remain the default until an isolated self-hosted runner is provisioned and configured explicitly.

## Current status

The repository now has a working local planning-to-scaffolding path and CI acceptance coverage for generated Web, Mobile (Expo + Fastify), and Web + Mobile products. CI verifies frozen-lockfile installation and the generated products' profile-specific checks. The Web/API pipelines also include browser/accessibility, Lighthouse and k6 verification.

This is a **validated development foundation, not a turnkey production platform**. Authentication provider integration, production file/object storage, database backup/restore policy, immutable template/module releases, and physical iOS/Android device acceptance remain explicit follow-up decisions or release gates. See [Template readiness and release gates](docs/template-readiness.md) before using a generated product with real users or sensitive data.
