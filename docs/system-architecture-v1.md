# Software Factory Architecture v1.0

- Status: Proposed baseline for review
- Version: 1.0.0
- Date: 2026-11-07
- Scope: Architecture of the template factory, agent factory, independent test harness and generated products.

## 1. Executive decision

Build a provider-neutral software production system composed of three independently versioned repositories:

1. **webapp-template** — source of truth for product archetypes, reusable modules, engineering standards and product manifests.
2. **agent-factory** — orchestration/control plane for planning, task assignment, agent execution, state, approvals and provider adapters.
3. **agent-harness** — isolated execution and independent quality-evaluation plane for deterministic tests, browser tests, security checks, visual checks and AI-assisted acceptance evaluation.

Every generated product is a separate Git repository with its own lifecycle, lockfile, migrations, tests, deployment and provenance metadata.

The three repositories communicate through versioned, documented artifacts and APIs, not by sharing internal implementation details.

## 2. Goals and non-goals

### Goals
- Generate multiple independent products from a small, versioned catalog of templates and modules.
- Support web-first Next.js products and native Expo products without forcing one runtime or UI layer.
- Allow multiple agents to work concurrently with isolated workspaces and least-privilege permissions.
- Ensure test execution and verdicts are independent from the coding agent.
- Make runs reproducible and traceable to prompt/specification, template version, source commit, agent/model profile, test suite and environment.
- Initial model provider: Google Gemini API for the first three months; provider adapter keeps the option to add other hosted providers and Ollama later.
- Run Agent Factory, Harness and product web applications locally on Proxmox using Docker; use GitHub for source control and remote agent work/PR flow.
- Keep a human approval gate for architecture changes, sensitive permissions and production releases.

### Non-goals for v1
- Fully autonomous production deployment without approval.
- A general-purpose multi-agent framework for every domain.
- Microservices by default for generated products.
- One universal UI component system for Next.js and React Native.
- AI judgement replacing deterministic tests, static analysis or security controls.
- Automatically upgrading every existing product whenever a template changes.

## 3. System context

```text
                         HUMAN / PRODUCT OWNER
                                  |
                           Product request
                                  |
                                  v
                    +--------------------------+
                    |      AGENT FACTORY       |
                    |                          |
                    | Planner / Architect      |
                    | Task Manager             |
                    | Orchestrator             |
                    | Provider adapters        |
                    | Approval & audit         |
                    +------------+-------------+
                                 |
                       versioned work contract
                                 |
               +-----------------+-----------------+
               |                                   |
               v                                   v
     +----------------------+            +----------------------+
     |   WEBAPP-TEMPLATE    |            |    AGENT-HARNESS     |
     |                      |            |                      |
     | Template catalog     |            | Isolated test env    |
     | Modules/contracts    |            | Test runners         |
     | Product manifest     |            | Evaluators           |
     | Standards/docs       |            | Evidence & reports   |
     +----------------------+            +----------+-----------+
                                                    ^
                                                    |
                                          candidate source SHA
                                                    |
                                       +------------+-----------+
                                       |    PRODUCT REPOSITORY  |
                                       | Next.js / Expo / etc.  |
                                       | Product code & tests   |
                                       +------------------------+

     GitHub provides source control, branches, PRs, commits and CI events.
     Proxmox hosts Docker workloads for factory, harness and product apps.
     PostgreSQL stores orchestration state and run metadata.
     Object storage stores larger artifacts, screenshots and test evidence.
```

## 4. Repository boundaries and ownership

### 4.1 webapp-template
Owns:
- Template archetypes and their release versions.
- Reusable, explicitly versioned modules.
- Product manifest schema and validator contract.
- Coding conventions, architecture guidance and agent-facing instructions.
- Example products and compatibility metadata.

Does not own:
- Runtime agent orchestration.
- Agent conversation state or task queue.
- Test sandbox lifecycle or test verdict database.
- Product-specific business data.

