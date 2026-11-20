# Product Manifest Validator

The validator is the first executable component of the deterministic product factory. It validates Product Manifest v2 before any project files are generated.

## Run

From the repository root:

```bash
pnpm install
pnpm --filter @template/manifest-validator typecheck
pnpm --filter @template/manifest-validator test
pnpm --filter @template/manifest-validator validate:examples
```

Validate a custom manifest:

```bash
pnpm --filter @template/manifest-validator validate --manifest ./path/to/product.json
```

## What it checks

- Manifest version and strict object shapes (unknown fields are rejected).
- Product identity and URL-safe slug.
- Exact semantic versions for templates and modules; floating `latest` is rejected.
- Platform/profile consistency for web, mobile and web-mobile.
- Backend mode/framework compatibility.
- Stable API service requirement for native mobile products.
- PostgreSQL/Drizzle or no-database pairing.
- Unique module IDs and mobile targets.
- Internal products must select a private deployment target.
- Secret-bearing extra fields are rejected by strict schemas.

## Current boundary

This release validates manifest structure and internal compatibility rules. It does not yet resolve whether a template/module ID and version exists in the repository, download immutable sources, or generate a product. Those are separate scaffolder responsibilities and will be added only after the template source catalog and versioning contract are defined.
