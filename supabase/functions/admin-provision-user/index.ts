import { createClient } from "npm:@supabase/supabase-js@2";

const PROVISIONABLE_ROLES = new Set([
  "buyer",
  "institution",
  "admin",
  "officer",
  "marketplace",
  "operator",
]);
const ALLOWED_ORIGINS = new Set([
  "https://localgrow-alt.vercel.app",
  "http://localhost:5173",
  "http://localhost:8080",
]);

function response(status: number, body: Record<string, string>, origin: string | null) {
  const headers = new Headers({
    "Cache-Control": "no-store",
    "Content-Type": "application/json; charset=utf-8",
    Vary: "Origin",
    "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  });
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    headers.set("Access-Control-Allow-Origin", origin);
  }
  return new Response(status === 204 ? null : JSON.stringify(body), { status, headers });
}

Deno.serve(async (request) => {
  const origin = request.headers.get("Origin");
  if (origin && !ALLOWED_ORIGINS.has(origin)) {
    return response(403, { error: "This app origin is not allowed to send invitations." }, null);
  }

  if (request.method === "OPTIONS") {
    return response(204, {}, origin);
  }
  if (request.method !== "POST") {
    return response(405, { error: "Use POST to invite an account." }, origin);
  }

  const authorization = request.headers.get("Authorization");
  const token = authorization?.match(/^Bearer (.+)$/i)?.[1];
  if (!token) {
    return response(401, { error: "Sign in with an administrator account to continue." }, origin);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const publishableKey =
    Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !publishableKey || !serviceRoleKey) {
    console.error("Admin invitation function is missing Supabase runtime configuration.");
    return response(
      503,
      { error: "Account invitations are not configured on this project." },
      origin,
    );
  }

  const userClient = createClient(supabaseUrl, publishableKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: userResult, error: userError } = await userClient.auth.getUser(token);
  if (userError || !userResult.user) {
    return response(401, { error: "Your session is invalid or expired. Sign in again." }, origin);
  }

  const { data: currentRole, error: roleError } = await userClient.rpc("current_dashboard_role");
  if (roleError) {
    console.error("Admin invitation role lookup failed.", roleError.code);
    return response(503, { error: "Could not verify administrator access. Try again." }, origin);
  }
  if (currentRole !== "admin") {
    return response(403, { error: "Only administrators can invite workspace accounts." }, origin);
  }

  const contentLength = Number(request.headers.get("Content-Length") ?? "0");
  if (contentLength > 4096) {
    return response(413, { error: "The invitation request is too large." }, origin);
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return response(400, { error: "The invitation details must be valid JSON." }, origin);
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return response(400, { error: "Provide an email address and workspace role." }, origin);
  }

  const input = payload as Record<string, unknown>;
  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  const displayName = typeof input.displayName === "string" ? input.displayName.trim() : "";
  const role = typeof input.role === "string" ? input.role : "";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(email)) {
    return response(400, { error: "Enter a valid email address." }, origin);
  }
  if (displayName.length > 120) {
    return response(400, { error: "Names must be 120 characters or fewer." }, origin);
  }
  if (!PROVISIONABLE_ROLES.has(role)) {
    return response(400, { error: "Choose an account role that can be provisioned." }, origin);
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const appOrigin = origin ?? "https://localgrow-alt.vercel.app";
  const { data: inviteResult, error: inviteError } = await adminClient.auth.admin.inviteUserByEmail(
    email,
    {
      data: displayName ? { full_name: displayName } : {},
      redirectTo: new URL("/login", appOrigin).toString(),
    },
  );
  if (inviteError || !inviteResult.user) {
    if (/already registered|already exists/i.test(inviteError?.message ?? "")) {
      return response(
        409,
        {
          error: "This email already has an account. Find it below and assign its workspace role.",
        },
        origin,
      );
    }
    if (
      /redirect.*(not allowed|allowlist)|not allowed.*redirect/i.test(inviteError?.message ?? "")
    ) {
      return response(
        400,
        {
          error:
            "The invitation return URL is not allowlisted. Add the app's /login URL under Supabase Authentication → URL Configuration.",
        },
        origin,
      );
    }
    console.error("Supabase could not create an account invitation.", inviteError?.code);
    return response(
      502,
      { error: "Supabase could not send the invitation. Check Auth email delivery and try again." },
      origin,
    );
  }

  const { error: assignmentError } = await userClient.rpc("set_user_dashboard_role", {
    target_user_id: inviteResult.user.id,
    new_role: role,
  });
  if (assignmentError) {
    console.error("Invited account role assignment failed.", assignmentError.code);
    const { error: cleanupError } = await adminClient.auth.admin.deleteUser(inviteResult.user.id);
    if (cleanupError) {
      console.error("Failed to remove an invitation with an unassigned role.", cleanupError.code);
      return response(
        500,
        {
          error:
            "The invitation was sent, but its role could not be assigned or the account removed. Do not ask the recipient to accept it; review this account in Supabase Auth.",
        },
        origin,
      );
    }
    return response(
      503,
      {
        error:
          "Role assignment failed and the invitation was canceled. Verify the profile-role migration, then retry.",
      },
      origin,
    );
  }

  return response(200, { email: inviteResult.user.email ?? email, role }, origin);
});
