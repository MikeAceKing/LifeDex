import type { LifeDexVerificationStatus } from "../types/lifedex";

export type DuplicateAuditEntry = {
  id: string;
  category: string;
  normalizedName: string | null;
  canonicalSlug: string | null;
  createdAt: string;
  verificationStatus: LifeDexVerificationStatus;
  isActive: boolean;
  mergedIntoEntryId: string | null;
  linkedUsageCount: number;
  scanCount: number;
  scanJobCount: number;
  userScanCount: number;
  savedEntryCount: number;
  aliasCount: number;
  imageCount: number;
};

export type DuplicateAuditGroup = {
  keyType: "normalized_name" | "canonical_slug";
  keyValue: string;
  category: string;
  entries: DuplicateAuditEntry[];
  proposedWinnerId: string;
};

export function chooseCanonicalWinner(entries: DuplicateAuditEntry[]) {
  return [...entries].sort(compareDuplicateEntries)[0] ?? null;
}

export function buildDuplicateGroups(entries: DuplicateAuditEntry[]) {
  return [
    ...groupByIdentity(entries, "normalized_name", (entry) => entry.normalizedName),
    ...groupByIdentity(entries, "canonical_slug", (entry) => entry.canonicalSlug),
  ];
}

function groupByIdentity(
  entries: DuplicateAuditEntry[],
  keyType: DuplicateAuditGroup["keyType"],
  getValue: (entry: DuplicateAuditEntry) => string | null,
) {
  const groups = new Map<string, DuplicateAuditEntry[]>();

  for (const entry of entries) {
    if (!entry.isActive) {
      continue;
    }

    const value = getValue(entry);
    if (!value) {
      continue;
    }

    const compositeKey = `${entry.category}::${value}`;
    const existing = groups.get(compositeKey) ?? [];
    existing.push(entry);
    groups.set(compositeKey, existing);
  }

  return Array.from(groups.entries())
    .filter(([, groupedEntries]) => groupedEntries.length > 1)
    .map(([compositeKey, groupedEntries]) => {
      const [category, keyValue] = compositeKey.split("::");
      const proposedWinner = chooseCanonicalWinner(groupedEntries);

      return {
        keyType,
        keyValue,
        category,
        entries: [...groupedEntries].sort(compareDuplicateEntries),
        proposedWinnerId: proposedWinner?.id ?? groupedEntries[0].id,
      } satisfies DuplicateAuditGroup;
    });
}

function compareDuplicateEntries(left: DuplicateAuditEntry, right: DuplicateAuditEntry) {
  const verificationDelta =
    verificationRank(right.verificationStatus) - verificationRank(left.verificationStatus);
  if (verificationDelta !== 0) {
    return verificationDelta;
  }

  const usageDelta = right.linkedUsageCount - left.linkedUsageCount;
  if (usageDelta !== 0) {
    return usageDelta;
  }

  const createdDelta = new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime();
  if (createdDelta !== 0) {
    return createdDelta;
  }

  return left.id.localeCompare(right.id);
}

function verificationRank(status: LifeDexVerificationStatus) {
  if (status === "verified") {
    return 3;
  }

  if (status === "candidate") {
    return 2;
  }

  return 1;
}
