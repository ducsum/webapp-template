import { spawn, spawnSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = process.cwd();
const outputDir = resolve(root, "test-results/performance/lighthouse");
const budget = JSON.parse(await readFile(resolve(root, "../../performance/budget.json"), "utf8"));
await mkdir(outputDir, { recursive: true });
const command = process.platform === "win32" ? "pnpm.cmd" : "pnpm";
const server = spawn(command, ["exec", "next", "start", "--hostname", "127.0.0.1", "--port", "3000"], {
  cwd: root, env: process.env, stdio: "ignore"
});
const baseUrl = "http://127.0.0.1:3000";
let serverReady = false;
try {
  for (let i = 0; i < 60; i++) {
    if (server.exitCode !== null) throw new Error("Next production server exited before becoming ready");
    try { const response = await fetch(baseUrl); if (response.ok) { serverReady = true; break; } } catch {}
    await new Promise(resolveDelay => setTimeout(resolveDelay, 1000));
  }
  if (!serverReady) throw new Error("Timed out waiting for Next production server");
  const reportPath = resolve(outputDir, "home.json");
  const lighthouse = spawnSync(command, [
    "dlx", "--yes", "lighthouse@12.8.2", baseUrl,
    "--chrome-flags=--headless --no-sandbox",
    "--only-categories=performance",
    "--output=json", "--output-path=" + reportPath,
    "--quiet"
  ], { cwd: root, env: process.env, stdio: "inherit" });
  if (lighthouse.error) throw lighthouse.error;
  if (lighthouse.status !== 0) throw new Error("Lighthouse exited with status " + lighthouse.status);
  const report = JSON.parse(await readFile(reportPath, "utf8"));
  const audits = report.audits ?? {};
  const measurements = {
    performanceScore: report.categories?.performance?.score ?? null,
    largestContentfulPaintMs: audits["largest-contentful-paint"]?.numericValue ?? null,
    cumulativeLayoutShift: audits["cumulative-layout-shift"]?.numericValue ?? null,
    totalBlockingTimeMs: audits["total-blocking-time"]?.numericValue ?? null,
    interactionToNextPaintMs: null,
    note: "INP is a field metric and is not reliably measured by a single Lighthouse lab run; use real-user monitoring for INP."
  };
  const checks = [
    { name: "performanceScore", actual: measurements.performanceScore, operator: ">=", limit: budget.lighthouse.performanceScoreMin, passed: measurements.performanceScore !== null && measurements.performanceScore >= budget.lighthouse.performanceScoreMin },
    { name: "largestContentfulPaintMs", actual: measurements.largestContentfulPaintMs, operator: "<=", limit: budget.lighthouse.largestContentfulPaintMsMax, passed: measurements.largestContentfulPaintMs !== null && measurements.largestContentfulPaintMs <= budget.lighthouse.largestContentfulPaintMsMax },
    { name: "cumulativeLayoutShift", actual: measurements.cumulativeLayoutShift, operator: "<=", limit: budget.lighthouse.cumulativeLayoutShiftMax, passed: measurements.cumulativeLayoutShift !== null && measurements.cumulativeLayoutShift <= budget.lighthouse.cumulativeLayoutShiftMax },
    { name: "totalBlockingTimeMs", actual: measurements.totalBlockingTimeMs, operator: "<=", limit: budget.lighthouse.totalBlockingTimeMsMax, passed: measurements.totalBlockingTimeMs !== null && measurements.totalBlockingTimeMs <= budget.lighthouse.totalBlockingTimeMsMax }
  ];
  const summary = { schemaVersion: 1, generatedAt: new Date().toISOString(), url: baseUrl, source: "Lighthouse lab measurement", measurements, checks, status: checks.every(check => check.passed) ? "passed" : "failed" };
  await writeFile(resolve(outputDir, "summary.json"), JSON.stringify(summary, null, 2) + "\n");
  if (summary.status !== "passed") process.exitCode = 1;
} finally {
  server.kill("SIGTERM");
}
