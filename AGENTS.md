# Agent Instructions

## Before work
1. Read this file and the relevant documents in `docs/`.
2. Inspect the current tree, package manifests, migrations, routes and tests. Never assume the README describes code that does not exist.
3. For non-trivial changes, write a short plan and identify affected files, data contracts, permissions and tests.

## Architecture guardrails
- TypeScript strict mode. Avoid `any`; explain unavoidable exceptions.
- Keep route/UI code thin. Put business rules in named domain services/use-cases.
- Validate all untrusted input at boundaries with Zod.
- Keep database access behind repositories or clearly scoped data-access modules.
- Use migrations for schema changes. Never silently alter production data.
- Enforce authorization on the server for every protected operation; hiding UI is not authorization.
- Separate authentication (identity) from authorization (roles/permissions).
- Keep web and native UI platform-specific. Share schemas, domain rules, API contracts and pure utilities.
- Prefer boring, documented dependencies over clever abstractions.
- Do not add a dependency for a trivial helper.

## Product customization
- Treat the product manifest as the source of product-level configuration.
- Do not fork or modify template foundation code to implement a one-product feature unless necessary.
- Put product-specific behavior in modules/extensions with explicit contracts.
- Do not hard-code secrets. Update `.env.example` with names and safe placeholders only.
- Do not add a module to every product by default; enable modules explicitly.

## Data and security
- Use parameterized queries/ORM APIs.
- Check tenant/workspace scope in every data query and mutation where applicable.
- Record security-sensitive administrative actions in the audit trail.
- Avoid logging credentials, tokens, personal data or uploaded document contents.
- Define upload size/type limits and access controls.
- Use least-privilege permissions.

## Quality gates
Before reporting completion, run the available format/lint, typecheck, unit/integration tests, E2E tests when relevant, and production build. If a command is unavailable, say so. Never claim a test passed unless it ran successfully.
- Add/update tests for changed behavior and regression cases.
- Update docs, manifest examples and changelog/release notes when relevant.
- Report summary, files changed, commands/results, risks and follow-up work.

## Do not
- Invent routes, database tables, environment variables, integrations or user requirements.
- overwrite user changes or delete data without explicit instruction.
- perform broad refactors unrelated to the task.
- claim a template is production-ready while required implementation/tests/CI are missing.
