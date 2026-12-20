import { describe, expect, it } from "vitest";
import { filterTasks, getStats, parseFilter, sortTasks, type Task } from "@/lib/tasks";

const task = (over: Partial<Task>): Task => ({
  id: "x",
  title: "t",
  description: "",
  priority: "medium",
  dueDate: "",
  completed: false,
  createdAt: 0,
  ...over,
});

const tasks = [
  task({ id: "a", completed: true }),
  task({ id: "b", priority: "low", createdAt: 2 }),
  task({ id: "c", priority: "high", createdAt: 1 }),
];

describe("task rules", () => {
  it("filters All, Pending and Completed", () => {
    expect(filterTasks(tasks, "all").map((t) => t.id)).toEqual(["a", "b", "c"]);
    expect(filterTasks(tasks, "pending").map((t) => t.id)).toEqual(["b", "c"]);
    expect(filterTasks(tasks, "completed").map((t) => t.id)).toEqual(["a"]);
  });

  it("counts statistics", () => {
    expect(getStats(tasks)).toEqual({ total: 3, pending: 2, completed: 1, rate: 33 });
    expect(getStats([])).toEqual({ total: 0, pending: 0, completed: 0, rate: 0 });
  });

  it("lists pending tasks first, highest priority on top", () => {
    expect(sortTasks(tasks).map((t) => t.id)).toEqual(["c", "b", "a"]);
  });

  it("falls back to All for an unknown filter", () => {
    expect(parseFilter("nope")).toBe("all");
    expect(parseFilter("completed")).toBe("completed");
  });
});
