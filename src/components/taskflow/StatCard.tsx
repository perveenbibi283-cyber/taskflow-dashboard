import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  tone: "primary" | "pending" | "done";
}

const TONES: Record<StatCardProps["tone"], string> = {
  primary: "bg-accent text-accent-foreground ring-primary/15",
  pending: "bg-priority-medium/10 text-priority-medium ring-priority-medium/20",
  done: "bg-priority-low/8 text-priority-low ring-priority-low/20",
};

export function StatCard({ label, value, icon: Icon, tone }: StatCardProps) {
  return (
    <div className="flex min-w-0 flex-col gap-3 rounded-3xl border border-border/70 bg-card p-4 shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift sm:flex-row sm:items-center sm:gap-4 sm:p-6">
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-2xl ring-1 ring-inset sm:size-12",
          TONES[tone],
        )}
      >
        <Icon className="size-5 sm:size-5.5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="font-display text-2xl leading-none font-extrabold tracking-tight text-foreground tabular-nums sm:text-4xl">
          {value}
        </p>
        <p className="mt-1.5 truncate text-xs font-medium text-muted-foreground sm:text-sm">{label}</p>
      </div>
    </div>
  );
}
