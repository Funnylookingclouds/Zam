/** ZAM 3D TEST – "Arena Drop" (10 s block). Real three.js world (via @remotion/three): mirror ice (Reflector), neon LED
 *  ribbon boards, instanced crowd, hanging jumbotron, volumetric spotlight cones, haze, shockwave rings, ice spray.
 *  The ZAM Heads stay 2D SVG "billboards": every frame their 3D world position is projected with an exact copy of the
 *  scene camera, so they sit IN the arena (depth scale, sort, blob shadows on the ice, spotlight per head).
 *  Story (no dialogue): Pucky hangs from the jumbotron → cable snaps → camera dives with him → SPLAT → orbit while the
 *  spotlights clunk on → dolly-zoom as a giant fish drops → BONK → whip-pan to Biscuit "10/10" → crane up while the hook
 *  yanks Pucky back up to the jumbotron = frame 0 (loop). */
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Easing, Sequence, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { HEADS, KID_FONT, LitDefs, Mood, useKidFont, Who } from "../../heads/Heads";
import { Watermark } from "../../zam/Arena2";

export const ARENA_DROP_FRAMES = 600;
const FPS = 60;
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const sm = (k: number) => { const x = cl(k); return x * x * (3 - 2 * x); };
const io = (k: number) => Easing.inOut(Easing.cubic)(cl(k));
const v3 = (a: number[], b: number[], k: number) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

// ------------------------------------------------------------------ timeline
const T = { snap: 0.12, land: 1.4, zamOn: 2.4, bisOn: 3.0, tada: 2.65, dolly: 4.2, look: 4.6, fish: 5.3, bonk: 6.0, whip: 6.22, card: 6.55, crane: 7.6, hook: 8.5, lift: 8.7 };
const R = 0.75; // head "radius" in metres → 175 SVG units
const HEAD_H = (317 / 175) * R; // head height in metres
const HANG = 10.6 - HEAD_H / 2; // Pucky bottom while hanging under the jumbotron
const JUMBO_Y = 13.2, JUMBO_BOT = 11.6;
const HOME: Record<string, [number, number]> = { pucky: [0, 0], zam: [-1.8, -2.8], biscuit: [1.75, -2.6] };
const RIM: Record<string, string> = { pucky: "#ff6a3d", zam: "#2fe6ff", biscuit: "#ffc23d" };

/** Pucky: bottom height, squash (kx, ky), tilt. */
const pucky = (t: number) => {
  let y = 0, kx = 1, ky = 1, tilt = 0;
  if (t < T.snap) { y = HANG; tilt = Math.sin(t * 9) * 4; }
  else if (t < T.land) { const k = (t - T.snap) / (T.land - T.snap); y = lerp(HANG, 0, k * k); tilt = Math.sin(t * 22) * 14; ky = 1 + k * 0.12; kx = 1 - k * 0.08; }
  else if (t < T.bonk) {
    const e = t - T.land;
    if (e < 0.35) { const s = Math.sin((e / 0.35) * Math.PI) * (1 - e / 0.35); kx = 1 + s * 0.55; ky = 1 - s * 0.5; }
    y = e < 0.9 ? Math.abs(Math.sin(((e - 0.0) / 0.45) * Math.PI)) * 0.35 * (1 - e / 0.9) * (e > 0.12 ? 1 : 0) : 0;
    const h = t - T.tada; if (h > 0 && h < 0.55) { y = Math.sin((h / 0.55) * Math.PI) * 0.95; ky = 1.08; kx = 0.94; }
    if (h > 0.55 && h < 0.8) { const s = Math.sin(((h - 0.55) / 0.25) * Math.PI); kx = 1 + s * 0.25; ky = 1 - s * 0.22; }
    tilt = t < T.tada ? Math.sin(t * 7) * 8 : Math.sin(t * 3) * 3;
  } else {
    const e = t - T.bonk;
    const flat = 1 - sm((t - T.lift) / 0.5);
    const jig = Math.sin(e * 26) * Math.exp(-e * 5) * 0.18;
    kx = 1 + (0.45 + jig) * flat; ky = 1 - (0.55 + jig) * flat;
    if (t > T.lift) { const k = io((t - T.lift) / (10 - T.lift)); y = lerp(0, HANG, k); tilt = Math.sin(t * 9) * 6 * (1 - k * 0.5); const w = Math.sin((t - T.lift) * 18) * Math.exp(-(t - T.lift) * 4) * 0.2; kx += -w; ky += w; }
  }
  return { y, kx, ky, tilt };
};
const fishPos = (t: number): [number, number, number, number] | null => { // x, y, z, rotZ
  if (t < T.fish) return null;
  const top = HEAD_H * pucky(t).ky + pucky(t).y;
  if (t < T.bonk) { const k = (t - T.fish) / (T.bonk - T.fish); return [0.05, lerp(13, top + 0.2, k * k), 0.1, Math.sin(t * 9) * 0.4]; }
  if (t < T.crane) return [0.05, top + 0.22 + Math.abs(Math.sin((t - T.bonk) * 9)) * 0.12 * Math.exp(-(t - T.bonk) * 2), 0.1, Math.sin(t * 14) * 0.08];
  const e = t - T.crane; if (e > 2.4) return null;
  const hops = Math.abs(Math.sin(e * 5.2)) * (1.2 + e * 0.6);
  return [lerp(0.05, -3.5, e / 2.4), 0.25 + hops + e * e * 0.6, lerp(0.1, -16, (e / 2.4) ** 1.3), e * 9];
};
const hookY = (t: number) => {
  const p = pucky(t), top = p.y + HEAD_H * p.ky;
  if (t < T.snap) return top;
  if (t < T.crane) return lerp(top, JUMBO_BOT, sm((t - T.snap) / 0.35));
  if (t < T.hook) return lerp(JUMBO_BOT, top, Easing.out(Easing.cubic)(cl((t - T.crane) / (T.hook - T.crane))));
  return top;
};

