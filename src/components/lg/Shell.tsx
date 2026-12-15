import { Link, useLocation } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2 } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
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
import { getCurrentDashboardRole } from "@/lib/user-profiles.functions";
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
  const getRole = useServerFn(getCurrentDashboardRole);
  const { session, userId, loading, signOut } = useSession();
  const [access, setAccess] = useState<AccessState>("checking");
  const [assignedRole, setAssignedRole] = useState<DashboardRole | null>(null);
  const [checkedKey, setCheckedKey] = useState("");
  const [attempt, setAttempt] = useState(0);
  const requestKey = `${userId ?? ""}:${pathname}`;

  useEffect(() => {
    if (!SUPABASE_CONFIGURED || loading) return;
    if (!userId) {
      setAssignedRole(null);
      setCheckedKey(requestKey);
      setAccess("signed_out");
      return;
    }

    let active = true;
    setAccess("checking");
    setCheckedKey(requestKey);
    void getRole()
      .then((role) => {
        if (!active) return;
        if (!role) {
          setAssignedRole(null);
          setAccess("unassigned");
          return;
        }
        setAssignedRole(role);
        setAccess(dashboardRoleOwnsPath(role, pathname) ? "allowed" : "denied");
      })
      .catch(() => {
        if (active) setAccess("error");
      });
    return () => {
      active = false;
    };
  }, [attempt, getRole, loading, pathname, requestKey, userId]);

  const currentAccess: AccessState = !SUPABASE_CONFIGURED
    ? "error"
    : loading || checkedKey !== requestKey
      ? "checking"
      : !session
        ? "signed_out"
        : access;

  if (currentAccess !== "allowed" || !assignedRole) {
    return (
      <WorkspaceAccessPage
        state={currentAccess}
        email={session?.user.email ?? null}
        role={assignedRole}
        pathname={pathname}
        onRetry={() => {
          setAccess("checking");
          setAttempt((current) => current + 1);
        }}
        onSignOut={() => void signOut()}
      />
    );
  }

  return (
    <AppShellLayout
      {...props}
      role={workspaceRoleForDashboardRole(assignedRole)}
      email={session?.user.email ?? null}
      onSignOut={() => void signOut()}
    />
  );
}

function WorkspaceAccessPage({
  state,
  email,
  role,
  pathname,
  onRetry,
  onSignOut,
}: {
  state: AccessState;
  email: string | null;
  role: DashboardRole | null;
  pathname: string;
  onRetry: () => void;
  onSignOut: () => void;
}) {
  const checking = state === "checking";
  const title =
    state === "signed_out"
      ? "Sign in to continue"
      : state === "denied" || state === "unassigned"
        ? "Workspace access"
        : checking
          ? "Checking your workspace"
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
            aria-busy={checking}
          >
            {checking && (
              <Loader2
                aria-hidden="true"
                className="size-4 shrink-0 animate-spin text-primary motion-reduce:animate-none"
              />
            )}
            {state === "checking" && "Setting up your tools…"}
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
                ? "We couldn't verify your workspace. Check your connection and try again."
                : "Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to enable accounts.")}
          </p>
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
  onSignOut,
}: {
  className?: string;
  email: string | null;
  onSignOut: () => void;
}) {
  return (
    <button type="button" onClick={onSignOut} className={className} title={email ?? "Sign out"}>
      Sign out
    </button>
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
}: AppShellProps & { role: Role; email: string | null; onSignOut: () => void }) {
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
          <AccountControl className="lg-nav-link" email={email} onSignOut={onSignOut} />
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
