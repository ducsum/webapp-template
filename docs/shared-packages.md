# Shared packages — first contract slice

The first shared domain is **Task**. It is intentionally small and proves the boundaries before the repository grows into a large module catalog.

## Packages
- `@template/contracts`: Zod schemas and inferred DTO types; the source of truth for request/response validation.
- `@template/domain`: pure task rules; no React, Next.js, React Native, database drivers or server-only SDKs.
- `@template/api-client`: typed HTTP client with injected fetch and token getter for browser/native adapters.
- `@template/design-tokens`: semantic token values mapped separately by each platform.

## Task contract v1
- Status values: `todo`, `in_progress`, `done`.
- New tasks require a non-empty title (maximum 160 characters); description is optional (maximum 2,000 characters).
- State transitions are centralized in the domain package. A task cannot jump from `todo` directly to `done`.
- API routes are versioned under `/api/v1`.

## Dependency direction
```text
contracts <----- domain
    ^              |
    +----- api-client

Next.js ----+
            +---- versioned API ---- service
Expo -------+
```

Clients must never import database schemas or server implementation code. API responses are parsed at the client boundary; the server must validate incoming bodies with the same contract.

## Scope and limitations
This slice establishes reusable contracts, pure domain rules, an injectable API client and semantic tokens. It does **not** yet implement the Fastify API service, database persistence, authentication, authorization, or wire starter screens to live tasks. Those are the next vertical-slice steps, not implied capabilities.

The pnpm workspace includes both starter directories so future integration can use `workspace:*` dependencies. Until an app imports a shared package, the starter remains independently runnable.
