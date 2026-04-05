import type {
  LifeDexCategory,
  LifeDexRarity,
  LifeDexStatus,
} from "@/lib/lifedex/types";

export const categoryThemeMap: Record<
  LifeDexCategory,
  {
    label: string;
    accent: string;
    accentSoft: string;
    glow: string;
    icon: string;
  }
> = {
  plant: {
    label: "Plant",
    accent: "text-emerald-950",
    accentSoft: "bg-emerald-100 text-emerald-800",
    glow: "from-emerald-200/90 via-teal-100 to-white",
    icon: "PL",
  },
  car: {
    label: "Car",
    accent: "text-sky-950",
    accentSoft: "bg-sky-100 text-sky-800",
    glow: "from-sky-200/90 via-cyan-100 to-white",
    icon: "CR",
  },
  animal: {
    label: "Animal",
    accent: "text-amber-950",
    accentSoft: "bg-amber-100 text-amber-800",
    glow: "from-amber-200/90 via-orange-100 to-white",
    icon: "AN",
  },
  food: {
    label: "Food",
    accent: "text-rose-950",
    accentSoft: "bg-rose-100 text-rose-800",
    glow: "from-rose-200/90 via-orange-100 to-white",
    icon: "FD",
  },
  object: {
    label: "Object",
    accent: "text-violet-950",
    accentSoft: "bg-violet-100 text-violet-800",
    glow: "from-violet-200/90 via-fuchsia-100 to-white",
    icon: "OB",
  },
  product: {
    label: "Product",
    accent: "text-indigo-950",
    accentSoft: "bg-indigo-100 text-indigo-800",
    glow: "from-indigo-200/90 via-blue-100 to-white",
    icon: "PR",
  },
  landmark: {
    label: "Landmark",
    accent: "text-stone-950",
    accentSoft: "bg-stone-100 text-stone-800",
    glow: "from-stone-200/90 via-zinc-100 to-white",
    icon: "LM",
  },
};

export const rarityToneMap: Record<
  LifeDexRarity,
  {
    label: string;
    className: string;
  }
> = {
  common: {
    label: "Common",
    className: "bg-slate-100 text-slate-700",
  },
  uncommon: {
    label: "Uncommon",
    className: "bg-teal-100 text-teal-800",
  },
  rare: {
    label: "Rare",
    className: "bg-amber-100 text-amber-800",
  },
  signature: {
    label: "Signature",
    className: "bg-slate-950 text-white",
  },
};

export const statusToneMap: Record<
  LifeDexStatus,
  {
    label: string;
    className: string;
  }
> = {
  "new-entry": {
    label: "New Entry",
    className: "bg-emerald-100 text-emerald-800",
  },
  cataloged: {
    label: "Cataloged",
    className: "bg-blue-100 text-blue-800",
  },
  "field-note": {
    label: "Field Note",
    className: "bg-orange-100 text-orange-800",
  },
};
