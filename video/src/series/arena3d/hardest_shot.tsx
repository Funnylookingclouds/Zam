/** PUCKY 3D: "108.8" – the hardest shot ever measured (58 s, six 10 s blocks).
 *  3D blocks (three.js world + projected 2D ZAM Heads) alternate with 2D blocks:
 *   B1 3D arena: giant shadow + giant stick over Pucky, crane up the endless shaft, wind-up → PAUSE
 *   B2 retro LED radar board: speed counts to 108.8, highway gag
 *   B3 3D PUCKY CAM: WHACK → 0.4 s flight blue line → net, goal light, Biscuit blinked, slow-mo replay with timer
 *   B4 X-ray lab: the stick bends like a bow and snaps back (BOING), Clubby bends himself
 *   B5 Agenty's gold office: extra-long stick permit, SIGNED!, stick grows out of frame
 *   B6 3D arena: jumbotron 108.8 vs 108.5, Pucky begs for slower, "Again!" → frame 0 (loop)
 *  Facts: Zdeno Chara 108.8 mph, 2012 All-Star Skills Competition (NHL.com, Guinness); Shea Weber 108.5 mph in 2015
 *  (NHL.com); Chara 6-foot-9, tallest player in NHL history; league exemption for an extra-long stick.
 *  "Under half a second" = 64 ft blue line → goal line at 108.8 mph (≈160 ft/s) ≈ 0.4 s. No player is shown. */
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Easing, Sequence, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import WORDS_RAW from "../../data/hardest_shot_words.json";
import { HEADS, KID_FONT, LitDefs, Mood, useKidFont, Who } from "../../heads/Heads";
import { Watermark } from "../../zam/Arena2";
import { Octo, W } from "../../episodes/heads_cupday";
import { mouthOpen } from "../../mascots/Gang";
import { Boards, Burst, Cam, CamRig, Crowd, Haze, Jumbo, MirrorIce, Shock, Spot, Spray, applyCam, canvasTex, drawOcto, useTextures } from "./ArenaDrop3D";

const FPS = 60;
const END = 58.0;
export const HARDEST_SHOT_FRAMES = Math.round(END * FPS);
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const sm = (k: number) => { const x = cl(k); return x * x * (3 - 2 * x); };
const io = (k: number) => Easing.inOut(Easing.cubic)(cl(k));
const back = (k: number) => Easing.out(Easing.back(1.8))(cl(k));
const v3 = (a: number[], b: number[], k: number) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

// ------------------------------------------------------------------ voice placement
const RAW = WORDS_RAW as W[];
const PLACE: Record<string, number> = {
  p_who: 0.25, h_tall: 2.0, p_mommy: 6.25,
  h_chara: 10.4, h_mph: 13.3, p_highway: 16.45, b_goalie: 18.25,
  z_half: 20.55, p_aah: 24.03, b_blink: 25.95,
  h_bow: 30.5, z_boing: 33.3, c_bend: 35.75,
  a_long: 40.5, a_sign: 43.2, p_faster: 46.2,
  h_weber: 50.3, p_slower: 54.3, b_again: 56.4,
};
const SRC: Record<string, [number, number]> = {};
RAW.forEach((w) => { const s = SRC[w.segment]; SRC[w.segment] = s ? [s[0], w.end] : [w.start, w.end]; });
const WORDS: W[] = RAW.map((w) => { const d = PLACE[w.segment] - SRC[w.segment][0]; return { ...w, start: w.start + d, end: w.end + d }; });
const SEGW: Record<string, W[]> = {}; WORDS.forEach((w) => { (SEGW[w.segment] ??= []).push(w); });
const S = (id: string) => PLACE[id];
const E = (id: string) => SEGW[id][SEGW[id].length - 1].end;
const wIn = (id: string, d: string) => SEGW[id].find((w) => w.word.toLowerCase().replace(/[^a-z0-9]/g, "").startsWith(d))!.start;
const CODE: Record<string, Who> = { p: "pucky", z: "zam", b: "biscuit", h: "helmy", c: "clubby", a: "agenty" };
const speakingSeg = (t: number) => Object.keys(PLACE).find((id) => t >= S(id) - 0.02 && t <= E(id) + 0.05);
const talk = (who: Who, t: number) => { const id = speakingSeg(t); return id && CODE[id[0]] === who ? mouthOpen(SEGW[id], t) : 0; };
const on = (id: string, t: number, pre = 0.25, post = 0.5) => t >= S(id) - pre && t <= E(id) + post;
const CHUNKS: W[][] = (() => {
  const out: W[][] = []; let cur: W[] = [];
  WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (cur.length === 3 || /[.?!,:…—]$/.test(w.display) || !n || n.segment !== w.segment) { out.push(cur); cur = []; } });
  return out;
})();

const T = {
  tap: 0.3, windup0: 7.2, windup1: 9.3, freeze: 9.82,
  radar: 10.4, count0: 13.35, count1: 15.65, cars: 16.45, bisPop: 18.05,
  swing: 23.82, whack: 24.0, goal: 24.42, bisCut: 24.62, replay: 27.7,
  bow: 0, snap: 34.15, wedid: 0, clubPop: 35.45,
  stickGrow0: 40.6, stamp: 0, pPop: 46.1, mega: 47.4,
  jumboNums: 50.0, slowerCut: 54.0, againCut: 56.22, whipHome: 57.45,
};
T.bow = wIn("h_bow", "bow"); T.wedid = wIn("c_bend", "we"); T.stamp = wIn("a_sign", "sign");
const BLOCK = (t: number) => Math.min(5, Math.floor(t / 10));

// ------------------------------------------------------------------ 3D world
const R = 0.75, HEAD_H = (317 / 175) * R;
const P0 = [7.6, 0, 0]; // Pucky on the blue line
const NET_X = 26.6, BIS = [25.9, 0, 0.72];
const PIV = [4.0, 7.5, -0.7], STICK_L = 7.6;
const TH_REST = Math.atan2(1.7, 7.4), TH_WIND = -1.55, TH_FOLLOW = 1.5;

