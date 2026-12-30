"use client";

import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { inputClass } from "@/components/ui/field";
import {
  NOTES_MAX,
  PRIORITIES,
  TITLE_MAX,
  parseTaskForm,
  type Priority,
  type Task,
  type TaskInput,
} from "@/lib/tasks";
import { PAPER_CLASS, PRIORITY_LABEL } from "./paper";

type TaskFormProps = {
  task?: Task;
  submitLabel: string;
  onSubmit: (input: TaskInput) => void;
  onCancel?: () => void;
};

/** A blank slip for new tasks, or the back of an existing one when editing. */
export function TaskForm({
  task,
  submitLabel,
  onSubmit,
  onCancel,
}: TaskFormProps) {
  const id = useId();
  const [priority, setPriority] = useState<Priority>(task?.priority ?? "medium");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const result = parseTaskForm(new FormData(form));
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Check the form.");
      return;
    }
    setError(null);
    onSubmit(result.data);
    if (!task) {
      form.reset();
      setPriority("medium");
      form.querySelector<HTMLInputElement>("[name=title]")?.focus();
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`slip space-y-4 px-5 pt-6 transition-colors ${PAPER_CLASS[priority]}`}
    >
      <div>
        <label htmlFor={`${id}-title`} className="mb-1 block font-semibold">
          What needs doing?
        </label>
        <input
          id={`${id}-title`}
          name="title"
          required
          maxLength={TITLE_MAX}
          autoComplete="off"
          autoFocus={task !== undefined}
          defaultValue={task?.title}
          className={`${inputClass} type-slip text-xl`}
        />
      </div>

      <div>
        <label htmlFor={`${id}-notes`} className="mb-1 block font-semibold">
          Notes
        </label>
        <textarea
          id={`${id}-notes`}
          name="notes"
          rows={2}
          maxLength={NOTES_MAX}
          defaultValue={task?.notes}
          className={`${inputClass} field-sizing-content max-h-60 min-h-16 resize-none`}
        />
      </div>

      <div className="flex flex-wrap items-end gap-x-8 gap-y-4">
        <fieldset>
          <legend className="mb-1 font-semibold">Paper</legend>
          <div className="flex flex-wrap gap-2">
            {PRIORITIES.map((option) => (
              <label
                key={option}
                className={`flex min-h-11 cursor-pointer items-center border-2 border-ink/30 px-3 transition hover:-translate-y-0.5 hover:border-ink has-checked:border-ink has-checked:font-bold has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink ${PAPER_CLASS[option]}`}
              >
                <input
                  type="radio"
                  name="priority"
                  value={option}
                  checked={priority === option}
                  onChange={() => setPriority(option)}
                  className="sr-only"
                />
                {PRIORITY_LABEL[option]}
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <label htmlFor={`${id}-due`} className="mb-1 block font-semibold">
            Due
          </label>
          <input
            id={`${id}-due`}
            name="due_date"
            type="date"
            defaultValue={task?.due_date ?? undefined}
            className={`${inputClass} min-h-11`}
          />
        </div>
      </div>

      <p role="alert" className="font-semibold text-stamp empty:hidden">
        {error}
      </p>
      <div className="flex gap-3 pb-6">
        <Button type="submit">{submitLabel}</Button>
        {onCancel && (
          <Button variant="plain" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
