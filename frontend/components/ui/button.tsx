import type { ComponentProps } from "react";

const VARIANTS = {
  primary:
    "px-5 bg-ink text-white shadow-[0_4px_0_#0d1433] hover:-translate-y-0.5 hover:shadow-[0_6px_0_#0d1433] active:translate-y-1 active:shadow-none",
  plain:
    "px-2.5 text-ink underline decoration-2 underline-offset-4 hover:bg-ink/10",
  danger:
    "px-2.5 text-stamp underline decoration-2 underline-offset-4 hover:bg-stamp/10",
} as const;

export type ButtonVariant = keyof typeof VARIANTS;

export function buttonClass(variant: ButtonVariant = "primary"): string {
  return `inline-flex min-h-11 items-center justify-center rounded-[3px] font-semibold whitespace-nowrap transition disabled:pointer-events-none disabled:opacity-50 ${VARIANTS[variant]}`;
}

type ButtonProps = ComponentProps<"button"> & { variant?: ButtonVariant };

export function Button({
  variant,
  type = "button",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`${buttonClass(variant)} ${className}`}
      {...props}
    />
  );
}