const stickAngle = (t: number) => {
  const b = BLOCK(t);
  if (b === 0) {
    if (t < T.windup0) return TH_REST - Math.abs(Math.sin(t * 6)) * 0.04 * (t < 2 ? 1 : 0.4);
    if (t < T.windup1) return lerp(TH_REST, TH_WIND, io((t - T.windup0) / (T.windup1 - T.windup0)));
    if (t < 9.6) return TH_WIND + Math.sin((t - T.windup1) * 6) * 0.02;
    return lerp(TH_WIND, -0.75, Easing.in(Easing.quad)(cl((t - 9.6) / 0.22)));
  }
  if (b === 2) {
    if (t < T.swing) return TH_WIND + Math.sin(t * 2) * 0.03;
    if (t < T.whack) return lerp(TH_WIND, TH_REST, Easing.in(Easing.quad)((t - T.swing) / (T.whack - T.swing)));
    if (t < T.replay) return lerp(TH_REST, TH_FOLLOW, Easing.out(Easing.cubic)(cl((t - T.whack) / 0.25)));
    return TH_FOLLOW;
  }
  return TH_REST - Math.abs(Math.sin(t * 6)) * 0.03;
};
const FLIGHT = (k: number) => [lerp(P0[0], NET_X + 0.45, k), 0.02 + Math.sin(k * Math.PI) * 0.35 + k * 0.1, lerp(0, -0.42, k)];
const puckyWorld = (t: number) => {
  const b = BLOCK(t);
  let p = [...P0], kx = 1, ky = 1, tilt = 0;
  if (b === 0 || b === 5) { p[0] += Math.sin(t * 43) * 0.012; tilt = Math.sin(t * 31) * 2.5; if (t > T.windup0 && t < 10) { kx = 0.96; ky = 1.04; } }
  if (b === 2) {
    if (t < T.whack) { tilt = Math.sin(t * 31) * 2; }
    else if (t < T.goal) { p = FLIGHT((t - T.whack) / (T.goal - T.whack)); kx = 1.25; ky = 0.8; tilt = -10; }
    else if (t < T.replay) { p = FLIGHT(1); const e = t - T.goal; const j = Math.sin(e * 30) * Math.exp(-e * 5); kx = 0.72 + j * 0.15; ky = 1.12 - j * 0.1; tilt = Math.sin(e * 20) * 6 * Math.exp(-e * 2); }
    else { const k = cl((t - T.replay - 0.25) / 2.0); p = FLIGHT(k); kx = k > 0 && k < 1 ? 1.15 : 1; ky = k > 0 && k < 1 ? 0.9 : 1; tilt = k > 0 && k < 1 ? -8 : 0; }
  }
  return { p, kx, ky, tilt };
};
type H3 = { who: Who; p: number[]; kx: number; ky: number; tilt: number; mood: Mood; talk: number; look?: [number, number]; big?: number; blink?: number };
const heads3D = (t: number): H3[] => {
  const b = BLOCK(t); const pw = puckyWorld(t);
  let pm: Mood = "shock", pt = talk("pucky", t);
  if (b === 0) pm = on("p_mommy", t, 0.1, 0.6) ? "sad" : "shock";
  if (b === 2) { pm = t < T.whack ? "shock" : t < T.goal ? "shock" : t < T.replay ? "dizzy" : "shock"; if (t >= T.whack && t < T.goal + 0.2) pt = Math.max(pt, 0.9); if (t >= T.replay) pt = 0.8; }
  if (b === 5) pm = t < T.slowerCut ? "happy" : t < T.againCut ? "love" : "shock";
  if (pm === "shock" && pt === 0 && !(b === 0 && t < 0.25)) pt = 0.35;
  const bisBlink = (t > T.whack - 0.05 && t < T.bisCut + 0.35) || (t > T.replay + 1.6 && t < T.replay + 2.4) ? 1 : 0;
  const bm: Mood = b === 5 && t > T.againCut ? (t > wIn("b_again", "again") ? "smug" : "bored") : b === 2 && t > T.bisCut + 0.4 && t < T.replay ? "bored" : "bored";
  return [
    { who: "pucky", p: pw.p, kx: pw.kx, ky: pw.ky, tilt: pw.tilt, mood: pm, talk: pt, big: pm === "shock" ? 1.25 : 1, look: b === 2 && t < T.whack ? [0, 0] : b === 5 && t > T.againCut ? [1, 0] : [0.3, 0] },
    { who: "biscuit", p: [BIS[0], Math.sin(t * 2.5) * 0.02, BIS[2]], kx: 1, ky: 1, tilt: Math.sin(t * 2) * 1.5, mood: bm, talk: talk("biscuit", t), blink: bisBlink, look: [-1, 0] },
  ];
};

// cameras – keyframes (hard cut when `cut`)
type K = { t: number; pos: number[]; tgt: number[]; fov: number; cut?: boolean; roll?: number };
const HOME_CAM: K = { t: 0, pos: [12.5, 1.55, 2.4], tgt: [7.2, 0.95, 0], fov: 44 };
const BIS_CAM = (t: number, z = 0): K => ({ t, pos: [20.4 + z, 1.35, 3.0], tgt: [BIS[0] + 0.3, 0.85, 0.3], fov: 38 });
const KEYS: K[] = [
  HOME_CAM,
  { t: 2.0, pos: [12.0, 1.45, 2.2], tgt: [7.2, 0.95, 0], fov: 42 },
  { t: 4.9, pos: [11.8, 6.6, 4.2], tgt: [4.4, 8.0, -0.7], fov: 54 },
  { t: 5.05, pos: [12.2, 1.0, 2.0], tgt: [7.6, 0.75, 0], fov: 40, cut: true },
  { t: 6.95, pos: [11.6, 0.95, 1.8], tgt: [7.6, 0.75, 0], fov: 37 },
  { t: 7.0, pos: [6.6, 2.6, 12.6], tgt: [6.6, 3.2, 0], fov: 60, cut: true },
  { t: 10, pos: [7.0, 2.4, 11.2], tgt: [6.6, 3.3, 0], fov: 57 },
  // B3
  { t: 20, pos: [2.6, 1.75, 0], tgt: [26.6, 0.1, 0], fov: 50, cut: true },
  { t: 23.9, pos: [3.4, 1.6, 0], tgt: [26.6, 0.2, 0], fov: 46 },
  { ...BIS_CAM(T.bisCut), cut: true },
  { ...BIS_CAM(T.replay - 0.05, 0.5) },
  // B6
  { t: 50, pos: [0.0, 12.6, 12.5], tgt: [0, 13.0, 0], fov: 42, cut: true },
  { t: T.slowerCut, pos: [2.4, 12.2, 12.0], tgt: [0.3, 12.8, 0], fov: 40 },
  { t: T.slowerCut + 0.01, pos: [12.6, 1.2, 2.3], tgt: [7.6, 0.85, 0], fov: 40, cut: true },
  { t: T.againCut - 0.02, pos: [11.8, 1.05, 2.0], tgt: [7.6, 0.8, 0], fov: 37 },
  { ...BIS_CAM(T.againCut), cut: true },
  { ...BIS_CAM(T.whipHome, 0.35) },
  { ...HOME_CAM, t: T.whipHome + 0.32, roll: 0 },
  { ...HOME_CAM, t: 58.1 },
];
const SHAKES = [T.whack, T.goal, T.freeze];
const camAt = (t: number): Cam => {
  let c: Cam;
  const b = BLOCK(t);
  if (b === 2 && t >= T.whack && t < T.bisCut) {
    if (t < T.goal) { const k = (t - T.whack) / (T.goal - T.whack); const p = FLIGHT(k); c = { pos: [p[0] - 2.7, 0.95 - k * 0.2, p[2] + 0.35], tgt: [p[0] + 6, 0.45, p[2]], fov: lerp(52, 84, Math.sin(k * Math.PI * 0.5)), roll: -k * 0.08 }; }
    else c = { pos: [23.6, 1.5, -3.0], tgt: [NET_X + 0.3, 0.45, -0.3], fov: 55, roll: 0 };
  } else if (b === 2 && t >= T.replay) {
    const k = cl((t - T.replay - 0.25) / 2.0); const p = FLIGHT(k);
    c = { pos: [p[0] + 0.2, 1.5, 7.6], tgt: [p[0] + 0.7, 0.6, 0], fov: 44, roll: 0 };
  } else {
    let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1].t <= t) i++;
    const a = KEYS[i], n = KEYS[i + 1];
    if (n.cut || t >= n.t) c = { pos: a.pos, tgt: a.tgt, fov: a.fov, roll: 0 };
    else { const k = io((t - a.t) / (n.t - a.t)); c = { pos: v3(a.pos, n.pos, k), tgt: v3(a.tgt, n.tgt, k), fov: lerp(a.fov, n.fov, k), roll: n.t === T.whipHome + 0.32 ? Math.sin(k * Math.PI) * 0.14 : 0 }; }
    if (t >= 58.0 - 1 / 60) c = { pos: HOME_CAM.pos, tgt: HOME_CAM.tgt, fov: HOME_CAM.fov, roll: 0 };
  }
  const sh = SHAKES.reduce((m, h) => m + (t >= h && t < h + 0.4 ? Math.pow(1 - (t - h) / 0.4, 2) : 0), 0);
  if (sh > 0) { const n = (s: string) => (random(`${s}${Math.floor(t * 60)}`) - 0.5) * 0.22 * sh; c = { ...c, pos: [c.pos[0] + n("x"), c.pos[1] + n("y"), c.pos[2]], roll: c.roll + n("r") * 0.5 }; }
  return c;
};

