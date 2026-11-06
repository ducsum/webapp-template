# web-saas (planned reference template)

Status: **specification only — implementation not yet present**.

## Purpose
Default starting point for web-first SaaS and collaborative portals.

## Target stack
Next.js App Router, React, TypeScript strict, Tailwind CSS, shadcn/ui, Zod, PostgreSQL, Drizzle ORM, Vitest and Playwright.

## Core modules
- Authentication and account profile.
- Workspace/organization and membership.
- Role/permission authorization.
- Dashboard and navigation.
- Settings and preferences.
- Generic CRUD patterns (implemented per domain, not a generic dynamic CRUD engine).
- Audit trail.
- Optional notifications, files, billing and reports.

## Required reference flows
1. Sign up/sign in and protected route.
2. Create workspace and invite/add a member.
3. Create and update a domain record with server-side permission checks.
4. View audit history.
5. Handle validation, empty, loading and error states.

## Folder convention (target)
```text
src/
  app/                 # Next.js routes and layouts
  components/          # shared web UI
  features/
    auth/
    workspaces/
    members/
    settings/
  server/
    db/
    auth/
    permissions/
  lib/
  test/
drizzle/
  migrations/
```

Keep each feature discoverable: `components/`, `schemas/`, `actions.ts` or `api.ts`, `service.ts`, and tests as appropriate. Do not create empty layers that add no value.

See `docs/architecture.md` and `docs/agent-workflow.md` before implementation.
