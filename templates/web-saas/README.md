# web-saas

Status: **starter specification — implementation pending**.

## Purpose

The default browser-first foundation for SaaS products, portals and collaborative web applications.

## Target stack

Next.js App Router, React, TypeScript strict, Tailwind CSS, shadcn/ui-compatible web primitives, Zod, PostgreSQL, Drizzle ORM, Vitest and Playwright.

## Required starter experience

- Responsive application shell with sidebar, mobile navigation and account/settings entry points.
- Dashboard overview with synthetic sample metrics and recent activity.
- Example resource workflow covering list, detail/create/edit, validation and permission-ready service boundaries.
- Loading, empty, error and success states.
- Server-only database access; no database driver or secret in browser bundles.
- `.env.example`, deterministic demo data, tests and CI.
- Web-specific accessible components; do not import React Native UI.

## Folder convention (target)

```text
src/
  app/
  components/
  features/
    dashboard/
    sample-resource/
    settings/
  server/
    db/
    services/
  lib/
  test/
drizzle/
  migrations/
```

Keep features discoverable and avoid empty abstraction layers. Authentication, organizations, billing, email and file storage are optional modules, not hard-coded assumptions in the starter.

See [Architecture v2](../../docs/system-architecture-v2.md) and [Starter Implementation Plan](../../docs/starter-implementation-plan.md).
