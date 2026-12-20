import { describe, expect, it } from "vitest";
import { dailyScore, filterTasks, getStats, parseFilter, sortTasks, toggleCompleted, type Task } from "@/lib/tasks";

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

  it("scores a day as the percentage of its tasks completed that day", () => {
    const day = [
      task({ id: "done1", completed: true, createdAt: 110, completedAt: 150 }),
      task({ id: "open1", createdAt: 120 }),
      task({ id: "open2", createdAt: 50 }),
      task({ id: "doneLater", completed: true, createdAt: 130, completedAt: 250 }),
      task({ id: "doneEarlier", completed: true, createdAt: 10, completedAt: 20 }),
      task({ id: "notYetCreated", createdAt: 300 }),
    ];
    expect(dailyScore(day, 100, 200)).toEqual({ score: 25, done: 1, total: 4 });
    expect(dailyScore(day, 200, 300)).toEqual({ score: 33, done: 1, total: 3 });
  });

  it("scores 0 for a day with no tasks and 100 when everything is done", () => {
    expect(dailyScore([], 100, 200)).toEqual({ score: 0, done: 0, total: 0 });
    const all = [task({ completed: true, createdAt: 110, completedAt: 120 })];
    expect(dailyScore(all, 100, 200).score).toBe(100);
  });

  it("records when a task is completed and clears it when reopened", () => {
    const done = toggleCompleted(task({ createdAt: 1 }), 500);
    expect(done).toMatchObject({ completed: true, completedAt: 500 });
    const reopened = toggleCompleted(done, 600);
    expect(reopened.completed).toBe(false);
    expect("completedAt" in reopened).toBe(false);
  });
});
