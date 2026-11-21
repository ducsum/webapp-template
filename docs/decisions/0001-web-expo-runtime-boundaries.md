# ADR 0001: Separate Next.js and Expo runtimes

- Status: Accepted
- Date: 2026-11-07
- Decision owners: Product template maintainers

## Context

The template catalog must support browser-first products, native mobile products, and products with both clients. Next.js and Expo have different runtime APIs, navigation systems, build pipelines and UI primitives. Combining them into one application creates framework coupling and makes generated products harder to maintain.

## Decision

1. Web applications use Next.js App Router.
2. Native applications use Expo + Expo Router + React Native.
3. A web-mobile product contains separate `apps/web` and `apps/mobile` applications.
4. Both clients communicate with a stable HTTP API. Mobile clients must never rely on Next.js Server Actions or direct database access.
5. Share only platform-neutral contracts, schemas, domain logic, API client abstractions, design tokens and pure utilities.
6. Web and native UI, navigation, secure storage and platform APIs remain platform-specific.
7. Use a pnpm workspace for multi-app products. Add Turborepo only when task orchestration/caching across apps and packages provides measurable value.

## Consequences

- There are separate web and Expo starter templates.
- A universal reference product will prove shared contracts and domain behavior.
- Server-only dependencies are isolated from client-shared packages.
- Generated products include only enabled apps; no unused platform boilerplate.
- CI validates each enabled platform independently.

## Rejected alternatives

- One universal UI component library for web and native: rejected because it constrains platform-native UX and introduces unnecessary compatibility complexity.
- Expo as the only framework for both web and native: rejected because Next.js is the preferred web foundation for SEO, server rendering and web-specific product needs.
- Next.js Server Actions as the universal client API: rejected because Expo and external clients need a stable network contract.
