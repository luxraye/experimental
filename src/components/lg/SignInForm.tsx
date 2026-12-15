import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SUPABASE_CONFIGURED } from "@/lib/use-session";

/** Password sign-in for an account already provisioned in Supabase Auth. */
export function SignInForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) {
        throw new Error(
          /invalid login credentials/i.test(signInError.message)
            ? "Email or password is incorrect."
            : signInError.message,
        );
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not sign in.");
    } finally {
      setBusy(false);
    }
  }

  if (!SUPABASE_CONFIGURED) {
    return (
      <p className="rounded-lg bg-surface p-4 text-sm text-muted-foreground">
        Sign-in isn't configured on this deployment. Set VITE_SUPABASE_URL and
        VITE_SUPABASE_PUBLISHABLE_KEY (see .env.example).
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      {error && (
        <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="space-y-3">
        <label className="sr-only" htmlFor="signin-email">
          Email address
        </label>
        <input
          id="signin-email"
          className="field min-w-60 flex-1"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <label className="sr-only" htmlFor="signin-password">
          Password
        </label>
        <input
          id="signin-password"
          className="field w-full"
          type="password"
          autoComplete="current-password"
          placeholder="Password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      <button
        disabled={busy}
        className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"
      >
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
