# AI Product Planning Engine

Convert a natural-language brief into reviewable product artifacts before deterministic scaffolding:

- `product-spec.json`: users, problem, prioritized features, workflows, data entities, non-functional requirements, acceptance criteria, assumptions and open questions.
- `feature-map.json`: product domains and capabilities linked to feature IDs, with validated capability dependencies. This is a capability map, not a sitemap.
- `user-flows.json`: actor/system journeys with triggers, preconditions, ordered steps, alternate paths, failure/recovery paths and success criteria.
- `product.json`: validated Product Manifest v2 using currently supported template/module IDs and exact versions.

## Runtime

Default provider: local Ollama at `http://127.0.0.1:11434`, model `qwen2.5-coder:14b`. Override with `OLLAMA_HOST` and `OLLAMA_MODEL`. No cloud provider or external API is used.

## Run

Create a UTF-8 Markdown or text brief, then:

```bash
OLLAMA_HOST=http://127.0.0.1:11434 OLLAMA_MODEL=qwen2.5-coder:14b pnpm planning:run -- --request ./brief.md --out ./planning-output
```

Review the Product Specification, Feature Map, User Flows and manifest. Invalid model output is rejected, not silently repaired. The output directory must not already exist. Only after human review, invoke the factory separately:

```bash
pnpm factory:create -- --manifest ./planning-output/product.json --out ../generated-project
```

Planning never creates application source code, provisions services, writes secrets, creates repositories or invokes scaffolding. Unknown decisions are recorded as assumptions/open questions. The current catalog is authoritative; unsupported product-specific template/module requests are not invented.

## Feature Map contract

The Feature Map describes what the product can do, organized into domains and capabilities. Every Product Specification feature must belong to exactly one capability. Capability dependencies must resolve and form an acyclic graph. The planner validates these relationships before writing artifacts. It does not describe pages, routes or navigation; those belong in a later Sitemap/IA artifact.

## User Flow contract

User Flows describe how an actor and the system interact to achieve a goal. Each main or alternate step references existing Product Specification feature IDs. Every must-have feature must be covered by at least one flow step. Flow, step and branch IDs are unique within their defined scope. Alternate branches and failure/recovery paths make non-happy paths reviewable; these are not page or route definitions.

The User Flows are embedded in `product-spec.json`, so the existing specification approval hash covers them. The separate `user-flows.json` is a convenient review artifact.

## Interactive clarification

For briefs with blocking unanswered decisions, use the multi-turn local discovery flow:

```bash
OLLAMA_HOST=http://127.0.0.1:11434 OLLAMA_MODEL=qwen2.5-coder:14b pnpm planning:clarify -- --request ./brief.md --out ./planning-output --max-turns 5
```

The flow asks up to five material questions per round, records answered and skipped questions in `clarification.json`, and then generates the same validated specification, Feature Map, User Flows and manifest artifacts. The output directory must not already exist.

## Implementation task plan

After reviewing the generated Product Specification, Feature Map and User Flows, generate an agent-ready implementation plan:

```bash
OLLAMA_HOST=http://127.0.0.1:11434 OLLAMA_MODEL=qwen2.5-coder:14b pnpm planning:tasks -- --spec ./planning-output/product-spec.json --out ./planning-output/implementation-plan.json
```

The task planner groups all specified feature IDs into Epics and independently verifiable Tasks. It validates unique IDs, feature coverage, epic membership, dependency references and cycles, then derives a deterministic topological `executionOrder`. Each task carries acceptance criteria, priority and a coarse complexity estimate. Invalid or incomplete model output is rejected. The output file must not already exist.

This command produces a plan only; it does not execute tasks, modify generated application code, or invoke the agent. Human review remains required before handing tasks to Agent Execution.
