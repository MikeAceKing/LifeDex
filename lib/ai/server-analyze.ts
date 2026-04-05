import type {
  AnalyzeImageResponse,
  EnrichmentSource,
  LifeDexCategory,
  LifeDexEntry,
  LifeDexFact,
  LifeDexPrecisionLevel,
  NormalizedIdentity,
  VisionDetectionResult,
} from "@/lib/types";

const openAiApiUrl = "https://api.openai.com/v1/responses";
const defaultModel = process.env.OPENAI_MODEL || "gpt-4o-mini";

type OpenAIResponsePayload = {
  output_text?: string;
  output?: Array<{
    type?: string;
    content?: Array<{
      type?: string;
      text?: string;
    }>;
  }>;
  error?: {
    message?: string;
  };
};

type GeneratedEntryShape = {
  title: string;
  shortDescription: string;
  tags: string[];
  rarity: LifeDexEntry["rarity"];
  status: LifeDexEntry["status"];
  quickFacts: LifeDexFact[];
  classification: LifeDexFact[];
  origin: LifeDexFact[];
  characteristics: LifeDexFact[];
  careGuide: LifeDexFact[];
  technicalSpecs: LifeDexFact[];
  nutrition: LifeDexFact[];
  habitat: LifeDexFact[];
  safetyNotes: string[];
  notes: string[];
};

export async function analyzeUploadedImage(file: File) {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("Analysis unavailable. Add OPENAI_API_KEY to enable real image analysis.");
  }

  if (!file.type.startsWith("image/")) {
    throw new Error("Please upload a valid image file.");
  }

  const imageDataUrl = await fileToDataUrl(file);
  const vision = await detectSubjectFromImage(imageDataUrl);

  if (vision.category === "unknown" || vision.confidence < 0.45) {
    throw new Error(
      "Could not identify this image clearly. Try a sharper photo with one main subject.",
    );
  }

  const normalizedIdentity = normalizeIdentity(vision);
  const enrichmentSource = await fetchEnrichmentSource(
    normalizedIdentity.title,
    normalizedIdentity.category,
  );
  const generatedEntry = await buildStructuredEntry({
    imageDataUrl,
    vision,
    normalizedIdentity,
    enrichmentSource,
  });

  const response = normalizeAnalyzeResponse({
    imageDataUrl,
    vision,
    normalizedIdentity,
    enrichmentSource,
    generatedEntry,
  });

  return {
    imageDataUrl,
    response,
  };
}

async function detectSubjectFromImage(imageDataUrl: string) {
  const schema = {
    type: "object",
    properties: {
      subjectName: { type: "string" },
      category: {
        type: "string",
        enum: ["plant", "car", "animal", "food", "object", "product", "landmark", "unknown"],
      },
      confidence: { type: "number" },
      summary: { type: "string" },
      alternatives: {
        type: "array",
        items: {
          type: "object",
          properties: {
            name: { type: "string" },
            category: {
              type: "string",
              enum: ["plant", "car", "animal", "food", "object", "product", "landmark"],
            },
            confidence: { type: "number" },
          },
          required: ["name", "category", "confidence"],
          additionalProperties: false,
        },
      },
    },
    required: ["subjectName", "category", "confidence", "summary", "alternatives"],
    additionalProperties: false,
  };

  const result = await callOpenAiJson<VisionDetectionResult>({
    systemPrompt:
      "You are LifeDex vision analysis. Analyze the actual image content only. Do not use filenames or outside hints. If you are unsure, reduce confidence and use category 'unknown'. Keep alternatives conservative and confidence values between 0 and 1.",
    userText:
      "Identify the main subject in this image. Return the subject name, category, confidence, one-sentence summary, and up to 3 alternative guesses.",
    imageDataUrl,
    schemaName: "lifedex_vision_detection",
    schema,
  });

  return {
    ...result,
    confidence: clamp(result.confidence),
    alternatives: (result.alternatives ?? []).slice(0, 3).map((alternative) => ({
      ...alternative,
      id: slugify(alternative.name),
      confidence: clamp(alternative.confidence),
    })),
  } satisfies VisionDetectionResult;
}

