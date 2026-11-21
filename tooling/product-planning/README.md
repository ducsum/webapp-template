# AI Product Planning Engine

Convert a natural-language brief into two reviewable artifacts before deterministic scaffolding:

- `product-spec.json`: users, problem, prioritized features, workflows, data entities, non-functional requirements, acceptance criteria, assumptions and open questions.
- `product.json`: validated Product Manifest v2 using currently supported template/module IDs and exact versions.

## Runtime

Default provider: local Ollama at `http://127.0.0.1:11434`, model `qwen2.5-coder:14b`. Override with `OLLAMA_HOST` and `OLLAMA_MODEL`. No cloud provider or external API is used.

## Run

Create a UTF-8 Markdown or text brief, then:

```bash
OLLAMA_HOST=http://127.0.0.1:11434 OLLAMA_MODEL=qwen2.5-coder:14b pnpm planning:run -- --request ./brief.md --out ./planning-output
```

Review both files. Invalid model output is rejected, not silently repaired. The output directory must not already exist. Only after human review, invoke the factory separately:

```bash
pnpm factory:create -- --manifest ./planning-output/product.json --out ../generated-project
```

Planning never creates application source code, provisions services, writes secrets, creates repositories or invokes scaffolding. Unknown decisions are recorded as assumptions/open questions. The current catalog is authoritative; unsupported product-specific template/module requests are not invented.
