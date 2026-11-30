// Beat grid for the music cut (Closer instrumental, 95 BPM).
// Video t=0 sits on a downbeat. Every visual hit is placed on this grid.
import { Easing, interpolate } from "remotion";

export const FPS = 30;
export const BPM = 95;
export const BEAT_S = 60 / BPM; // 0.6316 s
export const BEAT_F = BEAT_S * FPS; // 18.95 frames
export const DURATION_S = 62;
export const DURATION = DURATION_S * FPS; // 1860 frames

/** Frame number of beat n (fractional beats allowed). */
export const bf = (beats: number) => Math.round(beats * BEAT_F);
/** Beat position of a frame. */
export const fb = (frame: number) => frame / BEAT_F;

// Scene boundaries in beats (music sections in comments).
export const S = {
  hook: [0, 8], // bridge (calm)
  search: [8, 16],
  process: [16, 32],
  logo: [32, 36], // chorus: heavy bass every beat
  services: [36, 56],
  rocket: [56, 64], // synth lead begins
  more: [64, 72], // full drop: kick on 1, snare on 2 & 4
  industries: [72, 80],
  why: [80, 86],
  cta: [86, DURATION / BEAT_F], // song ends at beat 96 (60.6 s)
} as const;

export type SceneKey = keyof typeof S;
export const sceneStart = (k: SceneKey) => bf(S[k][0]);
export const sceneEnd = (k: SceneKey) => bf(S[k][1]);

/** 1 right on a beat, decaying exponentially until the next one. */
export const beatPulse = (frame: number, every = 1, decay = 5, offsetBeats = 0) => {
  const b = (fb(frame) - offsetBeats) / every;
  if (b < 0) return 0;
  const ph = b - Math.floor(b);
  return Math.exp(-ph * every * decay);
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);
export const easeIn = Easing.bezier(0.7, 0, 0.84, 0);

/** 0→1 progress between two beat marks (in beats), with easing. */
export const prog = (frame: number, fromBeat: number, toBeat: number, easing = easeOut) =>
  interpolate(frame, [fromBeat * BEAT_F, toBeat * BEAT_F], [0, 1], { ...clamp, easing });

/** Same but in frames. */
export const progF = (frame: number, from: number, to: number, easing = easeOut) =>
  interpolate(frame, [from, to], [0, 1], { ...clamp, easing });

/** Overshooting spring-like pop (0→1 with a little bounce) measured in beats. */
export const pop = (frame: number, atBeat: number, lenBeats = 0.6) => {
  const t = (fb(frame) - atBeat) / lenBeats;
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const s = 1.70158 * 1.4;
  const x = t - 1;
  return 1 + (s + 1) * x * x * x + s * x * x;
};

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** Deterministic pseudo-random in [0,1). */
export const rand = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};