### 4.2 agent-factory
Owns:
- Product request intake and specification lifecycle.
- Agent profiles, policies and tool permissions.
- Planner, Architect, Coder, Tester-dispatch and Reviewer roles.
- Task graph, dependencies, leases, retries and cancellation.
- Provider adapters and model routing.
- Workspace provisioning requests and GitHub operations.
- Approval gates, run history, usage and audit events.
- Factory API and operator dashboard (dashboard can be delivered after API MVP).

Does not own:
- Product template implementation.
- Test runner implementation or independent test verdict logic.
- Production application runtime.

### 4.3 agent-harness
Owns:
- Ephemeral isolated environments for candidate builds.
- Deterministic test execution and test policy.
- Unit, integration, E2E, accessibility, visual, security and regression runners.
- Test fixtures and synthetic test data.
- Evidence collection and immutable test reports.
- AI-assisted requirement-to-test evaluation, clearly separated from deterministic results.

Does not own:
- Agent task scheduling.
- Product source-of-truth or template generation.
- Production deployment credentials.

### 4.4 Product repositories
Each product repository owns its application code, business rules, database migrations, product-specific tests, deployment manifests, environment variable names and product documentation. It records the exact template and generator provenance used.

## 5. Agent roles and trust boundaries

The initial logical roles are:

| Role | Responsibilities | Default access |
|---|---|---|
| Planner | Clarify goals, produce scope, acceptance criteria and task graph | Read specs/templates; create plans/tasks |
| Architect | Define domain model, route/API contracts, data model, permissions and ADRs | Read/write design artifacts; propose code changes via PR |
| Coder | Implement assigned tasks and add developer tests | Write only assigned product workspace/branch |
| Tester | Independently derive and execute tests; report defects | Read candidate source; execute in isolated harness; write reports only |
| Reviewer | Review diffs, design, security and evidence | Read-only source; write review/approval records |

A role is a policy profile, not necessarily a distinct model or process. The same model can serve multiple roles, but each role receives separate instructions, context selection, tool allowlist and credentials.

### Independence requirements
- Coder cannot mark its own work as accepted.
- Tester cannot change candidate source or alter test verdicts after report finalization.
- Tester receives the original acceptance criteria and candidate commit, not merely the coder's summary.
- Harness executes tests against an immutable commit SHA.
- Reviewer sees source diff, requirements, test evidence and unresolved risks.
- Only the configured approval policy can authorize merge/release.
- Any agent output is untrusted input; validate schemas and sanitize before execution.

## 6. End-to-end delivery workflow

1. **Intake:** user submits a product request.
2. **Discovery:** Planner identifies users, workflows, constraints, platforms, integrations and unknowns.
3. **Specification:** Planner creates a versioned product brief and acceptance criteria.
4. **Architecture:** Architect selects a compatible template version, modules, data model, route map and permission matrix.
5. **Approval:** human approves material scope, architecture, sensitive integrations and cost/risk boundaries.
6. **Generation:** factory resolves a pinned template release and validated product manifest; creates an independent product repository.
7. **Implementation:** task manager dispatches bounded tasks to isolated Coder workspaces/branches.
8. **Build checks:** CI runs formatting, lint, typecheck, unit tests and build.
9. **Independent test:** harness provisions a clean environment and tests the exact candidate SHA.
10. **Defect loop:** failures become structured defect tasks; Coder fixes on a new commit; harness reruns affected and required regression suites.
11. **Review:** Reviewer evaluates diff, acceptance criteria, security, migrations and test evidence.
12. **Release approval:** human or explicitly authorized policy approves release.
13. **Deploy:** deployment pipeline uses scoped deployment credentials and environment-specific approvals.
14. **Provenance:** persist template version, manifest hash, generator version, commits, agent/model profiles, harness version, test suite version and release identifier.

No stage may silently skip a required gate. Overrides must be explicit, authorized and audited.

## 7. Contract artifacts between repositories

Use versioned JSON contracts (validated with Zod in TypeScript and/or JSON Schema for cross-language consumers). Store schemas in a dedicated contracts directory or publish a versioned package when implementation begins.

Initial artifacts:

