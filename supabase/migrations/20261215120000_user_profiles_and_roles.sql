create table if not exists public.user_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text,
  display_name text,
  dashboard_role text not null default 'farmer'
    check (dashboard_role in ('farmer', 'buyer', 'institution', 'admin', 'officer', 'marketplace', 'operator')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.user_profiles (user_id, email, display_name, dashboard_role)
select
  u.id,
  u.email,
  coalesce(
    nullif(u.raw_user_meta_data ->> 'full_name', ''),
    nullif(u.raw_user_meta_data ->> 'name', ''),
    nullif(split_part(coalesce(u.email, ''), '@', 1), '')
  ),
  case m.role
    when 'admin' then 'admin'
    when 'operator' then 'operator'
    when 'partner_viewer' then 'institution'
    else 'farmer'
  end
from auth.users as u
left join public.switchboard_members as m on m.user_id = u.id
on conflict (user_id) do nothing;

create or replace function public.current_dashboard_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select p.dashboard_role
  from public.user_profiles as p
  where p.user_id = auth.uid()
  limit 1
$$;

create or replace function public.set_user_dashboard_role(target_user_id uuid, new_role text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if public.current_dashboard_role() is distinct from 'admin' then
    raise exception 'Administrator access is required' using errcode = '42501';
  end if;

  if new_role is null or new_role not in ('farmer', 'buyer', 'institution', 'admin', 'officer', 'marketplace', 'operator') then
    raise exception 'Unsupported dashboard role' using errcode = '22023';
  end if;

  if target_user_id = auth.uid() and new_role <> 'admin' then
    raise exception 'Administrators cannot remove their own administrator role' using errcode = '42501';
  end if;

  update public.user_profiles
  set dashboard_role = new_role,
      updated_at = now()
  where user_id = target_user_id;

  if not found then
    raise exception 'User profile not found' using errcode = 'P0002';
  end if;

  delete from public.switchboard_members
  where user_id = target_user_id;

  if new_role = 'admin' then
    insert into public.switchboard_members (user_id, role)
    values (target_user_id, 'admin');
  elsif new_role = 'operator' then
    insert into public.switchboard_members (user_id, role)
    values (target_user_id, 'operator');
  elsif new_role = 'institution' then
    insert into public.switchboard_members (user_id, role)
    values (target_user_id, 'partner_viewer');
  end if;
end;
$$;

create or replace function public.create_user_profile_for_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.user_profiles (user_id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      nullif(new.raw_user_meta_data ->> 'name', ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), '')
    )
  )
  on conflict (user_id) do update
  set email = excluded.email,
      display_name = coalesce(excluded.display_name, public.user_profiles.display_name),
      updated_at = now();
  return new;
end;
$$;

drop trigger if exists create_user_profile_after_auth_insert on auth.users;
create trigger create_user_profile_after_auth_insert
  after insert or update of email, raw_user_meta_data on auth.users
  for each row execute function public.create_user_profile_for_auth_user();

alter table public.user_profiles enable row level security;

create policy "Users can view their own profile and admins can view all profiles"
  on public.user_profiles for select to authenticated
  using (user_id = auth.uid() or public.current_dashboard_role() = 'admin');

revoke all on public.user_profiles from anon, authenticated;
grant select on public.user_profiles to authenticated;

revoke all on function public.current_dashboard_role() from public;
grant execute on function public.current_dashboard_role() to authenticated;

revoke all on function public.set_user_dashboard_role(uuid, text) from public;
grant execute on function public.set_user_dashboard_role(uuid, text) to authenticated;

revoke all on function public.create_user_profile_for_auth_user() from public;
