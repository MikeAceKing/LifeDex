import assert from "node:assert/strict";
import test from "node:test";

import {
  buildDuplicateGroups,
  chooseCanonicalWinner,
  type DuplicateAuditEntry,
} from "../lib/domain/canonical-entry-dedupe.ts";

function createAuditEntry(overrides: Partial<DuplicateAuditEntry> = {}): DuplicateAuditEntry {
  return {
    id: "entry-1",
    category: "plant",
    normalizedName: "monstera deliciosa",
    canonicalSlug: "monstera-deliciosa",
    createdAt: "2026-04-05T00:00:00.000Z",
    verificationStatus: "unverified",
    isActive: true,
    mergedIntoEntryId: null,
    linkedUsageCount: 1,
    scanCount: 1,
    scanJobCount: 0,
    userScanCount: 0,
    savedEntryCount: 0,
    aliasCount: 0,
    imageCount: 0,
    ...overrides,
  };
}

test("chooseCanonicalWinner prefers verified entries before usage", () => {
  const winner = chooseCanonicalWinner([
    createAuditEntry({
      id: "older-unverified",
      verificationStatus: "unverified",
      linkedUsageCount: 8,
      createdAt: "2026-04-01T00:00:00.000Z",
    }),
    createAuditEntry({
      id: "verified",
      verificationStatus: "verified",
      linkedUsageCount: 2,
      createdAt: "2026-04-03T00:00:00.000Z",
    }),
  ]);

  assert.equal(winner?.id, "verified");
});

test("chooseCanonicalWinner prefers higher linked usage when verification ties", () => {
  const winner = chooseCanonicalWinner([
    createAuditEntry({
      id: "low-usage",
      linkedUsageCount: 3,
      createdAt: "2026-04-01T00:00:00.000Z",
    }),
    createAuditEntry({
      id: "high-usage",
      linkedUsageCount: 9,
      createdAt: "2026-04-04T00:00:00.000Z",
    }),
  ]);

  assert.equal(winner?.id, "high-usage");
});

test("buildDuplicateGroups ignores inactive merged losers", () => {
  const groups = buildDuplicateGroups([
    createAuditEntry({ id: "winner" }),
    createAuditEntry({
      id: "inactive-loser",
      isActive: false,
      mergedIntoEntryId: "winner",
    }),
  ]);

  assert.equal(groups.length, 0);
});

test("buildDuplicateGroups creates category-scoped duplicate groups", () => {
  const groups = buildDuplicateGroups([
    createAuditEntry({ id: "plant-a", category: "plant" }),
    createAuditEntry({ id: "plant-b", category: "plant", createdAt: "2026-04-06T00:00:00.000Z" }),
    createAuditEntry({ id: "object-a", category: "object" }),
  ]);

  assert.equal(groups.length, 2);
  const plantNormalizedGroup = groups.find(
    (group) => group.category === "plant" && group.keyType === "normalized_name",
  );
  assert.ok(plantNormalizedGroup);
  assert.equal(plantNormalizedGroup?.entries.length, 2);
});
