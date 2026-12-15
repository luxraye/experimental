import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { BrandLockup } from "@/components/lg/Brand";
import { SignInForm } from "@/components/lg/SignInForm";
import { dashboardHome } from "@/lib/dashboard-roles";
import { safeRedirect } from "@/lib/safe-redirect";
import { getCurrentDashboardRole } from "@/lib/user-profiles.functions";
import { useSession } from "@/lib/use-session";

export const Route = createFileRoute("/login")({
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => {
    const redirect =
      typeof search["redirect"] === "string" ? safeRedirect(search["redirect"], "") : "";
    return redirect ? { redirect } : {};
  },
  head: () => ({
    meta: [
      { title: "Sign in — LocalGrow" },
      { name: "description", content: "Sign in to the LocalGrow operator and admin workspace." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Login,
});

function Login() {
  const { redirect } = Route.useSearch();
  const router = useRouter();
  const getRole = useServerFn(getCurrentDashboardRole);
  const { session, loading, signOut } = useSession();
  const [status, setStatus] = useState("");
  const [roleError, setRoleError] = useState("");
  const [roleCheckAttempt, setRoleCheckAttempt] = useState(0);

  useEffect(() => {
    if (!session) return;
    let active = true;
    void (async () => {
      let target = redirect;
      if (!target) {
        setStatus("Finding your workspace…");
        try {
          const role = await getRole();
          if (!role) throw new Error("No workspace is assigned to this account.");
          target = dashboardHome(role);
        } catch (cause) {
          if (active) {
            setStatus("");
            setRoleError(
              cause instanceof Error
                ? cause.message
                : "We couldn't find your assigned workspace. Try again.",
            );
          }
          return;
        }
      }
      if (active) void router.history.push(safeRedirect(target));
    })();
    return () => {
      active = false;
    };
  }, [session, redirect, getRole, router, roleCheckAttempt]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-lg">
        <Link to="/" aria-label="LocalGrow home">
          <BrandLockup />
        </Link>
        <section className="card-surface mt-6 p-6">
          <h1 className="font-display text-2xl font-semibold">Your LocalGrow account</h1>
          {loading ? (
            <p role="status" className="mt-3 text-sm text-muted-foreground">
              Checking your account…
            </p>
          ) : session ? (
            <div className="mt-3 space-y-3 text-sm">
              {roleError && (
                <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-destructive">
                  {roleError}
                </p>
              )}
              <p role="status" className="text-muted-foreground">
                {status || `Signed in as ${session.user.email}. Redirecting…`}
              </p>
              <button
                type="button"
                onClick={() => void signOut()}
                className="rounded-md border px-3 py-1.5 text-xs font-semibold"
              >
                Use a different account
              </button>
              {roleError && (
                <button
                  type="button"
                  onClick={() => {
                    setRoleError("");
                    setStatus("");
                    setRoleCheckAttempt((current) => current + 1);
                  }}
                  className="rounded-md border px-3 py-1.5 text-xs font-semibold"
                >
                  Try again
                </button>
              )}
            </div>
          ) : (
            <>
              <p className="mt-2 mb-4 text-sm text-muted-foreground">
                Sign in to your assigned workspace, or create a farmer account to get started.
              </p>
              <SignInForm />
            </>
          )}
          <p className="mt-5 text-sm">
            <Link to="/" className="text-muted-foreground underline">
              Return home
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