// set pieces
const Stick: React.FC<{ th: number }> = ({ th }) => (
  <group position={[PIV[0], PIV[1], PIV[2]]} rotation={[0, 0, th]}>
    <mesh position={[0, -STICK_L / 2 + 0.9, 0]}><boxGeometry args={[0.16, STICK_L + 1.8, 0.24]} /><meshStandardMaterial color="#4a5068" roughness={0.4} metalness={0.35} /></mesh>
    <mesh position={[0, 1.6, 0]}><boxGeometry args={[0.2, 0.7, 0.28]} /><meshStandardMaterial color="#f2f2f2" roughness={0.8} /></mesh>
    <group position={[0, -STICK_L, 0]} rotation={[0, 0, -th]}>
      <mesh position={[0.45, 0.12, 0]}><boxGeometry args={[1.05, 0.3, 0.07]} /><meshStandardMaterial color="#1c1f28" roughness={0.5} /></mesh>
      {[0, 1, 2, 3].map((i) => <mesh key={i} position={[0.12 + i * 0.22, 0.12, 0.04]}><boxGeometry args={[0.1, 0.31, 0.01]} /><meshStandardMaterial color="#f5f5f5" /></mesh>)}
    </group>
  </group>
);
const netTex = () => canvasTex(256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.strokeStyle = "rgba(255,255,255,0.9)"; g.lineWidth = 3; for (let i = 0; i <= 256; i += 24) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 40, 256); g.stroke(); g.beginPath(); g.moveTo(i, 0); g.lineTo(i - 40, 256); g.stroke(); } }, [3, 2]);
const Net: React.FC<{ t: number; tex: THREE.Texture }> = ({ t, tex }) => {
  const e = t - T.goal; const bulge = BLOCK(t) === 2 && e > 0 && t < T.replay ? Math.sin(Math.min(e, 1.2) * 14) * Math.exp(-e * 3) * 0.35 + 0.15 * Math.exp(-e * 1.5) : 0;
  const post = (p: number[], len: number, rot: number[]) => <mesh position={p as [number, number, number]} rotation={rot as [number, number, number]}><cylinderGeometry args={[0.05, 0.05, len, 12]} /><meshStandardMaterial color="#e11d2e" roughness={0.3} metalness={0.4} /></mesh>;
  const mat = <meshStandardMaterial map={tex} transparent opacity={0.85} side={THREE.DoubleSide} depthWrite={false} />;
  return <group position={[NET_X, 0, 0]}>
    {post([0, 0.61, 0.915], 1.22, [0, 0, 0])}{post([0, 0.61, -0.915], 1.22, [0, 0, 0])}{post([0, 1.22, 0], 1.83, [Math.PI / 2, 0, 0])}
    <mesh position={[0.5 + bulge, 0.61, 0]} rotation={[0, Math.PI / 2, 0]} scale={[1, 1 + bulge * 0.2, 1]}><planeGeometry args={[1.83, 1.22]} />{mat}</mesh>
    {[1, -1].map((s) => <mesh key={s} position={[0.25, 0.61, s * 0.915]}><planeGeometry args={[0.5 + bulge, 1.22]} />{mat}</mesh>)}
    <mesh position={[0.25, 1.22, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[0.5, 1.83]} />{mat}</mesh>
    <mesh position={[-0.9, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.8, 48, -Math.PI / 2, Math.PI]} /><meshStandardMaterial color="#3b82f6" transparent opacity={0.45} /></mesh>
  </group>;
};
const GoalLight: React.FC<{ t: number }> = ({ t }) => {
  const lit = BLOCK(t) === 2 && t > T.goal && t < T.replay ? (Math.floor(t * 8) % 2 ? 1 : 0.4) : 0.05;
  return <group position={[NET_X + 2.2, 2.6, 0]}>
    <mesh><sphereGeometry args={[0.3, 24, 16]} /><meshStandardMaterial color="#ff2020" emissive="#ff1a1a" emissiveIntensity={lit * 4} toneMapped={false} /></mesh>
    <pointLight intensity={lit * 200} distance={14} color="#ff2a2a" />
  </group>;
};
const BigShadow: React.FC<{ tex: ReturnType<typeof useTextures> }> = ({ tex }) => (
  <mesh position={[4.3, 0.025, -0.5]} rotation={[-Math.PI / 2, 0, 0.25]}><planeGeometry args={[7.5, 4.6]} /><meshBasicMaterial map={tex.blob} color="#000" transparent opacity={0.85} depthWrite={false} /></mesh>
);
const useEpisodeTex = () => useMemo(() => {
  const ribbon = canvasTex(2048, 128, (g) => {
    const cols = ["#ff2bd6", "#22e3ff", "#ffd23f", "#7cff6b"]; g.fillStyle = "#07040f"; g.fillRect(0, 0, 2048, 128);
    const words = ["ZAM", "★", "HARDEST SHOT", "★", "108.8 MPH", "★", "PUCKY CAM", "★"]; let x = 30;
    g.font = "900 italic 78px sans-serif"; g.textBaseline = "middle";
    words.forEach((w, i) => { g.fillStyle = cols[i % 4]; g.shadowColor = cols[i % 4]; g.shadowBlur = 18; g.fillText(w, x, 68); x += g.measureText(w).width + 46; });
    g.shadowBlur = 0; drawOcto(g, 1990, 62, 1.6);
  }, [3, 1]);
  const screen = canvasTex(1024, 576, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 576); gr.addColorStop(0, "#1a0638"); gr.addColorStop(1, "#05020f"); g.fillStyle = gr; g.fillRect(0, 0, 1024, 576);
    g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "800 64px sans-serif"; g.fillStyle = "#ff2bd6"; g.shadowColor = "#ff2bd6"; g.shadowBlur = 24; g.fillText("HARDEST SHOT", 512, 80);
    g.font = "900 132px sans-serif"; g.fillStyle = "#ffd23f"; g.shadowColor = "#ffd23f"; g.fillText("108.8", 512, 238);
    g.font = "700 46px sans-serif"; g.fillStyle = "#ffffff"; g.shadowBlur = 0; g.fillText("CHARA · 2012", 512, 330);
    g.font = "900 92px sans-serif"; g.fillStyle = "#22e3ff"; g.shadowColor = "#22e3ff"; g.shadowBlur = 20; g.fillText("108.5", 512, 440);
    g.font = "700 42px sans-serif"; g.fillStyle = "#ffffff"; g.shadowBlur = 0; g.fillText("WEBER · 2015      MPH", 512, 520);
    g.fillStyle = "rgba(0,0,0,0.22)"; for (let y = 0; y < 576; y += 6) g.fillRect(0, y, 1024, 2);
  });
  return { ribbon, screen, net: netTex() };
}, []);

const projector = new THREE.PerspectiveCamera(50, 1080 / 1920, 0.1, 400);
const toScreen = (x: number, y: number, z: number) => {
  const v = new THREE.Vector3(x, y, z); const vv = v.clone().applyMatrix4(projector.matrixWorldInverse);
  v.project(projector); return { sx: (v.x + 1) * 540, sy: (1 - v.y) * 960, depth: -vv.z, focal: 960 / Math.tan((projector.fov * Math.PI) / 360) };
};

