# Accounts, roles, and workspace access

LocalGrow supports email/password and Google sign-in through Supabase Auth. Public self-sign-up is limited to farmer accounts. Every account has one `dashboard_role`; an administrator assigns buyer, institution, admin, officer, marketplace, or operator roles. All workspaces are protected. `/` and `/demo` remain public.

## Database setup

The user explicitly authorized additive account/data activation on the existing production Supabase project. Both `20261215120000_user_profiles_and_roles.sql` and `20261215130000_production_board.sql` have been applied there. The existing Auth account was preserved and backfilled as the administrator; verification found one Auth user, one profile, and one admin. No test account or invitation was created.

The migration creates `public.user_profiles`, adds a profile for each existing Auth user without deleting or changing the Auth account, and installs a trigger for future sign-ups. Existing switchboard roles map to app roles as follows:

| Existing `switchboard_members.role` | `user_profiles.dashboard_role` |
| ----------------------------------- | ------------------------------ |
| `admin`                             | `admin`                        |
| `operator`                          | `operator`                     |
| `partner_viewer`                    | `institution`                  |
| no membership                       | `farmer`                       |

New sign-ups default to `farmer`. The admin interface changes the profile role through a security-definer RPC; `admin`, `operator`, and `institution` roles are synchronized with the existing switchboard permissions. Other app roles do not receive switchboard membership. Admins cannot remove their own administrator role through the interface or RPC.

Institution accounts map to the existing `partner_viewer` switchboard role and are limited to aggregate partner surfaces. They do not receive farmer-detail, onboarding, production, or matching routes.

## Supabase Auth configuration

Production currently has email/password and Google enabled, public sign-up enabled, and email confirmation required. The Site URL is `https://localgrow-alt.vercel.app`; the app origin and `/login` are in the redirect allowlist. These are verified project settings, not defaults guaranteed in another environment.

For another Supabase project:

1. Configure the email confirmation policy intentionally. When enabled, users must confirm their address before their first session; the app displays a confirmation notice.
2. Enable **Google** and configure the OAuth client ID and secret in Supabase; never put the secret in app code or commit it.
3. Set the Site URL to the exact app origin and add exact redirect URLs ending in `/login`. Add preview origins individually; avoid broad wildcard allowlists.
4. In the Google OAuth client, add Supabase's callback URL, `https://<project-ref>.supabase.co/auth/v1/callback`, as an authorized redirect URI.

The app's Google OAuth flow redirects back to the current origin's `/login` route. Email/password sign-in itself does not need a redirect URL. Password recovery is not included in this phase.

## Bootstrap the first administrator

The current production project already has an administrator. For a separate environment with no administrator, use the SQL editor after applying the profile migration. Replace the placeholder email with the exact existing Auth user's email, then verify the statements affect one account:

```sql
begin;

update public.user_profiles
set dashboard_role = 'admin',
    updated_at = now()
where user_id = (
  select id from auth.users where lower(email) = lower('person@example.com')
);

insert into public.switchboard_members (user_id, role)
select id, 'admin'
from auth.users
where lower(email) = lower('person@example.com')
on conflict (user_id) do update set role = excluded.role;

commit;
```

After an administrator exists, assign roles or invite non-farmer accounts from **Admin → User management**. Invitations are sent by the deployed `admin-provision-user` Supabase Edge Function; the recipient sets a password through the invitation flow. No invitation has been sent during activation. The admin list is limited to the first 500 profiles.

## Environment

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` for the client build, plus `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` for server functions. The switchboard server functions forward the signed-in user's access token and rely on row-level security. The invitation Edge Function uses Supabase's built-in server-side service role; no service-role key is stored in Vercel or client code. Its gateway JWT check is disabled to support CORS preflight, so the handler validates the bearer token and requires the caller's admin role itself.

## Rollback

The profile/role migration is additive. To roll it back, first export any new profile-role assignments needed for recovery, then run this in the same project:

```sql
drop trigger if exists create_user_profile_after_auth_insert on auth.users;
drop function if exists public.create_user_profile_for_auth_user();
drop function if exists public.set_user_dashboard_role(uuid, text);
drop function if exists public.current_dashboard_role();
drop table if exists public.user_profiles;
```

This removes the new profile and role-management layer only. It does not delete Supabase Auth users or the existing `switchboard_members` table. Accounts remain in Auth but cannot access LocalGrow workspaces until the profile layer is restored or replaced.

## Farmer registry and onboarding

The additive migration `20261215210000_farmer_onboarding_and_supply_links.sql` defines the farmer registry, onboarding RPCs, verified-email match suggestions, account linking, and supply-reference checks. It has **not** been applied to the production Supabase project. Do not apply it there for testing; use a separate staging project first.

Admins and extension officers can create or update farmer records manually or import a CSV (up to 2 MB and 200 rows). The required CSV headers are:

```text
farmerId,email,name,location,district,phone,channel,programme,crops,plots,waterSource,totalLandHeldHa,activelyCultivatedHa
```

`farmerId` may be blank for new records; the database assigns the stable LocalGrow ID. Crops are separated with semicolons or vertical bars. An optional `sourceRecordId` column can preserve a source-system record key. CSV import does not create Supabase Auth accounts.

The LocalGrow farmer ID is the primary join key. A verified, exact, unambiguous email match is only a suggestion; an administrator must explicitly link the account. No account is auto-linked by sign-up or CSV import. Linked farmers see their own active profile in the farmer workspace; admins and officers can view the registry. Only administrators can archive/reactivate records or link/unlink accounts.

Production-cycle imports must reference an active LocalGrow farmer ID. The Switchboard loads the active ID register for validation, the staging RPC checks references again, and a database trigger checks again when records are approved. Archived IDs are excluded from new supply records. The `DEMO-LG` CSVs under `docs/test-data/` are flow-check examples only and must not be imported into production.
