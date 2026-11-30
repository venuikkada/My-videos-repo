import { AbsoluteFill } from "remotion";
import { Backdrop, CameraRig, Glow, Particles } from "../three/Primitives";
import { Glyph3D, GlossOrange, Icon3D } from "../three/Objects";
import { C } from "../theme";
import { beatPulse, FPS, pop } from "../timing";
import { Body, Brand, Pop } from "../ui/Kinetic";

const POINTS = ["Custom-made for you", "High quality work", "Fast delivery", "Affordable pricing", "Support after delivery", "Results-driven"];
const Y0 = 1.62;
const STEP = 0.8;
const BX = -1.86;

// Local beats 0-6 (global 80-86). Camera fixed so 3D badges line up with the HTML labels.
export const Why3D: React.FC<{ lf: number }> = ({ lf }) => {
  const t = lf / FPS;
  const kick = beatPulse(lf, 4, 5);
  return (
    <>
      <CameraRig pos={[0, 0, 11]} target={[0, 0, 0]} fov={45} />
      <Backdrop top="#0a0d1a" bottom="#040405" glow={C.orange} glowDir={[0.4, 0.1, -1]} glowPower={3} glowAmount={0.2} />
      <group position={[3.6, -1.4, -10]} rotation={[0.2, t * 0.35, 0.1]} scale={7.5}>
        <Glyph3D k="hash" depth={0.12} glow={0.02 + kick * 0.05} />
      </group>
      <Glow position={[2.5, -0.5, -6]} scale={14} color={C.orange} opacity={0.08} />
      {POINTS.map((_, i) => {
        const p = pop(lf, i, 0.55);
        if (p <= 0) return null;
        return (
          <group key={i} position={[BX, Y0 - i * STEP, 0]} scale={p} rotation={[0, (1 - Math.min(1, p)) * Math.PI * 1.5 + Math.sin(t * 2 + i) * 0.15, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.33, 0.33, 0.14, 48]} />
              <GlossOrange glow={0.08} />
            </mesh>
            <Icon3D name="mdiCheckBold" look="white" depth={0.1} scale={0.42} position={[0, 0, 0.1]} />
          </group>
        );
      })}
      <Particles t={t} count={160} spread={[14, 18, 10]} center={[0, 0, -3]} size={0.06} color="#ffa060" intensity={1.6} opacity={0.5} />
    </>
  );
};

export const WhyText: React.FC<{ lf: number }> = ({ lf }) => {
  // 11 units camera, fov 45 -> 210.7 px per world unit.
  const ppu = 1920 / (2 * 11 * Math.tan((22.5 * Math.PI) / 180));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 215, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Pop lf={lf} at={0} out={5.85}>
          <Body size={46} weight={700} style={{ letterSpacing: "0.35em", marginRight: "-0.35em" }}>
            WHY CHOOSE
          </Body>
        </Pop>
        <Pop lf={lf} at={0.25} out={5.85} from="zoom">
          <Brand size={96} style={{ marginTop: 14 }} />
        </Pop>
      </div>
      {POINTS.map((txt, i) => {
        const y = 960 - (Y0 - i * STEP) * ppu;
        return (
          <div key={txt} style={{ position: "absolute", top: y - 38, left: 540 + (BX + 0.55) * ppu, right: 60 }}>
            <Pop lf={lf} at={i + 0.08} out={5.85} from="left">
              <Body size={54} weight={700}>
                {txt}
              </Body>
            </Pop>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