const World3D: React.FC<{ t: number; c: Cam; hs: H3[] }> = ({ t, c, hs }) => {
  const { width, height } = useVideoConfig();
  const base = useTextures(); const ep = useEpisodeTex();
  const tex = { ...base, ribbon: ep.ribbon, screen: ep.screen };
  const b = BLOCK(t);
  const roar = b === 2 ? cl(sm((t - T.goal) / 0.2) * (1 - sm((t - 26.5) / 0.8))) : b === 5 ? sm((t - wIn("b_again", "again")) / 0.3) * 0.7 : t < 1 ? 0 : 0.1;
  const pw = puckyWorld(t);
  return (
    <ThreeCanvas width={width} height={height} gl={{ antialias: true }} camera={{ fov: 44, near: 0.1, far: 400, position: [10.6, 1.05, 1.7] }}>
      <CamRig c={c} />
      <color attach="background" args={["#07031a"]} />
      <fog attach="fog" args={["#0b0524", 18, 64]} />
      <ambientLight intensity={0.2} color="#8f7bff" />
      <hemisphereLight args={["#3b2a7a", "#0a0614", 0.35]} />
      <MirrorIce />
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[60, 26]} /><meshStandardMaterial map={tex.rink} transparent opacity={0.7} roughness={0.28} metalness={0.05} /></mesh>
      <Boards tex={tex} t={t} />
      <Crowd t={t} roar={roar} />
      <group position={[0, 0, 0]}><Jumbo t={t} tex={tex} /></group>
      <pointLight position={[0, 11.2, 0]} intensity={60} distance={14} color="#ff2bd6" />
      <pointLight position={[-14, 5, -10]} intensity={140} distance={30} color="#22e3ff" />
      <pointLight position={[14, 5, -10]} intensity={140} distance={30} color="#ff2bd6" />
      <pointLight position={[22, 5, 8]} intensity={120} distance={26} color="#22e3ff" />
      <Spot at={[pw.p[0], 0, pw.p[2]]} on={1} color="#fff1d8" tex={tex} />
      <Spot at={[BIS[0], 0, BIS[2]]} on={1} color="#ffe2a6" tex={tex} />
      {(b === 0 || b === 5 || (b === 2 && t < T.whack)) && <BigShadow tex={tex} />}
      {hs.map((h) => { const lift = h.p[1]; const s = R * 1.05 * h.kx * (1 - cl(lift / 8) * 0.5); return <mesh key={h.who} position={[h.p[0], 0.02, h.p[2]]} rotation={[-Math.PI / 2, 0, 0]} scale={[s, s * 0.75, 1]}><planeGeometry args={[2, 2]} /><meshBasicMaterial map={tex.blob} transparent opacity={0.7 * cl(1 - lift / 5)} depthWrite={false} color="#000" /></mesh>; })}
      <Stick th={stickAngle(t)} />
      <Net t={t} tex={ep.net} />
      <GoalLight t={t} />
      <group position={[P0[0], 0, 0]}><Shock t={t} at={T.whack} color="#ffd23f" /><Spray t={t} at={T.whack} n={50} /></group>
      <group position={[NET_X + 0.3, 0, -0.4]}><Shock t={t} at={T.goal} color="#ff2a2a" /><Spray t={t} at={T.goal} n={40} /></group>
      <Haze t={t} tex={tex} />
    </ThreeCanvas>
  );
};

// ------------------------------------------------------------------ 2D head helper
const RIM: Record<Who, string> = { pucky: "#ff6a3d", zam: "#2fe6ff", biscuit: "#ffc23d", helmy: "#9dfff0", clubby: "#ffe08a", agenty: "#ff7ad9" };
type HP = { who: Who; x: number; y: number; s: number; t: number; mood: Mood; tk?: number; kx?: number; ky?: number; tilt?: number; look?: [number, number]; big?: number; blink?: number; skew?: number; extra?: Record<string, number> };
const Head: React.FC<HP> = ({ who, x, y, s, t, mood, tk = 0, kx = 1, ky = 1, tilt = 0, look, big, blink, skew = 0, extra = {} }) => {
  const Hd = HEADS[who] as React.FC<Record<string, unknown>>;
  return <g transform={`translate(${x},${y}) scale(${s}) scale(${kx},${ky}) rotate(${tilt}) skewX(${skew}) translate(0,-160)`}>
    <g filter={`url(#lit-${who})`}><Hd t={t} talk={tk} mood={mood} look={look} big={big} blink={blink} {...extra} /></g>
  </g>;
};
const HeadDefs: React.FC = () => <defs>{(Object.keys(RIM) as Who[]).map((w) => <LitDefs key={w} id={`lit-${w}`} rim={RIM[w]} lead />)}</defs>;
/** Bottom-anchored hop in/out + talk squash. */
const popK = (t: number, a: number, b = 99) => back((t - a) / 0.3) * (1 - sm((t - b) / 0.25));
const Shadow2D: React.FC<{ x: number; y: number; s: number; o?: number }> = ({ x, y, s, o = 0.55 }) => <ellipse cx={x} cy={y + 6} rx={150 * s} ry={24 * s} fill="#000" opacity={o} />;

