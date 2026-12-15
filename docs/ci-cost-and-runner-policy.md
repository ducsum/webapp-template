# CI Cost, Runner and Quality Gate Policy

## Goals

Keep pull-request feedback reliable while avoiding duplicate work and uncontrolled compute usage. CI should fail only after a job actually executes and its validation fails; runner scheduling failures must remain distinguishable from code failures.

## Default policy

- Pull requests run the required correctness suite: tooling/planning/factory tests, shared packages, web build, browser/accessibility, Expo Android export, Fastify/PostgreSQL integration and generated-product acceptance.
- Performance/load budgets (Lighthouse and k6) run on `main` or by explicit `workflow_dispatch`, not on every pull request. A PR can trigger the performance workflow file, but its expensive performance job is skipped.
- Duplicate runs for the same PR/ref are cancelled using workflow concurrency groups.
- pnpm cache is configured through `actions/setup-node` and its pnpm cache support; the workspace lockfile remains frozen.
- Evidence artifacts are retained for seven days unless a release policy requires longer.
- A single required quality-gate job aggregates all required validation jobs; branch protection should require that gate, not every matrix/detail job.

## Runner selection

By default, use GitHub-hosted `ubuntu-24.04`. A repository variable named `CI_RUNNER_LABELS` may select a dedicated runner label array, for example `["self-hosted","linux","x64","webapp-ci"]`. Configure `CI_RUNNER_LABELS` only after validating the runner through a manual workflow run; never use it for untrusted PRs unless the runner is ephemeral and isolated.

Do not put credentials, production data, privileged deployment keys or long-lived service tokens on a runner that executes pull-request code. Self-hosted runners for PRs must be dedicated, ephemeral/reprovisioned, least-privileged and isolated from production networks. Do not use a shared personal workstation or production NAS/host as a PR runner.

The repository workflow cannot provision or install a runner. A maintainer must install/register the runner and configure `CI_RUNNER_LABELS` in repository Settings → Secrets and variables → Actions → Variables. Leave the variable unset until the runner is online and tested; the workflow then falls back to GitHub-hosted runners.

## GitHub Actions included usage

Public repositories may use standard GitHub-hosted Actions without consuming the private-repository included-minutes allowance. Private repositories have plan-dependent included compute and storage. Self-hosted jobs do not consume GitHub-hosted runner minutes, but they still require secure operations and may be subject to GitHub platform billing rules/allowances. Always verify current account billing before enabling paid usage.

## Security

- Workflow permissions default to read-only `contents`.
- No deployment credentials are exposed to PR validation.
- Do not use `pull_request_target` to check out and execute untrusted PR code.
- Fork PRs do not receive repository secrets by default.
- A runner-level failure (job starts with zero steps/runner ID unavailable) is an infrastructure failure, not evidence of a code defect. Inspect job metadata/logs before changing application code.

## Branch protection

Configure `Required starter quality gate` as the required status check after this workflow is merged. Keep performance verification optional for PRs but required in the release process or run it manually before release.
