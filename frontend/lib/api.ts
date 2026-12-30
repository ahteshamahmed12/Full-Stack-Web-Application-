import "server-only";
import { z } from "zod";
import { env } from "./env";
import { getApiToken } from "./session";
import { taskSchema, type Task, type TaskInput } from "./tasks";

export class ApiError extends Error {
  constructor(readonly status: number) {
    super(`Task API responded with ${status}`);
    this.name = "ApiError";
  }
}

type Method = "GET" | "POST" | "PATCH" | "DELETE";

async function request(
  method: Method,
  path: string,
  body?: Partial<TaskInput> | { completed: boolean },
): Promise<Response> {
  const token = await getApiToken();
  const response = await fetch(new URL(path, env.API_URL), {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body && { "Content-Type": "application/json" }),
    },
    body: body && JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new ApiError(response.status);
  return response;
}

export async function listTasks(): Promise<Task[]> {
  const response = await request("GET", "/api/tasks");
  return z.array(taskSchema).parse(await response.json());
}

export async function createTask(input: TaskInput): Promise<void> {
  await request("POST", "/api/tasks", input);
}

export async function updateTask(
  id: string,
  changes: TaskInput | { completed: boolean },
): Promise<void> {
  await request("PATCH", `/api/tasks/${id}`, changes);
}

export async function deleteTask(id: string): Promise<void> {
  await request("DELETE", `/api/tasks/${id}`);
}
