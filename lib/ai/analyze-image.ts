import type { AnalyzeImageInput, AnalyzeImageResponse } from "@/lib/types";

export async function analyzeImage(input: AnalyzeImageInput) {
  const formData = new FormData();

  if (input.file) {
    formData.append("image", input.file);
  }

  const response = await fetch("/api/analyze", {
    method: "POST",
    body: formData,
  });

  const payload = (await response.json()) as AnalyzeImageResponse | { error?: string };

  if (!response.ok) {
    throw new Error(
      "error" in payload && payload.error
        ? payload.error
        : "Unable to index that discovery right now.",
    );
  }

  return payload as AnalyzeImageResponse;
}
