import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { rand } from "../timing";

/** Full-frame flash: peaks at frame `at` and fades over `len` frames. */
export const flashAmount = (frame: number, at: number, len = 8, attack = 2) => {
  if (frame < at - attack || frame > at + len) return 0;
  if (frame < at) return interpolate(frame, [at - attack, at], [0, 1]);
  return Math.pow(1 - (frame - at) / len, 2);
};

export const Flash: React.FC<{ amount: number; color?: string }> = ({ amount, color = "#fff6ea" }) =>
  amount > 0.001 ? <AbsoluteFill style={{ backgroundColor: color, opacity: amount, mixBlendMode: "screen", pointerEvents: "none" }} /> : null;

/** Film grain: tiled noise SVG with a per-frame deterministic offset. */
export const Grain: React.FC<{ frame: number; opacity?: number }> = ({ frame, opacity = 0.07 }) => {
  const ox = Math.floor(rand(frame * 1.7) * 256);
  const oy = Math.floor(rand(frame * 3.1 + 9) * 256);
  const svg = encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='256' height='256'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.2 -0.1'/></filter><rect width='256' height='256' filter='url(#n)'/></svg>`,
  );
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `url("data:image/svg+xml,${svg}")`,
        backgroundPosition: `${ox}px ${oy}px`,
        opacity,
        mixBlendMode: "overlay",
        pointerEvents: "none",
      }}
    />
  );
};

export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.65 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 85% 70% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,${strength}) 100%)`, pointerEvents: "none" }} />
);

/** Warm light leak sweeping across the frame; p 0..1. */
export const LightLeak: React.FC<{ p: number; opacity?: number }> = ({ p, opacity = 0.75 }) => {
  if (p <= 0 || p >= 1) return null;
  const x = interpolate(p, [0, 1], [-40, 140]);
  const o = Math.sin(p * Math.PI) * opacity;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 60% 45% at ${x}% 35%, rgba(255,150,60,0.95), rgba(255,80,20,0.5) 40%, rgba(255,60,0,0) 75%)`,
        mixBlendMode: "screen",
        opacity: o,
        pointerEvents: "none",
      }}
    />
  );
};
