import * as THREE from "three";
import { useMemo } from "react";
import type { ThreeElements } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { glyphGeometry, iconGeometry, IconName } from "./geo";
import { rand } from "../timing";

type G = ThreeElements["group"];

export const hdr = (hex: string, k: number) => new THREE.Color(hex).multiplyScalar(k);

export const GlossOrange: React.FC<{ glow?: number; color?: string }> = ({ glow = 0, color = "#ff5a1f" }) => (
  <meshPhysicalMaterial color={color} roughness={0.2} metalness={0.15} clearcoat={1} clearcoatRoughness={0.06} emissive={color} emissiveIntensity={glow} />
);
export const GlossWhite: React.FC<{ glow?: number }> = ({ glow = 0 }) => (
  <meshPhysicalMaterial color="#f4f1ed" roughness={0.22} metalness={0.05} clearcoat={1} clearcoatRoughness={0.05} emissive="#ffffff" emissiveIntensity={glow} />
);
export const Chrome: React.FC<{ color?: string }> = ({ color = "#e6e8ee" }) => <meshStandardMaterial color={color} metalness={1} roughness={0.12} />;

/** Extruded icon with a material chosen by `look`. */
export const Icon3D: React.FC<G & { name: IconName; look?: "orange" | "white" | "chrome" | "gold" | "green" | "red" | "glow"; depth?: number; glow?: number }> = ({
  name,
  look = "orange",
  depth = 0.18,
  glow = 0,
  ...rest
}) => {
  const geo = iconGeometry(name, depth);
  return (
    <group {...rest}>
      <mesh geometry={geo}>
        {look === "orange" ? <GlossOrange glow={glow} /> : null}
        {look === "white" ? <GlossWhite glow={glow} /> : null}
        {look === "chrome" ? <Chrome /> : null}
        {look === "gold" ? <meshStandardMaterial color="#ffb01f" metalness={1} roughness={0.2} emissive="#ff8a00" emissiveIntensity={glow} /> : null}
        {look === "green" ? <meshPhysicalMaterial color="#25d366" roughness={0.2} clearcoat={1} emissive="#25d366" emissiveIntensity={glow} /> : null}
        {look === "red" ? <meshPhysicalMaterial color="#ff2d55" roughness={0.2} clearcoat={1} emissive="#ff2d55" emissiveIntensity={glow} /> : null}
        {look === "glow" ? <meshBasicMaterial color={hdr("#ff8a3d", 3)} toneMapped={false} /> : null}
      </mesh>
    </group>
  );
};

/** Brand logo in 3D: orange "#" + white "wood". Width ~4.6 units. */
export const Logo3D: React.FC<G & { glow?: number; hashSpin?: number; woodColor?: "white" | "dark" }> = ({ glow = 0, hashSpin = 0, woodColor = "white", ...rest }) => {
  const hash = glyphGeometry("hash", 0.34, 0.03);
  const wood = glyphGeometry("wood", 0.3, 0.025);
  return (
    <group {...rest}>
      <group position={[-1.88, 0, 0]} rotation={[0, hashSpin, 0]} scale={1.18}>
        <mesh geometry={hash}>
          <GlossOrange glow={0.22 + glow} />
        </mesh>
      </group>
      <mesh geometry={wood} position={[0.55, -0.01, 0]}>
        {woodColor === "white" ? <GlossWhite glow={0.12 + glow * 0.3} /> : <meshPhysicalMaterial color="#15161b" roughness={0.25} clearcoat={1} />}
      </mesh>
    </group>
  );
};

/** Extruded glyph helper ("MORE", "AI", "</>", "₹", "#"). */
export const Glyph3D: React.FC<G & { k: "hash" | "wood" | "more" | "ai" | "code" | "rupee"; look?: "orange" | "white" | "gold"; depth?: number; glow?: number }> = ({
  k,
  look = "orange",
  depth = 0.3,
  glow = 0,
  ...rest
}) => (
  <group {...rest}>
    <mesh geometry={glyphGeometry(k, depth, 0.025)}>
      {look === "orange" ? <GlossOrange glow={glow} /> : null}
      {look === "white" ? <GlossWhite glow={glow} /> : null}
      {look === "gold" ? <meshStandardMaterial color="#ffc23a" metalness={1} roughness={0.18} /> : null}
    </mesh>
  </group>
);

