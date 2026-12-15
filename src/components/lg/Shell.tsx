import { Link, useLocation } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { BrandLockup } from "@/components/lg/Brand";
import { PhotoPanel } from "@/components/lg/PhotoPanel";
import {
  DASHBOARD_ROLE_LABEL,
  DASHBOARD_ROLE_NAV,
  dashboardHome,
  dashboardRoleOwnsPath,
  workspaceRoleForDashboardRole,
  type DashboardRole,
  type WorkspaceRole,
} from "@/lib/dashboard-roles";
import { useDashboardRole } from "@/lib/use-dashboard-role";
import { SUPABASE_CONFIGURED, useSession } from "@/lib/use-session";

export type Role = WorkspaceRole;

export type AppVisual = {
  src: string;
  alt: string;
  caption: string;
};

type AppShellProps = {
  role: Role;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
  wide?: boolean;
  visual?: AppVisual;
};

type AccessState = "checking" | "signed_out" | "unassigned" | "denied" | "error" | "allowed";

export function AppShell(props: AppShellProps) {
  const pathname = useLocation({ select: (location) => location.pathname });
  const { session, userId, loading, error: sessionError, signOut, refreshSession } = useSession();
  const roleQuery = useDashboardRole(userId);
  const [signOutError, setSignOutError] = useState("");
  const assignedRole = roleQuery.data ?? null;
  const currentAccess: AccessState = !SUPABASE_CONFIGURED
    ? "error"
    : loading
      ? "checking"
      : !session && sessionError
        ? "error"
        : !session
          ? "signed_out"
          : roleQuery.isPending
            ? "checking"
            : roleQuery.isError && roleQuery.data === undefined
              ? "error"
              : !assignedRole
                ? "unassigned"
                : dashboardRoleOwnsPath(assignedRole, pathname)
                  ? "allowed"
                  : "denied";

  function handleSignOut() {
    setSignOutError("");
    void signOut().catch((cause: unknown) => {
      setSignOutError(cause instanceof Error ? cause.message : "Could not sign out.");
    });
  }

  if (currentAccess === "checking") {
    return (
      <AppShellLayout
        {...props}
        role={props.role}
        email={session?.user.email ?? null}
        onSignOut={handleSignOut}
        signOutError={signOutError}
      >
        <section role="status" aria-busy="true" className="space-y-3">
          <p className="text-sm text-muted-foreground">Opening your workspace…</p>
          <div aria-hidden="true" className="h-20 animate-pulse rounded-lg bg-muted" />
          <div aria-hidden="true" className="h-32 animate-pulse rounded-lg bg-muted" />
        </section>
      </AppShellLayout>
    );
  }

  if (currentAccess !== "allowed" || !assignedRole) {
    return (
      <WorkspaceAccessPage
        state={currentAccess}
        email={session?.user.email ?? null}
        role={assignedRole}
        pathname={pathname}
        signOutError={signOutError}
        onRetry={() => {
          if (!session && sessionError) void refreshSession();
          else void roleQuery.refetch();
        }}
        onSignOut={handleSignOut}
      />
    );
  }

  return (
    <AppShellLayout
      {...props}
      role={workspaceRoleForDashboardRole(assignedRole)}
      email={session?.user.email ?? null}
      onSignOut={handleSignOut}
      signOutError={signOutError}
    />
  );
}

