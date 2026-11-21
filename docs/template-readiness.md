# Template Readiness and Release Gates

**Assessment date:** 2026-11-21  
**Repository:** `ducsum/webapp-template`  
**Assessment:** usable as a controlled development foundation; not yet a turnkey production platform.

This document separates what CI currently proves from capabilities that still require an owner decision, implementation, or real-device acceptance. A green CI run is evidence for the tested paths only; it is not a blanket production-readiness claim.

## 1. What is implemented and CI-validated

| Area | Current capability | Evidence / boundary |
|---|---|---|
| Product planning | Local Ollama planning, strict Product Specification schema, manifest generation and interactive clarification | Local CLI; no hosted planner or persisted planning workspace |
| Implementation planning | Generate a structured implementation plan from the Product Specification | Local CLI; task planning does not execute agents |
| Human approval | Interactive approve/reject command; approval bound to exact spec, manifest and plan bytes using SHA-256; stale artifacts are rejected | Local auditable operator record only; not cryptographic identity verification or tamper-proof authorization |
| Manifest validation | Strict Product Manifest v2 validation, supported profile/backend/deployment combinations and pinned catalog entries | Catalog sources are currently in-repository paths |
| Scaffolding | Deterministic generation for Web, Mobile and Web + Mobile profiles; selected modules/shared packages; provenance record | Generated products are independent workspaces, but Git repository creation and deployment are outside this repository |
| Web starter | Lint, typecheck, production build, Playwright route/browser checks and accessibility verification | Chromium/Linux CI coverage; validate target browsers and production hosting separately |
| Mobile starter | Typecheck and Android Expo export | Does not prove signed native builds, iOS compilation, store submission or physical-device behavior |
| API/database | Fastify build/typecheck/tests and PostgreSQL 17 migrations/integration checks | Does not establish production backup/restore, HA, observability or capacity guarantees |
| Generated-product acceptance | CI generates Web, Mobile (Expo + Fastify), and Web + Mobile fixtures; writes product lockfiles, reinstalls frozen lockfiles and runs profile-specific verification | Synthetic test approvals are CI fixtures, not human approvals |
| Performance | Lighthouse Web budget and k6 API smoke-load budget | CI thresholds are regression gates, not a capacity certification |

## 2. Production gaps and owner decisions

These are deliberately not silently filled with arbitrary providers or defaults.

| Gap | Why it matters | Required decision / evidence |
|---|---|---|
| Authentication and authorization | The starter is not a complete identity product; hiding controls in UI is insufficient | Select identity/session provider and adapter contract; verify server-side authorization and native deep-link/token storage flows |
| File/object storage | A module contract alone does not provide safe production uploads or lifecycle management | Select storage provider; define size/type limits, malware/content scanning, access control, retention and deletion |
| Database operations | A successful migration test is not an operational database policy | Define environment isolation, backup schedule, restore drills, retention, monitoring and least-privilege roles |
| Immutable template releases | Local catalog versions point to repository source paths and can change with commits | Publish immutable tags/artifacts and content digests; verify generated provenance against immutable sources |
| Native acceptance | Android export is not equivalent to running the app on devices | Add iOS build validation and documented Android/iOS physical-device smoke tests for critical flows |
| Deployment profiles | The manifest expresses deployment intent but does not provision a production environment | Select hosting/database providers, cost ceilings, secrets injection, TLS/domains, migrations and rollback procedures |
| Supply-chain/security gates | Existing tests do not replace dependency, secret and container/image security review | Add dependency/license, secret and relevant image scanning with explicit severity policy |
| Module completeness | Current modules provide versioned integration contracts/capability metadata; they are not automatically turnkey implementations | Implement and independently test only the modules a real product requires; document permissions, migrations, routes and removal behavior |

## 3. Scope boundary: Template vs AI Harness

The template repository owns reusable product foundations, manifests, modules, deterministic planning/scaffolding and generated-product acceptance.

The separate AI Harness should own:
- Agent execution, orchestration, retries and scheduling.
- Human approval UI/identity and authenticated approval events.
- Git repository provisioning and PR lifecycle for generated products.
- Product-specific development tasks, coding-agent context and execution history.
- Deployment orchestration and ongoing product operations.

Do not move these runtime responsibilities into this repository merely to make the template appear more complete.

## 4. Recommended release gates

Before using a generated product with real users or sensitive data:

1. Confirm product-specific requirements, feature map, user flows, sitemap and acceptance criteria have been reviewed.
2. Select and implement authentication/authorization if the product has protected users or data.
3. Select production database, backup/restore and file-storage policies where applicable.
4. Pin immutable template/module releases and record verifiable source digests.
5. Run the generated product's full verification against its exact target profile.
6. Complete Android and iOS build/device checks when mobile is enabled.
7. Review secrets, dependency vulnerabilities, permissions, deployment exposure and operational rollback.
8. Obtain explicit product-owner approval for the production release.

## 5. Definition of template completion

The template can be considered **MVP-complete for controlled product generation** when:
- All three supported profiles generate independently.
- Planning, validation, human review and deterministic scaffolding form a repeatable local workflow.
- Generated products pass CI acceptance for install, typecheck, tests and profile-specific build/browser/export checks.
- Provenance identifies the generator and selected sources.
- Known limitations and production gates are explicit.

It should only be called **production-ready for a particular product** after that product's selected modules, identity, data, deployment and operational controls have passed the release gates above. There is no universal production-ready state for every future product.
