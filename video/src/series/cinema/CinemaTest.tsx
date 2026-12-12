/**
 * Cinematic look test (10 s): snowy frozen pond in real 3D – pines, cabin, snowfall, fog,
 * warm low sun, depth-of-field (blurred world behind sharp heads), cuts every ~1.5 s,
 * one-word centre captions. Audio = SHOOTOUT FOREVER block 1 for a direct comparison.
 */
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Easing, Sequence, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import WORDS_RAW from "../../data/shootout_forever_words.json";
import { HEADS, KID_FONT, LitDefs, Mood, useKidFont, Who } from "../../heads/Heads";
import { Watermark } from "../../zam/Arena2";
import { W } from "../../episodes/heads_cupday";
import { mouthOpen } from "../../mascots/Gang";
import { Cam, CamRig, applyCam, canvasTex, drawOcto } from "../arena3d/ArenaDrop3D";

const FPS = 60;
export const CINEMA_TEST_FRAMES = 600;
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const io = (k: number) => Easing.inOut(Easing.cubic)(cl(k));
const back = (k: number) => Easing.out(Easing.back(1.8))(cl(k));
const v3 = (a: number[], b: number[], k: number) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

// ------------------------------------------------------------------ voice (first block of the episode)
const PLACE: Record<string, number> = { p_winner: 0.2, b_one: 2.1, h_twenty: 6.5 };
const RAW = (WORDS_RAW as W[]).filter((w) => PLACE[w.segment] !== undefined);
const SRC: Record<string, [number, number]> = {};
RAW.forEach((w) => { const s = SRC[w.segment]; SRC[w.segment] = s ? [s[0], w.end] : [w.start, w.end]; });
const WORDS: W[] = RAW.map((w) => { const d = PLACE[w.segment] - SRC[w.segment][0]; return { ...w, start: w.start + d, end: w.end + d }; });
const SEGW: Record<string, W[]> = {}; WORDS.forEach((w) => { (SEGW[w.segment] ??= []).push(w); });
const E = (id: string) => SEGW[id][SEGW[id].length - 1].end;
const CODE: Record<string, Who> = { p: "pucky", b: "biscuit", h: "helmy" };
const talk = (who: Who, t: number) => { const id = Object.keys(PLACE).find((s) => t >= PLACE[s] - 0.02 && t <= E(s) + 0.05); return id && CODE[id[0]] === who ? mouthOpen(SEGW[id], t) : 0; };
const TWENTY = WORDS.find((w) => w.segment === "h_twenty" && w.word.startsWith("twenty"))!.start;

const T = { shot1: 3.85, shot2: 5.15 };
const round = (t: number) => (t > TWENTY ? 3 : t < T.shot1 ? 0 : t < T.shot2 ? 1 : 2);

// ------------------------------------------------------------------ world layout
const R = 0.75, HEAD_H = (317 / 175) * R;
const PUCK0 = [-1.7, 0, 0.7], BIS = [1.9, 0, -0.25], NET = [2.75, 0, -0.35], HELMY = [0.2, 0, -2.6];
const shotArc = (t: number, at: number) => { const k = (t - at) / 0.55; if (k < 0 || k > 1) return 0; return k < 0.45 ? Easing.in(Easing.quad)(k / 0.45) : 1 - Easing.out(Easing.quad)((k - 0.45) / 0.55); };
const puckyPos = (t: number) => { const a = Math.max(shotArc(t, T.shot1), shotArc(t, T.shot2)); return { p: [lerp(PUCK0[0], BIS[0] - 0.9, a), Math.sin(a * Math.PI) * 0.7, lerp(PUCK0[2], BIS[2] + 0.15, a)], a }; };

