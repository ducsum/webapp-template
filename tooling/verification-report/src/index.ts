export type CheckStatus = "passed" | "failed" | "skipped";
export interface NormalizedCheck {
  id: string;
  source: "playwright" | "lighthouse" | "k6" | "aggregator";
  status: CheckStatus;
  actual?: number | string | null;
  limit?: number | string | null;
  message?: string;
}
export interface VerificationReport {
  schemaVersion: 1;
  generatedAt: string;
  commit: string | null;
  status: "passed" | "failed";
  qualityGate: { status: "passed" | "failed"; failedChecks: number; totalChecks: number };
  sources: { playwright: boolean; lighthouse: boolean; k6: boolean };
  checks: NormalizedCheck[];
}
type Json = Record<string, any>;
function isObject(value: unknown): value is Json {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function checkStatus(value: unknown): CheckStatus {
  return value === "passed" || value === "failed" ? value : "skipped";
}
function fromPlaywright(input: Json | null): NormalizedCheck[] {
  if (!input) return [{ id: "playwright.artifact", source: "aggregator", status: "failed", message: "Playwright review artifact is missing." }];
  const checks: NormalizedCheck[] = [];
  if (!Array.isArray(input.checks) || input.checks.length === 0) {
    checks.push({ id: "playwright.checks", source: "playwright", status: "failed", message: "No browser verification checks were recorded." });
  } else {
    for (const [index, item] of input.checks.entries()) {
      if (!isObject(item)) {
        checks.push({ id: "playwright.invalid-check-" + index, source: "playwright", status: "failed", message: "Malformed Playwright check entry." });
        continue;
      }
      checks.push({ id: String(item.name ?? "playwright.unnamed"), source: "playwright", status: checkStatus(item.status), message: item.status === "failed" ? "Browser verification failed." : undefined });
    }
  }
  if (input.status !== "ready") checks.push({ id: "playwright.review", source: "playwright", status: "failed", message: "Browser review status is not ready." });
  return checks;
}
function fromPerformance(source: "lighthouse" | "k6", input: Json | null): NormalizedCheck[] {
  if (!input) return [{ id: source + ".artifact", source: "aggregator", status: "failed", message: source + " summary artifact is missing." }];
  const checks: NormalizedCheck[] = [];
  if (!Array.isArray(input.checks) || input.checks.length === 0) {
    checks.push({ id: source + ".checks", source, status: "failed", message: "No budget checks were recorded." });
  } else {
    for (const [index, item] of input.checks.entries()) {
      if (!isObject(item)) {
        checks.push({ id: source + ".invalid-check-" + index, source, status: "failed", message: "Malformed " + source + " check entry." });
        continue;
      }
      checks.push({
        id: source + "." + String(item.name ?? "unnamed"),
        source,
        status: item.passed === true ? "passed" : "failed",
        actual: typeof item.actual === "number" || typeof item.actual === "string" ? item.actual : null,
        limit: typeof item.limit === "number" || typeof item.limit === "string" ? item.limit : null,
        message: item.passed === true ? undefined : "Performance budget was not met or metric is unavailable."
      });
    }
  }
  if (input.status !== "passed") checks.push({ id: source + ".summary", source, status: "failed", message: source + " summary status is not passed." });
  return checks;
}
export function buildVerificationReport(input: {
  playwright: Json | null;
  lighthouse: Json | null;
  k6: Json | null;
  commit?: string | null;
  generatedAt?: string;
}): VerificationReport {
  const checks = [
    ...fromPlaywright(input.playwright),
    ...fromPerformance("lighthouse", input.lighthouse),
    ...fromPerformance("k6", input.k6)
  ];
  const failedChecks = checks.filter(check => check.status !== "passed").length;
  return {
    schemaVersion: 1,
    generatedAt: input.generatedAt ?? new Date().toISOString(),
    commit: input.commit ?? null,
    status: failedChecks === 0 ? "passed" : "failed",
    qualityGate: { status: failedChecks === 0 ? "passed" : "failed", failedChecks, totalChecks: checks.length },
    sources: { playwright: input.playwright !== null, lighthouse: input.lighthouse !== null, k6: input.k6 !== null },
    checks
  };
}
