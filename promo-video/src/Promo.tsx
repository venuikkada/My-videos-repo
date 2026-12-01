import React, { useEffect, useMemo, useState } from "react";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { EffectComposer, Bloom, ToneMapping, ChromaticAberration } from "@react-three/postprocessing";
import { ToneMappingMode, BlendFunction } from "postprocessing";
import * as THREE from "three";
import { Studio } from "./three/Primitives";
import { C } from "./theme";
import { bf, BEAT_F, beatPulse, fb, S, SceneKey, sceneStart } from "./timing";
import { Flash, flashAmount, Grain, LightLeak, Vignette } from "./ui/FX";
import { Brand } from "./ui/Kinetic";
import { Textures, useScreens } from "./scenes/common";
import { Hook3D, HookText } from "./scenes/Hook";
import { Search3D, SearchText } from "./scenes/Search";
import { SCENES_EXTRA } from "./scenes/registry";

type Entry = { three?: React.FC<{ lf: number; tex: Textures }>; text?: React.FC<{ lf: number }> };

const REGISTRY: Partial<Record<SceneKey, Entry>> = {
  hook: { three: Hook3D as Entry["three"], text: HookText },
  search: { three: Search3D, text: SearchText },
  ...SCENES_EXTRA,
};

const ORDER: SceneKey[] = ["hook", "search", "process", "logo", "services", "rocket", "more", "industries", "why", "cta"];

export const sceneAt = (frame: number): SceneKey => {
  let k: SceneKey = "hook";
  for (const key of ORDER) if (frame >= sceneStart(key)) k = key;
  return k;
};

// How hard each cut hits (flash strength).
const CUTS: { k: SceneKey; flash: number; leak?: boolean }[] = [
  { k: "search", flash: 0.35 },
  { k: "process", flash: 0.5 },
  { k: "logo", flash: 1, leak: true },
  { k: "services", flash: 0.45 },
  { k: "rocket", flash: 0.55 },
  { k: "more", flash: 1, leak: true },
  { k: "industries", flash: 0.45 },
  { k: "why", flash: 0.45 },
  { k: "cta", flash: 0.8, leak: true },
];

/**
 * Drum hits in the opening synth drop (beats 0-32): kick on beat 1 and the "and" of 3,
 * clap on beats 2 and 4. Returns decaying envelopes (1 on the hit).
 */
const openingHits = (frame: number) => {
  const b = fb(frame);
  if (b >= S.logo[0]) return { kick: 0, snare: 0 };
  const env = (at: number) => (b >= at ? Math.exp(-(b - at) * 6) : 0);
  const bar = Math.floor(b / 4) * 4;
  const kick = Math.max(env(bar), env(bar + 2.5), env(bar - 1.5));
  const snare = Math.max(env(bar + 1), env(bar + 3), env(bar - 1));
  return { kick, snare };
};

/** Energy envelope used for bloom / aberration, following the song's sections. */
const energy = (frame: number) => {
  const b = fb(frame);
  if (b < S.logo[0]) {
    const h = openingHits(frame);
    return 0.3 + 0.45 * h.kick + 0.15 * h.snare;
  }
  if (b < S.rocket[0]) return 0.35 + 0.35 * beatPulse(frame, 1, 6);
  if (b < S.more[0]) return 0.45 + 0.15 * beatPulse(frame, 0.5, 6);
  if (b < 96) return 0.4 + 0.45 * beatPulse(frame, 4, 4) + 0.25 * beatPulse(frame, 2, 7, 1);
  return 0.35;
};

/** Renders a few warm-up frames on mount so the first captured frame isn't blank. */
const WarmUp: React.FC = () => {
  const advance = useThree((st) => st.advance);
  const [handle] = useState(() => delayRender("Warming up WebGL"));
  useEffect(() => {
    let n = 0;
    let done = false;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      advance(performance.now());
      n++;
      if (n < 4) timer = setTimeout(tick, 16);
      else {
        done = true;
        continueRender(handle);
      }
    };
    timer = setTimeout(tick, 16);
    return () => {
      clearTimeout(timer);
      if (!done) continueRender(handle);
    };
  }, [advance, handle]);
  return null;
};

