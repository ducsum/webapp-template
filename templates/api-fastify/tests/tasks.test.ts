import { afterEach, describe, expect, it } from "vitest";
import type { CreateTaskInput, Task, UpdateTaskInput } from "@template/contracts";
import { createApp } from "../src/app";
import type { TaskRepository } from "../src/modules/tasks/task.repository";

class MemoryTaskRepository implements TaskRepository {
  items: Task[] = [];
  async list() { return [...this.items]; }
  async getById(id: string) { return this.items.find((item) => item.id === id) ?? null; }
  async create(input: CreateTaskInput) {
    const now = new Date().toISOString();
    const task: Task = {
      id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      title: input.title,
      description: input.description ?? "",
      status: "todo",
      createdAt: now,
      updatedAt: now,
    };
    this.items.push(task);
    return task;
  }
  async update(id: string, input: UpdateTaskInput) {
    const index = this.items.findIndex((item) => item.id === id);
    if (index < 0) return null;
    this.items[index] = { ...this.items[index], ...input, updatedAt: new Date().toISOString() };
    return this.items[index];
  }
}

describe("Task API", () => {
  let app: Awaited<ReturnType<typeof createApp>> | undefined;
  afterEach(async () => { await app?.close(); app = undefined; });

  async function start() {
    const repository = new MemoryTaskRepository();
    app = await createApp({ repository });
    return { app, repository };
  }

  it("creates and lists tasks using the shared contract", async () => {
    const { app: server } = await start();
    const created = await server.inject({
      method: "POST", url: "/api/v1/tasks",
      payload: { title: "  Hoàn thiện API  ", description: "Task mẫu" },
    });
    expect(created.statusCode).toBe(201);
    expect(created.json().title).toBe("Hoàn thiện API");

    const listed = await server.inject({ method: "GET", url: "/api/v1/tasks" });
    expect(listed.statusCode).toBe(200);
    expect(listed.json().items).toHaveLength(1);
  });

  it("rejects invalid input", async () => {
    const { app: server } = await start();
    const response = await server.inject({ method: "POST", url: "/api/v1/tasks", payload: { title: "  " } });
    expect(response.statusCode).toBe(400);
    expect(response.json().error.code).toBe("VALIDATION_ERROR");
  });

  it("enforces the shared task transition rule", async () => {
    const { app: server } = await start();
    const created = await server.inject({ method: "POST", url: "/api/v1/tasks", payload: { title: "Test" } });
    const id = created.json().id as string;

    const invalid = await server.inject({ method: "PATCH", url: `/api/v1/tasks/${id}`, payload: { status: "done" } });
    expect(invalid.statusCode).toBe(409);

    const started = await server.inject({ method: "PATCH", url: `/api/v1/tasks/${id}`, payload: { status: "in_progress" } });
    expect(started.statusCode).toBe(200);
    expect(started.json().status).toBe("in_progress");

    const completed = await server.inject({ method: "PATCH", url: `/api/v1/tasks/${id}`, payload: { status: "done" } });
    expect(completed.statusCode).toBe(200);
    expect(completed.json().status).toBe("done");
  });

  it("returns 404 for an unknown task", async () => {
    const { app: server } = await start();
    const response = await server.inject({
      method: "PATCH", url: "/api/v1/tasks/bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
      payload: { title: "Missing" },
    });
    expect(response.statusCode).toBe(404);
  });
});