// ------------------------------------------------------------------ 2D blocks
const LedBlock: React.FC<{ t: number }> = ({ t }) => {
  const v = t < T.count0 ? 0 : 108.8 * Easing.out(Easing.cubic)(cl((t - T.count0) / (T.count1 - T.count0)));
  const done = t >= T.count1; const blink = Math.floor(t * 6) % 2;
  const txt = t < T.count0 ? (blink ? "---.-" : "   . ") : v.toFixed(1).padStart(5, "0");
  const cars = t > T.cars - 0.2 && t < T.bisPop + 1.0;
  const carK = cl((t - T.cars) / 1.6);
  const puckX = lerp(1350, -350, Easing.in(Easing.quad)(cl((t - (T.cars + 0.55)) / 0.7)));
  const pIn = popK(t, 10.05), hIn = popK(t, 10.15), bIn = popK(t, T.bisPop);
  const ang = -180 + (v / 120) * 180;
  return <AbsoluteFill style={{ background: "#0e0600" }}>
    <AbsoluteFill style={{ backgroundImage: "radial-gradient(#ffb02022 30%, transparent 32%)", backgroundSize: "22px 22px" }} />
    {/* LED panel */}
    <div style={{ position: "absolute", left: 60, top: 230, width: 820, height: 470, borderRadius: 30, background: "#050200", border: "10px solid #ffb020", boxShadow: "0 0 40px #ffb02088, inset 0 0 50px #ff6a0033" }}>
      <div style={{ position: "absolute", left: 40, top: 26, fontFamily: "monospace", fontWeight: 900, fontSize: 42, color: "#ff6a00", letterSpacing: 6 }}>{t < T.radar + 0.2 ? "RADAR…" : "RADAR ON ●"}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 80, textAlign: "center", fontFamily: "'Courier New', monospace", fontWeight: 900, fontSize: 250, color: done && blink ? "#fff3c4" : "#ffb020", textShadow: "0 0 26px #ff9a00, 0 0 6px #fff1", letterSpacing: -6, transform: `scale(${done ? 1 + Math.max(0, 0.15 - (t - T.count1) * 0.4) : 1})` }}>{txt}</div>
      <div style={{ position: "absolute", right: 50, bottom: 34, fontFamily: KID_FONT, fontWeight: 700, fontSize: 64, color: "#ffb020" }}>MPH</div>
      {done && <div style={{ position: "absolute", left: 40, bottom: 34, padding: "6px 22px", background: "#ff2bd6", color: "#fff", fontFamily: KID_FONT, fontWeight: 700, fontSize: 46, transform: `rotate(-4deg) scale(${back((t - T.count1) / 0.3)})` }}>NEW RECORD! 2012</div>}
    </div>
    <div style={{ position: "absolute", left: 70, top: 712, fontFamily: KID_FONT, fontWeight: 600, fontSize: 30, color: "#ffcf80", opacity: t > T.count0 ? 1 : 0 }}>Zdeno Chara · NHL All-Star Skills Competition · source: NHL.com</div>
    {/* radar gun */}
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <g transform={`translate(870,${830 + Math.sin(t * 3) * 6}) scale(0.75) rotate(${-8 + Math.sin(t * 2) * 3})`} opacity={cl((t - 10.1) / 0.3)}>
        <rect x={-90} y={-60} width={150} height={90} rx={20} fill="#2a2a32" stroke="#ffb020" strokeWidth={8} />
        <rect x={-130} y={-44} width={50} height={58} rx={8} fill="#3a3a44" stroke="#ffb020" strokeWidth={6} />
        <rect x={-10} y={20} width={44} height={100} rx={12} fill="#2a2a32" stroke="#ffb020" strokeWidth={8} transform="rotate(12)" />
        {[0, 1, 2].map((i) => <path key={i} d={`M${-150 - i * 30} ${-40 - i * 14} Q${-170 - i * 34} -15 ${-150 - i * 30} ${10 + i * 14}`} stroke="#ffb020" strokeWidth={6} fill="none" opacity={(Math.sin(t * 10 - i) + 1) / 2} />)}
      </g>
      {/* dial OR highway */}
      {!cars ? <g transform="translate(540,1010)" opacity={cl((t - 10.3) / 0.3)}>
        <path d="M-300 0 A300 300 0 0 1 300 0" stroke="#3a2205" strokeWidth={46} fill="none" />
        <path d="M-300 0 A300 300 0 0 1 300 0" stroke="url(#dialG)" strokeWidth={46} fill="none" strokeDasharray={`${(v / 120) * 942} 2000`} />
        <defs><linearGradient id="dialG"><stop offset="0" stopColor="#7cff6b" /><stop offset="0.6" stopColor="#ffd23f" /><stop offset="1" stopColor="#ff2a2a" /></linearGradient></defs>
        <line x1={0} y1={0} x2={250 * Math.cos((ang * Math.PI) / 180)} y2={250 * Math.sin((ang * Math.PI) / 180)} stroke="#fff3c4" strokeWidth={14} strokeLinecap="round" />
        <circle r={30} fill="#ffb020" stroke="#2a1b2e" strokeWidth={8} />
      </g> : <g opacity={sm((t - T.cars + 0.2) / 0.2) * (1 - sm((t - T.bisPop - 0.6) / 0.3))}>
        <rect x={0} y={790} width={1080} height={280} fill="#1d1d24" />
        {[...Array(9)].map((_, i) => <rect key={i} x={((i * 160 - t * 900) % 1440 + 1440) % 1440 - 180} y={925} width={90} height={12} fill="#ffd23f" />)}
        <g transform="translate(880,700)"><rect x={-110} y={-70} width={220} height={110} rx={12} fill="#15803d" stroke="#fff" strokeWidth={6} /><text x={0} y={8} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={44} fill="#fff">HIGHWAY</text><rect x={-8} y={40} width={16} height={60} fill="#999" /></g>
        {[0, 1, 2].map((i) => { const x = lerp(260 + i * 300, 120 + i * 300, carK); const y = i === 1 ? 990 : 860; const col = ["#22e3ff", "#ff6a3d", "#a78bfa"][i];
          return <g key={i} transform={`translate(${x},${y + Math.abs(Math.sin(t * 20 + i)) * 3})`}><rect x={-90} y={-50} width={180} height={60} rx={22} fill={col} stroke="#2a1b2e" strokeWidth={7} /><rect x={-50} y={-86} width={100} height={46} rx={16} fill={col} stroke="#2a1b2e" strokeWidth={7} /><rect x={-36} y={-76} width={30} height={28} rx={6} fill="#cfe9ff" /><circle cx={-50} cy={12} r={20} fill="#222" stroke="#2a1b2e" strokeWidth={6} /><circle cx={50} cy={12} r={20} fill="#222" stroke="#2a1b2e" strokeWidth={6} /></g>; })}
        {t > T.cars + 0.5 && t < T.cars + 1.4 && <g>
          {[...Array(6)].map((_, i) => <rect key={i} x={puckX + 120} y={880 + i * 18} width={220 + i * 30} height={8} fill="#fff" opacity={0.6} />)}
          <Head who="pucky" x={puckX} y={985} s={0.42} t={t} mood="star" tk={0.6} tilt={-12} kx={1.2} ky={0.85} />
        </g>}
      </g>}
      <HeadDefs />
      <Shadow2D x={200} y={1430} s={0.82 * hIn} /><Head who="helmy" x={200} y={1430 + (1 - hIn) * 500} s={0.82} t={t} mood={t > T.count1 ? "star" : "happy"} tk={talk("helmy", t)} tilt={Math.sin(t * 3) * 3} extra={{ visor: t > T.count1 ? 1 : 0 }} />
      <Shadow2D x={850} y={1440} s={0.82 * pIn} /><Head who="pucky" x={850} y={1440 + (1 - pIn) * 500} s={0.82} t={t} mood={on("p_highway", t, 0.1, 0.3) ? "star" : t > T.count1 ? "shock" : "shock"} tk={Math.max(talk("pucky", t), t > T.count1 && !on("p_highway", t) ? 0.4 : 0)} tilt={Math.sin(t * 20) * (t > T.count1 ? 4 : 1)} big={1.2} />
      {t > T.bisPop - 0.1 && <><Shadow2D x={525} y={1470} s={0.82 * bIn} /><Head who="biscuit" x={525} y={1470 + (1 - bIn) * 600} s={0.82} t={t} mood="bored" tk={talk("biscuit", t)} look={[0, 0]} /></>}
    </svg>
  </AbsoluteFill>;
};

