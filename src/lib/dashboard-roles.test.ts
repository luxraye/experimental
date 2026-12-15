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
