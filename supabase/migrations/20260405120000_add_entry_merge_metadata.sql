alter table public.entries
  add column if not exists is_active boolean not null default true,
  add column if not exists merged_into_entry_id uuid references public.entries(id) on delete set null,
  add column if not exists merge_note text;

create index if not exists entries_is_active_idx on public.entries(is_active);
create index if not exists entries_merged_into_entry_id_idx on public.entries(merged_into_entry_id);

create or replace function public.lifedex_entry_usage_counts()
returns table (
  entry_id uuid,
  scan_count bigint,
  scan_job_count bigint,
  user_scan_count bigint,
  saved_entry_count bigint,
  alias_count bigint,
  image_count bigint,
  total_usage_count bigint
)
language sql
security definer
set search_path = public
as $$
  with scan_counts as (
    select entry_id, count(*)::bigint as scan_count
    from public.scans
    where entry_id is not null
    group by entry_id
  ),
  scan_job_counts as (
    select matched_entry_id as entry_id, count(*)::bigint as scan_job_count
    from public.scan_jobs
    where matched_entry_id is not null
    group by matched_entry_id
  ),
  user_scan_counts as (
    select entry_id, count(*)::bigint as user_scan_count
    from public.user_scans
    where entry_id is not null
    group by entry_id
  ),
  saved_counts as (
    select entry_id, count(*)::bigint as saved_entry_count
    from public.saved_entries
    group by entry_id
  ),
  alias_counts as (
    select entry_id, count(*)::bigint as alias_count
    from public.entry_aliases
    group by entry_id
  ),
  image_counts as (
    select entry_id, count(*)::bigint as image_count
    from public.entry_images
    group by entry_id
  )
  select
    e.id as entry_id,
    coalesce(sc.scan_count, 0) as scan_count,
    coalesce(sjc.scan_job_count, 0) as scan_job_count,
    coalesce(usc.user_scan_count, 0) as user_scan_count,
    coalesce(sec.saved_entry_count, 0) as saved_entry_count,
    coalesce(ac.alias_count, 0) as alias_count,
    coalesce(ic.image_count, 0) as image_count,
    coalesce(sc.scan_count, 0)
      + coalesce(sjc.scan_job_count, 0)
      + coalesce(usc.user_scan_count, 0)
      + coalesce(sec.saved_entry_count, 0)
      + coalesce(ac.alias_count, 0)
      + coalesce(ic.image_count, 0) as total_usage_count
  from public.entries e
  left join scan_counts sc on sc.entry_id = e.id
  left join scan_job_counts sjc on sjc.entry_id = e.id
  left join user_scan_counts usc on usc.entry_id = e.id
  left join saved_counts sec on sec.entry_id = e.id
  left join alias_counts ac on ac.entry_id = e.id
  left join image_counts ic on ic.entry_id = e.id;
$$;

create or replace function public.lifedex_merge_entry_loser(
  winner_entry_id uuid,
  loser_entry_id uuid,
  merge_reason text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  winner_has_primary boolean;
begin
  if winner_entry_id is null or loser_entry_id is null then
    raise exception 'winner_entry_id and loser_entry_id are required';
  end if;

  if winner_entry_id = loser_entry_id then
    raise exception 'winner and loser must be different entries';
  end if;

  if not exists (
    select 1 from public.entries where id = winner_entry_id and is_active = true
  ) then
    raise exception 'winner entry % must exist and stay active', winner_entry_id;
  end if;

  if not exists (
    select 1 from public.entries where id = loser_entry_id and is_active = true
  ) then
    raise exception 'loser entry % must exist and be active before merge', loser_entry_id;
  end if;

  if exists (
    select 1
    from public.entries winner
    join public.entries loser on loser.id = loser_entry_id
    where winner.id = winner_entry_id
      and winner.category <> loser.category
  ) then
    raise exception 'winner and loser entries must have the same category';
  end if;

  update public.entry_aliases loser_alias
  set entry_id = winner_entry_id
  where loser_alias.entry_id = loser_entry_id
    and not exists (
      select 1
      from public.entry_aliases winner_alias
      where winner_alias.entry_id = winner_entry_id
        and winner_alias.normalized_alias = loser_alias.normalized_alias
    );

  delete from public.entry_aliases loser_alias
  where loser_alias.entry_id = loser_entry_id;

  select exists(
    select 1 from public.entry_images where entry_id = winner_entry_id and is_primary = true
  ) into winner_has_primary;

  if winner_has_primary then
    update public.entry_images
    set is_primary = false
    where entry_id = loser_entry_id and is_primary = true;
  end if;

  delete from public.entry_images loser_image
  where loser_image.entry_id = loser_entry_id
    and exists (
      select 1
      from public.entry_images winner_image
      where winner_image.entry_id = winner_entry_id
        and winner_image.image_url = loser_image.image_url
    );

  update public.entry_images
  set entry_id = winner_entry_id
  where entry_id = loser_entry_id;

  if not winner_has_primary then
    update public.entry_images
    set is_primary = true
    where id = (
      select id
      from public.entry_images
      where entry_id = winner_entry_id
      order by is_primary desc, created_at asc
      limit 1
    );
  end if;

  update public.entry_sections loser_section
  set entry_id = winner_entry_id
  where loser_section.entry_id = loser_entry_id
    and not exists (
      select 1
      from public.entry_sections winner_section
      where winner_section.entry_id = winner_entry_id
        and winner_section.section_key = loser_section.section_key
    );

  delete from public.entry_sections
  where entry_id = loser_entry_id;

  if exists (select 1 from public.saved_entries where entry_id = winner_entry_id) then
    delete from public.saved_entries where entry_id = loser_entry_id;
  else
    update public.saved_entries set entry_id = winner_entry_id where entry_id = loser_entry_id;
  end if;

  update public.scans set entry_id = winner_entry_id where entry_id = loser_entry_id;
  update public.scan_jobs set matched_entry_id = winner_entry_id where matched_entry_id = loser_entry_id;
  update public.user_scans set entry_id = winner_entry_id where entry_id = loser_entry_id;

  update public.entries winner
  set
    image_url = coalesce(winner.image_url, loser.image_url),
    confidence = greatest(coalesce(winner.confidence, 0), coalesce(loser.confidence, 0)),
    verification_status = case
      when winner.verification_status = 'verified' or loser.verification_status <> 'verified'
        then winner.verification_status
      else loser.verification_status
    end
  from public.entries loser
  where winner.id = winner_entry_id and loser.id = loser_entry_id;

  update public.entries
  set
    is_active = false,
    merged_into_entry_id = winner_entry_id,
    merge_note = coalesce(merge_reason, format('Merged into %s', winner_entry_id::text))
  where id = loser_entry_id;
end;
$$;
