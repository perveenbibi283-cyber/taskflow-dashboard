import { Gauge } from "lucide-react";
import type { DayScore } from "@/lib/tasks";
import { cn } from "@/lib/utils";

export interface ScoreDay extends DayScore {
  /** Short weekday name, e.g. "Mon". */
  label: string;
  /** Full date for screen readers, e.g. "Monday, December 14". */
  fullLabel: string;
  isToday: boolean;
}

function verdict({ score, total }: DayScore): string {
  if (total === 0) return "Nothing planned";
  if (score === 100) return "Perfect day";
  if (score >= 75) return "Excellent";
  if (score >= 50) return "Good progress";
  if (score > 0) return "Getting started";
  return "Not started yet";
}

/** Daily Productivity Score: today's score plus the last seven days. */
export function DailyScore({ days }: { days: readonly ScoreDay[] }) {
  const today = days.find((d) => d.isToday);
  if (!today) return null;

  return (
    <section
      aria-labelledby="daily-score-title"
      className="mt-3 grid gap-6 rounded-3xl border border-border/70 bg-card p-5 shadow-soft sm:mt-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-10 sm:p-7"
    >
      <div className="min-w-0">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-linear-to-b from-primary-glow to-primary text-primary-foreground shadow-glow">
            <Gauge className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 id="daily-score-title" className="truncate font-display text-base font-bold tracking-tight text-foreground">
              Daily Productivity Score
            </h2>
            <p className="truncate text-xs font-medium text-muted-foreground">{verdict(today)}</p>
          </div>
        </div>

        <p className="mt-5 flex items-baseline gap-1.5">
          <span
            data-testid="daily-score-value"
            className="font-display text-5xl leading-none font-extrabold tracking-tight text-foreground tabular-nums sm:text-6xl"
          >
            {today.score}
          </span>
          <span className="text-base font-semibold text-muted-foreground">/ 100</span>
        </p>

        <div
          role="progressbar"
          aria-label="Today's productivity score"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={today.score}
          className="mt-4 h-2 max-w-sm overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full rounded-full bg-linear-to-r from-primary-glow to-primary transition-[width] duration-700 ease-out"
            style={{ width: `${today.score}%` }}
          />
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          {today.total === 0
            ? "Add a task to start scoring today."
            : `${today.done} of ${today.total} ${today.total === 1 ? "task" : "tasks"} completed today`}
        </p>
      </div>

      <div className="min-w-0">
        <p className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">Last 7 days</p>
        <ul className="mt-3 grid grid-cols-7 gap-2 sm:w-72 sm:gap-2.5">
          {days.map((day) => (
            <li
              key={day.fullLabel}
              aria-label={`${day.fullLabel}: score ${day.score}`}
              className="flex min-w-0 flex-col items-center gap-1.5"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "text-[11px] font-semibold tabular-nums",
                  day.isToday ? "text-accent-foreground" : "text-muted-foreground",
                )}
              >
                {day.score}
              </span>
              <span aria-hidden="true" className="flex h-20 w-full items-end overflow-hidden rounded-xl bg-muted">
                <span
                  className={cn(
                    "w-full rounded-xl transition-[height] duration-700 ease-out",
                    day.isToday ? "bg-linear-to-b from-primary-glow to-primary" : "bg-primary/30",
                  )}
                  style={{ height: `${day.score}%` }}
                />
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  "text-[11px] font-medium",
                  day.isToday ? "font-semibold text-foreground" : "text-muted-foreground",
                )}
              >
                {day.label}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
