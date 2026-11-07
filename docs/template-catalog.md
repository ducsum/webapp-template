# Template Catalog

Templates are runnable product archetypes, not visual themes. A template must include the entry points, route/navigation structure, a coherent vertical slice, required domain/API/persistence integration, tests, seed/demo data, environment example and setup/deployment notes.

## Platform profiles

| Profile | App composition | Description |
|---|---|---|
| `web` | Next.js | Browser-first product |
| `mobile` | Expo | Native iOS/Android product |
| `web-mobile` | Next.js + Expo (+ API service) | Separate web and native clients sharing contracts/domain logic |

## Initial catalog and priority

| Template | Profile | Intended products | Core capabilities | Priority |
|---|---|---|---|---|
| `web-saas` | web | General SaaS/workspace apps | Auth-ready structure, dashboard, settings, CRUD, workspace/RBAC composition, audit integration | P0 |
| `expo-mobile` | mobile | Native utility and business apps | Navigation, typed API client, secure config/storage adapter, offline-aware states | P0 |
| `universal-product` | web-mobile | Products with web and native clients | Separate Next.js and Expo apps, shared contracts/domain, stable API | P1 |
| `web-admin` | web | Management portals | Dense tables, filters, bulk actions, imports/exports, audit | P2 |
| `web-workflow` | web / web-mobile | Task and process systems | State transitions, assignments, comments, files, activity | P2 |
| `web-data-tool` | web | Data processing tools | Upload, parse, validate, jobs, progress, export | P2 |
| `web-content` | web | Public content/marketing sites | SEO, landing pages, content and lead capture | P2 |

P0 means build and validate first. P1 proves cross-platform reuse. P2 templates are derived only after the foundations are stable.

## Template vs module

- **Template:** defines a runnable application archetype and its default structure.
- **Module:** adds an optional capability with declared routes/screens, API, data, permissions, dependencies and tests.
- **Shared package:** provides platform-neutral contracts or logic consumed by more than one app.

Do not duplicate an entire template for every feature combination. Compose templates with modules where boundaries are stable.

## Definition of done

- One-command local setup documented.
- Runtime and package versions pinned; lockfile committed.
- Working happy-path vertical slice, not empty placeholder routes.
- Database schema, initial migration and deterministic synthetic seed where persistence is used.
- Server-side authorization for protected operations.
- Responsive web states and native loading/empty/error/success states.
- Unit/integration tests and critical Playwright web E2E flow.
- Expo/native test and smoke-test instructions for supported targets.
- Lint, typecheck, tests and production build pass in CI for every enabled app.
- `.env.example` documents names and descriptions, never secret values.
- Example manifest, customization guide and deployment notes.
- Known limitations, compatibility range and upgrade notes.
