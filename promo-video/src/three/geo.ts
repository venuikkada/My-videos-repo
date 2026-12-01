import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import glyphs from "../data/glyphs.json";
import * as mdi from "@mdi/js";

type Cmd = { t: string; x?: number; y?: number; x1?: number; y1?: number; x2?: number; y2?: number };
type GlyphKey = keyof typeof glyphs;

const cache = new Map<string, THREE.BufferGeometry>();

/** Remove duplicate / closing points that make ExtrudeGeometry bevels produce NaNs. */
const cleanPts = (pts: THREE.Vector2[]) => {
  const out: THREE.Vector2[] = [];
  for (const p of pts) {
    if (!out.length || p.distanceTo(out[out.length - 1]) > 1e-5) out.push(p);
  }
  while (out.length > 2 && out[0].distanceTo(out[out.length - 1]) < 1e-5) out.pop();
  return out;
};
const cleanShapes = (shapes: THREE.Shape[], div = 10) =>
  shapes
    .map((s) => {
      const { shape, holes } = s.extractPoints(div);
      const ns = new THREE.Shape(cleanPts(shape));
      ns.holes = holes.map((h) => new THREE.Path(cleanPts(h))).filter((h) => h.getPoints().length > 2);
      return ns;
    })
    .filter((s) => s.getPoints().length > 2);

/** Extruded 3D text from pre-computed font outlines. Centered on origin, 1 unit = cap height ~0.7. */
export const glyphGeometry = (key: GlyphKey, depth = 0.25, bevel = 0.025) => {
  const id = `g:${key}:${depth}:${bevel}`;
  const hit = cache.get(id);
  if (hit) return hit;
  const g = glyphs[key] as { cmds: Cmd[] };
  const sp = new THREE.ShapePath();
  for (const c of g.cmds) {
    if (c.t === "M") sp.moveTo(c.x!, c.y!);
    else if (c.t === "L") sp.lineTo(c.x!, c.y!);
    else if (c.t === "Q") sp.quadraticCurveTo(c.x1!, c.y1!, c.x!, c.y!);
    else if (c.t === "C") sp.bezierCurveTo(c.x1!, c.y1!, c.x2!, c.y2!, c.x!, c.y!);
  }
  const shapes = cleanShapes(sp.toShapes(false));
  const geo = new THREE.ExtrudeGeometry(shapes, {
    depth,
    curveSegments: 10,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel * 0.8,
    bevelSegments: 4,
  });
  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  geo.translate(-(bb.min.x + bb.max.x) / 2, -(bb.min.y + bb.max.y) / 2, -(bb.min.z + bb.max.z) / 2);
  geo.computeVertexNormals();
  cache.set(id, geo);
  return geo;
};

export type IconName = keyof typeof mdi;

/** Extruded 3D icon from a Material Design Icons path (24x24). Size ~1 unit, centered, y-up. */
export const iconGeometry = (name: IconName, depth = 0.18, bevel = 0.03) => {
  const id = `i:${name}:${depth}:${bevel}`;
  const hit = cache.get(id);
  if (hit) return hit;
  const d = mdi[name] as string;
  const data = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${d}"/></svg>`);
  const shapes: THREE.Shape[] = [];
  for (const p of data.paths) shapes.push(...SVGLoader.createShapes(p));
  const geo = new THREE.ExtrudeGeometry(cleanShapes(shapes), {
    depth: depth * 24,
    curveSegments: 10,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel * 24,
    bevelSize: bevel * 18,
    bevelSegments: 3,
  });
  // SVG is y-down: mirror y and fix winding by swapping index order.
  geo.scale(1 / 24, -1 / 24, 1 / 24);
  const idx = geo.getIndex();
  if (idx) {
    const a = idx.array as Uint16Array | Uint32Array;
    for (let i = 0; i < a.length; i += 3) {
      const t = a[i + 1];
      a[i + 1] = a[i + 2];
      a[i + 2] = t;
    }
  } else {
    const pos = geo.getAttribute("position") as THREE.BufferAttribute;
    const uv = geo.getAttribute("uv") as THREE.BufferAttribute | undefined;
    for (let i = 0; i < pos.count; i += 3) {
      for (const attr of [pos, uv]) {
        if (!attr) continue;
        for (let k = 0; k < attr.itemSize; k++) {
          const t = attr.getComponent(i + 1, k);
          attr.setComponent(i + 1, k, attr.getComponent(i + 2, k));
          attr.setComponent(i + 2, k, t);
        }
      }
    }
  }
  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  geo.translate(-(bb.min.x + bb.max.x) / 2, -(bb.min.y + bb.max.y) / 2, -(bb.min.z + bb.max.z) / 2);
  geo.computeVertexNormals();
  cache.set(id, geo);
  return geo;
};

/** Flat rounded rectangle with 0..1 UVs (for device screens). */
export const roundedRectGeometry = (w: number, h: number, r: number) => {
  const id = `rr:${w}:${h}:${r}`;
  const hit = cache.get(id);
  if (hit) return hit;
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  const geo = new THREE.ShapeGeometry(s, 12);
  const pos = geo.getAttribute("position");
  const uv = geo.getAttribute("uv");
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) - x) / w, (pos.getY(i) - y) / h);
  }
  cache.set(id, geo);
  return geo;
};
