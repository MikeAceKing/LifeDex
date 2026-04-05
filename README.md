# LifeDex

LifeDex is a premium prototype for a real-world discovery index.

The app is designed to feel like a visual Dex rather than a plain AI answer page: scan something in the real world, generate a structured entry, and archive it as a collectible educational record.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase

## What is real now

- Real Supabase schema for entries, sections, scans, and saved collection items
- Shared-index foundation for aliases, entry images, scan jobs, and user scan history
- Duplicate-audit and merge tooling for canonical entry cleanup
- Typed DB access layer in `lib/db`
- Real AI-powered `/api/analyze` flow for uploaded images
- Vision-based identification followed by enrichment and structured entry generation
- Collection, detail, and recent-entry views that can read from the database

## What is still not finished

- OCR enrichment is not added yet
- Source image storage still uses temporary data URLs instead of object storage
- No auth yet
- No payments yet

## Database structure

The Supabase migration creates these tables:

- `entries`
- `entry_sections`
- `entry_aliases`
- `entry_images`
- `scan_jobs`
- `scans`
- `saved_entries`
- `user_scans`

Structured entry content such as quick facts, care guides, notes, stats, and timelines is stored in `entry_sections.content_json`.

The model is now split into two layers:

- Shared knowledge: `entries`, `entry_sections`, `entry_aliases`, `entry_images`
- Private activity/history: `scan_jobs`, `scans`, `user_scans`, `saved_entries`

This lets LifeDex grow a reusable canonical index while keeping the raw scan trail and uploaded images separate for future privacy controls.

Canonical identity is now hardened in two layers:

- reuse-first scan resolution by `category + normalized_name`, `category + canonical_slug`, then aliases
- active-entry uniqueness enforced after dedupe via partial unique indexes

## Repository structure

```text
app/
components/
lib/
  ai/
  db/
  lifedex/
  supabase/
  types/
public/
supabase/
```

- `lib/ai`: real analysis layer, dev-only mock helper, and future AI integration points
- `lib/db`: typed Supabase access layer
- `lib/types`: shared product and response types
- `lib/lifedex`: domain mappers, mock content, theme helpers, and product utilities

## Migrations

The migration file is:

`supabase/migrations/20260405010000_create_lifedex_schema.sql`
`supabase/migrations/20260405100000_add_shared_index_foundation.sql`
`supabase/migrations/20260405113000_add_entry_reuse_indexes.sql`
`supabase/migrations/20260405120000_add_entry_merge_metadata.sql`
`supabase/migrations/20260405130000_enforce_active_canonical_uniqueness.sql`

Apply it with:

```bash
supabase db push
```

If you need the local Supabase stack first:

```bash
supabase start
supabase db push
```

Note: the Supabase CLI was not available in one earlier execution environment, but the local migration was later applied successfully during testing.

For an older database that still contains create-first duplicates, run:

```bash
npm run audit:duplicates
npm run merge:duplicates -- --apply
supabase db push
```

The audit script reports duplicate groups and proposed winners. The merge script soft-merges loser entries by repointing dependent rows, preserving aliases/images, and marking losers inactive with `merged_into_entry_id`.

## Environment

Copy `.env.example` to `.env.local` and set:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-4o-mini
```

Optional dev-only mock mode:

```env
LIFEDEX_ENABLE_DEMO_MODE=false
```

When `LIFEDEX_ENABLE_DEMO_MODE=true`, the backend can still generate explicit demo entries, but only through an explicit demo path. Normal uploaded scans use real AI analysis.

## Current flow

1. The user uploads or captures an image.
2. `/api/analyze` sends the actual image content to a vision-capable OpenAI model.
3. The backend extracts:
   - subject name
   - category
   - confidence
   - alternative guesses
4. The backend fetches factual enrichment context from Wikipedia when available.
5. A second AI step normalizes the result into a structured LifeDex entry candidate.
6. The canonical resolver checks for an existing shared entry in this order:
   - `entries.normalized_name`
   - `entries.canonical_slug`
   - `entry_aliases.normalized_alias`
7. If a canonical match is found, LifeDex reuses the existing `entries.id`.
8. If no match exists, LifeDex creates a new canonical entry plus initial alias rows.
9. Every scan still stores:
   - a `scan_jobs` row for the AI pipeline record
   - a `scans` row
   - a `saved_entries` row
   - a `user_scans` row that links the scan job to the resolved entry
10. The user is redirected to the real saved entry detail page using the database ID.

## Maintenance scripts

```bash
npm run audit:duplicates
npm run merge:duplicates
npm run merge:duplicates -- --apply
```

- `audit:duplicates`: prints duplicate groups plus proposed winners
- `merge:duplicates`: dry-run merge plan
- `merge:duplicates -- --apply`: performs safe loser-to-winner merges using a database function

If AI analysis is unavailable or the image cannot be identified clearly, the API returns an error instead of fake correctness.

## Project structure

- `lib/db`: typed database access layer
- `lib/supabase`: Supabase client setup
- `lib/ai`: client upload helper, real server analysis pipeline, and dev-only mock helper
- `lib/lifedex`: domain mappers, mock data, theme helpers, and product utilities
- `app/api/analyze`: AI-first analyze pipeline with DB persistence

## Future plan

The next backend steps are:

- replace temporary data-URL image persistence with object storage
- add stronger duplicate prevention with review tools before adding fuzzy matching
- add OCR enrichment for labels, badges, and packaging
- improve confidence scoring and uncertainty handling
- add stronger source attribution and factual validation
- introduce real users/families so `user_scans` and `saved_entries` become private per account
- tighten access policies once authentication is introduced

## Product roadmap

- Real AI image analysis with structured JSON output
- OCR enrichment for labels, product text, and badges
- Better collection intelligence and ranking
- Image storage and scan history media
- Premium features built on top of the indexed-entry system