async function buildStructuredEntry(input: {
  imageDataUrl: string;
  vision: VisionDetectionResult;
  normalizedIdentity: NormalizedIdentity;
  enrichmentSource: EnrichmentSource | null;
}) {
  const schema = {
    type: "object",
    properties: {
      title: { type: "string" },
      shortDescription: { type: "string" },
      tags: {
        type: "array",
        items: { type: "string" },
      },
      rarity: {
        type: "string",
        enum: ["common", "uncommon", "rare", "signature"],
      },
      status: {
        type: "string",
        enum: ["new-entry", "cataloged", "field-note"],
      },
      quickFacts: factArraySchema(),
      classification: factArraySchema(),
      origin: factArraySchema(),
      characteristics: factArraySchema(),
      careGuide: factArraySchema(),
      technicalSpecs: factArraySchema(),
      nutrition: factArraySchema(),
      habitat: factArraySchema(),
      safetyNotes: {
        type: "array",
        items: { type: "string" },
      },
      notes: {
        type: "array",
        items: { type: "string" },
      },
    },
    required: [
      "title",
      "shortDescription",
      "tags",
      "rarity",
      "status",
      "quickFacts",
      "classification",
      "origin",
      "characteristics",
      "careGuide",
      "technicalSpecs",
      "nutrition",
      "habitat",
      "safetyNotes",
      "notes",
    ],
    additionalProperties: false,
  };

  const sourceSummary = input.enrichmentSource?.extract
    ? `Source summary:\n${input.enrichmentSource.extract}`
    : "No trusted enrichment source was found. Keep unsupported fields sparse and mention uncertainty in notes if needed.";

  return callOpenAiJson<GeneratedEntryShape>({
    systemPrompt:
      "You generate LifeDex entries. Use the vision result as the anchor. Prefer the provided enrichment source for facts. Do not invent unsupported specifics. Return compact, human-readable structured blocks. Keep tags short. Use only sections relevant to the detected category; leave irrelevant arrays empty.",
    userText: `Create a LifeDex entry for:
Subject: ${input.normalizedIdentity.title}
Raw label: ${input.vision.subjectName}
Category: ${input.normalizedIdentity.category}
Precision level: ${input.normalizedIdentity.precisionLevel}
Vision summary: ${input.vision.summary}
Confidence: ${input.vision.confidence}
${sourceSummary}

For animals, favor habitat, characteristics, origin, and safety notes.
For plants, favor origin, care guide, characteristics, and safety notes.
For cars, favor technical specs, origin, characteristics, and notes.
For food, favor nutrition, origin, characteristics, and safety notes.
For objects/products, favor technical specs, characteristics, origin, and notes.`,
    imageDataUrl: input.imageDataUrl,
    schemaName: "lifedex_structured_entry",
    schema,
  });
}

async function callOpenAiJson<T>(input: {
  systemPrompt: string;
  userText: string;
  schemaName: string;
  schema: Record<string, unknown>;
  imageDataUrl?: string;
}) {
  const response = await fetch(openAiApiUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: defaultModel,
      input: [
        {
          role: "system",
          content: [{ type: "input_text", text: input.systemPrompt }],
        },
        {
          role: "user",
          content: [
            { type: "input_text", text: input.userText },
            ...(input.imageDataUrl
              ? [{ type: "input_image", image_url: input.imageDataUrl }]
              : []),
          ],
        },
      ],
      text: {
        format: {
          type: "json_schema",
          name: input.schemaName,
          schema: input.schema,
          strict: true,
        },
      },
    }),
  });

  const payload = (await response.json()) as OpenAIResponsePayload;

  if (!response.ok) {
    throw new Error(payload.error?.message ?? "Vision analysis failed.");
  }

  const outputText =
    payload.output_text ??
    payload.output
      ?.flatMap((item) => item.content ?? [])
      .find((contentItem) => contentItem.type === "output_text" && contentItem.text)
      ?.text;

  if (!outputText) {
    throw new Error("Vision analysis returned no structured output.");
  }

  return JSON.parse(outputText) as T;
}

