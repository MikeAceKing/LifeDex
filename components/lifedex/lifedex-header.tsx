"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function LifeDexHeader() {
  const pathname = usePathname();
  const collectionView = pathname.startsWith("/collection");
  const actionHref = collectionView ? "/" : "/collection";
  const actionLabel = collectionView ? "Scan" : "Collection";

  return (
    <header className="sticky top-0 z-30 border-b border-black/6 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link className="flex items-center gap-3" href="/">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-950 text-sm font-semibold tracking-[0.18em] text-white">
            LD
          </span>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.32em] text-slate-900">
              LifeDex
            </p>
            <p className="text-sm text-slate-500">See it. Know it.</p>
          </div>
        </Link>

        <Link
          className="inline-flex min-h-11 items-center justify-center rounded-full border border-black/8 bg-white px-4 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
          href={actionHref}
        >
          {actionLabel}
        </Link>
      </div>
    </header>
  );
}
