import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { DASHBOARD_ROLE_VALUES, type DashboardRole } from "@/lib/dashboard-roles";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { postgrest } from "@/lib/switchboard-postgrest.server";

const roleSchema = z.enum(DASHBOARD_ROLE_VALUES);

const userProfileSchema = z.object({
  user_id: z.string().uuid(),
  email: z.string().nullable(),
  display_name: z.string().nullable(),
  dashboard_role: roleSchema,
  created_at: z.string(),
});

export type UserProfile = z.infer<typeof userProfileSchema>;

async function currentRole(): Promise<DashboardRole | null> {
  return roleSchema.nullable().parse(
    await postgrest("rpc/current_dashboard_role", {
      method: "POST",
      body: "{}",
    }),
  );
}

export const getCurrentDashboardRole = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(currentRole);

export const listUserProfiles = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async () => {
    if ((await currentRole()) !== "admin") {
      throw new Error("Forbidden: administrator access is required.");
    }

    const query = new URLSearchParams({
      select: "user_id,email,display_name,dashboard_role,created_at",
      order: "created_at.asc",
      limit: "500",
    });
    return z.array(userProfileSchema).parse(await postgrest(`user_profiles?${query.toString()}`));
  });

export const setUserDashboardRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        userId: z.string().uuid(),
        role: roleSchema,
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    await postgrest("rpc/set_user_dashboard_role", {
      method: "POST",
      body: JSON.stringify({ target_user_id: data.userId, new_role: data.role }),
    });
    return null;
  });
