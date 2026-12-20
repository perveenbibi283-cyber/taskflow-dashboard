import type { Priority } from "@/lib/tasks";
import { cn } from "@/lib/utils";

export const PRIORITY_LABEL: Record<Priority, string> = {
  high: "High",
  medium: "Medium",
  low: "Low",
};

const STYLES: Record<Priority, string> = {
  high: "bg-priority-high/8 text-priority-high ring-priority-high/20",
  medium: "bg-priority-medium/10 text-priority-medium ring-priority-medium/25",
  low: "bg-priority-low/8 text-priority-low ring-priority-low/20",
};

const DOT: Record<Priority, string> = {
  high: "bg-priority-high",
  medium: "bg-priority-medium",
  low: "bg-priority-low",
};

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset",
        STYLES[priority],
      )}
    >
      <span className={cn("size-1.5 rounded-full", DOT[priority])} />
      {PRIORITY_LABEL[priority]}
    </span>
  );
}
