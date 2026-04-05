import { buildDuplicateGroups } from "../lib/domain/canonical-entry-dedupe.ts";
import type { Database } from "../lib/db/database.types.ts";
import type { LifeDexVerificationStatus } from "../lib/types/lifedex.ts";
import { getScriptSupabaseClient } from "./_shared/supabase.ts";

type UsageRow = Database["public"]["Functions"]["lifedex_entry_usage_counts"]["Returns"][number];

await main();

async function main() {
  const client = getScriptSupabaseClient();
  const shouldApply = process.argv.includes("--apply");

  try {
    const { data: entries, error: entryError } = await client
      .from("entries")
      .select(
        "id, category, normalized_name, canonical_slug, created_at, verification_status, is_active, merged_into_entry_id",
      );

    if (entryError || !entries) {
      throw new Error(entryError?.message ?? "Unable to load entries for merge.");
    }

    const { data: usageRows, error: usageError } = await client.rpc("lifedex_entry_usage_counts");

    if (usageError || !usageRows) {
      throw new Error(usageError?.message ?? "Unable to load usage counts.");
    }

    const usageByEntryId = new Map(
      (usageRows as UsageRow[]).map((row) => [row.entry_id, row]),
    );

    const groups = buildDuplicateGroups(
      entries.map((entry) => {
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
      }),
    );

    if (!shouldApply) {
      const plannedGroups = collectPlannedGroups(groups);
      console.log(
        JSON.stringify(
          {
            dryRun: true,
            duplicateGroupCount: groups.length,
            groups: plannedGroups,
          },
          null,
          2,
        ),
      );
      return;
    }

    const mergeSummary = [];
    for (const group of collectPlannedGroups(groups)) {
      for (const loserId of group.loserIds) {
        const { error } = await client.rpc("lifedex_merge_entry_loser", {
          winner_entry_id: group.proposedWinnerId,
          loser_entry_id: loserId,
          merge_reason: `Merged by duplicate cleanup on ${new Date().toISOString()}`,
        });

        if (error) {
          throw new Error(
            `Failed to merge ${loserId} into ${group.proposedWinnerId}: ${error.message}`,
          );
        }
      }

      mergeSummary.push({
        keyType: group.keyType,
        keyValue: group.keyValue,
        category: group.category,
        winnerId: group.proposedWinnerId,
        loserIds: group.loserIds,
      });
    }

    console.log(
      JSON.stringify(
        {
          dryRun: false,
          mergedGroupCount: mergeSummary.length,
          merges: mergeSummary,
        },
        null,
        2,
      ),
    );
  } finally {
    await client.removeAllChannels();
  }
}

function collectPlannedGroups(groups: ReturnType<typeof buildDuplicateGroups>) {
  const plannedLosers = new Map<string, string>();

  return groups
    .map((group) => {
      const loserIds = group.entries
        .filter((entry) => entry.id !== group.proposedWinnerId)
        .map((entry) => entry.id)
        .filter((loserId) => {
          const existingWinner = plannedLosers.get(loserId);
          if (existingWinner) {
            if (existingWinner !== group.proposedWinnerId) {
              throw new Error(
                `Conflicting winners detected for ${loserId}: ${existingWinner} vs ${group.proposedWinnerId}`,
              );
            }
            return false;
          }

          plannedLosers.set(loserId, group.proposedWinnerId);
          return true;
        });

      return {
        keyType: group.keyType,
        keyValue: group.keyValue,
        category: group.category,
        proposedWinnerId: group.proposedWinnerId,
        loserIds,
      };
    })
    .filter((group) => group.loserIds.length > 0);
}

function normalizeVerificationStatus(value: string): LifeDexVerificationStatus {
  if (value === "verified" || value === "candidate" || value === "unverified") {
    return value;
  }

  return "unverified";
}
