# WebApp Template Architecture v2.0

- Status: Proposed implementation baseline
- Version: 2.0.0
- Date: 2026-11-07
- Scope: Product templates and shared foundations for Next.js web applications, Expo native applications, and products that ship both.
- Supersedes: The template/product portions of `system-architecture-v1.md`. The older document remains as historical context for the wider software-factory proposal.

## 1. Executive direction

`webapp-template` is the source of truth for reusable product foundations. It is not the runtime Agent Factory, workflow orchestrator, test-harness service, or a single deployed product.

The repository must make it practical to generate independent products with one of three platform profiles:

1. **Web only** — Next.js application.
2. **Mobile only** — Expo / React Native application.
3. **Web + Mobile** — separate Next.js and Expo applications backed by shared contracts and domain packages.

Web and Expo are first-class targets. Neither is an afterthought, and neither is forced into the other's runtime or UI component system.

Every generated product has its own Git repository, dependency lockfile, database migrations, tests, environment configuration, deployment lifecycle and release history. Generated products must run without a runtime dependency on this template repository.

Default product visibility is **public**. Internal products are explicitly marked `internal` and use a deployment/security profile appropriate to the organization's network and data classification.

## 2. Goals and non-goals

### Goals
- Maintain a small catalog of complete, runnable, versioned product archetypes.
- Provide first-class Next.js and Expo starter foundations.
- Support web-only, mobile-only and combined web/mobile products.
- Share stable business logic, schemas, API contracts, types, design tokens and platform-neutral utilities.
- Keep UI, navigation and platform APIs native to each platform.
- Offer reusable modules with explicit dependencies and permissions.
- Generate products from a validated, version-pinned manifest.
- Support public cloud deployment and private/internal deployment without coupling product code to one hosting provider.
- Make generated products easy for developers and coding agents to inspect, test, modify and maintain.

### Non-goals
- Building Agent Factory or its workflow/scheduling engine in this repository.
- Building a general-purpose backend-as-a-service or hosting platform.
- Creating hundreds of templates before a few reference templates are proven.
- Sharing all UI components between web and native.
- Making every product a microservice architecture.
- Automatically propagating template updates into existing products.
- Storing production secrets, customer data or agent execution history in this repository.

## 3. Product profiles

| Profile | Applications | Typical use | Initial template |
|---|---|---|---|
| `web` | Next.js | SaaS, portals, admin tools, public websites | `web-saas` |
| `mobile` | Expo | Native utility and business apps | `expo-mobile` |
| `web-mobile` | Next.js + Expo | Products with browser and native clients | `universal-product` |

A product may begin with one platform and add another later, but platform expansion must preserve API and domain compatibility.

### 3.1 Web foundation
- Next.js App Router, React and TypeScript strict.
- Tailwind CSS and shadcn/ui for web-specific components.
- Server Components and Route Handlers where they simplify the web application.
- Keep server-only modules isolated from packages imported by Expo.
- Support responsive layouts, accessibility, SEO and metadata where relevant.

### 3.2 Expo foundation
- Expo, Expo Router, React Native and TypeScript strict.
- Use native navigation, platform capabilities and native UI primitives.
- Support Android and iOS; web support is optional and must be declared per product.
- Use secure platform storage for credentials/tokens; never assume browser localStorage exists.
- Define explicit loading, offline, permission-denied, empty and error states.
- Keep EAS Build/Submit configuration optional and product-owned.

## 4. Shared code boundaries

Share code only when its behavior is platform-independent and the dependency graph remains safe for both runtimes.

| Capability | Shared package? | Notes |
|---|---|---|
| Domain types and enums | Yes | No framework-specific imports |
| Zod schemas and validation | Yes | Validate external input at boundaries |
| API contracts / generated types | Yes | Versioned contract |
| API client | Yes, with adapters | Inject fetch, auth and platform behavior |
| Business/domain logic | Yes | No DOM, React Native or server-only imports |
| Design tokens | Yes | Semantic tokens; platform-specific implementation |
| Date, formatting and pure utilities | Yes | Deterministic and platform-neutral |
| Web UI components | No | React DOM / shadcn implementation |
| Native UI components | No | React Native implementation |
| Navigation and routing | No | Next.js and Expo Router are separate |
| Secure storage, notifications, camera, files | Adapter contract only | Platform-specific implementations |
| Database access / ORM | Server only | Never bundle database drivers into client apps |
| Server secrets and provider SDKs | Server only | Must not enter Expo or browser bundles |

Suggested shared packages:

- `@product/contracts` — DTOs, API schemas and shared enums.
- `@product/domain` — pure business rules and use-case logic.
- `@product/api-client` — typed API client with injected transport/auth adapters.
- `@product/design-tokens` — semantic color, spacing, typography and radius tokens.
- `@product/config` — validated public configuration only.
- `@product/test-utils` — shared fixtures and test helpers where appropriate.

Do not create empty packages speculatively. Extract a package when it has a clear owner, stable boundary and at least two real consumers, or when a contract must be shared from the outset.

## 5. Backend and API strategy

A mobile client requires a stable network API; it must not depend on Next.js Server Actions or direct database access.

