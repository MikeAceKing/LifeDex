import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  categoryThemeMap,
  getRelatedEntries,
  type LifeDexEntry,
} from "@/lib/lifedex";
import { ConfidenceMeter } from "@/components/lifedex/confidence-meter";
import { EntryBadge } from "@/components/lifedex/entry-badge";
import { EntryTagList } from "@/components/lifedex/entry-tag-list";
import { InfoBlock } from "@/components/lifedex/info-block";

type LifeDexCardProps = {
  entry: LifeDexEntry;
  actions?: ReactNode;
  statusMessage?: string;
};

type NamedSection = {
  title: string;
  facts: Array<{ label: string; value: string }>;
};

const precisionToneMap = {
  exact: "bg-emerald-100 text-emerald-800",
  specific: "bg-sky-100 text-sky-800",
  general: "bg-amber-100 text-amber-900",
  uncertain: "bg-rose-100 text-rose-800",
} as const;

function pickPrimarySection(entry: LifeDexEntry): NamedSection | null {
  if (entry.careGuide?.length) {
    return { title: "Care", facts: entry.careGuide.slice(0, 4) };
  }

  if (entry.technicalSpecs?.length) {
    return { title: "Specs", facts: entry.technicalSpecs.slice(0, 4) };
  }

  if (entry.nutrition?.length) {
    return { title: "Composition", facts: entry.nutrition.slice(0, 4) };
  }

  if (entry.characteristics?.length) {
    return { title: "Characteristics", facts: entry.characteristics.slice(0, 4) };
  }

  return null;
}

function pickEnvironmentSection(entry: LifeDexEntry): NamedSection | null {
  if (entry.origin?.length) {
    return { title: "Origin", facts: entry.origin.slice(0, 3) };
  }

  if (entry.habitat?.length) {
    return { title: "Habitat", facts: entry.habitat.slice(0, 3) };
  }

  return null;
}

function renderFactRows(facts: Array<{ label: string; value: string }>) {
  return (
    <div className="space-y-3">
      {facts.map((fact) => (
        <div
          className="flex items-start justify-between gap-4 border-b border-black/6 pb-3 last:border-b-0 last:pb-0"
          key={`${fact.label}-${fact.value}`}
        >
          <span className="text-sm font-medium text-slate-500">{fact.label}</span>
          <span className="max-w-[60%] text-right text-sm font-semibold text-slate-900">
            {fact.value}
          </span>
        </div>
      ))}
    </div>
  );
}

