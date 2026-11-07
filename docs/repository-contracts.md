# Repository Contracts and Integration Rules

This document operationalizes the boundaries in [Software Factory Architecture v1.0](./system-architecture-v1.md).

## 1. Canonical ownership

| Data / capability | Source of truth |
|---|---|
| Template code and releases | webapp-template |
| Product manifest schema | webapp-template (versioned contract) |
| Product requirements and approved scope | agent-factory run artifacts |
| Tasks, leases, agent profiles, approvals | agent-factory database |
| Test suites, environment profiles and test policy | agent-harness |
| Test results and evidence | agent-harness (immutable report) |
| Product source, migrations and product tests | Product repository |
| Git branches, commits and PR review state | GitHub |

Do not maintain a second editable copy of a source-of-truth record in another repository. Consumers may cache versioned artifacts with provenance.

## 2. Integration pattern

Use three integration mechanisms, each for a distinct purpose:

1. **Git artifacts** for versioned schemas, template releases, agent instructions and test policy.
2. **HTTP API / CLI contracts** for dispatching work and requesting test runs.
3. **GitHub events/API** for source-control lifecycle: branch, commit, PR and merge events.

Do not use direct database sharing between repositories. Each service owns its database schema and exposes supported APIs.

## 3. Initial contract envelope

Every cross-system request/event should include:

```json
{
  "contractVersion": "1.0",
  "eventId": "uuid",
  "correlationId": "uuid",
  "occurredAt": "ISO-8601 timestamp",
  "producer": "agent-factory",
  "payload": {}
}
```

Requirements:
- IDs are stable UUIDs.
- Timestamps are UTC ISO-8601.
- Requests support idempotency keys.
- Unknown optional fields are ignored; unknown enum values are rejected unless explicitly marked extensible.
- Breaking changes increment the major contract version.
- Never include secret values, raw credentials or hidden model reasoning.

## 4. ProductManifest minimum

Required top-level fields:
- `manifestVersion`
- `product`: name, slug, description
- `template`: id, immutable version
- `platforms`: supported platform list
- `modules`: explicitly enabled module IDs
- `branding`
- `deployment` (target and non-secret configuration only)

Validation rules:
- Slug is lowercase URL-safe and unique.
- Template version must resolve to a published immutable release.
- Module IDs must exist and dependencies must be satisfied.
- Platform/template compatibility must be checked.
- Secret values are forbidden.
- Manifest is stored with a content hash in product provenance.

## 5. TaskSpec minimum

```json
{
  "taskId": "uuid",
  "runId": "uuid",
  "role": "coder",
  "objective": "Implement the approved task",
  "inputs": [],
  "expectedOutputs": [],
  "dependencies": [],
  "candidateRef": null,
  "allowedToolsProfile": "coder-limited-v1",
  "acceptanceCriteria": [],
  "timeoutSeconds": 1800,
  "budget": {
    "maxModelCalls": 20
  }
}
```

A task must have a bounded objective, expected outputs, acceptance criteria, timeout, permissions profile and dependency list. Agents may propose task changes but cannot expand their own permissions.

## 6. CandidateRef minimum

```json
{
  "repository": "owner/product",
  "branch": "agent/task-123",
  "commitSha": "full-git-sha",
  "baseCommitSha": "full-git-sha",
  "pullRequestNumber": null
}
```

Harness must check out the exact commit SHA. Branch names alone are not immutable enough for test evidence.

## 7. TestReport minimum

```json
{
  "reportVersion": "1.0",
  "runId": "uuid",
  "candidate": {
    "repository": "owner/product",
    "commitSha": "full-git-sha"
  },
  "harnessVersion": "semver",
  "suiteVersion": "semver",
  "environmentProfile": "nextjs-postgres-ci-v1",
  "status": "passed",
  "summary": {
    "total": 0,
    "passed": 0,
    "failed": 0,
    "skipped": 0
  },
  "gates": [],
  "evidence": [],
  "startedAt": "ISO-8601 timestamp",
  "completedAt": "ISO-8601 timestamp"
}
```

Allowed report statuses: `passed`, `failed`, `blocked`, `error`. Skipped tests must include a reason. A report is immutable after finalization; corrections create a new run/report.

## 8. Failure semantics

- `failed`: tests ran and one or more mandatory assertions failed.
- `blocked`: test could not safely or meaningfully run due to missing prerequisite or approval.
- `error`: harness infrastructure or runner failed before producing a valid verdict.
- `passed`: all mandatory gates for the selected profile passed.

A failed or blocked run is never converted to passed by the coding agent. A rerun produces a new report ID and references the same or a new candidate SHA.

## 9. Authentication and authorization

- Service-to-service requests use short-lived service identity credentials.
- Each API token has audience, expiry and narrow scopes.
- GitHub tokens are scoped to the required repositories and operations.
- Harness receives read-only access to candidate source and write access only to its report/artifact store.
- Coder receives write access only to its assigned branch/repository.
- Production deployment credentials are not available to Planner, Architect, Coder, Tester or Reviewer.
- Every privileged operation is audited.

## 10. Compatibility policy

- Contract schemas are versioned and tested with compatibility fixtures.
- Producers must not silently remove or rename fields within a major version.
- Consumers must reject unsupported major versions with actionable errors.
- Template versions and harness suite versions are pinned per run.
- API changes require contract tests before release.
