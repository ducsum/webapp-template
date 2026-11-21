# Shared packages — Task contract

The first shared domain is **Task**. The same contract and client are consumed by the Next.js and Expo starters; the Fastify API validates the same request and response schemas.

## Packages
- `@template/contracts`: Zod schemas and inferred Task DTO types.
- `@template/domain`: pure Task rules, including status transitions and ordering.
- `@template/api-client`: typed HTTP client with injected fetch and optional token getter.
- `@template/design-tokens`: semantic token values mapped separately by each platform.

## Task contract v1
- Status values: `todo`, `in_progress`, `done`.
- Title is required (maximum 160 characters); description is optional (maximum 2,000 characters).
- A task cannot transition directly from `todo` to `done`.
- API routes are versioned under `/api/v1`.
- Timestamps are ISO-8601 strings in API payloads and timestamptz values in PostgreSQL.

## Runtime boundaries

```text
Next.js Web ───────┐
                   ├── @template/api-client ── HTTP /api/v1 ── Fastify
Expo Mobile ───────┘                                      │
                                                         ├── contracts
                                                         ├── domain rules
                                                         └── repository
                                                               │
                                                           Drizzle ORM
                                                               │
                                                          PostgreSQL
```

The clients do not import database schemas or server code. The API is the only runtime that imports the Drizzle schema and database driver.

## Implemented reference slice
- Fastify Task list/create/update endpoints.
- PostgreSQL schema and initial SQL migration.
- Drizzle repository with typed row-to-contract mapping.
- Shared domain status transition enforcement in the API.
- Web and Expo Task boards using the same API client package.
- Route tests with an in-memory repository and a PostgreSQL integration test.

## Security limitations
This is a local/trusted-network reference implementation. Authentication, tenant isolation, per-user authorization, audit logging, rate limiting and production secrets management are not implemented. Do not expose this API publicly or use it for sensitive data.
