import type { Task, TaskStatus } from "@template/contracts";

export function canTransitionTask(from: TaskStatus, to: TaskStatus): boolean {
  if (from === to) return true;
  if (from === "todo") return to === "in_progress";
  if (from === "in_progress") return to === "todo" || to === "done";
  return to === "in_progress";
}

export function transitionTask(task: Task, status: TaskStatus, now = new Date()): Task {
  if (!canTransitionTask(task.status, status)) {
    throw new Error(`Không thể chuyển công việc từ "${task.status}" sang "${status}"`);
  }
  return { ...task, status, updatedAt: now.toISOString() };
}

export function sortTasksByStatusThenUpdatedAt(tasks: readonly Task[]): Task[] {
  const rank: Record<TaskStatus, number> = { in_progress: 0, todo: 1, done: 2 };
  return [...tasks].sort((a, b) => rank[a.status] - rank[b.status] || b.updatedAt.localeCompare(a.updatedAt));
}
