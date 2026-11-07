import { describe, expect, it } from "vitest";
import type { Task } from "@template/contracts";
import { canTransitionTask, sortTasksByStatusThenUpdatedAt, transitionTask } from "./tasks";

const task: Task = {
  id: "task-1", title: "Viết báo cáo", description: "", status: "todo",
  createdAt: "2026-11-07T00:00:00.000Z", updatedAt: "2026-11-07T00:00:00.000Z",
};

describe("task domain rules", () => {
  it("allows valid progress and reopening", () => {
    expect(canTransitionTask("todo", "in_progress")).toBe(true);
    expect(canTransitionTask("in_progress", "done")).toBe(true);
    expect(canTransitionTask("done", "in_progress")).toBe(true);
  });
  it("rejects skipping directly from todo to done", () => {
    expect(canTransitionTask("todo", "done")).toBe(false);
    expect(() => transitionTask(task, "done")).toThrow();
  });
  it("updates status and timestamp immutably", () => {
    const updated = transitionTask(task, "in_progress", new Date("2026-11-07T08:00:00.000Z"));
    expect(updated.updatedAt).toBe("2026-11-07T08:00:00.000Z");
    expect(task.status).toBe("todo");
  });
  it("sorts active work before completed work", () => {
    const done = { ...task, id: "done", status: "done" as const };
    const active = { ...task, id: "active", status: "in_progress" as const };
    expect(sortTasksByStatusThenUpdatedAt([done, task, active]).map((item) => item.id)).toEqual(["active", "task-1", "done"]);
  });
});
