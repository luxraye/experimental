import assert from "node:assert/strict";
import test from "node:test";
import { dashboardRoleOwnsPath } from "@/lib/dashboard-roles";

test("institution roles stay within aggregate partner workspaces", () => {
  assert.equal(dashboardRoleOwnsPath("institution", "/institution"), true);
  assert.equal(dashboardRoleOwnsPath("institution", "/switchboard"), true);
  assert.equal(dashboardRoleOwnsPath("institution", "/institution/farmers/f01"), false);
  assert.equal(dashboardRoleOwnsPath("institution", "/admin/onboard"), false);
  assert.equal(dashboardRoleOwnsPath("institution", "/production"), false);
  assert.equal(dashboardRoleOwnsPath("admin", "/institution/farmers/f01"), true);
});

test("workspace prefixes do not grant neighboring routes", () => {
  assert.equal(dashboardRoleOwnsPath("farmer", "/farmer/assessment"), true);
  assert.equal(dashboardRoleOwnsPath("farmer", "/farmer-tools"), false);
  assert.equal(dashboardRoleOwnsPath("farmer", "/admin"), false);
});

test("each role can open its assigned workspace sections", () => {
  const roles = [
    "farmer",
    "buyer",
    "institution",
    "admin",
    "officer",
    "marketplace",
    "operator",
  ] as const;
  const routes: Record<(typeof roles)[number], readonly string[]> = {
    farmer: ["/farmer", "/farmer/assessment", "/farmer/plan", "/farmer/payments", "/production"],
    buyer: ["/buyer", "/buyer/matching", "/segments", "/production"],
    institution: ["/institution", "/switchboard"],
    admin: [
      "/admin",
      "/switchboard",
      "/admin/onboard",
      "/production",
      "/buyer/matching",
      "/institution",
      "/segments",
      "/institution/farmers/farmer-1",
    ],
    officer: ["/officer", "/admin/onboard", "/production"],
    marketplace: ["/marketplace", "/production", "/farmer/payments"],
    operator: ["/switchboard", "/institution"],
  };

  for (const role of roles) {
    for (const path of routes[role]) {
      assert.equal(dashboardRoleOwnsPath(role, path), true, `${role}: ${path}`);
    }
  }
});

test("workspace access does not cross role boundaries", () => {
  assert.equal(dashboardRoleOwnsPath("farmer", "/admin"), false);
  assert.equal(dashboardRoleOwnsPath("buyer", "/institution"), false);
  assert.equal(dashboardRoleOwnsPath("institution", "/production"), false);
  assert.equal(dashboardRoleOwnsPath("operator", "/admin"), false);
});
