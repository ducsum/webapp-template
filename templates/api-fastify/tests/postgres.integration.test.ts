import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { createApp } from "../src/app";
import { createDatabase } from "../src/db/client";
import { tasks } from "../src/db/schema";
import { PostgresTaskRepository } from "../src/modules/tasks/postgres-task.repository";

const databaseUrl = process.env.DATABASE_URL;

describe.skipIf(!databaseUrl)("Fastify + PostgreSQL Task vertical slice", () => {
  const database = createDatabase(databaseUrl!);
  const repository = new PostgresTaskRepository(database.db);
  let app: Awaited<ReturnType<typeof createApp>>;

  beforeAll(async () => {
    app = await createApp({ repository });
  });

  afterAll(async () => {
    await app.close();
    await database.close();
  });

  it("creates, lists and transitions a persisted task through the HTTP API", async () => {
    const createdResponse = await app.inject({
      method: "POST",
      url: "/api/v1/tasks",
      payload: { title: `E2E task ${Date.now()}`, description: "Fastify to PostgreSQL" },
    });
    expect(createdResponse.statusCode).toBe(201);
    const created = createdResponse.json();

    try {
      expect(created.id).toMatch(/^[0-9a-f-]{36}$/i);
      expect(created.status).toBe("todo");

      const listResponse = await app.inject({ method: "GET", url: "/api/v1/tasks" });
      expect(listResponse.statusCode).toBe(200);
      expect(listResponse.json().items.some((item: { id: string }) => item.id === created.id)).toBe(true);

      const startedResponse = await app.inject({
        method: "PATCH",
        url: `/api/v1/tasks/${created.id}`,
        payload: { status: "in_progress" },
      });
      expect(startedResponse.statusCode).toBe(200);
      expect(startedResponse.json().status).toBe("in_progress");

      const completedResponse = await app.inject({
        method: "PATCH",
        url: `/api/v1/tasks/${created.id}`,
        payload: { status: "done" },
      });
      expect(completedResponse.statusCode).toBe(200);
      expect(completedResponse.json().status).toBe("done");
    } finally {
      await database.db.delete(tasks).where(eq(tasks.id, created.id));
    }
  });
});
