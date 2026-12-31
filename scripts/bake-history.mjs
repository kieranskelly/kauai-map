// Bakes the history layers' geometry: State of Hawaiʻi GIS → small static GeoJSON.
//   node scripts/bake-history.mjs
//
//   public/history/watershed.json  74 CWRM watershed units
//   public/history/river.json      NHD streams (named ones carry `major`)
//   public/history/ditch.json      CWRM ditch systems + NHD canals they omit
//   public/history/drain.json      drainage canals, inferred (see LOWLANDS)
//   public/history/plantation.json land in sugarcane, 1900
//   lib/watersheds.json            one pin per watershed (id, name, area, lat/lng)

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const GIS = "https://geodata.hawaii.gov/arcgis/rest/services";
const BBOX = "-159.83,21.83,-159.26,22.27";
const KM_LON = 103.2; // km per degree at 22°N
const KM_LAT = 110.7;

async function layer(id, fields) {
  const q = new URLSearchParams({
    where: "1=1",
    geometry: BBOX,
    geometryType: "esriGeometryEnvelope",
    inSR: "4326",
    outSR: "4326",
    outFields: fields,
    orderByFields: "objectid",
    resultRecordCount: "5000",
    f: "geojson",
  });
  const res = await fetch(`${GIS}/${id}/query?${q}`);
  const json = await res.json();
  if (!json.features?.length) throw new Error(`${id}: no features`);
  if (json.features.length >= 5000) throw new Error(`${id}: truncated`);
  return json.features;
}

// ── geometry helpers ────────────────────────────────────────────────────────
const lines = (g) => (g.type === "LineString" ? [g.coordinates] : g.coordinates);
const polys = (g) => (g.type === "Polygon" ? [g.coordinates] : g.coordinates);
const dist = (a, b) => Math.hypot((a[0] - b[0]) * KM_LON, (a[1] - b[1]) * KM_LAT);
const len = (l) => l.slice(1).reduce((s, p, i) => s + dist(l[i], p), 0);
const round = (p) => [+p[0].toFixed(5), +p[1].toFixed(5)];

function segDist(p, a, b) {
  const bx = (b[0] - a[0]) * KM_LON, by = (b[1] - a[1]) * KM_LAT;
  const px = (p[0] - a[0]) * KM_LON, py = (p[1] - a[1]) * KM_LAT;
  const t = Math.max(0, Math.min(1, (px * bx + py * by) / (bx * bx + by * by || 1)));
  return Math.hypot(px - t * bx, py - t * by);
}

/** Douglas–Peucker, tolerance in km. */
function simplify(l, tol) {
  if (l.length < 3) return l.map(round);
  const keep = new Uint8Array(l.length);
  keep[0] = keep[l.length - 1] = 1;
  const stack = [[0, l.length - 1]];
  while (stack.length) {
    const [i, j] = stack.pop();
    let max = tol, at = -1;
    for (let k = i + 1; k < j; k++) {
      const d = segDist(l[k], l[i], l[j]);
      if (d > max) [max, at] = [d, k];
    }
    if (at > 0) {
      keep[at] = 1;
      stack.push([i, at], [at, j]);
    }
  }
  return l.filter((_, i) => keep[i]).map(round);
}

/** Joins segments end-to-end wherever exactly two meet, so a stream is one line. */
function join(segs) {
  const key = (p) => round(p).join();
  const ends = new Map();
  segs.forEach((s, i) => {
    for (const p of [s[0], s.at(-1)]) ends.set(key(p), [...(ends.get(key(p)) ?? []), i]);
  });
  const used = new Set();
  const grow = (line) => {
    for (;;) {
      const at = ends.get(key(line.at(-1)));
      const next = at.length === 2 ? at.find((i) => !used.has(i)) : undefined;
      if (next === undefined) return line;
      used.add(next);
      const s = segs[next];
      line = line.concat((key(s[0]) === key(line.at(-1)) ? s : s.toReversed()).slice(1));
    }
  };
  const out = [];
  segs.forEach((s, i) => {
    if (used.has(i)) return;
    used.add(i);
    out.push(grow(grow(s).toReversed()));
  });
  return out;
}

