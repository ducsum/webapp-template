# Agent Orchestrator

A deterministic, provider-neutral delivery state machine. It does not call an LLM or execute shell commands; it defines legal transitions for an external worker.

Stages: intake → planning → scaffolding → implementation → verification/repair → review → deployment.

Preview and staging can deploy after verification and review publication. Production always waits for an explicit human approval. Verification repair attempts are bounded; exhausted budgets block the pipeline.

The worker should persist each state transition and its evidence in the product run record. Never infer a successful stage from an LLM response: require a machine-generated result and exit code.
