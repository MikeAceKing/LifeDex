import assert from "node:assert/strict";
import test from "node:test";

import {
  resolveOrCreateCanonicalEntry,
  type CanonicalEntryAliasInput,
  type CanonicalEntryInput,
  type CanonicalEntryRepository,
} from "../lib/domain/canonical-entry-resolution.ts";
import type { LifeDexEntry } from "../lib/types/lifedex.ts";

function createBaseEntry(overrides: Partial<CanonicalEntryInput> = {}): CanonicalEntryInput {
  return {
    entryNumber: "LDX-TEST-0001",
    name: "Monstera Deliciosa",
    normalizedName: "monstera deliciosa",
    canonicalSlug: "monstera-deliciosa",
    category: "plant",
    title: "Monstera Deliciosa",
    shortDescription: "A tropical plant with dramatic split leaves.",
    imageUrl: "/entries/monstera.svg",
    confidence: 0.92,
    discoveredAt: "2026-04-05T00:00:00.000Z",
    tags: ["tropical", "houseplant"],
    rarity: "uncommon",
    status: "cataloged",
    verificationStatus: "unverified",
    quickFacts: [],
    relatedItems: [],
    stats: [],
    timeline: [],
    ...overrides,
  };
}

function createStoredEntry(overrides: Partial<LifeDexEntry> = {}): LifeDexEntry {
  return {
    id: "entry-1",
    ...createBaseEntry(),
    ...overrides,
  };
}

function createRepository(options: {
  normalizedEntry?: LifeDexEntry | null;
  canonicalSlugEntry?: LifeDexEntry | null;
  aliasEntry?: LifeDexEntry | null;
}) {
  const calls = {
    createEntry: 0,
    createEntrySections: 0,
    aliases: [] as CanonicalEntryAliasInput[],
  };

  const repository: CanonicalEntryRepository = {
    async findByNormalizedName() {
      return options.normalizedEntry ?? null;
    },
    async findByCanonicalSlug() {
      return options.canonicalSlugEntry ?? null;
    },
    async findByAlias() {
      return options.aliasEntry ?? null;
    },
    async createEntry(entry) {
      calls.createEntry += 1;
      return {
        id: "created-entry",
        ...entry,
      };
    },
    async createEntrySections() {
      calls.createEntrySections += 1;
      return [];
    },
    async upsertAlias(input) {
      calls.aliases.push(input);
      return input;
    },
  };

  return { repository, calls };
}

test("reuses an existing entry when normalized_name matches", async () => {
  const existingEntry = createStoredEntry();
  const { repository, calls } = createRepository({
    normalizedEntry: existingEntry,
  });

  const result = await resolveOrCreateCanonicalEntry({
    repository,
    entry: createBaseEntry(),
    rawLabel: "Monstera deliciosa",
  });

  assert.equal(result.reused, true);
  assert.equal(result.entry.id, existingEntry.id);
  assert.equal(result.matchedBy, "normalized_name");
  assert.equal(calls.createEntry, 0);
  assert.equal(calls.createEntrySections, 0);
});

test("reuses an existing entry when alias matches", async () => {
  const existingEntry = createStoredEntry({
    id: "entry-elephant",
    name: "Elephant",
    normalizedName: "elephant",
    canonicalSlug: "elephant",
    category: "animal",
  });
  const { repository, calls } = createRepository({
    aliasEntry: existingEntry,
  });

  const result = await resolveOrCreateCanonicalEntry({
    repository,
    entry: createBaseEntry({
      name: "Elephant",
      normalizedName: "elephant",
      canonicalSlug: "elephant",
      category: "animal",
      title: "Elephant",
    }),
    rawLabel: "African Elephant",
    aliasCandidates: ["African Elephant"],
  });

  assert.equal(result.reused, true);
  assert.equal(result.entry.id, existingEntry.id);
  assert.equal(result.matchedBy, "alias");
  assert.equal(result.aliasAdded, true);
  assert.deepEqual(calls.aliases.at(-1), {
    entryId: existingEntry.id,
    alias: "African Elephant",
    normalizedAlias: "african elephant",
    aliasType: "alternate",
    confidence: 0.92,
  });
});

test("creates a new canonical entry when no match exists", async () => {
  const { repository, calls } = createRepository({});

  const result = await resolveOrCreateCanonicalEntry({
    repository,
    entry: createBaseEntry({
      name: "Porsche 911 Carrera",
      normalizedName: "porsche 911 carrera",
      canonicalSlug: "porsche-911-carrera",
      category: "car",
      title: "Porsche 911 Carrera",
      shortDescription: "A rear-engined sports car.",
    }),
    rawLabel: "Porsche 911",
  });

  assert.equal(result.reused, false);
  assert.equal(result.entry.id, "created-entry");
  assert.equal(result.matchedBy, "created");
  assert.equal(calls.createEntry, 1);
  assert.equal(calls.createEntrySections, 1);
  assert.equal(calls.aliases.length, 2);
  assert.equal(calls.aliases[0]?.aliasType, "primary");
  assert.equal(calls.aliases[1]?.alias, "Porsche 911");
});
