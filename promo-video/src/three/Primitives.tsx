import * as THREE from "three";
import { useLayoutEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { rand } from "../timing";

/** Sets the camera each frame (deterministic, no useFrame). */
export const CameraRig: React.FC<{
  pos: [number, number, number];
  target: [number, number, number];
  fov?: number;
  roll?: number;
}> = ({ pos, target, fov = 40, roll = 0 }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(pos[0], pos[1], pos[2]);
    camera.up.set(Math.sin(roll), Math.cos(roll), 0);
    camera.lookAt(target[0], target[1], target[2]);
    if (camera.fov !== fov) {
      camera.fov = fov;
    }
    camera.near = 0.05;
    camera.far = 400;
    camera.updateProjectionMatrix();
  });
  return null;
};

/** Big inside-out sphere with a vertical gradient and a soft glow spot. */
export const Backdrop: React.FC<{
  top: string;
  bottom: string;
  glow: string;
  glowDir?: [number, number, number];
  glowPower?: number;
  glowAmount?: number;
}> = ({ top, bottom, glow, glowDir = [0, 0.2, -1], glowPower = 6, glowAmount = 1 }) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uTop: { value: new THREE.Color() },
          uBottom: { value: new THREE.Color() },
          uGlow: { value: new THREE.Color() },
          uDir: { value: new THREE.Vector3() },
          uPow: { value: 6 },
          uAmt: { value: 1 },
        },
        vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `uniform vec3 uTop; uniform vec3 uBottom; uniform vec3 uGlow; uniform vec3 uDir; uniform float uPow; uniform float uAmt; varying vec3 vDir;
          void main(){ float h = smoothstep(-0.6, 0.8, vDir.y); vec3 c = mix(uBottom, uTop, h);
          float g = pow(max(dot(normalize(vDir), normalize(uDir)), 0.0), uPow * 1.6); c += uGlow * g * uAmt * 0.28; gl_FragColor = vec4(c,1.0); }`,
      }),
    [],
  );
  mat.uniforms.uTop.value.set(top);
  mat.uniforms.uBottom.value.set(bottom);
  mat.uniforms.uGlow.value.set(glow);
  mat.uniforms.uDir.value.set(...glowDir);
  mat.uniforms.uPow.value = glowPower;
  mat.uniforms.uAmt.value = glowAmount;
  return (
    <mesh material={mat} renderOrder={-10}>
      <sphereGeometry args={[150, 32, 16]} />
    </mesh>
  );
};

let dotTex: THREE.Texture | null = null;
const getDot = () => {
  if (dotTex) return dotTex;
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.25, "rgba(255,255,255,0.8)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  dotTex = new THREE.CanvasTexture(c);
  return dotTex;
};

/** Floating dust/spark particles. Motion is a pure function of `t` (seconds). */
export const Particles: React.FC<{
  count?: number;
  spread?: [number, number, number];
  center?: [number, number, number];
  color?: string;
  size?: number;
  t: number;
  drift?: [number, number, number];
  seed?: number;
  opacity?: number;
  intensity?: number;
}> = ({ count = 300, spread = [20, 30, 20], center = [0, 0, 0], color = "#ff8a3d", size = 0.08, t, drift = [0, 0.15, 0], seed = 1, opacity = 1, intensity = 2 }) => {
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const base = useMemo(() => {
    const a = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      a[i * 3] = (rand(i * 3.1 + seed) - 0.5) * spread[0];
      a[i * 3 + 1] = (rand(i * 7.7 + seed * 2) - 0.5) * spread[1];
      a[i * 3 + 2] = (rand(i * 1.3 + seed * 5) - 0.5) * spread[2];
    }
    return a;
  }, [count, spread, seed]);
  const pos = useMemo(() => new Float32Array(count * 3), [count]);
  for (let i = 0; i < count; i++) {
    const ph = rand(i * 9.1 + seed) * 6.28;
    for (let k = 0; k < 3; k++) {
      const half = spread[k] / 2;
      let v = base[i * 3 + k] + drift[k] * t + Math.sin(t * 0.7 + ph + k) * 0.15;
      v = ((((v + half) % spread[k]) + spread[k]) % spread[k]) - half; // wrap
      pos[i * 3 + k] = v + center[k];
    }
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.attributes.position.needsUpdate = true;
  const mat = useMemo(
    () => new THREE.PointsMaterial({ map: getDot(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, toneMapped: false }),
    [],
  );
  mat.color.set(color).multiplyScalar(intensity);
  mat.size = size;
  mat.opacity = opacity;
  return <points geometry={geo} material={mat} frustumCulled={false} />;
};

/** Soft additive glow billboard. */
export const Glow: React.FC<{ color?: string; scale?: number; opacity?: number; position?: [number, number, number]; intensity?: number }> = ({
  color = "#ff6a1f",
  scale = 4,
  opacity = 1,
  position = [0, 0, 0],
  intensity = 1.5,
}) => {
  const mat = useMemo(() => new THREE.SpriteMaterial({ map: getDot(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), []);
  mat.color.set(color).multiplyScalar(intensity);
  mat.opacity = opacity * 0.6;
  return <sprite material={mat} position={position} scale={[scale, scale, 1]} />;
};

/** Expanding emissive ring (shockwave). p: 0..1 */
export const Shockwave: React.FC<{ p: number; color?: string; maxScale?: number; position?: [number, number, number]; rotation?: [number, number, number]; width?: number }> = ({
  p,
  color = "#ff7a18",
  maxScale = 8,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  width = 0.06,
}) => {
  if (p <= 0 || p >= 1) return null;
  const s = 0.2 + p * maxScale;
  const c = new THREE.Color(color).multiplyScalar(3 * (1 - p));
  return (
    <mesh position={position} rotation={rotation} scale={[s, s, s]}>
      <ringGeometry args={[1 - width, 1, 96]} />
      <meshBasicMaterial color={c} transparent opacity={1 - p} toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  );
};

/** Studio reflections (static cube map rendered once) + base lights. */
export const Studio: React.FC<{ warm?: number }> = ({ warm = 1 }) => (
  <>
    <Environment resolution={256} frames={1}>
      <Lightformer intensity={3.2} position={[0, 6, -4]} rotation-x={Math.PI / 2} scale={[14, 4, 1]} />
      <Lightformer intensity={2.6 * warm} color="#ff6a1f" position={[-6, 1, 1]} rotation-y={Math.PI / 2} scale={[3, 10, 1]} />
      <Lightformer intensity={1.6} color="#ffd9b8" position={[6, 1, 1]} rotation-y={-Math.PI / 2} scale={[3, 10, 1]} />
      <Lightformer intensity={1.2} color="#ffffff" position={[0, -1, 6]} scale={[10, 1.2, 1]} />
      <Lightformer intensity={1.5} color="#ff9a3c" form="ring" position={[3, 4, 5]} scale={2} />
    </Environment>
    <ambientLight intensity={0.25} />
    <directionalLight position={[4, 6, 6]} intensity={1.6} color="#fff1e6" />
    <directionalLight position={[-6, 2, -4]} intensity={2.2} color="#ff5a1f" />
  </>
);
