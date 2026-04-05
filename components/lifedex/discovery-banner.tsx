type DiscoveryBannerProps = {
  title: string;
  description: string;
};

export function DiscoveryBanner({
  title,
  description,
}: DiscoveryBannerProps) {
  return (
    <div className="rounded-[24px] border border-emerald-200 bg-[linear-gradient(135deg,rgba(16,185,129,0.16),rgba(255,255,255,0.92))] p-4 shadow-[0_18px_40px_rgba(16,185,129,0.12)] sm:p-5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-emerald-700">
        Scan Complete
      </p>
      <h2 className="mt-2 text-xl font-semibold text-slate-950 sm:text-2xl">
        {title}
      </h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
    </div>
  );
}
