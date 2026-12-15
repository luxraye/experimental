create sequence if not exists public.localgrow_farmer_id_seq;

create table if not exists public.farmer_profiles (
  farmer_id text primary key default (
    'LGF-' || lpad(nextval('public.localgrow_farmer_id_seq')::text, 6, '0')
  ),
  source_system text not null default 'localgrow_admin',
  source_record_id text,
  email text,
  name text not null check (length(trim(name)) between 1 and 120),
  location text check (location is null or length(location) <= 120),
  district text check (district is null or length(district) <= 120),
  phone text check (phone is null or length(phone) <= 40),
  channel text check (channel is null or channel in ('Web', 'WhatsApp', 'USSD')),
  programme text check (programme is null or length(programme) <= 120),
  crops text[] not null default '{}',
  plots integer check (plots is null or plots >= 0),
  water_source text check (water_source is null or length(water_source) <= 120),
  total_land_held_ha numeric(12, 2) check (total_land_held_ha is null or total_land_held_ha >= 0),
  actively_cultivated_ha numeric(12, 2) check (
    actively_cultivated_ha is null or actively_cultivated_ha >= 0
  ),
  status text not null default 'active' check (status in ('active', 'archived')),
  linked_user_id uuid unique references auth.users (id) on delete set null,
  created_by uuid not null references auth.users (id),
  updated_by uuid not null references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (source_system, source_record_id),
  check (
    total_land_held_ha is null
    or actively_cultivated_ha is null
    or actively_cultivated_ha <= total_land_held_ha
  )
);

create index if not exists farmer_profiles_email_idx
  on public.farmer_profiles (lower(email))
  where email is not null;

create index if not exists farmer_profiles_status_idx
  on public.farmer_profiles (status, farmer_id);

alter table public.user_profiles
  add column if not exists email_confirmed_at timestamptz;

update public.user_profiles as profile
set email_confirmed_at = auth_user.email_confirmed_at
from auth.users as auth_user
where auth_user.id = profile.user_id
  and profile.email_confirmed_at is distinct from auth_user.email_confirmed_at;

create or replace function public.create_user_profile_for_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.user_profiles (user_id, email, display_name, email_confirmed_at)
  values (
    new.id,
    new.email,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      nullif(new.raw_user_meta_data ->> 'name', ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), '')
    ),
    new.email_confirmed_at
  )
  on conflict (user_id) do update
  set email = excluded.email,
      display_name = coalesce(excluded.display_name, public.user_profiles.display_name),
      email_confirmed_at = excluded.email_confirmed_at,
      updated_at = now();
  return new;
end;
$$;

drop trigger if exists create_user_profile_after_auth_insert on auth.users;
create trigger create_user_profile_after_auth_insert
  after insert or update of email, raw_user_meta_data, email_confirmed_at on auth.users
  for each row execute function public.create_user_profile_for_auth_user();

alter table public.farmer_profiles enable row level security;

create policy "Admins and officers or the linked farmer can view farmer profiles"
  on public.farmer_profiles for select to authenticated
  using (
    public.current_dashboard_role() in ('admin', 'officer')
    or linked_user_id = auth.uid()
  );

revoke all on public.farmer_profiles from anon, authenticated;
grant select on public.farmer_profiles to authenticated;
revoke all on sequence public.localgrow_farmer_id_seq from public, anon, authenticated;

