# AI Agent Workflow

## Goal

Allow an agent to create many consistent products without treating each project as a blank canvas.

## Workflow

1. **Discover** — inspect the product request and identify archetype, platforms, users, workflows, data entities, roles, integrations and non-functional requirements.
2. **Resolve gaps** — ask only questions that materially affect architecture, permissions, data model or delivery. Record assumptions explicitly.
3. **Select template** — choose the smallest archetype that fits; list modules to enable and exclude.
4. **Plan** — produce route map, entity relationship outline, permission matrix, module dependency graph and acceptance criteria.
5. **Generate** — copy a pinned template release and apply validated manifest configuration.
6. **Implement** — add product-specific domain logic and UI in isolated modules. Do not rewrite the template foundation without a documented reason.
7. **Verify** — install from lockfile; run lint, typecheck, migrations against test DB, tests and production build.
8. **Review** — inspect authorization, tenant isolation, secrets, upload handling, error states, accessibility and responsive behavior.
9. **Publish** — create a product repository, deployment configuration and provenance record.
10. **Maintain** — record template version; upgrade via explicit migration/changelog, not blind file overwrite.

## Required agent deliverables

- Product brief and assumptions.
- Selected template + version and enabled modules.
- Route/navigation map.
- Data model and migration plan.
- Role/permission matrix.
- Integration and environment variable inventory.
- Acceptance criteria and tests.
- Deployment and operational notes.

## Guardrails

- No code generation before template and manifest validation.
- No secrets in source, prompts, logs or manifests.
- No silent permission broadening.
- No direct production database mutation during generation.
- Do not report success until quality gates actually pass.
