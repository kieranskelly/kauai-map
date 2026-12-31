"use client";

import {
  CATEGORIES,
  HISTORY_KEYS,
  TRIP_KEYS,
  textOn,
  type CategoryKey,
} from "@/lib/pois";
import { useMapStore } from "@/lib/store";

export function Filters() {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <ChipRow label="Trip" keys={TRIP_KEYS} />
      <ChipRow label="History" keys={HISTORY_KEYS} />
    </div>
  );
}

function ChipRow({ label, keys }: { label: string; keys: CategoryKey[] }) {
  const selectedCats = useMapStore((s) => s.selectedCats);
  const toggle = useMapStore((s) => s.toggleCategory);

  return (
    <div
      role="group"
      aria-label={label}
      className="pointer-events-auto flex max-w-[calc(100vw-1rem)] gap-1.5 overflow-x-auto rounded-full bg-black/35 p-1.5 backdrop-blur-md [-ms-overflow-style:none] [scrollbar-width:none]"
    >
      {keys.map((k) => {
        const c = CATEGORIES[k];
        const on = selectedCats.includes(k);
        return (
          <button
            key={k}
            onClick={() => toggle(k)}
            aria-pressed={on}
            className={`flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium transition ${
              on ? "shadow" : "text-white/45"
            }`}
            style={{
              backgroundColor: on ? c.color : "rgba(255,255,255,0.06)",
              color: on ? textOn(c.color) : undefined,
            }}
          >
            <span aria-hidden>{c.emoji}</span>
            <span>{c.label}</span>
          </button>
        );
      })}
    </div>
  );
}
