import type { Priority } from "@/lib/tasks";

export const PAPER_CLASS: Record<Priority, string> = {
  low: "bg-slip-low",
  medium: "bg-slip-medium",
  high: "bg-slip-high",
};

export const PRIORITY_LABEL: Record<Priority, string> = {
  low: "Whenever",
  medium: "Soon",
  high: "Urgent",
};
