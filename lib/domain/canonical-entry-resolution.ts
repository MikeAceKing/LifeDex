import type {
  LifeDexCategory,
  LifeDexEntry,
  LifeDexEntryMatchStrategy,
} from "../types/lifedex";

export type CanonicalEntryInput = Omit<LifeDexEntry, "id"> & {
  id?: string;
};

export type CanonicalEntryAliasInput = {
  entryId: string;
  alias: string;
  normalizedAlias: string;
  aliasType: "primary" | "alternate" | "brand" | "scientific";
  confidence: number | null;
};

export type CanonicalEntryResolution = {
  entry: LifeDexEntry;
  reused: boolean;
  matchedBy: LifeDexEntryMatchStrategy;
  matchedValue: string | null;
  aliasAdded: boolean;
};

export type CanonicalEntryRepository = {
  findByNormalizedName(category: LifeDexCategory, normalizedName: string): Promise<LifeDexEntry | null>;
  findByCanonicalSlug(category: LifeDexCategory, canonicalSlug: string): Promise<LifeDexEntry | null>;
  findByAlias(category: LifeDexCategory, normalizedAlias: string): Promise<LifeDexEntry | null>;
  createEntry(entry: CanonicalEntryInput): Promise<LifeDexEntry>;
  createEntrySections(entryId: string, entry: LifeDexEntry): Promise<unknown>;
  upsertAlias(input: CanonicalEntryAliasInput): Promise<unknown>;
};

export async function resolveOrCreateCanonicalEntry(input: {
  repository: CanonicalEntryRepository;
  entry: CanonicalEntryInput;
  rawLabel?: string | null;
  aliasCandidates?: string[];
}): Promise<CanonicalEntryResolution> {
  const normalizedName = input.entry.normalizedName ?? normalizeCanonicalIdentity(input.entry.name);
  const canonicalSlug = input.entry.canonicalSlug ?? slugifyCanonicalIdentity(input.entry.name);
  const aliasCandidates = uniqueAliasCandidates([
    input.rawLabel ?? null,
    input.entry.name,
    ...(input.aliasCandidates ?? []),
  ]);

  const normalizedMatch = await input.repository.findByNormalizedName(
    input.entry.category,
    normalizedName,
  );

  if (normalizedMatch) {
    const aliasAdded = await maybeAddAlias(input.repository, normalizedMatch, input.rawLabel, input.entry.confidence);
    return {
      entry: normalizedMatch,
      reused: true,
      matchedBy: "normalized_name",
      matchedValue: normalizedName,
      aliasAdded,
    };
  }

  const slugMatch = await input.repository.findByCanonicalSlug(input.entry.category, canonicalSlug);

  if (slugMatch) {
    const aliasAdded = await maybeAddAlias(input.repository, slugMatch, input.rawLabel, input.entry.confidence);
    return {
      entry: slugMatch,
      reused: true,
      matchedBy: "canonical_slug",
      matchedValue: canonicalSlug,
      aliasAdded,
    };
  }

  for (const aliasCandidate of aliasCandidates) {
    const aliasMatch = await input.repository.findByAlias(input.entry.category, aliasCandidate.normalized);

    if (aliasMatch) {
      const aliasAdded = await maybeAddAlias(
        input.repository,
        aliasMatch,
        aliasCandidate.raw,
        input.entry.confidence,
      );
      return {
        entry: aliasMatch,
        reused: true,
        matchedBy: "alias",
        matchedValue: aliasCandidate.normalized,
        aliasAdded,
      };
    }
  }

  const createdEntry = await input.repository.createEntry({
    ...input.entry,
    normalizedName,
    canonicalSlug,
  });
  const entryWithCanonicalIdentity: LifeDexEntry = {
    ...input.entry,
    ...createdEntry,
    normalizedName,
    canonicalSlug,
  };

  await input.repository.createEntrySections(createdEntry.id, entryWithCanonicalIdentity);
  await input.repository.upsertAlias({
    entryId: createdEntry.id,
    alias: entryWithCanonicalIdentity.name,
    normalizedAlias: normalizeCanonicalIdentity(entryWithCanonicalIdentity.name),
    aliasType: "primary",
    confidence: entryWithCanonicalIdentity.confidence,
  });

  let aliasAdded = false;
  if (input.rawLabel) {
    aliasAdded = await maybeAddAlias(
      input.repository,
      entryWithCanonicalIdentity,
      input.rawLabel,
      entryWithCanonicalIdentity.confidence,
    );
  }

  return {
    entry: entryWithCanonicalIdentity,
    reused: false,
    matchedBy: "created",
    matchedValue: null,
    aliasAdded,
  };
}

export function normalizeCanonicalIdentity(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

export function slugifyCanonicalIdentity(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

async function maybeAddAlias(
  repository: CanonicalEntryRepository,
  entry: LifeDexEntry,
  rawAlias: string | null | undefined,
  confidence: number | null,
) {
  if (!rawAlias) {
    return false;
  }

  const normalizedAlias = normalizeCanonicalIdentity(rawAlias);
  if (!normalizedAlias || normalizedAlias === (entry.normalizedName ?? normalizeCanonicalIdentity(entry.name))) {
    return false;
  }

  await repository.upsertAlias({
    entryId: entry.id,
    alias: rawAlias.trim(),
    normalizedAlias,
    aliasType: "alternate",
    confidence,
  });

  return true;
}

function uniqueAliasCandidates(values: Array<string | null | undefined>) {
  const seen = new Set<string>();
  const candidates: Array<{ raw: string; normalized: string }> = [];

  for (const value of values) {
    if (!value) {
      continue;
    }

    const raw = value.trim();
    const normalized = normalizeCanonicalIdentity(raw);

    if (!normalized || seen.has(normalized)) {
      continue;
    }

    seen.add(normalized);
    candidates.push({ raw, normalized });
  }

  return candidates;
}
