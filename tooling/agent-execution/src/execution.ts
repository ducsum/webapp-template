import { createHash } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { runAgentTask, type AgentResult } from "./index.js";

export type TaskStatus = "pending" | "in_progress" | "completed" | "failed";
export interface PlannedTask {
  id: string;
  epicId: string;
  title: string;
  description: string;
  featureIds: string[];
  dependsOn: string[];
  acceptanceCriteria: string[];
  priority: "must-have" | "should-have" | "could-have";
  estimatedComplexity: "xs" | "s" | "m" | "l";
}
export interface ExecutionPlan {
  schemaVersion: 1;
  productName: string;
  summary: string;
  epics: Array<{ id: string; title: string; goal: string; featureIds: string[] }>;
  tasks: PlannedTask[];
  executionOrder: string[];
}
export interface TaskExecutionRecord {
  taskId: string;
  status: TaskStatus;
  attempts: number;
  startedAt?: string;
  completedAt?: string;
  summary?: string;
  acceptanceCriteria?: Array<{ criterion: string; status: "passed" | "failed"; evidence: string }>;
  error?: string;
}
export interface ExecutionState {
  schemaVersion: 1;
  planDigest: string;
  productName: string;
  createdAt: string;
  updatedAt: string;
  status: "running" | "completed" | "failed";
  tasks: TaskExecutionRecord[];
}
export interface ExecutePlanOptions {
  planPath: string;
  workspace: string;
  statePath?: string;
  resume?: boolean;
  maxAgentSteps?: number;
  executeTask?: (task: PlannedTask, taskFile: string) => Promise<AgentResult>;
  onProgress?: (record: TaskExecutionRecord, index: number, total: number) => void;
}
export interface ExecutePlanResult {
  state: ExecutionState;
  statePath: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
export function parseExecutionPlan(value: unknown): ExecutionPlan {
  if (!isRecord(value) || value.schemaVersion !== 1 || typeof value.productName !== "string" ||
      !Array.isArray(value.epics) || !Array.isArray(value.tasks) || !Array.isArray(value.executionOrder)) {
    throw new Error("Implementation Plan is invalid or has an unsupported schemaVersion.");
  }
  const tasks = value.tasks as unknown[];
  const taskIds = new Set<string>();
  for (const raw of tasks) {
    if (!isRecord(raw) || typeof raw.id !== "string" || !raw.id || typeof raw.title !== "string" ||
        typeof raw.description !== "string" || !Array.isArray(raw.dependsOn) ||
        !Array.isArray(raw.acceptanceCriteria) || raw.acceptanceCriteria.length === 0 ||
        !raw.acceptanceCriteria.every((item) => typeof item === "string" && item.trim().length > 0)) {
      throw new Error("Implementation Plan contains an invalid task or missing acceptance criteria.");
    }
    if (taskIds.has(raw.id)) throw new Error("Implementation Plan contains duplicate task IDs: " + raw.id);
    taskIds.add(raw.id);
  }
  const order = value.executionOrder as unknown[];
  if (order.length !== taskIds.size || order.some((id) => typeof id !== "string" || !taskIds.has(id)) ||
      new Set(order).size !== order.length) {
    throw new Error("Implementation Plan executionOrder must contain every task ID exactly once.");
  }
  const byId = new Map((tasks as PlannedTask[]).map((task) => [task.id, task]));
  const seen = new Set<string>();
  for (const id of order as string[]) {
    const task = byId.get(id)!;
    if (!task.dependsOn.every((dependency) => seen.has(dependency))) {
      throw new Error("Implementation Plan executionOrder violates dependencies for task " + id + ".");
    }
    seen.add(id);
  }
  return value as unknown as ExecutionPlan;
}

function digestPlan(plan: ExecutionPlan): string {
  return createHash("sha256").update(JSON.stringify(plan)).digest("hex");
}
async function persistState(path: string, state: ExecutionState): Promise<void> {
  state.updatedAt = new Date().toISOString();
  await mkdir(dirname(path), { recursive: true });
  const temporary = path + ".tmp";
  await writeFile(temporary, JSON.stringify(state, null, 2) + "\n", { flag: "w" });
  await rename(temporary, path);
}
function taskInstructions(plan: ExecutionPlan, task: PlannedTask): string {
  return [
    "# Implementation task: " + task.title,
    "",
    "Product: " + plan.productName,
    "Task ID: " + task.id,
    "Epic: " + task.epicId,
    "Priority: " + task.priority + " | Complexity: " + task.estimatedComplexity,
    "",
    "## Description",
    task.description,
    "",
    "## Feature traceability",
    task.featureIds.join(", "),
    "",
    "## Acceptance criteria",
    ...task.acceptanceCriteria.map((criterion, index) => (index + 1) + ". " + criterion),
    "",
    "## Execution rules",
    "- Implement only this task; do not start other tasks or change unrelated functionality.",
    "- Inspect repository instructions and existing architecture before editing.",
    "- Run the most relevant tests/typechecks and fix failures caused by this task.",
    "- Do not deploy, publish, push, or modify secrets.",
    "- If blocked, do not claim success.",
    "- Your final response MUST be one raw JSON object, without Markdown fences, with this exact shape:",
    '{"status":"completed","summary":"...","acceptanceCriteria":[{"criterion":"copy the exact criterion","status":"passed","evidence":"test or concrete evidence"}]} (If blocked, use status=blocked and explain the blocker.)',
    "- Include one result for every acceptance criterion, preserving its exact text. Use status=completed only when every criterion is passed."
  ].join("\n");
}
function parseTaskCompletion(summary: string, task: PlannedTask): {
  summary: string;
  acceptanceCriteria: NonNullable<TaskExecutionRecord["acceptanceCriteria"]>;
} {
  let parsed: unknown;
  try { parsed = JSON.parse(summary); }
  catch { throw new Error("Agent final response was not the required JSON completion report."); }
  if (!isRecord(parsed) || parsed.status !== "completed" || typeof parsed.summary !== "string" ||
      !Array.isArray(parsed.acceptanceCriteria)) {
    throw new Error("Agent did not report a completed task with structured acceptance results.");
  }
  const results = parsed.acceptanceCriteria as unknown[];
  if (results.length !== task.acceptanceCriteria.length) {
    throw new Error("Agent acceptance report does not cover every acceptance criterion.");
  }
  const normalized: NonNullable<TaskExecutionRecord["acceptanceCriteria"]> = results.map((item) => {
    if (!isRecord(item) || typeof item.criterion !== "string" ||
        (item.status !== "passed" && item.status !== "failed") || typeof item.evidence !== "string") {
      throw new Error("Agent acceptance report contains an invalid criterion result.");
    }
    return { criterion: item.criterion, status: item.status as "passed" | "failed", evidence: item.evidence };
  });
  for (const criterion of task.acceptanceCriteria) {
    const match = normalized.find((item) => item.criterion === criterion);
    if (!match) throw new Error("Agent acceptance report omitted criterion: " + criterion);
    if (match.status !== "passed" || !match.evidence.trim()) {
      throw new Error("Acceptance criterion failed or lacks evidence: " + criterion);
    }
  }
  return { summary: parsed.summary, acceptanceCriteria: normalized };
}

export async function executeImplementationPlan(options: ExecutePlanOptions): Promise<ExecutePlanResult> {
  const planPath = resolve(options.planPath);
  const workspace = resolve(options.workspace);
  await mkdir(workspace, { recursive: true });
  const plan = parseExecutionPlan(JSON.parse(await readFile(planPath, "utf8")) as unknown);
  const planDigest = digestPlan(plan);
  const statePath = resolve(options.statePath ?? resolve(workspace, ".factory-execution", "state.json"));
  let state: ExecutionState;
  try {
    const existing = JSON.parse(await readFile(statePath, "utf8")) as unknown;
    if (!options.resume) throw new Error("Execution state already exists. Pass --resume to continue it.");
    if (!isRecord(existing) || existing.schemaVersion !== 1 || existing.planDigest !== planDigest ||
        !Array.isArray(existing.tasks)) {
      throw new Error("Existing execution state does not match this Implementation Plan.");
    }
    state = existing as unknown as ExecutionState;
    if (state.tasks.length !== plan.tasks.length ||
        state.tasks.some((record) => !plan.tasks.some((task) => task.id === record.taskId))) {
      throw new Error("Existing execution state task set does not match this Implementation Plan.");
    }
    for (const record of state.tasks) {
      if (record.status === "in_progress") {
        record.status = "pending";
        delete record.startedAt;
        record.error = "Previous process stopped before the task completed; safe to retry.";
      }
      if (record.status === "failed") {
        record.status = "pending";
        delete record.error;
      }
    }
    state.status = "running";
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    if (options.resume) throw new Error("Cannot resume: execution state file does not exist.");
    state = {
      schemaVersion: 1, planDigest, productName: plan.productName,
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
      status: "running",
      tasks: plan.executionOrder.map((taskId) => ({ taskId, status: "pending", attempts: 0 }))
    };
  }
  await persistState(statePath, state);
  const taskById = new Map(plan.tasks.map((task) => [task.id, task]));
  const execute = options.executeTask ?? (async (task, taskFile) => runAgentTask({
    taskFile, workspace, maxSteps: options.maxAgentSteps,
    onStep: (step, message) => process.stdout.write("[agent " + task.id + " / " + step + "] " + message + "\\n")
  }));

  for (let index = 0; index < plan.executionOrder.length; index++) {
    const taskId = plan.executionOrder[index]!;
    const record = state.tasks.find((item) => item.taskId === taskId)!;
    if (record.status === "completed") continue;
    const task = taskById.get(taskId)!;
    const unmet = task.dependsOn.filter((dependency) =>
      state.tasks.find((item) => item.taskId === dependency)?.status !== "completed");
    if (unmet.length) {
      record.status = "failed";
      record.error = "Blocked by incomplete dependencies: " + unmet.join(", ");
      await persistState(statePath, state);
      options.onProgress?.(record, index + 1, plan.executionOrder.length);
      state.status = "failed";
      await persistState(statePath, state);
      throw new Error("Task " + taskId + " cannot run; dependencies are incomplete: " + unmet.join(", "));
    }
    record.status = "in_progress";
    record.attempts += 1;
    record.startedAt = new Date().toISOString();
    delete record.error;
    await persistState(statePath, state);
    options.onProgress?.(record, index + 1, plan.executionOrder.length);
    const taskDirectory = resolve(workspace, ".factory-execution", "tasks");
    const taskFile = resolve(taskDirectory, task.id + ".md");
    try {
      await mkdir(taskDirectory, { recursive: true });
      await writeFile(taskFile, taskInstructions(plan, task), "utf8");
      const result = await execute(task, taskFile);
      const completion = parseTaskCompletion(result.summary, task);
      record.status = "completed";
      record.completedAt = new Date().toISOString();
      record.summary = completion.summary;
      record.acceptanceCriteria = completion.acceptanceCriteria;
      delete record.error;
      await persistState(statePath, state);
      options.onProgress?.(record, index + 1, plan.executionOrder.length);
    } catch (error) {
      record.status = "failed";
      record.error = error instanceof Error ? error.message : String(error);
      await persistState(statePath, state);
      options.onProgress?.(record, index + 1, plan.executionOrder.length);
      state.status = "failed";
      await persistState(statePath, state);
      throw new Error("Execution stopped at task " + taskId + ": " + record.error);
    }
  }
  state.status = "completed";
  await persistState(statePath, state);
  return { state, statePath };
}
