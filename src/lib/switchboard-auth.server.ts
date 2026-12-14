import { z } from "zod";
import { hasOperatorAccess } from "@/data/switchboard";
import { postgrest } from "@/lib/switchboard-postgrest.server";

const switchboardRoleSchema = z.enum(["operator", "admin", "partner_viewer"]);

export async function requireSwitchboardOperatorAccess(): Promise<void> {
  const role = switchboardRoleSchema
    .nullable()
    .parse(await postgrest("rpc/switchboard_current_role", { method: "POST", body: "{}" }));
  if (!hasOperatorAccess(role)) {
    throw new Error("Forbidden: operator or admin access is required.");
  }
}
