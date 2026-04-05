"use client";

import type { LifeDexCategory } from "@/lib/lifedex";

type CategoryFilterBarProps = {
  active: LifeDexCategory | "all";
  categories: Array<LifeDexCategory | "all">;
  onChange: (value: LifeDexCategory | "all") => void;
};

export function CategoryFilterBar({
  active,
  categories,
  onChange,
}: CategoryFilterBarProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {categories.map((category) => (
        <button
          className={`rounded-full px-4 py-2 text-sm font-medium transition ${
            active === category
              ? "bg-slate-950 text-white"
              : "border border-black/6 bg-white/82 text-slate-700 hover:bg-slate-100"
          }`}
          key={category}
          onClick={() => onChange(category)}
          type="button"
        >
          {category === "all" ? "All categories" : category}
        </button>
      ))}
    </div>
  );
}
