import { randomUUID } from "node:crypto";
import type { FastifyInstance } from "fastify";
import {
  createTaskInputSchema,
  taskListResponseSchema,
  taskSchema,
  updateTaskInputSchema,
} from "@template/contracts";
import { transitionTask } from "@template/domain";
import type { TaskRepository } from "./task.repository";

type RouteOptions = { repository: TaskRepository };

export async function registerTaskRoutes(app: FastifyInstance, options: RouteOptions) {
  app.get("/api/v1/tasks", async (_request, reply) => {
    const items = await options.repository.list();
    return reply.send(taskListResponseSchema.parse({ items }));
  });

  app.post<{ Body: unknown }>("/api/v1/tasks", async (request, reply) => {
    const parsed = createTaskInputSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({
        error: { code: "VALIDATION_ERROR", message: "Dữ liệu công việc không hợp lệ", details: parsed.error.issues },
      });
    }
    const created = await options.repository.create(parsed.data);
    return reply.code(201).send(taskSchema.parse(created));
  });

  app.patch<{ Params: { id: string }; Body: unknown }>("/api/v1/tasks/:id", async (request, reply) => {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(request.params.id)) {
      return reply.code(400).send({ error: { code: "INVALID_ID", message: "Mã công việc không hợp lệ" } });
    }
    const parsed = updateTaskInputSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({
        error: { code: "VALIDATION_ERROR", message: "Dữ liệu cập nhật không hợp lệ", details: parsed.error.issues },
      });
    }

    const existing = (await options.repository.list()).find((task) => task.id === request.params.id);
    if (!existing) {
      return reply.code(404).send({ error: { code: "TASK_NOT_FOUND", message: "Không tìm thấy công việc" } });
    }

    let statusUpdate = {};
    if (parsed.data.status) {
      try {
        const transitioned = transitionTask(existing, parsed.data.status);
        statusUpdate = { status: transitioned.status };
      } catch (error) {
        return reply.code(409).send({
          error: { code: "INVALID_STATUS_TRANSITION", message: error instanceof Error ? error.message : "Trạng thái không hợp lệ" },
        });
      }
    }

    const updated = await options.repository.update(request.params.id, { ...parsed.data, ...statusUpdate });
    if (!updated) {
      return reply.code(404).send({ error: { code: "TASK_NOT_FOUND", message: "Không tìm thấy công việc" } });
    }
    return reply.send(taskSchema.parse(updated));
  });
}
