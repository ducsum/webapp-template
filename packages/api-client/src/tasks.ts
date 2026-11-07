import {
  createTaskInputSchema, taskListResponseSchema, taskSchema, updateTaskInputSchema,
  type CreateTaskInput, type Task, type UpdateTaskInput,
} from "@template/contracts";

export type ApiClientOptions = {
  baseUrl: string;
  getAccessToken?: () => Promise<string | null>;
  fetcher?: typeof fetch;
};

export class ApiError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
    this.name = "ApiError";
  }
}

export function createTaskApiClient(options: ApiClientOptions) {
  const fetcher = options.fetcher ?? fetch;
  async function request<T>(path: string, init?: RequestInit, parse?: (value: unknown) => T): Promise<T> {
    const token = await options.getAccessToken?.();
    const response = await fetcher(new URL(path, options.baseUrl), {
      ...init,
      headers: {
        Accept: "application/json",
        ...(init?.body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...init?.headers,
      },
    });
    if (!response.ok) {
      const message = await response.text().catch(() => response.statusText);
      throw new ApiError(response.status, message || response.statusText);
    }
    const payload: unknown = await response.json();
    return parse ? parse(payload) : payload as T;
  }
  return {
    list(): Promise<Task[]> {
      return request("/api/v1/tasks", { method: "GET" }, (value) => taskListResponseSchema.parse(value).items);
    },
    create(input: CreateTaskInput): Promise<Task> {
      return request("/api/v1/tasks", { method: "POST", body: JSON.stringify(createTaskInputSchema.parse(input)) }, (value) => taskSchema.parse(value));
    },
    update(id: string, input: UpdateTaskInput): Promise<Task> {
      return request(`/api/v1/tasks/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(updateTaskInputSchema.parse(input)) }, (value) => taskSchema.parse(value));
    },
  };
}
