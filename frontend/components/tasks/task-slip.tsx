"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Task, TaskInput } from "@/lib/tasks";
import { DueDate } from "./due-date";
import { PAPER_CLASS, PRIORITY_LABEL } from "./paper";
import { TaskForm } from "./task-form";

type TaskSlipProps = {
  task: Task;
  /** True until the server has confirmed a new task. */
  saving: boolean;
  onComplete: () => void;
  onEdit: (input: TaskInput) => void;
  onDelete: () => void;
};

type Face = "front" | "editing" | "confirming-delete" | "pulled";

export function TaskSlip({
  task,
  saving,
  onComplete,
  onEdit,
  onDelete,
}: TaskSlipProps) {
  const [face, setFace] = useState<Face>("front");
  const [hasTurned, setHasTurned] = useState(false);

  function turnTo(next: Face) {
    setHasTurned(true);
    setFace(next);
  }

  if (face === "editing") {
    return (
      <div className="animate-turn">
        <TaskForm
          task={task}
          submitLabel="Save changes"
          onSubmit={(input) => {
            onEdit(input);
            turnTo("front");
          }}
          onCancel={() => turnTo("front")}
        />
      </div>
    );
  }

  const pulled = face === "pulled";
  const motion = pulled ? "animate-pull" : hasTurned ? "animate-turn" : "";

  return (
    <article
      className={`slip slip-lift flex min-h-56 flex-col px-5 pt-7 ${PAPER_CLASS[task.priority]} ${motion}`}
      onAnimationEnd={() => {
        if (pulled) onComplete();
      }}
    >
      <h3 className="type-slip text-2xl wrap-anywhere">{task.title}</h3>
      <p className="sr-only">{PRIORITY_LABEL[task.priority]}</p>
      {task.notes && (
        <p className="mt-2 line-clamp-5 wrap-anywhere whitespace-pre-line">
          {task.notes}
        </p>
      )}
      <div className="mt-auto pt-5">
        {task.due_date && <DueDate date={task.due_date} />}
        {face === "confirming-delete" ? (
          <div className="flex flex-wrap items-center gap-x-1 py-3">
            <p className="mr-2 font-semibold">Delete for good?</p>
            <Button variant="danger" autoFocus onClick={onDelete}>
              Delete
            </Button>
            <Button variant="plain" onClick={() => setFace("front")}>
              Keep
            </Button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-x-1 py-3">
            <Button
              className="mr-2"
              aria-label={`Spike it: ${task.title}`}
              disabled={saving || pulled}
              onClick={() => setFace("pulled")}
            >
              Spike it
            </Button>
            <Button
              variant="plain"
              aria-label={`Edit: ${task.title}`}
              disabled={saving || pulled}
              onClick={() => turnTo("editing")}
            >
              Edit
            </Button>
            <Button
              variant="plain"
              aria-label={`Delete: ${task.title}`}
              disabled={saving || pulled}
              onClick={() => setFace("confirming-delete")}
            >
              Delete
            </Button>
          </div>
        )}
      </div>
    </article>
  );
}