type H3 = { who: Who; p: number[]; mood: Mood; talk: number; kx: number; ky: number; tilt: number; look?: [number, number]; big?: number; extra?: Record<string, number> };
const heads3D = (t: number): H3[] => {
  const { p, a } = puckyPos(t);
  const dizzy = (t > T.shot1 + 0.3 && t < T.shot1 + 1.1) || (t > T.shot2 + 0.3 && t < PLACE.h_twenty);
  const hit = (at: number) => t > at + 0.22 && t < at + 0.45;
  const out: H3[] = [
    { who: "pucky", p, mood: t > TWENTY ? "shock" : dizzy ? "dizzy" : t < T.shot1 - 0.3 ? "angry" : "laugh", talk: talk("pucky", t), kx: a > 0.9 ? 0.75 : 1, ky: a > 0.9 ? 1.25 : 1 + Math.sin(t * 3) * 0.02, tilt: a * 30 + (dizzy ? Math.sin(t * 9) * 8 : 0), look: [1, 0], big: t > TWENTY ? 1.3 : 1 },
    { who: "biscuit", p: BIS, mood: hit(T.shot1) || hit(T.shot2) ? "shock" : t > PLACE.b_one && t < E("b_one") + 0.3 ? "smug" : t < T.shot1 ? "angry" : "bored", talk: talk("biscuit", t), kx: hit(T.shot1) || hit(T.shot2) ? 1.15 : 1, ky: hit(T.shot1) || hit(T.shot2) ? 0.88 : 1 + Math.sin(t * 2.6) * 0.015, tilt: 0, look: [-1, 0] },
  ];
  if (t > PLACE.h_twenty - 0.35) { const k = back((t - PLACE.h_twenty + 0.35) / 0.35); out.push({ who: "helmy", p: [HELMY[0], (k - 1) * 1.5, HELMY[2]], mood: t > TWENTY ? "shock" : "happy", talk: talk("helmy", t), kx: 1, ky: 1, tilt: Math.sin(t * 3) * 3, extra: { visor: t > TWENTY ? 1 : 0 } }); }
  return out;
};

// ------------------------------------------------------------------ cameras: a cut every ~1.5 s
type Shot = { t: number; a: Cam; b: Cam; dof: number };
const C = (pos: number[], tgt: number[], fov = 40, roll = 0): Cam => ({ pos, tgt, fov, roll });
const SHOTS: Shot[] = [
  { t: 0, a: C([0.6, 1.35, 6.9], [-1.4, 1.05, 0.7], 50), b: C([0.2, 1.25, 6.0], [-1.5, 1.0, 0.7], 50), dof: 6 }, // Pucky close, push-in
  { t: 1.75, a: C([-7.2, 1.7, 4.2], [1.9, 1.0, -0.25], 42), b: C([-6.8, 1.6, 3.3], [1.9, 1.0, -0.25], 42), dof: 3 }, // over-shoulder to Biscuit
  { t: 3.55, a: C([0.4, 4.2, 11.5], [0.2, 0.8, -0.5], 46), b: C([0.3, 3.4, 10.2], [0.2, 0.8, -0.5], 46), dof: 0 }, // wide crane (shot 1)
  { t: 4.75, a: C([6.6, 1.3, 4.9], [1.7, 1.0, -0.25], 46), b: C([6.1, 1.2, 4.3], [1.7, 1.0, -0.25], 46), dof: 5 }, // Biscuit close (save 2)
  { t: 6.1, a: C([-11, 9.5, 15], [0.2, 0.4, -1.0], 48), b: C([-6.0, 5.0, 11.0], [0.2, 0.7, -1.5], 48), dof: 0 }, // aerial establishing → Helmy
  { t: 8.05, a: C([0.25, 1.25, 5.2], [0.2, 1.0, -2.6], 40), b: C([0.2, 1.15, 4.5], [0.2, 1.0, -2.6], 40), dof: 4 }, // Helmy close, push-in
];
const shotAt = (t: number) => { let i = 0; SHOTS.forEach((s, j) => { if (t >= s.t) i = j; }); return i; };
const camAt = (t: number): { c: Cam; dof: number } => {
  const i = shotAt(t), s = SHOTS[i], e = SHOTS[i + 1]?.t ?? 10;
  const k = io((t - s.t) / (e - s.t));
  let c: Cam = { pos: v3(s.a.pos, s.b.pos, k), tgt: v3(s.a.tgt, s.b.tgt, k), fov: lerp(s.a.fov, s.b.fov, k), roll: 0 };
  // handheld drift + impact shake
  const n = (q: string, f: number) => Math.sin(t * f + random(q) * 6) * 0.025;
  c = { ...c, pos: [c.pos[0] + n("hx", 0.9), c.pos[1] + n("hy", 1.3), c.pos[2]] };
  const sh = [T.shot1 + 0.22, T.shot2 + 0.22].reduce((m, h) => m + (t >= h && t < h + 0.35 ? Math.pow(1 - (t - h) / 0.35, 2) : 0), 0);
  if (sh > 0) { const r = (q: string) => (random(`${q}${Math.floor(t * 60)}`) - 0.5) * 0.18 * sh; c = { ...c, pos: [c.pos[0] + r("x"), c.pos[1] + r("y"), c.pos[2]], roll: r("r") * 0.5 }; }
  return { c, dof: s.dof };
};

