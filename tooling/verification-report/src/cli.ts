import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { buildVerificationReport } from "./index.js";
async function readJson(path: string) {
  try {
    const value: unknown = JSON.parse(await readFile(resolve(path), "utf8"));
    if (typeof value !== "object" || value === null || Array.isArray(value)) throw new Error("Expected a JSON object: " + path);
    return value as Record<string, any>;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}
function args(argv: string[]) {
  const result: Record<string, string> = {};
  for (let i = 0; i < argv.length; i += 1) {
    if (!argv[i].startsWith("--") || !argv[i + 1]) throw new Error("Expected --name value arguments.");
    result[argv[i].slice(2)] = argv[++i];
  }
  return result;
}
const options = args(process.argv.slice(2));
const webPath = options.web ?? "templates/web-saas/test-results/review.json";
const lighthousePath = options.lighthouse ?? "templates/web-saas/test-results/performance/lighthouse/summary.json";
const k6Path = options.k6 ?? "templates/api-fastify/test-results/performance/k6/summary.json";
const outputPath = resolve(options.out ?? "review-artifacts/verification.json");
const report = buildVerificationReport({
  playwright: await readJson(webPath),
  lighthouse: await readJson(lighthousePath),
  k6: await readJson(k6Path),
  commit: options.commit ?? process.env.GITHUB_SHA ?? null
});
await mkdir(dirname(outputPath), { recursive: true });
if (report.sources.playwright) {
  const dashboardRoot = dirname(outputPath);
  const browserArtifacts = resolve(dirname(resolve(webPath)), "review-artifacts");
  for (const folder of ["screenshots", "dom", "accessibility"]) {
    try {
      await cp(resolve(browserArtifacts, folder), resolve(dashboardRoot, folder), { recursive: true, force: true });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
  }
  const dashboardReview = (await readJson(webPath)) ?? {};
  for (const screenshot of dashboardReview.screenshots ?? []) {
    if (typeof screenshot.file === "string" && screenshot.file.startsWith("review-artifacts/")) {
      screenshot.file = screenshot.file.slice("review-artifacts/".length);
    }
  }
  await writeFile(resolve(dashboardRoot, "review.json"), JSON.stringify(dashboardReview, null, 2) + "\n");
}
await writeFile(outputPath, JSON.stringify(report, null, 2) + "\n");
process.stdout.write("Verification quality gate: " + report.status + " (" + report.qualityGate.failedChecks + "/" + report.qualityGate.totalChecks + " failed)\n");
if (report.status !== "passed") process.exitCode = 1;
