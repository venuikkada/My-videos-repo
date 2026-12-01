import { AbsoluteFill } from "remotion";
import * as THREE from "three";
import { useMemo } from "react";
import { RoundedBox } from "@react-three/drei";
import { Backdrop, CameraRig, Glow, Particles } from "../three/Primitives";
import { Laptop, Monitor, Phone, PostCard } from "../three/Devices";
import { Chip, Coin, Glyph3D, GlossOrange, hdr, Icon3D } from "../three/Objects";
import { IconName } from "../three/geo";
import { C } from "../theme";
import { beatPulse, easeInOut, fb, FPS, lerp, prog } from "../timing";
import { Body, Head, Pop, Scrim } from "../ui/Kinetic";
import { add, shake, Textures } from "./common";

// Local beats 0-20 (global 36-56): 10 services, 2 beats each, on a vertical helix.
const R = 7;
const STEP_A = 0.95;
const STEP_Y = 3.4;
const N = 10;

export const SERVICES = [
  ["BUSINESS", "WEBSITES", "Get found. Get enquiries 24/7."],
  ["MOBILE", "APPS", "Android & iOS apps for your customers."],
  ["E-COMMERCE", "STORES", "Sell your products online, day & night."],
  ["BILLING, CRM", "& ERP TOOLS", "Manage stock, invoices & customers."],
  ["WEB APPS &", "SOFTWARE", "Custom-built for the way you work."],
  ["AI SOLUTIONS", "& AUTOMATION", "Auto-replies, bookings & more."],
  ["LOGO &", "BRANDING", "A brand people remember."],
  ["SOCIAL MEDIA", "CREATIVES", "Posts, reels, banners & flyers."],
  ["MOTION GRAPHICS", "VIDEOS", "Ads & explainers that sell."],
  ["DIGITAL", "MARKETING", "More leads. More customers."],
];

const stationPos = (i: number): [number, number, number] => {
  const a = i * STEP_A;
  return [R * Math.sin(a), -i * STEP_Y, R * Math.cos(a)];
};

/** Continuous station index for the camera: lands on station k exactly at beat 2k. */
const camS = (b: number) => {
  if (b < 0.6) return lerp(-0.25, 0, easeInOut(Math.max(0, b) / 0.6));
  const k = Math.floor((b + 0.45) / 2);
  if (k <= 0) return 0;
  const t0 = 2 * k - 0.45;
  return k - 1 + easeInOut(Math.min(1, Math.max(0, (b - t0) / 0.45)));
};

const AppTile: React.FC<{ icon: IconName; position: [number, number, number]; rot?: number }> = ({ icon, position, rot = 0 }) => (
  <group position={position} rotation={[0, rot, 0]}>
    <RoundedBox args={[0.6, 0.6, 0.16]} radius={0.12} smoothness={4}>
      <GlossOrange />
    </RoundedBox>
    <Icon3D name={icon} look="white" depth={0.08} scale={0.38} position={[0, 0, 0.1]} />
  </group>
);