| Artifact | Producer | Consumer | Required fields |
|---|---|---|---|
| ProductManifest | Planner/Factory | Template generator | schemaVersion, product, template ref, platforms, modules, config |
| ProductSpec | Planner | Architect, Tester | specVersion, goals, users, workflows, constraints, acceptance criteria |
| ArchitectureDecision | Architect | Coder, Reviewer | decision ID, context, decision, alternatives, consequences |
| TaskSpec | Task Manager | Agent runtime | task ID, objective, inputs, outputs, dependencies, allowed tools, acceptance |
| CandidateRef | Coder/GitHub | Harness, Reviewer | repository, commit SHA, branch, changed paths |
| TestRunRequest | Factory | Harness | request ID, candidate ref, suite profile, environment profile, timeout |
| TestReport | Harness | Factory, Reviewer | report schema version, candidate SHA, suite version, results, evidence, timestamps |
| ReviewReport | Reviewer | Factory | reviewed SHA, findings, severity, decision, conditions |
| ReleaseRecord | Factory/deployment | Registry | product version, source SHA, approvals, deployment target, provenance |

Contracts must be backward-compatible within a major version. Breaking changes require a new major schema version and an explicit compatibility/migration plan. Never pass secrets inside these artifacts.

## 8. Orchestration and state

The factory uses a persisted task state machine:

```text
DRAFT -> READY -> QUEUED -> RUNNING
                         |       |
                         |       +-> WAITING_APPROVAL
                         |       +-> BLOCKED
                         |       +-> FAILED
                         |       +-> CANCELLED
                         v
                    SUCCEEDED
```

Task states are distinct from product/release states. A task can succeed while a product remains blocked by a failed quality gate.

Requirements:
- Persist state transitions before dispatching side effects.
- Use idempotency keys for task creation and external operations.
- Use leases/heartbeats to recover abandoned workers.
- Retry only classified transient failures with bounded attempts/backoff.
- Preserve immutable run/event history.
- Support cancellation and timeouts.
- Make dependency edges explicit; do not rely on agent chat history as workflow state.

## 9. Isolation, permissions and secrets

### Workspace isolation
- One disposable workspace/container per coding task or tightly scoped task group.
- One separate test environment per test run.
- No shared writable working directory between Coder and Tester.
- Resource quotas: CPU, memory, disk, process count and execution timeout.
- Network egress deny-by-default; allowlist package registries and required test endpoints.
- Destroy ephemeral environments after artifact/evidence collection.

### Credentials
- Never expose production secrets to agents or test sandboxes.
- Use short-lived, scoped GitHub tokens and per-task permissions.
- Prefer read-only template access; template changes go through PR.
- Test environments use synthetic credentials and isolated databases.
- Secret values are injected at runtime from a secret manager, never stored in Git, prompts, logs or manifests.
- Deployment credentials are available only to the deployment job after approval.

### Human approval required
- New external integrations or elevated permissions.
- Destructive database migrations or data deletion.
- Changes to shared template contracts or security policy.
- Production deployment and rollback policy exceptions.
- Any test override that changes a release gate.

## 10. Testing and quality model

Quality is a layered evidence model:

| Layer | Purpose | Example tools |
|---|---|---|
| Q0 | Formatting, lint and type safety | Prettier, ESLint, TypeScript |
| Q1 | Unit/domain tests | Vitest |
| Q2 | API/database integration | Vitest + disposable PostgreSQL |
| Q3 | Browser/native critical journeys | Playwright for web; Expo-specific device tests |
| Q4 | Security and dependency checks | Semgrep, dependency audit, secret scanning, OWASP-oriented tests |
| Q5 | Accessibility and visual regression | Playwright, axe, screenshot baselines |
| Q6 | Business acceptance | Deterministic scenario assertions plus AI evaluator with evidence |

Harness reports each category separately. A single overall PASS is allowed only if all mandatory gates pass. AI evaluator confidence cannot override a deterministic failure. Flaky tests are quarantined and tracked, not silently ignored.

Test reports must include candidate commit SHA, harness version, suite version, environment profile, test counts, failures, artifacts and timestamps.

