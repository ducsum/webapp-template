import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const command = process.platform === "win32" ? "pnpm.cmd" : "pnpm";
const result = spawnSync(command, ["exec", "playwright", "test"], { cwd: root, stdio: "inherit", env: process.env });
const artifactRoot = resolve(root, "test-results");
const reports = [];
for (const project of ["desktop", "mobile"]) {
  try { reports.push(JSON.parse(await readFile(resolve(artifactRoot, "verification", project + ".json"), "utf8"))); }
  catch { /* retain partial evidence if a project failed before report creation */ }
}
const routes = new Map(), screenshots = [], errors = [], checks = [];
for (const report of reports) {
  for (const route of report.routes ?? []) {
    routes.set(route.path, { path: route.path, status: route.status, access: "verified" });
    screenshots.push({ viewport: report.project, file: route.screenshot, label: report.project + " · " + route.path });
  }
  for (const item of report.runtimeErrors ?? []) errors.push({ type: "runtime", ...item });
  for (const item of report.failedRequests ?? []) errors.push({ type: "network", ...item });
  for (const item of report.httpErrors ?? []) errors.push({ type: "http", ...item });
  for (const item of report.accessibilityViolations ?? []) errors.push({ type: "accessibility", route: item.route, id: item.id, impact: item.impact, description: item.description });
  const failed = [...(report.runtimeErrors ?? []), ...(report.failedRequests ?? []), ...(report.httpErrors ?? []),
    ...(report.accessibilityViolations ?? []).filter(item => item.impact === "serious" || item.impact === "critical")];
  checks.push({ name: "playwright-" + report.project, status: failed.length ? "failed" : "passed", routes: (report.routes ?? []).length });
}
const review = {
  schemaVersion: 2,
  status: reports.length === 2 && checks.every(item => item.status === "passed") ? "ready" : "needs-attention",
  generatedAt: new Date().toISOString(),
  commit: process.env.GITHUB_SHA ?? null,
  sitemap: [...routes.values()].sort((a,b) => a.path.localeCompare(b.path)),
  screenshots, checks, errors
};
await mkdir(artifactRoot, { recursive: true });
await writeFile(resolve(artifactRoot, "review.json"), JSON.stringify(review, null, 2) + "\n");
process.exitCode = result.error ? 1 : (result.status ?? 1);
if (result.error) console.error(result.error);