export function LifeDexCard({
  entry,
  actions,
  statusMessage,
}: LifeDexCardProps) {
  const theme = categoryThemeMap[entry.category];
  const primarySection = pickPrimarySection(entry);
  const environmentSection = pickEnvironmentSection(entry);
  const notes = [...(entry.safetyNotes ?? []), ...(entry.notes ?? [])].slice(0, 3);
  const relatedEntries = getRelatedEntries(entry).slice(0, 2);
  const precisionLevel = entry.precisionLevel ?? "general";
  const precisionCopy = {
    exact: "Exact match",
    specific: "Specific match",
    general: "General match",
    uncertain: "Possible match",
  }[precisionLevel];
  const precisionNote = {
    exact: "The card is attached to a strong, specific identity match.",
    specific: "The card looks specific, but some model or species details may still be approximate.",
    general: "The image looks right at a broad level, but the facts are attached to the general subject rather than an exact subtype.",
    uncertain: "This result should be treated cautiously and may need a clearer photo.",
  }[precisionLevel];
  const sourceTitle = entry.sourceMetadata?.title;
  const sourceUrl = entry.sourceMetadata?.url;
  const showDebug = process.env.NODE_ENV !== "production";

  return (
    <section className="overflow-hidden rounded-[34px] border border-white/80 bg-white/92 shadow-[0_30px_90px_rgba(15,23,42,0.12)]">
      <div
        className={`relative overflow-hidden bg-[linear-gradient(160deg,var(--tw-gradient-stops))] ${theme.glow}`}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.6),transparent_34%),radial-gradient(circle_at_bottom_right,rgba(15,23,42,0.12),transparent_32%)]" />
        <div className="relative p-4 sm:p-6">
          {statusMessage ? (
            <div className="mb-4 inline-flex rounded-full border border-white/70 bg-white/72 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-700">
              {statusMessage}
            </div>
          ) : null}

          <div className="relative flex min-h-[260px] items-end justify-center overflow-hidden rounded-[28px] border border-white/60 bg-white/36 p-4 sm:min-h-[360px] sm:p-6">
            <Image
              alt={entry.name}
              className="h-auto max-h-[320px] w-full max-w-[520px] object-contain drop-shadow-[0_26px_40px_rgba(15,23,42,0.2)]"
              height={900}
              priority
              src={entry.imageUrl}
              width={1200}
            />
          </div>
        </div>
      </div>

      <div className="space-y-5 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full border border-black/8 bg-slate-50 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-600">
              {entry.entryNumber}
            </span>
            <EntryBadge kind="category" value={entry.category} />
            <EntryBadge kind="rarity" value={entry.rarity} />
            <span
              className={`rounded-full px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.24em] ${precisionToneMap[precisionLevel]}`}
            >
              {precisionCopy}
            </span>
          </div>
          <span className="rounded-full border border-black/8 bg-white px-3 py-2 text-xs font-semibold text-slate-500">
            {Math.round(entry.confidence * 100)}% match
          </span>
        </div>

        <div>
          <h2 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
            {entry.name}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
            {entry.shortDescription}
          </p>
        </div>

        <ConfidenceMeter confidence={entry.confidence} label="Recognition confidence" />
        <EntryTagList tags={entry.tags} />

        <InfoBlock title="Match quality" tone={precisionLevel === "uncertain" ? "warning" : "default"}>
          <p className="text-sm leading-6 text-slate-700">{precisionNote}</p>
        </InfoBlock>

        <div className="grid gap-3 md:grid-cols-2">
          <InfoBlock title="Overview">
            {renderFactRows(entry.quickFacts.slice(0, 4))}
          </InfoBlock>

          {environmentSection ? (
            <InfoBlock title={environmentSection.title}>
              {renderFactRows(environmentSection.facts)}
            </InfoBlock>
          ) : null}

          {primarySection ? (
            <InfoBlock title={primarySection.title}>
              {renderFactRows(primarySection.facts)}
            </InfoBlock>
          ) : null}

          {notes.length ? (
            <InfoBlock title="Notes" tone="warning">
              <ul className="space-y-3">
                {notes.map((note) => (
                  <li className="text-sm leading-6 text-slate-700" key={note}>
                    {note}
                  </li>
                ))}
              </ul>
            </InfoBlock>
          ) : null}

          {relatedEntries.length ? (
            <InfoBlock title="Related">
              <div className="space-y-3">
                {relatedEntries.map((related) => (
                  <Link
                    className="flex items-center justify-between rounded-2xl border border-black/6 bg-white px-3 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
                    href={`/entry/${related.id}`}
                    key={related.id}
                  >
                    <span>{related.name}</span>
                    <span className="text-xs uppercase tracking-[0.22em] text-slate-500">
                      {related.category}
                    </span>
                  </Link>
                ))}
              </div>
            </InfoBlock>
          ) : null}

          <InfoBlock title={sourceTitle ? "Source-backed overview" : "Source confidence"}>
            {sourceTitle ? (
              <div className="space-y-3">
                <p className="text-sm leading-6 text-slate-700">
                  Facts on this card were attached using a matched external source.
                </p>
                <div className="rounded-2xl border border-black/6 bg-white px-3 py-3">
                  <p className="text-sm font-semibold text-slate-900">{sourceTitle}</p>
                  <p className="mt-1 text-xs uppercase tracking-[0.22em] text-slate-500">
                    {entry.sourceMetadata?.name}
                  </p>
                  {sourceUrl ? (
                    <a
                      className="mt-3 inline-flex text-sm font-semibold text-slate-900 underline decoration-black/20 underline-offset-4"
                      href={sourceUrl}
                      rel="noreferrer"
                      target="_blank"
                    >
                      Open source
                    </a>
                  ) : null}
                </div>
              </div>
            ) : (
              <p className="text-sm leading-6 text-slate-700">
                No external source matched strongly enough, so this card keeps an AI-generated
                overview without pretending stronger factual support than we have.
              </p>
            )}
          </InfoBlock>
        </div>

        <div className="grid gap-3 rounded-[24px] border border-black/6 bg-slate-50/80 px-4 py-4 sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-slate-500">
              Indexed
            </p>
            <p className="mt-2 text-sm font-semibold text-slate-900">
              {new Date(entry.discoveredAt).toLocaleString("en-US", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-slate-500">
              Confidence layers
            </p>
            <p className="mt-2 text-sm font-semibold text-slate-900">
              Vision {Math.round((entry.visionConfidence ?? entry.confidence) * 100)}% • Enrichment{" "}
              {Math.round((entry.enrichmentConfidence ?? 0) * 100)}%
            </p>
          </div>
        </div>

        {showDebug && entry.analysisFacts?.length ? (
          <InfoBlock title="Dev analysis">
            {renderFactRows(entry.analysisFacts)}
          </InfoBlock>
        ) : null}

        {actions ? (
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">{actions}</div>
        ) : null}
      </div>
    </section>
  );
}
