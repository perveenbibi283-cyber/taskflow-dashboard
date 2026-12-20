import { format, isBefore, parseISO, startOfDay } from "date-fns";
import { CalendarDays, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import type { Task } from "@/lib/tasks";
import { cn } from "@/lib/utils";
import { PriorityBadge } from "./PriorityBadge";

interface TaskCardProps {
  task: Task;
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskCard({ task, onToggle, onEdit, onDelete }: TaskCardProps) {
  const due = task.dueDate ? parseISO(task.dueDate) : null;
  const overdue = due !== null && !task.completed && isBefore(due, startOfDay(new Date()));

  return (
    <li
      className={cn(
        "group grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-3 rounded-2xl border border-border bg-card p-4 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-lift sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:p-5",
        task.completed && "bg-muted/50",
      )}
    >
      <Checkbox
        checked={task.completed}
        onCheckedChange={() => onToggle(task.id)}
        aria-label={task.completed ? `Mark "${task.title}" as pending` : `Mark "${task.title}" as completed`}
        className="mt-0.5 size-5.5 rounded-full border-2 border-input data-[state=checked]:border-primary"
      />

      <div className="min-w-0">
        <h3
          className={cn(
            "text-[15px] leading-snug font-semibold break-words text-foreground",
            task.completed && "text-muted-foreground line-through",
          )}
        >
          {task.title}
        </h3>
        {task.description && (
          <p className="mt-1 text-sm break-words text-muted-foreground">{task.description}</p>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <PriorityBadge priority={task.priority} />
          {due && (
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground",
                overdue && "bg-destructive/10 text-destructive",
              )}
            >
              <CalendarDays className="size-3.5" aria-hidden="true" />
              {overdue ? "Overdue · " : ""}
              {format(due, "MMM d, yyyy")}
            </span>
          )}
        </div>
      </div>

      <div className="col-span-2 flex justify-end gap-1 sm:col-span-1 sm:items-start">
        <Button
          variant="ghost"
          size="icon"
          className="size-9 rounded-xl text-muted-foreground hover:text-accent-foreground"
          onClick={() => onEdit(task)}
          aria-label={`Edit "${task.title}"`}
        >
          <Pencil className="size-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="size-9 rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
          onClick={() => onDelete(task)}
          aria-label={`Delete "${task.title}"`}
        >
          <Trash2 className="size-4" />
        </Button>
      </div>
    </li>
  );
}
