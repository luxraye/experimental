# Accounts, roles, and workspace access

LocalGrow supports email/password and Google sign-in through Supabase Auth. Public self-sign-up is limited to farmer accounts. Every account has one `dashboard_role`; an administrator assigns buyer, institution, admin, officer, marketplace, or operator roles. All workspaces are protected. `/` and `/demo` remain public.

## Database setup

Apply `supabase/migrations/20261215120000_user_profiles_and_roles.sql` only to a non-production Supabase project first. The linked project is marked production; do not apply this migration or change its Auth settings without explicit approval.

The migration creates `public.user_profiles`, adds a profile for each existing Auth user without deleting or changing the Auth account, and installs a trigger for future sign-ups. Existing switchboard roles map to app roles as follows:

| Existing `switchboard_members.role` | `user_profiles.dashboard_role` |
|---|---|
| `admin` | `admin` |
| `operator` | `operator` |
| `partner_viewer` | `institution` |
| no membership | `farmer` |

New sign-ups default to `farmer`. The admin interface changes the profile role through a security-definer RPC; `admin`, `operator`, and `institution` roles are synchronized with the existing switchboard permissions. Other app roles do not receive switchboard membership. Admins cannot remove their own administrator role through the interface or RPC.

Institution accounts map to the existing `partner_viewer` switchboard role and are limited to aggregate partner surfaces. They do not receive farmer-detail, onboarding, production, or matching routes.

## Supabase Auth configuration

In the Supabase project dashboard:

1. Under **Authentication → Sign In / Providers → Email**, disable email confirmation for the selected account policy. If it remains enabled, Supabase requires the user to confirm their address before the first session; the app displays a confirmation notice.
2. Enable **Google** under **Authentication → Sign In / Providers**. Configure the OAuth client ID and secret in Supabase; never put the secret in app code or commit it.
3. Under **Authentication → URL Configuration**, set the Site URL to the exact app origin and add exact redirect URLs ending in `/login`, for example `http://localhost:5173/login` and `https://localgrow-alt.vercel.app/login`. Add each preview origin individually when needed; avoid broad wildcard allowlists.
4. In the Google OAuth client, add Supabase's callback URL, `https://<project-ref>.supabase.co/auth/v1/callback`, as an authorized redirect URI. Supabase shows the project-specific value in its Google provider settings.

The app's Google OAuth flow redirects back to the current origin's `/login` route. Email/password sign-in itself does not need a redirect URL. Password recovery is not included in this phase.

## Bootstrap the first administrator

When no administrator exists, use the Supabase SQL editor for the non-production project after applying the migration. Replace the placeholder email with the exact existing Auth user's email, then verify both statements affected one account:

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

After an administrator exists, assign roles from **Admin → User management**. The admin list is limited to the first 500 profiles.

## Environment

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` for the client build, plus `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` for server functions. The server forwards the signed-in user's access token and relies on row-level security; it does not need a service-role key.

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
