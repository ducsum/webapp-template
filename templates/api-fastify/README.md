# api-fastify

Fastify + PostgreSQL + Drizzle reference API for the shared Task contract.

## Requirements

- Node.js 22+
- pnpm 10+
- Docker Engine / Docker Desktop for local PostgreSQL

## Start PostgreSQL

From this directory:

```bash
docker compose up -d postgres
```

Copy `.env.example` to `.env`. Keep the local connection string for development only.

## Install, migrate and run

Run from the repository root:

```bash
pnpm install
pnpm --filter @template/api-fastify db:migrate
pnpm --filter @template/api-fastify dev
```

The API listens on `http://localhost:4000`.

## API

- `GET /health` — liveness.
- `GET /api/v1/tasks` — returns `{ "items": Task[] }`.
- `POST /api/v1/tasks` — creates a task. Body: `{ "title": "..." , "description": "..." }`.
- `PATCH /api/v1/tasks/:id` — updates title, description or status.

Status transitions are enforced by `@template/domain`. Input and output payloads use `@template/contracts`.

## Quality checks

```bash
pnpm --filter @template/api-fastify typecheck
pnpm --filter @template/api-fastify test
pnpm --filter @template/api-fastify build
```

The route tests use an in-memory repository so they do not require Docker. CI applies the migration to PostgreSQL and runs an HTTP-level Fastify + PostgreSQL test that creates, lists and transitions a persisted task.

## Important security boundary

This is a development/reference API, **not a production-secured service**. It currently has no user authentication, tenant isolation, or per-user authorization. Keep it on localhost or a trusted private network; do not expose it to the public internet or put sensitive data in it. Before production, add an identity provider, ownership/tenant columns, authorization checks, rate limiting, TLS and secrets management.

## Database

Drizzle schema: `src/db/schema.ts`  
SQL migration: `drizzle/0000_create_tasks.sql`

To generate future migrations after changing the schema:

```bash
pnpm --filter @template/api-fastify db:generate
```
