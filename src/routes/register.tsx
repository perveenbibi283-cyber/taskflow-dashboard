import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AlertCircle, ArrowRight, CheckCircle2, Loader2, MailCheck } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AuthShell, PasswordInput } from "@/components/taskflow/AuthShell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Create account — TaskFlow" },
      { name: "description", content: "Create a free TaskFlow account to sync and manage your daily tasks." },
    ],
  }),
  component: RegisterPage,
});

function RegisterPage() {
  const { user, loading: authLoading, isConfigured, signUp } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmationSentTo, setConfirmationSentTo] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && user) {
      void navigate({ to: "/", replace: true });
    }
  }, [authLoading, user, navigate]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setError("Please enter your full name.");
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    const { error: signUpError, needsEmailConfirmation } = await signUp({
      email: trimmedEmail,
      password,
      fullName: trimmedName,
    });
    setSubmitting(false);

    if (signUpError) {
      setError(signUpError.message);
      return;
    }

    if (needsEmailConfirmation) {
      setConfirmationSentTo(trimmedEmail);
      toast.success("Confirmation email sent");
      return;
    }

    toast.success("Account created! Welcome to TaskFlow.");
    void navigate({ to: "/", replace: true });
  }

  return (
    <AuthShell
      title={confirmationSentTo ? "Check your inbox" : "Create your account"}
      subtitle={
        confirmationSentTo
          ? "Confirm your email address to activate your TaskFlow workspace."
          : "Start organizing your daily tasks with secure cloud sync."
      }
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-primary transition-colors hover:text-primary/80">
            Sign in
          </Link>
        </>
      }
    >
      {confirmationSentTo ? (
        <div className="grid gap-5 rounded-2xl border border-border/70 bg-muted/40 p-5 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
            <MailCheck className="size-6" aria-hidden="true" />
          </span>
          <div className="grid gap-1.5">
            <p className="text-sm font-medium text-foreground">
              We sent a verification link to <span className="font-semibold">{confirmationSentTo}</span>
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Click the link in your email to confirm your account, then sign in to your dashboard.
            </p>
          </div>
          <Button asChild className="h-11 rounded-xl bg-linear-to-b from-primary-glow to-primary shadow-glow">
            <Link to="/login">
              Go to Sign in
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      ) : (
        <form onSubmit={(e) => void handleSubmit(e)} className="grid gap-4" noValidate>
          {error && (
            <Alert variant="destructive" className="rounded-2xl">
              <AlertCircle className="size-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="grid gap-2">
            <Label htmlFor="register-name">Full name</Label>
            <Input
              id="register-name"
              type="text"
              autoComplete="name"
              placeholder="Alex Morgan"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (error) setError("");
              }}
              maxLength={80}
              className="h-11 rounded-xl"
              disabled={submitting}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="register-email">Email</Label>
            <Input
              id="register-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError("");
              }}
              className="h-11 rounded-xl"
              disabled={submitting}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="register-password">Password</Label>
            <PasswordInput
              id="register-password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError("");
              }}
              disabled={submitting}
            />
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <CheckCircle2
                className={password.length >= 8 ? "size-3.5 text-priority-low" : "size-3.5 text-muted-foreground/50"}
                aria-hidden="true"
              />
              Minimum 8 characters
            </p>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="register-confirm-password">Confirm password</Label>
            <PasswordInput
              id="register-confirm-password"
              autoComplete="new-password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (error) setError("");
              }}
              disabled={submitting}
            />
          </div>

          <Button
            type="submit"
            disabled={submitting || !isConfigured}
            className="mt-2 h-11 rounded-xl bg-linear-to-b from-primary-glow to-primary px-5 shadow-glow transition-all hover:brightness-110"
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Creating account...
              </>
            ) : (
              <>
                Create account
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
