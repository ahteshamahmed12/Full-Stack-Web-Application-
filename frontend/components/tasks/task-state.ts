import type { Priority, Task, TaskInput } from "@/lib/tasks";

export type TaskChange =
  | { type: "add"; task: Task }
  | { type: "edit"; id: string; input: TaskInput }
  | { type: "complete"; id: string; at: string }
  | { type: "reopen"; id: string }
  | { type: "delete"; id: string };

/** Predicts the result of a change so the page can show it before the API replies. */
export function applyChange(tasks: Task[], change: TaskChange): Task[] {
  switch (change.type) {
    case "add":
      return [change.task, ...tasks];
    case "edit":
      return tasks.map((task) =>
        task.id === change.id ? { ...task, ...change.input } : task,
      );
    case "complete":
      return tasks.map((task) =>
        task.id === change.id ? { ...task, completed_at: change.at } : task,
      );
    case "reopen":
      return tasks.map((task) =>
        task.id === change.id ? { ...task, completed_at: null } : task,
      );
    case "delete":
      return tasks.filter((task) => task.id !== change.id);
  }
}

const URGENCY: Record<Priority, number> = { high: 0, medium: 1, low: 2 };
const NO_DUE_DATE = "9999-12-31";

export const SORTS = {
  urgency: "Most urgent",
  due: "Due soonest",
  newest: "Newest",
} as const;
export type Sort = keyof typeof SORTS;

function byDue(a: Task, b: Task): number {
  return (a.due_date ?? NO_DUE_DATE).localeCompare(b.due_date ?? NO_DUE_DATE);
}

function byUrgency(a: Task, b: Task): number {
  return URGENCY[a.priority] - URGENCY[b.priority];
}

const COMPARE: Record<Sort, (a: Task, b: Task) => number> = {
  urgency: (a, b) => byUrgency(a, b) || byDue(a, b),
  due: (a, b) => byDue(a, b) || byUrgency(a, b),
  newest: (a, b) => b.created_at.localeCompare(a.created_at),
};

export function splitTasks(tasks: readonly Task[], sort: Sort) {
  return {
    open: tasks
      .filter((task) => task.completed_at === null)
      .toSorted(COMPARE[sort]),
    /** Oldest first, the order slips went onto the spindle. */
    done: tasks
      .filter((task) => task.completed_at !== null)
      .toSorted((a, b) =>
        (a.completed_at ?? "").localeCompare(b.completed_at ?? ""),
      ),
  };
}
