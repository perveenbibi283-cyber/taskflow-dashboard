export type Priority = "high" | "medium" | "low";
export type TaskFilter = "all" | "pending" | "completed";

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  /** ISO date (yyyy-MM-dd) or "" when the task has no due date. */
  dueDate: string;
  completed: boolean;
  createdAt: number;
}

export type TaskInput = Pick<Task, "title" | "description" | "priority" | "dueDate">;

export const FILTERS: readonly TaskFilter[] = ["all", "pending", "completed"];

export function parseFilter(value: unknown): TaskFilter {
  return value === "pending" || value === "completed" ? value : "all";
}

export function filterTasks(tasks: readonly Task[], filter: TaskFilter): Task[] {
  if (filter === "pending") return tasks.filter((t) => !t.completed);
  if (filter === "completed") return tasks.filter((t) => t.completed);
  return [...tasks];
}

const PRIORITY_RANK: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

/** Pending tasks first, then by priority (high first), then newest first. */
export function sortTasks(tasks: readonly Task[]): Task[] {
  return [...tasks].sort(
    (a, b) =>
      Number(a.completed) - Number(b.completed) ||
      PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] ||
      b.createdAt - a.createdAt,
  );
}

export interface TaskStats {
  total: number;
  pending: number;
  completed: number;
  /** Whole-number percentage of tasks completed; 0 when there are no tasks. */
  rate: number;
}

export function getStats(tasks: readonly Task[]): TaskStats {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  return {
    total,
    completed,
    pending: total - completed,
    rate: total === 0 ? 0 : Math.round((completed / total) * 100),
  };
}
