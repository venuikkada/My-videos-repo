import { AbsoluteFill } from "remotion";
import * as THREE from "three";
import { useMemo } from "react";
import { Backdrop, CameraRig, Glow, Particles } from "../three/Primitives";
import { Bulb, Glyph3D, GlossOrange, hdr, Icon3D, Rocket } from "../three/Objects";
import { C } from "../theme";
import { easeIn, fb, FPS, pop, prog } from "../timing";
import { Body, Head, Hand, Pop } from "../ui/Kinetic";
import { keyCam, Key, plus, V3 } from "./keycam";

// Local beats 0-16 (global 16-32): IDEA -> DESIGN -> DEVELOP -> LAUNCH -> GROW
const ST: V3[] = [
  [0, 0, 0],
  [3.2, 1.4, -5.5],
  [-1.2, 2.8, -11],
  [2.8, 4.2, -16.5],
  [0, 5.6, -22],
];
const OFF = (i: number): V3 => [i % 2 === 0 ? -1.5 : 1.5, 1.0, 5.2];
const LOOK: V3 = [0, 0.75, 0];

const KEYS: Key[] = (() => {
  const k: Key[] = [{ b: 0, pos: plus(ST[0], [0.5, 2.6, 10]), tgt: plus(ST[0], LOOK), fov: 44 }];
  ST.forEach((s, i) => {
    const arrive = i === 0 ? 0.9 : 3 * i;
    k.push({ b: arrive, pos: plus(s, OFF(i)), tgt: plus(s, LOOK), fov: 44 });
    const o = OFF(i);
    if (i < 4) k.push({ b: 3 * i + 2.1, pos: plus(s, [o[0] * 0.8, o[1] + 0.15, o[2] * 0.9]), tgt: plus(s, LOOK), fov: 44 });
  });
  k.push({ b: 13, pos: plus(ST[4], [1.3, 1.1, 4.7]), tgt: plus(ST[4], LOOK), fov: 44 });
  k.push({ b: 15.1, pos: [10, 12, 7], tgt: [1, 2.6, -11], fov: 50 });
  k.push({ b: 16, pos: [0.5, 6.4, -19.5], tgt: [0, 5.6, -24], fov: 70, ease: easeIn });
  return k;
})();

const Pedestal: React.FC<{ glow: number }> = ({ glow }) => (
  <group position={[0, -1.05, 0]}>
    <mesh>
      <cylinderGeometry args={[0.95, 1.05, 0.28, 64]} />
      <meshPhysicalMaterial color="#14161c" metalness={0.7} roughness={0.25} clearcoat={1} />
    </mesh>
    <mesh position={[0, 0.145, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.95, 0.025, 12, 96]} />
      <meshBasicMaterial color={hdr(C.orange2, 1 + glow * 3)} toneMapped={false} />
    </mesh>
  </group>
);

