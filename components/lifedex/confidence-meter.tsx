type ConfidenceMeterProps = {
  confidence: number;
  label?: string;
};

export function ConfidenceMeter({
  confidence,
  label = "Confidence",
}: ConfidenceMeterProps) {
  const percentage = Math.round(confidence * 100);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
        <span>{label}</span>
        <span>{percentage}%</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-white/75">
        <div
          aria-hidden
          className="h-full rounded-full bg-[linear-gradient(90deg,#0f172a_0%,#0f766e_55%,#22c55e_100%)] shadow-[0_0_32px_rgba(16,185,129,0.35)] transition-all duration-500"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
