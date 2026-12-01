import { AbsoluteFill } from "remotion";
import * as THREE from "three";
import { Grid } from "@react-three/drei";
import { Backdrop, CameraRig, Glow, Particles } from "../three/Primitives";
import { Glyph3D, hdr, Rocket } from "../three/Objects";
import { C } from "../theme";
import { fb, FPS, lerp, prog, rand } from "../timing";
import { Body, Head, Pop } from "../ui/Kinetic";
import { add, shake } from "./common";

// Local beats 0-8 (global 56-64). Synth lead: ignition, lift-off at beat 4.
export const Rocket3D: React.FC<{ lf: number }> = ({ lf }) => {
  const b = fb(lf);
  const t = lf / FPS;
  const lift = b < 4 ? 0 : 2.3 * Math.pow(b - 4, 2);
  const ry = 1.45 + lift;
  const thrust = b < 4 ? lerp(0.3, 0.75, prog(lf, 0, 4)) : 1;
  const camA = b < 4 ? lerp(0.95, 0.55, prog(lf, 0, 4)) : lerp(0.55, -0.25, prog(lf, 4, 8));
  const camR = b < 4 ? lerp(7.2, 6.4, prog(lf, 0, 4)) : 5.6;
  const camY = b < 4 ? lerp(0.9, 1.5, prog(lf, 0, 4)) : 1.5 + lift * 0.9;
  const tgtY = b < 4 ? 3.4 : ry + 1.8;
  const amp = b < 4 ? 0.015 + thrust * 0.02 : 0.05;
  return (
    <>
      <CameraRig pos={add([camR * Math.sin(camA), camY, camR * Math.cos(camA)], shake(lf, amp))} target={[0, tgtY, 0]} fov={48} roll={b > 4 ? Math.sin((b - 4) * 0.8) * 0.06 : 0} />
      <Backdrop top="#080b18" bottom="#1a0904" glow={C.orange} glowDir={[0, -0.05, -1]} glowPower={4} glowAmount={0.16} />
      <Grid position={[0, 0.001, 0]} args={[60, 60]} cellSize={1} sectionSize={5} cellColor="#40210f" sectionColor="#ff5a1f" cellThickness={0.6} sectionThickness={1.2} fadeDistance={34} fadeStrength={1.4} infiniteGrid />
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[60, 64]} />
        <meshStandardMaterial color="#07070a" roughness={0.7} metalness={0.2} transparent opacity={0.6} />
      </mesh>
      <group>
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[1.7, 1.9, 0.24, 64]} />
          <meshPhysicalMaterial color="#1a1c22" metalness={0.8} roughness={0.3} clearcoat={1} />
        </mesh>
        <mesh position={[0, 0.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.7, 0.03, 10, 96]} />
          <meshBasicMaterial color={hdr(C.orange2, 3)} toneMapped={false} />
        </mesh>
      </group>
      <group position={[0, ry, 0]} rotation={[0, t * 0.25, 0]}>
        <Rocket thrust={thrust} t={t} />
        <Glyph3D k="hash" look="orange" depth={0.08} scale={0.32} position={[0, -0.35, 0.4]} />
      </group>
      <Glow position={[0, ry - 1.6, 0]} scale={3 + thrust * 3} color="#ff7a2a" opacity={0.7} intensity={2} />
      {Array.from({ length: 26 }).map((_, i) => {
        const a = rand(i * 3.3) * Math.PI * 2;
        const age = ((b * 0.6 + rand(i * 7.1) * 2) % 2) / 2;
        const r = 0.5 + age * (3 + rand(i) * 2) * (0.4 + thrust * 0.6);
        return (
          <Glow
            key={i}
            position={[Math.cos(a) * r, 0.35 + age * 0.9, Math.sin(a) * r]}
            scale={1.2 + age * 3}
            color={age < 0.3 ? "#ffb070" : "#8a6a5a"}
            intensity={0.9}
            opacity={(1 - age) * 0.3 * thrust}
          />
        );
      })}
      {[13, 21, 29, 37].map((cy, k) =>
        Array.from({ length: 9 }).map((_, i) => {
          const a = (i / 9) * Math.PI * 2 + k;
          const r = 2 + rand(i + k * 10) * 4;
          return <Glow key={`${k}-${i}`} position={[Math.cos(a) * r, cy + rand(i * 2 + k) * 2, Math.sin(a) * r]} scale={5 + rand(i * 5) * 4} color="#ffd9c0" intensity={0.45} opacity={0.16} />;
        }),
      )}
      {b > 4
        ? Array.from({ length: 34 }).map((_, i) => {
            const a = rand(i * 1.9) * Math.PI * 2;
            const r = 2.2 + rand(i * 4.4) * 5;
            const span = 26;
            const yy = camY - 6 + ((((rand(i * 8.8) * span - (b - 4) * 9) % span) + span) % span);
            return (
              <mesh key={i} position={[Math.cos(a) * r, yy, Math.sin(a) * r]}>
                <boxGeometry args={[0.018, 2.4, 0.018]} />
                <meshBasicMaterial color={hdr("#ffe6cc", 2)} transparent opacity={0.5 * prog(lf, 4, 5)} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
              </mesh>
            );
          })
        : null}
      <Particles t={t} count={220} spread={[18, 30, 18]} center={[0, camY + 4, 0]} size={0.06} color="#ffb070" intensity={1.8} opacity={0.6} drift={[0, -0.6 - (b > 4 ? (b - 4) * 3 : 0), 0]} />
    </>
  );
};

export const RocketText: React.FC<{ lf: number }> = ({ lf }) => (
  <AbsoluteFill>
    <div style={{ position: "absolute", top: 220, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <Pop lf={lf} at={0} out={3.85} from="zoom">
        <Head size={178}>IDEAS</Head>
      </Pop>
      <Pop lf={lf} at={1} out={3.85} from="zoom">
        <Head size={178} grad>
          BEYOND
        </Head>
      </Pop>
      <Pop lf={lf} at={2} out={3.85} from="zoom">
        <Head size={178}>LIMITS</Head>
      </Pop>
    </div>
    <div style={{ position: "absolute", top: 230, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <Pop lf={lf} at={4} out={7.8}>
        <Body size={48} weight={700} style={{ letterSpacing: "0.28em" }}>
          LET&apos;S LAUNCH YOUR
        </Body>
      </Pop>
      <Pop lf={lf} at={4.5} out={7.8} from="zoom">
        <Head size={150} style={{ marginTop: 10 }}>
          BUSINESS
        </Head>
      </Pop>
      <Pop lf={lf} at={5.2} out={7.8} from="zoom">
        <Head size={112} grad style={{ textAlign: "center" }}>
          TO THE NEXT
          <br />
          LEVEL
        </Head>
      </Pop>
    </div>
  </AbsoluteFill>
);
