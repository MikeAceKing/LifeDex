type EntryStatRowProps = {
  label: string;
  value: string;
  meter?: number;
};

export function EntryStatRow({ label, value, meter }: EntryStatRowProps) {
  return (
    <div className="rounded-2xl border border-black/5 bg-white/88 px-4 py-3">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-slate-500">{label}</span>
        <span className="text-right text-sm font-semibold text-slate-900">{value}</span>
      </div>
      {typeof meter === "number" ? (
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            aria-hidden
            className="h-full rounded-full bg-[linear-gradient(90deg,#1d4ed8,#06b6d4)]"
            style={{ width: `${meter}%` }}
          />
        </div>
      ) : null}
    </div>
  );
}
