export type LifeDexCategory =
  | "plant"
  | "car"
  | "animal"
  | "food"
  | "object"
  | "product"
  | "landmark";

export type LifeDexRarity = "common" | "uncommon" | "rare" | "signature";

export type LifeDexStatus = "new-entry" | "cataloged" | "field-note";
export type LifeDexPrecisionLevel = "exact" | "specific" | "general" | "uncertain";
export type LifeDexVerificationStatus = "unverified" | "candidate" | "verified";
export type LifeDexEntryMatchStrategy =
  | "normalized_name"
  | "canonical_slug"
  | "alias"
  | "created";

export type LifeDexFact = {
  label: string;
  value: string;
};

export type LifeDexStat = {
  label: string;
  value: number;
};

export type LifeDexTimelineEvent = {
  label: string;
  value: string;
  description: string;
};

export type LifeDexRelatedItem = {
  id: string;
  relation: string;
};

export type LifeDexSectionContent =
  | LifeDexFact[]
  | LifeDexRelatedItem[]
  | LifeDexStat[]
  | LifeDexTimelineEvent[]
  | string[];

export type LifeDexEntry = {
  id: string;
  entryNumber: string;
  name: string;
  normalizedName?: string;
  canonicalSlug?: string;
  category: LifeDexCategory;
  title: string;
  shortDescription: string;
  imageUrl: string;
  confidence: number;
  discoveredAt: string;
  tags: string[];
  rarity: LifeDexRarity;
  status: LifeDexStatus;
  verificationStatus?: LifeDexVerificationStatus;
  isActive?: boolean;
  mergedIntoEntryId?: string | null;
  mergeNote?: string | null;
  precisionLevel?: LifeDexPrecisionLevel;
  visionConfidence?: number;
  enrichmentConfidence?: number;
  subtype?: string | null;
  detectedBrand?: string | null;
  sourceMetadata?: {
    name: string;
    title?: string | null;
    url?: string | null;
  } | null;
  analysisFacts?: LifeDexFact[];
  quickFacts: LifeDexFact[];
  classification?: LifeDexFact[];
  origin?: LifeDexFact[];
  characteristics?: LifeDexFact[];
  careGuide?: LifeDexFact[];
  technicalSpecs?: LifeDexFact[];
  nutrition?: LifeDexFact[];
  habitat?: LifeDexFact[];
  safetyNotes?: string[];
  notes?: string[];
  relatedItems: LifeDexRelatedItem[];
  stats: LifeDexStat[];
  timeline: LifeDexTimelineEvent[];
};

export type LifeDexEntrySection = {
  id: string;
  entryId: string;
  sectionKey: string;
  sectionTitle: string;
  contentJson: LifeDexSectionContent;
  sortOrder: number;
  createdAt: string;
};

export type LifeDexScan = {
  id: string;
  sourceImageUrl: string | null;
  detectedCategory: LifeDexCategory | null;
  confidence: number | null;
  rawAiResponse: Record<string, unknown> | null;
  entryId: string | null;
  createdAt: string;
};

export type LifeDexEntryAlias = {
  id: string;
  entryId: string;
  alias: string;
  normalizedAlias: string;
  aliasType: "primary" | "alternate" | "brand" | "scientific";
  confidence: number | null;
  createdAt: string;
};

export type LifeDexEntryImage = {
  id: string;
  entryId: string;
  imageUrl: string;
  sourceLabel: string | null;
  sourceUrl: string | null;
  visibility: "shared" | "private";
  isPrimary: boolean;
  createdAt: string;
};

export type LifeDexScanJob = {
  id: string;
  sourceImageUrl: string | null;
  sourceImageStoragePath: string | null;
  detectedCategory: LifeDexCategory | null;
  detectedLabel: string | null;
  normalizedName: string | null;
  visionConfidence: number | null;
  enrichmentConfidence: number | null;
  providerMetadata: Record<string, unknown> | null;
  rawAiResponse: Record<string, unknown> | null;
  status: "pending" | "completed" | "failed";
  matchedEntryId: string | null;
  resolutionStrategy?: LifeDexEntryMatchStrategy | null;
  matchedValue?: string | null;
  createdAt: string;
};

export type LifeDexUserScan = {
  id: string;
  scanJobId: string;
  entryId: string | null;
  actorKey: string | null;
  savedToCollection: boolean;
  createdAt: string;
};

export type LifeDexGuess = {
  id: string;
  name: string;
  category: LifeDexCategory;
  confidence: number;
};

export type AnalyzeImageResponse = {
  category: LifeDexCategory;
  primary_guess: LifeDexGuess;
  confidence: number;
  alternatives: LifeDexGuess[];
  generated_entry: LifeDexEntry;
  scan?: LifeDexScan | null;
  scan_job?: LifeDexScanJob | null;
  user_scan?: LifeDexUserScan | null;
  resolution?: {
    reused: boolean;
    matchedBy: LifeDexEntryMatchStrategy;
    matchedValue: string | null;
    aliasAdded: boolean;
  } | null;
  provider?: AnalyzeProviderMetadata;
};

export type DemoAnalyzeKey = "plant" | "car" | "animal" | "food" | "object";

export type AnalyzeImageInput = {
  file?: File | null;
};

export type AnalyzeProviderMetadata = {
  mode: "ai" | "demo";
  provider: string;
  model: string;
  precisionLevel?: LifeDexPrecisionLevel;
  visionConfidence?: number;
  enrichmentConfidence?: number;
  normalizedName?: string;
  rawLabel?: string;
  enrichmentSource?: {
    name: string;
    title?: string | null;
    url?: string | null;
  } | null;
};

export type LifeDexRawEntry = Omit<LifeDexEntry, "confidence"> & {
  confidence?: number;
};

export type FutureVisionEnrichment = {
  category: LifeDexCategory;
  primaryGuess: LifeDexGuess;
  alternatives: LifeDexGuess[];
  rawEntry: LifeDexRawEntry;
};

export type VisionDetectionResult = {
  subjectName: string;
  category:
    | LifeDexCategory
    | "unknown";
  confidence: number;
  summary: string;
  alternatives: LifeDexGuess[];
};

export type EnrichmentSource = {
  name: string;
  title?: string | null;
  url?: string | null;
  extract?: string | null;
};

export type NormalizedIdentity = {
  title: string;
  rawLabel: string;
  category: LifeDexCategory;
  precisionLevel: LifeDexPrecisionLevel;
  subtype?: string | null;
  detectedBrand?: string | null;
};
