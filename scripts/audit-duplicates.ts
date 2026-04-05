import { buildDuplicateGroups, type DuplicateAuditEntry } from "../lib/domain/canonical-entry-dedupe.ts";
import type { Database } from "../lib/db/database.types.ts";
import type { LifeDexVerificationStatus } from "../lib/types/lifedex.ts";
import { getScriptSupabaseClient } from "./_shared/supabase.ts";

type UsageRow = Database["public"]["Functions"]["lifedex_entry_usage_counts"]["Returns"][number];

const client = getScriptSupabaseClient();

const { data: entries, error: entryError } = await client
  .from("entries")
  .select(
    "id, category, normalized_name, canonical_slug, created_at, verification_status, is_active, merged_into_entry_id, merge_note",
  );

if (entryError || !entries) {
  throw new Error(entryError?.message ?? "Unable to load entries for duplicate audit.");
}

const { data: usageRows, error: usageError } = await client.rpc("lifedex_entry_usage_counts");

if (usageError || !usageRows) {
  throw new Error(usageError?.message ?? "Unable to load entry usage counts.");
}

const usageByEntryId = new Map(
  (usageRows as UsageRow[]).map((row) => [row.entry_id, row]),
);

const auditEntries: DuplicateAuditEntry[] = entries.map((entry) => {
  const usage = usageByEntryId.get(entry.id);
  return {
    id: entry.id,
    category: entry.category,
    normalizedName: entry.normalized_name,
    canonicalSlug: entry.canonical_slug,
    createdAt: entry.created_at,
    verificationStatus: normalizeVerificationStatus(entry.verification_status),
    isActive: entry.is_active,
    mergedIntoEntryId: entry.merged_into_entry_id,
    linkedUsageCount: Number(usage?.total_usage_count ?? 0),
    scanCount: Number(usage?.scan_count ?? 0),
    scanJobCount: Number(usage?.scan_job_count ?? 0),
    userScanCount: Number(usage?.user_scan_count ?? 0),
    savedEntryCount: Number(usage?.saved_entry_count ?? 0),
    aliasCount: Number(usage?.alias_count ?? 0),
    imageCount: Number(usage?.image_count ?? 0),
  };
});

const groups = buildDuplicateGroups(auditEntries);

const payload = {
  totalEntries: auditEntries.length,
  duplicateGroupCount: groups.length,
  groups,
};

console.log(JSON.stringify(payload, null, 2));

function normalizeVerificationStatus(value: string): LifeDexVerificationStatus {
  if (value === "verified" || value === "candidate" || value === "unverified") {
    return value;
  }

  return "unverified";
}
