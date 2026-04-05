alter table public.scan_jobs
  add column if not exists resolution_strategy text,
  add column if not exists matched_value text;

create index if not exists entries_category_normalized_name_idx
  on public.entries(category, normalized_name);
create index if not exists entries_category_canonical_slug_idx
  on public.entries(category, canonical_slug);
create index if not exists scan_jobs_resolution_strategy_idx
  on public.scan_jobs(resolution_strategy);
