"use client";

import { useDeferredValue, useMemo, useState } from "react";
import type { LifeDexCategory, LifeDexEntry } from "@/lib/lifedex";
import { CollectionCard } from "@/components/lifedex/collection-card";
import { CategoryFilterBar } from "@/components/lifedex/category-filter-bar";

type CollectionBrowserProps = {
  entries: LifeDexEntry[];
};

export function CollectionBrowser({ entries }: CollectionBrowserProps) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<LifeDexCategory | "all">("all");
  const deferredQuery = useDeferredValue(query);
  const categories: Array<LifeDexCategory | "all"> = [
    "all",
    ...new Set(entries.map((entry) => entry.category)),
  ];

  const filteredEntries = useMemo(() => {
    const normalizedQuery = deferredQuery.trim().toLowerCase();

    return entries.filter((entry) => {
      const matchesCategory =
        activeCategory === "all" || entry.category === activeCategory;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        entry.name.toLowerCase().includes(normalizedQuery) ||
        entry.tags.some((tag) => tag.toLowerCase().includes(normalizedQuery)) ||
        entry.shortDescription.toLowerCase().includes(normalizedQuery);

      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, deferredQuery, entries]);

  return (
    <div className="space-y-5">
      <div className="grid gap-3 lg:grid-cols-[1fr_auto] lg:items-center">
        <label className="flex items-center rounded-[22px] border border-black/6 bg-white/84 px-4 py-3 shadow-[0_14px_34px_rgba(15,23,42,0.06)]">
          <input
            className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search saved entries"
            type="search"
            value={query}
          />
        </label>
        <CategoryFilterBar
          active={activeCategory}
          categories={categories}
          onChange={setActiveCategory}
        />
      </div>

      {filteredEntries.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredEntries.map((entry) => (
            <CollectionCard entry={entry} key={entry.id} />
          ))}
        </div>
      ) : (
        <div className="rounded-[24px] border border-dashed border-black/10 bg-white/72 p-8 text-center">
          <p className="text-lg font-semibold text-slate-900">No saved entries match that search.</p>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Try another category or clear the query to browse the full archive.
          </p>
        </div>
      )}
    </div>
  );
}
