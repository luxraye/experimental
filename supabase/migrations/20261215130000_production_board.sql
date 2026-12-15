create or replace function public.localgrow_get_production_board()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_role text;
  v_production jsonb;
begin
  select p.dashboard_role
  into v_role
  from public.user_profiles as p
  where p.user_id = auth.uid();

  if v_role is null then
    raise exception 'An assigned workspace role is required' using errcode = '42501';
  end if;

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
        and latest_batch.status = 'approved'
      order by r.source_id, r.dataset_key, r.record_key,
        latest_batch.approved_at desc, latest_batch.created_at desc, r.id desc
    ) as current_record
    join public.switchboard_import_batches as b on b.id = current_record.first_batch_id
    join public.switchboard_sources as s on s.id = current_record.source_id
    group by current_record.canonical_record ->> 'crop',
      substring(current_record.canonical_record ->> 'harvestStart' from 1 for 7)
  ) as grouped;

  return coalesce(v_production, '[]'::jsonb);
end;
$$;

revoke all on function public.localgrow_get_production_board() from public, anon;
grant execute on function public.localgrow_get_production_board() to authenticated;
