# Product Manifest v2

The product manifest describes one generated product independently of its implementation. It is validated before scaffolding and records the selected platform profile, templates, modules, backend, persistence and deployment intent.

The executable Zod schema is maintained in `tooling/manifest-validator/src/schema.ts`; this document defines the human-readable contract.

## Example: Web + Mobile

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
    "mobile": {
      "enabled": true,
      "framework": "expo",
      "targets": ["ios", "android"]
    }
  },
  "template": { "id": "universal-product", "version": "1.0.0" },
  "modules": [
    { "id": "authentication", "version": "1.0.0" },
    { "id": "organizations", "version": "1.0.0" },
    { "id": "projects", "version": "1.0.0" },
    { "id": "tasks", "version": "1.0.0" }
  ],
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

## Example: Internal web app

```json
{
  "manifestVersion": 2,
  "product": {
    "name": "Operations Portal",
    "slug": "operations-portal",
    "description": "Internal operations portal"
  },
  "profile": "web",
  "platforms": {
    "web": { "enabled": true, "framework": "nextjs" },
    "mobile": { "enabled": false }
  },
  "template": { "id": "web-saas", "version": "0.1.0" },
  "modules": [
    { "id": "authentication", "version": "1.0.0" },
    { "id": "audit-log", "version": "1.0.0" }
  ],
  "backend": { "mode": "nextjs", "framework": "nextjs" },
  "database": { "provider": "postgresql", "orm": "drizzle" },
  "deployment": {
    "visibility": "internal",
    "target": "private",
    "web": "proxmox-docker",
    "database": "private-postgresql"
  }
}
```

## Field definitions

- `manifestVersion`: schema version; current value is `2`.
- `product`: required `name`, unique URL-safe `slug`, and `description`.
- `profile`: one of `web`, `mobile`, `web-mobile`.
- `platforms`: explicit enabled/disabled state and framework per platform.
- `template`: immutable template ID and exact semantic version.
- `modules`: list of module IDs with exact versions.
- `backend`: backend execution mode and framework.
- `database`: database provider and ORM.
- `deployment`: visibility, deployment category and platform-specific targets.

## Validation rules

1. Slug must be lowercase, URL-safe and unique in the target product namespace.
2. Template and module versions must be exact semantic versions; floating tags are rejected.
3. `profile` must match enabled platforms:
   - `web`: web enabled, mobile disabled.
   - `mobile`: mobile enabled, web disabled.
   - `web-mobile`: both enabled.
4. Mobile products require a stable API service backend.
5. Backend mode and framework must be a supported pair.
6. Database must pair `postgresql` with `drizzle`, or `none` with `none`.
7. Module IDs and mobile targets must be unique.
8. Public is the default visibility; internal products must explicitly use a private deployment target.
9. Unknown fields are rejected. Secret values, credentials, signing keys and private certificates must never be placed in a manifest.
10. Generated output must record the manifest hash, template/module versions and generator version.

The validator currently checks structure and cross-field compatibility. It does not yet resolve template/module availability or generate files; those are separate scaffolder increments described in [Scaffolder v1](scaffolder-v1.md).
