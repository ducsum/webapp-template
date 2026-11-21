# Deterministic Product Factory — implementation plan

## Goal

Generate independent product repositories from a validated, version-pinned Product Manifest. Generated products own their source, lockfile, migrations, tests, deployment lifecycle and release history; they do not depend on this template repository at runtime.

The factory is deterministic tooling. It is not an autonomous coding agent or an orchestration service.

## Current delivery: local versioned catalog and scaffolder hardening

`tooling/manifest-validator` implements the first executable boundary:

1. Parse a Product Manifest v2 JSON file.
2. Validate its strict shape and supported cross-field rules.
3. Reject floating template/module versions, invalid profile combinations, duplicate modules, incompatible backend/database selections and unsafe internal deployment settings.
4. Return actionable path-specific diagnostics.
5. Run in CI against the existing Web and Expo example manifests.

The local catalog now resolves exact template IDs/versions to explicit source paths and package compositions. The scaffolder validates before writing, copies only selected apps/packages, excludes repository artifacts, refuses existing destinations and records manifest/source provenance. Immutable remote release tags and content digests remain future work.

## Planned increments

### 1. Source catalog and immutable release resolution

- Define a local template catalog with template ID, exact version, supported profile, source path and required package composition.
- Resolve modules by exact ID/version and validate dependencies/conflicts.
- Reject unknown, unversioned or mutable sources before writing output.
- Add catalog tests for missing versions and profile incompatibility.

### 2. Scaffolder core completion

- [x] Copy only selected application and package sources into a destination directory.
- [x] Exclude repository-only files, caches, reports and build artifacts that do not belong in a generated product.
- Rewrite package names, workspace references and product identity deterministically.
- Ensure output is standalone and does not import from this factory repository.
- [x] Refuse to overwrite an existing destination.

### 3. Generated product verification

- Create a product-owned pnpm workspace and lockfile.
- Generate `.env.example`, README and provenance metadata.
- Run install, typecheck, tests and production builds in a temporary fixture.
- Test all three profiles: web, mobile and web-mobile.

### 4. CLI and release

- Expose `validate` and `create` commands with stable exit codes.
- [x] Record generator version, manifest hash, selected source paths and exact catalog versions. Publish immutable template/module tags and content digests before treating catalog entries as immutable.
- Publish immutable template/module tags only after fixture generation passes.

## Non-goals

- No AI agent execution, workflow scheduling or GitHub repository provisioning in the deterministic scaffolder.
- No secret provisioning or production database mutation.
- No automatic updates pushed into previously generated products.