// ------------------------------------------------------------------ camera (shared by the WebGL scene and the head projection)
export type Cam = { pos: number[]; tgt: number[]; fov: number; roll: number };
const HITS = [T.land, T.bonk];
const camAt = (t: number): Cam => {
  let c: Cam;
  const p = pucky(t);
  const START: Cam = { pos: [0, 10.4, 7.6], tgt: [0, 10.3, 0], fov: 52, roll: 0 };
  const ORB = (a: number, r: number, h: number) => [Math.sin(a) * r, h, Math.cos(a) * r];
  if (t < T.land) {
    const k = cl((t - T.snap) / (T.land - T.snap));
    const follow = Math.max(p.y + HEAD_H * 0.5, 0.95);
    c = { pos: [Math.sin(k * 1.2) * 0.6, lerp(10.4, 2.0, Math.pow(k, 1.6)), lerp(7.6, 7.5, k)], tgt: [0, t < T.snap ? 10.3 : follow - 0.1, lerp(0, -0.4, k)], fov: lerp(52, 48, k), roll: Math.sin(k * Math.PI) * 0.06 };
  } else if (t < T.dolly) {
    const k = io((t - T.land - 0.15) / (T.dolly - T.land - 0.15));
    c = { pos: ORB(lerp(0, 0.85, k), lerp(7.5, 6.2, k), lerp(2.0, 1.5, k)), tgt: [0, lerp(0.95, 1.0, k), lerp(-0.4, -0.6, k)], fov: lerp(48, 44, k), roll: 0 };
  } else if (t < T.whip) {
    const k = io((t - T.dolly) / (T.bonk - T.dolly));
    const d = lerp(6.2, 2.6, k), fov = (2 * Math.atan((6.2 * Math.tan((44 / 2) * Math.PI / 180)) / d) * 180) / Math.PI;
    c = { pos: ORB(0.85, d, lerp(1.5, 0.95, k)), tgt: [0, lerp(1.0, 0.9, k), lerp(-0.6, 0, k)], fov, roll: 0 };
  } else {
    const BIS: Cam = { pos: [HOME.biscuit[0] - 1.1, 1.35, HOME.biscuit[1] + 5.4], tgt: [HOME.biscuit[0] + 0.05, 0.95, HOME.biscuit[1]], fov: 40, roll: 0 };
    if (t < T.crane) {
      const k = io((t - T.whip) / 0.24);
      const d0 = 2.6, f0 = (2 * Math.atan((6.2 * Math.tan((22) * Math.PI / 180)) / d0) * 180) / Math.PI;
      const A: Cam = { pos: ORB(0.85, d0, 0.95), tgt: [0, 0.9, 0], fov: f0, roll: 0 };
      c = { pos: v3(A.pos, BIS.pos, k), tgt: v3(A.tgt, BIS.tgt, k), fov: lerp(A.fov, BIS.fov, k), roll: Math.sin(k * Math.PI) * 0.12 };
      const push = sm((t - T.card) / 1.0) * 0.6; c.pos = [c.pos[0], c.pos[1], c.pos[2] - push];
    } else {
      const WIDE: Cam = { pos: [0.4, 4.2, 11], tgt: [-0.4, 1.4, -1.5], fov: 54, roll: 0 };
      const k1 = io((t - T.crane) / 1.0);
      const pushed: Cam = { ...BIS, pos: [BIS.pos[0], BIS.pos[1], BIS.pos[2] - 0.6] };
      const a: Cam = { pos: v3(pushed.pos, WIDE.pos, k1), tgt: v3(pushed.tgt, WIDE.tgt, k1), fov: lerp(pushed.fov, WIDE.fov, k1), roll: 0 };
      const k2 = io((t - T.lift) / (10 - T.lift));
      const follow = [0, lerp(1.4, 10.3, k2), lerp(-1.5, 0, k2)];
      c = { pos: v3(a.pos, START.pos, k2), tgt: v3(a.tgt, follow, Math.min(1, k2 * 1.6)), fov: lerp(a.fov, START.fov, k2), roll: 0 };
      if (k2 >= 1) c = START;
    }
  }
  // impact shake
  const sh = HITS.reduce((m, h) => m + (t >= h && t < h + 0.45 ? Math.pow(1 - (t - h) / 0.45, 2) : 0), 0);
  if (sh > 0) { const n = (s: string) => (random(`${s}${Math.floor(t * 60)}`) - 0.5) * 0.32 * sh; c = { ...c, pos: [c.pos[0] + n("x"), c.pos[1] + n("y"), c.pos[2]], roll: c.roll + n("r") * 0.4 }; }
  return c;
};
export const applyCam = (cam: THREE.PerspectiveCamera, c: Cam) => {
  cam.fov = c.fov; cam.position.set(c.pos[0], c.pos[1], c.pos[2]); cam.up.set(0, 1, 0); cam.lookAt(c.tgt[0], c.tgt[1], c.tgt[2]); cam.rotateZ(c.roll);
  cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
};
export const CamRig: React.FC<{ c: Cam }> = ({ c }) => { const cam = useThree((s) => s.camera) as THREE.PerspectiveCamera; applyCam(cam, c); return null; };

