# Architecture

## Decision: separate web and native applications

Use **Next.js App Router** as the default for web-first products. Use **Expo + Expo Router** for native iOS/Android products. A universal product can contain both apps, but they are separate runtimes.

Expo Router can target web, but Next.js + Expo is not an officially supported integrated workflow. Do not combine the frameworks into a single app or force a single UI component library across platforms.

### Shared code boundary
Share:
- Zod schemas and API contracts;
- domain types and pure business rules;
- formatting, validation and deterministic utilities;
- design tokens and product configuration where practical.

Keep separate:
- navigation and routing;
- web/native UI components;
- browser/server/native platform APIs;
- platform-specific authentication callbacks and secure storage.

## Default web stack

| Concern | Default | Rationale |
|---|---|---|
| Framework | Next.js App Router | Web-first, server rendering, route handlers, server components |
| Language | TypeScript strict | Strong IDE/agent feedback |
| Styling | Tailwind CSS | Consistent utility-based styling |
| Components | shadcn/ui + Radix | Source-visible components that teams can own |
| Forms | React Hook Form + Zod | Explicit validation and typed form state |
| Server state | Server Components first; TanStack Query when client cache is needed | Avoid unnecessary client complexity |
| Database | PostgreSQL | Reliable relational foundation |
| ORM/migrations | Drizzle ORM | Typed SQL-oriented access and migration files |
| Auth | Better Auth or Auth.js behind an adapter | Avoid leaking provider details into domain logic |
| Tests | Vitest + Playwright | Fast unit tests and browser E2E |
| Package manager | pnpm | Reproducible workspace/lockfile |

## Default mobile stack

- Expo + Expo Router + React Native + TypeScript.
- Native components and platform APIs; secure token storage using platform-appropriate storage.
- Zod contracts shared with web/API packages.
- TanStack Query only when server-state caching/synchronization warrants it.
- EAS Build/Submit is an optional delivery path, not a required runtime dependency.

## Backend shape

Start with Next.js Server Actions and Route Handlers for a simple web product. Extract a dedicated API (for example Fastify) only when multiple independent clients, background workloads, integrations, or deployment boundaries justify it. Do not start every product with microservices.

For long-running work (imports, OCR, exports, AI processing), use a background job/worker boundary with persisted job state. Do not hold an HTTP request open for long-running processing.

## Data and tenancy

- PostgreSQL; explicit migrations committed to source control.
- Model user, organization/workspace, membership, role and permission only when the product needs multi-user collaboration.
- Tenant scope must be enforced in server-side data access, not only UI filters.
- Prefer explicit permission keys (e.g. `documents.read`) over scattered role-name checks.
- Audit important mutations with actor, action, resource, timestamp and relevant metadata.
- Define soft-delete/retention policy per domain; do not apply soft delete indiscriminately.

## Architecture principles for agents

1. Prefer explicit, discoverable files over excessive abstraction.
2. Keep modules cohesive and dependencies directional: UI -> application/use-cases -> domain; infrastructure implements ports.
3. Make side effects visible at boundaries.
4. Generate types from a single contract where possible; do not duplicate API types manually.
5. Use dependency injection only where it improves testability or isolates infrastructure.
6. Keep examples runnable and documentation aligned with the code.
