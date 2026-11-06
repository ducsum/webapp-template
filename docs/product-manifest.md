# Product Manifest

The manifest describes a product instance independently of implementation code. It is validated before generation. The schema will become a versioned JSON Schema/Zod contract when the generator is implemented.

## Example

```json
{
  "manifestVersion": 1,
  "product": {
    "name": "Project Desk",
    "slug": "project-desk",
    "description": "Project and task management portal"
  },
  "template": {
    "id": "web-saas",
    "version": "0.1.0"
  },
  "platforms": ["web"],
  "modules": [
    "authentication",
    "organizations",
    "roles",
    "projects",
    "tasks",
    "comments",
    "attachments",
    "notifications",
    "audit"
  ],
  "authorization": {
    "roles": ["owner", "admin", "member", "viewer"],
    "permissions": [
      "projects.read",
      "projects.create",
      "projects.update",
      "projects.delete",
      "tasks.read",
      "tasks.update"
    ]
  },
  "branding": {
    "name": "Project Desk",
    "theme": "light",
    "primaryColor": "indigo"
  },
  "database": {
    "provider": "postgresql"
  },
  "deployment": {
    "target": "vercel"
  }
}
```

## Contract rules

- `manifestVersion` versions the manifest schema, not the product.
- Template ID and version must resolve to a known, compatible template release.
- Slugs must be unique, lowercase and URL-safe.
- Modules must be known and satisfy declared dependencies.
- Permissions must be explicit and validated against module capabilities.
- Environment variable names may be declared, but secret values must never be stored in the manifest.
- Branding accepts design tokens, not arbitrary CSS/JS injection.
- Database and deployment choices must be from supported enumerations.
- Generator output must record source template version and manifest hash for traceability.

## Generation output

A generated product should contain its own source, lockfile, migration history, tests, `.env.example`, README, and a provenance file recording template ID/version and generator version. Generated products should not require a runtime dependency on this template repository.
