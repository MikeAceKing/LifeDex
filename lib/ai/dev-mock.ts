import {
  buildAlternativesForEntry,
  getLifeDexEntryById,
  mapVisionOutputToEntry,
} from "@/lib/lifedex/mapper";
import { getDemoEntryId, getRawEntryById } from "@/lib/lifedex/mock-data";
import type {
  AnalyzeImageResponse,
  DemoAnalyzeKey,
  FutureVisionEnrichment,
} from "@/lib/types";

export function buildDevAnalyzeResponse(demoType: DemoAnalyzeKey): AnalyzeImageResponse {
  const id = getDemoEntryId(demoType);
  const rawEntry = getRawEntryById(id);

  if (!rawEntry) {
    throw new Error(`Unknown demo type: ${demoType}`);
  }

  const mockVisionOutput: FutureVisionEnrichment = {
    category: rawEntry.category,
    primaryGuess: {
      id: rawEntry.id,
      name: rawEntry.name,
      category: rawEntry.category,
      confidence: rawEntry.confidence ?? 0.84,
    },
    alternatives: [],
    rawEntry,
  };

  const generatedEntry = mapVisionOutputToEntry(mockVisionOutput);
  const alternatives = buildAlternativesForEntry(generatedEntry);
  const storedEntry = getLifeDexEntryById(generatedEntry.id) ?? generatedEntry;

  return {
    category: storedEntry.category,
    primary_guess: {
      id: storedEntry.id,
      name: storedEntry.name,
      category: storedEntry.category,
      confidence: storedEntry.confidence,
    },
    confidence: storedEntry.confidence,
    alternatives,
    generated_entry: storedEntry,
    provider: {
      mode: "demo",
      provider: "mock",
      model: "mock-lifedex-dev",
      enrichmentSource: null,
    },
  };
}
