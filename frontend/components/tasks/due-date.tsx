"use client";

import { useToday } from "@/lib/browser";

const FORMAT = new Intl.DateTimeFormat("en", {
  weekday: "short",
  day: "numeric",
  month: "short",
  // Due dates have no time, so format them in the zone they are parsed in.
  timeZone: "UTC",
});

export function DueDate({ date }: { date: string }) {
  const today = useToday();
  const formatted = FORMAT.format(new Date(`${date}T00:00:00Z`));

  // Both are YYYY-MM-DD, so comparing text compares dates.
  if (today !== null && date < today) {
    return (
      <p className="inline-block -rotate-2 border-2 border-stamp px-2 py-0.5 font-bold text-stamp">
        Overdue, was {formatted}
      </p>
    );
  }
  return (
    <p className="font-semibold">
      {date === today ? "Due today" : `Due ${formatted}`}
    </p>
  );
}
