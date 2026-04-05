alter table public.entries
  add column if not exists normalized_name text,
  add column if not exists canonical_slug text,
  add column if not exists verification_status text not null default 'unverified';

update public.entries
set
  normalized_name = lower(regexp_replace(name, '[^a-z0-9]+', ' ', 'gi')),
  canonical_slug = lower(trim(both '-' from regexp_replace(name, '[^a-z0-9]+', '-', 'gi')))
where normalized_name is null or canonical_slug is null;

create index if not exists entries_normalized_name_idx on public.entries(normalized_name);
create index if not exists entries_canonical_slug_idx on public.entries(canonical_slug);
create index if not exists entries_verification_status_idx on public.entries(verification_status);

create table if not exists public.entry_aliases (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.entries(id) on delete cascade,
  alias text not null,
  normalized_alias text not null,
  alias_type text not null default 'alternate',
  confidence numeric,
  created_at timestamptz not null default now(),
  constraint entry_aliases_entry_id_normalized_alias_key unique (entry_id, normalized_alias)
);

create table if not exists public.entry_images (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.entries(id) on delete cascade,
  image_url text not null,
  source_label text,
  source_url text,
  visibility text not null default 'shared',
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.scan_jobs (
  id uuid primary key default gen_random_uuid(),
  source_image_url text,
  source_image_storage_path text,
  detected_category text,
  detected_label text,
  normalized_name text,
  vision_confidence numeric,
  enrichment_confidence numeric,
  provider_metadata jsonb,
  raw_ai_response jsonb,
  status text not null default 'completed',
  matched_entry_id uuid references public.entries(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.user_scans (
  id uuid primary key default gen_random_uuid(),
  scan_job_id uuid not null references public.scan_jobs(id) on delete cascade,
  entry_id uuid references public.entries(id) on delete set null,
  actor_key text,
  saved_to_collection boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists entry_aliases_normalized_alias_idx
  on public.entry_aliases(normalized_alias);
create index if not exists entry_aliases_alias_type_idx
  on public.entry_aliases(alias_type);
create index if not exists entry_images_entry_id_idx
  on public.entry_images(entry_id);
create unique index if not exists entry_images_primary_per_entry_idx
  on public.entry_images(entry_id)
  where is_primary = true;
create index if not exists scan_jobs_normalized_name_idx
  on public.scan_jobs(normalized_name);
create index if not exists scan_jobs_matched_entry_id_idx
  on public.scan_jobs(matched_entry_id);
create index if not exists scan_jobs_created_at_idx
  on public.scan_jobs(created_at desc);
create index if not exists user_scans_scan_job_id_idx
  on public.user_scans(scan_job_id);
create index if not exists user_scans_entry_id_idx
  on public.user_scans(entry_id);
create index if not exists user_scans_actor_key_idx
  on public.user_scans(actor_key);

insert into public.entry_aliases (entry_id, alias, normalized_alias, alias_type, confidence)
select
  id,
  name,
  lower(regexp_replace(name, '[^a-z0-9]+', ' ', 'gi')),
  'primary',
  confidence
from public.entries
on conflict (entry_id, normalized_alias) do nothing;

insert into public.entry_images (entry_id, image_url, source_label, visibility, is_primary)
select
  id,
  image_url,
  'legacy-entry-image',
  'private',
  true
from public.entries
where image_url is not null and image_url <> ''
on conflict do nothing;

alter table public.entry_aliases enable row level security;
alter table public.entry_images enable row level security;
alter table public.scan_jobs enable row level security;
alter table public.user_scans enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'entry_aliases' and policyname = 'entry_aliases_public_read_write'
  ) then
    create policy entry_aliases_public_read_write
      on public.entry_aliases
      for all
      using (true)
      with check (true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'entry_images' and policyname = 'entry_images_public_read_write'
  ) then
    create policy entry_images_public_read_write
      on public.entry_images
      for all
      using (true)
      with check (true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'scan_jobs' and policyname = 'scan_jobs_public_read_write'
  ) then
    create policy scan_jobs_public_read_write
      on public.scan_jobs
      for all
      using (true)
      with check (true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'user_scans' and policyname = 'user_scans_public_read_write'
  ) then
    create policy user_scans_public_read_write
      on public.user_scans
      for all
      using (true)
      with check (true);
  end if;
end $$;
