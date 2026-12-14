import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { BrandLockup } from "@/components/lg/Brand";
import { SignInForm } from "@/components/lg/SignInForm";
import { safeRedirect } from "@/lib/safe-redirect";
import { getSwitchboardRole } from "@/lib/switchboard.functions";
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

function homeForRole(role: string | null): string {
  if (role === "admin") return "/admin";
  if (role === "operator") return "/switchboard";
  if (role === "partner_viewer") return "/institution";
  return "/";
}

function Login() {
  const { redirect } = Route.useSearch();
  const router = useRouter();
  const getRole = useServerFn(getSwitchboardRole);
  const { session, loading, signOut } = useSession();
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (!session) return;
    let active = true;
    void (async () => {
      let target = redirect;
      if (!target) {
        setStatus("Finding your workspace…");
        try {
          target = homeForRole(await getRole());
        } catch {
          target = "/";
        }
      }
      if (active) void router.history.push(safeRedirect(target));
    })();
    return () => {
      active = false;
    };
  }, [session, redirect, getRole, router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-lg">
        <Link to="/" aria-label="LocalGrow home">
          <BrandLockup />
        </Link>
        <section className="card-surface mt-6 p-6">
          <h1 className="font-display text-2xl font-semibold">Sign in</h1>
          {loading ? (
            <p role="status" className="mt-3 text-sm text-muted-foreground">
              Checking sign-in…
            </p>
          ) : session ? (
            <div className="mt-3 space-y-3 text-sm">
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
            </div>
          ) : (
            <>
              <p className="mt-2 mb-4 text-sm text-muted-foreground">
                Operator and admin workspaces need a provisioned account. We'll email you a one-time
                sign-in link.
              </p>
              <SignInForm redirectTo={redirect ?? ""} />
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
