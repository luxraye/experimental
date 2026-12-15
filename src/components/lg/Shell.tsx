import { Link, useLocation } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, MessageCircle, Smartphone } from "lucide-react";
import { useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { BrandLockup } from "@/components/lg/Brand";
import { SignInForm } from "@/components/lg/SignInForm";
import { readStoredRole, writeStoredRole } from "@/lib/role-store";
import { SUPABASE_CONFIGURED, useSession } from "@/lib/use-session";
import { EcosystemInsights } from "@/components/lg/EcosystemInsights";
import { PhotoPanel } from "@/components/lg/PhotoPanel";
import { hasOperatorAccess } from "@/data/switchboard";
import { getSwitchboardRole } from "@/lib/switchboard.functions";

export type Role =
  "farmer" | "buyer" | "institution" | "admin" | "officer" | "marketplace" | "switchboard";

type NavItem = { label: string; to: string };

const NAV: Record<Role, NavItem[]> = {
  farmer: [
    { label: "Messages", to: "/farmer" },
    { label: "Readiness", to: "/farmer/assessment" },
    { label: "Improvement plan", to: "/farmer/plan" },
    { label: "Harvest updates", to: "/production" },
    { label: "Payment options", to: "/farmer/payments" },
  ],
  buyer: [
    { label: "Requirements", to: "/buyer" },
    { label: "Matching", to: "/buyer/matching" },
    { label: "Supply board", to: "/production" },
    { label: "Buyer segments", to: "/segments" },
  ],
  institution: [
    { label: "Partner dashboard", to: "/institution" },
    { label: "Data Switchboard", to: "/switchboard" },
    { label: "Farmer detail", to: "/institution/farmers/f01" },
    { label: "Production pipeline", to: "/production" },
    { label: "Matching", to: "/buyer/matching" },
    { label: "Onboard farmers", to: "/admin/onboard" },
  ],
  officer: [
    { label: "My farmers", to: "/officer" },
    { label: "Onboard farmers", to: "/admin/onboard" },
    { label: "Production board", to: "/production" },
  ],
  marketplace: [
    { label: "Harvest Window", to: "/marketplace" },
    { label: "Supply board", to: "/production" },
    { label: "Payment pathways", to: "/farmer/payments" },
  ],
  admin: [
    { label: "System view", to: "/admin" },
    { label: "Data Switchboard", to: "/switchboard" },
    { label: "Onboard farmers", to: "/admin/onboard" },
    { label: "Production board", to: "/production" },
    { label: "Matching", to: "/buyer/matching" },
    { label: "Portfolio", to: "/institution" },
    { label: "Buyer segments", to: "/segments" },
  ],
  switchboard: [
    { label: "Data Switchboard", to: "/switchboard" },
    { label: "Partner dashboard", to: "/institution" },
  ],
};

const ROLE_LABEL: Record<Role, string> = {
  farmer: "Farmer",
  buyer: "Buyer / Procurement",
  institution: "Partnering Institutions",
  admin: "Admin · LocalGrow",
  officer: "Extension Officer",
  marketplace: "Marketplace / Aggregator",
  switchboard: "Data Switchboard",
};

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

type AdminAppShellProps = Omit<AppShellProps, "role"> & { role: "admin" };
type AdminAccess = "checking" | "signed_out" | "allowed" | "denied" | "error";

export function AppShell(props: AppShellProps) {
  if (props.role === "admin") return <AdminAppShell {...props} role="admin" />;
  return <AppShellLayout {...props} />;
}

function AdminAppShell(props: AdminAppShellProps) {
  const getRole = useServerFn(getSwitchboardRole);
  const { session, userId, loading } = useSession();
  const [result, setResult] = useState<"checking" | "allowed" | "denied" | "error">("checking");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (loading || !userId) return;
    let active = true;
    setResult("checking");
    void getRole()
      .then((role) => {
        if (active) setResult(hasOperatorAccess(role) ? "allowed" : "denied");
      })
      .catch(() => {
        if (active) setResult("error");
      });
    return () => {
      active = false;
    };
  }, [attempt, getRole, loading, userId]);

  const access: AdminAccess = loading ? "checking" : !session ? "signed_out" : result;
  if (access === "allowed") return <AppShellLayout {...props} />;
  return (
    <AdminAccessPage
      state={access}
      title={props.title}
      email={session?.user.email ?? null}
      onRetry={() => {
        setResult("checking");
        setAttempt((current) => current + 1);
      }}
    />
  );
}

