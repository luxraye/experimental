import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SUPABASE_CONFIGURED } from "@/lib/use-session";

type AuthMode = "signin" | "signup";

function authErrorMessage(message: string): string {
  if (/invalid login credentials/i.test(message)) return "Email or password is incorrect.";
  if (/user already registered/i.test(message)) {
    return "An account already exists for this email. Sign in instead.";
  }
  return message;
}

export function SignInForm() {
  const [mode, setMode] = useState<AuthMode>("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (mode === "signup") {
        if (password !== confirmPassword) {
          throw new Error("Passwords do not match.");
        }
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: fullName.trim() },
            emailRedirectTo: new URL("/login", window.location.origin).toString(),
          },
        });
        if (signUpError) throw new Error(authErrorMessage(signUpError.message));
        if (!data.session) {
          setNotice("Account created. Check your email to confirm your address before signing in.");
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) throw new Error(authErrorMessage(signInError.message));
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not complete sign-in.");
    } finally {
      setBusy(false);
    }
  }

  async function signInWithGoogle() {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: new URL("/login", window.location.origin).toString() },
      });
      if (oauthError) throw oauthError;
    } catch (cause) {
      setError(cause instanceof Error ? authErrorMessage(cause.message) : "Google sign-in failed.");
      setBusy(false);
    }
  }

  if (!SUPABASE_CONFIGURED) {
    return (
      <p className="rounded-lg bg-surface p-4 text-sm text-muted-foreground">
        Accounts aren't configured on this deployment. Set VITE_SUPABASE_URL and
        VITE_SUPABASE_PUBLISHABLE_KEY (see .env.example).
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="rounded-lg bg-leaf-soft p-3 text-sm text-secondary-foreground">
          {notice}
        </p>
      )}
      <button
        type="button"
        disabled={busy}
        onClick={() => void signInWithGoogle()}
        className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border bg-card px-4 py-2.5 text-sm font-semibold hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
      >
        <GoogleMark />
        Continue with Google
      </button>
      <div className="flex items-center gap-3 text-xs text-muted-foreground" aria-hidden="true">
        <span className="h-px flex-1 bg-border" />
        <span>or use email and password</span>
        <span className="h-px flex-1 bg-border" />
      </div>
      <form onSubmit={submit} className="space-y-3">
        {mode === "signup" && (
          <label className="block space-y-1.5 text-sm font-medium" htmlFor="signup-name">
            Name
            <input
              id="signup-name"
              className="field mt-1.5"
              type="text"
              autoComplete="name"
              maxLength={120}
              required
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
            />
          </label>
        )}
        <label className="block space-y-1.5 text-sm font-medium" htmlFor="auth-email">
          Email address
          <input
            id="auth-email"
            className="field mt-1.5"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
        <label className="block space-y-1.5 text-sm font-medium" htmlFor="auth-password">
          Password
          <input
            id="auth-password"
            className="field mt-1.5"
            type="password"
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            minLength={mode === "signup" ? 8 : undefined}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        {mode === "signup" && (
          <label
            className="block space-y-1.5 text-sm font-medium"
            htmlFor="signup-confirm-password"
          >
            Confirm password
            <input
              id="signup-confirm-password"
              className="field mt-1.5"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
            />
          </label>
        )}
        {mode === "signup" && (
          <p className="text-xs leading-relaxed text-muted-foreground">
            New accounts start in the farmer workspace. An administrator can assign another role.
          </p>
        )}
        <button
          type="submit"
          disabled={busy}
          className="min-h-11 w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy ? "Please wait…" : mode === "signup" ? "Create farmer account" : "Sign in"}
        </button>
      </form>
      <p className="text-center text-sm text-muted-foreground">
        {mode === "signup" ? "Already have an account?" : "New to LocalGrow?"}{" "}
        <button
          type="button"
          className="font-semibold text-primary underline underline-offset-2"
          onClick={() => {
            setMode((current) => (current === "signup" ? "signin" : "signup"));
            setError("");
            setNotice("");
          }}
        >
          {mode === "signup" ? "Sign in" : "Create a farmer account"}
        </button>
      </p>
    </div>
  );
}

function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className="size-4">
      <path
        fill="#4285F4"
        d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15Z"
      />
      <path
        fill="#34A853"
        d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5.1c-1.8 1.2-4.1 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44Z"
      />
      <path fill="#FBBC05" d="M12.6 27.6a12 12 0 0 1 0-7.2v-5.3H5.8a20 20 0 0 0 0 17.8l6.8-5.3Z" />
      <path
        fill="#EA4335"
        d="M24 12c3 0 5.6 1 7.7 3.1l5.8-5.8A19.4 19.4 0 0 0 24 4 20 20 0 0 0 5.8 15.1l6.8 5.3C14.2 15.6 18.7 12 24 12Z"
      />
    </svg>
  );
}