async function fetchEnrichmentSource(subjectName: string, category: LifeDexCategory) {
  try {
    const searchQuery = `${subjectName} ${category}`;
    const searchUrl = new URL("https://en.wikipedia.org/w/api.php");
    searchUrl.searchParams.set("action", "query");
    searchUrl.searchParams.set("list", "search");
    searchUrl.searchParams.set("srsearch", searchQuery);
    searchUrl.searchParams.set("format", "json");
    searchUrl.searchParams.set("utf8", "1");

    const searchResponse = await fetch(searchUrl.toString(), {
      headers: {
        Accept: "application/json",
      },
      next: { revalidate: 86400 },
    });

    if (!searchResponse.ok) {
      return null;
    }

    const searchPayload = (await searchResponse.json()) as {
      query?: { search?: Array<{ title?: string }> };
    };

    const candidates = searchPayload.query?.search ?? [];
    const rankedCandidates = candidates
      .map((candidate) => ({
        title: candidate.title ?? "",
        score: scoreTitleMatch(subjectName, candidate.title ?? ""),
      }))
      .sort((left, right) => right.score - left.score);

    const bestCandidate = rankedCandidates[0];
    const bestTitle =
      bestCandidate && bestCandidate.score >= 0.45 ? bestCandidate.title : null;

    if (!bestTitle) {
      return null;
    }

    const summaryResponse = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(bestTitle)}`,
      {
        headers: {
          Accept: "application/json",
        },
        next: { revalidate: 86400 },
      },
    );

    if (!summaryResponse.ok) {
      return {
        name: "wikipedia",
        title: bestTitle,
        url: `https://en.wikipedia.org/wiki/${encodeURIComponent(bestTitle.replace(/ /g, "_"))}`,
        extract: null,
      };
    }

    const summaryPayload = (await summaryResponse.json()) as {
      title?: string;
      extract?: string;
      content_urls?: {
        desktop?: {
          page?: string;
        };
      };
    };

    return {
      name: "wikipedia",
      title: summaryPayload.title ?? bestTitle,
      url:
        summaryPayload.content_urls?.desktop?.page ??
        `https://en.wikipedia.org/wiki/${encodeURIComponent(bestTitle.replace(/ /g, "_"))}`,
      extract: summaryPayload.extract ?? null,
    } satisfies EnrichmentSource;
  } catch {
    return null;
  }
}

function normalizeAnalyzeResponse(input: {
  imageDataUrl: string;
  vision: VisionDetectionResult;
  normalizedIdentity: NormalizedIdentity;
  enrichmentSource: EnrichmentSource | null;
  generatedEntry: GeneratedEntryShape;
}) {
  const now = new Date().toISOString();
  const enrichmentConfidence = input.enrichmentSource
    ? scoreTitleMatch(input.normalizedIdentity.title, input.enrichmentSource.title ?? "")
    : 0;
  const attachedSource = enrichmentConfidence >= 0.55 ? input.enrichmentSource : null;
  const relevantFacts = [
    input.generatedEntry.classification,
    input.generatedEntry.origin,
    input.generatedEntry.characteristics,
    input.generatedEntry.careGuide,
    input.generatedEntry.technicalSpecs,
    input.generatedEntry.nutrition,
    input.generatedEntry.habitat,
  ];

  const entry: LifeDexEntry = {
    id: slugify(input.normalizedIdentity.title),
    entryNumber: "pending",
    name: input.normalizedIdentity.title,
    category: input.normalizedIdentity.category,
    title: input.generatedEntry.title,
    shortDescription: buildSummaryForPrecision(
      input.generatedEntry.shortDescription,
      input.normalizedIdentity.precisionLevel,
      input.normalizedIdentity.title,
    ),
    imageUrl: input.imageDataUrl,
    confidence: clamp(input.vision.confidence),
    visionConfidence: clamp(input.vision.confidence),
    enrichmentConfidence,
    precisionLevel: input.normalizedIdentity.precisionLevel,
    subtype: input.normalizedIdentity.subtype ?? null,
    detectedBrand: input.normalizedIdentity.detectedBrand ?? null,
    sourceMetadata: attachedSource
      ? {
          name: attachedSource.name,
          title: attachedSource.title ?? null,
          url: attachedSource.url ?? null,
        }
      : null,
    analysisFacts: buildAnalysisFacts({
      normalizedIdentity: input.normalizedIdentity,
      visionConfidence: clamp(input.vision.confidence),
      enrichmentConfidence,
      source: attachedSource,
    }),
    discoveredAt: now,
    tags: input.generatedEntry.tags.slice(0, 5),
    rarity: input.generatedEntry.rarity,
    status: input.generatedEntry.status,
    quickFacts: input.generatedEntry.quickFacts.slice(0, 4),
    classification: compactFacts(input.generatedEntry.classification),
    origin: compactFacts(input.generatedEntry.origin),
    characteristics: compactFacts(input.generatedEntry.characteristics),
    careGuide: compactFacts(input.generatedEntry.careGuide),
    technicalSpecs: compactFacts(input.generatedEntry.technicalSpecs),
    nutrition: compactFacts(input.generatedEntry.nutrition),
    habitat: compactFacts(input.generatedEntry.habitat),
    safetyNotes: input.generatedEntry.safetyNotes.slice(0, 3),
    notes: input.generatedEntry.notes.slice(0, 3),
    relatedItems: [],
    stats: buildStats(input.vision.confidence, relevantFacts),
    timeline: [
      {
        label: "Detected",
        value: input.normalizedIdentity.category,
        description: "Image content classified by the vision model.",
      },
      {
        label: "Precision",
        value: input.normalizedIdentity.precisionLevel,
        description: "Normalization ranked how specific the current identification is.",
      },
      {
        label: "Enriched",
        value: attachedSource?.name ?? "model",
        description:
          attachedSource?.title
            ? `Facts normalized using ${attachedSource.title}.`
            : "Structured entry generated without a strong external source match.",
      },
    ],
  };

  const alternatives = input.vision.alternatives.map((alternative) => ({
    ...alternative,
    id: alternative.id || slugify(alternative.name),
  }));

  return {
    category: entry.category,
    primary_guess: {
      id: entry.id,
      name: entry.name,
      category: entry.category,
      confidence: entry.confidence,
    },
    confidence: entry.confidence,
    alternatives,
    generated_entry: entry,
    provider: {
      mode: "ai",
      provider: "openai",
      model: defaultModel,
      precisionLevel: input.normalizedIdentity.precisionLevel,
      visionConfidence: clamp(input.vision.confidence),
      enrichmentConfidence,
      normalizedName: input.normalizedIdentity.title,
      rawLabel: input.vision.subjectName,
      enrichmentSource: attachedSource
        ? {
            name: attachedSource.name,
            title: attachedSource.title ?? null,
            url: attachedSource.url ?? null,
          }
        : null,
    },
  } satisfies AnalyzeImageResponse;
}

