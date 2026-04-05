import { CollectionCard } from "@/components/lifedex/collection-card";
import type { LifeDexEntry } from "@/lib/lifedex";

type RelatedEntryGridProps = {
  entries: LifeDexEntry[];
};

export function RelatedEntryGrid({ entries }: RelatedEntryGridProps) {
  if (!entries.length) {
    return null;
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {entries.map((entry) => (
        <CollectionCard entry={entry} key={entry.id} />
      ))}
    </div>
  );
}
