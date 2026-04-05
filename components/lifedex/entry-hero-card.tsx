import Image from "next/image";
import type { ReactNode } from "react";
import {
  categoryThemeMap,
  type LifeDexEntry,
} from "@/lib/lifedex";
import { ConfidenceMeter } from "@/components/lifedex/confidence-meter";
import { EntryBadge } from "@/components/lifedex/entry-badge";
import { EntryTagList } from "@/components/lifedex/entry-tag-list";

type EntryHeroCardProps = {
  entry: LifeDexEntry;
  actions?: ReactNode;
};

export function EntryHeroCard({ entry, actions }: EntryHeroCardProps) {
  const theme = categoryThemeMap[entry.category];

  return (
    <section className="overflow-hidden rounded-[30px] border border-white/80 bg-white/86 shadow-[0_28px_80px_rgba(15,23,42,0.1)]">
      <div className={`grid gap-0 lg:grid-cols-[1.05fr_0.95fr]`}>
        <div className={`relative min-h-[300px] overflow-hidden bg-[linear-gradient(135deg,var(--tw-gradient-stops))] ${theme.glow}`}>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.55),transparent_34%),radial-gradient(circle_at_bottom_right,rgba(15,23,42,0.08),transparent_30%)]" />
          <div className="relative flex h-full min-h-[300px] items-end justify-center p-6 sm:min-h-[380px] sm:p-8">
            <div className="absolute left-5 top-5 rounded-full border border-white/80 bg-white/74 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.32em] text-slate-600">
              {entry.entryNumber}
            </div>
            <Image
              alt={entry.name}
              className="h-auto max-h-[340px] w-full max-w-[520px] object-contain drop-shadow-[0_20px_40px_rgba(15,23,42,0.18)]"
              height={900}
              priority
              src={entry.imageUrl}
              width={1200}
            />
          </div>
        </div>
        <div className="flex flex-col gap-5 p-5 sm:p-7">
          <div className="flex flex-wrap gap-2">
            <EntryBadge kind="category" value={entry.category} />
            <EntryBadge kind="rarity" value={entry.rarity} />
            <EntryBadge kind="status" value={entry.status} />
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.26em] text-slate-500">
              Indexed entry
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              {entry.name}
            </h2>
            <p className="mt-2 text-lg font-medium text-slate-700">{entry.title}</p>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              {entry.shortDescription}
            </p>
          </div>
          <ConfidenceMeter confidence={entry.confidence} label="Index confidence" />
          <EntryTagList tags={entry.tags} />
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-black/6 bg-slate-50 px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                Discovery timestamp
              </p>
              <p className="mt-2 text-sm font-semibold text-slate-900">
                {new Date(entry.discoveredAt).toLocaleString("en-US", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </p>
            </div>
            <div className="rounded-2xl border border-black/6 bg-slate-50 px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                Entry state
              </p>
              <p className="mt-2 text-sm font-semibold text-slate-900">
                Educational overview generated
              </p>
            </div>
          </div>
          {actions ? <div className="flex flex-col gap-3 sm:flex-row">{actions}</div> : null}
        </div>
      </div>
    </section>
  );
}
