import Image from "next/image";
import Link from "next/link";
import type { LifeDexEntry } from "@/lib/lifedex";
import { EntryBadge } from "@/components/lifedex/entry-badge";

type CollectionCardProps = {
  entry: LifeDexEntry;
};

export function CollectionCard({ entry }: CollectionCardProps) {
  return (
    <Link
      className="group overflow-hidden rounded-[24px] border border-black/6 bg-white/84 shadow-[0_18px_48px_rgba(15,23,42,0.08)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_24px_60px_rgba(15,23,42,0.12)]"
      href={`/entry/${entry.id}`}
    >
      <div className="relative overflow-hidden bg-[linear-gradient(135deg,#f8fafc,#e2e8f0)] p-4">
        <div className="absolute left-4 top-4 rounded-full bg-white/86 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-500">
          {entry.entryNumber}
        </div>
        <div className="flex min-h-[180px] items-end justify-center">
          <Image
            alt={entry.name}
            className="h-auto max-h-[180px] w-full object-contain transition duration-200 group-hover:scale-[1.03]"
            height={900}
            src={entry.imageUrl}
            width={1200}
          />
        </div>
      </div>
      <div className="space-y-4 p-4">
        <div>
          <div className="flex flex-wrap gap-2">
            <EntryBadge kind="category" value={entry.category} />
            <EntryBadge kind="status" value={entry.status} />
          </div>
          <h3 className="mt-3 text-xl font-semibold tracking-tight text-slate-950">
            {entry.name}
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {entry.shortDescription}
          </p>
        </div>
        <div className="flex items-center justify-between text-sm text-slate-500">
          <span>{Math.round(entry.confidence * 100)}% confidence</span>
          <EntryBadge kind="rarity" value={entry.rarity} />
        </div>
      </div>
    </Link>
  );
}
