export const DASHBOARD_ROLE_VALUES = [
  "farmer",
  "buyer",
  "institution",
  "admin",
  "officer",
  "marketplace",
  "operator",
] as const;

export const PROVISIONABLE_ROLE_VALUES = [
  "buyer",
  "institution",
  "admin",
  "officer",
  "marketplace",
  "operator",
] as const;

export type DashboardRole = (typeof DASHBOARD_ROLE_VALUES)[number];
export type ProvisionableDashboardRole = (typeof PROVISIONABLE_ROLE_VALUES)[number];
export type WorkspaceRole = Exclude<DashboardRole, "operator"> | "switchboard";
export type NavItem = { label: string; to: string };

export const DASHBOARD_ROLE_LABEL: Record<WorkspaceRole, string> = {
  farmer: "Farmer",
  buyer: "Buyer / Procurement",
  institution: "Partnering Institutions",
  admin: "Admin · LocalGrow",
  officer: "Extension Officer",
  marketplace: "Marketplace / Aggregator",
  switchboard: "Data Switchboard",
};

export const DASHBOARD_ROLE_NAV: Record<WorkspaceRole, NavItem[]> = {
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

const DASHBOARD_ROLE_ROUTE_PATTERNS: Partial<Record<DashboardRole, RegExp[]>> = {
  admin: [/^\/institution\/farmers\/[^/]+$/],
};

export function workspaceRoleForDashboardRole(role: DashboardRole): WorkspaceRole {
  return role === "operator" ? "switchboard" : role;
}

export function dashboardHome(role: DashboardRole): string {
  switch (role) {
    case "admin":
      return "/admin";
    case "operator":
      return "/switchboard";
    case "institution":
      return "/institution";
    case "buyer":
      return "/buyer";
    case "officer":
      return "/officer";
    case "marketplace":
      return "/marketplace";
    case "farmer":
      return "/farmer";
  }
}

export function dashboardRoleOwnsPath(role: DashboardRole, pathname: string): boolean {
  const workspaceRole = workspaceRoleForDashboardRole(role);
  return (
    DASHBOARD_ROLE_NAV[workspaceRole].some((item) => item.to === pathname) ||
    DASHBOARD_ROLE_ROUTE_PATTERNS[role]?.some((pattern) => pattern.test(pathname)) === true
  );
}
