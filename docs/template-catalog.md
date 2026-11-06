# Template Catalog

Templates are product archetypes, not merely visual themes. Each must include routes, domain modules, permissions, persistence, tests, seed/demo data, environment example and deployment notes.

| Template | Intended products | Core capabilities | Priority |
|---|---|---|---|
| web-saas | General SaaS/workspace apps | Auth, workspace, RBAC, dashboard, settings, CRUD, audit | P0 |
| web-admin | Internal management portals | Dense tables, filters, bulk actions, import/export, audit | P1 |
| web-workflow | Task/process management | State machine, assignments, comments, files, activity | P1 |
| web-data-tool | Data processing tools | Upload, parse, validate, jobs, progress, export | P1 |
| web-content | Marketing/content sites | SEO, landing pages, CMS/content, lead capture | P2 |
| expo-mobile | Native mobile products | Auth, tabs/stacks, API client, offline-aware state | P2 |
| universal-product | Web + native products | Separate Next.js and Expo apps; shared contracts/domain | P3 |

## Build order

Build one complete reference product first: `web-saas`. Then derive specialized archetypes by removing or composing modules. Avoid maintaining seven divergent codebases before the base is proven.

## Definition of done for each template

- One-command local setup documented.
- Lockfile and pinned runtime/package versions.
- Working happy-path vertical slice, not empty placeholder routes.
- Database schema + initial migration + deterministic seed.
- Auth and server-side authorization where needed.
- Responsive loading, empty, error and success states.
- Unit/integration tests and at least one critical Playwright E2E flow.
- Lint, typecheck, tests and production build pass in CI.
- `.env.example` contains variable names, never real secrets.
- Example product manifest and customization guide.
- Known limitations and upgrade compatibility documented.
