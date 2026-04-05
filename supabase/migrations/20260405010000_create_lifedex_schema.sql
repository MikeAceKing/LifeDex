create extension if not exists "pgcrypto";

create table if not exists public.entries (
  id uuid primary key default gen_random_uuid(),
  entry_number text not null unique,
  name text not null,
  category text not null,
  title text not null,
  short_description text,
  image_url text,
  confidence numeric,
  rarity text,
  status text,
  discovered_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.entry_sections (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.entries(id) on delete cascade,
  section_key text not null,
  section_title text not null,
  content_json jsonb not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.scans (
  id uuid primary key default gen_random_uuid(),
  source_image_url text,
  detected_category text,
  confidence numeric,
  raw_ai_response jsonb,
  entry_id uuid references public.entries(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.saved_entries (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.entries(id) on delete cascade,
  saved_at timestamptz not null default now(),
  constraint saved_entries_entry_id_key unique (entry_id)
);

create index if not exists entries_category_idx on public.entries(category);
create index if not exists entries_discovered_at_idx on public.entries(discovered_at desc);
create index if not exists entry_sections_entry_id_sort_order_idx on public.entry_sections(entry_id, sort_order);
create index if not exists entry_sections_section_key_idx on public.entry_sections(section_key);
create index if not exists scans_entry_id_idx on public.scans(entry_id);
create index if not exists scans_created_at_idx on public.scans(created_at desc);
create index if not exists saved_entries_saved_at_idx on public.saved_entries(saved_at desc);

alter table public.entries enable row level security;
alter table public.entry_sections enable row level security;
alter table public.scans enable row level security;
alter table public.saved_entries enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'entries' and policyname = 'entries_public_read_write'
  ) then
    create policy entries_public_read_write
      on public.entries
      for all
      using (true)
      with check (true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'entry_sections' and policyname = 'entry_sections_public_read_write'
  ) then
    create policy entry_sections_public_read_write
      on public.entry_sections
      for all
      using (true)
      with check (true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'scans' and policyname = 'scans_public_read_write'
  ) then
    create policy scans_public_read_write
      on public.scans
      for all
      using (true)
      with check (true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'saved_entries' and policyname = 'saved_entries_public_read_write'
  ) then
    create policy saved_entries_public_read_write
      on public.saved_entries
      for all
      using (true)
      with check (true);
  end if;
end $$;