// ------------------------------------------------------------------ textures
export const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d")!; draw(g);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  if (repeat) { tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(repeat[0], repeat[1]); }
  return tx;
};
export const drawOcto = (g: CanvasRenderingContext2D, x: number, y: number, s: number) => {
  g.fillStyle = "#b14cff"; g.beginPath(); g.arc(x, y, 18 * s, Math.PI, 0); g.lineTo(x + 18 * s, y + 8 * s);
  for (let i = 0; i < 4; i++) g.quadraticCurveTo(x + (14 - i * 9) * s, y + 22 * s, x + (9 - i * 9) * s, y + 8 * s);
  g.closePath(); g.fill(); g.fillStyle = "#fff"; [-6, 6].forEach((d) => { g.beginPath(); g.arc(x + d * s, y - 2 * s, 4 * s, 0, 7); g.fill(); });
  g.fillStyle = "#111"; [-6, 6].forEach((d) => { g.beginPath(); g.arc(x + d * s, y - 1 * s, 2 * s, 0, 7); g.fill(); });
};
export const useTextures = () => useMemo(() => {
  const rink = canvasTex(2400, 1040, (g) => {
    const W = 2400, H = 1040, X = (m: number) => (m + 30) / 60 * W, Z = (m: number) => (m + 13) / 26 * H;
    g.fillStyle = "#f2f8fc"; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 500; i++) { g.strokeStyle = `rgba(150,180,205,${0.06 + Math.random() * 0.1})`; g.lineWidth = 1 + Math.random() * 2; g.beginPath(); const x = Math.random() * W, y = Math.random() * H; g.moveTo(x, y); g.quadraticCurveTo(x + 60, y + (Math.random() - 0.5) * 40, x + 80 + Math.random() * 140, y + (Math.random() - 0.5) * 30); g.stroke(); }
    g.fillStyle = "#d42a3a"; g.fillRect(X(-0.15), 0, X(0.15) - X(-0.15), H);
    g.fillStyle = "#2457d6"; [-7.6, 7.6].forEach((m) => g.fillRect(X(m - 0.15), 0, X(0.15) - X(-0.15), H));
    g.strokeStyle = "#2457d6"; g.lineWidth = 7; g.beginPath(); g.arc(X(0), Z(0), (4.5 / 60) * W, 0, Math.PI * 2); g.stroke();
    g.fillStyle = "rgba(255,43,214,0.16)"; g.font = "900 italic 170px sans-serif"; g.textAlign = "center"; g.fillText("ZAM", X(0), Z(0) + 60);
  });
  const ribbon = canvasTex(2048, 128, (g) => {
    const cols = ["#ff2bd6", "#22e3ff", "#ffd23f", "#7cff6b"]; g.fillStyle = "#07040f"; g.fillRect(0, 0, 2048, 128);
    const words = ["ZAM", "★", "PUCKY 3D", "★", "SPLAT CAM", "★", "BISCUIT 10/10", "★"]; let x = 30;
    g.font = "900 italic 78px sans-serif"; g.textBaseline = "middle";
    words.forEach((w, i) => { g.fillStyle = cols[i % 4]; g.shadowColor = cols[i % 4]; g.shadowBlur = 18; g.fillText(w, x, 68); x += g.measureText(w).width + 46; });
    g.shadowBlur = 0; drawOcto(g, 1990, 62, 1.6);
  }, [3, 1]);
  const screen = canvasTex(1024, 576, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 576); gr.addColorStop(0, "#1a0638"); gr.addColorStop(1, "#05020f"); g.fillStyle = gr; g.fillRect(0, 0, 1024, 576);
    g.textAlign = "center"; g.textBaseline = "middle"; g.font = "900 italic 210px sans-serif"; g.fillStyle = "#ff2bd6"; g.shadowColor = "#ff2bd6"; g.shadowBlur = 40; g.fillText("ZAM", 512, 230);
    g.font = "800 88px sans-serif"; g.fillStyle = "#22e3ff"; g.shadowColor = "#22e3ff"; g.fillText("DROP CAM", 512, 420);
    g.shadowBlur = 0; drawOcto(g, 930, 520, 1.5);
    g.fillStyle = "rgba(0,0,0,0.25)"; for (let y = 0; y < 576; y += 6) g.fillRect(0, y, 1024, 2);
  });
  const blob = canvasTex(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, "rgba(0,0,0,1)"); r.addColorStop(0.55, "rgba(0,0,0,0.75)"); r.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
  const cone = canvasTex(64, 256, (g) => { const r = g.createLinearGradient(0, 0, 0, 256); r.addColorStop(0, "rgba(255,255,255,0.0)"); r.addColorStop(0.15, "rgba(255,255,255,0.9)"); r.addColorStop(1, "rgba(255,255,255,0.15)"); g.fillStyle = r; g.fillRect(0, 0, 64, 256); });
  const dot = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  return { rink, ribbon, screen, blob, cone, dot };
}, []);

