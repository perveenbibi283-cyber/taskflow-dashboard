import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AuthShell, PasswordInput } from "@/components/taskflow/AuthShell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — TaskFlow" },
      { name: "description", content: "Sign in to your TaskFlow account to manage your daily tasks." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { user, loading: authLoading, isConfigured, signIn, resendConfirmation } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);

  const isUnconfirmedEmail = error.toLowerCase().includes("email not confirmed");

  useEffect(() => {
    if (!authLoading && user) {
      void navigate({ to: "/", replace: true });
    }
  }, [authLoading, user, navigate]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setSubmitting(true);
    setResent(false);
    const { error: signInError } = await signIn(trimmedEmail, password);
    setSubmitting(false);

    if (signInError) {
      setError(signInError.message);
      return;
    }

    toast.success("Welcome back!");
    void navigate({ to: "/", replace: true });
  }

  async function handleResendConfirmation() {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) return;
    setResending(true);
    const { error: resendError } = await resendConfirmation(trimmedEmail);
    setResending(false);
    if (resendError) {
      toast.error("Couldn't resend confirmation email", { description: resendError.message });
      return;
    }
    setResent(true);
    toast.success("Confirmation email resent", { description: `Check ${trimmedEmail}` });
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to access your tasks and daily productivity score."
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link to="/register" className="font-semibold text-primary transition-colors hover:text-primary/80">
            Create one
          </Link>
        </>
      }
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="grid gap-4" noValidate>
        {error && (
          <Alert variant="destructive" className="rounded-2xl">
            <AlertCircle className="size-4" />
            <AlertDescription className="grid gap-2">
              <span>{error}</span>
              {isUnconfirmedEmail && (
                <button
                  type="button"
                  onClick={() => void handleResendConfirmation()}
                  disabled={resending || resent}
                  className="w-fit text-xs font-semibold underline underline-offset-4 hover:opacity-80 disabled:opacity-50"
                >
                  {resending
                    ? "Sending confirmation email..."
                    : resent
                      ? "Confirmation email sent — check your inbox"
                      : "Resend confirmation email"}
                </button>
              )}
            </AlertDescription>
          </Alert>
        )}

        <div className="grid gap-2">
          <Label htmlFor="login-email">Email</Label>
          <Input
            id="login-email"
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
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="login-password">Password</Label>
            <Link
              to="/reset-password"
              className="text-xs font-medium text-primary transition-colors hover:text-primary/80"
            >
              Forgot password?
            </Link>
          </div>
          <PasswordInput
            id="login-password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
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
              Signing in...
            </>
          ) : (
            <>
              Sign in
              <ArrowRight className="size-4" />
            </>
          )}
        </Button>
      </form>
    </AuthShell>
  );
}