const World: React.FC<{ frame: number; tex: Textures; bloom: number }> = ({ frame, tex, bloom }) => {
  const key = sceneAt(frame);
  const lf = frame - sceneStart(key);
  const Three = REGISTRY[key]?.three;
  const cutHit = CUTS.reduce((m, c) => Math.max(m, flashAmount(frame, sceneStart(c.k), 10, 1) * c.flash), 0);
  const e = energy(frame);
  const ca = useMemo(() => new THREE.Vector2(), []);
  const caAmt = 0.0006 + cutHit * 0.006 + e * 0.0012;
  ca.set(caAmt, caAmt * 0.6);
  return (
    <>
      <Studio />
      <WarmUp />
      {Three ? <Three lf={lf} tex={tex} /> : null}
      <EffectComposer multisampling={4}>
        <Bloom intensity={(0.3 + e * 0.3 + cutHit * 0.6) * bloom} luminanceThreshold={1.0} luminanceSmoothing={0.15} mipmapBlur radius={0.6} />
        <ChromaticAberration offset={ca} radialModulation={false} modulationOffset={0} blendFunction={BlendFunction.NORMAL} />
        <ToneMapping mode={ToneMappingMode.NEUTRAL} />
      </EffectComposer>
    </>
  );
};

/** Small persistent company badge shown between the logo reveal and the end card. */
const BrandBadge: React.FC<{ frame: number }> = ({ frame }) => {
  const a = bf(S.services[0]);
  const z = bf(S.cta[0]);
  if (frame < a || frame >= z) return null;
  const o = Math.min(1, (frame - a) / 8, (z - frame) / 4);
  return (
    <div style={{ position: "absolute", top: 92, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ padding: "12px 30px", borderRadius: 999, background: "rgba(8,8,12,0.55)", border: "2px solid rgba(255,122,24,0.55)", boxShadow: "0 8px 30px rgba(0,0,0,0.4)" }}>
        <Brand size={40} />
      </div>
    </div>
  );
};

export const Promo: React.FC<{ music: boolean; bloom?: number }> = ({ music, bloom = 1 }) => {
  const frame = useCurrentFrame();
  const tex = useScreens();
  const { width, height } = useVideoConfig();
  const key = sceneAt(frame);
  const lf = frame - sceneStart(key);
  const Text = REGISTRY[key]?.text;
  // Zoom-blur punch right after each cut.
  const punch = CUTS.reduce((m, c) => {
    const d = frame - sceneStart(c.k);
    return d >= 0 && d < 8 ? Math.max(m, Math.pow(1 - d / 8, 2) * c.flash) : m;
  }, 0);
  const flash = CUTS.reduce((m, c) => Math.max(m, flashAmount(frame, sceneStart(c.k), c.flash > 0.9 ? 12 : 7, 2) * c.flash), 0);
  const hits = openingHits(frame);
  const bump = hits.kick * 0.024 + hits.snare * 0.009;
  const leak = CUTS.filter((c) => c.leak).reduce((m, c) => {
    const d = (frame - sceneStart(c.k) + 6) / (BEAT_F * 3);
    return d > 0 && d < 1 ? d : m;
  }, 0);
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <AbsoluteFill style={{ scale: `${1 + punch * 0.07 + bump}`, filter: punch > 0.02 ? `blur(${punch * 7}px)` : undefined }}>
        {tex ? (
          <ThreeCanvas width={width} height={height} camera={{ position: [0, 0, 10], fov: 40 }} gl={{ antialias: false, powerPreference: "high-performance" }}>
            <World frame={frame} tex={tex} bloom={bloom} />
          </ThreeCanvas>
        ) : null}
      </AbsoluteFill>
      <Vignette strength={0.72} />
      <AbsoluteFill style={{ scale: `${1 + punch * 0.04 + bump * 0.35}` }}>{Text ? <Text lf={lf} /> : null}</AbsoluteFill>
      <BrandBadge frame={frame} />
      <LightLeak p={leak} />
      <Flash amount={flash} />
      <Flash amount={hits.kick * 0.07} color="#ffd9b8" />
      <Grain frame={frame} opacity={0.08} />
      {music ? <Audio src={staticFile("music/wood-theme.wav")} /> : null}
    </AbsoluteFill>
  );
};
export const _bf = bf;
