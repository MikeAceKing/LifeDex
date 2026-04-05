"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  type ChangeEvent,
  startTransition,
  useState,
} from "react";
import { analyzeImage } from "@/lib/ai";
import { markRecentDiscovery } from "@/lib/lifedex";

export function ScanUploader() {
  const router = useRouter();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isIndexing, setIsIndexing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const nextFile = event.target.files?.[0] ?? null;
    setSelectedFile(nextFile);
    setError(null);

    if (!nextFile) {
      setPreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(nextFile);
    setPreviewUrl((current) => {
      if (current) {
        URL.revokeObjectURL(current);
      }
      return objectUrl;
    });
  }

  async function handleScan() {
    setIsIndexing(true);
    setError(null);

    try {
      const response = await analyzeImage({
        file: selectedFile,
      });

      markRecentDiscovery(response.generated_entry.id);

      startTransition(() => {
        router.push(`/scan/${response.generated_entry.id}?from=scan`);
      });
    } catch (scanError) {
      setError(
        scanError instanceof Error
          ? scanError.message
          : "Unable to generate an indexed discovery entry.",
      );
      setIsIndexing(false);
    }
  }

  return (
    <section className="overflow-hidden rounded-[32px] border border-black/6 bg-white/88 shadow-[0_28px_70px_rgba(15,23,42,0.08)]">
      <div className="p-4 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-slate-500">
              Scan frame
            </p>
            <p className="mt-2 text-sm text-slate-500">Start with a picture.</p>
          </div>
          <span className="rounded-full border border-black/8 bg-slate-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-600">
            Android first
          </span>
        </div>

        <div className="group relative mt-4 flex min-h-[360px] flex-col items-center justify-center overflow-hidden rounded-[28px] border border-dashed border-black/12 bg-[linear-gradient(160deg,rgba(255,255,255,0.98),rgba(236,253,245,0.8),rgba(240,249,255,0.78))] p-4 text-center sm:min-h-[420px]">
          {previewUrl ? (
            <Image
              alt="Selected discovery preview"
              className="max-h-[360px] w-full rounded-[22px] object-contain sm:max-h-[420px]"
              height={900}
              src={previewUrl}
              unoptimized
              width={1200}
            />
          ) : (
            <>
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-950 text-sm font-semibold uppercase tracking-[0.28em] text-white shadow-[0_16px_34px_rgba(15,23,42,0.16)]">
                Scan
              </span>
              <p className="mt-5 max-w-xs text-2xl font-semibold tracking-tight text-slate-950">
                Point the camera or choose a photo.
              </p>
              <p className="mt-3 max-w-sm text-sm leading-6 text-slate-500">
                LifeDex turns one picture into one clear card.
              </p>
            </>
          )}

          {isIndexing ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[linear-gradient(180deg,rgba(15,23,42,0.72),rgba(15,23,42,0.54))] px-6 text-white">
              <div className="h-14 w-14 animate-spin rounded-full border-4 border-white/25 border-t-white" />
              <p className="mt-5 text-lg font-semibold">Indexing discovery...</p>
              <p className="mt-2 max-w-xs text-sm leading-6 text-white/76">
                Generating your LifeDex entry.
              </p>
            </div>
          ) : null}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label
            className={`inline-flex min-h-13 items-center justify-center rounded-[20px] border border-black/8 bg-white px-5 text-sm font-semibold text-slate-900 transition hover:bg-slate-100 ${
              isIndexing ? "cursor-not-allowed opacity-60" : "cursor-pointer"
            }`}
            htmlFor="lifedex-camera-input"
          >
            Take Photo
          </label>
          <label
            className={`inline-flex min-h-13 items-center justify-center rounded-[20px] border border-black/8 bg-white px-5 text-sm font-semibold text-slate-900 transition hover:bg-slate-100 ${
              isIndexing ? "cursor-not-allowed opacity-60" : "cursor-pointer"
            }`}
            htmlFor="lifedex-gallery-input"
          >
            Choose Photo
          </label>
        </div>

        <input
          accept="image/*"
          capture="environment"
          className="sr-only"
          disabled={isIndexing}
          id="lifedex-camera-input"
          onChange={handleFileChange}
          type="file"
        />
        <input
          accept="image/*"
          className="sr-only"
          disabled={isIndexing}
          id="lifedex-gallery-input"
          onChange={handleFileChange}
          type="file"
        />

        <div className="mt-4 flex flex-col gap-3">
          <button
            className="inline-flex min-h-14 items-center justify-center rounded-[22px] bg-slate-950 px-6 text-base font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
            disabled={isIndexing || !selectedFile}
            onClick={handleScan}
            type="button"
          >
            {isIndexing ? "Analyzing..." : "Scan"}
          </button>
          <p className="text-center text-sm text-slate-500">
            {selectedFile
              ? `Photo ready: ${selectedFile.name}`
              : "Choose camera or gallery first."}
          </p>
        </div>

        {error ? (
          <p className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </p>
        ) : null}
      </div>
    </section>
  );
}
