import Link from "next/link";

export function Wordmark() {
  return (
    <Link
      href="/"
      className="type-poster inline-flex items-center gap-2 text-3xl"
    >
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden="true">
        <path d="M16 1l1.3 5v21h-2.6V6z" className="fill-ink" />
        <path d="M4 13l24-2v4L4 17z" className="fill-slip-high" />
        <path d="M3 18l25 1v4L3 22z" className="fill-slip-medium" />
        <path d="M7 27h18v4H7z" className="fill-ink" />
      </svg>
      Spindle
    </Link>
  );
}