const XrayBlock: React.FC<{ t: number }> = ({ t }) => {
  const bend = t < T.snap ? 120 * sm((t - S("h_bow")) / 2.0) : 120 * Math.cos((t - T.snap) * 26) * Math.exp(-(t - T.snap) * 5) * -0.9;
  const mx = 640, my = 630, n = [0.951, 0.309];
  const cx = mx + n[0] * bend * 1.6, cy = my + n[1] * bend * 1.6;
  const shaft = `M760 250 Q${cx} ${cy} 520 1000`;
  const puckX = t < T.snap ? 380 : lerp(380, -420, Easing.in(Easing.quad)(cl((t - T.snap) / 0.3)));
  const energy = t < T.snap ? sm((t - S("h_bow")) / 2.2) : 1 - sm((t - T.snap) / 0.15);
  const bowK = popK(t, T.bow - 0.1, T.snap + 0.2);
  const hIn = popK(t, 30.05), zIn = popK(t, 30.15), cIn = popK(t, T.clubPop);
  const wd = t - T.wedid - 0.2; const cSkew = wd > 0 ? Math.sin(wd * 18) * 28 * Math.exp(-wd * 2.2) : 0;
  const laugh = t > T.wedid + 0.3;
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #0a2e5c, #020a1c 75%)" }}>
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(#38e8ff1c 2px, transparent 2px), linear-gradient(90deg, #38e8ff1c 2px, transparent 2px)", backgroundSize: "60px 60px" }} />
    <div style={{ position: "absolute", left: 600, top: 205, fontFamily: "monospace", fontWeight: 900, fontSize: 40, color: "#38e8ff", letterSpacing: 6, textShadow: "0 0 12px #38e8ff" }}>X-RAY CAM ●</div>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <line x1={0} y1={1012} x2={1080} y2={1012} stroke="#38e8ff" strokeWidth={5} strokeDasharray="22 14" opacity={0.7} />
      <path d={shaft} stroke="#38e8ff" strokeWidth={70} fill="none" opacity={0.18} strokeLinecap="round" />
      <path d={shaft} stroke="#bff8ff" strokeWidth={38} fill="none" strokeLinecap="round" />
      <path d={shaft} stroke="#061a36" strokeWidth={24} fill="none" strokeLinecap="round" />
      <path d={shaft} stroke="#38e8ff" strokeWidth={3} fill="none" strokeDasharray="30 10" />
      <path d="M520 1000 Q470 1018 300 1006 Q270 1000 290 980 L520 972 Z" fill="#061a36" stroke="#bff8ff" strokeWidth={9} strokeLinejoin="round" />
      {/* energy meter */}
      <g transform="translate(860,380)"><rect x={-40} y={0} width={80} height={420} rx={18} fill="#061a36" stroke="#38e8ff" strokeWidth={7} /><rect x={-28} y={408 - 396 * energy} width={56} height={396 * energy} rx={10} fill={energy > 0.8 ? "#ffd23f" : "#38e8ff"} /><text x={0} y={-22} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={36} fill="#38e8ff">POWER</text></g>
      {/* bow icon */}
      {bowK > 0.01 && <g transform={`translate(250,520) scale(${bowK}) rotate(-20)`}><path d="M0 -170 Q120 0 0 170" stroke="#ffd23f" strokeWidth={16} fill="none" strokeLinecap="round" /><line x1={0} y1={-170} x2={-bend * 0.5} y2={0} stroke="#fff" strokeWidth={5} /><line x1={-bend * 0.5} y1={0} x2={0} y2={170} stroke="#fff" strokeWidth={5} /><line x1={-bend * 0.5 - 40} y1={0} x2={160} y2={0} stroke="#fff" strokeWidth={8} /><path d="M160 0 l-34 -18 l0 36 z" fill="#fff" /><text x={-10} y={235} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={50} fill="#ffd23f">LIKE A BOW!</text></g>}
      {/* the puck (mini Pucky) */}
      {puckX > -400 && <g>{t > T.snap && [...Array(5)].map((_, i) => <rect key={i} x={puckX + 60} y={930 + i * 16} width={300} height={7} fill="#bff8ff" opacity={0.6} />)}
        <Head who="pucky" x={puckX} y={1008} s={0.34} t={t} mood={t > T.snap ? "shock" : "dizzy"} tk={t > T.snap ? 0.8 : 0} kx={t > T.snap ? 1.25 : 1} ky={t > T.snap ? 0.85 : 1} /></g>}
      <g transform="translate(900,1000)" opacity={0.65}><Octo t={t} s={0.4} /></g>
      <HeadDefs />
      <Shadow2D x={200} y={1430} s={0.75 * hIn} /><Head who="helmy" x={200} y={1430 + (1 - hIn) * 500} s={0.75} t={t} mood={laugh ? "laugh" : "happy"} tk={laugh ? Math.abs(Math.sin(t * 12)) * 0.7 : talk("helmy", t)} tilt={laugh ? Math.sin(t * 10) * 6 : 0} extra={{ visor: 1 }} />
      <Shadow2D x={865} y={1430} s={0.75 * zIn} /><Head who="zam" x={865} y={1430 + (1 - zIn) * 500} s={0.75} t={t} mood={laugh ? "laugh" : t > T.snap ? "star" : "happy"} tk={laugh ? Math.abs(Math.sin(t * 13)) * 0.8 : talk("zam", t)} tilt={laugh ? Math.sin(t * 11) * 6 : 0} />
      {t > T.clubPop - 0.05 && <><Shadow2D x={535} y={1460} s={0.78 * cIn} /><Head who="clubby" x={535} y={1460 + (1 - cIn) * 600} s={0.78} t={t} mood={wd > 0 ? "dizzy" : "angry"} tk={talk("clubby", t)} skew={cSkew} tilt={cSkew * 0.3} /></>}
    </svg>
  </AbsoluteFill>;
};

const OfficeBlock: React.FC<{ t: number }> = ({ t }) => {
  const grow = sm((t - T.stickGrow0) / 2.0) * 0.55 + (t > T.mega ? Easing.in(Easing.quad)(cl((t - T.mega) / 1.6)) * 1.6 : 0);
  const stickTop = 1190 - 330 - grow * 760;
  const aIn = popK(t, 40.05), pIn = popK(t, T.pPop);
  const paperK = back((t - S("a_sign") + 0.1) / 0.35);
  const st = t - T.stamp; const stampS = st < 0 ? 0 : st < 0.12 ? lerp(2.6, 0.9, st / 0.12) : 0.9 + Math.sin(Math.min(1, (st - 0.12) / 0.3) * Math.PI) * 0.1;
  const coins = t > T.mega;
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, #6b4410, #1c0f03 70%)" }}>
    {[...Array(7)].map((_, i) => <div key={i} style={{ position: "absolute", top: 0, bottom: 0, left: i < 4 ? i * 34 - 20 : undefined, right: i >= 4 ? (i - 4) * 34 - 20 : undefined, width: 30, background: "linear-gradient(90deg,#4a0a14,#8a1426,#4a0a14)" }} />)}
    <div style={{ position: "absolute", left: 170, right: 170, top: 190, height: 8, background: "#ffd23f", boxShadow: "0 0 18px #ffd23f" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 215, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, fontSize: 54, color: "#ffd23f", letterSpacing: 6, textShadow: "0 4px 0 #3a2306" }}>AGENTY & ASSOCIATES</div>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {/* ruler + growing stick */}
      <g transform="translate(150,0)">
        <rect x={-34} y={Math.max(-40, stickTop - 40)} width={36} height={1220 - Math.max(-40, stickTop - 40)} fill="#ffe7a3" stroke="#3a2306" strokeWidth={5} />
        {[...Array(30)].map((_, i) => { const y = 1190 - i * 60; return y > stickTop - 40 ? <line key={i} x1={-34} y1={y} x2={i % 2 ? -18 : -4} y2={y} stroke="#3a2306" strokeWidth={4} /> : null; })}
        <rect x={14} y={stickTop} width={30} height={1200 - stickTop} rx={8} fill="#262a36" stroke="#0d0a14" strokeWidth={5} />
        <rect x={10} y={stickTop} width={38} height={60} rx={8} fill="#f2f2f2" />
        {grow > 0.05 && <text x={120} y={Math.max(430, stickTop + 120)} fontFamily={KID_FONT} fontWeight={700} fontSize={50} fill="#ffd23f" transform={`rotate(-8 120 ${Math.max(430, stickTop + 120)})`}>{t > T.mega ? "EXTRA-EXTRA-LONG!" : "EXTRA-LONG!"}</text>}
      </g>
      <HeadDefs />
      <Head who="agenty" x={560} y={1250 + (1 - aIn) * 600} s={1.12} t={t} mood={t > T.mega ? "wink" : t > T.stamp ? "smug" : "smug"} tk={talk("agenty", t)} tilt={Math.sin(t * 3) * 3} extra={{ shades: t > T.stamp ? 1 : 0 }} />
      {t > T.pPop - 0.05 && <Head who="pucky" x={905} y={1255 + (1 - pIn) * 500 - (t > T.mega ? Math.abs(Math.sin(t * 9)) * 60 : 0)} s={0.8} t={t} mood={t > T.mega ? "love" : "star"} tk={talk("pucky", t)} tilt={Math.sin(t * 8) * 5} />}
      {/* desk */}
      <rect x={60} y={1205} width={960} height={330} rx={18} fill="#5a3410" stroke="#2a1404" strokeWidth={10} />
      <rect x={60} y={1205} width={960} height={26} fill="#ffd23f" />
      <rect x={380} y={1420} width={320} height={70} rx={10} fill="#ffd23f" stroke="#2a1404" strokeWidth={6} /><text x={540} y={1468} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={36} fill="#2a1404">AGENTY · AGENT</text>
      <g transform="translate(300,1215)"><Octo t={t} s={0.38} /></g>
      {/* permit */}
      {paperK > 0.01 && <g transform={`translate(${lerp(1300, 560, paperK)},1310) rotate(${-4})`}>
        <rect x={-210} y={-95} width={420} height={190} rx={8} fill="#fffaf0" stroke="#2a1404" strokeWidth={6} />
        <text x={0} y={-45} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={40} fill="#2a1404">SPECIAL PERMIT</text>
        <text x={0} y={2} textAnchor="middle" fontFamily={KID_FONT} fontWeight={600} fontSize={30} fill="#6b4410">extra-long stick · 6′9″ player</text>
        <line x1={-150} y1={60} x2={150} y2={60} stroke="#2a1404" strokeWidth={4} />
        {st > 0 && <g transform={`translate(40,10) rotate(-14) scale(${stampS})`} opacity={0.92}><rect x={-170} y={-60} width={340} height={120} rx={14} fill="none" stroke="#e11d2e" strokeWidth={14} /><text x={0} y={26} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={84} fill="#e11d2e">SIGNED!</text></g>}
      </g>}
      {coins && [...Array(14)].map((_, i) => { const e = (t - T.mega - i * 0.08); if (e < 0) return null; const x = 300 + random(`cx${i}`) * 560, y = 300 + (e * 900) % 1100; return <g key={i} transform={`translate(${x},${y}) rotate(${e * 400})`}><ellipse rx={22} ry={22 * Math.abs(Math.cos(e * 8))} fill="#ffd23f" stroke="#8a5a00" strokeWidth={5} /></g>; })}
    </svg>
  </AbsoluteFill>;
};

// ------------------------------------------------------------------ captions per block
const CAP = [
  { color: "#ffffff", kw: "#ffd23f", font: KID_FONT, stroke: "#2a1b2e" },
  { color: "#ffb020", kw: "#fff3c4", font: "'Courier New', monospace", stroke: "#1a0a00" },
  { color: "#ffffff", kw: "#22e3ff", font: KID_FONT, stroke: "#2a1b2e" },
  { color: "#bff8ff", kw: "#ffd23f", font: "monospace", stroke: "#02122a" },
  { color: "#ffe7a3", kw: "#ff7ad9", font: KID_FONT, stroke: "#2a1404" },
  { color: "#ffffff", kw: "#ffd23f", font: KID_FONT, stroke: "#2a1b2e" },
];
const Caption: React.FC<{ t: number }> = ({ t }) => {
  const k = CHUNKS.findIndex((q, i) => t >= q[0].start - 0.04 && t < (CHUNKS[i + 1]?.[0].start ?? 99) - 0.04 && t <= q[q.length - 1].end + 0.4);
  if (k < 0) return null;
  const q = CHUNKS[k]; const age = t - q[0].start; const st = CAP[BLOCK(q[0].start)];
  const s = age < 0.1 ? lerp(0.5, 1.15, age / 0.1) : lerp(1.15, 1, cl((age - 0.1) / 0.12));
  return <div style={{ position: "absolute", top: 1545, left: 40, right: 170, textAlign: "center", transform: `scale(${s})`, fontFamily: st.font, fontWeight: 900, fontSize: st.font === KID_FONT ? 92 : 80, lineHeight: 1, color: st.color, WebkitTextStroke: `16px ${st.stroke}`, paintOrder: "stroke fill", textShadow: `0 8px 0 ${st.stroke}`, zIndex: 8 }}>
    {q.map((w, i) => <span key={i} style={{ color: w.keyword ? st.kw : st.color, borderBottom: t >= w.start && t <= w.end + 0.05 ? `8px solid ${st.kw}` : "8px solid transparent" }}>{w.display.toUpperCase()}{i < q.length - 1 ? " " : ""}</span>)}
  </div>;
};

/** Commentator bubble for the 3D blocks (screen-space). */
const Commentator: React.FC<{ t: number; who: Who; a: number; b: number; x: number; y: number; mood: Mood; extra?: Record<string, number> }> = ({ t, who, a, b, x, y, mood, extra }) => {
  const k = popK(t, a, b); if (k <= 0.01) return null;
  return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, zIndex: 5 }}>
    <HeadDefs />
    <g transform={`translate(${x},${y}) scale(${k})`}>
      <circle cx={0} cy={-130} r={200} fill="#07031acc" stroke={RIM[who]} strokeWidth={10} />
      <text x={0} y={95} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={40} fill={RIM[who]} stroke="#07031a" strokeWidth={10} paintOrder="stroke">{who === "helmy" ? "STATS DESK" : "LIVE"}</text>
    </g>
    <Head who={who} x={x} y={y + 18 - (1 - k) * 300} s={0.72 * k} t={t} mood={mood} tk={talk(who, t)} tilt={Math.sin(t * 3) * 3} extra={extra} />
  </svg>;
};

