import type { LifeDexFact } from "@/lib/lifedex";
import { EntryStatRow } from "@/components/lifedex/entry-stat-row";

type EntryFactListProps = {
  facts: LifeDexFact[];
};

export function EntryFactList({ facts }: EntryFactListProps) {
  return (
    <div className="grid gap-3">
      {facts.map((fact) => (
        <EntryStatRow key={`${fact.label}-${fact.value}`} label={fact.label} value={fact.value} />
      ))}
    </div>
  );
}
