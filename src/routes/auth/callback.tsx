import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AlertCircle, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { AuthShell } from "@/components/taskflow/AuthShell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/auth/callback")({
  head: () => ({
    meta: [{ title: "Confirming account — TaskFlow" }],
  }),
  component: AuthCallbackPage,
});

function AuthCallbackPage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;

    const params = new URLSearchParams(window.location.search);
    const errorDescription = params.get("error_description") ?? params.get("error");
    if (errorDescription) {
      setError(errorDescription);
      return;
    }

    const tokenHash = params.get("token_hash");
    const type = params.get("type");
    if (supabase && tokenHash && type) {
      void supabase.auth
        .verifyOtp({
          token_hash: tokenHash,
          type: type as "signup" | "email" | "recovery" | "invite" | "magiclink" | "email_change",
        })
        .then(({ error: verifyError }) => {
          if (verifyError) {
            setError(verifyError.message);
          } else if (type === "recovery") {
            void navigate({ to: "/reset-password", replace: true });
          } else {
            void navigate({ to: "/", replace: true });
          }
        });
    }
  }, [navigate]);

  useEffect(() => {
    if (!authLoading && user && !error) {
      void navigate({ to: "/", replace: true });
    }
  }, [authLoading, user, error, navigate]);

  return (
    <AuthShell
      title={error ? "Verification failed" : "Verifying your session"}
      subtitle={error ? "We couldn't complete authentication." : "Please wait while we sign you into TaskFlow."}
    >
      {error ? (
        <div className="grid gap-4">
          <Alert variant="destructive" className="rounded-2xl">
            <AlertCircle className="size-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
          <Button asChild className="h-11 rounded-xl bg-linear-to-b from-primary-glow to-primary shadow-glow">
            <Link to="/login">Back to Sign in</Link>
          </Button>
        </div>
      ) : (
        <div className="flex items-center justify-center gap-3 py-8 text-sm text-muted-foreground">
          <Loader2 className="size-5 animate-spin text-primary" />
          <span>Completing sign in...</span>
        </div>
      )}
    </AuthShell>
  );
}
