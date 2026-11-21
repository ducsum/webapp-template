import { describe, expect, it } from "vitest";
import { buildVerificationReport } from "./index.js";
const browser = { status: "ready", checks: [{ name: "playwright-desktop", status: "passed" }, { name: "playwright-mobile", status: "passed" }] };
const lighthouse = { status: "passed", checks: [{ name: "performanceScore", actual: 0.91, limit: 0.8, passed: true }] };
const k6 = { status: "passed", checks: [{ name: "http_req_duration_p95_ms", actual: 120, limit: 500, passed: true }] };
describe("unified verification quality gate", () => {
  it("passes only when browser, Lighthouse and k6 evidence all pass", () => {
    const report = buildVerificationReport({ playwright: browser, lighthouse, k6, commit: "abc123", generatedAt: "2026-01-01T00:00:00.000Z" });
    expect(report.status).toBe("passed");
    expect(report.qualityGate).toEqual({ status: "passed", failedChecks: 0, totalChecks: 4 });
    expect(report.commit).toBe("abc123");
  });
  it("fails closed when a source artifact is missing", () => {
    const report = buildVerificationReport({ playwright: browser, lighthouse, k6: null });
    expect(report.status).toBe("failed");
    expect(report.sources.k6).toBe(false);
    expect(report.checks.some(check => check.id === "k6.artifact" && check.status === "failed")).toBe(true);
  });
  it("propagates failed budgets into the quality gate", () => {
    const report = buildVerificationReport({ playwright: browser, lighthouse: { ...lighthouse, status: "failed", checks: [{ name: "LCP", actual: 4000, limit: 2500, passed: false }] }, k6 });
    expect(report.status).toBe("failed");
    expect(report.qualityGate.failedChecks).toBeGreaterThan(0);
  });
  it("fails closed on malformed check entries", () => {
    const report = buildVerificationReport({
      playwright: { status: "ready", checks: ["not-an-object"] },
      lighthouse: { status: "passed", checks: [{ name: "score", passed: true }] },
      k6: { status: "passed", checks: [{ name: "latency", passed: true }] }
    });
    expect(report.status).toBe("failed");
    expect(report.checks.some(check => check.id === "playwright.invalid-check-0")).toBe(true);
  });
  it("fails when browser review is not ready even if individual checks appear green", () => {
    const report = buildVerificationReport({ playwright: { ...browser, status: "needs-attention" }, lighthouse, k6 });
    expect(report.status).toBe("failed");
  });
});
