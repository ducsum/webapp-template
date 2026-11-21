import { spawn, spawnSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = process.cwd();
const outputDir = resolve(root, "test-results/performance/k6");
await mkdir(outputDir, { recursive: true });
const command = process.platform === "win32" ? "pnpm.cmd" : "pnpm";
const env = { ...process.env, HOST: "127.0.0.1", PORT: "8080" };
const api = spawn(command, ["--filter", "@template/api-fastify", "start"], { cwd: resolve(root, "../.."), env, stdio: "ignore" });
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
  const summaryPath = resolve(outputDir, "summary.json");
  const run = spawnSync("docker", ["run", "--rm", "--add-host=host.docker.internal:host-gateway",
    "-e", "API_BASE_URL=http://host.docker.internal:8080",
    "-v", script + ":/scripts/api-health.js:ro", "grafana/k6:0.55.0",
    "run", "--summary-export=/tmp/k6-summary.json", "/scripts/api-health.js"
  ], { cwd: root, encoding: "utf8" });
  await writeFile(resolve(outputDir, "stdout.txt"), run.stdout ?? "");
  await writeFile(resolve(outputDir, "stderr.txt"), run.stderr ?? "");
  if (run.error) throw run.error;
  if (run.status !== 0) throw new Error("k6 exited with status " + run.status + "; inspect stdout/stderr artifacts");
  const summary = { schemaVersion: 1, generatedAt: new Date().toISOString(), target: "GET /health", budget: budget.k6, status: "passed", stdout: "stdout.txt" };
  await writeFile(summaryPath, JSON.stringify(summary, null, 2) + "\n");
} finally {
  api.kill("SIGTERM");
}
