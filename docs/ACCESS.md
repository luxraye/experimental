# Access and roles

Sign-in is a one-time email link (`/login`). Accounts are **not** self-service: `shouldCreateUser` is off, so a person must first exist in Supabase Auth.

## Grant a role

Create the user in Supabase → Authentication → Users, then run in the SQL editor:

```sql
insert into public.switchboard_members (user_id, role)
select id, 'operator' from auth.users where email = 'person@example.com'
on conflict (user_id) do update set role = excluded.role;
```

Roles: `operator` (import, approve, onboard farmers), `admin` (everything operator can, plus the Administrator view), `partner_viewer` (read approved aggregates only). Extension officers who onboard farmers need `operator`.

## Supabase redirect URLs

Authentication → URL Configuration. Site URL `https://localgrow-preview.vercel.app`; add Redirect URLs `https://localgrow-preview.vercel.app/login` and `http://localhost:5173/login` (add your production domain when you have one).
