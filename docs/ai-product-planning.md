# AI Product Planning & Specification Engine

## Purpose

Create a controlled boundary between natural-language intake and deterministic Product Factory scaffolding. The model proposes a product specification and Product Manifest v2; code validates both. The planner does not write application source code or call the scaffolder.

## Pipeline

1. **Intake** — operator supplies a plain-language brief.
2. **Planning** — local Ollama proposes goals, users, MVP features, workflows, entities, non-functional requirements, acceptance criteria, assumptions and open questions.
3. **Validation** — strict Zod schema validates the specification; the existing Product Manifest v2 validator checks profile/platform/backend/database/deployment compatibility. Product name must match between artifacts.
4. **Artifacts** — write `product-spec.json` and `product.json` to a new output directory.
5. **Human review** — review scope, assumptions, open questions, security/visibility and exact template/module selections.
6. **Scaffolding** — only after review, call the existing Product Factory with `product.json`.

## Local model

Default endpoint: `http://127.0.0.1:11434/api/chat`; default model: `qwen2.5-coder:14b`. Configure `OLLAMA_HOST` and `OLLAMA_MODEL`. No cloud provider is configured. Briefs are limited to 12,000 characters and Ollama calls time out after three minutes.

## Validation and safety

- Strict fields and bounded arrays/strings; reject malformed JSON and unexpected shape.
- Manifest is validated by the same executable validator used by the scaffolder.
- Only catalog-known template/module IDs and exact versions are accepted.
- Public/cloud remains default; internal products must be explicitly private.
- No secret values, credentials, API keys or signing material belong in either artifact.
- Model output is untrusted; it cannot run tools, invoke factory commands or write files beyond planner artifacts.
- Invalid output fails closed; no automatic repair or silent fallback.
- Human review is required before the separate scaffolder command.

## Deferred

No interactive chat UI, multi-turn clarification loop, cloud provider, database persistence, GitHub repository creation, agent execution, implementation-task generation or autonomous scaffolding.