function compactFacts(facts: LifeDexFact[]) {
  return facts.filter((fact) => fact.label.trim() && fact.value.trim()).slice(0, 4);
}

function buildStats(confidence: number, factGroups: LifeDexFact[][]) {
  const filledGroups = factGroups.filter((group) => group.length > 0).length;
  const coverage = Math.min(100, filledGroups * 24 + 20);
  const clarity = Math.round(clamp(confidence) * 100);

  return [
    { label: "Recognition", value: clarity },
    { label: "Coverage", value: coverage },
    { label: "Confidence", value: clarity },
    { label: "Card quality", value: Math.min(100, Math.round((clarity + coverage) / 2)) },
  ];
}

function buildAnalysisFacts(input: {
  normalizedIdentity: NormalizedIdentity;
  visionConfidence: number;
  enrichmentConfidence: number;
  source: EnrichmentSource | null;
}) {
  const facts: LifeDexFact[] = [
    { label: "Precision", value: input.normalizedIdentity.precisionLevel },
    { label: "Vision confidence", value: `${Math.round(input.visionConfidence * 100)}%` },
    { label: "Enrichment confidence", value: `${Math.round(input.enrichmentConfidence * 100)}%` },
  ];

  if (input.normalizedIdentity.subtype) {
    facts.push({ label: "Subtype", value: input.normalizedIdentity.subtype });
  }

  if (input.normalizedIdentity.detectedBrand) {
    facts.push({ label: "Brand", value: input.normalizedIdentity.detectedBrand });
  }

  if (input.source) {
    facts.push({ label: "Source provider", value: input.source.name });
    if (input.source.title) {
      facts.push({ label: "Source", value: input.source.title });
    }
    if (input.source.url) {
      facts.push({ label: "Source url", value: input.source.url });
    }
  }

  return facts;
}

function factArraySchema() {
  return {
    type: "array",
    items: {
      type: "object",
      properties: {
        label: { type: "string" },
        value: { type: "string" },
      },
      required: ["label", "value"],
      additionalProperties: false,
    },
  };
}

