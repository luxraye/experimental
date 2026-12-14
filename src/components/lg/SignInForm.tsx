import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SUPABASE_CONFIGURED } from "@/lib/use-session";

/** Magic-link sign-in. The link returns to /login, which then forwards to `redirectTo`. */
export function SignInForm({ redirectTo = "" }: { redirectTo?: string }) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const target = redirectTo
        ? `${window.location.origin}/login?redirect=${encodeURIComponent(redirectTo)}`
        : `${window.location.origin}/login`;
      const { error: signInError } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: { emailRedirectTo: target, shouldCreateUser: false },
      });
      if (signInError) {
        throw new Error(
          /signups? not allowed/i.test(signInError.message)
            ? "This email isn't provisioned yet. Ask a LocalGrow admin to create your account."
            : signInError.message,
        );
      }
      setSent(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not send the sign-in link.");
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
      {sent && (
        <p role="status" className="rounded-lg bg-status-green-soft p-3 text-sm text-status-green">
          Sign-in link sent to {email.trim()}. Open it in this browser to continue.
        </p>
      )}
      <div className="flex flex-wrap gap-2">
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
        <button
          disabled={busy}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"
        >
          {busy ? "Sending…" : sent ? "Send again" : "Send sign-in link"}
        </button>
      </div>
    </form>
  );
}