// ------------------------------------------------------------------ set pieces
export const MirrorIce: React.FC = () => {
  const mirror = useMemo(() => { const m = new Reflector(new THREE.PlaneGeometry(60, 26), { textureWidth: 540, textureHeight: 960, color: 0x8a93a8, clipBias: 0.003 }); m.rotation.x = -Math.PI / 2; m.position.y = -0.02; return m; }, []);
  return <primitive object={mirror} />;
};
export const Boards: React.FC<{ tex: ReturnType<typeof useTextures>; t: number }> = ({ tex, t }) => {
  tex.ribbon.offset.x = -t * 0.08;
  const side = (z: number, rot: number, len: number, x = 0) => (
    <group position={[x, 0, z]} rotation={[0, rot, 0]}>
      <mesh position={[0, 0.55, 0]}><boxGeometry args={[len, 1.1, 0.14]} /><meshStandardMaterial color="#e9edf5" roughness={0.5} /></mesh>
      <mesh position={[0, 0.62, 0.075]}><planeGeometry args={[len, 0.5]} /><meshBasicMaterial map={tex.ribbon} toneMapped={false} /></mesh>
      <mesh position={[0, 0.06, 0.08]}><boxGeometry args={[len, 0.12, 0.02]} /><meshStandardMaterial color="#ffd23f" emissive="#ffd23f" emissiveIntensity={0.5} /></mesh>
      <mesh position={[0, 1.75, 0]}><boxGeometry args={[len, 1.3, 0.03]} /><meshStandardMaterial color="#bfe6ff" transparent opacity={0.12} roughness={0.05} metalness={0.4} /></mesh>
    </group>);
  return <>{side(-13, 0, 60)}{side(13, Math.PI, 60)}{side(0, Math.PI / 2, 26, -30)}{side(0, -Math.PI / 2, 26, 30)}</>;
};
export const Crowd: React.FC<{ t: number; roar: number }> = ({ t, roar }) => {
  const N = 1800;
  const { mesh, base } = useMemo(() => {
    const geo = new THREE.CapsuleGeometry(0.24, 0.5, 3, 6); const mat = new THREE.MeshStandardMaterial({ roughness: 0.9 });
    const m = new THREE.InstancedMesh(geo, mat, N); const b: number[][] = []; const col = new THREE.Color();
    const cols = ["#ff2bd6", "#22e3ff", "#ffd23f", "#e9edf5", "#7c3aed", "#ff6a3d", "#2a2440"];
    for (let i = 0; i < N; i++) {
      const side = i % 3; const row = Math.floor(random(`r${i}`) * 13); const y = 2.6 + row * 0.62;
      const p = side === 0 ? [(random(`a${i}`) - 0.5) * 58, y, -14.6 - row * 0.9] : side === 1 ? [-31.6 - row * 0.9, y, (random(`a${i}`) - 0.5) * 24] : [31.6 + row * 0.9, y, (random(`a${i}`) - 0.5) * 24];
      b.push([...p, random(`p${i}`)]); m.setColorAt(i, col.set(cols[Math.floor(random(`c${i}`) * cols.length)]).multiplyScalar(0.55));
    }
    return { mesh: m, base: b };
  }, []);
  const d = useMemo(() => new THREE.Object3D(), []);
  base.forEach(([x, y, z, ph], i) => { d.position.set(x, y + Math.max(0, Math.sin(t * (5 + roar * 7) + ph * 20)) * (0.05 + roar * 0.5), z); d.updateMatrix(); mesh.setMatrixAt(i, d.matrix); });
  mesh.instanceMatrix.needsUpdate = true;
  return <primitive object={mesh} />;
};
export const Spot: React.FC<{ at: number[]; on: number; color: string; tex: ReturnType<typeof useTextures>; h?: number }> = ({ at, on, color, tex, h = 13 }) => {
  const target = useMemo(() => new THREE.Object3D(), []);
  target.position.set(at[0], 0, at[2]);
  const r = 1.75;
  return <>
    <primitive object={target} />
    <spotLight position={[at[0] + 0.6, h, at[2] + 1.6]} target={target} angle={0.17} penumbra={0.55} intensity={on * 900} distance={40} decay={1.6} color={color} />
    <mesh position={[at[0] + 0.3, h / 2, at[2] + 0.8]} rotation={[Math.atan2(0.8, h) * -1, 0, Math.atan2(0.3, h)]}>
      <cylinderGeometry args={[0.12, r, h, 40, 1, true]} />
      <meshBasicMaterial color={color} alphaMap={tex.cone} transparent opacity={0.09 * on} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
    </mesh>
    <mesh position={[at[0], 0.015, at[2]]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[r * 1.05, 48]} /><meshBasicMaterial color={color} alphaMap={tex.blob} transparent opacity={0.22 * on} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></mesh>
  </>;
};
export const Jumbo: React.FC<{ t: number; tex: ReturnType<typeof useTextures> }> = ({ t, tex }) => (
  <group position={[0, JUMBO_Y, 0]} rotation={[0, (t / 10) * (Math.PI / 2), 0]}>
    <mesh><boxGeometry args={[5.2, 3.0, 5.2]} /><meshStandardMaterial color="#14101f" roughness={0.4} metalness={0.6} /></mesh>
    {[0, 1, 2, 3].map((i) => <mesh key={i} rotation={[0, (i * Math.PI) / 2, 0]} position={[Math.sin((i * Math.PI) / 2) * 2.61, 0, Math.cos((i * Math.PI) / 2) * 2.61]}><planeGeometry args={[4.9, 2.76]} /><meshBasicMaterial map={tex.screen} toneMapped={false} /></mesh>)}
    {[-1.62, 1.62].map((y) => <mesh key={y} position={[0, y, 0]}><boxGeometry args={[5.5, 0.22, 5.5]} /><meshStandardMaterial color="#ff2bd6" emissive="#ff2bd6" emissiveIntensity={1.6 + Math.sin(t * 8 + y) * 0.6} toneMapped={false} /></mesh>)}
    {[[-2, -2], [2, -2], [-2, 2], [2, 2]].map(([x, z], i) => <mesh key={i} position={[x, 6, z]}><cylinderGeometry args={[0.03, 0.03, 9, 6]} /><meshStandardMaterial color="#555" /></mesh>)}
  </group>
);
const Cable: React.FC<{ t: number; attached: boolean }> = ({ t, attached }) => {
  const y = hookY(t), len = JUMBO_BOT - y;
  const sway = attached ? 0 : Math.sin(t * 10) * 0.06 * cl(1 - (t - T.snap) / 1.2);
  return <group position={[sway, 0, 0]}>
    {len > 0.05 && <mesh position={[0, y + len / 2, 0]}><cylinderGeometry args={[0.025, 0.025, len, 6]} /><meshStandardMaterial color="#c8ccd8" metalness={0.8} roughness={0.3} /></mesh>}
    <mesh position={[0, y + 0.12, 0]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.16, 0.045, 10, 24, Math.PI * 1.3]} /><meshStandardMaterial color="#ffd23f" metalness={0.7} roughness={0.25} emissive="#ffd23f" emissiveIntensity={0.25} /></mesh>
    <mesh position={[0, y + 0.32, 0]}><boxGeometry args={[0.22, 0.16, 0.22]} /><meshStandardMaterial color="#2a2440" metalness={0.6} /></mesh>
  </group>;
};
const Fish: React.FC<{ t: number }> = ({ t }) => {
  const p = fishPos(t); if (!p) return null;
  const wag = Math.sin(t * 24) * 0.35;
  return <group position={[p[0], p[1], p[2]]} rotation={[0, 0.25, p[3]]} scale={1.05}>
    <mesh scale={[1.0, 0.5, 0.34]}><sphereGeometry args={[0.7, 32, 20]} /><meshStandardMaterial color="#ff8a3d" roughness={0.35} metalness={0.15} /></mesh>
    <mesh position={[0.02, -0.14, 0.02]} scale={[0.82, 0.3, 0.3]}><sphereGeometry args={[0.7, 24, 16]} /><meshStandardMaterial color="#ffe0b8" roughness={0.4} /></mesh>
    <group position={[-0.72, 0, 0]} rotation={[0, wag, 0]}><mesh position={[-0.22, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.25]}><coneGeometry args={[0.36, 0.5, 3]} /><meshStandardMaterial color="#ff5a3d" roughness={0.4} /></mesh></group>
    <mesh position={[0.05, 0.36, 0]} rotation={[0, 0, -0.3]} scale={[1, 1, 0.2]}><coneGeometry args={[0.2, 0.34, 3]} /><meshStandardMaterial color="#ff5a3d" /></mesh>
    {[1, -1].map((sd) => <group key={sd} position={[0.42, 0.08, sd * 0.2]}>
      <mesh><sphereGeometry args={[0.11, 16, 16]} /><meshStandardMaterial color="#ffffff" roughness={0.2} /></mesh>
      <mesh position={[0.04, 0, sd * 0.07]}><sphereGeometry args={[0.055, 12, 12]} /><meshBasicMaterial color="#111" /></mesh>
    </group>)}
    <mesh position={[0.66, -0.08, 0]} scale={[0.6, 0.35, 1]}><torusGeometry args={[0.08, 0.025, 8, 16, Math.PI]} /><meshStandardMaterial color="#8a1f1f" /></mesh>
  </group>;
};
export const Shock: React.FC<{ t: number; at: number; color: string }> = ({ t, at, color }) => {
  const e = t - at; if (e < 0 || e > 0.7) return null; const k = e / 0.7;
  return <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={0.3 + k * 6}><ringGeometry args={[0.8, 1.0, 64]} /><meshBasicMaterial color={color} transparent opacity={(1 - k) * 0.9} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></mesh>;
};
export const Spray: React.FC<{ t: number; at: number; n?: number }> = ({ t, at, n = 70 }) => {
  const e = t - at; if (e < 0 || e > 1.1) return null;
  return <>{[...Array(n)].map((_, i) => { const a = random(`a${i}${at}`) * Math.PI * 2, v = 1.6 + random(`v${i}${at}`) * 3.2, up = 1.5 + random(`u${i}${at}`) * 3.5;
    return <mesh key={i} position={[Math.cos(a) * v * e, Math.max(0.03, up * e - 4.9 * e * e), Math.sin(a) * v * e]}><sphereGeometry args={[0.035 + random(`s${i}`) * 0.05, 6, 6]} /><meshStandardMaterial color="#eaf7ff" emissive="#9fe3ff" emissiveIntensity={0.6} transparent opacity={1 - e / 1.1} /></mesh>; })}</>;
};
export const Haze: React.FC<{ t: number; tex: ReturnType<typeof useTextures> }> = ({ t, tex }) => {
  const geo = useMemo(() => { const g = new THREE.BufferGeometry(); const a = new Float32Array(700 * 3); for (let i = 0; i < 700; i++) { a[i * 3] = (random(`hx${i}`) - 0.5) * 30; a[i * 3 + 1] = random(`hy${i}`) * 12; a[i * 3 + 2] = (random(`hz${i}`) - 0.5) * 22; } g.setAttribute("position", new THREE.BufferAttribute(a, 3)); return g; }, []);
  return <points geometry={geo} position={[Math.sin(t * 0.3) * 0.6, Math.sin(t * 0.5) * 0.2, t * 0.15]}><pointsMaterial map={tex.dot} size={0.09} color="#d9c8ff" transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} /></points>;
};

