import { spawn, spawnSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = process.cwd();
const outputDir = resolve(root, "test-results/performance/k6");
await mkdir(outputDir, { recursive: true });
const command = process.platform === "win32" ? "pnpm.cmd" : "pnpm";
const api = spawn(command, ["start"], { cwd: root, env: { ...process.env, HOST: "127.0.0.1", PORT: "8080" }, stdio: "ignore" });
try {
  let ready = false;
  for (let i = 0; i < 60; i++) {
    if (api.exitCode !== null) throw new Error("Fastify API exited before becoming ready");
    try { const response = await fetch("http://127.0.0.1:8080/health"); if (response.ok) { ready = true; break; } } catch {}
    await new Promise(resolveDelay => setTimeout(resolveDelay, 1000));
  }
  if (!ready) throw new Error("Timed out waiting for Fastify API");
  const budget = JSON.parse(await readFile(resolve(root, "../../performance/budget.json"), "utf8"));
  const script = resolve(root, "../../performance/k6/api-health.js");
  const summaryPath = resolve(outputDir, "k6-summary.json");
  const run = spawnSync("docker", ["run", "--rm", "--add-host=host.docker.internal:host-gateway",
    "-e", "API_BASE_URL=http://host.docker.internal:8080",
    "-v", script + ":/scripts/api-health.js:ro",
    "-v", outputDir + ":/results",
    "grafana/k6:0.55.0", "run", "--summary-export=/results/k6-summary.json", "/scripts/api-health.js"
  ], { cwd: root, encoding: "utf8" });
  await writeFile(resolve(outputDir, "stdout.txt"), run.stdout ?? "");
  await writeFile(resolve(outputDir, "stderr.txt"), run.stderr ?? "");
  if (run.error) throw run.error;
  if (run.status !== 0) throw new Error("k6 exited with status " + run.status + "; inspect stdout/stderr artifacts");
  const raw = JSON.parse(await readFile(summaryPath, "utf8"));
  const metrics = raw.metrics ?? {};
  const metric = name => metrics[name]?.values ?? {};
  const reqFailed = metric("http_req_failed");
  const duration = metric("http_req_duration");
  const checks = [
    { name: "http_req_failed_rate", actual: reqFailed.rate ?? null, limit: budget.k6.httpReqFailedRateMax, passed: typeof reqFailed.rate === "number" && reqFailed.rate < budget.k6.httpReqFailedRateMax },
    { name: "http_req_duration_p95_ms", actual: duration["p(95)"] ?? null, limit: budget.k6.httpReqDurationP95MsMax, passed: typeof duration["p(95)"] === "number" && duration["p(95)"] < budget.k6.httpReqDurationP95MsMax },
    { name: "http_req_duration_p99_ms", actual: duration["p(99)"] ?? null, limit: budget.k6.httpReqDurationP99MsMax, passed: typeof duration["p(99)"] === "number" && duration["p(99)"] < budget.k6.httpReqDurationP99MsMax }
  ];
  const summary = { schemaVersion: 1, generatedAt: new Date().toISOString(), target: "GET /health", budget: budget.k6, metrics: { httpReqFailedRate: reqFailed.rate ?? null, httpReqDurationP95Ms: duration["p(95)"] ?? null, httpReqDurationP99Ms: duration["p(99)"] ?? null }, checks, status: checks.every(check => check.passed) ? "passed" : "failed", rawSummary: "k6-summary.json" };
  await writeFile(resolve(outputDir, "summary.json"), JSON.stringify(summary, null, 2) + "\n");
  if (summary.status !== "passed") process.exitCode = 1;
} finally {
  api.kill("SIGTERM");
}
