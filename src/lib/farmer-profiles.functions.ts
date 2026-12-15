import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { farmerProfileInputSchema, type FarmerProfileInput } from "@/lib/farmer-onboarding";
import { postgrest } from "@/lib/switchboard-postgrest.server";

const farmerProfileSchema = z.object({
  farmerId: z.string(),
  sourceSystem: z.string(),
  sourceRecordId: z.string().nullable(),
  email: z.string().nullable(),
  name: z.string(),
  location: z.string().nullable(),
  district: z.string().nullable(),
  phone: z.string().nullable(),
  channel: z.enum(["Web", "WhatsApp", "USSD"]).nullable(),
  programme: z.string().nullable(),
  crops: z.array(z.string()),
  plots: z.number().int().nullable(),
  waterSource: z.string().nullable(),
  totalLandHeldHa: z.number().nullable(),
  activelyCultivatedHa: z.number().nullable(),
  status: z.enum(["active", "archived"]),
  linkedUserId: z.string().uuid().nullable(),
  linkedUserEmail: z.string().nullable(),
  linkedEmailConfirmedAt: z.string().nullable(),
  suggestedUserId: z.string().uuid().nullable(),
  suggestedUserEmail: z.string().nullable(),
  matchingRecordCount: z.number().int().nonnegative(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type FarmerProfile = z.infer<typeof farmerProfileSchema>;

const saveResultSchema = z.object({
  records: z.array(z.object({ farmerId: z.string(), updated: z.boolean() })),
  created: z.number().int().nonnegative(),
  updated: z.number().int().nonnegative(),
});

export const listFarmerProfiles = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async () => {
    const result = await postgrest("rpc/admin_list_farmer_profiles", {
      method: "POST",
      body: "{}",
    });
    return z.array(farmerProfileSchema).parse(result);
  });

export const saveFarmerProfiles = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z.object({ records: z.array(farmerProfileInputSchema).min(1).max(200) }).parse(input),
  )
  .handler(async ({ data }) => {
    const result = await postgrest("rpc/admin_save_farmer_profiles", {
      method: "POST",
      body: JSON.stringify({ p_rows: data.records satisfies FarmerProfileInput[] }),
    });
    return saveResultSchema.parse(result);
  });

export const setFarmerProfileStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({ farmerId: z.string().min(1).max(64), status: z.enum(["active", "archived"]) })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const result = await postgrest("rpc/admin_set_farmer_profile_status", {
      method: "POST",
      body: JSON.stringify({ p_farmer_id: data.farmerId, p_status: data.status }),
    });
    return z.object({ farmerId: z.string(), status: z.enum(["active", "archived"]) }).parse(result);
  });

export const linkFarmerAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z.object({ farmerId: z.string().min(1).max(64), userId: z.string().uuid() }).parse(input),
  )
  .handler(async ({ data }) => {
    const result = await postgrest("rpc/admin_link_farmer_account", {
      method: "POST",
      body: JSON.stringify({ p_farmer_id: data.farmerId, p_user_id: data.userId }),
    });
    return z
      .object({ farmerId: z.string(), userId: z.string().uuid(), linked: z.literal(true) })
      .parse(result);
  });

export const unlinkFarmerAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z.object({ farmerId: z.string().min(1).max(64) }).parse(input),
  )
  .handler(async ({ data }) => {
    const result = await postgrest("rpc/admin_unlink_farmer_account", {
      method: "POST",
      body: JSON.stringify({ p_farmer_id: data.farmerId }),
    });
    return z.object({ farmerId: z.string(), unlinked: z.literal(true) }).parse(result);
  });

export const getMyFarmerProfile = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async () => {
    const result = await postgrest("rpc/get_my_farmer_profile", {
      method: "POST",
      body: "{}",
    });
    return farmerProfileSchema
      .pick({
        farmerId: true,
        name: true,
        email: true,
        location: true,
        district: true,
        phone: true,
        channel: true,
        programme: true,
        crops: true,
        plots: true,
        waterSource: true,
        totalLandHeldHa: true,
        activelyCultivatedHa: true,
      })
      .nullable()
      .parse(result);
  });

export const listActiveFarmerIds = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async () => {
    const result = await postgrest("rpc/switchboard_get_active_farmer_ids", {
      method: "POST",
      body: "{}",
    });
    return z.array(z.string().min(1).max(64)).parse(result);
  });
