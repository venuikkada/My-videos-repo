import { easeInOut, lerp } from "../timing";

export type V3 = [number, number, number];
export type Key = { b: number; pos: V3; tgt: V3; fov?: number; ease?: (t: number) => number };

/** Interpolates camera keyframes (in beats). Each key's `ease` applies to the segment ending at it. */
export const keyCam = (b: number, keys: Key[]): { pos: V3; tgt: V3; fov: number } => {
  if (b <= keys[0].b) return { pos: keys[0].pos, tgt: keys[0].tgt, fov: keys[0].fov ?? 42 };
  for (let i = 1; i < keys.length; i++) {
    const k0 = keys[i - 1];
    const k1 = keys[i];
    if (b <= k1.b) {
      const t = (k1.ease ?? easeInOut)((b - k0.b) / (k1.b - k0.b));
      const m = (a: V3, c: V3): V3 => [lerp(a[0], c[0], t), lerp(a[1], c[1], t), lerp(a[2], c[2], t)];
      return { pos: m(k0.pos, k1.pos), tgt: m(k0.tgt, k1.tgt), fov: lerp(k0.fov ?? 42, k1.fov ?? 42, t) };
    }
  }
  const l = keys[keys.length - 1];
  return { pos: l.pos, tgt: l.tgt, fov: l.fov ?? 42 };
};

export const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
