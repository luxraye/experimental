import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BrandLockup } from "@/components/lg/Brand";
import { SignInForm } from "@/components/lg/SignInForm";
import { dashboardHome } from "@/lib/dashboard-roles";
import { safeRedirect } from "@/lib/safe-redirect";
import { useDashboardRole } from "@/lib/use-dashboard-role";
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
  const { session, userId, loading, error: sessionError, signOut, refreshSession } = useSession();
  const roleQuery = useDashboardRole(userId);
  const [status, setStatus] = useState("");
  const [roleError, setRoleError] = useState("");

  useEffect(() => {
    if (!session) return;
    if (redirect) {
      void router.history.push(safeRedirect(redirect));
      return;
    }
    if (roleQuery.isPending) {
      setStatus("Opening your workspace…");
      return;
    }
    if (roleQuery.isError && roleQuery.data === undefined) {
      setStatus("");
      setRoleError("We couldn't verify your workspace. Check your connection and try again.");
      return;
    }
    if (!roleQuery.data) {
      setStatus("");
      setRoleError("No workspace is assigned to this account. Ask a LocalGrow administrator.");
      return;
    }
    setRoleError("");
    setStatus("Opening your workspace…");
    void router.history.push(safeRedirect(dashboardHome(roleQuery.data)));
  }, [redirect, roleQuery.data, roleQuery.isError, roleQuery.isPending, router, session]);

  function handleSignOut() {
    setRoleError("");
    void signOut().catch(() => setRoleError("Could not sign out. Try again."));
  }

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
          ) : !session && sessionError ? (
            <div className="mt-3 space-y-3">
              <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                We couldn't check your sign-in session. Check your connection and try again.
              </p>
              <button
                type="button"
                onClick={() => void refreshSession()}
                className="rounded-md border px-3 py-1.5 text-sm font-semibold"
              >
                Try again
              </button>
            </div>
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
                onClick={handleSignOut}
                className="rounded-md border px-3 py-1.5 text-xs font-semibold"
              >
                Use a different account
              </button>
              {roleError && !roleQuery.isError && !roleQuery.data && (
                <button
                  type="button"
                  onClick={() => {
                    setRoleError("");
                    setStatus("");
                    void roleQuery.refetch();
                  }}
                  className="rounded-md border px-3 py-1.5 text-xs font-semibold"
                >
                  Try again
                </button>
              )}
              {roleError && roleQuery.isError && (
                <button
                  type="button"
                  onClick={() => {
                    setRoleError("");
                    void roleQuery.refetch();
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
