import { useCallback, useEffect, useState } from "react";
import { toggleCompleted, type Task, type TaskInput } from "@/lib/tasks";

const STORAGE_KEY = "taskflow.tasks.v1";

function starterTasks(): Task[] {
  const now = Date.now();
  return [
    {
      id: crypto.randomUUID(),
      title: "Welcome to TaskFlow",
      description: "Tick the circle to mark a task as done.",
      priority: "medium",
      dueDate: "",
      completed: true,
      createdAt: now - 3,
      completedAt: now,
    },
    {
      id: crypto.randomUUID(),
      title: "Add your first task",
      description: "Use the Add Task button to create one with a priority and due date.",
      priority: "high",
      dueDate: "",
      completed: false,
      createdAt: now - 2,
    },
    {
      id: crypto.randomUUID(),
      title: "Try the filters",
      description: "Switch between All, Pending and Completed.",
      priority: "low",
      dueDate: "",
      completed: false,
      createdAt: now - 1,
    },
  ];
}

function readStored(): Task[] | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return null;
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Task[]) : null;
  } catch {
    return null;
  }
}

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setTasks(readStored() ?? starterTasks());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Storage unavailable (private mode or full): tasks stay for this visit only.
    }
  }, [tasks, loaded]);

  const addTask = useCallback((input: TaskInput) => {
    setTasks((prev) => [
      ...prev,
      { ...input, id: crypto.randomUUID(), completed: false, createdAt: Date.now() },
    ]);
  }, []);

  const updateTask = useCallback((id: string, input: TaskInput) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...input } : t)));
  }, []);

  const toggleTask = useCallback((id: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? toggleCompleted(t, Date.now()) : t)));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const restoreTask = useCallback((task: Task) => {
    setTasks((prev) => (prev.some((t) => t.id === task.id) ? prev : [...prev, task]));
  }, []);

  return { tasks, loaded, addTask, updateTask, toggleTask, deleteTask, restoreTask };
}