// ------------------------------------------------------------------ heads in the world
type HeadState = { who: Who; x: number; y: number; z: number; kx: number; ky: number; tilt: number; mood: Mood; talk: number; look?: [number, number]; big?: number };
const heads = (t: number): HeadState[] => {
  const p = pucky(t);
  const pm: Mood = t < T.land ? "shock" : t < T.tada ? "dizzy" : t < T.look ? (t < T.tada + 0.9 ? "star" : "smug") : t < T.bonk ? "shock" : t < T.hook ? "dizzy" : "shock";
  const ptalk = pm === "shock" ? 0.75 + Math.sin(t * 30) * 0.15 : pm === "star" ? 0.5 : 0;
  const zl = (t > T.land + 0.1 && t < T.land + 1.1) || (t > T.bonk + 0.1 && t < T.crane + 0.6);
  const zhop = zl ? Math.abs(Math.sin(t * 11)) * 0.12 : 0;
  const bisSmug = t > T.whip && t < T.crane + 0.8;
  return [
    { who: "pucky", x: HOME.pucky[0], y: p.y, z: HOME.pucky[1], kx: p.kx, ky: p.ky, tilt: p.tilt, mood: pm, talk: ptalk, look: t > T.look && t < T.bonk ? [0, -1] : undefined, big: pm === "shock" ? 1.25 : 1 },
    { who: "zam", x: HOME.zam[0], y: zhop + Math.sin(t * 3) * 0.03, z: HOME.zam[1], kx: 1, ky: 1, tilt: zl ? Math.sin(t * 9) * 6 : Math.sin(t * 2) * 2, mood: zl ? "laugh" : t > T.look && t < T.bonk ? "shock" : "happy", talk: zl ? Math.abs(Math.sin(t * 14)) * 0.8 : t > T.look && t < T.bonk ? 0.6 : 0, look: [0.4, 0] },
    { who: "biscuit", x: HOME.biscuit[0], y: Math.sin(t * 2.6 + 1) * 0.03, z: HOME.biscuit[1], kx: 1, ky: 1, tilt: bisSmug ? -4 : Math.sin(t * 2) * 1.5, mood: bisSmug ? "smug" : "bored", talk: 0, look: bisSmug ? [-0.6, 0] : [-0.5, 0] },
  ];
};
const projector = new THREE.PerspectiveCamera(50, 1080 / 1920, 0.1, 400);
const toScreen = (x: number, y: number, z: number) => {
  const v = new THREE.Vector3(x, y, z); const vv = v.clone().applyMatrix4(projector.matrixWorldInverse); const depth = -vv.z;
  v.project(projector); return { sx: (v.x + 1) * 540, sy: (1 - v.y) * 960, depth, focal: 960 / Math.tan((projector.fov * Math.PI) / 360) };
};
const HeadShadows: React.FC<{ hs: HeadState[]; tex: ReturnType<typeof useTextures> }> = ({ hs, tex }) => <>{hs.map((h) => {
  const lift = h.y; const o = 0.7 * cl(1 - lift / 5); const s = R * 1.05 * h.kx * (1 - cl(lift / 8) * 0.5);
  return <mesh key={h.who} position={[h.x, 0.02, h.z]} rotation={[-Math.PI / 2, 0, 0]} scale={[s, s * 0.75, 1]}><planeGeometry args={[2, 2]} /><meshBasicMaterial map={tex.blob} transparent opacity={o} depthWrite={false} color="#000" /></mesh>;
})}</>;

