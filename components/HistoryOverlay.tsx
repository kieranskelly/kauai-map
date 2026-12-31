"use client";

// Drapes the selected history layers on Google's tiles through the renderer's own
// GeoJSON overlay, which paints them into each tile's texture. (Free-standing line
// meshes would sink into or float off the photoreal canyon walls.)

import { useEffect, useState } from "react";
import { useThree } from "@react-three/fiber";
import type { TilesRenderer } from "3d-tiles-renderer";
import { GeoJSONOverlay, ImageOverlayPlugin } from "3d-tiles-renderer/plugins";
import { useMapStore } from "@/lib/store";
import {
  LAYER_STYLE,
  drawnKeys,
  loadLayer,
  type DrawnKey,
} from "@/lib/historyLayers";

const RESOLUTION = 512; // px per tile; the default 256 blurs thin ditches

// One overlay for every selected layer: with several, the plugin (0.4.28) counts an
// overlay in the tile shader before its data is there, and the frame throws.
async function buildOverlay(keys: DrawnKey[]) {
  const layers = await Promise.all(keys.map(loadLayer));
  return new GeoJSONOverlay({
    geojson: {
      type: "FeatureCollection",
      features: layers.flatMap((layer, i) => {
        const { stroke, fill, width } = LAYER_STYLE[keys[i]];
        return layer.features.map((f) => ({
          ...f,
          properties: {
            strokeStyle: stroke,
            fillStyle: fill,
            strokeWidth: width[f.properties.major ? 0 : 1],
          },
        }));
      }),
    },
  });
}

export function HistoryOverlay({ tiles }: { tiles: TilesRenderer }) {
  const gl = useThree((s) => s.gl);
  const selectedCats = useMapStore((s) => s.selectedCats);
  const [plugin, setPlugin] = useState<ImageOverlayPlugin | null>(null);
  const active = drawnKeys(selectedCats).join();

  // Registered on first use, so a visitor who never opens history pays nothing.
  useEffect(() => {
    if (!active || plugin) return;
    const p = new ImageOverlayPlugin({
      overlays: [],
      renderer: gl,
      resolution: RESOLUTION,
    });
    tiles.registerPlugin(p);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPlugin(p);
  }, [active, plugin, tiles, gl]);

  useEffect(() => {
    if (!plugin || !active) return;
    let live = true;
    let overlay: GeoJSONOverlay | null = null;
    buildOverlay(active.split(",") as DrawnKey[])
      .then((o) => {
        if (!live) return;
        overlay = o;
        plugin.addOverlay(o);
      })
      .catch(console.error);
    return () => {
      live = false;
      if (overlay) plugin.deleteOverlay(overlay);
    };
  }, [plugin, active]);

  return null;
}