const inRing = (p, r) => {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++)
    if (r[i][1] > p[1] !== r[j][1] > p[1] &&
        p[0] < ((r[j][0] - r[i][0]) * (p[1] - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c;
  return c;
};

/** The interior point farthest from the edge — a centroid can fall outside a crescent. */
function pole(ring) {
  const xs = ring.map((p) => p[0]), ys = ring.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  let best = ring[0], bestD = -1;
  for (let i = 1; i < 40; i++)
    for (let j = 1; j < 40; j++) {
      const p = [x0 + ((x1 - x0) * i) / 40, y0 + ((y1 - y0) * j) / 40];
      if (!inRing(p, ring)) continue;
      let d = Infinity;
      for (let k = 1; k < ring.length; k++) d = Math.min(d, segDist(p, ring[k - 1], ring[k]));
      if (d > bestD) [best, bestD] = [p, d];
    }
  return best;
}

// ── drainage ────────────────────────────────────────────────────────────────
// No source tags a canal as drainage, so this is inferred: an NHD canal the state's
// irrigation inventory omits, lying wholly below 8 m, on one of the two lowlands
// where canals take water off the land. (Hanalei's low canals feed taro, so elevation
// alone would misfile them.)
const meta = JSON.parse(await readFile(path.join(ROOT, "public/kauai-meta.json"), "utf8"));
const bin = await readFile(path.join(ROOT, "public/kauai-height.bin"));
const dem = new Float32Array(bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength));
const merc = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
function ele([lon, lat]) {
  const { minLon, maxLon, minLat, maxLat } = meta.bbox;
  const c = Math.round(((lon - minLon) / (maxLon - minLon)) * (meta.gridWidth - 1));
  const r = Math.round(((merc(maxLat) - merc(lat)) / (merc(maxLat) - merc(minLat))) * (meta.gridHeight - 1));
  return dem[r * meta.gridWidth + c];
}
const LOWLANDS = [
  [-159.8, 21.955, -159.7, 22.09], // Mānā Plain
  [-159.335, 22.06, -159.305, 22.09], // Kapaʻa
];
const isDrain = (l) => LOWLANDS.some(([w, s, e, n]) =>
  l.every((p) => p[0] > w && p[0] < e && p[1] > s && p[1] < n && ele(p) < 8));

// ── bake ────────────────────────────────────────────────────────────────────
const line = (coordinates, properties = {}) => ({ type: "Feature", properties, geometry: { type: "LineString", coordinates } });

const [ws, nhd, dit, cane] = await Promise.all([
  layer("FreshWater/MapServer/8", "objectid,wuname,name_hwn,wuc,area_sqmi"),
  layer("FreshWater/MapServer/10", "objectid,gnis_name,ftype,permanent_identifier"),
  layer("Infrastructure/MapServer/21", "objectid,type,sys_name,subsys_nam,nhdpermid"),
  layer("LandUseLandCover/MapServer/23", "objectid"),
]);

const units = ws.filter((f) => f.properties.area_sqmi > 0.01); // drops two survey slivers
const watershed = units.map((f) => ({
  type: "Feature",
  properties: { name: f.properties.name_hwn },
  geometry: { type: "MultiPolygon", coordinates: polys(f.geometry).map((p) => p.map((r) => simplify(r, 0.015))) },
}));
const pins = units
  .map((f) => {
    const ring = polys(f.geometry).map((p) => p[0]).sort((a, b) => b.length - a.length)[0];
    const [lng, lat] = pole(ring).map((n) => +n.toFixed(4));
    return { key: f.properties.wuname, name: f.properties.name_hwn, code: +f.properties.wuc, sqmi: +f.properties.area_sqmi.toFixed(1), lat, lng };
  })
  .sort((a, b) => a.key.localeCompare(b.key));

const STREAM = new Set([460, 558, 334]);
const CANAL = new Set([336, 428]);
const byName = Map.groupBy(nhd.filter((f) => STREAM.has(f.properties.ftype)), (f) => f.properties.gnis_name?.trim() || "");
const river = [...byName].flatMap(([name, fs]) =>
  join(fs.flatMap((f) => lines(f.geometry)))
    .filter((l) => name || len(l) > 0.4) // unnamed trickles
    .map((l) => line(simplify(l, 0.012), name ? { name, major: 1 } : {})),
);

const known = new Set(dit.map((f) => f.properties.nhdpermid).filter(Boolean));
const extra = nhd.filter((f) => CANAL.has(f.properties.ftype) && !known.has(f.properties.permanent_identifier));
const canals = join(extra.flatMap((f) => lines(f.geometry)));
const drain = canals.filter(isDrain).map((l) => line(simplify(l, 0.008)));
const systems = Map.groupBy(dit, (f) => f.properties.subsys_nam?.trim() || f.properties.sys_name?.trim() || "");
const ditch = [
  ...[...systems].flatMap(([name, fs]) =>
    join(fs.flatMap((f) => lines(f.geometry))).map((l) => line(simplify(l, 0.008), name ? { name, major: 1 } : {})),
  ),
  ...canals.filter((l) => !isDrain(l)).map((l) => line(simplify(l, 0.008))),
];

const plantation = cane.map((f) => ({
  type: "Feature",
  properties: {},
  geometry: { type: "MultiPolygon", coordinates: polys(f.geometry).map((p) => p.map((r) => simplify(r, 0.02))) },
}));

await mkdir(path.join(ROOT, "public/history"), { recursive: true });
for (const [name, features] of Object.entries({ watershed, river, ditch, drain, plantation })) {
  const body = JSON.stringify({ type: "FeatureCollection", features });
  await writeFile(path.join(ROOT, `public/history/${name}.json`), body);
  const km = features[0].geometry.type === "LineString"
    ? ` ${features.reduce((s, f) => s + len(f.geometry.coordinates), 0).toFixed(0)} km` : "";
  console.log(`${name}: ${features.length} features${km}, ${(body.length / 1024).toFixed(0)} KB`);
}
await writeFile(path.join(ROOT, "lib/watersheds.json"), `[\n${pins.map((p) => "  " + JSON.stringify(p)).join(",\n")}\n]\n`);
console.log(`watershed pins: ${pins.length}`);
