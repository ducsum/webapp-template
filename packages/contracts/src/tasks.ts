import { z } from "zod";

export const taskStatusSchema = z.enum(["todo", "in_progress", "done"]);
export type TaskStatus = z.infer<typeof taskStatusSchema>;

export const taskSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(160),
  description: z.string().max(2000).default(""),
  status: taskStatusSchema,
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});
export type Task = z.infer<typeof taskSchema>;

export const createTaskInputSchema = z.object({
  title: z.string().trim().min(1, "Tên công việc không được để trống").max(160),
  description: z.string().trim().max(2000).default(""),
});
export type CreateTaskInput = z.input<typeof createTaskInputSchema>;

export const updateTaskInputSchema = z.object({
  title: z.string().trim().min(1).max(160).optional(),
  description: z.string().trim().max(2000).optional(),
  status: taskStatusSchema.optional(),
}).refine((value) => Object.keys(value).length > 0, "Phải có ít nhất một trường cần cập nhật");
export type UpdateTaskInput = z.infer<typeof updateTaskInputSchema>;

export const taskListResponseSchema = z.object({ items: z.array(taskSchema) });
export type TaskListResponse = z.infer<typeof taskListResponseSchema>;
