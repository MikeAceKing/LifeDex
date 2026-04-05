import Link from "next/link";
import { AppShell } from "@/components/lifedex/app-shell";
import { ScanUploader } from "@/components/lifedex/scan-uploader";
import { getRecentEntries, getSupabaseAvailability } from "@/lib/db";
import { getLifeDexEntries, sortEntriesByDiscovery } from "@/lib/lifedex";

export default async function HomePage() {
  let recentEntries = sortEntriesByDiscovery(getLifeDexEntries()).slice(0, 3);

  if (getSupabaseAvailability()) {
    try {
      const databaseEntries = await getRecentEntries(3);
      recentEntries = databaseEntries.length
        ? databaseEntries
        : sortEntriesByDiscovery(getLifeDexEntries()).slice(0, 3);
    } catch (error) {
      console.error("Recent entries fallback to mock data", error);
    }
  }

  return (
    <AppShell
      eyebrow="LifeDex"
      subtitle="Take a picture and reveal one clear index card."
      title="Start with a picture."
    >
      <div className="space-y-6">
        <ScanUploader />

        <section className="rounded-[28px] border border-black/6 bg-white/76 p-4 shadow-[0_18px_50px_rgba(15,23,42,0.06)]">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-slate-500">
              Recent entries
            </p>
            <Link className="text-sm font-semibold text-slate-900" href="/collection">
              View collection
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {recentEntries.map((entry) => (
              <Link
                className="rounded-[22px] border border-black/6 bg-slate-50 px-4 py-4 transition hover:bg-white"
                href={`/entry/${entry.id}`}
                key={entry.id}
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-500">
                  {entry.entryNumber}
                </p>
                <h2 className="mt-2 text-lg font-semibold tracking-tight text-slate-950">
                  {entry.name}
                </h2>
                <p className="mt-1 text-sm capitalize text-slate-500">{entry.category}</p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
