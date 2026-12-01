import React from "react";
import { interpolate } from "remotion";
import { C, F } from "../theme";
import { BEAT_F, clamp01, easeIn, fb, pop } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const gradText: React.CSSProperties = {
  backgroundImage: `linear-gradient(180deg, ${C.gold} 0%, ${C.orange2} 45%, ${C.red} 100%)`,
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
};

/**
 * A piece of text that pops in on beat `at` and (optionally) blasts out on beat `out`.
 * `lf` is the scene-local frame.
 */
export const Pop: React.FC<{
  lf: number;
  at: number;
  out?: number;
  len?: number;
  from?: "up" | "down" | "left" | "right" | "zoom";
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ lf, at, out, len = 0.55, from = "up", style, children }) => {
  const p = pop(lf, at, len);
  const raw = clamp01((fb(lf) - at) / len);
  const outP = out === undefined ? 0 : clamp01((lf - out * BEAT_F) / (0.22 * BEAT_F));
  if (raw <= 0 || outP >= 1) return null;
  const d = (1 - p) * 70;
  const tr =
    from === "up" ? `0px ${d}px` : from === "down" ? `0px ${-d}px` : from === "left" ? `${-d * 1.6}px 0px` : from === "right" ? `${d * 1.6}px 0px` : "0px 0px";
  const baseScale = from === "zoom" ? interpolate(p, [0, 1], [2.2, 1]) : interpolate(p, [0, 1], [0.7, 1]);
  return (
    <div
      style={{
        ...style,
        opacity: clamp01(raw * 2.5) * (1 - outP),
        translate: tr,
        scale: `${baseScale * (1 + easeIn(outP) * 0.5)}`,
        filter: `blur(${(1 - clamp01(raw * 1.6)) * 14 + outP * 18}px)`,
      }}
    >
      {children}
    </div>
  );
};

/** Big headline text block helper. */
export const Head: React.FC<{ size?: number; color?: string; grad?: boolean; weight?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({
  size = 110,
  color = C.white,
  grad = false,
  weight = 900,
  style,
  children,
}) => (
  <div
    style={{
      fontFamily: F.head,
      fontWeight: weight,
      fontSize: size,
      lineHeight: 0.95,
      letterSpacing: "-0.02em",
      textTransform: "uppercase",
      color,
      textShadow: grad ? undefined : "0 8px 40px rgba(0,0,0,0.55)",
      ...(grad ? gradText : {}),
      filter: grad ? "drop-shadow(0 8px 30px rgba(255,80,20,0.45))" : undefined,
      ...style,
    }}
  >
    {children}
  </div>
);

export const Body: React.FC<{ size?: number; color?: string; weight?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({
  size = 46,
  color = C.white,
  weight = 600,
  style,
  children,
}) => (
  <div style={{ fontFamily: F.body, fontWeight: weight, fontSize: size, lineHeight: 1.2, color, textShadow: "0 4px 24px rgba(0,0,0,0.6)", ...style }}>{children}</div>
);

export const Hand: React.FC<{ size?: number; color?: string; rotate?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({
  size = 72,
  color = C.gold,
  rotate = -5,
  style,
  children,
}) => (
  <div style={{ fontFamily: F.hand, fontWeight: 700, fontSize: size, lineHeight: 1.05, color, rotate: `${rotate}deg`, textShadow: "0 4px 24px rgba(0,0,0,0.55)", ...style }}>
    {children}
  </div>
);

/** Brush-stroke ribbon that wipes in from the left (original shape). */
export const Brush: React.FC<{ lf: number; at: number; width: number; height: number; color?: string; style?: React.CSSProperties; children?: React.ReactNode; rotate?: number }> = ({
  lf,
  at,
  width,
  height,
  color = C.orange,
  style,
  children,
  rotate = -3,
}) => {
  const p = interpolate(fb(lf), [at, at + 0.45], [0, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  if (p <= 0) return null;
  // rough-edged ribbon path in a 1000x200 box
  const d =
    "M18 46 C120 22 260 30 380 20 C520 10 700 26 860 14 C920 10 968 22 990 34 L978 70 L996 96 L982 128 L994 160 C900 186 760 176 600 184 C440 192 260 178 120 190 C70 194 30 186 8 172 L22 140 L4 112 L20 84 Z";
  return (
    <div style={{ position: "relative", width, height, rotate: `${rotate}deg`, ...style }}>
      <svg viewBox="0 0 1000 200" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", clipPath: `inset(0 ${(1 - p) * 100}% 0 0)` }}>
        <defs>
          <linearGradient id="brushg" x1="0" x2="1">
            <stop offset="0" stopColor={C.red} />
            <stop offset="0.6" stopColor={color} />
            <stop offset="1" stopColor={C.orange2} />
          </linearGradient>
        </defs>
        <path d={d} fill="url(#brushg)" />
        <path d="M60 60 C300 44 600 50 940 40" stroke="rgba(255,255,255,0.18)" strokeWidth="6" fill="none" />
        <path d="M80 150 C320 160 640 150 930 156" stroke="rgba(0,0,0,0.15)" strokeWidth="8" fill="none" />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", opacity: clamp01(p * 2 - 0.6) }}>{children}</div>
    </div>
  );
};

/** Hand-drawn underline that draws on. */
export const Scribble: React.FC<{ lf: number; at: number; width: number; color?: string; style?: React.CSSProperties }> = ({ lf, at, width, color = C.orange, style }) => {
  const p = interpolate(fb(lf), [at, at + 0.5], [0, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 2) });
  if (p <= 0) return null;
  return (
    <svg viewBox="0 0 400 40" width={width} height={width / 10} style={{ overflow: "visible", ...style }}>
      <path d="M6 28 C90 10 200 8 394 18 M40 34 C150 24 260 22 360 28" stroke={color} strokeWidth="9" strokeLinecap="round" fill="none" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
    </svg>
  );
};

/** Dark gradient behind top text for readability over bright 3D content. */
export const Scrim: React.FC<{ height?: number; strength?: number }> = ({ height = 820, strength = 0.78 }) => (
  <div style={{ position: "absolute", top: 0, left: 0, right: 0, height, background: `linear-gradient(180deg, rgba(4,5,8,${strength}) 0%, rgba(4,5,8,${strength * 0.75}) 45%, rgba(4,5,8,0) 100%)` }} />
);

/** The company name, styled: orange "#", white "wood", orange "solutions". */
export const Brand: React.FC<{ size?: number; solutions?: boolean; style?: React.CSSProperties; dark?: boolean }> = ({ size = 60, solutions = true, style, dark = false }) => (
  <div style={{ fontFamily: F.head, fontWeight: 900, fontSize: size, lineHeight: 1, letterSpacing: "-0.01em", whiteSpace: "nowrap", textShadow: dark ? undefined : "0 6px 30px rgba(0,0,0,0.55)", ...style }}>
    <span style={{ color: C.orange, textShadow: "0 0 24px rgba(255,90,31,0.55)" }}>#</span>
    <span style={{ color: dark ? "#111" : C.white }}>wood</span>
    {solutions ? <span style={{ color: C.orange2, fontWeight: 800, marginLeft: size * 0.22 }}>solutions</span> : null}
  </div>
);
