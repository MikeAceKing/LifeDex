import type { ReactNode } from "react";

type InfoBlockProps = {
  title: string;
  children: ReactNode;
  tone?: "default" | "warning";
};

export function InfoBlock({
  title,
  children,
  tone = "default",
}: InfoBlockProps) {
  const toneClass =
    tone === "warning"
      ? "border-amber-200 bg-amber-50/90"
      : "border-black/6 bg-slate-50/92";

  return (
    <section className={`rounded-[24px] border px-4 py-4 ${toneClass}`}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-500">
        {title}
      </p>
      <div className="mt-3">{children}</div>
    </section>
  );
}
