import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/lifedex/app-shell";
import { LifeDexCard } from "@/components/lifedex/lifedex-card";
import { SaveEntryButton } from "@/components/lifedex/save-entry-button";
import { getEntryById } from "@/lib/db";

export default async function ScanResultPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const entry = await getEntryById(id);

  if (!entry) {
    notFound();
  }

  return (
    <AppShell
      eyebrow="Scan complete"
      subtitle="A saved LifeDex card generated from your picture."
      title="New entry added to LifeDex"
    >
      <LifeDexCard
        actions={
          <>
            <SaveEntryButton entryId={entry.id} />
            <Link
              className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-black/8 bg-white px-5 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
              href="/"
            >
              Scan Again
            </Link>
            <Link
              className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-black/8 bg-white px-5 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
              href="/collection"
            >
              View Collection
            </Link>
          </>
        }
        entry={entry}
        statusMessage="Entry added to LifeDex"
      />
    </AppShell>
  );
}
