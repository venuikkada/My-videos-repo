import { AbsoluteFill } from "remotion";
import * as THREE from "three";
import { useMemo } from "react";
import { Backdrop, CameraRig, Glow, Particles, Shockwave } from "../three/Primitives";
import { hdr, Icon3D, Logo3D } from "../three/Objects";
import { IconName } from "../three/geo";
import { C } from "../theme";
import { beatPulse, easeInOut, fb, FPS, prog, rand } from "../timing";
import { Body, Hand, Pop } from "../ui/Kinetic";
import { add, shake } from "./common";

const ORBIT: IconName[] = ["mdiCellphone", "mdiLaptop", "mdiCartOutline", "mdiRobotOutline", "mdiPalette", "mdiPlayCircle", "mdiCodeTags", "mdiBullhorn"];

/** Sparks flying out from an impact. age in seconds. */
export const Burst: React.FC<{ age: number; count?: number; center?: [number, number, number]; speed?: number; color?: string }> = ({
  age,
  count = 90,
  center = [0, 0, 0],
  speed = 7,
  color = "#ffb060",
}) => {
  const dirs = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const th = rand(i * 1.3) * Math.PI * 2;
        const ph = Math.acos(2 * rand(i * 2.7 + 5) - 1);
        const v = 0.4 + rand(i * 4.1) * 0.9;
        return new THREE.Vector3(Math.sin(ph) * Math.cos(th) * v, Math.sin(ph) * Math.sin(th) * v * 0.8, Math.cos(ph) * v * 0.6);
      }),
    [count],
  );
  if (age < 0 || age > 2.2) return null;
  const d = (1 - Math.exp(-age * 3)) / 3;
  const fade = Math.max(0, 1 - age / 2.2);
  return (
    <group position={center}>
      {dirs.map((v, i) => (
        <mesh key={i} position={[v.x * speed * d, v.y * speed * d - age * age * 0.6, v.z * speed * d]} scale={0.035 + (i % 3) * 0.015}>
          <sphereGeometry args={[1, 6, 6]} />
          <meshBasicMaterial color={hdr(color, 5 * fade)} toneMapped={false} transparent opacity={fade} />
        </mesh>
      ))}
    </group>
  );
};

// Local beats 0-4 (global 32-36). Bass hits every beat.
export const Logo3DScene: React.FC<{ lf: number }> = ({ lf }) => {
  const b = fb(lf);
  const t = lf / FPS;
  const imp = Math.exp(-b * 4);
  const pulse = beatPulse(lf, 1, 6);
  const spin = prog(lf, 1, 1.9, easeInOut) * Math.PI * 2;
  const s = 0.84 * (1 + imp * 0.3 + pulse * 0.025);
  return (
    <>
      <CameraRig pos={add([Math.sin(t * 0.8) * 0.3, 0.25, 10.5 - b * 0.15], shake(lf, imp * 0.25 + pulse * 0.02))} target={[0, 0.25, 0]} fov={50} />
      <Backdrop top="#0b0d18" bottom="#030304" glow={C.orange} glowDir={[0, 0.08, -1]} glowPower={4} glowAmount={0.1 + pulse * 0.08 + imp * 0.2} />
      {Array.from({ length: 14 }).map((_, i) => (
        <mesh key={i} position={[0, 1.1, -3]} rotation={[0, 0, (i / 14) * Math.PI * 2 + t * 0.15]}>
          <planeGeometry args={[0.12, 22]} />
          <meshBasicMaterial color={hdr(C.orange2, 0.6 + pulse * 0.6)} transparent opacity={0.07} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
      <Glow position={[0, 1.1, -2]} scale={9 + pulse * 1.5} color={C.orange} opacity={0.16 + imp * 0.25} />
      <group position={[0, 1.1, 0]} scale={s} rotation={[-0.04, Math.sin(t * 1.3) * 0.14, 0]}>
        <Logo3D glow={0.02 + pulse * 0.12 + imp * 0.45} hashSpin={spin} />
      </group>
      {ORBIT.map((n, i) => {
        const a = (i / ORBIT.length) * Math.PI * 2 + t * 0.9;
        const appear = prog(lf, 0.3 + i * 0.12, 0.9 + i * 0.12);
        return (
          <group key={n} position={[Math.cos(a) * 2.7, 1.1 + Math.sin(a * 2) * 0.35 - 0.1, Math.sin(a) * 1.1 - 1.6]} scale={0.42 * appear} rotation={[0, -a * 0.5, 0]}>
            <Icon3D name={n} look={i % 2 ? "white" : "orange"} />
          </group>
        );
      })}
      <Shockwave p={b / 1.3} maxScale={10} position={[0, 1.1, 0.3]} />
      <Shockwave p={(b - 2) / 1.2} maxScale={7} position={[0, 1.1, 0.3]} color={C.gold} />
      <Burst age={t} center={[0, 1.1, -0.8]} count={60} speed={15} />
      <Particles t={t} count={200} spread={[16, 20, 6]} center={[0, 0, -5]} size={0.05} color="#ff9a55" intensity={1.6} opacity={0.5} drift={[0, 0.4, 0]} />
    </>
  );
};

export const LogoText: React.FC<{ lf: number }> = ({ lf }) => (
  <AbsoluteFill>
    <div style={{ position: "absolute", top: 905, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <Pop lf={lf} at={0.25} out={3.85}>
        <Body size={66} weight={700} color={C.orange2} style={{ letterSpacing: "0.55em", marginRight: "-0.55em" }}>
          solutions
        </Body>
      </Pop>
      <Pop lf={lf} at={0.75} out={3.85}>
        <div style={{ display: "flex", alignItems: "center", gap: 22, marginTop: 26 }}>
          <div style={{ width: 70, height: 3, background: "rgba(255,255,255,0.6)" }} />
          <Body size={34} weight={600} style={{ letterSpacing: "0.38em", marginRight: "-0.38em" }}>
            IDEAS BEYOND LIMITS
          </Body>
          <div style={{ width: 70, height: 3, background: "rgba(255,255,255,0.6)" }} />
        </div>
      </Pop>
      <Pop lf={lf} at={1.5} out={3.85} from="left">
        <Hand size={88} rotate={-5} style={{ marginTop: 64, textAlign: "center" }}>
          Your Digital
          <br />
          Growth Partner!
        </Hand>
      </Pop>
      <Pop lf={lf} at={2.3} out={3.85}>
        <Body size={40} weight={700} style={{ marginTop: 40, letterSpacing: "0.12em", background: "rgba(255,90,31,0.16)", border: "2px solid rgba(255,122,24,0.6)", borderRadius: 60, padding: "16px 40px" }}>
          APPS • WEBSITES • AND MORE
        </Body>
      </Pop>
    </div>
  </AbsoluteFill>
);
