# Compact AI Context Contract

Generated products provide a small, stable context surface.

## Required files

- AGENTS.md: coding and safety rules.
- product.json: validated product manifest.
- docs/ai/OVERVIEW.md: architecture and runtime boundaries.
- docs/ai/ROUTES.md: route/screen inventory and access rules.
- docs/ai/DATA-MODEL.md: entities, relations and migration ownership.
- docs/ai/TASKS.md: current task, status, changed files, checks and next action.

## Agent startup

1. Read AGENTS.md.
2. Read docs/ai/TASKS.md.
3. Read only relevant route, domain and API contracts.
4. Inspect changed files and failing checks.
5. Continue without restating full project history.

At completion, update TASKS.md with completed work, changed paths, commands actually executed, unresolved issues and one next action. Store full logs as CI artifacts instead of copying them into context files.
