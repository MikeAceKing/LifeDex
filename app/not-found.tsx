import Link from "next/link";
import { AppShell } from "@/components/lifedex/app-shell";

export default function NotFound() {
  return (
    <AppShell
      eyebrow="Not found"
      subtitle="That saved LifeDex card could not be loaded."
      title="Entry not found"
    >
      <section className="rounded-[28px] border border-black/6 bg-white/88 p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
        <p className="max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
          The entry may have been removed, the link may be incomplete, or this item was never
          saved to your archive.
        </p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <Link
            className="inline-flex min-h-12 items-center justify-center rounded-2xl bg-slate-950 px-5 text-sm font-semibold text-white transition hover:bg-slate-800"
            href="/"
          >
            Start a New Scan
          </Link>
          <Link
            className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-black/8 bg-white px-5 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
            href="/collection"
          >
            View Collection
          </Link>
        </div>
      </section>
    </AppShell>
  );
}
