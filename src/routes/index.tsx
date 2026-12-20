import { createFileRoute } from "@tanstack/react-router";
import { addDays, format, startOfDay, subDays } from "date-fns";
import { CheckCircle2, ChevronDown, CircleDashed, ClipboardList, ListTodo, LogOut, Plus } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { DailyScore, type ScoreDay } from "@/components/taskflow/DailyScore";
import { Logo } from "@/components/taskflow/Logo";
import { ProgressRing } from "@/components/taskflow/ProgressRing";
import { StatCard } from "@/components/taskflow/StatCard";
import { TaskCard } from "@/components/taskflow/TaskCard";
import { TaskDialog } from "@/components/taskflow/TaskDialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { useTasks } from "@/hooks/use-tasks";
import { useAuth } from "@/lib/auth-context";
import {
  dailyScore,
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

function getInitials(name: string, email: string): string {
  const source = name.trim() || email.split("@")[0] || "U";
  const parts = source.split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0];
  const second = parts[1]?.[0];
  if (first && second) {
    return `${first}${second}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function Index() {
  const { user, loading: authLoading, signOut } = useAuth();
  const { tasks, loaded, addTask, updateTask, toggleTask, deleteTask, restoreTask } = useTasks();
  const filter = Route.useSearch().filter ?? "all";
  const navigate = Route.useNavigate();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [today, setToday] = useState("");
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    setToday(format(new Date(), "EEEE, MMMM d"));
  }, []);

  useEffect(() => {
    if (!authLoading && !user) {
      void navigate({ to: "/login", replace: true });
    }
  }, [authLoading, user, navigate]);

  const stats = useMemo(() => getStats(tasks), [tasks]);
  const visible = useMemo(() => sortTasks(filterTasks(tasks, filter)), [tasks, filter]);
  // Dates depend on the visitor's clock, so the score is worked out only after tasks load in the browser.
  const scoreDays = useMemo<ScoreDay[]>(() => {
    if (!loaded) return [];
    const todayStart = startOfDay(new Date());
    return [6, 5, 4, 3, 2, 1, 0].map((ago) => {
      const start = subDays(todayStart, ago);
      return {
        ...dailyScore(tasks, start.getTime(), addDays(start, 1).getTime()),
        label: format(start, "EEE"),
        fullLabel: format(start, "EEEE, MMMM d"),
        isToday: ago === 0,
      };
    });
  }, [tasks, loaded]);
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

  async function handleSignOut() {
    setSigningOut(true);
    const { error } = await signOut();
    setSigningOut(false);
    if (error) {
      toast.error("Couldn't sign out", { description: error.message });
      return;
    }
    toast.success("Signed out");
    void navigate({ to: "/login", replace: true });
  }

  if (authLoading || !user) {
    return (
      <div className="relative min-h-screen bg-background">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-aurora" />
        <header className="sticky top-0 z-30 border-b border-border/60 bg-background/70 backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:h-18 sm:px-6">
            <Logo />
            <Skeleton className="h-10 w-28 rounded-xl" />
          </div>
        </header>
        <main className="relative mx-auto max-w-5xl px-4 pt-6 pb-24 sm:px-6 sm:pt-10">
          <Skeleton className="h-48 rounded-3xl sm:h-56" />
          <div className="mt-4 grid grid-cols-3 gap-3 sm:mt-5 sm:gap-4">
            <Skeleton className="h-24 rounded-3xl" />
            <Skeleton className="h-24 rounded-3xl" />
            <Skeleton className="h-24 rounded-3xl" />
          </div>
          <Skeleton className="mt-4 h-56 rounded-3xl" />
        </main>
      </div>
    );
  }

  const rawFullName = user.user_metadata?.["full_name"];
  const fullName = typeof rawFullName === "string" && rawFullName.trim() ? rawFullName.trim() : "";
  const email = user.email ?? "";
  const displayName = fullName || email.split("@")[0] || "Account";
  const initials = getInitials(fullName, email);

  return (
    <div className="relative min-h-screen bg-background">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-aurora" />
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:h-18 sm:px-6">
          <Logo />
          <div className="flex items-center gap-2 sm:gap-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="h-10 gap-2 rounded-xl border border-border/70 bg-card/80 px-2.5 shadow-soft hover:bg-accent sm:px-3"
                  aria-label="Account menu"
                >
                  <Avatar className="size-7">
                    <AvatarFallback className="bg-linear-to-b from-primary-glow to-primary text-xs font-semibold text-primary-foreground">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden max-w-36 truncate text-sm font-medium text-foreground sm:inline">
                    {displayName}
                  </span>
                  <ChevronDown className="size-4 text-muted-foreground" aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60 rounded-2xl border-border/70 p-1.5 shadow-lift">
                <DropdownMenuLabel className="px-2.5 py-2">
                  <p className="truncate text-sm font-semibold text-foreground">{displayName}</p>
                  {email && <p className="truncate text-xs font-normal text-muted-foreground">{email}</p>}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => void handleSignOut()}
                  disabled={signingOut}
                  className="cursor-pointer rounded-xl px-2.5 py-2 text-destructive focus:bg-destructive/10 focus:text-destructive"
                >
                  <LogOut className="size-4" />
                  <span>{signingOut ? "Signing out..." : "Sign out"}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              onClick={openAdd}
              className="h-10 rounded-xl bg-linear-to-b from-primary-glow to-primary px-4 shadow-glow transition-all hover:brightness-110"
            >
              <Plus className="size-4" />
              Add Task
            </Button>
          </div>
        </div>
      </header>

      <main className="relative mx-auto max-w-5xl px-4 pt-6 pb-24 sm:px-6 sm:pt-10">
        <section className="relative overflow-hidden rounded-3xl bg-hero p-6 text-hero-foreground shadow-lift sm:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-hero-foreground/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 left-1/3 size-72 rounded-full bg-primary-glow/40 blur-3xl"
          />
          <div className="relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-5 sm:gap-10">
            <div className="min-w-0">
              <p className="min-h-4 text-xs font-semibold tracking-[0.14em] text-hero-foreground/70 uppercase">
                {today}
              </p>
              <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-5xl">Your tasks</h1>
              <p className="mt-3 max-w-md text-sm text-hero-foreground/80 sm:text-base">
                {loaded && stats.pending > 0
                  ? `You have ${stats.pending} ${stats.pending === 1 ? "task" : "tasks"} left to do.`
                  : "Plan your day and keep track of what's done."}
              </p>
            </div>
            <ProgressRing value={stats.rate} />
          </div>
        </section>

        <section aria-label="Task statistics" className="mt-4 grid grid-cols-3 gap-3 sm:mt-5 sm:gap-4">
          <StatCard label="Total" value={String(stats.total)} icon={ListTodo} tone="primary" />
          <StatCard label="Pending" value={String(stats.pending)} icon={CircleDashed} tone="pending" />
          <StatCard label="Completed" value={String(stats.completed)} icon={CheckCircle2} tone="done" />
        </section>

        {loaded ? <DailyScore days={scoreDays} /> : <Skeleton className="mt-3 h-56 rounded-3xl sm:mt-4" />}

        <section className="mt-10 sm:mt-12">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-bold tracking-tight text-foreground">Task list</h2>
            <div
              role="group"
              aria-label="Filter tasks"
              className="inline-flex rounded-full border border-border/70 bg-card p-1 shadow-soft"
            >
              {FILTERS.map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={filter === f}
                  onClick={() => setFilter(f)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium text-muted-foreground transition-all outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                    filter === f ? "bg-foreground text-background shadow-soft" : "hover:text-foreground",
                  )}
                >
                  {FILTER_LABEL[f]}
                  <span
                    className={cn(
                      "rounded-full px-1.5 text-xs tabular-nums",
                      filter === f ? "bg-background/20 text-background" : "bg-muted",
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
                <Skeleton key={i} className="h-28 rounded-3xl" />
              ))}
            </div>
          ) : visible.length === 0 ? (
            <div className="mt-5 flex flex-col items-center rounded-3xl border border-dashed border-border bg-card/70 px-6 py-16 text-center">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-linear-to-b from-primary-glow to-primary text-primary-foreground shadow-glow">
                <ClipboardList className="size-6" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold text-foreground">
                {EMPTY_TEXT[filter].title}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">{EMPTY_TEXT[filter].body}</p>
              {filter !== "completed" && (
                <Button
                  onClick={openAdd}
                  className="mt-6 h-10 rounded-xl bg-linear-to-b from-primary-glow to-primary px-4 shadow-glow transition-all hover:brightness-110"
                >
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
