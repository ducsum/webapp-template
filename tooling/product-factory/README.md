# Product Factory

Generate a standalone product from a validated Product Manifest v2.

## Supported pinned catalog

| Template | Version | Profile | Sources |
|---|---:|---|---|
| `web-saas` | `0.1.0` | web | Next.js |
| `expo-mobile` | `0.1.0` | mobile | Expo |
| `universal-product` | `0.1.0` | web-mobile | Next.js + Expo |

The catalog also declares the Fastify API source and the shared packages composed for each template. Unknown IDs, versions and profile combinations are rejected before output is created. Module IDs and versions are resolved against the versioned module catalog.

## Create a web app

```bash
pnpm --filter @template/product-factory create -- --manifest templates/web-saas/product.example.json --out ../workspace-starter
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

## After generation

```bash
cd ../workspace-starter
pnpm install
pnpm verify
```

The generated product owns its dependency installation and lockfile. The generated source does not import runtime code from this factory repository.