function AdminAccessPage({
  state,
  title,
  email,
  onRetry,
}: {
  state: AdminAccess;
  title: string;
  email: string | null;
  onRetry: () => void;
}) {
  const pathname = useLocation({ select: (l) => l.pathname });
  const { signOut } = useSession();
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-lg">
        <Link to="/" aria-label="LocalGrow home">
          <BrandLockup />
        </Link>
        <section className="card-surface mt-6 p-6">
          <h1 className="font-display text-2xl font-semibold">
            {state === "checking" ? title : "Administrator access"}
          </h1>
          <p
            className={
              state === "checking"
                ? "mt-2 flex items-center gap-3 text-sm text-muted-foreground"
                : "mt-2 text-sm text-muted-foreground"
            }
            role="status"
            aria-live="polite"
            aria-busy={state === "checking"}
          >
            {state === "checking" && (
              <>
                <Loader2
                  aria-hidden="true"
                  className="size-4 shrink-0 animate-spin text-primary motion-reduce:animate-none"
                />
                <span>Setting up your tools…</span>
              </>
            )}
            {state === "signed_out" &&
              (SUPABASE_CONFIGURED
                ? "Sign in with your provisioned account to open this section."
                : "Sign-in isn't configured on this deployment, so this section can't be opened.")}
            {state === "denied" &&
              `Signed in as ${email ?? "your account"}, but this account has no operator or admin role. Extension officers and admins need the operator or admin role; ask a LocalGrow admin to grant it.`}
            {state === "error" &&
              "We couldn't verify your permissions. Check your connection and try again; if it keeps failing, the data store may be unavailable."}
          </p>
          {state === "signed_out" && SUPABASE_CONFIGURED && (
            <div className="mt-4">
              <SignInForm />
            </div>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {state === "signed_out" && SUPABASE_CONFIGURED && (
              <Link
                to="/login"
                search={{ redirect: pathname }}
                className="rounded-lg border px-4 py-2 text-sm font-semibold hover:bg-muted"
              >
                Open sign-in page
              </Link>
            )}
            {(state === "error" || state === "denied") && (
              <button
                type="button"
                onClick={onRetry}
                className="rounded-lg border px-4 py-2 text-sm font-semibold hover:bg-muted"
              >
                {state === "denied" ? "Check again" : "Try again"}
              </button>
            )}
            {state === "denied" && (
              <button
                type="button"
                onClick={() => void signOut()}
                className="rounded-lg border px-4 py-2 text-sm font-semibold hover:bg-muted"
              >
                Sign out
              </button>
            )}
            <Link to="/" className="text-sm text-muted-foreground underline">
              Return home
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

function roleOwnsPath(role: Role, pathname: string): boolean {
  return NAV[role].some(
    (item) => pathname === item.to || (item.to !== "/" && pathname.startsWith(`${item.to}/`)),
  );
}

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Pages declare a default role, but shared pages (production board, matching, payments…) belong
 * to several roles. Keep the role the user came in as whenever its nav also contains this page.
 */
function useActiveRole(pageRole: Role): Role {
  const pathname = useLocation({ select: (l) => l.pathname });
  const [role, setRole] = useState<Role>(pageRole);
  useIsoLayoutEffect(() => {
    const stored = readStoredRole() as Role | null;
    const next = stored && stored in NAV && roleOwnsPath(stored, pathname) ? stored : pageRole;
    setRole(next);
    writeStoredRole(next);
  }, [pageRole, pathname]);
  return role;
}

function AccountControl({ className }: { className?: string }) {
  const { session, loading, signOut } = useSession();
  const pathname = useLocation({ select: (l) => l.pathname });
  if (!SUPABASE_CONFIGURED || loading) return null;
  if (!session) {
    return (
      <Link to="/login" search={{ redirect: pathname }} className={className}>
        Sign in
      </Link>
    );
  }
  return (
    <button
      type="button"
      onClick={() => void signOut()}
      className={className}
      title={session.user.email ?? ""}
    >
      Sign out
    </button>
  );
}

function AppShellLayout({
  role: pageRole,
  title,
  subtitle,
  actions,
  children,
  wide,
  visual,
}: AppShellProps) {
  const role = useActiveRole(pageRole);
  return (
    <div className="lg-app-shell">
      <aside className="lg-sidebar" aria-label="LocalGrow workspace navigation">
        <Link to="/" className="lg-sidebar-brand" aria-label="LocalGrow home">
          <BrandLockup />
        </Link>
        <div className="lg-sidebar-status">
          <span className="lg-status-dot" />
          Field operations
        </div>
        <p className="lg-sidebar-section-label">Workspace</p>
        <nav className="lg-sidebar-nav" aria-label={`${ROLE_LABEL[role]} navigation`}>
          {NAV[role].map((item) => (
            <NavigationLink key={item.to} item={item} role={role} />
          ))}
        </nav>
        <div className="lg-sidebar-bottom">
          <Link to="/" className="lg-nav-link" aria-label="Switch view">
            <span className="lg-nav-marker" aria-hidden="true" />
            Switch view
          </Link>
          <AccountControl className="lg-nav-link" />
          <EcosystemInsights className="lg-insights-trigger" />
        </div>
      </aside>

      <div className="lg-main-column">
        <header className="lg-mobile-bar">
          <div className="lg-mobile-bar-top">
            <Link to="/" aria-label="LocalGrow home">
              <BrandLockup compact />
            </Link>
            <Link to="/" className="lg-mobile-role" aria-label="Switch view">
              {ROLE_LABEL[role]} · switch
            </Link>
            <EcosystemInsights className="lg-insights-trigger lg-mobile-insights-trigger" />
          </div>
          <nav className="lg-mobile-nav" aria-label={`${ROLE_LABEL[role]} navigation`}>
            {NAV[role].map((item) => (
              <NavigationLink key={item.to} item={item} role={role} />
            ))}
          </nav>
        </header>

        <div className="lg-workbar">
          <span className="lg-workbar-context">
            <span className="lg-status-dot" />
            LocalGrow <span aria-hidden="true">/</span> Workspace
          </span>
          <span className="lg-workbar-role">{ROLE_LABEL[role]}</span>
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
                Readiness is buyer-specific; certification, delivery and payment stay with partners.
              </p>
              <div className="lg-app-footer-contact">
                <span className="inline-flex items-center gap-1.5">
                  <MessageCircle className="size-3.5" /> WhatsApp: +267 74 000 111
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Smartphone className="size-3.5" /> USSD: *123*45#
                </span>
              </div>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}

function NavigationLink({ item, role }: { item: NavItem; role: Role }) {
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
      aria-label={`${item.label} · ${ROLE_LABEL[role]}`}
    >
      <span className="lg-nav-marker" aria-hidden="true" />
      {item.label}
    </Link>
  );
}
