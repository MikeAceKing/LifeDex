create unique index if not exists entries_active_category_normalized_name_key
  on public.entries(category, normalized_name)
  where is_active = true and merged_into_entry_id is null;

create unique index if not exists entries_active_category_canonical_slug_key
  on public.entries(category, canonical_slug)
  where is_active = true and merged_into_entry_id is null;
