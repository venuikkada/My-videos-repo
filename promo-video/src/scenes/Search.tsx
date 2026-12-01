import { AbsoluteFill } from "remotion";
import * as THREE from "three";
import { Backdrop, CameraRig, Glow, Particles } from "../three/Primitives";
import { Phone } from "../three/Devices";
import { Icon3D } from "../three/Objects";
import { C } from "../theme";
import { easeInOut, fb, FPS, lerp, pop, prog } from "../timing";
import { Head, Pop, Body, Scribble, Scrim } from "../ui/Kinetic";
import { add, shake, Textures } from "./common";

const v3 = (a: [number, number, number], b: [number, number, number], t: number): [number, number, number] => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

// Local beats 0-8 (global 8-16)
export const Search3D: React.FC<{ lf: number; tex: Textures }> = ({ lf, tex }) => {
  const b = fb(lf);
  const t = lf / FPS;
  const a = prog(lf, 0, 3.2, easeInOut); // pull back
  const c = prog(lf, 3.6, 4.4, easeInOut); // push to "not found"
  const d = prog(lf, 4.4, 8, easeInOut);
  const alarm = b >= 4 ? Math.exp(-(b - 4) * 1.5) : 0;
  let pos = v3([0.15, 1.75, 3.0], [1.3, 1.3, 10.5], a);
  let tgt = v3([0, 1.55, 0], [0, 0.95, 0], a);
  pos = v3(pos, [0.3, -0.6, 7.4], c);
  tgt = v3(tgt, [0, -0.55, 0], c);
  pos = v3(pos, [-0.5, -0.4, 8.2], d);
  const pins: { x: number; y: number; z: number; at: number; look: "red" | "orange" | "white" }[] = [
    { x: -2.0, y: 1.2, z: 0.6, at: 1.0, look: "orange" },
    { x: 1.95, y: 0.55, z: 0.9, at: 1.5, look: "red" },
    { x: -1.75, y: -0.6, z: 1.1, at: 2.0, look: "white" },
  ];
  return (
    <>
      <CameraRig pos={add(pos, shake(lf, alarm * 0.05))} target={tgt} fov={44} />
      <Backdrop top="#0c1020" bottom="#050609" glow={b >= 4 ? "#ff2a1a" : "#3a4a7a"} glowDir={[0, 0, -1]} glowPower={4} glowAmount={0.18 + alarm * 0.22} />
      <group position={[0, -0.25 - c * 1.1, 0]} rotation={[lerp(0.1, 0.04, a) + c * 0.18, lerp(0.42, -0.22, a + d * 0.3), 0.02]} scale={2.2}>
        <Phone tex={tex.search} />
      </group>
      {pins.map((p, i) => {
        const s = pop(lf, p.at, 0.6);
        return s > 0 ? (
          <group key={i} position={[p.x, p.y + Math.sin(t * 2 + i) * 0.12, p.z]} scale={0.75 * s} rotation={[0, Math.sin(t * 1.5 + i) * 0.5, 0]}>
            <Icon3D name="mdiMapMarker" look={p.look} />
          </group>
        ) : null;
      })}
      <group position={[1.35, 2.3, 0.5]} rotation={[0.2, -0.5 + t * 0.4, 0.3]} scale={pop(lf, 0.2, 0.6) * 0.7}>
        <Icon3D name="mdiMagnify" look="chrome" />
      </group>
      {b >= 4.3 ? (
        <group position={[1.0, -2.45, 0.7]} scale={pop(lf, 4.3, 0.5) * 0.55} rotation={[0, Math.sin(t * 3) * 0.3, 0]}>
          <Icon3D name="mdiAlertCircle" look="red" glow={0.4} />
        </group>
      ) : null}
      <Glow position={[0, -2.6, -1]} scale={6} color="#ff2a1a" opacity={alarm * 0.6} />
      <Particles t={t} count={160} spread={[14, 18, 10]} center={[0, 0, -3]} size={0.05} color="#8fa2d8" intensity={1.2} opacity={0.5} />
    </>
  );
};

export const SearchText: React.FC<{ lf: number }> = ({ lf }) => (
  <AbsoluteFill style={{ alignItems: "center", paddingTop: 230 }}>
    <Scrim height={900} strength={0.9} />
    <div style={{ position: "absolute", top: 230, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <Pop lf={lf} at={0} out={3.8}>
        <Body size={50} weight={700} style={{ letterSpacing: "0.25em", color: "#cfd6ea" }}>
          EVERY DAY, CUSTOMERS
        </Body>
      </Pop>
      <Pop lf={lf} at={1} out={3.8} from="zoom">
        <Head size={150} style={{ marginTop: 14 }}>
          SEARCH
        </Head>
      </Pop>
      <Pop lf={lf} at={1.5} out={3.8} from="zoom">
        <Head size={150} grad>
          ONLINE
        </Head>
      </Pop>
    </div>
    <div style={{ position: "absolute", top: 230, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <Pop lf={lf} at={4} out={7.6}>
        <Head size={120}>CAN THEY</Head>
      </Pop>
      <Pop lf={lf} at={5} out={7.6} from="zoom">
        <Head size={178} style={{ marginTop: 6, color: "#ff4a3d", textShadow: "0 0 50px rgba(255,40,20,0.75), 0 6px 0 rgba(0,0,0,0.35)" }}>
          FIND YOU?
        </Head>
      </Pop>
      <div style={{ opacity: lf < 7.6 * 18.95 ? 1 : 0 }}>
        <Scribble lf={lf} at={5.6} width={640} color={C.gold} style={{ marginTop: 22 }} />
      </div>
    </div>
  </AbsoluteFill>
);
export const _t = THREE;
