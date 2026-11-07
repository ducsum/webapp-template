import { afterAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { createDatabase } from "../src/db/client";
import { tasks } from "../src/db/schema";
import { PostgresTaskRepository } from "../src/modules/tasks/postgres-task.repository";

const databaseUrl = process.env.DATABASE_URL;
const integration = describe.skipIf(!databaseUrl);

integration("PostgreSQL Task repository", () => {
  const database = createDatabase(databaseUrl!);
  const repository = new PostgresTaskRepository(database.db);

  afterAll(async () => { await database.close(); });

  it("persists a task and reads back an update", async () => {
    const created = await repository.create({
      title: `Postgres integration ${Date.now()}`,
      description: "Persisted through Drizzle",
    });

    try {
      expect(created.id).toMatch(/^[0-9a-f-]{36}$/i);
      expect(created.status).toBe("todo");

      const updated = await repository.update(created.id, { status: "in_progress" });
      expect(updated?.status).toBe("in_progress");

      const fetched = await repository.getById(created.id);
      expect(fetched?.title).toBe(created.title);
      expect(fetched?.status).toBe("in_progress");
    } finally {
      await database.db.delete(tasks).where(eq(tasks.id, created.id));
    }
  });
});
