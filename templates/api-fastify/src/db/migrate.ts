import "dotenv/config";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { createDatabase } from "./client";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL is required");

const database = createDatabase(databaseUrl);
try {
  await migrate(database.db, { migrationsFolder: "./drizzle" });
  console.info("Database migrations applied.");
} finally {
  await database.close();
}
