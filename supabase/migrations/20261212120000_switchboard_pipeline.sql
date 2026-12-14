create table if not exists public.switchboard_members (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('operator', 'admin', 'partner_viewer')),
  created_at timestamptz not null default now()
);

create table if not exists public.switchboard_sources (
  id text primary key,
  name text not null,
  owner text not null,
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);

insert into public.switchboard_sources (id, name, owner)
values
  ('statistics_botswana', 'Statistics Botswana', 'Statistics Botswana'),
  ('localgrow', 'LocalGrow', 'LocalGrow')
on conflict (id) do nothing;

create table if not exists public.switchboard_import_batches (
  id uuid primary key default gen_random_uuid(),
  source_id text not null references public.switchboard_sources (id),
  dataset_key text not null check (dataset_key in ('statistics_observations', 'localgrow_production')),
  file_name text not null,
  file_sha256 text not null check (file_sha256 ~ '^[0-9a-f]{64}$'),
  mapping_sha256 text not null check (mapping_sha256 ~ '^[0-9a-f]{64}$'),
  source_mapping jsonb not null check (jsonb_typeof(source_mapping) = 'object'),
  schema_version text not null,
  status text not null default 'staged' check (status in ('staged', 'approved', 'rejected')),
  total_rows integer not null check (total_rows >= 0),
  valid_rows integer not null check (valid_rows >= 0),
  invalid_rows integer not null check (invalid_rows >= 0),
  approved_rows integer not null default 0 check (approved_rows >= 0),
  duplicate_rows integer not null default 0 check (duplicate_rows >= 0),
  created_by uuid not null references auth.users (id),
  approved_by uuid references auth.users (id),
  rejected_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  approved_at timestamptz,
  rejected_at timestamptz,
  unique (source_id, dataset_key, file_sha256, mapping_sha256, schema_version)
);

create table if not exists public.switchboard_import_rows (
  id bigint generated always as identity primary key,
  batch_id uuid not null references public.switchboard_import_batches (id) on delete cascade,
  row_number integer not null check (row_number > 0),
  raw_fields jsonb not null default '{}'::jsonb,
  canonical_record jsonb,
  record_key text,
  record_sha256 text check (record_sha256 is null or record_sha256 ~ '^[0-9a-f]{64}$'),
  issues jsonb not null default '[]'::jsonb check (jsonb_typeof(issues) = 'array'),
  status text not null check (status in ('valid', 'invalid', 'accepted', 'duplicate')),
  created_at timestamptz not null default now(),
  unique (batch_id, row_number)
);

create table if not exists public.switchboard_records (
  id bigint generated always as identity primary key,
  source_id text not null references public.switchboard_sources (id),
  dataset_key text not null check (dataset_key in ('statistics_observations', 'localgrow_production')),
  first_batch_id uuid not null references public.switchboard_import_batches (id),
  first_row_number integer not null check (first_row_number > 0),
  record_key text not null,
  record_sha256 text not null check (record_sha256 ~ '^[0-9a-f]{64}$'),
  canonical_record jsonb not null,
  created_at timestamptz not null default now(),
  unique (source_id, dataset_key, record_sha256)
);

create index if not exists switchboard_batches_created_idx
  on public.switchboard_import_batches (created_at desc);
create index if not exists switchboard_rows_batch_status_idx
  on public.switchboard_import_rows (batch_id, status);
create index if not exists switchboard_records_dataset_idx
  on public.switchboard_records (dataset_key, created_at desc);
create index if not exists switchboard_records_record_key_idx
  on public.switchboard_records (source_id, dataset_key, record_key, first_batch_id);

create or replace function public.switchboard_current_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select m.role
  from public.switchboard_members as m
  where m.user_id = auth.uid()
  limit 1
$$;

