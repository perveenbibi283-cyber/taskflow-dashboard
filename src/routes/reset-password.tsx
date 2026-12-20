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
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset password — TaskFlow" },
      { name: "description", content: "Reset your TaskFlow account password." },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const { user, isConfigured, isPasswordRecovery, requestPasswordReset, updatePassword, clearPasswordRecovery } =
    useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [emailSentTo, setEmailSentTo] = useState<string | null>(null);
  const [recoveryReady, setRecoveryReady] = useState(false);

  useEffect(() => {
    if (isPasswordRecovery) {
      setRecoveryReady(true);
    }
  }, [isPasswordRecovery]);

  useEffect(() => {
    if (typeof window === "undefined" || !supabase) return;
    const params = new URLSearchParams(window.location.search);
    const tokenHash = params.get("token_hash");
    const type = params.get("type");
    if (tokenHash && type === "recovery") {
      void supabase.auth.verifyOtp({ token_hash: tokenHash, type: "recovery" }).then(({ error: verifyError }) => {
        if (verifyError) {
          setError(verifyError.message);
        } else {
          setRecoveryReady(true);
        }
      });
    } else if (params.has("code")) {
      setRecoveryReady(true);
    }
  }, []);

  const showUpdateForm = recoveryReady || (isPasswordRecovery && Boolean(user));

  async function handleRequestReset(event: FormEvent) {
    event.preventDefault();
    setError("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);
    const { error: resetError } = await requestPasswordReset(trimmedEmail);
    setSubmitting(false);

    if (resetError) {
      setError(resetError.message);
      return;
    }

    setEmailSentTo(trimmedEmail);
    toast.success("Password reset link sent");
  }

  async function handleUpdatePassword(event: FormEvent) {
    event.preventDefault();
    setError("");

    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    const { error: updateError } = await updatePassword(newPassword);
    setSubmitting(false);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    clearPasswordRecovery();
    toast.success("Password updated successfully!");
    void navigate({ to: "/", replace: true });
  }

  return (
    <AuthShell
      title={showUpdateForm ? "Set a new password" : emailSentTo ? "Reset email sent" : "Reset your password"}
      subtitle={
        showUpdateForm
          ? "Choose a strong new password for your TaskFlow account."
          : emailSentTo
            ? "Check your inbox for a password recovery link."
            : "Enter your account email and we'll send you a reset link."
      }
      footer={
        <>
          Remembered your password?{" "}
          <Link to="/login" className="font-semibold text-primary transition-colors hover:text-primary/80">
            Back to Sign in
          </Link>
        </>
      }
    >
      {showUpdateForm ? (
        <form onSubmit={(e) => void handleUpdatePassword(e)} className="grid gap-4" noValidate>
          {error && (
            <Alert variant="destructive" className="rounded-2xl">
              <AlertCircle className="size-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="grid gap-2">
            <Label htmlFor="reset-new-password">New password</Label>
            <PasswordInput
              id="reset-new-password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                if (error) setError("");
              }}
              disabled={submitting}
            />
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <CheckCircle2
                className={newPassword.length >= 8 ? "size-3.5 text-priority-low" : "size-3.5 text-muted-foreground/50"}
                aria-hidden="true"
              />
              Minimum 8 characters
            </p>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="reset-confirm-password">Confirm new password</Label>
            <PasswordInput
              id="reset-confirm-password"
              autoComplete="new-password"
              placeholder="Re-enter your new password"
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
                Updating password...
              </>
            ) : (
              <>
                Update password
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>
        </form>
      ) : emailSentTo ? (
        <div className="grid gap-5 rounded-2xl border border-border/70 bg-muted/40 p-5 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
            <MailCheck className="size-6" aria-hidden="true" />
          </span>
          <div className="grid gap-1.5">
            <p className="text-sm font-medium text-foreground">
              Recovery link sent to <span className="font-semibold">{emailSentTo}</span>
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Open the link in your email to return here and set a new password.
            </p>
          </div>
          <Button asChild variant="outline" className="h-11 rounded-xl">
            <Link to="/login">Return to Sign in</Link>
          </Button>
        </div>
      ) : (
        <form onSubmit={(e) => void handleRequestReset(e)} className="grid gap-4" noValidate>
          {error && (
            <Alert variant="destructive" className="rounded-2xl">
              <AlertCircle className="size-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="grid gap-2">
            <Label htmlFor="reset-email">Email</Label>
            <Input
              id="reset-email"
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

          <Button
            type="submit"
            disabled={submitting || !isConfigured}
            className="mt-2 h-11 rounded-xl bg-linear-to-b from-primary-glow to-primary px-5 shadow-glow transition-all hover:brightness-110"
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Sending reset link...
              </>
            ) : (
              <>
                Send reset link
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
