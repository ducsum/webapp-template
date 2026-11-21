import { spawn } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = process.cwd();
const outputDir = resolve(root, "test-results/performance/k6");
await mkdir(outputDir, { recursive: true });
const command = process.platform === "win32" ? "pnpm.cmd" : "pnpm";
const api = spawn(command, ["start"], {
  cwd: root,
  env: { ...process.env, HOST: "0.0.0.0", PORT: "8080" },
  stdio: "ignore"
});

function run(commandName, args, options = {}) {
  return new Promise((resolveRun, rejectRun) => {
    const child = spawn(commandName, args, { ...options, stdio: ["ignore", "pipe", "pipe"] });
    const stdout = [];
    const stderr = [];
    child.stdout.on("data", chunk => stdout.push(chunk));
    child.stderr.on("data", chunk => stderr.push(chunk));
    child.once("error", rejectRun);
    child.once("close", (code, signal) => resolveRun({
      code,
      signal,
      stdout: Buffer.concat(stdout).toString("utf8"),
      stderr: Buffer.concat(stderr).toString("utf8")
    }));
  });
}

try {
  let ready = false;
  for (let i = 0; i < 60; i++) {
    if (api.exitCode !== null) throw new Error("Fastify API exited before becoming ready");
    try {
      const response = await fetch("http://127.0.0.1:8080/health");
      if (response.ok) { ready = true; break; }
    } catch {}
    await new Promise(resolveDelay => setTimeout(resolveDelay, 1000));
  }
  if (!ready) throw new Error("Timed out waiting for Fastify API");

  const budget = JSON.parse(await readFile(resolve(root, "../../performance/budget.json"), "utf8"));
  const script = resolve(root, "../../performance/k6/api-health.js");
  const summaryPath = resolve(outputDir, "k6-summary.json");
  const result = await run("docker", [
    "run", "--rm", "--network=host",
    "--user", process.getuid() + ":" + process.getgid(),
    "-e", "API_BASE_URL=http://127.0.0.1:8080",
    "-v", script + ":/scripts/api-health.js:ro",
    "-v", outputDir + ":/results",
    "grafana/k6:0.55.0", "run",
    "--summary-export=/results/k6-summary.json",
    "/scripts/api-health.js"
  ], { cwd: root });

  await writeFile(resolve(outputDir, "stdout.txt"), result.stdout);
  await writeFile(resolve(outputDir, "stderr.txt"), result.stderr);
  if (result.code !== 0) {
    throw new Error("k6 exited with " + (result.signal ? "signal " + result.signal : "status " + result.code) + "; inspect stdout.txt and stderr.txt");
  }

  const raw = JSON.parse(await readFile(summaryPath, "utf8"));
  const metrics = raw.metrics ?? {};
  // k6 --summary-export emits flattened metric values (rate, p(95), p(99)),
  // not the nested "values" object used by handleSummary().
  const failed = metrics.http_req_failed ?? {};
  const duration = metrics.http_req_duration ?? {};
  const checks = [
    { name: "http_req_failed_rate", actual: failed.rate ?? failed.value ?? null, limit: budget.k6.httpReqFailedRateMax, passed: typeof (failed.rate ?? failed.value) === "number" && (failed.rate ?? failed.value) < budget.k6.httpReqFailedRateMax },
    { name: "http_req_duration_p95_ms", actual: duration["p(95)"] ?? null, limit: budget.k6.httpReqDurationP95MsMax, passed: typeof duration["p(95)"] === "number" && duration["p(95)"] < budget.k6.httpReqDurationP95MsMax },
    { name: "http_req_duration_p99_ms", actual: duration["p(99)"] ?? null, limit: budget.k6.httpReqDurationP99MsMax, passed: typeof duration["p(99)"] === "number" && duration["p(99)"] < budget.k6.httpReqDurationP99MsMax }
  ];
  const summary = {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    target: "GET /health",
    budget: budget.k6,
    metrics: {
      httpReqFailedRate: failed.rate ?? failed.value ?? null,
      httpReqDurationP95Ms: duration["p(95)"] ?? null,
      httpReqDurationP99Ms: duration["p(99)"] ?? null
    },
    checks,
    status: checks.every(check => check.passed) ? "passed" : "failed",
    rawSummary: "k6-summary.json"
  };
  await writeFile(resolve(outputDir, "summary.json"), JSON.stringify(summary, null, 2) + "\n");
  if (summary.status !== "passed") process.exitCode = 1;
} finally {
  api.kill("SIGTERM");
}