create or replace function public.switchboard_has_role(allowed_roles text[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.switchboard_members as m
    where m.user_id = auth.uid()
      and m.role = any (allowed_roles)
  )
$$;

create or replace function public.switchboard_is_iso_date(date_text text)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
declare
  parsed_date date;
begin
  if date_text is null or date_text !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then
    return false;
  end if;
  parsed_date := make_date(
    substring(date_text from 1 for 4)::integer,
    substring(date_text from 6 for 2)::integer,
    substring(date_text from 9 for 2)::integer
  );
  return to_char(parsed_date, 'YYYY-MM-DD') = date_text;
exception
  when others then return false;
end;
$$;

revoke all on function public.switchboard_current_role() from public;
revoke all on function public.switchboard_has_role(text[]) from public;
revoke all on function public.switchboard_is_iso_date(text) from public;
grant execute on function public.switchboard_current_role() to authenticated;
grant execute on function public.switchboard_has_role(text[]) to authenticated;

alter table public.switchboard_members enable row level security;
alter table public.switchboard_sources enable row level security;
alter table public.switchboard_import_batches enable row level security;
alter table public.switchboard_import_rows enable row level security;
alter table public.switchboard_records enable row level security;

create policy "Members can view their own role"
  on public.switchboard_members for select to authenticated
  using (user_id = auth.uid() or public.switchboard_has_role(array['admin']));

create policy "Switchboard members can view sources"
  on public.switchboard_sources for select to authenticated
  using (public.switchboard_has_role(array['operator', 'admin', 'partner_viewer']));

create policy "Operators can view import batches"
  on public.switchboard_import_batches for select to authenticated
  using (public.switchboard_has_role(array['operator', 'admin']));

create policy "Operators can view import rows"
  on public.switchboard_import_rows for select to authenticated
  using (public.switchboard_has_role(array['operator', 'admin']));

create policy "Operators can view source records"
  on public.switchboard_records for select to authenticated
  using (public.switchboard_has_role(array['operator', 'admin']));

grant select on public.switchboard_members to authenticated;
grant select on public.switchboard_sources to authenticated;
grant select on public.switchboard_import_batches to authenticated;
grant select on public.switchboard_import_rows to authenticated;
grant select on public.switchboard_records to authenticated;

create or replace function public.switchboard_stage_import(
  p_source_id text,
  p_dataset_key text,
  p_file_name text,
  p_file_sha256 text,
  p_mapping_sha256 text,
  p_source_mapping jsonb,
  p_schema_version text,
  p_rows jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_batch_id uuid;
  v_total integer;
  v_valid integer;
  v_invalid integer;
begin
  if not public.switchboard_has_role(array['operator', 'admin']) then
    raise exception 'Switchboard operator access required' using errcode = '42501';
  end if;
  if p_source_id is null or p_dataset_key is null then
    raise exception 'Source and dataset are required';
  end if;
  if p_dataset_key not in ('statistics_observations', 'localgrow_production') then
    raise exception 'Unsupported dataset key';
  end if;
  if (p_dataset_key = 'statistics_observations' and p_source_id <> 'statistics_botswana')
     or (p_dataset_key = 'localgrow_production' and p_source_id <> 'localgrow') then
    raise exception 'Dataset does not belong to the selected source';
  end if;
  if p_source_mapping is null or jsonb_typeof(p_source_mapping) <> 'object' then
    raise exception 'Invalid source mapping';
  end if;
  if (p_dataset_key = 'statistics_observations'
      and (jsonb_object_length(p_source_mapping) <> 5
        or not (p_source_mapping ?& array['geography', 'period', 'indicator', 'value', 'unit'])))
     or (p_dataset_key = 'localgrow_production'
      and (jsonb_object_length(p_source_mapping) <> 6
        or not (p_source_mapping ?& array['farmerId', 'crop', 'harvestStart', 'harvestEnd', 'volumeKg', 'supplyStatus']))) then
    raise exception 'Source mapping does not match the dataset contract';
  end if;
  if exists (
    select 1 from jsonb_each(p_source_mapping)
    where jsonb_typeof(value) <> 'string'
  ) then
    raise exception 'Source mapping values must be column names';
  end if;
  if exists (
    select 1 from jsonb_each_text(p_source_mapping) as mapping(field, source_column)
    where length(trim(source_column)) = 0
  ) then
    raise exception 'Source mapping contains an empty column';
  end if;
  if not exists (
    select 1 from public.switchboard_sources
    where id = p_source_id and enabled = true
  ) then
    raise exception 'Unknown or disabled source';
  end if;
  if p_rows is null or jsonb_typeof(p_rows) <> 'array' then
    raise exception 'Import rows must be a JSON array';
  end if;
  if jsonb_array_length(p_rows) = 0 or jsonb_array_length(p_rows) > 2000 then
    raise exception 'Import must contain between 1 and 2000 rows';
  end if;
  if exists (
    select 1
    from jsonb_array_elements(p_rows) as rows(item)
    where jsonb_typeof(item) <> 'object'
      or jsonb_typeof(item -> 'issues') is distinct from 'array'
      or jsonb_typeof(item -> 'rawFields') is distinct from 'object'
      or not (item ? 'rowNumber')
      or coalesce(item ->> 'rowNumber', '') !~ '^[1-9][0-9]*$'
  ) then
    raise exception 'Import rows must contain a positive row number, object fields and an issue array';
  end if;
  if exists (
    select 1
    from jsonb_array_elements(p_rows) as rows(item)
    where jsonb_array_length(item -> 'issues') = 0
      and (
        jsonb_typeof(item -> 'record') is distinct from 'object'
        or item -> 'record' ->> 'datasetKey' is distinct from p_dataset_key
        or nullif(trim(item ->> 'recordKey'), '') is null
        or coalesce(item ->> 'recordSha256', '') !~ '^[0-9a-f]{64}$'
        or (
          p_dataset_key = 'statistics_observations'
          and (
            nullif(trim(item -> 'record' ->> 'geography'), '') is null
            or nullif(trim(item -> 'record' ->> 'period'), '') is null
            or nullif(trim(item -> 'record' ->> 'indicator'), '') is null
            or nullif(trim(item -> 'record' ->> 'unit'), '') is null
            or coalesce(item -> 'record' ->> 'value', '') !~ '^-?[0-9]+(\.[0-9]+)?$'
            or (
              item -> 'record' ->> 'period' !~ '^[0-9]{4}$'
              and item -> 'record' ->> 'period' !~ '^[0-9]{4}-(0[1-9]|1[0-2])$'
            )
            or item -> 'record' ->> 'period' like '0000%'
          )
        )
        or (
          p_dataset_key = 'localgrow_production'
          and (
            nullif(trim(item -> 'record' ->> 'farmerId'), '') is null
            or nullif(trim(item -> 'record' ->> 'crop'), '') is null
            or not public.switchboard_is_iso_date(item -> 'record' ->> 'harvestStart')
            or not public.switchboard_is_iso_date(item -> 'record' ->> 'harvestEnd')
            or item -> 'record' ->> 'harvestEnd' < item -> 'record' ->> 'harvestStart'
            or coalesce(item -> 'record' ->> 'volumeKg', '') !~ '^[0-9]+(\.[0-9]+)?$'
            or coalesce(item -> 'record' ->> 'supplyStatus', '') not in ('Available', 'Committed', 'Matched')
          )
        )
      )
  ) then
    raise exception 'A valid import row does not match the dataset contract';
  end if;
  if exists (
    select 1
    from jsonb_array_elements(p_rows) as rows(item)
    cross join lateral jsonb_array_elements(item -> 'issues') as issue(value)
    where jsonb_typeof(issue.value) <> 'string'
  ) then
    raise exception 'Import row issues must be strings';
  end if;
  if exists (
    select 1
    from (
      select item ->> 'recordKey' as record_key
      from jsonb_array_elements(p_rows) as rows(item)
      where jsonb_array_length(item -> 'issues') = 0
    ) as valid_rows
    group by record_key
    having count(*) > 1
  ) then
    raise exception 'Duplicate canonical record keys must be reviewed before staging';
  end if;
  if p_file_name is null or length(p_file_name) = 0 or length(p_file_name) > 200 then
    raise exception 'Invalid file name';
  end if;
  v_total := jsonb_array_length(p_rows);
  select count(*) filter (where jsonb_array_length(coalesce(item -> 'issues', '[]'::jsonb)) = 0),
         count(*) filter (where jsonb_array_length(coalesce(item -> 'issues', '[]'::jsonb)) > 0)
    into v_valid, v_invalid
  from jsonb_array_elements(p_rows) as rows(item);

  insert into public.switchboard_import_batches (
    source_id, dataset_key, file_name, file_sha256, mapping_sha256, source_mapping,
    schema_version, total_rows, valid_rows, invalid_rows, created_by
  )
  values (
    p_source_id, p_dataset_key, p_file_name, p_file_sha256, p_mapping_sha256, p_source_mapping,
    p_schema_version, v_total, v_valid, v_invalid, auth.uid()
  )
  on conflict (source_id, dataset_key, file_sha256, mapping_sha256, schema_version) do nothing
  returning id into v_batch_id;

  if v_batch_id is null then
    select id into v_batch_id
    from public.switchboard_import_batches
    where source_id = p_source_id
      and dataset_key = p_dataset_key
      and file_sha256 = p_file_sha256
      and mapping_sha256 = p_mapping_sha256
      and schema_version = p_schema_version;
    return jsonb_build_object('batchId', v_batch_id, 'duplicateImport', true);
  end if;

  insert into public.switchboard_import_rows (
    batch_id, row_number, raw_fields, canonical_record, record_key, record_sha256, issues, status
  )
  select
    v_batch_id,
    (item ->> 'rowNumber')::integer,
    coalesce(item -> 'rawFields', '{}'::jsonb),
    item -> 'record',
    nullif(item ->> 'recordKey', ''),
    nullif(item ->> 'recordSha256', ''),
    coalesce(item -> 'issues', '[]'::jsonb),
    case
      when jsonb_array_length(coalesce(item -> 'issues', '[]'::jsonb)) = 0 then 'valid'
      else 'invalid'
    end
  from jsonb_array_elements(p_rows) as rows(item);

  return jsonb_build_object(
    'batchId', v_batch_id,
    'duplicateImport', false,
    'totalRows', v_total,
    'validRows', v_valid,
    'invalidRows', v_invalid
  );
end;
$$;

create or replace function public.switchboard_approve_import(p_batch_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_batch public.switchboard_import_batches%rowtype;
  v_accepted integer;
  v_duplicates integer;
begin
  if not public.switchboard_has_role(array['operator', 'admin']) then
    raise exception 'Switchboard operator access required' using errcode = '42501';
  end if;

  select * into v_batch
  from public.switchboard_import_batches
  where id = p_batch_id
  for update;
  if not found then
    raise exception 'Import batch not found';
  end if;
  if v_batch.status <> 'staged' then
    raise exception 'Only staged imports can be approved';
  end if;
  if v_batch.invalid_rows > 0 then
    raise exception 'Resolve invalid rows by correcting the source file and re-importing';
  end if;

  insert into public.switchboard_records (
    source_id, dataset_key, first_batch_id, first_row_number, record_key, record_sha256, canonical_record
  )
  select
    v_batch.source_id,
    v_batch.dataset_key,
    v_batch.id,
    r.row_number,
    r.record_key,
    r.record_sha256,
    r.canonical_record
  from public.switchboard_import_rows as r
  where r.batch_id = v_batch.id and r.status = 'valid'
  on conflict (source_id, dataset_key, record_sha256) do nothing;

  update public.switchboard_import_rows as r
  set status = case
    when exists (
      select 1
      from public.switchboard_records as accepted
      where accepted.source_id = v_batch.source_id
        and accepted.dataset_key = v_batch.dataset_key
        and accepted.record_sha256 = r.record_sha256
        and accepted.first_batch_id = v_batch.id
    ) then 'accepted'
    else 'duplicate'
  end
  where r.batch_id = v_batch.id and r.status = 'valid';

  select count(*) filter (where status = 'accepted'),
         count(*) filter (where status = 'duplicate')
    into v_accepted, v_duplicates
  from public.switchboard_import_rows
  where batch_id = v_batch.id;

  update public.switchboard_import_batches
  set status = 'approved',
      approved_rows = v_accepted,
      duplicate_rows = v_duplicates,
      approved_by = auth.uid(),
      approved_at = now()
  where id = v_batch.id;

  return jsonb_build_object(
    'batchId', v_batch.id,
    'status', 'approved',
    'acceptedRows', v_accepted,
    'duplicateRows', v_duplicates,
    'approvedAt', now()
  );
end;
$$;

create or replace function public.switchboard_reject_import(p_batch_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_batch public.switchboard_import_batches%rowtype;
begin
  if not public.switchboard_has_role(array['operator', 'admin']) then
    raise exception 'Switchboard operator access required' using errcode = '42501';
  end if;

  select * into v_batch
  from public.switchboard_import_batches
  where id = p_batch_id
  for update;
  if not found then
    raise exception 'Import batch not found';
  end if;
  if v_batch.status <> 'staged' then
    raise exception 'Only staged imports can be rejected';
  end if;

  update public.switchboard_import_batches
  set status = 'rejected',
      rejected_by = auth.uid(),
      rejected_at = now()
  where id = v_batch.id;

  return jsonb_build_object('batchId', v_batch.id, 'status', 'rejected');
end;
$$;

create or replace function public.switchboard_get_dashboard()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_role text;
  v_statistics jsonb;
  v_production jsonb;
  v_batch_counts jsonb;
begin
  v_role := public.switchboard_current_role();
  if v_role is null then
    raise exception 'Switchboard membership required' using errcode = '42501';
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'geography', r.canonical_record ->> 'geography',
    'period', r.canonical_record ->> 'period',
    'indicator', r.canonical_record ->> 'indicator',
    'value', (r.canonical_record ->> 'value')::numeric,
    'unit', r.canonical_record ->> 'unit',
    'source', s.name,
    'asOf', b.approved_at,
    'schemaVersion', b.schema_version,
    'batchId', b.id,
    'sourceRow', r.first_row_number
  ) order by r.canonical_record ->> 'period' desc, r.canonical_record ->> 'geography'),
  '[]'::jsonb)
  into v_statistics
  from (
    select distinct on (r.source_id, r.dataset_key, r.record_key) r.*
    from public.switchboard_records as r
    join public.switchboard_import_batches as latest_batch on latest_batch.id = r.first_batch_id
    where r.dataset_key = 'statistics_observations'
    order by r.source_id, r.dataset_key, r.record_key,
      latest_batch.approved_at desc, latest_batch.created_at desc, r.id desc
  ) as r
  join public.switchboard_sources as s on s.id = r.source_id
  join public.switchboard_import_batches as b on b.id = r.first_batch_id
  ;

  select coalesce(jsonb_agg(jsonb_build_object(
    'crop', grouped.crop,
    'harvestMonth', grouped.harvest_month,
    'cycles', grouped.cycles,
    'forecastKg', grouped.forecast_kg,
    'source', grouped.source,
    'asOf', grouped.latest_approved_at,
    'calculationVersion', '1'
  ) order by grouped.harvest_month, grouped.crop), '[]'::jsonb)
  into v_production
  from (
    select
      current_record.canonical_record ->> 'crop' as crop,
      substring(current_record.canonical_record ->> 'harvestStart' from 1 for 7) as harvest_month,
      count(*) as cycles,
      sum((current_record.canonical_record ->> 'volumeKg')::numeric) as forecast_kg,
      max(b.approved_at) as latest_approved_at,
      max(s.name) as source
    from (
      select distinct on (r.source_id, r.dataset_key, r.record_key) r.*
      from public.switchboard_records as r
      join public.switchboard_import_batches as latest_batch on latest_batch.id = r.first_batch_id
      where r.dataset_key = 'localgrow_production'
      order by r.source_id, r.dataset_key, r.record_key,
        latest_batch.approved_at desc, latest_batch.created_at desc, r.id desc
    ) as current_record
    join public.switchboard_import_batches as b on b.id = current_record.first_batch_id
    join public.switchboard_sources as s on s.id = current_record.source_id
    group by current_record.canonical_record ->> 'crop',
      substring(current_record.canonical_record ->> 'harvestStart' from 1 for 7)
  ) as grouped;

  select jsonb_build_object(
    'total', count(*),
    'staged', count(*) filter (where status = 'staged'),
    'approved', count(*) filter (where status = 'approved'),
    'rejected', count(*) filter (where status = 'rejected')
  )
  into v_batch_counts
  from public.switchboard_import_batches;

  return jsonb_build_object(
    'role', v_role,
    'batchCounts', coalesce(v_batch_counts, '{}'::jsonb),
    'statisticsObservations', v_statistics,
    'productionByCropAndMonth', v_production
  );
end;
$$;

revoke all on function public.switchboard_stage_import(text, text, text, text, text, jsonb, text, jsonb) from public;
revoke all on function public.switchboard_approve_import(uuid) from public;
revoke all on function public.switchboard_reject_import(uuid) from public;
revoke all on function public.switchboard_get_dashboard() from public;
grant execute on function public.switchboard_stage_import(text, text, text, text, text, jsonb, text, jsonb) to authenticated;
grant execute on function public.switchboard_approve_import(uuid) to authenticated;
grant execute on function public.switchboard_reject_import(uuid) to authenticated;
grant execute on function public.switchboard_get_dashboard() to authenticated;
