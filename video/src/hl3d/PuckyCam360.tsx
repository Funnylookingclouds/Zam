/** PUCKY CAM 360 – the viewer IS the puck. Equirectangular 360° render (cube camera → equirect shader) of a real-scale rink
 *  (60 × 26 m) from puck height (6 cm). Faceoff drop → stickhandling → pass → body check into the boards → loose puck →
 *  slapshot (slow-mo) → top corner → in the net → celebration. Generic players (plain colours, no crests/logos). */
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const BLUE = "#1d4ed8", RED = "#c81e1e";
export const CAM360_SECONDS = 22;

// ------------------------------------------------------------------ timeline (seconds) – puck world position + events
type K = [number, number, number, number]; // t, x, y, z  (x along rink, z across, y up)
const PATH: K[] = [
  [0, 0, 1.45, 0], [0.55, 0, 0.09, 0], [0.75, 0, 0.12, 0], [0.9, 0, 0.09, 0], // drop + small bounce
  [1.35, 0, 0.09, 0], [1.9, -4.5, 0.09, 1.2], // faceoff won back to D
  [2.3, -4.8, 0.09, 0.9], [2.7, -4.5, 0.09, 1.5], [3.1, -4.9, 0.09, 1.0], [3.5, -4.4, 0.09, 1.4], // stickhandling
  [4.4, 3, 0.09, 9.5], // pass up the wall
  [4.8, 3.6, 0.09, 9.7], [5.6, 8, 0.09, 10.4], [6.4, 12.5, 0.09, 11.0], // carried along the boards
  [6.7, 13.6, 0.09, 12.65], [6.85, 13.4, 0.35, 12.2], [7.2, 15.5, 0.09, 9.5], [8.4, 19.5, 0.09, 3.5], // check! puck bounces off the boards, squirts loose to the slot
  [9.2, 19.2, 0.09, 3.0], [10.6, 19.2, 0.09, 3.0], // sits in the slot during the wind-up
  [12.6, 26.0, 1.0, -0.62], [12.8, 26.75, 1.05, -0.7], [13.2, 26.9, 0.5, -0.5], [13.7, 26.8, 0.09, -0.3], // SLAPSHOT (slow-mo) → top corner → drops in the net
  [22, 26.8, 0.09, -0.3],
];
const at = (t: number) => { let i = 0; while (i < PATH.length - 2 && PATH[i + 1][0] <= t) i++; const a = PATH[i], b = PATH[i + 1]; const k = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))); const e = k * k * (3 - 2 * k); return new THREE.Vector3(a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e, a[3] + (b[3] - a[3]) * e); };
const SLAP = 10.6, CHECK = 6.65, GOAL = 12.75;
/** Impacts → camera jolt (roll/pitch noise). */
const HITS = [0.55, 1.3, 2.3, 2.7, 3.1, 3.5, 3.6, 6.65, 7.2, 10.6, 12.75];
const jolt = (t: number) => HITS.reduce((m, h) => m + (t >= h && t < h + 0.35 ? (1 - (t - h) / 0.35) : 0), 0);

