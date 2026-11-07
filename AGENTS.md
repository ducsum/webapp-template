# Agent Instructions

## Before work
1. Read this file and `docs/system-architecture-v2.md` first; treat v2 as the current template/product architecture.
2. Read the relevant template, module, manifest and decision documents.
3. Inspect the current tree, package manifests, migrations, routes and tests. Never assume the README describes code that does not exist.
4. For non-trivial changes, write a short plan and identify affected files, data contracts, permissions and tests.

## Repository scope
This repository owns product templates, reusable modules, shared packages, manifest contracts, scaffolding tools, examples and their engineering standards.
It does not own Agent Factory orchestration, workflow scheduling, agent execution state or the independent Harness service.

## Architecture guardrails
- TypeScript strict mode. Avoid `any`; explain unavoidable exceptions.
- Next.js and Expo are first-class but separate runtimes.
- Keep web UI/navigation and native UI/navigation platform-specific.
- Share only platform-neutral contracts, schemas, domain logic, API abstractions, design tokens and pure utilities.
- Mobile and web-mobile clients consume a stable HTTP API; do not couple them to Next.js Server Actions.
- Keep route/UI code thin. Put business rules in named domain services/use-cases.
- Validate all untrusted input at boundaries with Zod.
- Keep database access server-only and behind repositories or clearly scoped data-access modules.
- Use PostgreSQL, Drizzle and committed migrations by default when persistence is required.
- Enforce authorization on the server/API for every protected operation; hiding UI is not authorization.
- Separate authentication (identity) from authorization (roles/permissions).
- Prefer boring, documented dependencies over clever abstractions.
- Do not add a dependency for a trivial helper.

## Product customization
- Treat the versioned product manifest as the source of product-level configuration.
- Public deployment visibility is the default; internal products must explicitly declare `internal` and use a private deployment profile.
- Pin exact template and module versions; never depend on floating `latest`.
- Do not fork or modify template foundation code to implement a one-product feature unless necessary.
- Put product-specific behavior in modules/extensions with explicit contracts.
- Do not add a module to every product by default; enable modules explicitly.
- Generated products must be independently runnable and must not depend on this repository at runtime.

## Data and security
- Use parameterized queries/ORM APIs.
- Check tenant/workspace scope in every data query and mutation where applicable.
- Record security-sensitive administrative actions in the audit trail.
- Avoid logging credentials, tokens, personal data or uploaded document contents.
- Define upload size/type limits and access controls.
- Use least-privilege permissions.
- Never put server secrets, database drivers or privileged credentials in browser/mobile bundles.
- Use synthetic data in examples and tests.

## Quality gates
Before reporting completion, run the available format/lint, typecheck, unit/integration tests, E2E tests when relevant, and production build for every affected platform. If a command is unavailable, say so. Never claim a test passed unless it ran successfully.
- Add/update tests for changed behavior and regression cases.
- Update docs, manifest examples and changelog/release notes when relevant.
- Report summary, files changed, commands/results, risks and follow-up work.

## Do not
- Invent routes, database tables, environment variables, integrations or user requirements.
- Overwrite user changes or delete data without explicit instruction.
- Perform broad refactors unrelated to the task.
- Claim a template is production-ready while required implementation/tests/CI are missing.
