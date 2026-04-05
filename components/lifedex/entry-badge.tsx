import { categoryThemeMap, rarityToneMap, statusToneMap } from "@/lib/lifedex";
import type {
  LifeDexCategory,
  LifeDexRarity,
  LifeDexStatus,
} from "@/lib/lifedex";

type EntryBadgeProps =
  | {
      kind: "category";
      value: LifeDexCategory;
    }
  | {
      kind: "rarity";
      value: LifeDexRarity;
    }
  | {
      kind: "status";
      value: LifeDexStatus;
    };

export function EntryBadge(props: EntryBadgeProps) {
  if (props.kind === "category") {
    const tone = categoryThemeMap[props.value];
    return (
      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] ${tone.accentSoft}`}>
        {tone.label}
      </span>
    );
  }

  if (props.kind === "rarity") {
    const tone = rarityToneMap[props.value];
    return (
      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] ${tone.className}`}>
        {tone.label}
      </span>
    );
  }

  const tone = statusToneMap[props.value];
  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] ${tone.className}`}>
      {tone.label}
    </span>
  );
}
