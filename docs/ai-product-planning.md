# AI Product Planning & Specification Engine

## Purpose

Create a controlled boundary between natural-language intake and deterministic Product Factory scaffolding. The local model proposes a Product Specification, Feature Map, User Flows and Product Manifest v2; code validates them. The planner does not write application source code or call the scaffolder.

## Pipeline

1. **Intake** — operator supplies a plain-language brief.
2. **Planning** — local Ollama proposes goals, users, prioritized features, a domain/capability Feature Map, structured actor/system User Flows, workflows, entities, non-functional requirements, acceptance criteria, assumptions and open questions.
3. **Validation** — strict Zod schemas validate the specification, Feature Map and User Flows; cross-reference checks ensure every feature belongs to exactly one capability, capability dependencies are valid and acyclic, and every must-have feature is covered by a User Flow step; the existing Product Manifest v2 validator checks profile/platform/backend/database/deployment compatibility. Product name must match between artifacts.
4. **Artifacts** — write `product-spec.json`, `feature-map.json`, `user-flows.json` and `product.json` to a new output directory. The Feature Map is embedded in the Product Specification, so the existing specification approval hash covers it.
5. **Task planning** — `pnpm planning:tasks` creates an implementation plan from the approved Product Specification.
6. **Human review** — review scope, assumptions, open questions, Feature Map, User Flows, security/visibility and exact template/module selections. Generate an approval record bound to the exact specification, manifest and implementation-plan hashes.
7. **Scaffolding** — the Product Factory verifies the approval record and all three hashes before creating output. Rejected or stale approvals fail closed.

## User Flows\n\nUser Flows describe actor/system interactions to achieve user goals. Each flow contains a trigger, preconditions, ordered main steps, alternate branches, failure/recovery paths, postconditions and success criteria. Steps link to Product Specification feature IDs; every must-have feature must appear in at least one step. The User Flows are embedded in `product-spec.json` for approval-hash coverage and also emitted as `user-flows.json` for focused review. They do not define pages or navigation.\n\n## Feature Map vs Sitemap

The Feature Map describes product capabilities: domains, capabilities, the features each capability delivers, and dependencies between capabilities. It answers what the product can do. A Sitemap describes information architecture: pages, route hierarchy and navigation. It answers what screens exist and how users move between them. A capability may appear on multiple pages, so the two artifacts are not interchangeable. Sitemap generation is a later planning increment.

## Interactive clarification

For briefs with material unanswered decisions, run the local multi-turn discovery command:

```bash
OLLAMA_HOST=http://127.0.0.1:11434 OLLAMA_MODEL=qwen2.5-coder:14b pnpm planning:clarify -- --request ./brief.md --out ./planning-output --max-turns 5
```

The planner asks up to five blocking questions per round, records user answers, and stops when Ollama returns no blocking questions or the configured turn limit is reached (1–8). Answers are included as explicit requirements when the final specification, Feature Map, User Flows and manifest are generated. The output also includes `clarification.json` with the question/answer transcript and unresolved questions. Skipped questions are not treated as answers; unresolved decisions remain visible in `product-spec.json`. The output directory must not already exist. This remains a local CLI workflow; no chat UI, database or cloud provider is introduced.

## Local model

Default endpoint: `http://127.0.0.1:11434/api/chat`; default model: `qwen2.5-coder:14b`. Configure `OLLAMA_HOST` and `OLLAMA_MODEL`. No cloud provider is configured. Briefs are limited to 12,000 characters and Ollama calls time out after three minutes.

## Validation and safety

- Strict fields and bounded arrays/strings; reject malformed JSON and unexpected shape.
- Every Product Specification feature must appear in exactly one Feature Map capability.
- Capability dependencies must resolve and form a directed acyclic graph.
- Manifest is validated by the same executable validator used by the scaffolder.
- Only catalog-known template/module IDs and exact versions are accepted.
- Public/cloud remains default; internal products must be explicitly private.
- No secret values, credentials, API keys or signing material belong in either artifact.
- Model output is untrusted; it cannot run tools, invoke factory commands or write files beyond planner artifacts.
- Invalid output fails closed; no automatic repair or silent fallback.
- Human review is required before the separate scaffolder command.
- The approval artifact binds the exact reviewed files by SHA-256. It is an auditable local decision record, not cryptographic identity verification or a tamper-proof authorization service.

## Deferred

- Sitemap/information architecture and detailed screen specifications.
- Interactive planning chat UI and persistent planning database.
- GitHub repository creation, agent execution and workflow orchestration (owned by the separate AI Harness).
- Immutable remote template/module releases and content-digest resolution.
- Autonomous scaffolding or deployment.