// ------------------------------------------------------------------ textures
const useRinkTexture = () => useMemo(() => {
  const W = 2400, H = 1040, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d")!;
  const X = (m: number) => (m + 30) / 60 * W, Z = (m: number) => (m + 13) / 26 * H;
  g.fillStyle = "#eef6fb"; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 400; i++) { g.strokeStyle = `rgba(160,190,210,${0.08 + Math.random() * 0.1})`; g.lineWidth = 1 + Math.random() * 2; g.beginPath(); const x = Math.random() * W, y = Math.random() * H; g.moveTo(x, y); g.lineTo(x + 40 + Math.random() * 120, y + (Math.random() - 0.5) * 20); g.stroke(); }
  g.fillStyle = "#cc1f2b"; g.fillRect(X(-0.15), 0, X(0.15) - X(-0.15), H); // centre red
  g.fillStyle = "#1f4fc9"; [-7.6, 7.6].forEach((m) => g.fillRect(X(m - 0.15), 0, X(0.15) - X(-0.15), H)); // blue lines
  g.fillStyle = "#cc1f2b"; [-26.6, 26.6].forEach((m) => g.fillRect(X(m - 0.03), 0, X(0.03) - X(-0.03), H)); // goal lines
  g.strokeStyle = "#1f4fc9"; g.lineWidth = 6; g.beginPath(); g.arc(X(0), Z(0), (4.5 / 60) * W, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = "#cc1f2b"; [[-20, -7], [-20, 7], [20, -7], [20, 7]].forEach(([x, z]) => { g.beginPath(); g.arc(X(x), Z(z), (4.5 / 60) * W, 0, Math.PI * 2); g.stroke(); g.fillStyle = "#cc1f2b"; g.beginPath(); g.arc(X(x), Z(z), 14, 0, Math.PI * 2); g.fill(); });
  [-26.6, 26.6].forEach((m) => { g.fillStyle = "rgba(90,150,230,0.55)"; g.beginPath(); g.arc(X(m), Z(0), (1.8 / 60) * W, m > 0 ? Math.PI / 2 : -Math.PI / 2, m > 0 ? Math.PI * 1.5 : Math.PI / 2); g.fill(); });
  g.fillStyle = "rgba(30,60,120,0.18)"; g.font = "bold 150px sans-serif"; g.textAlign = "center"; g.fillText("ZAM", X(0), Z(0) + 55);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx;
}, []);
const useAdTexture = (text: string, bg: string, fg = "#ffffff") => useMemo(() => {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 128; const g = c.getContext("2d")!;
  g.fillStyle = bg; g.fillRect(0, 0, 1024, 128); g.fillStyle = fg; g.font = "900 86px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 512, 68);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}, [text, bg, fg]);

// ------------------------------------------------------------------ arena
const Boards: React.FC = () => {
  const ads = [useAdTexture("ZAM ICE", "#1d4ed8"), useAdTexture("PUCKY'S GYM", "#ffffff", "#c81e1e"), useAdTexture("FRESH FISH · BISCUIT", "#e0a526", "#1f1a17"), useAdTexture("HELMY STATS", "#0f766e"), useAdTexture("SIGN HERE · AGENTY", "#7c3aed")];
  const segs: React.ReactNode[] = [];
  for (let i = 0; i < 24; i++) { const x = -27.5 + i * 2.4; [-1, 1].forEach((sd) => segs.push(<group key={`${i}${sd}`} position={[x, 0.5, sd * 13]}><mesh><boxGeometry args={[2.4, 1.0, 0.12]} /><meshStandardMaterial color="#fafafa" roughness={0.6} /></mesh><mesh position={[0, 0.05, -sd * 0.065]} rotation={[0, sd > 0 ? Math.PI : 0, 0]}><planeGeometry args={[2.3, 0.42]} /><meshStandardMaterial map={ads[(i + (sd > 0 ? 2 : 0)) % ads.length]} roughness={0.5} /></mesh><mesh position={[0, -0.44, -sd * 0.065]}><boxGeometry args={[2.4, 0.12, 0.02]} /><meshStandardMaterial color="#e0a526" /></mesh></group>)); }
  [-1, 1].forEach((sd) => segs.push(<mesh key={`end${sd}`} position={[sd * 30, 0.5, 0]}><boxGeometry args={[0.12, 1.0, 26]} /><meshStandardMaterial color="#fafafa" /></mesh>));
  return <group>{segs}
    {/* glass */}
    {[-1, 1].map((sd) => <mesh key={`g${sd}`} position={[0, 1.6, sd * 13]}><boxGeometry args={[60, 1.2, 0.03]} /><meshStandardMaterial color="#cfe8f5" transparent opacity={0.18} roughness={0.05} metalness={0.3} /></mesh>)}
    {[-1, 1].map((sd) => <mesh key={`ge${sd}`} position={[sd * 30, 2.2, 0]}><boxGeometry args={[0.03, 2.4, 26]} /><meshStandardMaterial color="#cfe8f5" transparent opacity={0.18} roughness={0.05} /></mesh>)}
  </group>;
};
const Crowd: React.FC<{ t: number; roar: number }> = ({ t, roar }) => {
  const N = 2600;
  const { mesh, base } = useMemo(() => {
    const geo = new THREE.CapsuleGeometry(0.22, 0.5, 4, 8); const mat = new THREE.MeshStandardMaterial({ roughness: 0.8 });
    const m = new THREE.InstancedMesh(geo, mat, N); const b: [number, number, number, number][] = []; const col = new THREE.Color(); const cols = ["#1d4ed8", "#c81e1e", "#f8fafc", "#facc15", "#111827", "#9333ea"];
    for (let i = 0; i < N; i++) { const side = i % 4; const row = Math.floor(random(`r${i}`) * 14); const along = (random(`a${i}`) - 0.5) * (side < 2 ? 58 : 24); const out = 15 + row * 0.9; const y = 2.4 + row * 0.6;
      const p: [number, number, number, number] = side === 0 ? [along, y, out, random(`p${i}`)] : side === 1 ? [along, y, -out, random(`p${i}`)] : side === 2 ? [32 + row * 0.9, y, along, random(`p${i}`)] : [-32 - row * 0.9, y, along, random(`p${i}`)]; b.push(p);
      m.setColorAt(i, col.set(cols[Math.floor(random(`c${i}`) * cols.length)])); }
    return { mesh: m, base: b };
  }, []);
  const d = useMemo(() => new THREE.Object3D(), []);
  base.forEach(([x, y, z, ph], i) => { d.position.set(x, y + Math.max(0, Math.sin(t * (4 + roar * 6) + ph * 9)) * (0.04 + roar * 0.45), z); d.updateMatrix(); mesh.setMatrixAt(i, d.matrix); });
  mesh.instanceMatrix.needsUpdate = true;
  return <primitive object={mesh} />;
};
const Net: React.FC<{ x: number; dir: number; shake?: number }> = ({ x, dir, shake = 0 }) => (
  <group position={[x, 0, 0]} rotation={[0, dir > 0 ? 0 : Math.PI, 0]}>
    {[-0.915, 0.915].map((z) => <mesh key={z} position={[0, 0.61, z]}><cylinderGeometry args={[0.03, 0.03, 1.22, 12]} /><meshStandardMaterial color="#d61f2a" roughness={0.3} metalness={0.4} /></mesh>)}
    <mesh position={[0, 1.22, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.03, 0.03, 1.83, 12]} /><meshStandardMaterial color="#d61f2a" roughness={0.3} metalness={0.4} /></mesh>
    <mesh position={[0.55 + shake * 0.05, 0.61, 0]}><boxGeometry args={[1.1, 1.22, 1.83]} /><meshStandardMaterial color="#ffffff" wireframe transparent opacity={0.55} /></mesh>
    <mesh position={[1.1, 0.61, 0]}><planeGeometry args={[0.01, 0.01]} /><meshBasicMaterial color="#fff" /></mesh>
  </group>
);

// ------------------------------------------------------------------ players
type Pose = { stick: number; crouch: number; skate: number; arms?: number; cheer?: number };
const Player: React.FC<{ pos: [number, number, number]; yaw: number; color: string; num?: number; pose: Pose; goalie?: boolean; zebra?: boolean }> = ({ pos, yaw, color, pose, goalie, zebra }) => {
  const c = zebra ? "#ffffff" : color; const pants = zebra ? "#111" : "#111827"; const s = goalie ? 1.12 : 1;
  const legSwing = Math.sin(pose.skate) * 0.35;
  return (
    <group position={pos} rotation={[0, yaw, 0]} scale={[s, s, s]}>
      {[-1, 1].map((sd) => <group key={sd} position={[0, 0.95 - pose.crouch * 0.25, sd * 0.16]} rotation={[0, 0, sd * legSwing]}>
        <mesh position={[0, -0.25, 0]}><capsuleGeometry args={[0.085, 0.4, 4, 10]} /><meshStandardMaterial color={pants} roughness={0.7} /></mesh>
        <mesh position={[0.02, -0.62, 0]}><capsuleGeometry args={[0.075, 0.38, 4, 10]} /><meshStandardMaterial color={goalie ? "#f8fafc" : c} roughness={0.6} /></mesh>
        {goalie && <mesh position={[0.12, -0.55, 0]}><boxGeometry args={[0.14, 0.75, 0.3]} /><meshStandardMaterial color="#f8fafc" roughness={0.5} /></mesh>}
        <mesh position={[0.05, -0.88 + pose.crouch * 0.25, 0]}><boxGeometry args={[0.32, 0.12, 0.11]} /><meshStandardMaterial color="#111" roughness={0.3} /></mesh>
        <mesh position={[0.05, -0.95 + pose.crouch * 0.25, 0]}><boxGeometry args={[0.36, 0.03, 0.012]} /><meshStandardMaterial color="#d1d5db" metalness={0.9} roughness={0.15} /></mesh>
      </group>)}
      <group position={[0, 1.3 - pose.crouch * 0.3, 0]} rotation={[0, 0, -pose.crouch * 0.5]}>
        <mesh><boxGeometry args={[0.36, 0.62, 0.55]} /><meshStandardMaterial color={zebra ? "#f5f5f5" : c} roughness={0.7} /></mesh>
        {zebra && [...Array(5)].map((_, i) => <mesh key={i} position={[0, 0, -0.22 + i * 0.11]}><boxGeometry args={[0.37, 0.63, 0.04]} /><meshStandardMaterial color="#111" /></mesh>)}
        {!zebra && <mesh position={[0, -0.18, 0]}><boxGeometry args={[0.37, 0.07, 0.56]} /><meshStandardMaterial color="#f8fafc" /></mesh>}
        <mesh position={[0.02, 0.48, 0]}><sphereGeometry args={[0.13, 20, 16]} /><meshStandardMaterial color="#e8b894" roughness={0.6} /></mesh>
        <mesh position={[0, 0.53, 0]}><sphereGeometry args={[0.15, 20, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={zebra ? "#111" : goalie ? "#f8fafc" : c} roughness={0.3} /></mesh>
        {/* stick (hands at chest, blade on the ice) */}
        {!zebra && <group position={[0.15, 0.1, 0.18]} rotation={[pose.stick * 0.2, 0, -0.55 + pose.stick]}>
          <mesh position={[0, -0.75, 0]}><boxGeometry args={[0.035, 1.5, 0.025]} /><meshStandardMaterial color={goalie ? "#d6a35c" : "#111"} roughness={0.5} /></mesh>
          <mesh position={[0.17, -1.5, 0]}><boxGeometry args={[goalie ? 0.42 : 0.33, 0.08, 0.02]} /><meshStandardMaterial color="#f5f5f5" roughness={0.8} /></mesh>
        </group>}
        {goalie && <mesh position={[0.2, 0.05, -0.32]}><boxGeometry args={[0.28, 0.32, 0.12]} /><meshStandardMaterial color="#c81e1e" /></mesh>}
        {pose.cheer && <group position={[0, 0.25, -0.25]} rotation={[0.4, 0, -2.6 * pose.cheer]}><mesh position={[0, -0.25, 0]}><capsuleGeometry args={[0.05, 0.4, 4, 8]} /><meshStandardMaterial color={c} /></mesh></group>}
      </group>
    </group>
  );
};

// ------------------------------------------------------------------ 360 renderer
const equiVert = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const equiFrag = `uniform samplerCube env; uniform mat3 rot; varying vec2 vUv;
void main(){ float lon = (vUv.x - 0.5) * 6.28318530718; float lat = (vUv.y - 0.5) * 3.14159265359;
  vec3 d = vec3(cos(lat) * sin(lon), sin(lat), -cos(lat) * cos(lon)); d = rot * d;
  gl_FragColor = textureCube(env, d);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const Equirect: React.FC<{ pos: THREE.Vector3; yaw: number; roll: number; pitch: number }> = ({ pos, yaw, roll, pitch }) => {
  const { gl, scene } = useThree();
  const { cubeCam, quadScene, quadCam, mat } = useMemo(() => {
    const rt = new THREE.WebGLCubeRenderTarget(1024, { generateMipmaps: false, type: THREE.HalfFloatType });
    const cc = new THREE.CubeCamera(0.02, 400, rt);
    const m = new THREE.ShaderMaterial({ uniforms: { env: { value: rt.texture }, rot: { value: new THREE.Matrix3() } }, vertexShader: equiVert, fragmentShader: equiFrag, depthTest: false, depthWrite: false, toneMapped: true });
    const qs = new THREE.Scene(); qs.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m));
    return { cubeCam: cc, quadScene: qs, quadCam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), mat: m };
  }, []);
  useFrame(() => {
    cubeCam.position.copy(pos); cubeCam.update(gl, scene);
    const e = new THREE.Euler(pitch, yaw, roll, "YXZ"); const m4 = new THREE.Matrix4().makeRotationFromEuler(e); (mat.uniforms.rot.value as THREE.Matrix3).setFromMatrix4(m4);
    gl.setRenderTarget(null); gl.render(quadScene, quadCam);
  }, 1);
  return null;
};

// ------------------------------------------------------------------ the scene
const Scene: React.FC<{ t: number }> = ({ t }) => {
  const rink = useRinkTexture();
  const p = at(t);
  const goal = t >= GOAL ? 1 : 0;
  // camera heading: look roughly where the puck travels (smoothed), never spin wildly (comfort in 360)
  const ahead = at(Math.min(CAM360_SECONDS, t + 0.4)).sub(at(Math.max(0, t - 0.1)));
  const yawTravel = Math.atan2(ahead.x, -ahead.z);
  const yaw = t < 1.35 ? Math.PI / 2 : t > GOAL + 0.3 ? -Math.PI / 2 : ahead.length() > 0.05 ? yawTravel : Math.PI / 2;
  const j = jolt(t);
  const roll = Math.sin(t * 61) * 0.05 * j + (t > CHECK && t < CHECK + 0.6 ? Math.sin((t - CHECK) * 20) * 0.25 * (1 - (t - CHECK) / 0.6) : 0);
  const pitch = (t < 0.55 ? -0.9 * (1 - t / 0.55) : 0) + Math.cos(t * 53) * 0.04 * j;
  // players (simple choreography)
  const sk = t * 7;
  const D1: [number, number, number] = [interpolate(t, [1, 3.6, 5], [-6, -5.6, -3], clamp), 0, interpolate(t, [1, 3.6], [1.6, 1.8], clamp)];
  const W1: [number, number, number] = [interpolate(t, [3, 4.5, 6.6], [1, 3.4, 13.0], clamp), 0, interpolate(t, [3, 4.5, 6.6], [8, 9.9, 11.6], clamp)];
  const RD: [number, number, number] = [interpolate(t, [4.5, 6.6, 8], [20, 13.8, 14.5], clamp), 0, interpolate(t, [4.5, 6.6, 8], [6, 11.9, 11.2], clamp)];
  const C9: [number, number, number] = [interpolate(t, [1.4, 6, 8.6, 10.4], [0.7, 12, 18.4, 18.6], clamp), 0, interpolate(t, [1.4, 6, 8.6], [0, 5, 3.7], clamp)];
  const windup = interpolate(t, [9.2, SLAP - 0.05, SLAP + 0.1, SLAP + 0.6], [0, -1.9, 0.6, 0.3], clamp);
  return (
    <>
      <color attach="background" args={["#0d1020"]} />
      <fog attach="fog" args={["#0d1020", 40, 90]} />
      <hemisphereLight args={["#ffffff", "#9fb7c9", 0.55]} />
      {[[-18, 0], [0, 0], [18, 0], [-9, 7], [9, -7]].map(([x, z], i) => <pointLight key={i} position={[x, 16, z]} intensity={goal ? 380 + 160 * Math.abs(Math.sin(t * 18 + i)) : 300} distance={70} color="#fff7e8" />)}
      <directionalLight position={[10, 25, 8]} intensity={1.2} />
      {/* ice */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[60, 26]} /><meshStandardMaterial map={rink} roughness={0.32} metalness={0.05} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}><planeGeometry args={[140, 140]} /><meshStandardMaterial color="#1b1f33" /></mesh>
      <Boards />
      <Crowd t={t} roar={goal ? 1 : t > SLAP ? 0.4 : 0.1} />
      {/* ceiling, jumbotron, banners */}
      <mesh position={[0, 22, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[120, 80]} /><meshStandardMaterial color="#161a2c" /></mesh>
      <group position={[0, 13, 0]}><mesh><boxGeometry args={[6, 3.4, 6]} /><meshStandardMaterial color="#0b0f1a" /></mesh>{[0, 1, 2, 3].map((i) => <mesh key={i} position={[Math.sin(i * Math.PI / 2) * 3.02, 0, Math.cos(i * Math.PI / 2) * 3.02]} rotation={[0, i * Math.PI / 2, 0]}><planeGeometry args={[5.6, 3]} /><meshBasicMaterial color={goal ? (Math.floor(t * 6) % 2 ? "#ff2b2b" : "#facc15") : "#22e3ff"} /></mesh>)}</group>
      <Net x={26.6} dir={1} shake={t > GOAL && t < GOAL + 0.8 ? Math.sin(t * 60) : 0} />
      <Net x={-26.6} dir={-1} />
      {/* goal light */}
      <mesh position={[30.4, 2.8, 0]}><sphereGeometry args={[0.35, 16, 16]} /><meshStandardMaterial color="#7f1d1d" emissive="#ff2020" emissiveIntensity={goal ? 4 : 0} /></mesh>
      {goal > 0 && <pointLight position={[29.5, 2.6, 0]} intensity={300 * Math.abs(Math.sin(t * 14))} color="#ff2020" distance={20} />}
      {/* the referee drops the puck, then backs away */}
      <Player pos={[interpolate(t, [0, 0.5, 2.5], [0.25, 0.25, -3], clamp), 0, interpolate(t, [0, 0.5, 2.5], [0, 0, -6], clamp)]} yaw={0.4} color="#fff" pose={{ stick: 0, crouch: t < 0.6 ? 0.5 : 0, skate: sk }} zebra />
      {/* faceoff centres */}
      <Player pos={C9} yaw={t < 1.4 ? 0 : -0.2} color={BLUE} pose={{ stick: t < 1.4 ? 0.1 : t > 8.6 ? windup : Math.sin(t * 9) * 0.2, crouch: t < 1.4 ? 0.8 : 0.35, skate: sk, cheer: t > GOAL + 0.4 ? 1 : 0 }} />
      <Player pos={[interpolate(t, [1.4, 6], [-0.7, 10], clamp), 0, interpolate(t, [1.4, 6], [0, -3], clamp)]} yaw={Math.PI} color={RED} pose={{ stick: t < 1.4 ? 0.1 : 0, crouch: t < 1.4 ? 0.8 : 0.3, skate: sk }} />
      <Player pos={D1} yaw={0.3} color={BLUE} pose={{ stick: t > 1.9 && t < 4.4 ? Math.sin(t * 16) * 0.4 : 0, crouch: 0.4, skate: sk * 0.5 }} />
      <Player pos={W1} yaw={-0.5} color={BLUE} pose={{ stick: Math.sin(t * 10) * 0.25, crouch: 0.35, skate: sk, cheer: t > GOAL + 0.4 ? 1 : 0 }} />
      <Player pos={RD} yaw={2.4} color={RED} pose={{ stick: 0, crouch: t > 6.3 && t < 7 ? 0.9 : 0.35, skate: sk }} />
      <Player pos={[interpolate(t, [0, 22], [-14, -8]), 0, -5]} yaw={1.2} color={RED} pose={{ stick: 0, crouch: 0.3, skate: sk }} />
      <Player pos={[interpolate(t, [8, 13, 15], [16, 23.5, 24.5], clamp), 0, interpolate(t, [8, 13], [-6, -3], clamp)]} yaw={2.8} color={BLUE} pose={{ stick: 0, crouch: 0.3, skate: sk, cheer: t > GOAL + 0.4 ? 1 : 0 }} />
      {/* goalie */}
      <Player pos={[25.6, 0, interpolate(t, [8, 10.6, 12.6], [0.2, 0.6, 0.1], clamp)]} yaw={Math.PI} color={RED} goalie pose={{ stick: t > 12.3 ? -0.6 : 0.2, crouch: t > GOAL ? 0.2 : 0.7, skate: 0 }} />
      {/* YOU: the puck under the lens (look down to see yourself) */}
      <group position={[p.x, p.y - 0.077, p.z]} rotation={[0, yaw, 0]}>
        <mesh><cylinderGeometry args={[0.0381, 0.0381, 0.0254, 48]} /><meshStandardMaterial color="#111" roughness={0.6} /></mesh>
        <mesh position={[0, 0.006, 0]}><cylinderGeometry args={[0.0392, 0.0392, 0.009, 48, 1, true]} /><meshStandardMaterial color="#e5484d" side={THREE.DoubleSide} /></mesh>
      </group>
      <Equirect pos={p} yaw={yaw} roll={roll} pitch={pitch} />
    </>
  );
};

export const PuckyCam360: React.FC = () => {
  const f = useCurrentFrame(); const { fps, width, height } = useVideoConfig();
  // slow motion around the slapshot: map real time → scene time
  const tr = f / fps;
  const t = tr < 10.4 ? tr : tr < 13.4 ? 10.4 + (tr - 10.4) * 0.75 : tr - 0.75;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={width} height={height} gl={{ antialias: false, preserveDrawingBuffer: true }} camera={{ position: [0, 1, 0] }}>
        <Scene t={t} />
      </ThreeCanvas>
      <Audio src={staticFile("sfx/crowd.wav")} volume={0.25} loop />
      {[0.55, 1.3].map((h, i) => <Sequence key={i} from={Math.round(h * fps)} durationInFrames={fps}><Audio src={staticFile("brand/impact.wav")} volume={0.35} /></Sequence>)}
      {[1.35, 4.0, 7.2].map((h, i) => <Sequence key={`s${i}`} from={Math.round(h * fps)} durationInFrames={fps}><Audio src={staticFile("sfx/scrape.wav")} volume={0.5} /></Sequence>)}
      <Sequence from={Math.round(CHECK * fps)} durationInFrames={2 * fps}><Audio src={staticFile("brand/impact.wav")} volume={0.7} /></Sequence>
      <Sequence from={Math.round(SLAP * fps)} durationInFrames={2 * fps}><Audio src={staticFile("brand/impact.wav")} volume={0.8} /></Sequence>
      <Sequence from={Math.round(SLAP * fps)} durationInFrames={2 * fps}><Audio src={staticFile("whoosh.wav")} volume={0.6} /></Sequence>
      <Sequence from={Math.round((GOAL + 0.75) * fps)} durationInFrames={4 * fps}><Audio src={staticFile("sfx/horn.wav")} volume={0.6} /></Sequence>
      <Sequence from={Math.round((GOAL + 0.75) * fps)} durationInFrames={8 * fps}><Audio src={staticFile("sfx/crowd.wav")} volume={0.7} /></Sequence>
    </AbsoluteFill>
  );
};
