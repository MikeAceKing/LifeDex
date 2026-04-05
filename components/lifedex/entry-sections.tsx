import {
  getRelatedEntries,
  type LifeDexEntry,
} from "@/lib/lifedex";
import { EntryFactList } from "@/components/lifedex/entry-fact-list";
import { EntrySectionCard } from "@/components/lifedex/entry-section-card";
import { EntryStatRow } from "@/components/lifedex/entry-stat-row";
import { EntryTimeline } from "@/components/lifedex/entry-timeline";
import { RelatedEntryGrid } from "@/components/lifedex/related-entry-grid";

type EntrySectionsProps = {
  entry: LifeDexEntry;
};

export function EntrySections({ entry }: EntrySectionsProps) {
  const relatedEntries = getRelatedEntries(entry);
  const infoSections = [
    {
      title: "Classification",
      subtitle: "Taxonomy, lineage, or object class traits.",
      icon: "CL",
      facts: entry.classification,
    },
    {
      title: "Origin",
      subtitle: "Where the entry comes from or how it became known.",
      icon: "OR",
      facts: entry.origin,
    },
    {
      title: "Characteristics",
      subtitle: "Observable cues and distinctive behavior or form.",
      icon: "CH",
      facts: entry.characteristics,
    },
    {
      title: "Care Guide",
      subtitle: "Only shown when maintenance or handling is relevant.",
      icon: "CG",
      facts: entry.careGuide,
    },
    {
      title: "Technical Specs",
      subtitle: "Performance and fabrication details where applicable.",
      icon: "TS",
      facts: entry.technicalSpecs,
    },
    {
      title: "Nutrition",
      subtitle: "Food-related composition and serving overview.",
      icon: "NU",
      facts: entry.nutrition,
    },
    {
      title: "Habitat",
      subtitle: "Environmental context for living entries.",
      icon: "HB",
      facts: entry.habitat,
    },
  ].filter((section) => section.facts?.length);

  return (
    <div className="grid gap-4 lg:grid-cols-[1.08fr_0.92fr]">
      <div className="space-y-4">
        <EntrySectionCard
          icon="OV"
          subtitle="Foundational signals that anchor the index entry."
          title="Overview"
        >
          <EntryFactList facts={entry.quickFacts} />
        </EntrySectionCard>

        {infoSections.map((section) => (
          <EntrySectionCard
            icon={section.icon}
            key={section.title}
            subtitle={section.subtitle}
            title={section.title}
          >
            <EntryFactList facts={section.facts ?? []} />
          </EntrySectionCard>
        ))}

        {entry.notes?.length ? (
          <EntrySectionCard
            icon="NT"
            subtitle="Contextual notes and future enrichment hints."
            title="Notes"
          >
            <ul className="space-y-3">
              {entry.notes.map((note) => (
                <li
                  className="rounded-2xl border border-black/6 bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-600"
                  key={note}
                >
                  {note}
                </li>
              ))}
            </ul>
          </EntrySectionCard>
        ) : null}

        {relatedEntries.length ? (
          <EntrySectionCard
            icon="RL"
            subtitle="Other archive cards that complement this discovery."
            title="Related Entries"
          >
            <RelatedEntryGrid entries={relatedEntries} />
          </EntrySectionCard>
        ) : null}
      </div>

      <div className="space-y-4">
        <EntrySectionCard
          icon="ST"
          subtitle="Visual scoring and collector-style readouts."
          title="Index Stats"
        >
          <div className="grid gap-3">
            {entry.stats.map((stat) => (
              <EntryStatRow
                key={stat.label}
                label={stat.label}
                meter={stat.value}
                value={`${stat.value}/100`}
              />
            ))}
          </div>
        </EntrySectionCard>

        {entry.safetyNotes?.length ? (
          <EntrySectionCard
            icon="SN"
            subtitle="Important cautions or uncertainty notes."
            title="Safety Notes"
          >
            <ul className="space-y-3">
              {entry.safetyNotes.map((note) => (
                <li
                  className="rounded-2xl border border-black/6 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900"
                  key={note}
                >
                  {note}
                </li>
              ))}
            </ul>
          </EntrySectionCard>
        ) : null}

        <EntrySectionCard
          icon="TL"
          subtitle="A compact timeline of how the discovery was indexed."
          title="Discovery Timeline"
        >
          <EntryTimeline events={entry.timeline} />
        </EntrySectionCard>
      </div>
    </div>
  );
}
