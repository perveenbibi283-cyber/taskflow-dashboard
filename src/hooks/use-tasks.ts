import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/lib/supabase";
import { toggleCompleted, type Priority, type Task, type TaskInput } from "@/lib/tasks";

interface TaskRow {
  id: string;
  user_id: string;
  title: string;
  description: string;
  priority: Priority;
  due_date: string;
  completed: boolean;
  created_at: string;
  completed_at: string | null;
}

function rowToTask(row: TaskRow): Task {
  const createdAt = Date.parse(row.created_at);
  const completedAt = row.completed_at ? Date.parse(row.completed_at) : undefined;
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? "",
    priority: row.priority,
    dueDate: row.due_date ?? "",
    completed: row.completed,
    createdAt: Number.isFinite(createdAt) ? createdAt : Date.now(),
    ...(completedAt !== undefined && Number.isFinite(completedAt) ? { completedAt } : {}),
  };
}

function taskToRow(task: Task, userId: string): TaskRow {
  return {
    id: task.id,
    user_id: userId,
    title: task.title,
    description: task.description,
    priority: task.priority,
    due_date: task.dueDate,
    completed: task.completed,
    created_at: new Date(task.createdAt).toISOString(),
    completed_at: task.completedAt !== undefined ? new Date(task.completedAt).toISOString() : null,
  };
}

export function useTasks() {
  const { user } = useAuth();
  const userId = user?.id;
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loaded, setLoaded] = useState(false);
  const tasksRef = useRef<Task[]>([]);
  tasksRef.current = tasks;

  useEffect(() => {
    if (!userId || !supabase) {
      setTasks([]);
      setLoaded(false);
      return;
    }

    let cancelled = false;
    setLoaded(false);

    void supabase
      .from("tasks")
      .select("id, user_id, title, description, priority, due_date, completed, created_at, completed_at")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) {
          toast.error("Couldn't load tasks", { description: error.message });
          setTasks([]);
        } else {
          setTasks(((data ?? []) as TaskRow[]).map(rowToTask));
        }
        setLoaded(true);
      });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  const addTask = useCallback(
    (input: TaskInput) => {
      if (!user || !supabase) return;
      const created: Task = {
        ...input,
        id: crypto.randomUUID(),
        completed: false,
        createdAt: Date.now(),
      };
      setTasks((prev) => [created, ...prev]);

      void supabase
        .from("tasks")
        .insert(taskToRow(created, user.id))
        .then(({ error }) => {
          if (error) {
            setTasks((prev) => prev.filter((t) => t.id !== created.id));
            toast.error("Couldn't save task", { description: error.message });
          }
        });
    },
    [user],
  );

  const updateTask = useCallback(
    (id: string, input: TaskInput) => {
      if (!user || !supabase) return;
      const previous = tasksRef.current.find((t) => t.id === id);
      if (!previous) return;

      setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...input } : t)));

      void supabase
        .from("tasks")
        .update({
          title: input.title,
          description: input.description,
          priority: input.priority,
          due_date: input.dueDate,
        })
        .eq("id", id)
        .eq("user_id", user.id)
        .then(({ error }) => {
          if (error) {
            setTasks((prev) => prev.map((t) => (t.id === id ? previous : t)));
            toast.error("Couldn't update task", { description: error.message });
          }
        });
    },
    [user],
  );

  const toggleTask = useCallback(
    (id: string) => {
      if (!user || !supabase) return;
      const previous = tasksRef.current.find((t) => t.id === id);
      if (!previous) return;

      const updated = toggleCompleted(previous, Date.now());
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));

      void supabase
        .from("tasks")
        .update({
          completed: updated.completed,
          completed_at: updated.completedAt !== undefined ? new Date(updated.completedAt).toISOString() : null,
        })
        .eq("id", id)
        .eq("user_id", user.id)
        .then(({ error }) => {
          if (error) {
            setTasks((prev) => prev.map((t) => (t.id === id ? previous : t)));
            toast.error("Couldn't update task status", { description: error.message });
          }
        });
    },
    [user],
  );

  const deleteTask = useCallback(
    (id: string) => {
      if (!user || !supabase) return;
      const previous = tasksRef.current.find((t) => t.id === id);
      if (!previous) return;

      setTasks((prev) => prev.filter((t) => t.id !== id));

      void supabase
        .from("tasks")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id)
        .then(({ error }) => {
          if (error) {
            setTasks((prev) => (prev.some((t) => t.id === id) ? prev : [...prev, previous]));
            toast.error("Couldn't delete task", { description: error.message });
          }
        });
    },
    [user],
  );

  const restoreTask = useCallback(
    (task: Task) => {
      if (!user || !supabase) return;
      setTasks((prev) => (prev.some((t) => t.id === task.id) ? prev : [...prev, task]));

      void supabase
        .from("tasks")
        .insert(taskToRow(task, user.id))
        .then(({ error }) => {
          if (error) {
            setTasks((prev) => prev.filter((t) => t.id !== task.id));
            toast.error("Couldn't restore task", { description: error.message });
          }
        });
    },
    [user],
  );

  return { tasks, loaded, addTask, updateTask, toggleTask, deleteTask, restoreTask };
}
