import "dotenv/config";
import { createApp } from "./app";
import { loadEnv } from "./config/env";
import { createDatabase } from "./db/client";
import { PostgresTaskRepository } from "./modules/tasks/postgres-task.repository";

const env = loadEnv();
const database = createDatabase(env.DATABASE_URL);
const repository = new PostgresTaskRepository(database.db);
const app = await createApp({
  repository,
  corsOrigins: env.corsOrigins,
  logger: env.NODE_ENV !== "test",
});

const shutdown = async (signal: string) => {
  app.log.info(`Received ${signal}; shutting down`);
  await app.close();
  await database.close();
  process.exit(0);
};

process.once("SIGINT", () => void shutdown("SIGINT"));
process.once("SIGTERM", () => void shutdown("SIGTERM"));

try {
  await app.listen({ host: env.HOST, port: env.PORT });
} catch (error) {
  app.log.error(error);
  await database.close();
  process.exit(1);
}
