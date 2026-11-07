import cors from "@fastify/cors";
import Fastify, { type FastifyServerOptions } from "fastify";
import type { TaskRepository } from "./modules/tasks/task.repository";
import { registerTaskRoutes } from "./modules/tasks/task.routes";

type AppOptions = {
  repository: TaskRepository;
  corsOrigins?: string[];
  logger?: FastifyServerOptions["logger"];
};

export async function createApp(options: AppOptions) {
  const app = Fastify({ logger: options.logger ?? false });
  await app.register(cors, {
    origin: options.corsOrigins?.length ? options.corsOrigins : false,
    methods: ["GET", "POST", "PATCH", "OPTIONS"],
  });

  app.get("/health", async () => ({ status: "ok" }));
  await registerTaskRoutes(app, { repository: options.repository });

  app.setErrorHandler((error, _request, reply) => {
    app.log.error(error);
    return reply.code(500).send({
      error: { code: "INTERNAL_SERVER_ERROR", message: "Đã xảy ra lỗi máy chủ" },
    });
  });

  return app;
}