/** Stylised rocket, ~2.6 units tall, nose up. `thrust` 0..1 controls flame. */
export const Rocket: React.FC<G & { thrust?: number; t?: number }> = ({ thrust = 0, t = 0, ...rest }) => {
  const body = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    const prof = [
      [0.0, -1.0], [0.3, -1.0], [0.36, -0.8], [0.4, -0.4], [0.41, 0.0], [0.39, 0.35], [0.33, 0.7], [0.22, 1.0], [0.1, 1.22], [0.0, 1.3],
    ];
    for (const [x, y] of prof) pts.push(new THREE.Vector2(x, y));
    const curve = new THREE.SplineCurve(pts);
    return new THREE.LatheGeometry(curve.getPoints(40), 48);
  }, []);
  const fin = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(0.42, -0.42);
    s.quadraticCurveTo(0.5, -0.62, 0.42, -0.7);
    s.lineTo(0, -0.55);
    s.lineTo(0, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2 });
    g.translate(0, 0, -0.03);
    return g;
  }, []);
  const flick = 0.85 + 0.15 * Math.sin(t * 61) * Math.sin(t * 37 + 1.3);
  const fl = thrust * flick;
  return (
    <group {...rest}>
      <mesh geometry={body}>
        <GlossWhite />
      </mesh>
      <mesh position={[0, 0.62, 0]}>
        <cylinderGeometry args={[0.355, 0.375, 0.12, 48]} />
        <GlossOrange />
      </mesh>
      <group position={[0, 0.25, 0.37]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.15, 0.035, 16, 40]} />
          <Chrome />
        </mesh>
        <mesh position={[0, 0, -0.02]}>
          <sphereGeometry args={[0.14, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshPhysicalMaterial color="#1b2b4a" roughness={0.05} metalness={0.2} clearcoat={1} emissive="#4a7dff" emissiveIntensity={0.25} />
        </mesh>
      </group>
      {[0, 1, 2].map((i) => (
        <group key={i} rotation={[0, (i * Math.PI * 2) / 3 + Math.PI / 6, 0]}>
          <mesh geometry={fin} position={[0.33, -0.45, 0]}>
            <GlossOrange />
          </mesh>
        </group>
      ))}
      <mesh position={[0, -1.08, 0]}>
        <cylinderGeometry args={[0.24, 0.3, 0.18, 32]} />
        <meshStandardMaterial color="#2a2c33" metalness={0.9} roughness={0.35} />
      </mesh>
      {fl > 0.01 ? (
        <group position={[0, -1.17, 0]}>
          <mesh position={[0, -0.75 * fl, 0]} rotation={[Math.PI, 0, 0]} scale={[1, fl, 1]}>
            <coneGeometry args={[0.27, 1.5, 32, 1, true]} />
            <meshBasicMaterial color={hdr("#ff6a1f", 3.2)} transparent opacity={0.85} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, -0.45 * fl, 0]} rotation={[Math.PI, 0, 0]} scale={[1, fl, 1]}>
            <coneGeometry args={[0.15, 0.9, 32, 1, true]} />
            <meshBasicMaterial color={hdr("#fff2c2", 4)} transparent opacity={0.95} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ) : null}
    </group>
  );
};

/** Glass light bulb with glowing filament. `on` 0..1 */
export const Bulb: React.FC<G & { on?: number }> = ({ on = 1, ...rest }) => {
  const glass = useMemo(() => {
    const pts: THREE.Vector2[] = [new THREE.Vector2(0.34, -0.55), new THREE.Vector2(0.38, -0.32)];
    for (let i = 0; i <= 32; i++) {
      const a = (-50 + (i / 32) * 140) * (Math.PI / 180);
      pts.push(new THREE.Vector2(Math.max(0.0001, Math.cos(a) * 0.8), 0.6 + Math.sin(a) * 0.8));
    }
    return new THREE.LatheGeometry(pts, 48);
  }, []);
  const fil = useMemo(() => {
    const pts = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      pts.push(new THREE.Vector3(Math.sin(u * Math.PI * 6) * 0.12 + (u - 0.5) * 0.5, 0.55 + Math.sin(u * Math.PI) * 0.25, Math.cos(u * Math.PI * 6) * 0.12));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.018, 8, false);
  }, []);
  return (
    <group {...rest}>
      <mesh geometry={glass}>
        <meshPhysicalMaterial color="#ffffff" roughness={0.04} metalness={0} transparent opacity={0.22} clearcoat={1} side={THREE.DoubleSide} depthWrite={false} emissive="#ff9a3c" emissiveIntensity={on * 0.25} />
      </mesh>
      <mesh geometry={fil}>
        <meshBasicMaterial color={hdr("#ffcf6a", 0.4 + on * 6)} toneMapped={false} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[0, -0.62 - i * 0.12, 0]}>
          <torusGeometry args={[0.33 - i * 0.015, 0.05, 12, 40]} />
          <Chrome color="#c7c9cf" />
        </mesh>
      ))}
      <mesh position={[0, -1.12, 0]}>
        <sphereGeometry args={[0.18, 24, 12]} />
        <meshStandardMaterial color="#2b2d33" metalness={0.8} roughness={0.4} />
      </mesh>
    </group>
  );
};

