import { z } from "zod";

export const PRIORITIES = ["low", "medium", "high"] as const;
export const prioritySchema = z.enum(PRIORITIES);
export type Priority = z.infer<typeof prioritySchema>;

export const TITLE_MAX = 200;
export const NOTES_MAX = 2000;

/** A task as the API returns it. */
export const taskSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  notes: z.string(),
  priority: prioritySchema,
  due_date: z.iso.date().nullable(),
  completed_at: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});
export type Task = z.infer<typeof taskSchema>;

/** The fields a person can fill in, for both new and edited tasks. */
export const taskInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Write what needs doing first.")
    .max(TITLE_MAX, `Keep the title under ${TITLE_MAX} characters.`),
  notes: z
    .string()
    .trim()
    .max(NOTES_MAX, `Keep notes under ${NOTES_MAX} characters.`),
  priority: prioritySchema,
  due_date: z.iso.date("Pick a valid date.").nullable(),
});
export type TaskInput = z.infer<typeof taskInputSchema>;

export function parseTaskForm(form: FormData) {
  return taskInputSchema.safeParse({
    title: form.get("title"),
    notes: form.get("notes") ?? "",
    priority: form.get("priority"),
    due_date: form.get("due_date") || null,
  });
}
