import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { executeImplementationPlan, parseExecutionPlan, type PlannedTask } from "./execution.js";

const plan = {
  schemaVersion: 1 as const,
  productName: "Sample App",
  summary: "Build a sample workflow.",
  epics: [{ id: "foundation", title: "Foundation", goal: "Build foundation.", featureIds: ["auth"] }],
  tasks: [
    { id: "auth-api", epicId: "foundation", title: "Auth API", description: "Implement auth API.", featureIds: ["auth"], dependsOn: [], acceptanceCriteria: ["Users can sign in."], priority: "must-have" as const, estimatedComplexity: "m" as const },
    { id: "auth-ui", epicId: "foundation", title: "Auth UI", description: "Implement auth UI.", featureIds: ["auth"], dependsOn: ["auth-api"], acceptanceCriteria: ["Users can sign out."], priority: "must-have" as const, estimatedComplexity: "s" as const }
  ],
  executionOrder: ["auth-api", "auth-ui"]
};
const directories: string[] = [];
afterEach(async () => { await Promise.all(directories.splice(0).map((path) => rm(path, { recursive: true, force: true }))); });
async function fixture() {
  const root = await mkdtemp(join(tmpdir(), "agent-execution-"));
  directories.push(root);
  const planPath = join(root, "implementation-plan.json");
  await writeFile(planPath, JSON.stringify(plan));
  return { root, planPath, workspace: join(root, "workspace") };
}
const success = (criterion: string) => ({
  steps: 1, toolCalls: 1,
  summary: JSON.stringify({ status: "completed", summary: "Implemented and verified.", acceptanceCriteria: [{ criterion, status: "passed", evidence: "Relevant automated test passed." }] })
});

describe("parseExecutionPlan", () => {
  it("rejects an execution order that violates dependencies", () => {
    expect(() => parseExecutionPlan({ ...plan, executionOrder: ["auth-ui", "auth-api"] })).toThrow("violates dependencies");
  });
  it("rejects plans with missing acceptance criteria", () => {
    const invalid = structuredClone(plan);
    (invalid.tasks[0] as { acceptanceCriteria: string[] }).acceptanceCriteria = [];
    expect(() => parseExecutionPlan(invalid)).toThrow("missing acceptance criteria");
  });
});

describe("executeImplementationPlan", () => {
  it("executes tasks in order, persists progress and records acceptance evidence", async () => {
    const f = await fixture();
    const seen: string[] = [];
    const result = await executeImplementationPlan({
      ...f,
      executeTask: async (task) => { seen.push(task.id); return success(task.acceptanceCriteria[0]!); }
    });
    expect(seen).toEqual(["auth-api", "auth-ui"]);
    expect(result.state.status).toBe("completed");
    expect(result.state.tasks.every((task) => task.status === "completed")).toBe(true);
    const persisted = JSON.parse(await readFile(result.statePath, "utf8"));
    expect(persisted.tasks[0].acceptanceCriteria[0].evidence).toContain("test passed");
  });
  it("stops on failure and resumes without rerunning completed tasks", async () => {
    const f = await fixture();
    let attempts = 0;
    const executor = async (task: PlannedTask) => {
      attempts++;
      if (task.id === "auth-ui" && attempts === 2) throw new Error("simulated failure");
      return success(task.acceptanceCriteria[0]!);
    };
    await expect(executeImplementationPlan({ ...f, executeTask: executor })).rejects.toThrow("simulated failure");
    expect(attempts).toBe(2);
    const resumed = await executeImplementationPlan({ ...f, resume: true, executeTask: executor });
    expect(resumed.state.status).toBe("completed");
    expect(attempts).toBe(3);
    expect(resumed.state.tasks[0].attempts).toBe(1);
    expect(resumed.state.tasks[1].attempts).toBe(2);
  });
  it("rejects a completion report that omits acceptance evidence", async () => {
    const f = await fixture();
    await expect(executeImplementationPlan({
      ...f,
      executeTask: async () => ({ steps: 1, toolCalls: 0, summary: "Done!" })
    })).rejects.toThrow("required JSON completion report");
  });
  it("refuses to reuse state for a different plan", async () => {
    const f = await fixture();
    await executeImplementationPlan({ ...f, executeTask: async (task) => success(task.acceptanceCriteria[0]!) });
    const changedPlan = { ...plan, summary: "Changed plan." };
    await writeFile(f.planPath, JSON.stringify(changedPlan));
    await expect(executeImplementationPlan({ ...f, resume: true, executeTask: async (task) => success(task.acceptanceCriteria[0]!) }))
      .rejects.toThrow("does not match this Implementation Plan");
  });
});
