import { asc, desc, eq } from "drizzle-orm";
import type { CreateTaskInput, Task, UpdateTaskInput } from "@template/contracts";
import type { Database } from "../../db/client";
import { tasks } from "../../db/schema";
import type { TaskRepository } from "./task.repository";

function toTask(row: typeof tasks.$inferSelect): Task {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export class PostgresTaskRepository implements TaskRepository {
  constructor(private readonly db: Database) {}

  async list(): Promise<Task[]> {
    const rows = await this.db.select().from(tasks)
      .orderBy(asc(tasks.status), desc(tasks.updatedAt));
    return rows.map(toTask);
  }

  async getById(id: string): Promise<Task | null> {
    const [row] = await this.db.select().from(tasks).where(eq(tasks.id, id)).limit(1);
    return row ? toTask(row) : null;
  }

  async create(input: CreateTaskInput): Promise<Task> {
    const [row] = await this.db.insert(tasks).values({
      title: input.title,
      description: input.description ?? "",
    }).returning();
    return toTask(row);
  }

  async update(id: string, input: UpdateTaskInput): Promise<Task | null> {
    const [row] = await this.db.update(tasks).set({
      ...input,
      updatedAt: new Date(),
    }).where(eq(tasks.id, id)).returning();
    return row ? toTask(row) : null;
  }
}