function WorkspaceAccessPage({
  state,
  email,
  role,
  pathname,
  signOutError,
  onRetry,
  onSignOut,
}: {
  state: AccessState;
  email: string | null;
  role: DashboardRole | null;
  pathname: string;
  signOutError: string;
  onRetry: () => void;
  onSignOut: () => void;
}) {
  const title =
    state === "signed_out"
      ? "Sign in to continue"
      : state === "denied" || state === "unassigned"
        ? "Workspace access"
        : "Workspace unavailable";

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-lg">
        <Link to="/" aria-label="LocalGrow home">
          <BrandLockup />
        </Link>
        <section className="card-surface mt-6 p-6">
          <h1 className="font-display text-2xl font-semibold">{title}</h1>
          <p
            className="mt-3 flex items-center gap-3 text-sm text-muted-foreground"
            role="status"
            aria-live="polite"
          >
            {state === "signed_out" &&
              (SUPABASE_CONFIGURED
                ? "Sign in with your email and password or Google account to open this workspace."
                : "Accounts aren't configured on this deployment.")}
            {state === "unassigned" &&
              "Your account doesn't have a workspace role yet. Ask a LocalGrow administrator to assign one."}
            {state === "denied" &&
              `This page isn't part of your assigned ${role ? DASHBOARD_ROLE_LABEL[workspaceRoleForDashboardRole(role)] : ""} workspace.`}
            {state === "error" &&
              (SUPABASE_CONFIGURED
                ? "We couldn't verify your sign-in or workspace. Check your connection and try again."
                : "Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to enable accounts.")}
          </p>
          {signOutError && (
            <p role="alert" className="mt-3 text-sm text-destructive">
              {signOutError}
            </p>
          )}
          {state === "signed_out" && SUPABASE_CONFIGURED && (
            <Link
              to="/login"
              search={{ redirect: pathname }}
              className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Open sign in
            </Link>
          )}
          {role && state === "denied" && (
            <Link
              to={dashboardHome(role)}
              className="mt-5 inline-flex min-h-11 items-center rounded-lg border px-4 py-2.5 text-sm font-semibold hover:bg-muted"
            >
              Go to your workspace
            </Link>
          )}
          {state === "error" && SUPABASE_CONFIGURED && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-5 inline-flex min-h-11 items-center rounded-lg border px-4 py-2.5 text-sm font-semibold hover:bg-muted"
            >
              Try again
            </button>
          )}
          {(state === "denied" || state === "unassigned") && (
            <button
              type="button"
              onClick={onSignOut}
              className="ml-3 mt-5 inline-flex min-h-11 items-center rounded-lg border px-4 py-2.5 text-sm font-semibold hover:bg-muted"
            >
              Sign out{email ? ` · ${email}` : ""}
            </button>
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

function AccountControl({
  className,
  email,
  error,
  onSignOut,
}: {
  className?: string;
  email: string | null;
  error: string;
  onSignOut: () => void;
}) {
  return (
    <div>
      <button type="button" onClick={onSignOut} className={className} title={email ?? "Sign out"}>
        Sign out
      </button>
      {error && (
        <p role="alert" className="px-3 text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

function AppShellLayout({
  role,
  title,
  subtitle,
  actions,
  children,
  wide,
  visual,
  email,
  onSignOut,
  signOutError,
}: AppShellProps & {
  role: Role;
  email: string | null;
  onSignOut: () => void;
  signOutError: string;
}) {
  return (
    <div className="lg-app-shell">
      <aside className="lg-sidebar" aria-label="LocalGrow workspace navigation">
        <Link to="/" className="lg-sidebar-brand" aria-label="LocalGrow home">
          <BrandLockup />
        </Link>
        <div className="lg-sidebar-status">Workspace</div>
        <p className="lg-sidebar-section-label">{DASHBOARD_ROLE_LABEL[role]}</p>
        <nav className="lg-sidebar-nav" aria-label={`${DASHBOARD_ROLE_LABEL[role]} navigation`}>
          {DASHBOARD_ROLE_NAV[role].map((item) => (
            <NavigationLink key={item.to} item={item} role={role} />
          ))}
        </nav>
        <div className="lg-sidebar-bottom">
          <Link to="/" className="lg-nav-link">
            <span className="lg-nav-marker" aria-hidden="true" />
            Home
          </Link>
          <AccountControl
            className="lg-nav-link"
            email={email}
            error={signOutError}
            onSignOut={onSignOut}
          />
        </div>
      </aside>

      <div className="lg-main-column">
        <header className="lg-mobile-bar">
          <div className="lg-mobile-bar-top">
            <Link to="/" aria-label="LocalGrow home">
              <BrandLockup compact />
            </Link>
            <span className="lg-mobile-role">{DASHBOARD_ROLE_LABEL[role]}</span>
          </div>
          <nav className="lg-mobile-nav" aria-label={`${DASHBOARD_ROLE_LABEL[role]} navigation`}>
            {DASHBOARD_ROLE_NAV[role].map((item) => (
              <NavigationLink key={item.to} item={item} role={role} />
            ))}
          </nav>
        </header>

        <div className="lg-workbar">
          <span className="lg-workbar-context">
            LocalGrow <span aria-hidden="true">/</span> Workspace
          </span>
          <span className="lg-workbar-role">{DASHBOARD_ROLE_LABEL[role]}</span>
        </div>

        <main className="lg-app-main">
          <div className={`lg-page-content ${wide ? "max-w-[96rem]" : "max-w-[78rem]"}`}>
            <section
              className={`lg-page-intro${visual ? " lg-page-intro--visual" : ""}`}
              aria-labelledby="page-title"
            >
              <div className="lg-page-intro-copy">
                <h1 id="page-title">{title}</h1>
                {subtitle && <p>{subtitle}</p>}
                {actions && <div className="lg-page-intro-actions">{actions}</div>}
              </div>
              {visual && <PhotoPanel src={visual.src} alt={visual.alt} caption={visual.caption} />}
            </section>
            {children}
            <footer className="lg-app-footer">
              <p>
                No sample records are displayed. Workspace data appears when a verified source is
                connected.
              </p>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}

function NavigationLink({ item, role }: { item: { label: string; to: string }; role: Role }) {
  return (
    <Link
      to={item.to}
      className="lg-nav-link"
      activeProps={{ className: "is-active" }}
      activeOptions={{
        exact:
          item.to === "/farmer" ||
          item.to === "/admin" ||
          item.to === "/officer" ||
          item.to === "/buyer" ||
          item.to === "/institution" ||
          item.to === "/marketplace" ||
          item.to === "/switchboard",
      }}
      aria-label={`${item.label} · ${DASHBOARD_ROLE_LABEL[role]}`}
    >
      <span className="lg-nav-marker" aria-hidden="true" />
      {item.label}
    </Link>
  );
}
