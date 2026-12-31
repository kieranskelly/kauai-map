"use client";

import { useEffect, useState } from "react";
import * as THREE from "three";
import { useMapStore } from "@/lib/store";
import { LAYER_STYLE, drawnKeys, loadLayer, type DrawnKey } from "@/lib/historyLayers";
import type { HeightField } from "@/lib/terrain";
import { lonLatToWorld } from "@/lib/geo";

const W = 4096; // twice the satellite image, so lines stay crisp

/** The satellite texture, with the selected history layers painted on it. */
export function useDrape(hf: HeightField, sat: THREE.Texture): THREE.Texture {
  const active = drawnKeys(useMapStore((s) => s.selectedCats)).join();
  const [painted, setPainted] = useState<{ key: string; tex: THREE.Texture } | null>(null);

  useEffect(() => {
    if (!active) return;
    let live = true;
    let tex: THREE.CanvasTexture | null = null;
    const keys = active.split(",") as DrawnKey[];
    Promise.all(keys.map(loadLayer))
      .then((layers) => {
        if (!live) return;
        const canvas = document.createElement("canvas");
        canvas.width = W;
        canvas.height = Math.round((W * hf.gridHeight) / hf.gridWidth);
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(sat.image as CanvasImageSource, 0, 0, W, canvas.height);
        ctx.lineJoin = ctx.lineCap = "round";
        const trace = (pts: [number, number][]) =>
          pts.forEach(([lon, lat], i) => {
            const { u, v } = lonLatToWorld(hf, lon, lat);
            ctx[i ? "lineTo" : "moveTo"](u * W, (1 - v) * canvas.height);
          });
        layers.forEach((layer, i) => {
          const { stroke, fill, width } = LAYER_STYLE[keys[i]];
          ctx.strokeStyle = stroke;
          ctx.fillStyle = fill;
          for (const f of layer.features) {
            ctx.lineWidth = width[f.properties.major ? 0 : 1] * 1.8;
            ctx.beginPath();
            if (f.geometry.type === "LineString") trace(f.geometry.coordinates);
            else {
              f.geometry.coordinates.flat().forEach(trace);
              ctx.fill("evenodd");
            }
            ctx.stroke();
          }
        });
        tex = new THREE.CanvasTexture(canvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        setPainted({ key: active, tex });
      })
      .catch(console.error);
    return () => {
      live = false;
      tex?.dispose();
    };
  }, [active, hf, sat]);

  return painted && painted.key === active ? painted.tex : sat;
}