Use these profiles:

### Web-only product
- Next.js Route Handlers / Server Actions may implement the backend for a small, cohesive product.
- Keep domain/use-case logic outside route handlers.
- If the backend grows or external clients are expected, extract an API service without changing domain contracts.

### Mobile-only or Web + Mobile product
- Provide a versioned HTTP API as the client/server boundary.
- Initial preferred implementation: TypeScript API service (Fastify) with Zod validation and OpenAPI documentation.
- Next.js and Expo consume the same API contracts/client.
- Server-side web rendering may call the API through a server-side client; browser/mobile clients use public API endpoints.
- Do not duplicate business rules in web and mobile applications.

### Persistence
- PostgreSQL is the default relational database.
- Drizzle ORM and committed SQL migrations are the default TypeScript persistence stack.
- Database access is server-only.
- Each product owns its database and migrations. Products must not share a database schema by default.
- Use separate databases or strong isolation for development, test, staging and production.
- Seed data must be deterministic and contain no real personal data.

Authentication and authorization are separate concerns:
- Define product-level identity/session and permission contracts.
- Place provider-specific behavior behind an adapter.
- Enforce authorization on the server/API, not only by hiding UI controls.
- Expo must use secure storage and platform-appropriate callback/deep-link handling.
- A module that introduces roles or permissions must declare its permission keys and server enforcement points.

## 6. Deployment profiles

Deployment is configuration, not business logic. The product manifest selects a supported profile; provider-specific files live with the generated product.

Default:
- `visibility: public`
- `target: cloud`

Supported target categories:
- **Cloud static/web:** static hosting for content-only sites; edge/server hosting for SSR and API needs.
- **Cloud application:** managed application runtime for Next.js or API services.
- **Cloud database:** managed PostgreSQL, with a provider adapter/configuration.
- **Internal:** private Proxmox/Docker or organization-managed infrastructure; no public ingress unless explicitly approved.

Do not assume every Next.js feature is supported by every static/edge host. Validate framework adapter compatibility, runtime APIs, build limits, database connectivity, background jobs and file storage before selecting a provider.

Expo distribution is a separate concern from web hosting:
- Development builds and internal distribution can use Expo/EAS workflows.
- Public iOS/Android distribution requires the relevant store accounts, signing credentials and review processes.
- Never commit signing keys or service credentials.

Secrets are injected by the deployment environment. Manifests and `.env.example` contain variable names and descriptions only.

## 7. Repository structure

Target structure (create incrementally; do not add empty directories solely to match this diagram):

```text
webapp-template/
├── templates/
│   ├── web-saas/
│   ├── expo-mobile/
│   └── universal-product/
├── modules/
│   ├── authentication/
│   ├── authorization/
│   ├── user-management/
│   ├── organizations/
│   ├── notifications/
│   ├── file-management/
│   └── audit-log/
├── packages/
│   ├── contracts/
│   ├── domain/
│   ├── api-client/
│   ├── design-tokens/
│   ├── config/
│   └── test-utils/
├── tooling/
│   ├── scaffolder/
│   ├── manifest-validator/
│   └── generators/
├── examples/
│   ├── web-reference/
│   ├── expo-reference/
│   └── universal-reference/
├── docs/
│   ├── decisions/
│   ├── architecture/
│   ├── modules/
│   └── templates/
└── .github/workflows/
```

A generated web/mobile product can use a pnpm workspace and Turborepo:

```text
product/
├── apps/
│   ├── web/                 # Next.js (optional)
│   ├── mobile/              # Expo (optional)
│   └── api/                 # API service (when required)
├── packages/
│   ├── contracts/
│   ├── domain/
│   ├── api-client/
│   └── design-tokens/
├── db/
│   ├── schema/
│   ├── migrations/
│   └── seed/
├── tests/
├── product.json
├── pnpm-workspace.yaml
└── README.md
```

Only include apps and packages enabled by the manifest. A web-only product should not carry an unused Expo app; a mobile-only product should not carry an unused Next.js app.

## 8. Template and module design

A template is a runnable product archetype, not a theme or a collection of screenshots. It includes:
- App entry points and route/navigation structure.
- A coherent domain slice.
- UI states and responsive/native behavior.
- API and persistence integration appropriate to the profile.
- Authentication/authorization when required.
- Tests, seed/demo data and environment example.
- Local setup, build and deployment instructions.

A module is an optional capability that can be composed into a template. Each module must declare:
- Stable module ID and semantic version.
- Supported platform profiles.
- Dependencies and conflicts.
- Routes/screens and navigation contributions.
- Database tables and migration ownership.
- API endpoints/contracts.
- Permission keys and enforcement requirements.
- Environment variable names (never values).
- Tests, setup and removal/migration notes.

Modules must not silently modify unrelated product behavior. Module composition must be deterministic and validated before generation.

## 9. Product manifest v2

The manifest is the declarative product configuration and is validated before scaffolding. The full schema is maintained in `docs/product-manifest.md`.

Minimum shape:

