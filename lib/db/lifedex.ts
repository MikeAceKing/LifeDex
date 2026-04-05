import type { Json } from "@/lib/db/database.types";
import {
  normalizeCanonicalIdentity,
  resolveOrCreateCanonicalEntry,
  slugifyCanonicalIdentity,
  type CanonicalEntryInput,
} from "@/lib/domain/canonical-entry-resolution";
import { createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type {
  LifeDexCategory,
  LifeDexEntryAlias,
  LifeDexEntryImage,
  LifeDexEntry,
  LifeDexEntrySection,
  LifeDexFact,
  LifeDexRarity,
  LifeDexRelatedItem,
  LifeDexScan,
  LifeDexScanJob,
  LifeDexSectionContent,
  LifeDexStat,
  LifeDexStatus,
  LifeDexTimelineEvent,
  LifeDexUserScan,
  LifeDexVerificationStatus,
} from "@/lib/lifedex";

// This module is the main data seam for LifeDex.
// UI code should talk to these helpers instead of composing Supabase queries inline.
// That keeps the current mocked scan pipeline easy to swap later when real AI and
// image storage are introduced.
type EntryInsertInput = Omit<LifeDexEntry, "id"> & {
  id?: string;
};

type SectionDescriptor = {
  key: keyof Pick<
    LifeDexEntry,
    | "tags"
    | "analysisFacts"
    | "quickFacts"
    | "classification"
    | "origin"
    | "characteristics"
    | "careGuide"
    | "technicalSpecs"
    | "nutrition"
    | "habitat"
    | "safetyNotes"
    | "notes"
    | "relatedItems"
    | "stats"
    | "timeline"
  >;
  title: string;
};

const sectionDescriptors: SectionDescriptor[] = [
  { key: "tags", title: "Tags" },
  { key: "analysisFacts", title: "Analysis" },
  { key: "quickFacts", title: "Overview" },
  { key: "classification", title: "Classification" },
  { key: "origin", title: "Origin" },
  { key: "characteristics", title: "Characteristics" },
  { key: "careGuide", title: "Care Guide" },
  { key: "technicalSpecs", title: "Technical Specs" },
  { key: "nutrition", title: "Nutrition" },
  { key: "habitat", title: "Habitat" },
  { key: "safetyNotes", title: "Safety Notes" },
  { key: "notes", title: "Notes" },
  { key: "relatedItems", title: "Related Entries" },
  { key: "stats", title: "Index Stats" },
  { key: "timeline", title: "Discovery Timeline" },
];

export function getSupabaseAvailability() {
  return isSupabaseConfigured();
}

export function createEntryNumber() {
  const stamp = new Date().toISOString().replace(/\D/g, "").slice(0, 10);
  const suffix = crypto.randomUUID().slice(0, 4).toUpperCase();
  return `LDX-${stamp}-${suffix}`;
}

export async function createEntry(entry: EntryInsertInput) {
  const client = createSupabaseServerClient();

  if (!client) {
    throw new Error("Supabase is not configured.");
  }

  const normalizedName = entry.normalizedName ?? normalizeCanonicalIdentity(entry.name);
  const canonicalSlug = entry.canonicalSlug ?? slugifyCanonicalIdentity(entry.name);

  const { data, error } = await client
    .from("entries")
    .insert({
      id: entry.id,
      entry_number: entry.entryNumber,
      name: entry.name,
      normalized_name: normalizedName,
      canonical_slug: canonicalSlug,
      category: entry.category,
      title: entry.title,
      short_description: entry.shortDescription,
      image_url: entry.imageUrl,
      confidence: entry.confidence,
      rarity: entry.rarity,
      status: entry.status,
      verification_status: entry.verificationStatus ?? "unverified",
      is_active: entry.isActive ?? true,
      merged_into_entry_id: entry.mergedIntoEntryId ?? null,
      merge_note: entry.mergeNote ?? null,
      discovered_at: entry.discoveredAt,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Unable to create entry.");
  }

  return mapEntryRowToEntry(data);
}

export async function createEntrySections(entryId: string, entry: LifeDexEntry) {
  const client = createSupabaseServerClient();

  if (!client) {
    throw new Error("Supabase is not configured.");
  }

  const sections = buildSectionsFromEntry(entryId, entry);

  if (!sections.length) {
    return [];
  }

  const { data, error } = await client
    .from("entry_sections")
    .insert(
      sections.map((section) => ({
        entry_id: section.entryId,
        section_key: section.sectionKey,
        section_title: section.sectionTitle,
        content_json: section.contentJson as Json,
        sort_order: section.sortOrder,
      })),
    )
    .select("*");

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map(mapSectionRowToSection);
}

export async function createScan(scan: Omit<LifeDexScan, "id" | "createdAt">) {
  const client = createSupabaseServerClient();

  if (!client) {
    throw new Error("Supabase is not configured.");
  }

  const { data, error } = await client
    .from("scans")
    .insert({
      source_image_url: scan.sourceImageUrl,
      detected_category: scan.detectedCategory,
      confidence: scan.confidence,
      raw_ai_response: scan.rawAiResponse as Json | null,
      entry_id: scan.entryId,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Unable to create scan record.");
  }

  return mapScanRowToScan(data);
}

export async function createEntryAlias(input: Omit<LifeDexEntryAlias, "id" | "createdAt">) {
  const client = createSupabaseServerClient();

  if (!client) {
    throw new Error("Supabase is not configured.");
  }

  const { data, error } = await client
    .from("entry_aliases")
    .upsert(
      {
        entry_id: input.entryId,
        alias: input.alias,
        normalized_alias: input.normalizedAlias,
        alias_type: input.aliasType,
        confidence: input.confidence,
      },
      { onConflict: "entry_id,normalized_alias" },
    )
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Unable to create entry alias.");
  }

  return mapEntryAliasRow(data);
}

export async function createEntryImage(input: Omit<LifeDexEntryImage, "id" | "createdAt">) {
  const client = createSupabaseServerClient();

  if (!client) {
    throw new Error("Supabase is not configured.");
  }

  if (input.isPrimary) {
    const { error: clearError } = await client
      .from("entry_images")
      .update({ is_primary: false })
      .eq("entry_id", input.entryId)
      .eq("is_primary", true);

    if (clearError) {
      throw new Error(clearError.message);
    }
  }

  const { data, error } = await client
    .from("entry_images")
    .insert({
      entry_id: input.entryId,
      image_url: input.imageUrl,
      source_label: input.sourceLabel,
      source_url: input.sourceUrl,
      visibility: input.visibility,
      is_primary: input.isPrimary,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Unable to create entry image.");
  }

  return mapEntryImageRow(data);
}

export async function createScanJob(input: Omit<LifeDexScanJob, "id" | "createdAt">) {
  const client = createSupabaseServerClient();

  if (!client) {
    throw new Error("Supabase is not configured.");
  }

  const { data, error } = await client
    .from("scan_jobs")
    .insert({
      source_image_url: input.sourceImageUrl,
      source_image_storage_path: input.sourceImageStoragePath,
      detected_category: input.detectedCategory,
      detected_label: input.detectedLabel,
      normalized_name: input.normalizedName,
      vision_confidence: input.visionConfidence,
      enrichment_confidence: input.enrichmentConfidence,
      provider_metadata: input.providerMetadata as Json | null,
      raw_ai_response: input.rawAiResponse as Json | null,
      status: input.status,
      matched_entry_id: input.matchedEntryId,
      resolution_strategy: input.resolutionStrategy ?? null,
      matched_value: input.matchedValue ?? null,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Unable to create scan job.");
  }

  return mapScanJobRow(data);
}

export async function createUserScan(input: Omit<LifeDexUserScan, "id" | "createdAt">) {
  const client = createSupabaseServerClient();

  if (!client) {
    throw new Error("Supabase is not configured.");
  }

  const { data, error } = await client
    .from("user_scans")
    .insert({
      scan_job_id: input.scanJobId,
      entry_id: input.entryId,
      actor_key: input.actorKey,
      saved_to_collection: input.savedToCollection,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Unable to create user scan.");
  }

  return mapUserScanRow(data);
}

export async function findEntryByAlias(category: LifeDexCategory, alias: string) {
  return findEntryByAliasForCategory(category, alias);
}

async function findByNormalizedName(category: LifeDexCategory, normalizedName: string) {
  const client = createSupabaseServerClient();

  if (!client) {
    return null;
  }

  const { data, error } = await client
    .from("entries")
    .select("id")
    .eq("category", category)
    .eq("normalized_name", normalizedName)
    .eq("is_active", true)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error || !data?.id) {
    return null;
  }

  return getEntryById(data.id);
}

async function findByCanonicalSlug(category: LifeDexCategory, canonicalSlug: string) {
  const client = createSupabaseServerClient();

  if (!client) {
    return null;
  }

  const { data, error } = await client
    .from("entries")
    .select("id")
    .eq("category", category)
    .eq("canonical_slug", canonicalSlug)
    .eq("is_active", true)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error || !data?.id) {
    return null;
  }

  return getEntryById(data.id);
}

async function findEntryByAliasForCategory(category: LifeDexCategory, alias: string) {
  const client = createSupabaseServerClient();

  if (!client) {
    return null;
  }

  const normalizedAlias = normalizeCanonicalIdentity(alias);

  const { data, error } = await client
    .from("entry_aliases")
    .select("entry_id")
    .eq("normalized_alias", normalizedAlias)
    .order("created_at", { ascending: true });

  if (error || !data?.length) {
    return null;
  }

  const entries = await getEntriesByIds(
    Array.from(new Set(data.map((row) => row.entry_id))),
  );
  const match = entries.find((entry) => entry.category === category);

  return match ?? null;
}

export async function resolveOrCreateEntryFromScan(input: {
  entry: CanonicalEntryInput;
  rawLabel?: string | null;
  aliasCandidates?: string[];
}) {
  try {
    return await resolveOrCreateCanonicalEntry({
      repository: {
        findByNormalizedName,
        findByCanonicalSlug,
        findByAlias: findEntryByAliasForCategory,
        createEntry,
        createEntrySections,
        upsertAlias: createEntryAlias,
      },
      entry: input.entry,
      rawLabel: input.rawLabel,
      aliasCandidates: input.aliasCandidates,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.toLowerCase().includes("duplicate key value violates unique constraint")
    ) {
      const normalizedName =
        input.entry.normalizedName ?? normalizeCanonicalIdentity(input.entry.name);
      const canonicalSlug =
        input.entry.canonicalSlug ?? slugifyCanonicalIdentity(input.entry.name);

      const existingEntry =
        (await findByNormalizedName(input.entry.category, normalizedName)) ??
        (await findByCanonicalSlug(input.entry.category, canonicalSlug)) ??
        (await findEntryByAliasForCategory(input.entry.category, input.rawLabel ?? input.entry.name));

      if (existingEntry) {
        return {
          entry: existingEntry,
          reused: true,
          matchedBy: "normalized_name" as const,
          matchedValue: normalizedName,
          aliasAdded: false,
        };
      }
    }

    throw error;
  }
}

export async function saveEntryToCollection(entryId: string) {
  const client = createSupabaseServerClient();

  if (!client) {
    throw new Error("Supabase is not configured.");
  }

  const { data, error } = await client
    .from("saved_entries")
    .upsert(
      {
        entry_id: entryId,
        saved_at: new Date().toISOString(),
      },
      { onConflict: "entry_id" },
    )
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Unable to save entry to collection.");
  }

  return data;
}

export async function getEntryById(id: string) {
  const client = createSupabaseServerClient();

  if (!client) {
    return null;
  }

  const { data: entryRow, error: entryError } = await client
    .from("entries")
    .select("*")
    .eq("id", id)
    .eq("is_active", true)
    .single();

  if (entryError || !entryRow) {
    return null;
  }

  const { data: sectionRows, error: sectionError } = await client
    .from("entry_sections")
    .select("*")
    .eq("entry_id", id)
    .order("sort_order", { ascending: true });

  if (sectionError) {
    throw new Error(sectionError.message);
  }

  return hydrateEntry(entryRow, (sectionRows ?? []).map(mapSectionRowToSection));
}

export async function getCollectionEntries() {
  const client = createSupabaseServerClient();

  if (!client) {
    return [];
  }

  const { data: savedRows, error } = await client
    .from("saved_entries")
    .select("*")
    .order("saved_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  if (!savedRows?.length) {
    return [];
  }

  const entries = await getEntriesByIds(savedRows.map((row) => row.entry_id));
  const order = new Map(savedRows.map((row, index) => [row.entry_id, index]));

  return entries.sort(
    (left, right) => (order.get(left.id) ?? 999) - (order.get(right.id) ?? 999),
  );
}

export async function getRecentEntries(limit = 3) {
  const client = createSupabaseServerClient();

  if (!client) {
    return [];
  }

  const { data: entryRows, error } = await client
    .from("entries")
    .select("*")
    .eq("is_active", true)
    .order("discovered_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(error.message);
  }

  if (!entryRows?.length) {
    return [];
  }

  return getEntriesByIds(entryRows.map((row) => row.id));
}

async function getEntriesByIds(entryIds: string[]) {
  const client = createSupabaseServerClient();

  if (!client || !entryIds.length) {
    return [];
  }

  const { data: entryRows, error: entryError } = await client
    .from("entries")
    .select("*")
    .eq("is_active", true)
    .in("id", entryIds);

  if (entryError) {
    throw new Error(entryError.message);
  }

  if (!entryRows) {
    return [];
  }

  const { data: sectionRows, error: sectionError } = await client
    .from("entry_sections")
    .select("*")
    .in("entry_id", entryIds)
    .order("sort_order", { ascending: true });

  if (sectionError) {
    throw new Error(sectionError.message);
  }

  const sectionsByEntryId = new Map<string, LifeDexEntrySection[]>();

  for (const row of sectionRows ?? []) {
    const mapped = mapSectionRowToSection(row);
    const existing = sectionsByEntryId.get(mapped.entryId) ?? [];
    existing.push(mapped);
    sectionsByEntryId.set(mapped.entryId, existing);
  }

  const hydratedEntries = entryRows.map((row) =>
    hydrateEntry(row, sectionsByEntryId.get(row.id) ?? []),
  );
  const order = new Map(entryIds.map((id, index) => [id, index]));

  return hydratedEntries.sort(
    (left, right) => (order.get(left.id) ?? 999) - (order.get(right.id) ?? 999),
  );
}

function buildSectionsFromEntry(entryId: string, entry: LifeDexEntry) {
  return sectionDescriptors.flatMap((descriptor, index) => {
    const content = entry[descriptor.key];

    if (!Array.isArray(content) || content.length === 0) {
      return [];
    }

    return [
      {
        entryId,
        sectionKey: descriptor.key,
        sectionTitle: descriptor.title,
        contentJson: content as LifeDexSectionContent,
        sortOrder: index,
      } satisfies Omit<LifeDexEntrySection, "id" | "createdAt">,
    ];
  });
}

function hydrateEntry(
  entryRow: {
    id: string;
    entry_number: string;
    name: string;
    normalized_name: string | null;
    canonical_slug: string | null;
    category: string;
    title: string;
    short_description: string | null;
    image_url: string | null;
    confidence: number | string | null;
    rarity: string | null;
    status: string | null;
    verification_status: string;
    is_active: boolean;
    merged_into_entry_id: string | null;
    merge_note: string | null;
    discovered_at: string;
  },
  sections: LifeDexEntrySection[],
): LifeDexEntry {
  const baseEntry: LifeDexEntry = {
    id: entryRow.id,
    entryNumber: entryRow.entry_number,
    name: entryRow.name,
    normalizedName: entryRow.normalized_name ?? normalizeCanonicalIdentity(entryRow.name),
    canonicalSlug: entryRow.canonical_slug ?? slugifyCanonicalIdentity(entryRow.name),
    category: normalizeCategory(entryRow.category),
    title: entryRow.title,
    shortDescription: entryRow.short_description ?? "",
    imageUrl: entryRow.image_url ?? "/entries/monstera.svg",
    confidence: normalizeNumber(entryRow.confidence),
    rarity: normalizeRarity(entryRow.rarity),
    status: normalizeStatus(entryRow.status),
    verificationStatus: normalizeVerificationStatus(entryRow.verification_status),
    isActive: entryRow.is_active,
    mergedIntoEntryId: entryRow.merged_into_entry_id,
    mergeNote: entryRow.merge_note,
    discoveredAt: entryRow.discovered_at,
    tags: [],
    precisionLevel: "general",
    visionConfidence: normalizeNumber(entryRow.confidence),
    enrichmentConfidence: 0,
    subtype: null,
    detectedBrand: null,
    sourceMetadata: null,
    analysisFacts: [],
    quickFacts: [],
    classification: [],
    origin: [],
    characteristics: [],
    careGuide: [],
    technicalSpecs: [],
    nutrition: [],
    habitat: [],
    safetyNotes: [],
    notes: [],
    relatedItems: [],
    stats: [],
    timeline: [],
  };

  for (const section of sections) {
    switch (section.sectionKey) {
      case "tags":
        baseEntry.tags = section.contentJson as string[];
        break;
      case "quickFacts":
        baseEntry.quickFacts = section.contentJson as LifeDexFact[];
        break;
      case "analysisFacts":
        baseEntry.analysisFacts = section.contentJson as LifeDexFact[];
        applyAnalysisFacts(baseEntry, baseEntry.analysisFacts);
        break;
      case "classification":
        baseEntry.classification = section.contentJson as LifeDexFact[];
        break;
      case "origin":
        baseEntry.origin = section.contentJson as LifeDexFact[];
        break;
      case "characteristics":
        baseEntry.characteristics = section.contentJson as LifeDexFact[];
        break;
      case "careGuide":
        baseEntry.careGuide = section.contentJson as LifeDexFact[];
        break;
      case "technicalSpecs":
        baseEntry.technicalSpecs = section.contentJson as LifeDexFact[];
        break;
      case "nutrition":
        baseEntry.nutrition = section.contentJson as LifeDexFact[];
        break;
      case "habitat":
        baseEntry.habitat = section.contentJson as LifeDexFact[];
        break;
      case "safetyNotes":
        baseEntry.safetyNotes = section.contentJson as string[];
        break;
      case "notes":
        baseEntry.notes = section.contentJson as string[];
        break;
      case "relatedItems":
        baseEntry.relatedItems = section.contentJson as LifeDexRelatedItem[];
        break;
      case "stats":
        baseEntry.stats = section.contentJson as LifeDexStat[];
        break;
      case "timeline":
        baseEntry.timeline = section.contentJson as LifeDexTimelineEvent[];
        break;
      default:
        break;
    }
  }

  return baseEntry;
}

function mapEntryRowToEntry(row: {
  id: string;
  entry_number: string;
  name: string;
  normalized_name: string | null;
  canonical_slug: string | null;
  category: string;
  title: string;
  short_description: string | null;
  image_url: string | null;
  confidence: number | string | null;
  rarity: string | null;
  status: string | null;
  verification_status: string;
  is_active: boolean;
  merged_into_entry_id: string | null;
  merge_note: string | null;
  discovered_at: string;
}) {
  return hydrateEntry(row, []);
}

function applyAnalysisFacts(entry: LifeDexEntry, facts: LifeDexFact[]) {
  for (const fact of facts) {
    switch (fact.label) {
      case "Precision":
        if (
          fact.value === "exact" ||
          fact.value === "specific" ||
          fact.value === "general" ||
          fact.value === "uncertain"
        ) {
          entry.precisionLevel = fact.value;
        }
        break;
      case "Subtype":
        entry.subtype = fact.value;
        break;
      case "Brand":
        entry.detectedBrand = fact.value;
        break;
      case "Vision confidence":
        entry.visionConfidence = normalizePercentOrNumber(fact.value);
        break;
      case "Enrichment confidence":
        entry.enrichmentConfidence = normalizePercentOrNumber(fact.value);
        break;
      case "Source":
        entry.sourceMetadata = {
          ...(entry.sourceMetadata ?? { name: "source" }),
          title: fact.value,
        };
        break;
      case "Source url":
        entry.sourceMetadata = {
          ...(entry.sourceMetadata ?? { name: "source" }),
          url: fact.value,
        };
        break;
      case "Source provider":
        entry.sourceMetadata = {
          ...(entry.sourceMetadata ?? { name: fact.value }),
          name: fact.value,
        };
        break;
      default:
        break;
    }
  }
}

function mapSectionRowToSection(row: {
  id: string;
  entry_id: string;
  section_key: string;
  section_title: string;
  content_json: Json;
  sort_order: number;
  created_at: string;
}) {
  return {
    id: row.id,
    entryId: row.entry_id,
    sectionKey: row.section_key,
    sectionTitle: row.section_title,
    contentJson: row.content_json as LifeDexSectionContent,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
  } satisfies LifeDexEntrySection;
}

function mapScanRowToScan(row: {
  id: string;
  source_image_url: string | null;
  detected_category: string | null;
  confidence: number | string | null;
  raw_ai_response: Json | null;
  entry_id: string | null;
  created_at: string;
}) {
  return {
    id: row.id,
    sourceImageUrl: row.source_image_url,
    detectedCategory: row.detected_category
      ? normalizeCategory(row.detected_category)
      : null,
    confidence: row.confidence === null ? null : normalizeNumber(row.confidence),
    rawAiResponse: (row.raw_ai_response as Record<string, unknown> | null) ?? null,
    entryId: row.entry_id,
    createdAt: row.created_at,
  } satisfies LifeDexScan;
}

function mapEntryAliasRow(row: {
  id: string;
  entry_id: string;
  alias: string;
  normalized_alias: string;
  alias_type: string;
  confidence: number | string | null;
  created_at: string;
}) {
  return {
    id: row.id,
    entryId: row.entry_id,
    alias: row.alias,
    normalizedAlias: row.normalized_alias,
    aliasType: normalizeAliasType(row.alias_type),
    confidence: row.confidence === null ? null : normalizeNumber(row.confidence),
    createdAt: row.created_at,
  } satisfies LifeDexEntryAlias;
}

function mapEntryImageRow(row: {
  id: string;
  entry_id: string;
  image_url: string;
  source_label: string | null;
  source_url: string | null;
  visibility: string;
  is_primary: boolean;
  created_at: string;
}) {
  return {
    id: row.id,
    entryId: row.entry_id,
    imageUrl: row.image_url,
    sourceLabel: row.source_label,
    sourceUrl: row.source_url,
    visibility: row.visibility === "private" ? "private" : "shared",
    isPrimary: row.is_primary,
    createdAt: row.created_at,
  } satisfies LifeDexEntryImage;
}

function mapScanJobRow(row: {
  id: string;
  source_image_url: string | null;
  source_image_storage_path: string | null;
  detected_category: string | null;
  detected_label: string | null;
  normalized_name: string | null;
  vision_confidence: number | string | null;
  enrichment_confidence: number | string | null;
  provider_metadata: Json | null;
  raw_ai_response: Json | null;
  status: string;
  matched_entry_id: string | null;
  resolution_strategy: string | null;
  matched_value: string | null;
  created_at: string;
}) {
  return {
    id: row.id,
    sourceImageUrl: row.source_image_url,
    sourceImageStoragePath: row.source_image_storage_path,
    detectedCategory: row.detected_category ? normalizeCategory(row.detected_category) : null,
    detectedLabel: row.detected_label,
    normalizedName: row.normalized_name,
    visionConfidence:
      row.vision_confidence === null ? null : normalizeNumber(row.vision_confidence),
    enrichmentConfidence:
      row.enrichment_confidence === null ? null : normalizeNumber(row.enrichment_confidence),
    providerMetadata: (row.provider_metadata as Record<string, unknown> | null) ?? null,
    rawAiResponse: (row.raw_ai_response as Record<string, unknown> | null) ?? null,
    status: normalizeScanJobStatus(row.status),
    matchedEntryId: row.matched_entry_id,
    resolutionStrategy: normalizeResolutionStrategy(row.resolution_strategy),
    matchedValue: row.matched_value,
    createdAt: row.created_at,
  } satisfies LifeDexScanJob;
}

function mapUserScanRow(row: {
  id: string;
  scan_job_id: string;
  entry_id: string | null;
  actor_key: string | null;
  saved_to_collection: boolean;
  created_at: string;
}) {
  return {
    id: row.id,
    scanJobId: row.scan_job_id,
    entryId: row.entry_id,
    actorKey: row.actor_key,
    savedToCollection: row.saved_to_collection,
    createdAt: row.created_at,
  } satisfies LifeDexUserScan;
}

function normalizeNumber(value: number | string | null) {
  if (typeof value === "number") {
    return value;
  }

  if (typeof value === "string") {
    return Number.parseFloat(value);
  }

  return 0;
}

function normalizePercentOrNumber(value: string) {
  const trimmed = value.trim();
  if (trimmed.endsWith("%")) {
    return normalizeNumber(trimmed.slice(0, -1)) / 100;
  }

  return normalizeNumber(trimmed);
}

function normalizeCategory(value: string): LifeDexCategory {
  if (
    value === "plant" ||
    value === "car" ||
    value === "animal" ||
    value === "food" ||
    value === "object" ||
    value === "product" ||
    value === "landmark"
  ) {
    return value;
  }

  return "object";
}

function normalizeRarity(value: string | null): LifeDexRarity {
  if (value === "common" || value === "uncommon" || value === "rare" || value === "signature") {
    return value;
  }

  return "common";
}

function normalizeStatus(value: string | null): LifeDexStatus {
  if (value === "new-entry" || value === "cataloged" || value === "field-note") {
    return value;
  }

  return "cataloged";
}

function normalizeVerificationStatus(value: string | null): LifeDexVerificationStatus {
  if (value === "unverified" || value === "candidate" || value === "verified") {
    return value;
  }

  return "unverified";
}

function normalizeAliasType(value: string) {
  if (value === "primary" || value === "alternate" || value === "brand" || value === "scientific") {
    return value;
  }

  return "alternate";
}

function normalizeScanJobStatus(value: string): LifeDexScanJob["status"] {
  if (value === "pending" || value === "completed" || value === "failed") {
    return value;
  }

  return "completed";
}

function normalizeResolutionStrategy(value: string | null) {
  if (
    value === "normalized_name" ||
    value === "canonical_slug" ||
    value === "alias" ||
    value === "created"
  ) {
    return value;
  }

  return null;
}
