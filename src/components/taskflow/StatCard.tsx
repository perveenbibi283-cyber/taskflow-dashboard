import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  tone: "primary" | "pending" | "done";
  children?: ReactNode;
}

const TONES: Record<StatCardProps["tone"], string> = {
  primary: "bg-accent text-accent-foreground",
  pending: "bg-priority-medium/12 text-priority-medium",
  done: "bg-priority-low/10 text-priority-low",
};

export function StatCard({ label, value, icon: Icon, tone, children }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
      <div className="flex items-center justify-between gap-3">
        <p className="min-w-0 truncate text-sm font-medium text-muted-foreground">{label}</p>
        <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-xl", TONES[tone])}>
          <Icon className="size-4.5" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 font-display text-3xl font-bold tracking-tight text-foreground tabular-nums">
        {value}
      </p>
      {children}
    </div>
  );
}