create or replace function public.admin_save_farmer_profiles(p_rows jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_role text;
  v_item jsonb;
  v_farmer_id text;
  v_target_id text;
  v_source_system text;
  v_source_record_id text;
  v_email text;
  v_name text;
  v_channel text;
  v_plots integer;
  v_total_land numeric(12, 2);
  v_active_land numeric(12, 2);
  v_updated boolean;
  v_created_count integer := 0;
  v_updated_count integer := 0;
  v_result jsonb := '[]'::jsonb;
begin
  v_role := public.current_dashboard_role();
  if v_role is null or v_role not in ('admin', 'officer') then
    raise exception 'Administrator or officer access is required' using errcode = '42501';
  end if;
  if p_rows is null or jsonb_typeof(p_rows) is distinct from 'array' then
    raise exception 'Farmer records must be provided as a JSON array' using errcode = '22023';
  end if;
  if jsonb_array_length(p_rows) < 1 or jsonb_array_length(p_rows) > 200 then
    raise exception 'Save between 1 and 200 farmer records at a time' using errcode = '22023';
  end if;
  if exists (
    select 1
    from jsonb_array_elements(p_rows) as rows(item)
    where jsonb_typeof(item) <> 'object'
      or nullif(trim(item ->> 'name'), '') is null
      or length(item ->> 'name') > 120
      or length(coalesce(item ->> 'farmerId', '')) > 64
      or length(coalesce(item ->> 'sourceSystem', '')) > 80
      or length(coalesce(item ->> 'sourceRecordId', '')) > 128
      or length(coalesce(item ->> 'email', '')) > 254
      or (
        nullif(trim(item ->> 'email'), '') is not null
        and trim(item ->> 'email') !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
      )
      or jsonb_typeof(item -> 'crops') is distinct from 'array'
      or case
        when jsonb_typeof(item -> 'crops') = 'array'
          then jsonb_array_length(item -> 'crops') > 20
        else true
      end
      or exists (
        select 1
        from jsonb_array_elements(
          case
            when jsonb_typeof(item -> 'crops') = 'array' then item -> 'crops'
            else '[]'::jsonb
          end
        ) as crops(value)
        where jsonb_typeof(crops.value) <> 'string'
          or length(trim(crops.value #>> '{}')) = 0
          or length(crops.value #>> '{}') > 80
      )
      or coalesce(item ->> 'channel', '') not in ('', 'Web', 'WhatsApp', 'USSD')
      or (
        nullif(item ->> 'plots', '') is not null
        and item ->> 'plots' !~ '^[0-9]{1,6}$'
      )
      or (
        nullif(item ->> 'totalLandHeldHa', '') is not null
        and item ->> 'totalLandHeldHa' !~ '^[0-9]{1,9}(\.[0-9]{1,2})?$'
      )
      or (
        nullif(item ->> 'activelyCultivatedHa', '') is not null
        and item ->> 'activelyCultivatedHa' !~ '^[0-9]{1,9}(\.[0-9]{1,2})?$'
      )
      or length(coalesce(item ->> 'location', '')) > 120
      or length(coalesce(item ->> 'district', '')) > 120
      or length(coalesce(item ->> 'phone', '')) > 40
      or length(coalesce(item ->> 'programme', '')) > 120
      or length(coalesce(item ->> 'waterSource', '')) > 120
  ) then
    raise exception 'One or more farmer records have invalid fields' using errcode = '22023';
  end if;
  if exists (
    select 1
    from jsonb_array_elements(p_rows) as rows(item)
    where nullif(trim(item ->> 'farmerId'), '') is not null
    group by trim(item ->> 'farmerId')
    having count(*) > 1
  ) then
    raise exception 'A farmer ID appears more than once in this upload' using errcode = '22023';
  end if;
  if exists (
    select 1
    from jsonb_array_elements(p_rows) as rows(item)
    where nullif(trim(item ->> 'sourceRecordId'), '') is not null
    group by coalesce(nullif(trim(item ->> 'sourceSystem'), ''), 'localgrow_admin'),
      trim(item ->> 'sourceRecordId')
    having count(*) > 1
  ) then
    raise exception 'A source record ID appears more than once in this upload' using errcode = '22023';
  end if;

  for v_item in select value from jsonb_array_elements(p_rows)
  loop
    v_farmer_id := nullif(trim(v_item ->> 'farmerId'), '');
    v_source_system := coalesce(nullif(trim(v_item ->> 'sourceSystem'), ''), 'localgrow_admin');
    v_source_record_id := nullif(trim(v_item ->> 'sourceRecordId'), '');
    v_email := nullif(lower(trim(v_item ->> 'email')), '');
    v_name := trim(v_item ->> 'name');
    v_channel := nullif(trim(v_item ->> 'channel'), '');
    v_plots := nullif(v_item ->> 'plots', '')::integer;
    v_total_land := nullif(v_item ->> 'totalLandHeldHa', '')::numeric;
    v_active_land := nullif(v_item ->> 'activelyCultivatedHa', '')::numeric;
    if v_total_land is not null and v_active_land is not null
       and v_active_land > v_total_land then
      raise exception 'Cultivated land cannot exceed total land held' using errcode = '22023';
    end if;
    v_target_id := null;
    v_updated := false;

    if v_farmer_id is not null then
      select farmer_id into v_target_id
      from public.farmer_profiles
      where farmer_id = v_farmer_id
      for update;
    end if;

    if v_target_id is null and v_source_record_id is not null then
      select farmer_id into v_target_id
      from public.farmer_profiles
      where source_system = v_source_system
        and source_record_id = v_source_record_id
      for update;
      if v_farmer_id is not null and v_target_id is not null then
        raise exception 'The source record is already assigned to a different LocalGrow farmer ID'
          using errcode = '23505';
      end if;
    end if;

    if v_target_id is not null then
      update public.farmer_profiles
      set source_system = v_source_system,
          source_record_id = v_source_record_id,
          email = v_email,
          name = v_name,
          location = nullif(trim(v_item ->> 'location'), ''),
          district = nullif(trim(v_item ->> 'district'), ''),
          phone = nullif(trim(v_item ->> 'phone'), ''),
          channel = v_channel,
          programme = nullif(trim(v_item ->> 'programme'), ''),
          crops = array(
            select trim(value #>> '{}')
            from jsonb_array_elements(v_item -> 'crops') as crops(value)
          ),
          plots = v_plots,
          water_source = nullif(trim(v_item ->> 'waterSource'), ''),
          total_land_held_ha = v_total_land,
          actively_cultivated_ha = v_active_land,
          updated_by = auth.uid(),
          updated_at = now()
      where farmer_id = v_target_id;
      v_updated := true;
      v_updated_count := v_updated_count + 1;
    elsif v_farmer_id is not null then
      insert into public.farmer_profiles (
        farmer_id, source_system, source_record_id, email, name, location, district, phone,
        channel, programme, crops, plots, water_source, total_land_held_ha,
        actively_cultivated_ha, created_by, updated_by
      )
      values (
        v_farmer_id, v_source_system, v_source_record_id, v_email, v_name,
        nullif(trim(v_item ->> 'location'), ''), nullif(trim(v_item ->> 'district'), ''),
        nullif(trim(v_item ->> 'phone'), ''), v_channel, nullif(trim(v_item ->> 'programme'), ''),
        array(
          select trim(value #>> '{}')
          from jsonb_array_elements(v_item -> 'crops') as crops(value)
        ),
        v_plots, nullif(trim(v_item ->> 'waterSource'), ''), v_total_land, v_active_land,
        auth.uid(), auth.uid()
      )
      returning farmer_id into v_target_id;
      v_created_count := v_created_count + 1;
    else
      insert into public.farmer_profiles (
        source_system, source_record_id, email, name, location, district, phone,
        channel, programme, crops, plots, water_source, total_land_held_ha,
        actively_cultivated_ha, created_by, updated_by
      )
      values (
        v_source_system, v_source_record_id, v_email, v_name,
        nullif(trim(v_item ->> 'location'), ''), nullif(trim(v_item ->> 'district'), ''),
        nullif(trim(v_item ->> 'phone'), ''), v_channel, nullif(trim(v_item ->> 'programme'), ''),
        array(
          select trim(value #>> '{}')
          from jsonb_array_elements(v_item -> 'crops') as crops(value)
        ),
        v_plots, nullif(trim(v_item ->> 'waterSource'), ''), v_total_land, v_active_land,
        auth.uid(), auth.uid()
      )
      returning farmer_id into v_target_id;
      v_created_count := v_created_count + 1;
    end if;

    v_result := v_result || jsonb_build_array(
      jsonb_build_object('farmerId', v_target_id, 'updated', v_updated)
    );
  end loop;

  return jsonb_build_object(
    'records', v_result,
    'created', v_created_count,
    'updated', v_updated_count
  );
end;
$$;

create or replace function public.admin_list_farmer_profiles()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_role text;
begin
  v_role := public.current_dashboard_role();
  if v_role is null or v_role not in ('admin', 'officer') then
    raise exception 'Administrator or officer access is required' using errcode = '42501';
  end if;

  return (
    select coalesce(jsonb_agg(jsonb_build_object(
      'farmerId', farmer.farmer_id,
      'sourceSystem', farmer.source_system,
      'sourceRecordId', farmer.source_record_id,
      'email', farmer.email,
      'name', farmer.name,
      'location', farmer.location,
      'district', farmer.district,
      'phone', farmer.phone,
      'channel', farmer.channel,
      'programme', farmer.programme,
      'crops', farmer.crops,
      'plots', farmer.plots,
      'waterSource', farmer.water_source,
      'totalLandHeldHa', farmer.total_land_held_ha,
      'activelyCultivatedHa', farmer.actively_cultivated_ha,
      'status', farmer.status,
      'linkedUserId', farmer.linked_user_id,
      'linkedUserEmail', linked.email,
      'linkedEmailConfirmedAt', linked.email_confirmed_at,
      'suggestedUserId', suggestion.user_id,
      'suggestedUserEmail', suggestion.email,
      'matchingRecordCount', (
        select count(*)::integer
        from public.farmer_profiles as same_email
        where same_email.status = 'active'
          and same_email.email is not null
          and lower(trim(same_email.email)) = lower(trim(farmer.email))
      ),
      'createdAt', farmer.created_at,
      'updatedAt', farmer.updated_at
    ) order by farmer.created_at desc, farmer.farmer_id), '[]'::jsonb)
    from public.farmer_profiles as farmer
    left join public.user_profiles as linked on linked.user_id = farmer.linked_user_id
    left join lateral (
      select
        case when count(*) = 1 then max(profile.user_id::text)::uuid else null end as user_id,
        case when count(*) = 1 then max(profile.email) else null end as email
      from public.user_profiles as profile
      where farmer.email is not null
        and lower(trim(profile.email)) = lower(trim(farmer.email))
        and profile.email_confirmed_at is not null
        and profile.dashboard_role = 'farmer'
        and not exists (
          select 1 from public.farmer_profiles as already_linked
          where already_linked.linked_user_id = profile.user_id
        )
    ) as suggestion on true
  );
end;
$$;

create or replace function public.admin_set_farmer_profile_status(p_farmer_id text, p_status text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_role text;
  v_status text;
begin
  v_role := public.current_dashboard_role();
  if v_role is distinct from 'admin' then
    raise exception 'Administrator access is required' using errcode = '42501';
  end if;
  if p_status is null or p_status not in ('active', 'archived') then
    raise exception 'Unsupported farmer profile status' using errcode = '22023';
  end if;

  update public.farmer_profiles
  set status = p_status,
      updated_by = auth.uid(),
      updated_at = now()
  where farmer_id = p_farmer_id
  returning status into v_status;
  if not found then
    raise exception 'Farmer profile not found' using errcode = 'P0002';
  end if;
  return jsonb_build_object('farmerId', p_farmer_id, 'status', v_status);
end;
$$;

create or replace function public.admin_link_farmer_account(p_farmer_id text, p_user_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_role text;
  v_farmer public.farmer_profiles%rowtype;
  v_account public.user_profiles%rowtype;
  v_matching_profiles integer;
  v_linked_farmer_id text;
begin
  v_role := public.current_dashboard_role();
  if v_role is distinct from 'admin' then
    raise exception 'Administrator access is required' using errcode = '42501';
  end if;

  select * into v_farmer
  from public.farmer_profiles
  where farmer_id = p_farmer_id
  for update;
  if not found then
    raise exception 'Farmer profile not found' using errcode = 'P0002';
  end if;
  if v_farmer.status <> 'active' or v_farmer.email is null then
    raise exception 'Activate the farmer profile and add an email before linking an account'
      using errcode = '22023';
  end if;

  select * into v_account
  from public.user_profiles
  where user_id = p_user_id;
  if not found or v_account.dashboard_role is distinct from 'farmer'
     or v_account.email_confirmed_at is null
     or lower(trim(v_account.email)) is distinct from lower(trim(v_farmer.email)) then
    raise exception 'Only a farmer account with a verified matching email can be linked'
      using errcode = '22023';
  end if;

  select count(*)::integer into v_matching_profiles
  from public.farmer_profiles
  where status = 'active'
    and lower(trim(email)) = lower(trim(v_farmer.email));
  if v_matching_profiles <> 1 then
    raise exception 'This email matches multiple farmer records; resolve the duplicate before linking'
      using errcode = '22023';
  end if;

  select farmer_id into v_linked_farmer_id
  from public.farmer_profiles
  where linked_user_id = p_user_id;
  if v_linked_farmer_id is not null and v_linked_farmer_id <> p_farmer_id then
    raise exception 'This account is already linked to another farmer record' using errcode = '23505';
  end if;
  if v_farmer.linked_user_id is not null and v_farmer.linked_user_id <> p_user_id then
    raise exception 'This farmer record is already linked to another account' using errcode = '23505';
  end if;

  update public.farmer_profiles
  set linked_user_id = p_user_id,
      updated_by = auth.uid(),
      updated_at = now()
  where farmer_id = p_farmer_id;
  return jsonb_build_object('farmerId', p_farmer_id, 'userId', p_user_id, 'linked', true);
end;
$$;

create or replace function public.admin_unlink_farmer_account(p_farmer_id text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_role text;
begin
  v_role := public.current_dashboard_role();
  if v_role is distinct from 'admin' then
    raise exception 'Administrator access is required' using errcode = '42501';
  end if;

  update public.farmer_profiles
  set linked_user_id = null,
      updated_by = auth.uid(),
      updated_at = now()
  where farmer_id = p_farmer_id;
  if not found then
    raise exception 'Farmer profile not found' using errcode = 'P0002';
  end if;
  return jsonb_build_object('farmerId', p_farmer_id, 'unlinked', true);
end;
$$;

create or replace function public.get_my_farmer_profile()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_role text;
  v_profile jsonb;
begin
  v_role := public.current_dashboard_role();
  if v_role is distinct from 'farmer' then
    raise exception 'Farmer workspace access is required' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'farmerId', farmer_id,
    'name', name,
    'email', email,
    'location', location,
    'district', district,
    'phone', phone,
    'channel', channel,
    'programme', programme,
    'crops', crops,
    'plots', plots,
    'waterSource', water_source,
    'totalLandHeldHa', total_land_held_ha,
    'activelyCultivatedHa', actively_cultivated_ha
  )
  into v_profile
  from public.farmer_profiles
  where linked_user_id = auth.uid()
    and status = 'active';
  return v_profile;
end;
$$;

create or replace function public.switchboard_get_active_farmer_ids()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.switchboard_has_role(array['operator', 'admin']) then
    raise exception 'Switchboard operator access required' using errcode = '42501';
  end if;

  return (
    select coalesce(jsonb_agg(farmer_id order by farmer_id), '[]'::jsonb)
    from public.farmer_profiles
    where status = 'active'
  );
end;
$$;

create or replace function public.switchboard_validate_farmer_reference()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_dataset_key text;
  v_farmer_id text;
begin
  select dataset_key into v_dataset_key
  from public.switchboard_import_batches
  where id = new.batch_id;

  if v_dataset_key = 'localgrow_production' and new.status in ('valid', 'accepted', 'duplicate') then
    v_farmer_id := new.canonical_record ->> 'farmerId';
    if not exists (
      select 1 from public.farmer_profiles
      where farmer_id = v_farmer_id and status = 'active'
    ) then
      raise exception 'Supply record references an unknown or inactive LocalGrow farmer ID'
        using errcode = '23503';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists switchboard_validate_farmer_reference on public.switchboard_import_rows;
create trigger switchboard_validate_farmer_reference
  before insert or update of canonical_record, status on public.switchboard_import_rows
  for each row execute function public.switchboard_validate_farmer_reference();

create or replace function public.switchboard_validate_approved_farmer_reference()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.dataset_key = 'localgrow_production'
     and not exists (
       select 1 from public.farmer_profiles
       where farmer_id = new.canonical_record ->> 'farmerId'
         and status = 'active'
     ) then
    raise exception 'Cannot approve supply for an unknown or inactive LocalGrow farmer ID'
      using errcode = '23503';
  end if;
  return new;
end;
$$;

drop trigger if exists switchboard_validate_approved_farmer_reference on public.switchboard_records;
create trigger switchboard_validate_approved_farmer_reference
  before insert on public.switchboard_records
  for each row execute function public.switchboard_validate_approved_farmer_reference();

revoke all on function public.create_user_profile_for_auth_user() from public;
revoke all on function public.admin_save_farmer_profiles(jsonb) from public, anon;
revoke all on function public.admin_list_farmer_profiles() from public, anon;
revoke all on function public.admin_set_farmer_profile_status(text, text) from public, anon;
revoke all on function public.admin_link_farmer_account(text, uuid) from public, anon;
revoke all on function public.admin_unlink_farmer_account(text) from public, anon;
revoke all on function public.get_my_farmer_profile() from public, anon;
revoke all on function public.switchboard_get_active_farmer_ids() from public, anon;
revoke all on function public.switchboard_validate_farmer_reference() from public, anon, authenticated;
revoke all on function public.switchboard_validate_approved_farmer_reference() from public, anon, authenticated;
grant execute on function public.admin_save_farmer_profiles(jsonb) to authenticated;
grant execute on function public.admin_list_farmer_profiles() to authenticated;
grant execute on function public.admin_set_farmer_profile_status(text, text) to authenticated;
grant execute on function public.admin_link_farmer_account(text, uuid) to authenticated;
grant execute on function public.admin_unlink_farmer_account(text) to authenticated;
grant execute on function public.get_my_farmer_profile() to authenticated;
grant execute on function public.switchboard_get_active_farmer_ids() to authenticated;
