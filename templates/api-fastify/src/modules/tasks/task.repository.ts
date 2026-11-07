import type { CreateTaskInput, Task, UpdateTaskInput } from "@template/contracts";

export interface TaskRepository {
  list(): Promise<Task[]>;
  create(input: CreateTaskInput): Promise<Task>;
  update(id: string, input: UpdateTaskInput): Promise<Task | null>;
}
