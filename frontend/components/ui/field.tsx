import type { ComponentProps } from "react";

export const inputClass =
  "w-full border-b-2 border-ink/40 bg-white/40 px-2 py-2 text-ink hover:border-ink focus:border-ink";

type FieldProps = ComponentProps<"input"> & {
  id: string;
  label: string;
  hint?: string;
};

export function Field({ id, label, hint, ...props }: FieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-semibold">
        {label}
      </label>
      <input
        id={id}
        aria-describedby={hintId}
        className={inputClass}
        {...props}
      />
      {hint && (
        <p id={hintId} className="mt-1 text-sm text-ink-soft">
          {hint}
        </p>
      )}
    </div>
  );
}
