import type { LifeDexTimelineEvent } from "@/lib/lifedex";

type EntryTimelineProps = {
  events: LifeDexTimelineEvent[];
};

export function EntryTimeline({ events }: EntryTimelineProps) {
  if (!events.length) {
    return null;
  }

  return (
    <ol className="space-y-4">
      {events.map((event) => (
        <li className="flex gap-3" key={`${event.label}-${event.value}`}>
          <div className="flex flex-col items-center">
            <span className="mt-1 h-3 w-3 rounded-full bg-slate-950" />
            <span className="mt-2 h-full w-px bg-slate-200" />
          </div>
          <div className="rounded-2xl border border-black/6 bg-slate-50 px-4 py-3">
            <div className="flex items-center gap-3">
              <p className="text-sm font-semibold text-slate-900">{event.label}</p>
              <span className="rounded-full bg-white px-2 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                {event.value}
              </span>
            </div>
            <p className="mt-2 text-sm leading-6 text-slate-600">{event.description}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
