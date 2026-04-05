import { getRawEntries, getRawEntryById } from "@/lib/lifedex/mock-data";
import type {
  FutureVisionEnrichment,
  LifeDexCategory,
  LifeDexEntry,
  LifeDexGuess,
  LifeDexRawEntry,
} from "@/lib/lifedex/types";

type CategoryTransformer = (entry: LifeDexRawEntry) => LifeDexEntry;

const baseTransformer: CategoryTransformer = (entry) => ({
  ...entry,
  confidence: clamp(entry.confidence ?? 0.82),
  precisionLevel: entry.precisionLevel ?? "general",
  visionConfidence: entry.visionConfidence ?? clamp(entry.confidence ?? 0.82),
  enrichmentConfidence: entry.enrichmentConfidence ?? 0.7,
  subtype: entry.subtype ?? null,
  detectedBrand: entry.detectedBrand ?? null,
  sourceMetadata: entry.sourceMetadata ?? null,
  analysisFacts: entry.analysisFacts ?? [],
  tags: entry.tags.slice(0, 5),
  quickFacts: entry.quickFacts ?? [],
  classification: entry.classification ?? [],
  origin: entry.origin ?? [],
  characteristics: entry.characteristics ?? [],
  careGuide: entry.careGuide ?? [],
  technicalSpecs: entry.technicalSpecs ?? [],
  nutrition: entry.nutrition ?? [],
  habitat: entry.habitat ?? [],
  safetyNotes: entry.safetyNotes ?? [],
  notes: entry.notes ?? [],
  relatedItems: entry.relatedItems ?? [],
  stats: entry.stats ?? [],
  timeline: entry.timeline ?? [],
});

const categoryTransformers: Record<LifeDexCategory, CategoryTransformer> = {
  plant: (entry) => {
    const normalized = baseTransformer(entry);
    return {
      ...normalized,
      habitat: normalized.habitat?.length
        ? normalized.habitat
        : [{ label: "Habitat", value: "Humid understory and cultivated interiors" }],
    };
  },
  car: (entry) => {
    const normalized = baseTransformer(entry);
    return {
      ...normalized,
      notes: [
        ...(normalized.notes ?? []),
        "Trim-level precision will improve once future OCR and badge reading are enabled.",
      ],
    };
  },
  animal: baseTransformer,
  food: baseTransformer,
  object: baseTransformer,
  product: baseTransformer,
  landmark: baseTransformer,
};

export function mapRawEntryToLifeDexEntry(entry: LifeDexRawEntry) {
  return categoryTransformers[entry.category](entry);
}

export function mapVisionOutputToEntry(output: FutureVisionEnrichment) {
  const transformed = mapRawEntryToLifeDexEntry({
    ...output.rawEntry,
    category: output.category,
    confidence: output.primaryGuess.confidence,
  });

  // Future enrichment steps plug in here:
  // 1. OCR-derived labels and serials.
  // 2. Confidence calibration across model families.
  // 3. Structured fact enrichment from category-specific knowledge sources.
  return transformed;
}

export function getLifeDexEntries() {
  return getRawEntries().map(mapRawEntryToLifeDexEntry);
}

export function getLifeDexEntryById(id: string) {
  const rawEntry = getRawEntryById(id);
  return rawEntry ? mapRawEntryToLifeDexEntry(rawEntry) : undefined;
}

export function getRelatedEntries(entry: LifeDexEntry) {
  return entry.relatedItems
    .map((item) => getLifeDexEntryById(item.id))
    .filter((item): item is LifeDexEntry => Boolean(item));
}

export function buildAlternativesForEntry(entry: LifeDexEntry) {
  const categoryMatches = getLifeDexEntries().filter(
    (candidate) => candidate.id !== entry.id,
  );

  return categoryMatches.slice(0, 3).map((candidate, index): LifeDexGuess => ({
    id: candidate.id,
    name: candidate.name,
    category: candidate.category,
    confidence: clamp(entry.confidence - 0.17 - index * 0.08),
  }));
}

function clamp(value: number) {
  return Math.min(1, Math.max(0, value));
}
