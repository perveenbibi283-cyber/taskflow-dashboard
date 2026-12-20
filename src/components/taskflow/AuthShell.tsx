import { Link } from "@tanstack/react-router";
import { AlertCircle, CheckCircle2, Eye, EyeOff, ShieldCheck, Sparkles } from "lucide-react";
import { useState, type InputHTMLAttributes, type ReactNode } from "react";
import { Logo } from "@/components/taskflow/Logo";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}

const HIGHLIGHTS = [
  "Sync tasks securely across sessions with Supabase",
  "Private per-user workspaces protected by Row Level Security",
  "Track daily productivity scores and priority goals",
];

export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  const { isConfigured } = useAuth();

  return (
    <div className="relative flex min-h-screen flex-col bg-background">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-aurora" />

      <header className="relative z-10 border-b border-border/60 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:h-18 sm:px-6">
          <Link to="/" className="rounded-xl outline-hidden focus-visible:ring-2 focus-visible:ring-ring">
            <Logo />
          </Link>
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground sm:text-sm">
            <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
            <span>Secured with Supabase</span>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 items-center px-4 py-8 sm:px-6 sm:py-12">
        <div className="grid w-full items-stretch gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
          <section
            aria-label="TaskFlow overview"
            className="relative hidden flex-col justify-between overflow-hidden rounded-3xl bg-hero p-8 text-hero-foreground shadow-lift lg:flex xl:p-10"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-hero-foreground/15 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-28 left-1/4 size-72 rounded-full bg-primary-glow/45 blur-3xl"
            />

            <div className="relative">
              <span className="inline-flex items-center gap-2 rounded-full bg-hero-foreground/15 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-hero-foreground backdrop-blur-sm">
                <Sparkles className="size-3.5" aria-hidden="true" />
                Minimal Daily Productivity
              </span>
              <h2 className="mt-6 font-display text-3xl leading-tight font-extrabold tracking-tight xl:text-4xl">
                Focus on what matters today.
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-hero-foreground/80">
                Organize tasks by priority, monitor your 7-day completion score, and keep every to-do safely tied to your account.
              </p>

              <ul className="mt-8 grid gap-3.5">
                {HIGHLIGHTS.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-hero-foreground/90">
                    <CheckCircle2 className="mt-0.5 size-4.5 shrink-0 text-hero-foreground" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative mt-8 rounded-2xl border border-hero-foreground/15 bg-hero-foreground/10 p-4 backdrop-blur-md">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold tracking-[0.12em] text-hero-foreground/70 uppercase">
                    Daily Score
                  </p>
                  <p className="mt-1 font-display text-2xl font-extrabold tabular-nums">92 / 100</p>
                </div>
                <span className="rounded-full bg-hero-foreground/20 px-3 py-1 text-xs font-semibold">
                  RLS Protected
                </span>
              </div>
            </div>
          </section>

          <section className="flex flex-col justify-center rounded-3xl border border-border/70 bg-card p-6 shadow-lift sm:p-8">
            <div className="mb-6">
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                {title}
              </h1>
              <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
            </div>

            {!isConfigured && (
              <Alert variant="destructive" className="mb-5 rounded-2xl">
                <AlertCircle className="size-4" />
                <AlertTitle>Supabase configuration missing</AlertTitle>
                <AlertDescription>
                  Add <code className="font-mono text-xs">VITE_SUPABASE_URL</code> and{" "}
                  <code className="font-mono text-xs">VITE_SUPABASE_PUBLISHABLE_KEY</code> to your{" "}
                  <code className="font-mono text-xs">.env</code> file and restart the dev server.
                </AlertDescription>
              </Alert>
            )}

            {children}

            {footer && <div className="mt-6 border-t border-border/60 pt-5 text-center text-sm text-muted-foreground">{footer}</div>}
          </section>
        </div>
      </main>
    </div>
  );
}

type PasswordInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type">;

export function PasswordInput({ className, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <Input
        {...props}
        type={visible ? "text" : "password"}
        className={cn("h-11 rounded-xl pr-10", className)}
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? "Hide password" : "Show password"}
        className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-xl text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
      >
        {visible ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
      </button>
    </div>
  );
}