const Station: React.FC<{ i: number; tex: Textures; t: number }> = ({ i, tex, t }) => {
  const bob = Math.sin(t * 1.4 + i) * 0.08;
  switch (i) {
    case 0:
      return <Laptop tex={tex.site} position={[0, -0.9 + bob, -0.6]} rotation={[0.08, -0.18, 0]} scale={0.95} />;
    case 1:
      return (
        <group position={[0, bob, 0]}>
          <Phone tex={tex.app} scale={1.45} rotation={[0.05, -0.25, 0]} />
          <AppTile icon="mdiCartOutline" position={[-1.35, 0.9, 0.3]} rot={0.3 + t * 0.4} />
          <AppTile icon="mdiCalendarCheck" position={[1.35, 0.4, 0.4]} rot={-0.3 - t * 0.4} />
          <AppTile icon="mdiBellRing" position={[-1.2, -0.9, 0.5]} rot={t * 0.5} />
        </group>
      );
    case 2:
      return (
        <group position={[0, bob, 0]}>
          <Phone tex={tex.shop} scale={1.4} position={[-0.35, 0, 0]} rotation={[0.04, 0.2, 0]} />
          <Icon3D name="mdiCart" scale={1.1} position={[1.25, 0.75, 0.6]} rotation={[0.2, -0.4 + Math.sin(t) * 0.3, 0]} />
          <Coin position={[1.2, -0.75, 0.6]} rotation={[0, t * 2.2, 0]} scale={0.75} />
        </group>
      );
    case 3:
      return (
        <group position={[0, bob, 0]}>
          <Monitor tex={tex.dash} scale={0.8} position={[0, 0.15, -0.4]} rotation={[0, -0.12, 0]} />
          <Icon3D name="mdiReceiptText" look="white" scale={0.9} position={[-1.45, -1.0, 0.6]} rotation={[0, 0.5, 0.1]} />
          <Icon3D name="mdiCog" look="chrome" scale={0.85} position={[1.45, -1.05, 0.6]} rotation={[0, 0, t * 1.5]} />
        </group>
      );
    case 4:
      return (
        <group position={[0, bob, 0]}>
          {[-1, 1].map((s) => (
            <RoundedBox key={s} args={[1.6, 2.1, 0.06]} radius={0.06} position={[s * 0.85, s * 0.2, -0.9]} rotation={[0, -s * 0.35, 0]}>
              <meshPhysicalMaterial color="#20232c" transparent opacity={0.7} roughness={0.1} clearcoat={1} emissive={C.orange} emissiveIntensity={0.05} />
            </RoundedBox>
          ))}
          <Glyph3D k="code" scale={2.0} rotation={[0, Math.sin(t * 0.9) * 0.35, 0]} glow={0.06} />
          <Icon3D name="mdiCog" look="chrome" scale={0.6} position={[1.25, 1.05, 0.4]} rotation={[0, 0, -t * 1.5]} />
        </group>
      );
    case 5:
      return (
        <group position={[0, bob, 0]}>
          <Phone tex={tex.ai} scale={1.25} position={[0.65, 0.1, -0.5]} rotation={[0.03, -0.3, 0]} />
          <Chip scale={0.75} position={[-0.9, -0.5, 0.5]} rotation={[0.25, 0.5 + Math.sin(t) * 0.2, 0.1]} />
        </group>
      );
    case 6:
      return (
        <group position={[0, bob, 0]}>
          {["#ff3d00", "#ff7a18", "#ffc94a", "#f4f1ed", "#1d1f27"].map((c, k) => (
            <RoundedBox key={c} args={[0.55, 1.9, 0.05]} radius={0.05} position={[-0.6, -0.4, -0.3 - k * 0.07]} rotation={[0, 0, 0.6 - k * 0.32]}>
              <meshPhysicalMaterial color={c} roughness={0.25} clearcoat={1} />
            </RoundedBox>
          ))}
          <Icon3D name="mdiFountainPenTip" scale={1.6} position={[0.75, 0.35, 0.4]} rotation={[0, Math.sin(t) * 0.4, -0.3]} />
          <Glyph3D k="hash" scale={0.9} position={[-0.9, 1.05, 0.3]} rotation={[0, t * 0.9, 0]} />
        </group>
      );
    case 7:
      return (
        <group position={[0, bob, 0]}>
          <PostCard tex={tex.post} scale={1.5} rotation={[0.05, -0.2, 0.04]} />
          {[0, 1, 2].map((k) => {
            const y = ((t * 0.9 + k * 0.7) % 2.1) - 0.6;
            return <Icon3D key={k} name="mdiHeart" look="red" scale={0.55 - k * 0.08} position={[1.35 - k * 0.15, y, 0.6 + k * 0.1]} rotation={[0, Math.sin(t * 2 + k), 0]} />;
          })}
          <Icon3D name="mdiThumbUp" look="white" scale={0.55} position={[-1.35, -0.9, 0.6]} rotation={[0, Math.sin(t * 1.5) * 0.5, 0]} />
        </group>
      );
    case 8:
      return (
        <group position={[0, bob, 0]}>
          <Monitor tex={tex.video} scale={0.8} position={[0, 0.2, -0.5]} rotation={[0, 0.12, 0]} />
          <Icon3D name="mdiPlayCircle" scale={1.15} position={[1.1, -0.95, 0.6]} rotation={[0, -0.3 + Math.sin(t) * 0.3, 0]} glow={0.1} />
        </group>
      );
    default:
      return (
        <group position={[0, bob, 0]}>
          <Icon3D name="mdiBullhorn" scale={2.0} position={[-0.25, 0.15, 0]} rotation={[0, -0.35 + Math.sin(t * 0.8) * 0.2, 0.15]} />
          <Icon3D name="mdiTarget" look="white" scale={0.8} position={[1.3, 1.1, 0.3]} rotation={[0, Math.sin(t) * 0.4, 0]} />
          <Icon3D name="mdiTrendingUp" look="gold" scale={0.9} position={[1.2, -1.05, 0.4]} glow={0.2} />
        </group>
      );
  }
};

