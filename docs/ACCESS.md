# Access and roles

Sign-in uses the email and password of an account already provisioned in Supabase Auth (`/login`). There is no self-service sign-up; create users in Supabase Auth before they can sign in.

## Grant a role

Create the user in Supabase → Authentication → Users, then run in the SQL editor:

```sql
insert into public.switchboard_members (user_id, role)
select id, 'operator' from auth.users where email = 'person@example.com'
on conflict (user_id) do update set role = excluded.role;
```

Roles: `operator` (import, approve, onboard farmers), `admin` (everything operator can, plus the Administrator view), `partner_viewer` (read approved aggregates only). Extension officers who onboard farmers need `operator`.

## Supabase password sign-in

Password sign-in does not use the email-link redirect flow, so no Supabase redirect URL is required for login. Configure the Site URL and allowed redirect URLs only if enabling email confirmation, password recovery, or another email-based auth flow.
