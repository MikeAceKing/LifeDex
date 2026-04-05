"use client";

import { useState } from "react";

type SaveEntryButtonProps = {
  entryId: string;
};

export function SaveEntryButton({ entryId }: SaveEntryButtonProps) {
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="space-y-2">
      <button
        className={`inline-flex min-h-12 items-center justify-center rounded-2xl px-5 text-sm font-semibold transition ${
          saved
            ? "border border-emerald-200 bg-emerald-100 text-emerald-800"
            : "bg-slate-950 text-white hover:bg-slate-800"
        }`}
        onClick={async () => {
          setError(null);

          const response = await fetch("/api/collection/save", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ entryId }),
          });

          if (!response.ok) {
            const payload = (await response.json()) as { error?: string };
            setError(payload.error ?? "Unable to save entry.");
            return;
          }

          setSaved(true);
        }}
        type="button"
      >
        {saved ? "Saved" : "Save"}
      </button>
      {error ? <p className="text-xs text-rose-600">{error}</p> : null}
    </div>
  );
}
