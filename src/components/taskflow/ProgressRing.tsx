const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** Circular completion meter shown on the dashboard banner. */
export function ProgressRing({ value }: { value: number }) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div
      role="img"
      aria-label={`${clamped}% of tasks completed`}
      className="relative size-24 shrink-0 sm:size-36"
    >
      <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden="true">
        <circle cx="60" cy="60" r={RADIUS} fill="none" strokeWidth="9" className="stroke-hero-foreground/20" />
        <circle
          cx="60"
          cy="60"
          r={RADIUS}
          fill="none"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - clamped / 100)}
          className="stroke-hero-foreground transition-[stroke-dashoffset] duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-xl font-extrabold tracking-tight tabular-nums sm:text-3xl">
          {clamped}%
        </span>
        <span className="text-[10px] font-medium tracking-wide text-hero-foreground/70 uppercase sm:text-xs">
          Done
        </span>
      </div>
    </div>
  );
}
