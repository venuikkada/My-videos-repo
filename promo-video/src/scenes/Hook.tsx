import { AbsoluteFill } from "remotion";
import { Backdrop, CameraRig, Glow, Particles, Shockwave } from "../three/Primitives";
import { glyphGeometry } from "../three/geo";
import { C } from "../theme";
import { beatPulse, BEAT_F, easeInOut, fb, FPS, lerp, prog } from "../timing";
import { Head, Hand, Pop, Body } from "../ui/Kinetic";
import { add, shake } from "./common";
import * as THREE from "three";

// Beats 0-8 (local). Dark "#" powers on at beat 4.
export const Hook3D: React.FC<{ lf: number }> = ({ lf }) => {
  const b = fb(lf);
  const t = lf / FPS;
  const ign = prog(lf, 4, 4.5); // ignition
  const flick = b > 2 && b < 4 ? (Math.sin(lf * 1.7) > 0.6 ? 0.6 : 0) * (b > 3 ? 1 : 0.4) : 0;
  const color = new THREE.Color("#2a2c33").lerp(new THREE.Color(C.orange), ign);
  const burst = b >= 4 ? Math.exp(-(b - 4) * 2.2) : 0;
  const emissive = flick * 0.5 + burst * 1.6 + ign * 0.04 + beatPulse(lf, 4, 3, 4) * ign * 0.15;
  const move = prog(lf, 0, 8, easeInOut);
  const push = prog(lf, 7.2, 8, (x) => x * x * x);
  const camPos: [number, number, number] = [lerp(1.4, -0.6, move), lerp(0.4, 0.1, move), lerp(12, 8.6, move) - push * 5];
  return (
    <>
      <CameraRig pos={add(camPos, shake(lf, burst * 0.12))} target={[0, -0.6, 0]} fov={42} roll={lerp(-0.04, 0.03, move)} />
      <Backdrop top="#0a0e1c" bottom="#030305" glow={C.orange} glowDir={[0, -0.25, -1]} glowPower={5} glowAmount={0.03 + ign * 0.12 + burst * 0.15} />
      <group position={[0, -1.9, 0]} rotation={[0.12, lerp(-0.55, 0.45, move) + push * 1.2, 0.04]}>
        <mesh geometry={glyphGeometry("hash", 0.16, 0.02)} scale={3.3}>
          <meshPhysicalMaterial color={color} roughness={0.22} metalness={0.2} clearcoat={1} clearcoatRoughness={0.06} emissive={C.orange} emissiveIntensity={emissive} />
        </mesh>
      </group>
      <Glow position={[0, -1.9, -2.5]} scale={7 + burst * 5} color={C.orange} opacity={0.05 + ign * 0.18 + burst * 0.3} />
      <Shockwave p={(b - 4) / 1.6} maxScale={7} position={[0, -1.9, 0.5]} />
      <Particles t={t} count={260} spread={[16, 22, 14]} center={[0, 0, -2]} size={0.06} color={ign > 0.5 ? "#ff8a3d" : "#7d8396"} intensity={1 + ign * 2} opacity={0.5 + ign * 0.4} drift={[0, 0.25 + burst * 2, 0]} />
    </>
  );
};

export const HookText: React.FC<{ lf: number }> = ({ lf }) => {
  const out = 7.55;
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 250 }}>
      <Pop lf={lf} at={0} out={out}>
        <Body size={58} weight={700} style={{ letterSpacing: "0.32em", color: "#d9dbe3" }}>
          IS YOUR
        </Body>
      </Pop>
      <Pop lf={lf} at={1} out={out} from="zoom">
        <Head size={142} style={{ marginTop: 14 }}>
          BUSINESS
        </Head>
      </Pop>
      <Pop lf={lf} at={2} out={out} from="zoom">
        <Head size={196} grad style={{ marginTop: 4 }}>
          ONLINE
        </Head>
      </Pop>
      <Pop lf={lf} at={3} out={out} from="right" style={{ alignSelf: "flex-end", marginRight: 120, marginTop: -10 }}>
        <Hand size={124} rotate={-7}>
          yet?
        </Hand>
      </Pop>
      <Pop lf={lf} at={5} out={out} style={{ marginTop: 18 }}>
        <Body size={46} weight={600} color="#e9e9ee">
          Your customers already are.
        </Body>
      </Pop>
    </AbsoluteFill>
  );
};
export const hookUnused = BEAT_F;
