import type { ReactNode } from "react";
import { LifeDexHeader } from "@/components/lifedex/lifedex-header";

type AppShellProps = {
  children: ReactNode;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
  contentWidth?: "regular" | "wide";
};

export function AppShell({
  children,
  eyebrow,
  title,
  subtitle,
  actions,
  contentWidth = "regular",
}: AppShellProps) {
  const maxWidthClass = contentWidth === "wide" ? "max-w-6xl" : "max-w-5xl";
  const hasIntro = Boolean(eyebrow || title || subtitle || actions);

  return (
    <div className="min-h-screen">
      <LifeDexHeader />
      <main
        className={`mx-auto flex w-full flex-col px-4 pb-12 pt-5 sm:px-6 sm:pt-7 ${maxWidthClass}`}
      >
        {hasIntro ? (
          <section className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              {eyebrow ? (
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.32em] text-slate-500">
                  {eyebrow}
                </p>
              ) : null}
              {title ? (
                <h1 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                  {title}
                </h1>
              ) : null}
              {subtitle ? (
                <p className="mt-2 text-sm leading-6 text-slate-500 sm:text-base">
                  {subtitle}
                </p>
              ) : null}
            </div>
            {actions ? <div className="shrink-0">{actions}</div> : null}
          </section>
        ) : null}
        {children}
      </main>
    </div>
  );
}
