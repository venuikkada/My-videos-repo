import { AbsoluteFill } from "remotion";
import * as THREE from "three";
import { useMemo } from "react";
import { Grid } from "@react-three/drei";
import { Backdrop, CameraRig, Glow, Particles } from "../three/Primitives";
import { Building, Glyph3D, hdr, Icon3D } from "../three/Objects";
import { IconName } from "../three/geo";
import { C } from "../theme";
import { beatPulse, fb, FPS, lerp, pop, prog, rand } from "../timing";
import { Body, Head, Pop } from "../ui/Kinetic";
import { add, shake } from "./common";

const ITEMS: { icon: IconName; name: string[] }[] = [
  { icon: "mdiStore", name: ["RETAIL", "SHOPS"] },
  { icon: "mdiHospitalBuilding", name: ["CLINICS &", "HOSPITALS"] },
  { icon: "mdiSchool", name: ["SCHOOLS &", "COLLEGES"] },
  { icon: "mdiSilverwareForkKnife", name: ["RESTAURANTS", "& CAFÉS"] },
  { icon: "mdiHomeCity", name: ["REAL ESTATE &", "CONSTRUCTION"] },
  { icon: "mdiFactory", name: ["MANUFACTURING", "UNITS"] },
  { icon: "mdiRocketLaunch", name: ["STARTUPS &", "NEW BUSINESSES"] },
  { icon: "mdiStarFourPoints", name: ["& EVERY", "BUSINESS!"] },
];
// Clockwise ring around the central #wood tower.
const POS: [number, number][] = [
  [-2.7, 2.7], [0, 3.4], [2.7, 2.7], [3.4, 0], [2.7, -2.7], [0, -3.4], [-2.7, -2.7], [-3.4, 0],
];
const HEIGHTS = [2.0, 2.8, 2.3, 1.8, 3.2, 2.5, 2.1, 2.7];

// Local beats 0-8 (global 72-80): one industry per beat.
export const Industries3D: React.FC<{ lf: number }> = ({ lf }) => {
  const b = fb(lf);
  const t = lf / FPS;
  const kick = beatPulse(lf, 4, 5);
  const ang = lerp(-0.55, 0.55, prog(lf, 0, 8, (x) => x));
  const camY = lerp(10.5, 8.2, prog(lf, 0, 8));
  const arcs = useMemo(
    () =>
      POS.map(([x, z], i) => {
        const start = new THREE.Vector3(0, 4.6, 0);
        const end = new THREE.Vector3(x, HEIGHTS[i] + 0.1, z);
        const mid = start.clone().lerp(end, 0.5).add(new THREE.Vector3(0, 1.6, 0));
        return new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(start, mid, end), 60, 0.035, 8, false);
      }),
    [],
  );
  const bg = useMemo(
    () =>
      Array.from({ length: 46 }, (_, i) => {
        const a = (i / 46) * Math.PI * 2 + rand(i) * 0.1;
        const r = 7.5 + rand(i * 3.3) * 7;
        return { x: Math.cos(a) * r, z: Math.sin(a) * r, h: 0.8 + rand(i * 5.1) * 3.5, w: 0.7 + rand(i * 2.2) * 0.8 };
      }),
    [],
  );
  return (
    <>
      <CameraRig pos={add([13 * Math.sin(ang), camY, 13 * Math.cos(ang)], shake(lf, kick * 0.06))} target={[0, 5.0, 0]} fov={44} />
      <Backdrop top="#0a0b14" bottom="#0b0605" glow={C.orange} glowDir={[0, 0.1, -1]} glowPower={2.5} glowAmount={0.12} />
      <Grid position={[0, 0.001, 0]} args={[50, 50]} cellSize={1} sectionSize={4} cellColor="#2a1a12" sectionColor="#ff5a1f" cellThickness={0.5} sectionThickness={1} fadeDistance={30} fadeStrength={1.4} infiniteGrid />
      {bg.map((g, i) => (
        <Building key={`bg${i}`} h={g.h} w={g.w} seed={i + 20} lit={0.45} position={[g.x, 0, g.z]} />
      ))}
      <Building h={4.4} w={1.5} seed={3} lit={1 + kick * 0.5} />
      <group position={[0, 5.6 + Math.sin(t * 2) * 0.1, 0]} rotation={[0, t * 1.2, 0]} scale={1.6 + kick * 0.15}>
        <Glyph3D k="hash" glow={0.25 + kick * 0.5} />
      </group>
      <Glow position={[0, 5.6, 0]} scale={4 + kick * 2} color={C.orange} opacity={0.3} />
      {POS.map(([x, z], i) => {
        const p = pop(lf, i, 0.55);
        const h = HEIGHTS[i];
        const isCur = b >= i && b < i + 1;
        const arcP = prog(lf, i + 0.1, i + 0.55);
        const arc = arcs[i];
        const n = arc.index ? arc.index.count : 0;
        arc.setDrawRange(0, Math.floor((n * arcP) / 6) * 6);
        return (
          <group key={i}>
            <group position={[x, 0, z]} scale={[1, Math.max(0.001, p), 1]}>
              <Building h={h} w={1.25} seed={i + 5} lit={isCur ? 1.6 : 1} />
            </group>
            {p > 0.05 ? (
              <group position={[x, h + 0.95 + Math.sin(t * 2.2 + i) * 0.08, z]} scale={(isCur ? 1.25 : 0.85) * pop(lf, i + 0.12, 0.5)} rotation={[0, ang + Math.sin(t + i) * 0.3, 0]}>
                <Icon3D name={ITEMS[i].icon} look={isCur ? "orange" : "white"} glow={isCur ? 0.35 : 0} />
              </group>
            ) : null}
            <mesh geometry={arc}>
              <meshBasicMaterial color={hdr(C.orange2, 2.6)} toneMapped={false} />
            </mesh>
            {isCur ? <Glow position={[x, h + 0.9, z]} scale={3.2} color={C.orange} opacity={0.3} /> : null}
          </group>
        );
      })}
      <Particles t={t} count={220} spread={[26, 12, 26]} center={[0, 5, 0]} size={0.06} color="#ffa060" intensity={1.8} opacity={0.55} drift={[0, 0.3, 0]} />
    </>
  );
};

export const IndustriesText: React.FC<{ lf: number }> = ({ lf }) => (
  <AbsoluteFill>
    <div style={{ position: "absolute", top: 215, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <Pop lf={lf} at={0} out={7.85}>
        <Body size={46} weight={700} color={C.orange2} style={{ letterSpacing: "0.4em", marginRight: "-0.4em" }}>
          PERFECT FOR
        </Body>
      </Pop>
    </div>
    {ITEMS.map((it, i) => {
      const long = Math.max(...it.name.map((n) => n.length));
      const size = long > 12 ? 88 : long > 10 ? 98 : 116;
      return (
        <div key={i} style={{ position: "absolute", top: 300, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Pop lf={lf} at={i} out={i === 7 ? 7.85 : i + 0.93} from="zoom">
            <Head size={size} style={{ textAlign: "center" }}>
              {it.name[0]}
            </Head>
            <Head size={size} grad style={{ textAlign: "center" }}>
              {it.name[1]}
            </Head>
          </Pop>
        </div>
      );
    })}
  </AbsoluteFill>
);