## 11. Technology baseline

Technology is selected for readability, ecosystem maturity, typed contracts and ease of agent inspection.

### Template/product layer
- Web: Next.js App Router, React, TypeScript strict.
- Native: Expo, Expo Router, React Native, TypeScript strict.
- Styling: Tailwind CSS + shadcn/ui for web; native UI components for Expo.
- Validation/contracts: Zod.
- Database: PostgreSQL + Drizzle ORM and committed migrations.
- Tests: Vitest; Playwright for web E2E.

### Agent Factory
- Python + FastAPI for orchestration/control-plane APIs.
- PostgreSQL for durable task, run, approval and audit state.
- Redis/queue only when concurrent dispatch and backpressure require it.
- Gemini API is the initial model provider for the first three months; isolate it behind a provider adapter.
- Agent execution is primarily API/tool orchestration, not local model inference. The local host does not need a GPU for Gemini calls.
- Docker/container runtime for isolated agent workers and test jobs.
- GitHub API for repositories, branches, commits and PRs. Agents push changes to a task branch/PR; the local Proxmox environment pulls a selected commit for deployment or local verification.
- Dashboard: Next.js, after core APIs and state model stabilize.

### Agent Harness
- Python control service or worker interface, with a small stable CLI/API.
- Docker for ephemeral environments; run only a small number of test jobs concurrently on the initial host.
- Playwright for web browser automation.
- Vitest and project-native test commands for product suites.
- PostgreSQL test instances per run.
- SARIF/JUnit-compatible machine-readable outputs where practical.
- Object storage for screenshots, traces, logs and larger evidence.

Avoid premature microservices. Begin as modular services/processes with clear boundaries; split deployment units only when scale or isolation requires it.

## 12. Observability and cost controls

Every execution records:
- product, task, run and agent IDs;
- provider, model and agent profile version;
- input/output token counts or provider usage metrics when available;
- elapsed time and retries;
- tool invocations and exit status;
- candidate commit SHA;
- harness report ID;
- cost estimate and budget consumption.

Set per-task and per-product budgets, timeouts and maximum retry counts. Do not log hidden reasoning or sensitive prompts; retain concise plans, structured decisions, tool audit events and deliverables.

## 13. Template and product versioning

- Templates use semantic versions and immutable release tags.
- Product manifests pin template ID and version, never a floating latest reference.
- Generated products record template version, generator version and manifest hash.
- Template updates do not automatically overwrite product code.
- Compatibility is demonstrated with generated fixture products and regression tests.
- Upgrades are explicit PRs with migration notes and test evidence.

## 14. Deployment topology and initial hardware profile

### 14.1 Local Proxmox deployment

The initial operating model is local-first:
- Proxmox is the virtualization and container host.
- Docker Compose runs Agent Factory services, Harness workers, PostgreSQL and generated web applications.
- Each product runs in its own Compose project/network and has its own environment configuration and database/schema boundary.
- A reverse proxy routes local/LAN hostnames to product containers. Public exposure, if ever required, is a separate security decision.
- GitHub remains the canonical source repository. Agent changes are committed to branches/PRs; the operator reviews and pulls/rolls out an approved commit to Proxmox.
- Do not mount the Proxmox host Docker socket into agent containers. Use a narrowly scoped worker/runtime interface for creating and destroying sandboxes.

### 14.2 Initial machine: Core i5-12400, 16 GB RAM, RTX 3060 12 GB

This machine is sufficient for a low-concurrency MVP when Gemini is called through its hosted API. Agent orchestration itself is not especially GPU-intensive: prompt construction, API calls, task state and GitHub operations mainly consume CPU, RAM and network. The RTX 3060 is not required for Gemini and can remain unused by the factory initially.

The limiting resource is likely RAM, especially when Next.js builds, PostgreSQL, browser automation and multiple Docker test environments run together. Initial operating limits:
- Start with one active Coder task and one Harness run at a time.
- Avoid running multiple full browser test suites or Next.js production builds concurrently.
- Keep PostgreSQL and factory services lightweight; add Redis only when measured queue/concurrency needs justify it.
- Set container memory/CPU limits and reserve resources for Proxmox itself.
- Monitor memory pressure, swap, CPU load, disk I/O and build/test duration before increasing concurrency.

