"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import * as api from "@/lib/api";
import { requireUser } from "@/lib/session";
import { taskInputSchema, type TaskInput } from "@/lib/tasks";

export type ActionResult = { ok: true } | { ok: false; error: string };

const idSchema = z.uuid();

/** Run a change, then re-render the page with what the API now holds. */
async function mutate(
  change: () => Promise<void>,
  failure: string,
): Promise<ActionResult> {
  // Outside the try block: redirect() works by throwing.
  await requireUser();
  try {
    await change();
  } catch (error) {
    if (error instanceof api.ApiError && error.status === 404) {
      refresh();
      return { ok: false, error: "That task no longer exists." };
    }
    console.error(failure, error);
    return { ok: false, error: failure };
  }
  refresh();
  return { ok: true };
}

export async function createTask(input: TaskInput): Promise<ActionResult> {
  return mutate(
    () => api.createTask(taskInputSchema.parse(input)),
    "The task wasn't added. Check your connection and try again.",
  );
}

export async function editTask(
  id: string,
  input: TaskInput,
): Promise<ActionResult> {
  return mutate(
    () => api.updateTask(idSchema.parse(id), taskInputSchema.parse(input)),
    "Your changes weren't saved. Check your connection and try again.",
  );
}

export async function setTaskCompleted(
  id: string,
  completed: boolean,
): Promise<ActionResult> {
  return mutate(
    () =>
      api.updateTask(idSchema.parse(id), {
        completed: z.boolean().parse(completed),
      }),
    "The task wasn't updated. Check your connection and try again.",
  );
}

export async function deleteTask(id: string): Promise<ActionResult> {
  return mutate(
    () => api.deleteTask(idSchema.parse(id)),
    "The task wasn't deleted. Check your connection and try again.",
  );
}
