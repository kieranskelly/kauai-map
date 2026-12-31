// The baked line/area geometry behind each history filter, and how it is drawn.
// Both maps read this: /2d paints it into the terrain texture, the photoreal map
// hands it to the tiles' GeoJSON overlay.

import type { HistoryKey } from "./pois";

type Pt = [number, number];
interface Feature {
  properties: { name?: string; major?: 1 };
  geometry:
    | { type: "LineString"; coordinates: Pt[] }
    | { type: "MultiPolygon"; coordinates: Pt[][][] };
}
export interface LayerData {
  type: "FeatureCollection";
  features: Feature[];
}

/** Areas first, so lines land on top of them. Industries are pins only. */
export const DRAWN = ["plantation", "watershed", "river", "ditch", "drain"] as const;
export type DrawnKey = (typeof DRAWN)[number];

interface Style {
  stroke: string;
  fill: string;
  /** px, for named/major features and for the rest */
  width: [major: number, minor: number];
}
export const LAYER_STYLE: Record<DrawnKey, Style> = {
  plantation: { stroke: "#bef264", fill: "rgba(190,242,100,0.32)", width: [2, 2] },
  watershed: { stroke: "#5eead4", fill: "rgba(94,234,212,0.08)", width: [2.5, 2.5] },
  river: { stroke: "#38bdf8", fill: "transparent", width: [3.5, 1.2] },
  ditch: { stroke: "#fb923c", fill: "transparent", width: [4, 1.8] },
  drain: { stroke: "#e879f9", fill: "transparent", width: [2.5, 2.5] },
};

export const drawnKeys = (selected: string[]): DrawnKey[] =>
  DRAWN.filter((k: HistoryKey) => selected.includes(k));

const cache = new Map<DrawnKey, Promise<LayerData>>();

export function loadLayer(key: DrawnKey): Promise<LayerData> {
  let p = cache.get(key);
  if (!p) {
    p = fetch(`/history/${key}.json`).then((r) => {
      if (!r.ok) throw new Error(`history layer ${key}: ${r.status}`);
      return r.json() as Promise<LayerData>;
    });
    p.catch(() => cache.delete(key)); // let a later toggle retry
    cache.set(key, p);
  }
  return p;
}
