# WebApp Template Factory

A reusable, AI-agent-friendly foundation for producing many web products from a small set of consistent templates.

## Product strategy

This repository is the **template source of truth**, not a single product application. Build a small catalog of opinionated, tested archetypes. Each product is generated from one archetype plus a declarative product manifest, then customized through isolated modules.

### Recommended stack

- **Web-first products:** Next.js App Router + React + TypeScript.
- **Mobile products:** Expo + Expo Router + React Native + TypeScript.
- **Shared contracts and domain packages:** TypeScript, Zod schemas, generated API types.
- **Web UI:** Tailwind CSS + shadcn/ui (copy-in components; no opaque runtime abstraction).
- **Mobile UI:** React Native Paper or NativeWind only where appropriate; keep native UI components distinct from web UI.
- **Backend:** begin with Next.js Route Handlers / Server Actions for simple products; extract a Fastify API service only when independent scaling, mobile clients, or integration complexity justify it.
- **Database:** PostgreSQL + Drizzle ORM + SQL migrations.
- **Authentication:** Better Auth or Auth.js selected per product; standardize behind an internal auth adapter. Do not couple domain logic to provider APIs.
- **Validation:** Zod at every external boundary.
- **Forms/data:** React Hook Form + Zod; TanStack Query for client-side server state when needed.
- **Testing:** Vitest (unit/integration), Playwright (web E2E), Expo testing strategy for native.
- **Quality:** ESLint, Prettier, TypeScript strict mode, GitHub Actions.
- **Package manager:** pnpm. Use Turborepo only when the repository contains multiple packages/apps.

Pin versions in generated products and upgrade the template centrally after CI verification. Never use floating versions in production lockfiles.

## Why not one universal UI app?

Next.js and Expo solve related but different targets. Expo Router supports Android, iOS and web, while Next.js App Router provides a mature web-first full-stack model and server rendering. Expo's own guidance describes using Next.js with Expo as an unofficial workflow; therefore, do not force Next.js and Expo into one rendering/runtime pipeline.

Use shared **domain logic, schemas, API contracts, tokens and utilities**. Build platform-specific UI for web and native. A product may be web-only, mobile-first, or both.

## Template catalog

1. `web-saas` — default web SaaS: dashboard, auth, organization/workspace, RBAC, settings, CRUD, audit trail, tables, forms.
2. `web-content` — public website, SEO pages, content/blog, landing pages and lead capture.
3. `web-admin` — internal operations portal, dense data tables, filters, bulk actions, imports/exports and audit.
4. `web-workflow` — task/workflow systems, status transitions, comments, attachments, activity timeline and notifications.
5. `web-data-tool` — data-heavy tools, upload/parse/validate/process/export pipelines and job progress.
6. `expo-mobile` — native mobile application with authentication, navigation, offline/cache patterns and push-ready architecture.
7. `universal-product` — web + native product sharing contracts/domain packages while keeping Next.js and Expo apps separate.

Do not create seven independent codebases immediately. First implement and validate `web-saas`, then derive the others by composition.

## Repository structure (target)

```text
webapp-template/
├── README.md
├── AGENTS.md
├── docs/
│   ├── architecture.md
│   ├── template-catalog.md
│   ├── product-manifest.md
│   ├── agent-workflow.md
│   ├── coding-standards.md
│   └── decisions/
├── templates/
│   ├── web-saas/
│   ├── web-content/
│   ├── web-admin/
│   ├── web-workflow/
│   ├── web-data-tool/
│   ├── expo-mobile/
│   └── universal-product/
├── packages/
│   ├── contracts/
│   ├── domain/
│   ├── config/
│   └── test-utils/
├── tooling/
│   ├── create-product/
│   └── validate-manifest/
└── .github/workflows/
```

This is a target architecture, not a mandate to create empty packages prematurely. Each template should be independently runnable and include only dependencies it actually uses.

## Product generation model

A product is described by a validated `product.config.ts` or `product.json` manifest:
- identity: slug, name, description, owner, version;
- archetype: one catalog template;
- platforms: web, ios, android;
- modules: auth, organizations, roles, files, notifications, billing, reports, imports, exports, audit;
- entities and fields;
- roles and permission matrix;
- navigation and route map;
- integrations and environment variable names (never values);
- branding/design tokens;
- deployment target and persistence profile.

The generator must copy a known template revision, apply manifest-driven configuration, produce a lockfile, run validation/tests/build, and create a product repository. AI agents may implement product-specific modules after generation but must not casually rewrite shared foundation code.

## Rules for AI agents

Read `AGENTS.md` before changing code. Then read the relevant architecture and template docs. Inspect the actual repository and current dependencies before acting. Propose a plan for non-trivial work. Prefer small, typed, testable changes. Do not invent APIs, database tables, routes, environment variables or permissions. Update docs and tests with behavior changes. Run lint, typecheck, tests and build before declaring success. Report commands run and any failures honestly.

## Build sequence

1. Write the standards and manifest schema.
2. Implement one complete `web-saas` reference template with a working vertical slice.
3. Add CI and automated quality gates.
4. Extract stable contracts/domain utilities only when repeated use proves value.
5. Implement the product generator and manifest validator.
6. Derive admin/workflow/data/content archetypes.
7. Add Expo mobile and universal product patterns after web baseline is stable.
8. Add visual regression, dependency update and template compatibility checks.

## References

- [React: Creating a React App](https://react.dev/learn/creating-a-react-app)
- [Next.js App Router](https://nextjs.org/docs/app)
- [Expo Router](https://docs.expo.dev/router/introduction/)
- [Expo Web](https://docs.expo.dev/workflow/web/)
- [Drizzle + PostgreSQL](https://orm.drizzle.team/docs/get-started/postgresql)
- [shadcn/ui Tailwind v4](https://ui.shadcn.com/docs/tailwind-v4)

## Current status

Architecture bootstrap. No product template is considered production-ready until its implementation, tests, CI, and example product are present.
