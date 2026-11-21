# Agent Task Execution

This package turns a validated `implementation-plan.json` into a resumable, dependency-aware execution queue powered by the existing local Ollama Agent Execution worker.

## Run

From the repository root:

```bash
OLLAMA_HOST=http://127.0.0.1:11434 OLLAMA_MODEL=qwen2.5-coder:14b \
  pnpm agent:execute -- \
  --plan ./planning-output/implementation-plan.json \
  --workspace ./generated-product
```

The command validates the plan and its topological execution order, then executes one task at a time. A task is eligible only after all dependencies are completed.

## Progress and resume

Execution state is stored in:

```text
<workspace>/.factory-execution/state.json
```

Each task records `pending`, `in_progress`, `completed` or `failed`, attempt count, timestamps, summary, and acceptance-criterion evidence. The state includes a SHA-256 digest of the exact plan; resuming against a changed plan is rejected.

If execution stops, resume explicitly:

```bash
pnpm agent:execute -- \
  --plan ./planning-output/implementation-plan.json \
  --workspace ./generated-product \
  --resume
```

Completed tasks are skipped. Interrupted and failed tasks are retried; downstream tasks remain pending until prerequisites complete.

## Completion gate

The worker must return a structured JSON completion report containing every acceptance criterion verbatim, a `passed` status, and non-empty evidence. Missing, failed or malformed results keep the task failed and stop the queue.

This is an agent-reported acceptance gate, not an independent proof that the code meets the criteria. The separate Playwright/Lighthouse/k6 verification and human review gates remain required before release.

## Safety boundary

- Uses the existing local Ollama worker; no cloud model is introduced.
- Runs only inside the selected workspace through the existing restricted tool interface.
- Does not deploy, publish, push or approve production.
- The worker is not an OS/container security sandbox. Use a disposable generated workspace and least-privilege account; do not expose production secrets.
