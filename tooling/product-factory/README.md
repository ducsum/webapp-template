# Product Factory

Generate a standalone product from a validated Product Manifest.

## Create a web app

    pnpm --filter @template/product-factory create -- --manifest templates/web-saas/product.example.json --out ../workspace-starter

## Create web + Expo + Fastify

Create a Product Manifest v2 with:
- profile: web-mobile
- template: universal-product@0.1.0
- web enabled with Next.js
- mobile enabled with Expo and iOS/Android targets
- backend: api-service / fastify

Then run the same command with that manifest path.

Paths are resolved from the repository root. The output directory must not already exist and must be outside this repository.

## After generation

    cd ../workspace-starter
    pnpm install
    pnpm verify

The generated product contains only the selected apps and shared packages, a product manifest, provenance and compact AI context files.
