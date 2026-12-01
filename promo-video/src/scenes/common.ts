import * as THREE from "three";
import { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import { FPS } from "../timing";

/** Deterministic camera shake offset. */
export const shake = (frame: number, amp: number, seed = 0): [number, number, number] => {
  const t = frame / FPS;
  return [
    amp * (Math.sin(t * 37.1 + seed) * 0.6 + Math.sin(t * 61.7 + seed * 2) * 0.4),
    amp * (Math.sin(t * 41.3 + seed * 3) * 0.6 + Math.sin(t * 73.9 + seed) * 0.4),
    0,
  ];
};

export const add = (a: [number, number, number], b: [number, number, number]): [number, number, number] => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

export const TEX = ["search", "app", "shop", "site", "dash", "post", "ai", "video"] as const;
export type TexKey = (typeof TEX)[number];
export type Textures = Record<TexKey, THREE.Texture>;

let cached: Textures | null = null;

/** Loads all screen textures up-front; holds the render until they are ready. */
export const useScreens = (): Textures | null => {
  const [tex, setTex] = useState<Textures | null>(cached);
  const [handle] = useState(() => (cached ? null : delayRender("Loading screen textures")));
  useEffect(() => {
    if (cached) return;
    const loader = new THREE.TextureLoader();
    Promise.all(TEX.map((k) => loader.loadAsync(staticFile(`tex/${k}.png`)).then((t) => [k, t] as const)))
      .then((pairs) => {
        const out = Object.fromEntries(pairs) as Textures;
        for (const k of TEX) {
          out[k].colorSpace = THREE.SRGBColorSpace;
          out[k].anisotropy = 8;
        }
        cached = out;
        setTex(out);
        if (handle !== null) continueRender(handle);
      })
      .catch((e) => {
        throw e;
      });
  }, [handle]);
  return tex;
};