// ------------------------------------------------------------------ composition
export const HardestShot: React.FC = () => {
  useKidFont();
  const f = useCurrentFrame(); const t = f / FPS; const b = BLOCK(t);
  const is3D = b === 0 || b === 2 || b === 5;
  const c = camAt(t); applyCam(projector, c);
  const hs = is3D ? heads3D(t) : [];
  const proj = hs.map((h) => {
    const ctr = toScreen(h.p[0], h.p[1] + (HEAD_H * h.ky) / 2, h.p[2]); const base = toScreen(h.p[0], h.p[1], h.p[2]);
    return { h, ...ctr, bx: base.sx, by: base.sy, s: ((R / 175) * ctr.focal) / Math.max(0.3, ctr.depth) };
  }).filter((p) => p.depth > 0.5 && p.s < 6).sort((a, z) => z.depth - a.depth);
  const pScr = toScreen(P0[0], HEAD_H * 0.9, 0);
  const flash = (at: number, d = 0.1) => (t >= at && t < at + d ? 1 - (t - at) / d : 0);
  const trans = [10, 20, 30, 40, 50].map((x) => (t > x - 0.1 && t < x + 0.2 ? 1 - Math.abs(t - x - 0.03) / 0.17 : 0)).reduce((a, z) => Math.max(a, z), 0);
  const flight = b === 2 && t >= T.whack && t < T.goal + 0.05;
  const replayK = b === 2 && t >= T.replay ? cl((t - T.replay - 0.25) / 2.0) : -1;
  const paused = t >= T.freeze && t < 10;

  // sound effects [file, time, vol]
  const sfx: [string, number, number][] = [
    ["sfx/tick.wav", 0.05, 0.7], ["sfx/tick.wav", 0.55, 0.6], ["whoosh.wav", 2.1, 0.5], ["whoosh.wav", 5.0, 0.6], ["sfx/crowd.wav", 7.0, 0.25], ["whoosh.wav", 7.0, 0.5],
    ["whoosh.wav", 9.55, 0.8], ["sfx/vhs.wav", T.freeze, 0.5], ["whoosh.wav", 9.95, 0.7],
    ["sfx/beep.mp3", T.radar, 0.6], ["sfx/beep.mp3", 13.3, 0.5], ["sfx/beep.mp3", 14.0, 0.5], ["sfx/beep.mp3", 14.7, 0.5], ["sfx/chime.wav", T.count1, 0.8], ["sfx/honk.wav", T.cars + 0.4, 0.6], ["whoosh.wav", T.cars + 0.55, 0.8], ["pop.wav", T.bisPop, 0.8],
    ["whoosh.wav", 19.95, 0.7], ["whoosh.wav", T.swing - 0.02, 0.9], ["sfx/crack.wav", T.whack, 1.0], ["pop.wav", T.whack, 0.9], ["sfx/horn.wav", T.goal + 0.02, 0.7], ["sfx/crowd.wav", T.goal + 0.05, 0.65], ["whoosh.wav", T.bisCut - 0.04, 0.5], ["sfx/vhs.wav", T.replay, 0.45], ["sfx/tape_rip.wav", T.replay + 2.2, 0.3],
    ["whoosh.wav", 29.95, 0.7], ["sfx/scrape.wav", S("h_bow") + 0.4, 0.4], ["sfx/boing.wav", T.snap, 0.9], ["whoosh.wav", T.snap + 0.03, 0.7], ["pop.wav", T.clubPop, 0.7], ["sfx/boing.wav", T.wedid + 0.2, 0.9], ["sfx/crowd.wav", T.wedid + 0.4, 0.35],
    ["whoosh.wav", 39.95, 0.7], ["sfx/scrape.wav", T.stickGrow0, 0.4], ["whoosh.wav", S("a_sign") - 0.1, 0.5], ["pop.wav", T.stamp, 1.0], ["sfx/crack.wav", T.stamp, 0.5], ["pop.wav", T.pPop, 0.7], ["sfx/boing.wav", T.mega, 0.7], ["sfx/chime.wav", T.mega + 0.6, 0.6],
    ["whoosh.wav", 49.95, 0.7], ["sfx/chime.wav", 51.0, 0.5], ["whoosh.wav", T.slowerCut + 0.1, 0.5], ["pop.wav", T.againCut, 0.6], ["sfx/crowd.wav", wIn("b_again", "again"), 0.4], ["whoosh.wav", T.whipHome, 0.8], ["sfx/tick.wav", 57.95, 0.6],
  ];

  return (
    <AbsoluteFill style={{ background: "#05020f", overflow: "hidden" }}>
      {is3D && <World3D t={paused ? T.freeze : t} c={paused ? camAt(T.freeze) : c} hs={hs} />}
      {is3D && <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <HeadDefs />
        {proj.map(({ h, bx, by, s }) => <Head key={h.who} who={h.who} x={bx} y={by} s={s} t={t} mood={h.mood} tk={h.talk} kx={h.kx} ky={h.ky} tilt={h.tilt} look={h.look} big={h.big} blink={h.blink} />)}
      </svg>}
      {b === 1 && <LedBlock t={t} />}
      {b === 3 && <XrayBlock t={t} />}
      {b === 4 && <OfficeBlock t={t} />}

      {/* 3D-block overlays */}
      {b === 0 && <Commentator t={t} who="helmy" a={S("h_tall") - 0.25} b={E("h_tall") + 0.25} x={220} y={1330} mood={on("h_tall", t) && t > wIn("h_tall", "six") ? "shock" : "happy"} extra={{ visor: 1 }} />}
      {b === 2 && <Commentator t={t} who="zam" a={S("z_half") - 0.25} b={E("z_half") + 0.2} x={840} y={760} mood="shock" />}
      {b === 5 && <Commentator t={t} who="helmy" a={S("h_weber") - 0.25} b={E("h_weber") + 0.3} x={220} y={1330} mood={t > wIn("h_weber", "close") ? "sad" : "happy"} extra={{ visor: 1 }} />}
      {b === 5 && t > wIn("h_weber", "close") - 0.1 && t < T.slowerCut + 0.3 && <div style={{ position: "absolute", left: 470, top: 1160, padding: "10px 26px", background: "#22e3ff", border: "8px solid #2a1b2e", borderRadius: 18, fontFamily: KID_FONT, fontWeight: 700, fontSize: 58, color: "#2a1b2e", transform: `rotate(5deg) scale(${back((t - wIn("h_weber", "close") + 0.1) / 0.3)})`, zIndex: 6 }}>JUST 0.3 MPH!</div>}
      {b === 0 && t > T.windup0 + 0.2 && t < T.freeze && <div style={{ position: "absolute", left: 60, top: 1190, fontFamily: KID_FONT, fontWeight: 700, fontSize: 64, color: "#ffd23f", WebkitTextStroke: "12px #2a1b2e", paintOrder: "stroke fill", transform: `rotate(-6deg) scale(${back((t - T.windup0 - 0.2) / 0.3)})` }}>WIND-UP…</div>}
      {paused && <AbsoluteFill style={{ background: "#ffffff10" }}><div style={{ position: "absolute", left: 0, right: 0, top: 760, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, fontSize: 170, color: "#fff", WebkitTextStroke: "18px #2a1b2e", paintOrder: "stroke fill" }}>❚❚ PAUSE</div></AbsoluteFill>}
      {b === 2 && t > 22.0 && t < T.whack && <div style={{ position: "absolute", left: 0, right: 0, top: 360, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, fontSize: 64, color: "#22e3ff", WebkitTextStroke: "12px #2a1b2e", paintOrder: "stroke fill", opacity: Math.floor(t * 4) % 2 ? 1 : 0.6 }}>● PUCKY CAM</div>}
      {flight && <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{[...Array(40)].map((_, i) => { const a = random(`fa${i}`) * Math.PI * 2, r0 = 250 + random(`fr${i}${Math.floor(t * 30)}`) * 300; return <line key={i} x1={540 + Math.cos(a) * r0} y1={960 + Math.sin(a) * r0} x2={540 + Math.cos(a) * (r0 + 700)} y2={960 + Math.sin(a) * (r0 + 700)} stroke="#fff" strokeWidth={4 + random(`fw${i}`) * 8} opacity={0.5} />; })}</svg>}
      {b === 2 && t > T.whack && t < T.goal + 1.6 && <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, fontSize: 150, color: "#ff2a2a", WebkitTextStroke: "16px #2a1b2e", paintOrder: "stroke fill", opacity: t > T.goal ? 1 : 0, transform: `scale(${back((t - T.goal) / 0.25)})` }}>GOAL!</div>}
      {replayK >= 0 && <>
        <div style={{ position: "absolute", left: -40, top: 250, width: 1200, height: 110, background: "repeating-linear-gradient(45deg,#ffd23f 0 60px,#2a1b2e 60px 120px)", transform: "rotate(-4deg)", opacity: 0.95 }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 262, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, fontSize: 80, color: "#fff", WebkitTextStroke: "12px #2a1b2e", paintOrder: "stroke fill", transform: "rotate(-4deg)" }}>SLOW-MO REPLAY</div>
        <div style={{ position: "absolute", left: 300, top: 430, width: 480, padding: "8px 0", background: "#05020fdd", border: "8px solid #22e3ff", borderRadius: 22, textAlign: "center", fontFamily: "'Courier New', monospace", fontWeight: 900, fontSize: 100, color: "#22e3ff" }}>{(replayK * 0.4).toFixed(2)} s</div>
      </>}
      {b === 2 && <Burst t={t} at={T.whack} text="WHACK!" x={cl(pScr.sx, 330, 750)} y={760} c1="#2a1b2e" c2="#ffd23f" />}
      {b === 3 && <Burst t={t} at={T.snap} text="BOING!" x={420} y={820} c1="#ffffff" c2="#ff2bd6" rot={-10} />}

      <AbsoluteFill style={{ background: "#fff", opacity: Math.max(flash(T.whack, 0.07), flash(T.goal, 0.07)) * 0.8, mixBlendMode: "difference" }} />
      {is3D && <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #0000 55%, #05020fbb 100%)" }} />}
      <Caption t={t} />
      {trans > 0 && <AbsoluteFill style={{ background: `linear-gradient(115deg, #ffffff ${trans * 60}%, #ff2bd6 ${trans * 60 + 6}%, transparent ${trans * 60 + 12}%)`, opacity: Math.min(1, trans * 1.6) }} />}
      <Watermark t={t} tag="108.8" />

      {/* audio */}
      {Object.keys(PLACE).map((id) => <Sequence key={id} from={Math.round(PLACE[id] * FPS)}><Audio src={staticFile("ep/hardest-shot.mp3")} startFrom={Math.max(0, Math.round((SRC[id][0] - 0.03) * FPS))} endAt={Math.round((SRC[id][1] + 0.08) * FPS)} /></Sequence>)}
      <Audio src={staticFile("music_hardest_shot.mp3")} volume={0.2} />
      {sfx.map(([s, at, v], i) => <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={150}><Audio src={staticFile(s)} volume={v} /></Sequence>)}
    </AbsoluteFill>
  );
};
