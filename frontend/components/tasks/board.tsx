"use client";

import { startTransition, useOptimistic, useState } from "react";
import {
  createTask,
  deleteTask,
  editTask,
  setTaskCompleted,
  type ActionResult,
} from "@/app/tasks/actions";
import { Spindle } from "@/components/spindle/spindle";
import { Button } from "@/components/ui/button";
import type { Task, TaskInput } from "@/lib/tasks";
import { TaskForm } from "./task-form";
import { TaskSlip } from "./task-slip";
import {
  SORTS,
  applyChange,
  splitTasks,
  type Sort,
  type TaskChange,
} from "./task-state";

const CONNECTION_ERROR =
  "Couldn't reach the server. Check your connection and try again.";

export function Board({ tasks: savedTasks }: { tasks: Task[] }) {
  const [tasks, applyOptimistic] = useOptimistic(savedTasks, applyChange);
  const [error, setError] = useState<string | null>(null);
  const [sort, setSort] = useState<Sort>("urgency");
  const { open, done } = splitTasks(tasks, sort);
  const savedIds = new Set(savedTasks.map((task) => task.id));

  function run(change: TaskChange, action: () => Promise<ActionResult>) {
    setError(null);
    startTransition(async () => {
      applyOptimistic(change);
      const result = await action().catch(
        (): ActionResult => ({ ok: false, error: CONNECTION_ERROR }),
      );
      if (!result.ok) startTransition(() => setError(result.error));
    });
  }

  function add(input: TaskInput) {
    const now = new Date().toISOString();
    const task: Task = {
      ...input,
      id: crypto.randomUUID(),
      completed_at: null,
      created_at: now,
      updated_at: now,
    };
    run({ type: "add", task }, () => createTask(input));
  }

  return (
    <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <section aria-labelledby="open-heading">
        <div className="mb-10">
          <div className="rail h-3.5 rounded-sm" />
          <div className="slip-holder mx-3 max-w-2xl">
            <TaskForm submitLabel="Hang it up" onSubmit={add} />
          </div>
        </div>

        <p
          role="alert"
          className="mb-6 border-2 border-stamp bg-slip-low px-4 py-3 font-semibold text-stamp empty:hidden"
        >
          {error}
        </p>

        <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
          <h2 id="open-heading" className="type-poster text-4xl">
            {open.length === 0 ? "Nothing on the rail" : `${open.length} to do`}
          </h2>
          {open.length > 1 && (
            <label className="flex items-center gap-2">
              Sort by
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as Sort)}
                className="min-h-11 border-b-2 border-ink/40 bg-transparent font-semibold hover:border-ink"
              >
                {Object.entries(SORTS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        {open.length === 0 ? (
          <>
            <div className="rail h-3.5 rounded-sm" />
            <p className="px-3 pt-5">
              {done.length === 0
                ? "Fill in the slip above to hang up your first task."
                : "Everything is on the spindle. Add another when something comes up."}
            </p>
          </>
        ) : (
          <ul className="grid gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
            {open.map((task) => (
              <li key={task.id}>
                <div className="rail h-3.5" />
                <div className="slip-holder mx-2">
                  <TaskSlip
                    task={task}
                    saving={!savedIds.has(task.id)}
                    onComplete={() =>
                      run(
                        {
                          type: "complete",
                          id: task.id,
                          at: new Date().toISOString(),
                        },
                        () => setTaskCompleted(task.id, true),
                      )
                    }
                    onEdit={(input) =>
                      run({ type: "edit", id: task.id, input }, () =>
                        editTask(task.id, input),
                      )
                    }
                    onDelete={() =>
                      run({ type: "delete", id: task.id }, () =>
                        deleteTask(task.id),
                      )
                    }
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <aside
        aria-labelledby="done-heading"
        className="lg:sticky lg:top-6 lg:self-start"
      >
        <Spindle slips={done} className="h-80 lg:h-96" />
        <h2 id="done-heading" className="type-poster text-4xl">
          {done.length} done
        </h2>
        {done.length > 0 && (
          <ul className="mt-3 max-h-72 overflow-y-auto">
            {done.toReversed().map((task) => (
              <li
                key={task.id}
                className="flex items-center justify-between gap-3 border-b border-ink/20"
              >
                <span className="min-w-0 truncate">{task.title}</span>
                <Button
                  variant="plain"
                  aria-label={`Put back: ${task.title}`}
                  className="shrink-0"
                  onClick={() =>
                    run({ type: "reopen", id: task.id }, () =>
                      setTaskCompleted(task.id, false),
                    )
                  }
                >
                  Put back
                </Button>
              </li>
            ))}
          </ul>
        )}
      </aside>
    </div>
  );
}
