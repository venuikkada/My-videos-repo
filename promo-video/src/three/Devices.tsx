import * as THREE from "three";
import { RoundedBox } from "@react-three/drei";
import type { ThreeElements } from "@react-three/fiber";
import { roundedRectGeometry } from "./geo";

type G = ThreeElements["group"];

const ScreenMat: React.FC<{ tex: THREE.Texture; brightness?: number }> = ({ tex, brightness = 0.92 }) => (
  <meshBasicMaterial map={tex} color={new THREE.Color(brightness, brightness, brightness)} toneMapped={false} />
);

const Frame = ({ color = "#16181f" }: { color?: string }) => (
  <meshPhysicalMaterial color={color} metalness={0.85} roughness={0.28} clearcoat={0.6} clearcoatRoughness={0.2} />
);

/** Smartphone, 1 x 2.06 units, screen facing +z. */
export const Phone: React.FC<G & { tex: THREE.Texture; body?: string; brightness?: number }> = ({ tex, body = "#1a1c22", brightness, ...rest }) => (
  <group {...rest}>
    <RoundedBox args={[1.04, 2.12, 0.09]} radius={0.04} smoothness={6} position={[0, 0, -0.045]}>
      <Frame color={body} />
    </RoundedBox>
    <mesh geometry={roundedRectGeometry(0.96, 2.04, 0.1)} position={[0, 0, 0.002]}>
      <meshBasicMaterial color="#000" />
    </mesh>
    <mesh geometry={roundedRectGeometry(0.93, 2.015, 0.085)} position={[0, 0, 0.004]}>
      <ScreenMat tex={tex} brightness={brightness} />
    </mesh>
    <mesh position={[0, 0.94, 0.006]}>
      <capsuleGeometry args={[0.028, 0.13, 4, 12]} />
      <meshBasicMaterial color="#000" />
    </mesh>
  </group>
);

/** Laptop with open lid. Base depth along z, screen 3.2 x 2.0. */
export const Laptop: React.FC<G & { tex: THREE.Texture; open?: number; brightness?: number }> = ({ tex, open = 1, brightness, ...rest }) => {
  const lidAngle = -Math.PI / 2 + open * (Math.PI / 2 + 0.28);
  return (
    <group {...rest}>
      <RoundedBox args={[3.4, 0.1, 2.2]} radius={0.04} smoothness={4} position={[0, -0.05, 1.1]}>
        <meshPhysicalMaterial color="#c9ccd3" metalness={0.9} roughness={0.3} />
      </RoundedBox>
      <mesh position={[0, 0.002, 0.95]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.0, 1.15]} />
        <meshStandardMaterial color="#202228" roughness={0.6} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.002, 1.85]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.1, 0.5]} />
        <meshStandardMaterial color="#b3b6bd" roughness={0.35} metalness={0.8} />
      </mesh>
      <group rotation={[-lidAngle, 0, 0]}>
        <RoundedBox args={[3.4, 2.15, 0.07]} radius={0.035} smoothness={4} position={[0, 1.075, -0.035]}>
          <meshPhysicalMaterial color="#c9ccd3" metalness={0.9} roughness={0.3} />
        </RoundedBox>
        <mesh geometry={roundedRectGeometry(3.28, 2.04, 0.05)} position={[0, 1.08, 0.001]}>
          <meshBasicMaterial color="#000" />
        </mesh>
        <mesh geometry={roundedRectGeometry(3.12, 1.95, 0.02)} position={[0, 1.08, 0.003]}>
          <ScreenMat tex={tex} brightness={brightness} />
        </mesh>
      </group>
    </group>
  );
};

/** Desktop monitor 3.6 x 2.1 with stand. */
export const Monitor: React.FC<G & { tex: THREE.Texture; brightness?: number }> = ({ tex, brightness, ...rest }) => (
  <group {...rest}>
    <RoundedBox args={[3.7, 2.18, 0.1]} radius={0.05} smoothness={4} position={[0, 0, -0.05]}>
      <Frame color="#14161c" />
    </RoundedBox>
    <mesh geometry={roundedRectGeometry(3.56, 2.0, 0.03)} position={[0, 0.02, 0.003]}>
      <ScreenMat tex={tex} brightness={brightness} />
    </mesh>
    <mesh position={[0, -1.45, -0.25]}>
      <boxGeometry args={[0.22, 0.9, 0.08]} />
      <meshPhysicalMaterial color="#b9bcc4" metalness={0.95} roughness={0.25} />
    </mesh>
    <RoundedBox args={[1.4, 0.06, 0.7]} radius={0.03} position={[0, -1.9, -0.15]}>
      <meshPhysicalMaterial color="#b9bcc4" metalness={0.95} roughness={0.25} />
    </RoundedBox>
  </group>
);

/** Square social post card. */
export const PostCard: React.FC<G & { tex: THREE.Texture }> = ({ tex, ...rest }) => (
  <group {...rest}>
    <RoundedBox args={[1.6, 1.6, 0.05]} radius={0.04} position={[0, 0, -0.026]}>
      <meshPhysicalMaterial color="#ffffff" roughness={0.3} clearcoat={1} />
    </RoundedBox>
    <mesh geometry={roundedRectGeometry(1.5, 1.5, 0.06)} position={[0, 0, 0.001]}>
      <ScreenMat tex={tex} brightness={0.95} />
    </mesh>
  </group>
);
