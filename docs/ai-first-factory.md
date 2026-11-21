# AI-First Product Factory

## Delivery pipeline

1. Intake: normalize request into a task brief and acceptance criteria.
2. Resolve: select exact template and module versions.
3. Generate: deterministic scaffolding; do not recreate boilerplate with an LLM.
4. Implement: agent reads the task ledger, edits files and runs bounded verification commands.
5. Verify: typecheck, tests, build, browser E2E, accessibility and runtime diagnostics.
6. Repair: feed failures and relevant logs back to the agent with a bounded step budget.
7. Review: publish sitemap, desktop/mobile screenshots, checks and unresolved risks.
8. Approve: human records a review decision; production deployment remains a separate approval gate.

## AI Product Planning

The Product Planning Engine is a pre-scaffolding boundary. It accepts a natural-language request, uses local Ollama by default, validates the Product Specification and Product Manifest v2, then writes `product-spec.json` and `product.json`. It does not create an application or invoke the scaffolder. Review the plan before running the deterministic Product Factory. See [AI Product Planning](ai-product-planning.md).

## Agent execution

The @template/agent-execution package connects to a local Ollama server using /api/chat tool calling. Default model is qwen2.5-coder:14b; override with OLLAMA_MODEL. Start it with:

```bash
OLLAMA_HOST=http://127.0.0.1:11434 OLLAMA_MODEL=qwen2.5-coder:14b pnpm agent:run -- docs/ai/TASKS.md /path/to/generated-product
```

The executor exposes read/write file tools and an allowlisted, no-shell command runner. It blocks protected paths and common destructive commands, bounds model steps and command runtime, and does not deploy or push. This is a local execution boundary, not an OS/container security sandbox: run it in a disposable workspace/container with least-privilege credentials and no production secrets.

## Module factory

Manifest modules uses version-pinned entries such as { "id": "auth", "version": "0.1.0" }. Supported IDs: auth, rbac, file, notification, audit-log. The resolver checks versions, duplicate selections, platform compatibility and dependencies; the scaffolder copies selected module contracts into packages/modules/.

Important: these first module versions are integration contracts and capability metadata, not complete production implementations. Supply and test real identity, policy, object-storage, delivery and audit persistence adapters before enabling them in a production product.

## Human review dashboard

Generate review-artifacts/review.json, place screenshots in the same artifact directory, then run:

```bash
REVIEW_ARTIFACTS=./review-artifacts pnpm review:start
```

Open http://127.0.0.1:4177. The local dashboard shows sitemap routes, desktop/mobile screenshots, verification results and errors. Approve/Reject writes decision.json. It binds to loopback only. The decision is a review record; it does not itself deploy or approve production.

Example review.json:

```json
{
  "status": "ready",
  "commit": "abc123",
  "sitemap": [{ "path": "/", "access": "public" }],
  "screenshots": [
    { "viewport": "desktop", "file": "screenshots/home-desktop.png" },
    { "viewport": "mobile", "file": "screenshots/home-mobile.png" }
  ],
  "checks": [{ "name": "e2e", "status": "passed" }],
  "errors": []
}
```

## Token and safety budgets

- Read AGENTS.md, product.json and docs/ai/TASKS.md first.
- Read only relevant route, domain and API contracts.
- Prefer deterministic tools for scaffolding, route collection and verification.
- Give the agent failed checks, bounded logs and affected files rather than full repository context.
- Keep repair attempts and model steps bounded; stop for human review on unresolved failures.
- Never expose production credentials to a code agent. Production deployment requires separate human approval.