/** Gold coin with ₹ on both faces. */
export const Coin: React.FC<G> = (props) => (
  <group {...props}>
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.6, 0.6, 0.12, 48]} />
      <meshPhysicalMaterial color="#ffb52e" metalness={0.55} roughness={0.25} clearcoat={1} emissive="#ff9a1a" emissiveIntensity={0.25} />
    </mesh>
    <mesh geometry={glyphGeometry("rupee", 0.05, 0.01)} position={[0, 0, 0.07]} scale={1.1}>
      <meshStandardMaterial color="#ffe19a" metalness={0.5} roughness={0.2} emissive="#ffc25a" emissiveIntensity={0.3} />
    </mesh>
    <mesh geometry={glyphGeometry("rupee", 0.05, 0.01)} position={[0, 0, -0.07]} rotation={[0, Math.PI, 0]} scale={1.1}>
      <meshStandardMaterial color="#ffe19a" metalness={0.5} roughness={0.2} emissive="#ffc25a" emissiveIntensity={0.3} />
    </mesh>
  </group>
);

/** "AI" processor chip. */
export const Chip: React.FC<G & { glow?: number }> = ({ glow = 0.6, ...rest }) => (
  <group {...rest}>
    <RoundedBox args={[1.6, 1.6, 0.22]} radius={0.08} smoothness={4}>
      <meshPhysicalMaterial color="#17191f" metalness={0.6} roughness={0.3} clearcoat={1} />
    </RoundedBox>
    {[-0.6, -0.3, 0, 0.3, 0.6].flatMap((v) =>
      [0, 1, 2, 3].map((side) => {
        const a = (side * Math.PI) / 2;
        const x = Math.cos(a) * 0.95 - Math.sin(a) * v;
        const y = Math.sin(a) * 0.95 + Math.cos(a) * v;
        return (
          <mesh key={`p${v}-${side}`} position={[x, y, 0]} rotation={[0, 0, a]}>
            <boxGeometry args={[0.32, 0.08, 0.06]} />
            <meshStandardMaterial color="#d9a441" metalness={1} roughness={0.25} />
          </mesh>
        );
      }),
    )}
    <mesh geometry={glyphGeometry("ai", 0.08, 0.01)} position={[0, 0, 0.14]} scale={1.05}>
      <meshStandardMaterial color="#ff6a1f" emissive="#ff5a1f" emissiveIntensity={glow * 2} metalness={0.2} roughness={0.3} toneMapped={false} />
    </mesh>
  </group>
);

/** A building with lit windows (procedural texture). h = height */
const windowTex = (seed: number) => {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 128;
  const g = c.getContext("2d")!;
  g.fillStyle = "#000";
  g.fillRect(0, 0, 64, 128);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 6; x++) {
      const r = rand(seed * 100 + y * 7 + x);
      if (r > 0.42) {
        g.fillStyle = r > 0.85 ? "#ffd9a0" : r > 0.6 ? "#ff9a4a" : "#6b3a1c";
        g.fillRect(4 + x * 10, 4 + y * 8, 6, 4);
      }
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.NearestFilter;
  return t;
};
const texCache = new Map<number, THREE.Texture>();
export const Building: React.FC<G & { h: number; w?: number; seed?: number; lit?: number }> = ({ h, w = 1.2, seed = 1, lit = 1, ...rest }) => {
  let tex = texCache.get(seed);
  if (!tex) {
    tex = windowTex(seed);
    texCache.set(seed, tex);
  }
  tex.repeat.set(1, Math.max(0.2, h / 2.2));
  return (
    <group {...rest}>
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={[w, h, w]} />
        <meshStandardMaterial color="#1a1c24" metalness={0.4} roughness={0.5} emissiveMap={tex} emissive={hdr("#ffffff", 1.6 * lit)} />
      </mesh>
      <mesh position={[0, h + 0.03, 0]}>
        <boxGeometry args={[w + 0.06, 0.06, w + 0.06]} />
        <meshBasicMaterial color={hdr("#ff6a1f", 2.5 * lit)} toneMapped={false} />
      </mesh>
    </group>
  );
};
