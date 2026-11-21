# AI-First Product Factory

## Pipeline

1. Intake: normalize request into product brief, assumptions and constraints.
2. Plan: routes, entities, permissions, integrations, UI states and acceptance criteria.
3. Resolve: select exact template and module versions.
4. Generate: run deterministic scaffolder; never recreate boilerplate with an LLM.
5. Implement: change product-specific files and maintain a compact task ledger.
6. Verify: static checks, tests, API contracts, browser E2E, accessibility and production builds.
7. Repair: provide the coding agent only failed checks, relevant logs and affected files; rerun failed checks first.
8. Review: publish screenshots, sitemap, feature evidence and unresolved risks.
9. Approve: require human approval before production deployment.

The provider-neutral state machine in `@template/agent-orchestrator` enforces legal stage transitions, bounded repair attempts and the production approval gate. It is an orchestration contract, not yet an LLM execution worker.

## Token budget rules

- Read AGENTS.md, product.json and docs/ai/TASKS.md first.
- Read only relevant route, domain and API contracts.
- Prefer machine-readable manifests, route inventories and test results over narrative context.
- Maintain docs/ai/TASKS.md with status, changed files, commands and next action.
- On continuation, read only the task ledger, changed-file summary and failing verification output.
- Use deterministic generators for CRUD, forms, API clients, migrations and navigation where schemas permit.
- Avoid redundant comments; document non-obvious decisions only.

## Verification gates

| Gate | Evidence |
|---|---|
| Format/lint and typecheck | tool output and exit code |
| Unit/integration | test summary |
| Database | clean migration and integration result |
| API | contract and negative authorization tests |
| Browser | Playwright route and critical-flow results |
| Visual | full-page desktop/mobile screenshots |
| Sitemap | route inventory and reachability |
| Accessibility | axe-core violations by severity |
| Runtime | console errors, failed requests and server logs |
| Build | production build result |

Screenshots prove appearance, not behavior. Sitemap proves route inventory, not workflows.

## Human review bundle

- report/index.html with pass/fail gates.
- report/sitemap.json and readable route tree.
- desktop/mobile screenshots.
- feature acceptance matrix with Playwright evidence.
- open defects, skipped checks and explicit risk acceptance.
- staging URL and build commit.

Agents may generate code, run tests, repair failures and deploy ephemeral previews. Production migrations, production data changes, secret rotation and production release require human approval.