export const Process3D: React.FC<{ lf: number }> = ({ lf }) => {
  const b = fb(lf);
  const t = lf / FPS;
  const cam = keyCam(b, KEYS);
  const curve = useMemo(() => {
    const pts = [new THREE.Vector3(-2.5, -1.4, 7), ...ST.map((s) => new THREE.Vector3(s[0], s[1] - 1.0, s[2])), new THREE.Vector3(0.5, 5.4, -30)];
    return new THREE.CatmullRomCurve3(pts, false, "centripetal");
  }, []);
  const tube = useMemo(() => new THREE.TubeGeometry(curve, 400, 0.045, 10, false), [curve]);
  const packets = useMemo(() => Array.from({ length: 46 }, (_, i) => i / 46), []);
  const active = Math.min(4, Math.floor((b + 0.3) / 3));
  return (
    <>
      <CameraRig pos={cam.pos} target={cam.tgt} fov={cam.fov} />
      <Backdrop top="#0a0e1b" bottom="#040405" glow={C.orange} glowDir={[0, 0.35, -1]} glowPower={3} glowAmount={0.06 + prog(lf, 13, 15.5) * 0.12} />
      <mesh geometry={tube}>
        <meshBasicMaterial color={hdr(C.orange2, 2.2)} toneMapped={false} />
      </mesh>
      {packets.map((u0, i) => {
        const u = (u0 + b * 0.025) % 1;
        const p = curve.getPointAt(u);
        return (
          <mesh key={i} position={p}>
            <sphereGeometry args={[0.07, 10, 8]} />
            <meshBasicMaterial color={hdr("#ffe0a0", 4)} toneMapped={false} />
          </mesh>
        );
      })}
      {ST.map((s, i) => {
        const near = i === active ? 1 : 0;
        const appear = pop(lf, i === 0 ? 0.4 : 3 * i - 0.6, 0.7);
        const o = OFF(i);
        const spin = Math.atan2(o[0], o[2]) + Math.sin(t * 0.9 + i) * 0.45;
        return (
          <group key={i} position={s}>
            <Pedestal glow={near} />
            <group scale={appear} position={[0, 0.25 + Math.sin(t * 1.6 + i) * 0.08, 0]} rotation={[0, spin, 0]}>
              {i === 0 ? <Bulb on={prog(lf, 0.6, 1.4)} scale={0.62} position={[0, -0.05, 0]} /> : null}
              {i === 1 ? (
                <>
                  <Icon3D name="mdiPalette" scale={1.5} />
                  <Icon3D name="mdiPencil" look="white" scale={0.7} position={[0.6, 0.55, 0.3]} rotation={[0, 0, -0.4]} />
                </>
              ) : null}
              {i === 2 ? <Glyph3D k="code" look="white" scale={1.35} glow={0.05} /> : null}
              {i === 3 ? <Rocket thrust={0.55} t={t} scale={0.55} position={[0, 0.25 + Math.sin(t * 3) * 0.05, 0]} rotation={[0, 0.3, 0]} /> : null}
              {i === 4 ? (
                <group>
                  {[0.45, 0.85, 1.35].map((h, j) => {
                    const hh = h * pop(lf, 12 + j * 0.25, 0.6);
                    return (
                      <mesh key={j} position={[-0.45 + j * 0.45, -0.75 + hh / 2, 0]} scale={[0.34, Math.max(0.001, hh), 0.34]}>
                        <boxGeometry args={[1, 1, 1]} />
                        <GlossOrange glow={0.08} />
                      </mesh>
                    );
                  })}
                  <Icon3D name="mdiTrendingUp" look="gold" scale={0.9} position={[0, 1.05, 0]} glow={0.2} />
                </group>
              ) : null}
            </group>
            <Glow position={[0, 0.2, -0.6]} scale={3.2} color={C.orange} opacity={0.08 + near * 0.15} />
          </group>
        );
      })}
      <Particles t={t} count={300} spread={[24, 22, 40]} center={[0.5, 3, -11]} size={0.06} color="#ff9a55" intensity={1.6} opacity={0.6} drift={[0, 0.2, 0.4]} />
    </>
  );
};

const STEPS = [
  ["IDEA", "You share your vision"],
  ["DESIGN", "We design it beautifully"],
  ["DEVELOP", "We build it with modern tech"],
  ["LAUNCH", "We take it live"],
  ["GROW", "You win more customers"],
];

export const ProcessText: React.FC<{ lf: number }> = ({ lf }) => (
  <AbsoluteFill>
    {STEPS.map(([w, d], i) => {
      const at = i === 0 ? 0.9 : 3 * i + 0.05;
      const out = i === 4 ? 13 : 3 * (i + 1) - 0.2;
      return (
        <div key={w} style={{ position: "absolute", top: 230, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Pop lf={lf} at={at} out={out}>
            <Body size={38} weight={700} color={C.orange2} style={{ letterSpacing: "0.35em" }}>
              STEP 0{i + 1} / 05
            </Body>
          </Pop>
          <Pop lf={lf} at={at + 0.1} out={out} from="zoom">
            <Head size={160} grad={i === 4} style={{ marginTop: 10 }}>
              {w}
            </Head>
          </Pop>
          <Pop lf={lf} at={at + 0.4} out={out}>
            <Body size={46} weight={600} style={{ marginTop: 18 }}>
              {d}
            </Body>
          </Pop>
        </div>
      );
    })}
    <div style={{ position: "absolute", top: 260, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <Pop lf={lf} at={13.1} out={15.6}>
        <Hand size={84} rotate={-4} color={C.white}>
          One partner for
        </Hand>
      </Pop>
      <Pop lf={lf} at={13.6} out={15.6} from="zoom">
        <Head size={118} grad style={{ marginTop: 10, textAlign: "center" }}>
          EVERYTHING
          <br />
          DIGITAL
        </Head>
      </Pop>
    </div>
  </AbsoluteFill>
);