export const Burst: React.FC<{ t: number; at: number; text: string; x: number; y: number; c1: string; c2: string; rot?: number }> = ({ t, at, text, x, y, c1, c2, rot = -8 }) => {
  const e = t - at; if (e < 0 || e > 0.85) return null;
  const s = e < 0.12 ? (e / 0.12) * 1.25 : e < 0.22 ? 1.25 - ((e - 0.12) / 0.1) * 0.25 : 1; const o = e > 0.65 ? 1 - (e - 0.65) / 0.2 : 1;
  const pts = [...Array(14)].map((_, i) => { const a = (i / 14) * Math.PI * 2, r = i % 2 ? 150 : 230; return `${Math.cos(a) * r * 1.35},${Math.sin(a) * r}`; }).join(" ");
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, opacity: o, zIndex: 6 }}>
    <svg width={660} height={500} viewBox="-330 -250 660 500" style={{ display: "block" }}>
      <polygon points={pts} fill={c2} stroke="#2a1b2e" strokeWidth={12} strokeLinejoin="round" />
      <text x={0} y={30} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={128} fill={c1} stroke="#2a1b2e" strokeWidth={14} paintOrder="stroke" letterSpacing={3}>{text}</text>
    </svg>
  </div>;
};

// ------------------------------------------------------------------ composition
export const ArenaDrop3D: React.FC = () => {
  useKidFont();
  const f = useCurrentFrame(); const { width, height } = useVideoConfig(); const t = f / FPS;
  const tex = useTextures();
  const c = camAt(t); applyCam(projector, c);
  const hs = heads(t);
  const roar = cl(Math.max(sm((t - T.land) / 0.2) * (1 - sm((t - T.land - 1.6) / 0.6)), sm((t - T.card) / 0.2) * (1 - sm((t - T.crane - 0.5) / 0.6)), sm((t - 9.3) / 0.5)));
  const flick = (at: number) => (t < at ? 0 : t < at + 0.12 ? (Math.floor(t * 60) % 2 ? 1 : 0.2) : 1);
  const pY = pucky(t).y;
  const proj = hs.map((h) => {
    const yc = h.y + (HEAD_H * h.ky) / 2;
    const ctr = toScreen(h.x, yc, h.z); const base = toScreen(h.x, h.y, h.z);
    return { h, ...ctr, bx: base.sx, by: base.sy, s: ((R / 175) * ctr.focal) / Math.max(0.3, ctr.depth) };
  }).filter((p) => p.depth > 0.4).sort((a, b) => b.depth - a.depth);
  const whipK = t > T.whip - 0.04 && t < T.whip + 0.3 ? Math.sin(((t - T.whip + 0.04) / 0.34) * Math.PI) : 0;
  const pScr = toScreen(0, Math.max(pY, 0) + HEAD_H * 0.9, 0);
  const bScr = toScreen(HOME.biscuit[0], HEAD_H + 0.25, HOME.biscuit[1]);
  const cardE = t - T.card, cardOn = cardE > 0 && t < T.crane + 0.15;
  const cardS = cardE < 0.14 ? cardE / 0.14 * 1.2 : cardE < 0.24 ? 1.2 - (cardE - 0.14) / 0.1 * 0.2 : 1;
  const flash = (at: number) => (t >= at && t < at + 0.1 ? 1 - (t - at) / 0.1 : 0);

  return (
    <AbsoluteFill style={{ background: "#05020f", overflow: "hidden" }}>
      <ThreeCanvas width={width} height={height} gl={{ antialias: true }} camera={{ fov: 52, near: 0.1, far: 400, position: [0, 10.4, 7.6] }}>
        <CamRig c={c} />
        <color attach="background" args={["#07031a"]} />
        <fog attach="fog" args={["#0b0524", 16, 62]} />
        <ambientLight intensity={0.18} color="#8f7bff" />
        <hemisphereLight args={["#3b2a7a", "#0a0614", 0.35]} />
        <MirrorIce />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}><planeGeometry args={[60, 26]} /><meshStandardMaterial map={tex.rink} transparent opacity={0.7} roughness={0.28} metalness={0.05} /></mesh>
        <Boards tex={tex} t={t} />
        <Crowd t={t} roar={roar} />
        <Jumbo t={t} tex={tex} />
        <pointLight position={[0, JUMBO_BOT - 0.4, 0]} intensity={60} distance={14} color="#ff2bd6" />
        <pointLight position={[-14, 5, -10]} intensity={140} distance={30} color="#22e3ff" />
        <pointLight position={[14, 5, -10]} intensity={140} distance={30} color="#ff2bd6" />
        <Spot at={[0, 0, 0]} on={1} color="#fff1d8" tex={tex} />
        <Spot at={[HOME.zam[0], 0, HOME.zam[1]]} on={flick(T.zamOn)} color="#bff4ff" tex={tex} />
        <Spot at={[HOME.biscuit[0], 0, HOME.biscuit[1]]} on={flick(T.bisOn)} color="#ffe2a6" tex={tex} />
        <HeadShadows hs={hs} tex={tex} />
        <Cable t={t} attached={t < T.snap || t >= T.hook} />
        <Fish t={t} />
        <Shock t={t} at={T.land} color="#9fe3ff" />
        <Shock t={t} at={T.bonk} color="#ffd23f" />
        <Spray t={t} at={T.land} />
        <Spray t={t} at={T.bonk} n={40} />
        <Haze t={t} tex={tex} />
      </ThreeCanvas>

      {/* heads: projected billboards */}
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>{(["pucky", "zam", "biscuit"] as Who[]).map((w) => <LitDefs key={w} id={`lit-${w}`} rim={RIM[w]} lead />)}</defs>
        {proj.map(({ h, bx, by, s }) => {
          const H = HEADS[h.who];
          return <g key={h.who} transform={`translate(${bx},${by}) scale(${s}) scale(${h.kx},${h.ky}) rotate(${h.tilt}) translate(0,-160)`}>
            <g filter={`url(#lit-${h.who})`}><H t={t} talk={h.talk} mood={h.mood} look={h.look} big={h.big} /></g>
          </g>;
        })}
      </svg>
      {/* unlit heads are darkened by a soft vignette patch instead of a filter (cheap) */}
      {proj.filter((p) => p.h.who !== "pucky").map(({ h, sx, sy, s }) => {
        const on = h.who === "zam" ? flick(T.zamOn) : flick(T.bisOn); if (on >= 1) return null;
        return <div key={`d${h.who}`} style={{ position: "absolute", left: sx - 260 * s, top: sy - 260 * s, width: 520 * s, height: 520 * s, borderRadius: "50%", background: "radial-gradient(#05020fd0 45%, #05020f00 72%)", opacity: 1 - on }} />;
      })}

      <Burst t={t} at={T.land} text="SPLAT!" x={cl(pScr.sx, 330, 750)} y={cl(pScr.sy - 260, 380, 900)} c1="#ffffff" c2="#22e3ff" />
      <Burst t={t} at={T.bonk} text="BONK!" x={cl(pScr.sx - 40, 330, 750)} y={cl(pScr.sy - 330, 380, 900)} c1="#2a1b2e" c2="#ffd23f" rot={7} />

      {cardOn && <div style={{ position: "absolute", left: cl(bScr.sx - 80, 120, 640), top: cl(bScr.sy - 520, 260, 900), transform: `rotate(${-6 + Math.sin(t * 5) * 2}deg) scale(${cardS})`, transformOrigin: "50% 100%", zIndex: 7 }}>
        <div style={{ width: 300, padding: "18px 0 14px", background: "#fff", border: "10px solid #2a1b2e", borderRadius: 26, textAlign: "center", fontFamily: KID_FONT, boxShadow: "14px 16px 0 #05020f" }}>
          <div style={{ fontSize: 34, fontWeight: 700, color: "#7c3aed", letterSpacing: 3 }}>SPLAT SCORE</div>
          <div style={{ fontSize: 150, fontWeight: 700, color: "#2a1b2e", lineHeight: 1 }}>10<span style={{ fontSize: 64, color: "#ff2bd6" }}>/10</span></div>
        </div>
        <div style={{ width: 20, height: 120, margin: "0 auto", background: "#b07a52", border: "6px solid #2a1b2e", borderTop: "none" }} />
      </div>}

      {/* whip-pan streaks + impact flashes */}
      {whipK > 0 && <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: whipK }}>
        {[...Array(26)].map((_, i) => <rect key={i} x={-200 + random(`wx${i}`) * 600} y={random(`wy${i}`) * 1920} width={700 + random(`ww${i}`) * 900} height={4 + random(`wh${i}`) * 16} fill={i % 3 ? "#ffffff" : "#22e3ff"} opacity={0.25 + random(`wo${i}`) * 0.4} />)}
      </svg>}
      <AbsoluteFill style={{ background: "#fff", opacity: Math.max(flash(T.land), flash(T.bonk)) * 0.75, mixBlendMode: "difference" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #0000 55%, #05020fcc 100%)" }} />
      <Watermark t={t} tag="3D TEST" />

      {/* audio */}
      <Audio src={staticFile("music_happy.mp3")} volume={0.22} />
      {([
        ["sfx/crack.wav", T.snap - 0.02, 0.55], ["whoosh.wav", 0.25, 0.7], ["sfx/splash.wav", T.land, 0.9], ["sfx/crowd.wav", T.land + 0.1, 0.45],
        ["sfx/boing.wav", T.land + 0.15, 0.4], ["sfx/shutter.mp3", T.zamOn, 0.8], ["sfx/shutter.mp3", T.bisOn, 0.8], ["sfx/boing.wav", T.tada, 0.6],
        ["whoosh.wav", T.fish + 0.1, 0.6], ["pop.wav", T.bonk, 1.0], ["sfx/splash.wav", T.bonk + 0.02, 0.6], ["whoosh.wav", T.whip - 0.05, 0.8],
        ["sfx/chime.wav", T.card, 0.7], ["sfx/crowd.wav", T.card + 0.05, 0.6], ["sfx/boing.wav", T.crane + 0.1, 0.35], ["sfx/boing.wav", T.crane + 0.7, 0.3],
        ["sfx/scrape.wav", T.hook, 0.5], ["whoosh.wav", T.lift + 0.1, 0.6], ["sfx/crowd.wav", 9.3, 0.35],
      ] as [string, number, number][]).map(([s, at, v], i) => <Sequence key={i} from={Math.round(at * FPS)}><Audio src={staticFile(s)} volume={v} /></Sequence>)}
    </AbsoluteFill>
  );
};