export const Services3D: React.FC<{ lf: number; tex: Textures }> = ({ lf, tex }) => {
  const b = fb(lf);
  const t = lf / FPS;
  const s = camS(b);
  const a = s * STEP_A;
  const y = -s * STEP_Y;
  const pulse = beatPulse(lf, 1, 6);
  const camR = R + 7.6;
  const camPos: [number, number, number] = [camR * Math.sin(a), y + 1.2, camR * Math.cos(a)];
  const tgt: [number, number, number] = [R * Math.sin(a), y + 0.75, R * Math.cos(a)];
  const helix = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let k = -1; k <= N; k += 0.1) {
      const aa = k * STEP_A;
      pts.push(new THREE.Vector3((R - 1.6) * Math.sin(aa), -k * STEP_Y - 1.9, (R - 1.6) * Math.cos(aa)));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 900, 0.05, 8, false);
  }, []);
  const cur = Math.round(s);
  return (
    <>
      <CameraRig pos={add(camPos, shake(lf, pulse * 0.025))} target={tgt} fov={46} />
      <Backdrop top="#0a0d19" bottom="#040405" glow={C.orange} glowDir={[0, 0, -1]} glowPower={2} glowAmount={0.06} />
      <mesh position={[0, -15, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 70, 16, 1, true]} />
        <meshBasicMaterial color={hdr(C.orange2, 1.6 + pulse * 0.8)} toneMapped={false} />
      </mesh>
      <mesh geometry={helix}>
        <meshBasicMaterial color={hdr(C.orange, 1.8)} toneMapped={false} />
      </mesh>
      {Array.from({ length: N }).map((_, i) => {
        const p = stationPos(i);
        const isCur = i === cur;
        const sc = isCur ? 1 + pulse * 0.03 : 0.92;
        return (
          <group key={i} position={p} rotation={[0, i * STEP_A, 0]}>
            <group scale={sc}>
              <Station i={i} tex={tex} t={t} />
            </group>
            <Glow position={[0, 0, -1.4]} scale={5.5} color={C.orange} opacity={isCur ? 0.16 : 0.05} />
            <mesh position={[0, -2.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[1.55, 1.62, 64]} />
              <meshBasicMaterial color={hdr(C.orange2, isCur ? 2.5 : 0.8)} toneMapped={false} side={THREE.DoubleSide} />
            </mesh>
          </group>
        );
      })}
      <Particles t={t} count={320} spread={[26, 46, 26]} center={[0, -16, 0]} size={0.07} color="#ff9a55" intensity={1.8} opacity={0.55} drift={[0, 0.5, 0]} />
    </>
  );
};

export const ServicesText: React.FC<{ lf: number }> = ({ lf }) => (
  <AbsoluteFill>
    <Scrim height={760} strength={0.82} />
    {SERVICES.map(([l1, l2, sub], i) => {
      const at = 2 * i;
      const out = 2 * i + 1.82;
      const long = Math.max(l1.length, l2.length);
      const size = long > 12 ? 92 : long > 9 ? 106 : 122;
      return (
        <div key={i} style={{ position: "absolute", top: 210, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Pop lf={lf} at={at} out={out}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
              <span style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 64, color: "transparent", WebkitTextStroke: `3px ${C.orange2}` }}>{String(i + 1).padStart(2, "0")}</span>
              <Body size={34} weight={700} color="#d8d8de" style={{ letterSpacing: "0.3em" }}>
                WE BUILD
              </Body>
            </div>
          </Pop>
          <Pop lf={lf} at={at + 0.05} out={out} from="zoom">
            <Head size={size} style={{ textAlign: "center", marginTop: 8 }}>
              {l1}
            </Head>
          </Pop>
          <Pop lf={lf} at={at + 0.15} out={out} from="zoom">
            <Head size={size} grad style={{ textAlign: "center" }}>
              {l2}
            </Head>
          </Pop>
          <Pop lf={lf} at={at + 0.45} out={out}>
            <Body size={42} weight={600} style={{ marginTop: 16 }}>
              {sub}
            </Body>
          </Pop>
        </div>
      );
    })}
  </AbsoluteFill>
);
export const _p = prog;