```json
{
  "manifestVersion": 2,
  "product": {
    "name": "Project Desk",
    "slug": "project-desk",
    "description": "Project and task management"
  },
  "profile": "web-mobile",
  "platforms": {
    "web": { "enabled": true, "framework": "nextjs" },
    "mobile": { "enabled": true, "framework": "expo", "targets": ["ios", "android"] }
  },
  "template": { "id": "universal-product", "version": "1.0.0" },
  "modules": ["authentication", "organizations", "projects", "tasks"],
  "backend": { "mode": "api-service", "framework": "fastify" },
  "database": { "provider": "postgresql", "orm": "drizzle" },
  "deployment": {
    "visibility": "public",
    "target": "cloud",
    "web": "cloud-app",
    "api": "cloud-app",
    "database": "managed-postgresql",
    "mobile": "eas"
  }
}
```

Rules:
- Pin template and module versions; do not use floating `latest`.
- `profile` must agree with enabled platforms.
- Framework and backend combinations must be supported.
- Public is the default visibility; internal must be explicit.
- Deployment target must match runtime capabilities.
- Secret values, credentials and private keys are forbidden.
- The generated product records the manifest hash and exact template/module/generator versions.

## 10. Generator/scaffolder responsibilities

The scaffolder is deterministic tooling, not an autonomous coding agent. Given a valid manifest and pinned template/module versions, it must:
1. Validate schema, slug, profile, versions, dependencies and compatibility.
2. Resolve immutable template and module sources.
3. Create only the selected apps, packages and capabilities.
4. Apply branding and safe configuration tokens.
5. Generate environment examples and deployment configuration without secrets.
6. Install dependencies and produce a lockfile.
7. Apply database migrations and deterministic seed data where applicable.
8. Run format, lint, typecheck, unit tests and production builds for enabled apps.
9. Emit a provenance record and a human-readable setup guide.
10. Fail with actionable diagnostics; never silently omit an unsupported feature.

AI agents may customize a generated product through its own repository and review process. They should not casually rewrite shared template foundations.

## 11. Quality and compatibility

Every template release must be validated by generated fixture products for each supported profile.

Minimum checks:
- Formatting, lint and TypeScript strict checks.
- Unit tests for shared domain logic and schemas.
- API/database integration tests where applicable.
- Playwright E2E for web critical journeys.
- Expo component/integration tests and a documented native smoke-test path.
- Production build for every enabled app.
- Dependency and secret scanning.
- Accessibility checks for web and platform usability checks for native.
- Manifest compatibility tests and generator snapshot/fixture tests.

A template is not production-ready merely because its starter screen renders. Its happy path, persistence, auth boundaries (if included), errors, loading states, tests and deployment instructions must work.

## 12. Versioning and upgrades

- Templates and modules use semantic versions and immutable Git tags.
- Product manifests pin exact compatible versions.
- Generator has its own version and records it in product provenance.
- Existing products are never overwritten when a template changes.
- Template upgrades are explicit pull requests with migration notes and regression evidence.
- Breaking shared-contract changes require a major version and a migration guide.
- CI must build fixture products before a template release is published.

## 13. Security baseline

- Treat all browser/mobile input as untrusted.
- Enforce authorization server-side for every protected operation.
- Keep database credentials, signing keys and provider secrets server-side.
- Never embed privileged secrets in Next.js public environment variables or Expo client bundles.
- Use least-privilege service credentials and separate environments.
- Use synthetic test data; avoid production data in development/test fixtures.
- Apply upload limits, content validation and safe file storage policies.
- Record security-relevant actions when the audit module is enabled.
- Internal products default to private network access and require explicit review before public exposure.

## 14. Implementation sequence

Build foundations in this order:

1. **Architecture and contracts:** settle the manifest v2, package boundaries, API conventions and module contract.
2. **Web starter:** deliver one complete `web-saas` vertical slice with auth-ready structure, database, migrations, tests and CI.
3. **Expo starter:** deliver a runnable native app with navigation, typed API client, secure configuration and test strategy.
4. **Shared packages:** extract contracts, domain, API client and design tokens used by both reference apps.
5. **Universal reference:** prove one feature works end-to-end across Next.js, API and Expo without duplicating domain rules.
6. **Core modules:** add authentication, authorization, user management, organizations, files, notifications and audit incrementally.
7. **Scaffolder:** generate web, mobile and web-mobile products from validated manifests.
8. **Specialized archetypes:** derive admin, workflow, data-tool and content templates from proven foundations.
9. **Release automation:** publish immutable template/module versions and validate fixture products in CI.

Do not start by creating all catalog entries. First prove the Web starter, Expo starter and one cross-platform reference workflow.

## 15. Decisions still requiring owner approval

- Authentication provider and adapter implementation.
- API service framework finalization for mobile/universal products.
- Initial cloud hosting provider(s) and cost ceilings.
- Managed PostgreSQL provider and backup/restore policy.
- File/object storage provider and upload constraints.
- Whether Expo web is in scope for the first mobile release.
- Module packaging strategy: copied source versus workspace package before generation.
- Minimum supported iOS/Android versions and release channel policy.

These decisions should be recorded as ADRs before they become hard dependencies in the starter templates.
