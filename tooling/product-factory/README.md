# Product Factory

Generate a standalone product from a validated Product Manifest v2.

## Supported pinned catalog

| Template | Version | Profile | Sources |
|---|---:|---|---|
| `web-saas` | `0.1.0` | web | Next.js |
| `expo-mobile` | `0.1.0` | mobile | Expo |
| `universal-product` | `0.1.0` | web-mobile | Next.js + Expo |

The catalog also declares the Fastify API source and the shared packages composed for each template. Unknown IDs, versions and profile combinations are rejected before output is created. Module IDs and versions are resolved against the versioned module catalog.

## Human approval before scaffolding

The factory refuses to scaffold unless an explicit approval artifact matches the exact Product Specification, Product Manifest and Implementation Plan bytes. Generate the plan first with `pnpm planning:tasks`, review all three artifacts, then record a decision:

```bash
pnpm factory:approve -- --spec ./planning-output/product-spec.json --manifest ./planning-output/product.json --plan ./planning-output/implementation-plan.json --out ./planning-output/approval.json --approved-by "Product owner"
```

The command requires the operator to type `APPROVE` (or `REJECT` with `--decision reject` and a `--reason`). Rejection blocks scaffolding. The approval records SHA-256 digests of all three reviewed artifacts; any subsequent edit invalidates the approval. The record is an auditable local decision, not a cryptographic identity proof.

## Create a web app

```bash
pnpm factory:create -- --spec ./planning-output/product-spec.json --manifest ./planning-output/product.json --plan ./planning-output/implementation-plan.json --approval ./planning-output/approval.json --out ../workspace-starter
```

## Create web + Expo + Fastify

Create a Product Manifest v2 with:
- profile: `web-mobile`
- template: `universal-product@0.1.0`
- web enabled with Next.js
- mobile enabled with Expo and iOS/Android targets
- backend: `api-service / fastify`

Then run the same command with that manifest path.

Paths are resolved from the repository root. The output directory must not already exist and must be outside this repository. The factory never overwrites an existing destination.

## Copy and provenance rules

The scaffolder excludes repository-only artifacts such as `.git`, `node_modules`, `.next`, `.expo`, `dist`, `build`, coverage, Playwright reports, test results and TypeScript build-info files. It excludes the source example manifest from generated apps.

Each output contains `product.json` and `FACTORY-PROVENANCE.json`, including the manifest SHA-256, generator version, selected template/module versions, source paths, selected shared packages and (when available) the factory commit SHA.

The catalog pins semantic versions to explicit in-repository source paths. These are versioned catalog entries, not yet immutable remote release artifacts; immutable template tags and content digests are a later release step.

## Generated-product acceptance

CI runs the same factory against three temporary products: Web, Mobile (Expo + Fastify), and Web + Mobile (Next.js + Expo + Fastify). For each output it:

1. Generates a standalone product from a Product Manifest v2.
2. Creates a product-specific `pnpm-lock.yaml` with `pnpm install --lockfile-only`.
3. Reinstalls with `pnpm install --frozen-lockfile` to prove the generated lockfile is usable.
4. Runs the generated product's full `pnpm verify` script (typecheck, tests, and the profile-specific build/browser/export checks).

The generated workspaces live in the runner's temporary directory and are removed after the run. CI uploads a JSON summary for each profile. The pnpm store is cached across runs, so repeated package downloads are avoided when cache entries are available.

## After generation

```bash
cd ../workspace-starter
pnpm install
pnpm verify
```

The generated product owns its dependency installation and lockfile. The generated source does not import runtime code from this factory repository.