async function fileToDataUrl(file: File) {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  return `data:${file.type};base64,${buffer.toString("base64")}`;
}

function normalizeIdentity(vision: VisionDetectionResult): NormalizedIdentity {
  const rawLabel = vision.subjectName.trim();
  const baseTitle = humanizeSubject(rawLabel);
  const category = vision.category === "unknown" ? "object" : vision.category;
  const detectedBrand =
    category === "object" || category === "product" || category === "car"
      ? extractBrand(baseTitle)
      : null;
  const subtype = inferSubtype(baseTitle, category);

  return {
    rawLabel,
    title: normalizeTitle(baseTitle, category, detectedBrand),
    category,
    precisionLevel: inferPrecisionLevel(baseTitle, category, vision.confidence),
    subtype,
    detectedBrand,
  };
}

function humanizeSubject(value: string) {
  return value
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function normalizeTitle(baseTitle: string, category: LifeDexCategory, detectedBrand: string | null) {
  if (category === "animal" && /elephants$/i.test(baseTitle)) {
    return "Elephant";
  }

  if (category === "plant" && /^Monstera Plant$/i.test(baseTitle)) {
    return "Monstera";
  }

  if ((category === "object" || category === "product") && detectedBrand) {
    return baseTitle.replace(new RegExp(`^${escapeRegExp(detectedBrand)}\\s+`, "i"), "");
  }

  return baseTitle;
}

function inferPrecisionLevel(
  label: string,
  category: LifeDexCategory,
  confidence: number,
): LifeDexPrecisionLevel {
  const normalized = label.toLowerCase();

  if (confidence < 0.55) {
    return "uncertain";
  }

  if (
    category === "plant" &&
    /\b[a-z]+ [a-z]+\b/i.test(label) &&
    normalized !== "monstera plant"
  ) {
    return "exact";
  }

  if (category === "car" && /\b[a-z]+\s+\d|\bmodel\b|\bseries\b/i.test(label)) {
    return "specific";
  }

  if (category === "animal" && /elephants?$|dogs?$|cats?$|birds?$/i.test(normalized)) {
    return "general";
  }

  if ((category === "object" || category === "product") && extractBrand(label)) {
    return "specific";
  }

  if (confidence >= 0.88) {
    return "specific";
  }

  return "general";
}

function inferSubtype(label: string, category: LifeDexCategory) {
  if (category === "animal") {
    return "mammal";
  }

  if (category === "plant") {
    return "flowering plant";
  }

  if (category === "object" && /keyboard/i.test(label)) {
    return "computer peripheral";
  }

  return null;
}

function extractBrand(label: string) {
  const knownBrands = ["Lenovo", "Porsche", "Toyota", "Honda", "Apple", "Dell", "HP"];
  return (
    knownBrands.find((brand) => new RegExp(`\\b${escapeRegExp(brand)}\\b`, "i").test(label)) ??
    null
  );
}

function buildSummaryForPrecision(
  summary: string,
  precisionLevel: LifeDexPrecisionLevel,
  normalizedTitle: string,
) {
  if (precisionLevel === "general") {
    return `This appears to be a general ${normalizedTitle.toLowerCase()} match. ${summary}`;
  }

  if (precisionLevel === "uncertain") {
    return `Possible match: ${normalizedTitle}. ${summary}`;
  }

  return summary;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function clamp(value: number) {
  return Math.min(1, Math.max(0, value));
}

function scoreTitleMatch(subjectName: string, candidateTitle: string) {
  const subjectTokens = tokenize(subjectName);
  const titleTokens = tokenize(candidateTitle);

  if (!subjectTokens.length || !titleTokens.length) {
    return 0;
  }

  const overlap = subjectTokens.filter((token) => titleTokens.includes(token));
  if (subjectTokens.length > 1 && overlap.length < 2) {
    return overlap.length === 0 ? 0 : 0.2;
  }
  const overlapRatio = overlap.length / subjectTokens.length;
  const firstTokenBonus = titleTokens.includes(subjectTokens[0]) ? 0.25 : 0;

  return Math.min(1, overlapRatio + firstTokenBonus);
}

function tokenize(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, " ")
    .split(/\s+/)
    .map((token) => token.replace(/s$/, ""))
    .filter((token) => token.length >= 3);
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
