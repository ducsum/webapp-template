# web-saas

Status: **initial runnable UI shell implemented; GitHub Actions install, lint, typecheck and production build passed; persistence vertical slice pending**.

## Purpose

The default browser-first foundation for SaaS products, portals and collaborative web applications.

## Stack

Next.js 16.4.5, React 19.2.3, TypeScript strict, Tailwind CSS 4, Zod-ready feature boundaries, PostgreSQL/Drizzle planned for the persistence slice.

## Run locally

Requirements: Node.js 20.9+ (Node 22 LTS recommended) and pnpm.

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000`.

Quality commands:

```bash
pnpm lint
pnpm typecheck
pnpm build
```

## Included

- Responsive workspace shell with sidebar and compact mobile layout.
- Dashboard summary cards, recent activity and quick links.
- Vietnamese sample content and synthetic data only.
- Next.js App Router, typed layout metadata and Tailwind CSS v4 integration.
- Strict TypeScript configuration and ESLint flat config.

## Not implemented yet

- Authentication provider and sessions.
- PostgreSQL/Drizzle schema, migrations and persisted sample resource.
- API endpoints and server-side authorization.
- Unit and Playwright E2E suites.
- CI pipeline and generated lockfile.

Do not treat this starter as production-ready until these items are implemented and validated.

## Folder convention

```text
src/
  app/
  components/
  features/
  server/
  lib/
  test/
drizzle/
  migrations/
```

See [Architecture v2](../../docs/system-architecture-v2.md) and [Starter Implementation Plan](../../docs/starter-implementation-plan.md).
