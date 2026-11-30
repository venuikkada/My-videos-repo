import { AbsoluteFill } from "remotion";
import * as THREE from "three";
import * as mdi from "@mdi/js";
import { Backdrop, CameraRig, Glow, Particles, Shockwave } from "../three/Primitives";
import { Logo3D, Rocket } from "../three/Objects";
import { C, F } from "../theme";
import { beatPulse, fb, FPS, pop } from "../timing";
import { Body, Hand, Head, Pop } from "../ui/Kinetic";
import { Burst } from "./Logo";

const LOGO_Y = 2.75;
const orbit = (th: number): THREE.Vector3 => new THREE.Vector3(Math.cos(th) * 3.1, LOGO_Y - 0.1 + Math.sin(th) * 0.55, Math.sin(th) * 1.6);

// Local beats 0-12.2 (global 86-98.2). The song's last hit lands at local beat 10.
export const Cta3D: React.FC<{ lf: number }> = ({ lf }) => {
  const b = fb(lf);
  const t = lf / FPS;
  const p = pop(lf, 0, 0.7);
  const last = b >= 10 ? Math.exp(-(b - 10) * 2.5) : 0;
  const pulse = b < 10 ? beatPulse(lf, 4, 4) : 0;
  const th = t * 1.9 + 0.6;
  const pos = orbit(th);
  const tan = orbit(th + 0.01).sub(pos).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan);
  return (
    <>
      <CameraRig pos={[Math.sin(t * 0.5) * 0.3, 0, 12 - b * 0.06]} target={[0, 0, 0]} fov={45} />
      <Backdrop top="#0b0d19" bottom="#030304" glow={C.orange} glowDir={[0, 0.3, -1]} glowPower={4} glowAmount={0.12 + pulse * 0.06 + last * 0.2} />
      <Glow position={[0, LOGO_Y, -2.5]} scale={8 + pulse * 2} color={C.orange} opacity={0.16 + last * 0.3} />
      <group position={[0, LOGO_Y, 0]} scale={0.82 * p * (1 + last * 0.08)} rotation={[-0.05, Math.sin(t * 1.1) * 0.16, 0]}>
        <Logo3D glow={0.02 + pulse * 0.1 + last * 0.45} />
      </group>
      <group position={pos} quaternion={q} scale={0.32 * pop(lf, 0.6, 0.6)}>
        <Rocket thrust={0.9} t={t} />
      </group>
      {Array.from({ length: 22 }).map((_, i) => {
        const pp = orbit(th - 0.06 * (i + 1));
        return <Glow key={i} position={[pp.x, pp.y, pp.z]} scale={0.55 - i * 0.02} color="#ffb070" intensity={2} opacity={(1 - i / 22) * 0.7 * pop(lf, 0.6, 0.6)} />;
      })}
      <Shockwave p={b / 1.4} maxScale={9} position={[0, LOGO_Y, 0.3]} />
      <Shockwave p={(b - 10) / 1.5} maxScale={11} position={[0, LOGO_Y, 0.3]} color={C.gold} />
      <Burst age={t} center={[0, LOGO_Y, -0.8]} count={60} speed={14} />
      <Particles t={t} count={260} spread={[16, 22, 12]} center={[0, 0, -3]} size={0.06} color="#ff9a55" intensity={2} opacity={0.6} drift={[0, 0.35, 0]} />
    </>
  );
};

const Ico: React.FC<{ d: string; size?: number; color?: string }> = ({ d, size = 44, color = C.white }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} style={{ flex: "none" }}>
    <path d={d} fill={color} />
  </svg>
);

export const CtaText: React.FC<{ lf: number }> = ({ lf }) => {
  const b = fb(lf);
  const last = b >= 10 ? Math.exp(-(b - 10) * 2.5) : 0;
  const rows: [string, string][] = [
    [mdi.mdiInstagram, "@venu.brushwood"],
    [mdi.mdiYoutube, "Venu Brushwood"],
    [mdi.mdiEmail, "venu.brushwood@gmail.com"],
    [mdi.mdiMapMarker, "Hyderabad, Telangana, India"],
  ];
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 505, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Pop lf={lf} at={0.35}>
          <Body size={54} weight={700} color={C.orange2} style={{ letterSpacing: "0.55em", marginRight: "-0.55em" }}>
            solutions
          </Body>
        </Pop>
        <Pop lf={lf} at={0.7}>
          <Body size={28} weight={600} style={{ letterSpacing: "0.38em", marginRight: "-0.38em", marginTop: 16, color: "#e6e6ea" }}>
            IDEAS BEYOND LIMITS
          </Body>
        </Pop>
        <Pop lf={lf} at={1.5} from="left">
          <Hand size={78} rotate={-4} color={C.white} style={{ marginTop: 56 }}>
            Let&apos;s digitize your business
          </Hand>
        </Pop>
        <Pop lf={lf} at={2.3} from="zoom">
          <Head size={150} grad style={{ marginTop: 6 }}>
            TODAY!
          </Head>
        </Pop>
        <Pop lf={lf} at={3.2} from="up">
          <div
            style={{
              marginTop: 36,
              display: "flex",
              alignItems: "center",
              gap: 30,
              padding: "26px 46px 26px 30px",
              borderRadius: 999,
              background: "linear-gradient(135deg, rgba(255,255,255,0.12), rgba(255,255,255,0.04))",
              border: `3px solid rgba(255,122,24,${0.55 + last * 0.45})`,
              boxShadow: `0 20px 60px rgba(0,0,0,0.5), 0 0 ${40 + last * 80}px rgba(255,90,31,${0.35 + last * 0.5})`,
              scale: `${1 + last * 0.05}`,
            }}
          >
            <div style={{ width: 118, height: 118, borderRadius: 999, background: C.green, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 40px rgba(37,211,102,0.55)" }}>
              <Ico d={mdi.mdiWhatsapp} size={78} />
            </div>
            <div>
              <Body size={30} weight={600} color="#cfd2da" style={{ letterSpacing: "0.12em" }}>
                WHATSAPP / CALL
              </Body>
              <div style={{ fontFamily: F.head, fontWeight: 900, fontSize: 96, color: C.white, lineHeight: 1, letterSpacing: "0.01em" }}>96401 17138</div>
            </div>
          </div>
        </Pop>
        <Pop lf={lf} at={4}>
          <Body size={46} weight={700} style={{ marginTop: 26 }}>
            Venu Brushwood
          </Body>
        </Pop>
        <div style={{ marginTop: 22, display: "flex", flexDirection: "column", gap: 12, alignItems: "flex-start" }}>
          {rows.map(([d, label], i) => (
            <Pop key={label} lf={lf} at={4.6 + i * 0.4} from="left">
              <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                <Ico d={d} size={42} color={C.orange2} />
                <Body size={36} weight={600} color="#ececf0">
                  {label}
                </Body>
              </div>
            </Pop>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