// ------------------------------------------------------------------ textures & world
const useWorldTex = () => useMemo(() => {
  const sky = canvasTex(16, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#1f63c9"); gr.addColorStop(0.42, "#6fb2f2"); gr.addColorStop(0.6, "#ffe1b8"); gr.addColorStop(1, "#fff0d8"); g.fillStyle = gr; g.fillRect(0, 0, 16, 512); });
  const snow = canvasTex(512, 512, (g) => { g.fillStyle = "#f4f8ff"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${170 + Math.random() * 40},${195 + Math.random() * 30},235,${Math.random() * 0.16})`; g.beginPath(); g.arc(Math.random() * 512, Math.random() * 512, 2 + Math.random() * 14, 0, 7); g.fill(); } }, [14, 14]);
  const ice = canvasTex(1024, 1024, (g) => {
    const gr = g.createRadialGradient(512, 512, 60, 512, 512, 512); gr.addColorStop(0, "#e8f8ff"); gr.addColorStop(0.8, "#b8e6fb"); gr.addColorStop(1, "#f2fbff"); g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
    g.strokeStyle = "rgba(255,255,255,0.55)"; for (let i = 0; i < 140; i++) { g.lineWidth = 1 + Math.random() * 2; g.beginPath(); const x = Math.random() * 1024, y = Math.random() * 1024; g.moveTo(x, y); g.quadraticCurveTo(x + Math.random() * 120 - 60, y + Math.random() * 40, x + Math.random() * 200 - 100, y + Math.random() * 60 - 30); g.stroke(); }
    g.fillStyle = "rgba(230,40,60,0.75)"; g.fillRect(0, 500, 1024, 10); // red centre line, hand-painted
    drawOcto(g, 860, 300, 0.55); // hidden octopus frozen in the ice
  });
  const blob = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, "rgba(20,30,60,0.55)"); gr.addColorStop(1, "rgba(20,30,60,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
  const cloud = canvasTex(256, 128, (g) => { for (let i = 0; i < 14; i++) { const gr = g.createRadialGradient(40 + i * 13, 70 + Math.sin(i) * 14, 4, 40 + i * 13, 70 + Math.sin(i) * 14, 46); gr.addColorStop(0, "rgba(255,255,255,0.75)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 128); } });
  const smoke = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, "rgba(235,235,240,0.7)"); gr.addColorStop(1, "rgba(235,235,240,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
  const flake = canvasTex(32, 32, (g) => { const gr = g.createRadialGradient(16, 16, 1, 16, 16, 16); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); });
  const signs = ["ROUND 1", "ROUND 2", "ROUND 3", "ROUND 20?!"].map((txt, i) => canvasTex(512, 256, (g) => {
    g.fillStyle = "#7a4a22"; g.fillRect(0, 0, 512, 256); g.strokeStyle = "#5a3416"; g.lineWidth = 6; for (let y = 40; y < 256; y += 52) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y + 3); g.stroke(); }
    g.fillStyle = "#ffe7a3"; g.font = "bold 46px Georgia"; g.textAlign = "center"; g.fillText("SHOOTOUT", 256, 78);
    g.fillStyle = i === 3 ? "#ff4a3a" : "#ffffff"; g.font = `bold ${i === 3 ? 86 : 100}px Georgia`; g.fillText(txt, 256, 190);
    g.fillStyle = "rgba(255,255,255,0.9)"; g.beginPath(); g.ellipse(256, 8, 260, 22, 0, 0, 7); g.fill(); // snow on top
  }));
  return { sky, snow, ice, blob, cloud, smoke, flake, signs };
}, []);

const Pines: React.FC = () => {
  const { green, caps, trunks } = useMemo(() => {
    const N = 170; const tiers = 3;
    const green = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1.6, 9), new THREE.MeshStandardMaterial({ color: "#1f4d3a", roughness: 0.9 }), N * tiers);
    const caps = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 0.7, 9), new THREE.MeshStandardMaterial({ color: "#f6fbff", roughness: 0.8 }), N * tiers);
    const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.16, 1, 6), new THREE.MeshStandardMaterial({ color: "#4a2f1c" }), N);
    const m = new THREE.Matrix4(); const q = new THREE.Quaternion(); let j = 0, nt = 0;
    for (let i = 0; i < N; i++) {
      const a = random(`pa${i}`) * Math.PI * 2, r = 10.5 + random(`pr${i}`) * 38;
      const x = Math.cos(a) * r, z = Math.sin(a) * r - 4, h = 2.6 + random(`ph${i}`) * 3.4;
      if (z > 6 && Math.abs(x) < 9) continue; // keep the foreground open
      m.compose(new THREE.Vector3(x, 0.5, z), q, new THREE.Vector3(1, 1, 1)); trunks.setMatrixAt(nt++, m);
      for (let k = 0; k < tiers; k++) {
        const w = (h / 3.2) * (1.05 - k * 0.27), y = 1 + k * h * 0.27;
        m.compose(new THREE.Vector3(x, y + 0.6, z), q, new THREE.Vector3(w, h * 0.32, w)); green.setMatrixAt(j, m);
        m.compose(new THREE.Vector3(x, y + 0.95, z), q, new THREE.Vector3(w * 0.72, h * 0.25, w * 0.72)); caps.setMatrixAt(j, m); j++;
      }
    }
    green.count = j; caps.count = j; trunks.count = nt;
    return { green, caps, trunks };
  }, []);
  return <><primitive object={green} /><primitive object={caps} /><primitive object={trunks} /></>;
};

const Cabin: React.FC<{ t: number; tex: ReturnType<typeof useWorldTex> }> = ({ t, tex }) => (
  <group position={[-7.5, 0, -9]} rotation={[0, 0.5, 0]}>
    <mesh position={[0, 1.4, 0]}><boxGeometry args={[4.4, 2.8, 3.4]} /><meshStandardMaterial color="#7a4524" roughness={0.9} /></mesh>
    {[...Array(6)].map((_, i) => <mesh key={i} position={[0, 0.25 + i * 0.47, 1.72]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.2, 0.2, 4.5, 8]} /><meshStandardMaterial color={i % 2 ? "#6b3a1d" : "#83502c"} /></mesh>)}
    <mesh position={[0, 3.35, 0]} rotation={[0, 0, 0]}><coneGeometry args={[3.5, 1.6, 4]} /><meshStandardMaterial color="#f4f8ff" roughness={0.8} /></mesh>
    <mesh position={[0.8, 1.6, 1.72]}><planeGeometry args={[1.0, 0.8]} /><meshStandardMaterial color="#ffb347" emissive="#ff9a2a" emissiveIntensity={1.6} /></mesh>
    <mesh position={[-1.0, 1.0, 1.72]}><planeGeometry args={[0.9, 1.9]} /><meshStandardMaterial color="#3a2010" /></mesh>
    <mesh position={[1.4, 3.9, -0.4]}><boxGeometry args={[0.5, 1.4, 0.5]} /><meshStandardMaterial color="#6a5a55" /></mesh>
    {[...Array(7)].map((_, i) => { const k = ((t * 0.18 + i / 7) % 1); return <sprite key={i} position={[1.4 + k * 1.6, 4.7 + k * 4, -0.4 - k]} scale={[0.6 + k * 2.4, 0.6 + k * 2.4, 1]}><spriteMaterial map={tex.smoke} transparent opacity={0.65 * (1 - k)} depthWrite={false} /></sprite>; })}
  </group>
);

const Net3D: React.FC = () => (
  <group position={NET as [number, number, number]} rotation={[0, -Math.PI / 2, 0]}>
    {[[-0.9, 0.6], [0.9, 0.6]].map(([x], i) => <mesh key={i} position={[x, 0.6, 0]}><cylinderGeometry args={[0.05, 0.05, 1.2, 10]} /><meshStandardMaterial color="#e0262f" /></mesh>)}
    <mesh position={[0, 1.2, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.05, 0.05, 1.85, 10]} /><meshStandardMaterial color="#e0262f" /></mesh>
    <mesh position={[0, 0.6, -0.45]}><boxGeometry args={[1.8, 1.2, 0.9]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.28} wireframe /></mesh>
  </group>
);

const Snowfall: React.FC<{ t: number; tex: ReturnType<typeof useWorldTex> }> = ({ t, tex }) => {
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const N = 2600, H = 14;
  const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const y0 = random(`sy${i}`) * H, sp = 0.5 + random(`ss${i}`) * 0.6;
    pos[i * 3] = (random(`sx${i}`) - 0.5) * 40 + Math.sin(t * 0.8 + i) * 0.3;
    pos[i * 3 + 1] = (((y0 - t * sp) % H) + H) % H;
    pos[i * 3 + 2] = (random(`sz${i}`) - 0.5) * 40 - 2;
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  return <points geometry={geo}><pointsMaterial map={tex.flake} size={0.09} transparent depthWrite={false} color="#ffffff" sizeAttenuation /></points>;
};

const World: React.FC<{ t: number; c: Cam; hs: H3[] }> = ({ t, c, hs }) => {
  const tex = useWorldTex();
  const { width, height } = useVideoConfig();
  return <ThreeCanvas width={width} height={height} gl={{ antialias: true }} camera={{ fov: 40, near: 0.1, far: 400, position: [0, 2, 8] }}>
    <CamRig c={c} />
    <color attach="background" args={["#9fcaf2"]} />
    <fog attach="fog" args={["#dfeaf8", 22, 95]} />
    <hemisphereLight args={["#e4f2ff", "#fff6ea", 1.7]} />
    <directionalLight position={[-20, 9, -25]} intensity={2.4} color="#ffd29a" />
    <directionalLight position={[10, 12, 15]} intensity={1.1} color="#ffffff" />
    <mesh scale={[-1, 1, 1]}><sphereGeometry args={[180, 32, 16]} /><meshBasicMaterial map={tex.sky} side={THREE.BackSide} fog={false} /></mesh>
    {/* low sun + clouds */}
    <sprite position={[-60, 18, -110]} scale={[60, 60, 1]}><spriteMaterial map={tex.flake} color="#fff1cf" transparent fog={false} /></sprite>
    {[...Array(9)].map((_, i) => <sprite key={i} position={[(random(`cx${i}`) - 0.5) * 220 + t * 0.6, 34 + random(`cy${i}`) * 26, -120 - random(`cz${i}`) * 30]} scale={[70, 30, 1]}><spriteMaterial map={tex.cloud} transparent fog={false} opacity={0.9} /></sprite>)}
    {/* distant mountains */}
    {[...Array(7)].map((_, i) => <mesh key={i} position={[-90 + i * 30, 0, -120 - random(`mz${i}`) * 20]}><coneGeometry args={[28 + random(`mr${i}`) * 12, 30 + random(`mh${i}`) * 22, 6]} /><meshStandardMaterial color="#c9daf0" roughness={1} /></mesh>)}
    {/* snow ground + pond */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}><planeGeometry args={[300, 300]} /><meshStandardMaterial map={tex.snow} roughness={1} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, -0.5]}><circleGeometry args={[7.5, 64]} /><meshStandardMaterial map={tex.ice} roughness={0.12} metalness={0.15} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -0.5]}><torusGeometry args={[7.7, 0.45, 8, 64]} /><meshStandardMaterial color="#f7fbff" roughness={1} /></mesh>
    {[...Array(26)].map((_, i) => { const a = (i / 26) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 8.4, 0.2, Math.sin(a) * 8.4 - 0.5]} scale={[1 + random(`sb${i}`), 0.5 + random(`sh${i}`) * 0.4, 1]}><sphereGeometry args={[0.6, 10, 8]} /><meshStandardMaterial color="#f2f7ff" roughness={1} /></mesh>; })}
    <Pines />
    <Cabin t={t} tex={tex} />
    <Net3D />
    {/* wooden round sign on the bank */}
    <group position={[-0.6, 0, -6.4]}>
      {[-1.1, 1.1].map((x) => <mesh key={x} position={[x, 1.1, 0]}><cylinderGeometry args={[0.08, 0.1, 2.2, 8]} /><meshStandardMaterial color="#5a3416" /></mesh>)}
      <mesh position={[0, 1.75, 0.06]}><planeGeometry args={[2.8, 1.4]} /><meshStandardMaterial map={tex.signs[round(t)]} roughness={0.8} /></mesh>
    </group>
    {/* blob shadows under the heads */}
    {hs.map((h) => <mesh key={h.who} rotation={[-Math.PI / 2, 0, 0]} position={[h.p[0], 0.03, h.p[2]]} scale={Math.max(0.2, 1 - h.p[1] * 0.6)}><planeGeometry args={[1.9, 1.9]} /><meshBasicMaterial map={tex.blob} transparent depthWrite={false} /></mesh>)}
    <Snowfall t={t} tex={tex} />
  </ThreeCanvas>;
};

// ------------------------------------------------------------------ projected heads
const RIM: Record<Who, string> = { pucky: "#ffb36b", zam: "#bfe9ff", biscuit: "#ffd27a", helmy: "#bff8ff", clubby: "#ffe08a", agenty: "#ffb0e6" };
const projector = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.1, 400);
const toScreen = (x: number, y: number, z: number) => {
  const v = new THREE.Vector3(x, y, z); const vv = v.clone().applyMatrix4(projector.matrixWorldInverse);
  v.project(projector); return { sx: (v.x + 1) * 540, sy: (1 - v.y) * 960, depth: -vv.z, focal: 960 / Math.tan((projector.fov * Math.PI) / 360) };
};

// ------------------------------------------------------------------ one-word captions (centre)
const KW = new Set(["shootout", "winner", "one", "twenty"]);
const WordCap: React.FC<{ t: number }> = ({ t }) => {
  const w = WORDS.find((x, i) => t >= x.start - 0.03 && t < (WORDS[i + 1]?.start ?? x.end + 0.5) - 0.03 && t <= x.end + 0.45);
  if (!w) return null;
  const age = t - w.start; const s = age < 0.08 ? lerp(0.6, 1.12, age / 0.08) : lerp(1.12, 1, cl((age - 0.08) / 0.1));
  const kw = KW.has(w.word.toLowerCase().replace(/[^a-z]/g, ""));
  return <div style={{ position: "absolute", left: 60, right: 170, top: 1360, textAlign: "center", zIndex: 8, transform: `scale(${s}) rotate(-3deg)`, fontFamily: KID_FONT, fontWeight: 700, fontStyle: "italic", fontSize: 128, lineHeight: 1, color: kw ? "#ffd23f" : "#ffffff", WebkitTextStroke: "18px #14121c", paintOrder: "stroke fill", textShadow: "0 10px 0 #14121c, 0 18px 30px #0008", letterSpacing: 1 }}>{w.display.replace(/[.,!?…]+$/, w.display.endsWith("?!") ? "?!" : w.display.endsWith("!") ? "!" : w.display.endsWith(".") ? "." : "").toUpperCase()}</div>;
};

// ------------------------------------------------------------------ composition
export const CinemaTest: React.FC = () => {
  useKidFont();
  const f = useCurrentFrame(); const t = f / FPS;
  const { c, dof } = camAt(t); applyCam(projector, c);
  const hs = heads3D(t);
  const proj = hs.map((h) => {
    const base = toScreen(h.p[0], h.p[1], h.p[2]); const ctr = toScreen(h.p[0], h.p[1] + HEAD_H / 2, h.p[2]);
    return { h, bx: base.sx, by: base.sy, depth: ctr.depth, s: ((R / 175) * ctr.focal) / Math.max(0.3, ctr.depth) };
  }).filter((p) => p.depth > 0.6 && p.s < 7).sort((a, z) => z.depth - a.depth);
  const cut = SHOTS.some((s) => s.t > 0 && t >= s.t && t < s.t + 0.06);
  const fg = [...Array(16)].map((_, i) => { const sp = 120 + random(`fs${i}`) * 140, H = 2300; return { x: (random(`fx${i}`) * 1180 - 50) + Math.sin(t * 1.2 + i) * 40, y: (((random(`fy${i}`) * H + t * sp) % H) + H) % H - 200, r: 10 + random(`fr${i}`) * 26 }; });
  const sfx: [string, number, number][] = [["whoosh.wav", T.shot1, 0.8], ["pop.wav", T.shot1 + 0.25, 0.9], ["sfx/boing.wav", T.shot1 + 0.3, 0.5], ["whoosh.wav", T.shot2, 0.8], ["pop.wav", T.shot2 + 0.25, 0.9], ["sfx/boing.wav", T.shot2 + 0.3, 0.5], ["whoosh.wav", 6.05, 0.5], ["sfx/horn.wav", TWENTY, 0.45], ["whoosh.wav", 8.0, 0.5]];

  return (
    <AbsoluteFill style={{ background: "#cfe3f5", overflow: "hidden" }}>
      {/* depth of field: the world is blurred behind sharp heads in close shots */}
      <AbsoluteFill style={{ filter: dof ? `blur(${dof}px) saturate(1.18)` : "saturate(1.18)" }}><World t={t} c={c} hs={hs} /></AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>{(Object.keys(RIM) as Who[]).map((w) => <LitDefs key={w} id={`lit-${w}`} rim={RIM[w]} lead />)}</defs>
        {proj.map(({ h, bx, by, s }) => { const Hd = HEADS[h.who] as React.FC<Record<string, unknown>>; return <g key={h.who} transform={`translate(${bx},${by}) scale(${s}) scale(${h.kx},${h.ky}) rotate(${h.tilt}) translate(0,-160)`}><g filter={`url(#lit-${h.who})`}><Hd t={t} talk={h.talk} mood={h.mood} look={h.look} big={h.big} {...(h.extra ?? {})} /></g></g>; })}
      </svg>
      {/* warm sun glare + light leak + foreground bokeh snow */}
      <AbsoluteFill style={{ background: "radial-gradient(circle at 8% 12%, #fff3d299 0%, #ffd9a033 22%, transparent 45%)", mixBlendMode: "screen" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs><radialGradient id="bk"><stop offset="0" stopColor="#fff" stopOpacity={0.85} /><stop offset="0.6" stopColor="#fff" stopOpacity={0.35} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></radialGradient></defs>
        {fg.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.r} fill="url(#bk)" />)}
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 62%, #0a1a3a55 100%)" }} />
      {/* letterbox-ish cinematic grade */}
      <AbsoluteFill style={{ background: "linear-gradient(#0a142833, transparent 12%, transparent 88%, #0a142844)" }} />
      {cut && <AbsoluteFill style={{ background: "#fff", opacity: 0.18 }} />}
      <WordCap t={t} />
      <Watermark t={t} tag="ROUND 20" />
      {Object.keys(PLACE).map((id) => <Sequence key={id} from={Math.round(PLACE[id] * FPS)}><Audio src={staticFile("ep/shootout-forever.mp3")} startFrom={Math.max(0, Math.round((SRC[id][0] - 0.03) * FPS))} endAt={Math.round((SRC[id][1] + 0.08) * FPS)} /></Sequence>)}
      <Audio src={staticFile("music_cinema_test.mp3")} volume={0.22} />
      {sfx.map(([s, at, v], i) => <Sequence key={i} from={Math.round(at * FPS)} durationInFrames={150}><Audio src={staticFile(s)} volume={v} /></Sequence>)}
    </AbsoluteFill>
  );
};