Recommended capacity path:
- 16 GB RAM: MVP / one active build-test pipeline; close or stop unnecessary VMs.
- 32 GB RAM: recommended practical upgrade for running factory, database, a product app and isolated tests more comfortably.
- 64 GB RAM: preferable if several products, parallel agents and browser-test containers will run concurrently.

The RTX 3060 can later be assigned to an Ollama VM/container for local model experiments, but local inference should be a separate workload decision. Do not make local LLM inference a dependency of the first Gemini-based MVP.

## 15. MVP scope and implementation order

### Phase A — architecture and contracts
- Approve this architecture and repository boundaries.
- Define schemas for ProductManifest, TaskSpec, CandidateRef and TestReport.
- Define agent permissions and quality gate policy.

### Phase B — Harness MVP
- CLI/API accepts a repository + immutable commit SHA.
- Builds and tests a sample Next.js app in an isolated container.
- Runs lint, typecheck, unit tests, Playwright smoke test and production build.
- Produces a machine-readable report and evidence bundle.
- Has no production secrets and no source-write access.

### Phase C — Factory MVP
- Accepts one product brief.
- Creates a plan and a bounded task.
- Dispatches one Coder agent through a provider adapter.
- Captures branch/commit and invokes Harness.
- Stores task state, usage and report.
- Human approves merge.

### Phase D — multi-agent workflow
- Add Architect, independent Tester role and Reviewer.
- Add task dependencies, retries, approvals and concurrent isolated workspaces.
- Add dashboard after APIs/state are stable.

### Phase E — first production-grade template
- Implement web-saas as a complete runnable reference.
- Generate at least three distinct fixture products.
- Validate regression and upgrade compatibility before expanding the catalog.

## 16. Acceptance criteria for Architecture v1.0

This architecture is ready for implementation planning when the owner approves:
- [ ] Three repository boundaries and responsibilities.
- [ ] Five agent roles and their access boundaries.
- [ ] Product generation and review workflow.
- [ ] Contract artifact list and versioning policy.
- [ ] Harness independence and immutable candidate SHA requirement.
- [ ] Sandbox, network, secret and approval policies.
- [ ] Technology baseline and MVP sequence.

Architecture approval does not mean any runtime component has been implemented. Implementation readiness requires the contract schemas, security policy and MVP acceptance tests to be specified.

## 17. Open decisions to resolve before production implementation

1. Which Gemini model/API tier and per-task budget will be used during the first three months?
2. Which GitHub authentication model and repository permissions will be used?
3. Where will test evidence artifacts be stored and for how long?
4. Which reverse proxy and local DNS strategy will be used on Proxmox?
5. Which secrets manager or protected environment-file strategy will be used?
6. Which human approval points are mandatory for the first pilot?
7. What is the RAM upgrade plan if concurrency grows beyond one active pipeline?

These decisions do not block drafting the contract schemas or building a local-only Harness proof of concept, but they must be settled before production credentials or unattended deployment are introduced.


## 18. Owner-confirmed deployment decisions (2026-11-07)

The following choices are confirmed for the initial implementation baseline:
- **Application runtime:** local Proxmox host, with Docker-based deployment.
- **Agent model:** Google Gemini for the first three months.
- **Source workflow:** GitHub is the canonical source of code; agent changes are committed remotely to branches/PRs, then an approved commit is pulled to the local Proxmox environment.
- **Initial hardware:** Intel Core i5-12400, 16 GB RAM and NVIDIA RTX 3060 12 GB OC.
- **Initial concurrency:** one active coding/build/test pipeline until resource measurements show safe headroom.

These decisions supersede the corresponding open questions above. They do not imply that GitHub itself hosts the agent runtime: the intended design is a local orchestration service calling Gemini APIs and using GitHub APIs for repository operations, unless a later decision explicitly chooses GitHub-hosted automation.
