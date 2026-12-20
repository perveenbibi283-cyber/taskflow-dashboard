import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Priority, Task, TaskInput } from "@/lib/tasks";
import { PRIORITY_LABEL } from "./PriorityBadge";

interface TaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The task being edited, or null when adding a new one. */
  task: Task | null;
  onSubmit: (input: TaskInput) => void;
}

const PRIORITIES: Priority[] = ["high", "medium", "low"];

export function TaskDialog({ open, onOpenChange, task, onSubmit }: TaskDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl border-border/70 p-6 shadow-lift sm:max-w-md sm:p-7">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-bold tracking-tight">{task ? "Edit task" : "Add task"}</DialogTitle>
          <DialogDescription>
            {task ? "Update the details of this task." : "What do you need to get done?"}
          </DialogDescription>
        </DialogHeader>
        {open && (
          <TaskForm
            key={task?.id ?? "new"}
            task={task}
            onCancel={() => onOpenChange(false)}
            onSubmit={onSubmit}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function TaskForm({
  task,
  onCancel,
  onSubmit,
}: {
  task: Task | null;
  onCancel: () => void;
  onSubmit: (input: TaskInput) => void;
}) {
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [priority, setPriority] = useState<Priority>(task?.priority ?? "medium");
  const [dueDate, setDueDate] = useState(task?.dueDate ?? "");
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError("Please give the task a title.");
      return;
    }
    onSubmit({ title: trimmed, description: description.trim(), priority, dueDate });
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4" noValidate>
      <div className="grid gap-2">
        <Label htmlFor="task-title">Title</Label>
        <Input
          id="task-title"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setError("");
          }}
          placeholder="e.g. Send the weekly report"
          maxLength={120}
          autoFocus
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "task-title-error" : undefined}
          className="h-11 rounded-xl"
        />
        {error && (
          <p id="task-title-error" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="task-description">Notes (optional)</Label>
        <Textarea
          id="task-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Add any details"
          maxLength={500}
          rows={3}
          className="rounded-xl"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="task-priority">Priority</Label>
          <Select value={priority} onValueChange={(v) => setPriority(v as Priority)}>
            <SelectTrigger id="task-priority" className="h-11 w-full rounded-xl">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              {PRIORITIES.map((p) => (
                <SelectItem key={p} value={p} className="rounded-lg">
                  {PRIORITY_LABEL[p]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="task-due">Due date (optional)</Label>
          <Input
            id="task-due"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="h-11 rounded-xl"
          />
        </div>
      </div>

      <DialogFooter className="mt-2 gap-2">
        <Button type="button" variant="ghost" className="h-11 rounded-xl" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" className="h-11 rounded-xl bg-linear-to-b from-primary-glow to-primary px-5 shadow-glow transition-all hover:brightness-110">
          {task ? "Save changes" : "Add task"}
        </Button>
      </DialogFooter>
    </form>
  );
}
