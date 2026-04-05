import { buildDevAnalyzeResponse } from "@/lib/ai/dev-mock";
import { normalizeCanonicalIdentity } from "@/lib/domain/canonical-entry-resolution";
import { analyzeUploadedImage } from "@/lib/ai/server-analyze";
import {
  createEntryImage,
  createEntryNumber,
  createScan,
  createScanJob,
  createUserScan,
  getEntryById,
  getSupabaseAvailability,
  resolveOrCreateEntryFromScan,
  saveEntryToCollection,
} from "@/lib/db";
import type { DemoAnalyzeKey } from "@/lib/types";

const demoTypes = new Set<DemoAnalyzeKey>(["plant", "car", "animal", "food", "object"]);

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const image = formData.get("image");
    const requestedMode = formData.get("mode");
    const requestedDemoType = formData.get("demoType");

    if (image && !(image instanceof File)) {
      return Response.json({ error: "Invalid image payload." }, { status: 400 });
    }

    const demoModeEnabled = process.env.LIFEDEX_ENABLE_DEMO_MODE === "true";
    const requestedDemo =
      typeof requestedDemoType === "string" && demoTypes.has(requestedDemoType as DemoAnalyzeKey)
        ? (requestedDemoType as DemoAnalyzeKey)
        : "plant";

    let response;
    let sourceImageUrl: string | null = null;

    if (image instanceof File && image.size > 0) {
      const analyzed = await analyzeUploadedImage(image);
      response = analyzed.response;
      // Temporary persistence strategy until object storage is wired in:
      // store the uploaded image as a data URL so saved entries can render immediately.
      sourceImageUrl = analyzed.imageDataUrl;
    } else if (demoModeEnabled && requestedMode === "demo") {
      response = buildDevAnalyzeResponse(requestedDemo);
    } else {
      return Response.json(
        { error: "Analysis unavailable. Add a photo to scan a real item." },
        { status: 400 },
      );
    }

    if (!getSupabaseAvailability()) {
      return Response.json(
        { error: "Storage unavailable. Supabase must be configured to save LifeDex entries." },
        { status: 503 },
      );
    }

    const now = new Date().toISOString();
    const generatedEntry = response.generated_entry;
    const entryForDatabase = {
      ...generatedEntry,
      id: undefined,
      entryNumber: createEntryNumber(),
      discoveredAt: now,
      imageUrl: sourceImageUrl ?? generatedEntry.imageUrl,
    };

    const resolution = await resolveOrCreateEntryFromScan({
      entry: entryForDatabase,
      rawLabel: response.provider?.rawLabel ?? response.primary_guess.name,
      aliasCandidates: [
        response.provider?.normalizedName ?? generatedEntry.normalizedName ?? generatedEntry.name,
      ],
    });

    if (sourceImageUrl) {
      await createEntryImage({
        entryId: resolution.entry.id,
        imageUrl: sourceImageUrl,
        sourceLabel: "user-upload",
        sourceUrl: null,
        visibility: "private",
        isPrimary: !resolution.reused,
      });
    }

    const persistedEntry = await getEntryById(resolution.entry.id);

    if (!persistedEntry) {
      throw new Error("Entry was created but could not be loaded back from the database.");
    }

    const persistedResponse = {
      ...response,
      category: persistedEntry.category,
      confidence: persistedEntry.confidence,
      primary_guess: {
        ...response.primary_guess,
        id: persistedEntry.id,
        name: persistedEntry.name,
        category: persistedEntry.category,
        confidence: persistedEntry.confidence,
      },
      generated_entry: persistedEntry,
    };

    const scan = await createScan({
      sourceImageUrl,
      // Future image storage will replace temporary data-URL persistence with a public object URL.
      detectedCategory: persistedEntry.category,
      confidence: persistedEntry.confidence,
      rawAiResponse: persistedResponse as Record<string, unknown>,
      entryId: persistedEntry.id,
    });

    await saveEntryToCollection(persistedEntry.id);

    const scanJob = await createScanJob({
      sourceImageUrl,
      sourceImageStoragePath: null,
      detectedCategory: persistedEntry.category,
      detectedLabel: response.provider?.rawLabel ?? response.primary_guess.name,
      normalizedName: normalizeCanonicalIdentity(
        response.provider?.normalizedName ?? persistedEntry.name,
      ),
      visionConfidence: response.provider?.visionConfidence ?? persistedEntry.confidence,
      enrichmentConfidence: response.provider?.enrichmentConfidence ?? 0,
      providerMetadata: (response.provider as Record<string, unknown> | undefined) ?? null,
      rawAiResponse: persistedResponse as Record<string, unknown>,
      status: "completed",
      matchedEntryId: persistedEntry.id,
      resolutionStrategy: resolution.matchedBy,
      matchedValue: resolution.matchedValue,
    });

    const userScan = await createUserScan({
      scanJobId: scanJob.id,
      entryId: persistedEntry.id,
      actorKey: "local-device",
      savedToCollection: true,
    });

    return Response.json({
      ...persistedResponse,
      scan,
      scan_job: scanJob,
      user_scan: userScan,
      resolution: {
        reused: resolution.reused,
        matchedBy: resolution.matchedBy,
        matchedValue: resolution.matchedValue,
        aliasAdded: resolution.aliasAdded,
      },
    });
  } catch (error) {
    console.error("Analyze route failed", error);
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Analysis unavailable. Please try again with a clearer image.",
      },
      { status: 500 },
    );
  }
}
