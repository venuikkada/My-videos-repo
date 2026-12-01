import { AbsoluteFill } from "remotion";
import * as THREE from "three";
import { useMemo } from "react";
import { Grid } from "@react-three/drei";
import { Backdrop, CameraRig, Glow, Particles, Shockwave } from "../three/Primitives";
import { GlossOrange, hdr, Icon3D } from "../three/Objects";
import { IconName } from "../three/geo";
import { C } from "../theme";
import { beatPulse, fb, FPS, lerp, pop, prog } from "../timing";
import { Brand, Head, Hand, Pop } from "../ui/Kinetic";
import { add, shake } from "./common";

const X = [-2.25, -0.75, 0.75, 2.25];
const H = [1.6, 2.6, 3.7, 5.0];
const ICONS: IconName[] = ["mdiEye", "mdiAccountGroup", "mdiLightningBolt", "mdiRocketLaunch"];
const WORDS = ["VISIBILITY", "CUSTOMERS", "EFFICIENCY", "GROWTH"];

// Local beats 0-8 (global 64-72). Full drop: kick on 0 & 4, snares on odd beats.
export const More3D: React.FC<{ lf: number }> = ({ lf }) => {
  const b = fb(lf);
  const t = lf / FPS;
  const kick = beatPulse(lf, 4, 5);
  const snare = beatPulse(lf, 2, 7, 1);
  const ang = lerp(-0.5, 0.38, prog(lf, 0, 8, (x) => x));
  const cy = lerp(3.4, 4.6, prog(lf, 0, 8));
  const curve = useMemo(() => new THREE.CatmullRomCurve3(X.map((x, i) => new THREE.Vector3(x, H[i] + 0.75, 0.2)), false, "catmullrom", 0.3), []);
  const tube = useMemo(() => new THREE.TubeGeometry(curve, 200, 0.06, 10, false), [curve]);
  const growP = Math.min(1, Math.max(0, (b - 0.2) / 6.4));
  const idx = tube.index ? tube.index.count : 0;
  tube.setDrawRange(0, Math.floor(idx * growP / 6) * 6);
  const head = curve.getPointAt(Math.max(0.001, growP));
  const tan = curve.getTangentAt(Math.max(0.001, growP));
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan);
  return (
    <>
      <CameraRig pos={add([11 * Math.sin(ang), cy, 11 * Math.cos(ang)], shake(lf, kick * 0.08 + snare * 0.02))} target={[0, 3.9, 0]} fov={45} />
      <Backdrop top="#0a0d1a" bottom="#0a0505" glow={C.orange} glowDir={[0, -0.15, -1]} glowPower={3} glowAmount={0.1 + kick * 0.08} />
      <Grid position={[0, 0.001, 0]} args={[40, 40]} cellSize={0.75} sectionSize={3} cellColor="#3a1d0e" sectionColor="#ff5a1f" cellThickness={0.6} sectionThickness={1.1} fadeDistance={26} fadeStrength={1.5} infiniteGrid />
      {X.map((x, i) => {
        const p = pop(lf, 2 * i, 0.7);
        const h = Math.max(0.001, H[i] * p);
        const isCur = b >= 2 * i && b < 2 * i + 2;
        return (
          <group key={i} position={[x, 0, 0]}>
            <mesh position={[0, h / 2, 0]} scale={[1, h, 1]} visible={p > 0.02}>
              <boxGeometry args={[1, 1, 1]} />
              <GlossOrange glow={0.05 + (isCur ? kick * 0.3 + 0.1 : 0)} />
            </mesh>
            <mesh position={[0, h + 0.02, 0]} visible={p > 0.03}>
              <boxGeometry args={[1.02, 0.05, 1.02]} />
              <meshBasicMaterial color={hdr("#ffe2c0", isCur ? 4 : 1.6)} toneMapped={false} />
            </mesh>
            <group position={[0, h + 0.75 + Math.sin(t * 2 + i) * 0.06, 0.1]} scale={0.75 * pop(lf, 2 * i + 0.15, 0.6) * (isCur ? 1.15 : 1)} rotation={[0, Math.sin(t * 1.3 + i) * 0.5, 0]}>
              <Icon3D name={ICONS[i]} look={isCur ? "orange" : "white"} glow={isCur ? 0.3 : 0} />
            </group>
            <Shockwave p={(b - 2 * i) / 1} maxScale={2.4} position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} />
          </group>
        );
      })}
      <mesh geometry={tube}>
        <meshBasicMaterial color={hdr(C.gold, 3)} toneMapped={false} />
      </mesh>
      {growP > 0.01 ? (
        <mesh position={head} quaternion={q}>
          <coneGeometry args={[0.2, 0.45, 20]} />
          <meshBasicMaterial color={hdr(C.gold, 4)} toneMapped={false} />
        </mesh>
      ) : null}
      <Glow position={[0, 2.5, -2.5]} scale={12} color={C.orange} opacity={0.07 + kick * 0.08} />
      <Particles t={t} count={240} spread={[20, 16, 16]} center={[0, 5, -2]} size={0.06} color="#ffa060" intensity={2} opacity={0.6} drift={[0, 0.6, 0]} />
    </>
  );
};

export const MoreText: React.FC<{ lf: number }> = ({ lf }) => (
  <AbsoluteFill>
    <div style={{ position: "absolute", top: 205, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <Pop lf={lf} at={0} out={7.85} from="zoom">
        <Head size={230} grad>
          MORE
        </Head>
      </Pop>
      {WORDS.map((w, i) => (
        <div key={w} style={{ position: "absolute", top: 240, width: "100%", display: "flex", justifyContent: "center" }}>
          <Pop lf={lf} at={2 * i} out={i === 3 ? 7.85 : 2 * i + 1.9} from="zoom">
            <Head size={w.length > 9 ? 112 : 124}>{w}</Head>
          </Pop>
        </div>
      ))}
    </div>
    <div style={{ position: "absolute", top: 1430, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <Pop lf={lf} at={1} out={7.85}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <Hand size={62} rotate={-3} color={C.white}>
            with
          </Hand>
          <Brand size={58} />
        </div>
      </Pop>
    </div>
  </AbsoluteFill>
);
