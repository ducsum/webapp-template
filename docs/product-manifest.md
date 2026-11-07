# Product Manifest v2

The product manifest describes one generated product independently of its implementation. It is validated before scaffolding and records the selected platform profile, templates, modules, backend, persistence and deployment intent.

The implementation schema will be maintained as a versioned Zod schema and exported JSON Schema. This document defines the human-readable contract.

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
    "web": {
      "enabled": true,
      "framework": "nextjs"
    },
    "mobile": {
      "enabled": true,
      "framework": "expo",
      "targets": ["ios", "android"]
    }
  },
  "template": {
    "id": "universal-product",
    "version": "1.0.0"
  },
  "modules": [
    { "id": "authentication", "version": "1.0.0" },
    { "id": "organizations", "version": "1.0.0" },
    { "id": "projects", "version": "1.0.0" },
    { "id": "tasks", "version": "1.0.0" }
  ],
  "backend": {
    "mode": "api-service",
    "framework": "fastify"
  },
  "database": {
    "provider": "postgresql",
    "orm": "drizzle"
  },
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
  "template": {
    "id": "web-saas",
    "version": "1.0.0"
  },
  "modules": [
    { "id": "authentication", "version": "1.0.0" },
    { "id": "audit-log", "version": "1.0.0" }
  ],
  "backend": {
    "mode": "nextjs",
    "framework": "nextjs"
  },
  "database": {
    "provider": "postgresql",
    "orm": "drizzle"
  },
  "deployment": {
    "visibility": "internal",
    "target": "private",
    "web": "proxmox-docker",
    "database": "private-postgresql"
  }
}
```

## Field definitions

### Root
- `manifestVersion`: schema version; current value is `2`.
- `product`: required `name`, unique URL-safe `slug`, and `description`.
- `profile`: one of `web`, `mobile`, `web-mobile`.
- `platforms`: explicit enabled/disabled state and framework per platform.
- `template`: immutable template ID and exact semantic version.
- `modules`: list of module IDs with exact versions.
- `backend`: backend execution mode and framework.
- `database`: database provider and ORM.
- `deployment`: visibility, deployment category and platform-specific targets.

### Supported initial values

| Field | Initial supported values |
|---|---|
| `profile` | `web`, `mobile`, `web-mobile` |
| `platforms.web.framework` | `nextjs` |
| `platforms.mobile.framework` | `expo` |
| `platforms.mobile.targets` | `ios`, `android` |
| `backend.mode` | `nextjs`, `api-service`, `none` |
| `backend.framework` | `nextjs`, `fastify`, `none` |
| `database.provider` | `postgresql`, `none` |
| `database.orm` | `drizzle`, `none` |
| `deployment.visibility` | `public`, `internal` |
| `deployment.target` | `cloud`, `private` |

The deployment target names such as `cloud-app`, `managed-postgresql`, `eas`, `proxmox-docker` and `private-postgresql` are adapter identifiers, not a promise that a provider integration is already implemented.

## Validation rules

1. Slug must be lowercase, URL-safe and unique in the target product namespace.
2. Template and module versions must resolve to immutable releases; floating tags are forbidden.
3. `profile` must match enabled platforms:
   - `web`: web enabled, mobile disabled.
   - `mobile`: mobile enabled, web disabled.
   - `web-mobile`: both enabled.
4. A `mobile` or `web-mobile` profile must not depend on Next.js Server Actions as its client API.
5. A `web-mobile` product must declare a stable HTTP API backend unless an approved alternative contract is documented.
6. Module dependencies, conflicts, supported profiles and permissions must validate.
7. Database and deployment choices must be supported by the selected template/runtime.
8. `deployment.visibility` defaults to `public` if omitted; internal products must explicitly set `internal`.
9. Internal products must select a private deployment target and must not be exposed publicly by default.
10. Secret values, credentials, signing keys and private certificates are forbidden. Only environment variable names and descriptions may be declared.
11. Branding accepts safe design tokens, not arbitrary executable CSS/JS.
12. Generated output records the manifest hash, template/module versions and generator version.

## Generation output

A generated product contains only the enabled apps and packages, its own source, lockfile, migration history, tests, `.env.example`, README, deployment configuration and a provenance record. It must not require a runtime dependency on this template repository.
