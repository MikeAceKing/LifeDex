import type { ReactNode } from "react";

type EntrySectionCardProps = {
  title: string;
  subtitle?: string;
  icon?: string;
  children: ReactNode;
};

export function EntrySectionCard({
  title,
  subtitle,
  icon,
  children,
}: EntrySectionCardProps) {
  return (
    <section className="rounded-[24px] border border-black/6 bg-white/82 p-4 shadow-[0_18px_40px_rgba(15,23,42,0.06)] sm:p-5">
      <div className="mb-4 flex items-start gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-950 text-xs font-semibold tracking-[0.18em] text-white">
          {icon ?? "LD"}
        </span>
        <div>
          <h3 className="text-lg font-semibold text-slate-950">{title}</h3>
          {subtitle ? (
            <p className="mt-1 text-sm leading-6 text-slate-500">{subtitle}</p>
          ) : null}
        </div>
      </div>
      {children}
    </section>
  );
}
