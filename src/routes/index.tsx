import { createFileRoute } from "@tanstack/react-router";
import { format } from "date-fns";
import { CheckCircle2, CircleDashed, ClipboardList, ListTodo, Plus, TrendingUp } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Logo } from "@/components/taskflow/Logo";
import { StatCard } from "@/components/taskflow/StatCard";
import { TaskCard } from "@/components/taskflow/TaskCard";
import { TaskDialog } from "@/components/taskflow/TaskDialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useTasks } from "@/hooks/use-tasks";
import {
  FILTERS,
  filterTasks,
  getStats,
  parseFilter,
  sortTasks,
  type Task,
  type TaskFilter,
  type TaskInput,
} from "@/lib/tasks";
import { cn } from "@/lib/utils";

const TITLE = "TaskFlow — Simple daily task manager";
const DESCRIPTION =
  "TaskFlow helps you manage daily tasks: add, edit, complete and filter your to-dos on a clean dashboard.";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { filter?: TaskFilter } => {
    const filter = parseFilter(search["filter"]);
    return filter === "all" ? {} : { filter };
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const FILTER_LABEL: Record<TaskFilter, string> = {
  all: "All",
  pending: "Pending",
  completed: "Completed",
};

const EMPTY_TEXT: Record<TaskFilter, { title: string; body: string }> = {
  all: { title: "No tasks yet", body: "Add your first task to get started." },
  pending: { title: "Nothing pending", body: "You're all caught up. Nice work!" },
  completed: { title: "No completed tasks", body: "Tasks you finish will show up here." },
};

function Index() {
  const { tasks, loaded, addTask, updateTask, toggleTask, deleteTask, restoreTask } = useTasks();
  const filter = Route.useSearch().filter ?? "all";
  const navigate = Route.useNavigate();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [today, setToday] = useState("");

  useEffect(() => {
    setToday(format(new Date(), "EEEE, MMMM d"));
  }, []);

  const stats = useMemo(() => getStats(tasks), [tasks]);
  const visible = useMemo(() => sortTasks(filterTasks(tasks, filter)), [tasks, filter]);
  const counts: Record<TaskFilter, number> = {
    all: stats.total,
    pending: stats.pending,
    completed: stats.completed,
  };

  function openAdd() {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(task: Task) {
    setEditing(task);
    setDialogOpen(true);
  }

  function handleSubmit(input: TaskInput) {
    if (editing) {
      updateTask(editing.id, input);
      toast.success("Task updated");
    } else {
      addTask(input);
      toast.success("Task added");
    }
    setDialogOpen(false);
  }

  function handleDelete(task: Task) {
    deleteTask(task.id);
    toast("Task deleted", {
      description: task.title,
      action: { label: "Undo", onClick: () => restoreTask(task) },
    });
  }

  function setFilter(next: TaskFilter) {
    void navigate({ to: ".", search: next === "all" ? {} : { filter: next }, replace: true });
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <Logo />
          <Button onClick={openAdd} className="h-10 rounded-xl px-4 shadow-soft">
            <Plus className="size-4" />
            Add Task
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pt-8 pb-20 sm:px-6 sm:pt-10">
        <section>
          <p className="min-h-5 text-sm font-medium text-primary">{today}</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Your tasks
          </h1>
          <p className="mt-2 text-muted-foreground">
            {loaded && stats.pending > 0
              ? `You have ${stats.pending} ${stats.pending === 1 ? "task" : "tasks"} left to do.`
              : "Plan your day and keep track of what's done."}
          </p>
        </section>

        <section aria-label="Task statistics" className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <StatCard label="Total tasks" value={String(stats.total)} icon={ListTodo} tone="primary" />
          <StatCard label="Pending" value={String(stats.pending)} icon={CircleDashed} tone="pending" />
          <StatCard label="Completed" value={String(stats.completed)} icon={CheckCircle2} tone="done" />
          <StatCard label="Progress" value={`${stats.rate}%`} icon={TrendingUp} tone="primary">
            <Progress value={stats.rate} aria-label="Tasks completed" className="mt-3 h-1.5" />
          </StatCard>
        </section>

        <section className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold tracking-tight text-foreground">Task list</h2>
            <div
              role="group"
              aria-label="Filter tasks"
              className="inline-flex rounded-xl border border-border bg-muted p-1"
            >
              {FILTERS.map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={filter === f}
                  onClick={() => setFilter(f)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                    filter === f ? "bg-card text-foreground shadow-soft" : "hover:text-foreground",
                  )}
                >
                  {FILTER_LABEL[f]}
                  <span
                    className={cn(
                      "rounded-full px-1.5 text-xs tabular-nums",
                      filter === f ? "bg-accent text-accent-foreground" : "bg-background/70",
                    )}
                  >
                    {counts[f]}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {!loaded ? (
            <div className="mt-5 grid gap-3">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-24 rounded-2xl" />
              ))}
            </div>
          ) : visible.length === 0 ? (
            <div className="mt-5 flex flex-col items-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
                <ClipboardList className="size-6" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold text-foreground">
                {EMPTY_TEXT[filter].title}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">{EMPTY_TEXT[filter].body}</p>
              {filter !== "completed" && (
                <Button onClick={openAdd} className="mt-5 h-10 rounded-xl px-4">
                  <Plus className="size-4" />
                  Add Task
                </Button>
              )}
            </div>
          ) : (
            <ul className="mt-5 grid gap-3">
              {visible.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onToggle={toggleTask}
                  onEdit={openEdit}
                  onDelete={handleDelete}
                />
              ))}
            </ul>
          )}
        </section>
      </main>

      <TaskDialog open={dialogOpen} onOpenChange={setDialogOpen} task={editing} onSubmit={handleSubmit} />
    </div>
  );
}
