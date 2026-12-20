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
  /** When the task was last marked completed; absent on pending tasks and on tasks saved before scores existed. */
  completedAt?: number;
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

/** Flips a task between pending and completed, recording when it was completed. */
export function toggleCompleted(task: Task, now: number): Task {
  const { completedAt: _dropped, ...rest } = task;
  return task.completed ? { ...rest, completed: false } : { ...rest, completed: true, completedAt: now };
}

export interface DayScore {
  /** 0-100: whole-number percentage of the day's tasks that were completed that day. */
  score: number;
  done: number;
  total: number;
}

/**
 * Daily Productivity Score for the day [dayStart, dayEnd).
 * The day's tasks are those completed during it plus those that existed and were still open when it ended.
 */
export function dailyScore(tasks: readonly Task[], dayStart: number, dayEnd: number): DayScore {
  let done = 0;
  let open = 0;
  for (const t of tasks) {
    if (t.createdAt >= dayEnd) continue;
    const completedAt = t.completed ? (t.completedAt ?? t.createdAt) : null;
    if (completedAt === null || completedAt >= dayEnd) open += 1;
    else if (completedAt >= dayStart) done += 1;
  }
  const total = done + open;
  return { score: total === 0 ? 0 : Math.round((done / total) * 100), done, total };
}
