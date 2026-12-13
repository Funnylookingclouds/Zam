/**
 * SPECIAL – "A Very Pucky Christmas" – cinematic 3D, empty snowy Christmas arena.
 * Blocks: lonely moonlit rink (music box) → Pucky vs. the wall (pizzicato) → 1950s sepia radio flashback (swing)
 * → gold lounge, Agenty frozen by the roster freeze (sleigh-bell funk) → teddy-bear toss buries Pucky (brass march)
 * → big finale, then lights out: Pucky pops out alone → loops to frame 0.
 */
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Easing, Sequence, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import WORDS_RAW from "../../data/xmas_special_words.json";
import { HEADS, KID_FONT, LitDefs, Mood, useKidFont, Who } from "../../heads/Heads";
import { Watermark } from "../../zam/Arena2";
import { W } from "../../episodes/heads_cupday";
import { mouthOpen } from "../../mascots/Gang";
import { Cam, CamRig, applyCam, canvasTex, drawOcto } from "../arena3d/ArenaDrop3D";

const FPS = 60;
const END = 58.0;
export const XMAS_SPECIAL_FRAMES = Math.round(END * FPS);
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const io = (k: number) => Easing.inOut(Easing.cubic)(cl(k));
const sm = (k: number) => { const x = cl(k); return x * x * (3 - 2 * x); };
const back = (k: number) => Easing.out(Easing.back(1.8))(cl(k));
const v3 = (a: number[], b: number[], k: number) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

// ------------------------------------------------------------------ voice placement
const PLACE: Record<string, number> = {
  p_merry: 0.25, b_off: 2.75, h_dates: 5.6,
  p_myself: 10.3, z_won: 15.0, b_wall: 16.3,
  c_back: 20.3, h_true: 22.9, b_jokes: 26.2,
  a_trade: 30.3, h_freeze: 32.2, a_santa: 35.5,
  z_bears: 40.3, h_hundred: 42.9, p_crowd: 45.7,
  b_somewhere: 50.3, z_merry: 52.2, p_anybody: 55.7,
};
const RAW = WORDS_RAW as W[];
const SRC: Record<string, [number, number]> = {};
RAW.forEach((w) => { const s = SRC[w.segment]; SRC[w.segment] = s ? [s[0], w.end] : [w.start, w.end]; });
const WORDS: W[] = RAW.map((w) => { const d = PLACE[w.segment] - SRC[w.segment][0]; return { ...w, start: w.start + d, end: w.end + d }; });
const SEGW: Record<string, W[]> = {}; WORDS.forEach((w) => { (SEGW[w.segment] ??= []).push(w); });
const S = (id: string) => PLACE[id];
const E = (id: string) => SEGW[id][SEGW[id].length - 1].end;
const wIn = (id: string, d: string) => SEGW[id].find((w) => w.word.toLowerCase().replace(/[^a-z0-9]/g, "").startsWith(d))!.start;
const CODE: Record<string, Who> = { p: "pucky", z: "zam", b: "biscuit", h: "helmy", c: "clubby", a: "agenty" };
const talk = (who: Who, t: number) => { const id = Object.keys(PLACE).find((s) => t >= S(s) - 0.02 && t <= E(s) + 0.05); return id && CODE[id[0]] === who ? mouthOpen(SEGW[id], t) : 0; };
const on = (id: string, t: number, pre = 0.25, post = 0.5) => t >= S(id) - pre && t <= E(id) + post;
const BL = [0, 10, 20, 30, 40, 50];
const BLOCK = (t: number) => { let b = 0; BL.forEach((x, i) => { if (t >= x) b = i; }); return b; };
const T = {
  nobody: wIn("p_merry", "nobody"), off: wIn("b_off", "off"), d24: wIn("h_dates", "24"),
  myself: wIn("p_myself", "myself"), wind: 12.4, launch: 13.0, hit: 13.45, wall: wIn("b_wall", "wall"),
  y1971: wIn("h_true", "1971"), jokes: wIn("b_jokes", "jokes"),
  trade: wIn("a_trade", "trade"), freeze: wIn("h_freeze", "freeze"), santa: wIn("a_santa", "santa"),
  bears: wIn("z_bears", "teddy"), hundred: wIn("h_hundred", "100"), crowd: wIn("p_crowd", "crowd"),
  bury: E("p_crowd") - 0.04, merry: wIn("z_merry", "merry"), dark: 54.5, pop: 55.15, whipHome: 57.4,
};

// ------------------------------------------------------------------ rink geometry
const RX = 12, RZ = 5.2, RC = 2.6;
const rinkShape = (grow = 1) => {
  const s = new THREE.Shape(); const x = RX * grow, z = RZ * grow, c = Math.min(RC * grow, z);
  s.moveTo(-x + c, -z); s.lineTo(x - c, -z); s.quadraticCurveTo(x, -z, x, -z + c); s.lineTo(x, z - c); s.quadraticCurveTo(x, z, x - c, z);
  s.lineTo(-x + c, z); s.quadraticCurveTo(-x, z, -x, z - c); s.lineTo(-x, -z + c); s.quadraticCurveTo(-x, -z, -x + c, -z); return s;
};
const NETX = RX - 1.6;
const WALL = [3.0, 0.5, -RZ + 0.55]; // where Pucky splats in block 1
const PILE = [0, 0, 0.8]; // where the teddy bears bury Pucky
const PILE_H = 1.55;

// ------------------------------------------------------------------ teddy bears
type Bear = { x: number; z: number; land: number; y: number; yaw: number; tip: number; col: number; s: number };
const BEAR_COLS = ["#9a5a2e", "#c88a52", "#f2e6d0", "#ff9ac8", "#7a4a26", "#e8c08a", "#ffffff", "#b0d8ff"];
const BEARS: Bear[] = (() => {
  const out: Bear[] = [];
  for (let i = 0; i < 640; i++) { // rain over the whole rink, accelerating
    const u = random(`bu${i}`); const a = random(`ba${i}`) * Math.PI * 2, r = Math.sqrt(random(`br${i}`));
    const x = Math.cos(a) * r * (RX - 0.8), z = Math.sin(a) * r * (RZ - 0.6);
    out.push({ x, z, land: lerp(41.0, 46.9, Math.sqrt(u)), y: 0.18 + random(`by${i}`) * 0.12, yaw: random(`bw${i}`) * 6.28, tip: (random(`bt${i}`) - 0.5) * 1.6, col: Math.floor(random(`bc${i}`) * 8), s: 0.85 + random(`bs${i}`) * 0.4 });
  }
  for (let i = 0; i < 260; i++) { // the big dump onto Pucky
    const a = random(`pa${i}`) * Math.PI * 2, r = Math.pow(random(`pr${i}`), 0.7) * 1.9;
    const h = PILE_H * Math.max(0, 1 - r / 1.95) * (0.75 + random(`ph${i}`) * 0.25);
    out.push({ x: PILE[0] + Math.cos(a) * r, z: PILE[2] + Math.sin(a) * r * 0.9, land: T.bury - 0.12 + random(`pl${i}`) * 0.4 + (h / PILE_H) * 0.12, y: 0.2 + h, yaw: random(`pw${i}`) * 6.28, tip: (random(`pt${i}`) - 0.5) * 2.2, col: Math.floor(random(`pc${i}`) * 8), s: 0.9 + random(`ps${i}`) * 0.35 });
  }
  return out;
})();
const bearsOn = (t: number) => t >= 40.0 && t < T.whipHome;
const bearAt = (b: Bear, t: number) => {
  const fall = 1.0; const dt = b.land - t;
  if (dt > fall) return null;
  if (dt > 0) { const k = dt / fall; return { p: [b.x - k * 0.8, b.y + k * k * 9, b.z + k * 1.5], rot: [b.tip + dt * 9, b.yaw + dt * 5, dt * 7] }; }
  const sq = -dt < 0.12 ? Math.sin((-dt / 0.12) * Math.PI) * 0.08 : 0;
  return { p: [b.x, b.y - sq, b.z], rot: [b.tip, b.yaw, 0] };
};

// ------------------------------------------------------------------ heads per block
const R = 0.75, HEAD_H = (317 / 175) * R;
type H3 = { who: Who; p: number[]; mood: Mood; talk: number; kx?: number; ky?: number; tilt?: number; look?: [number, number]; big?: number; extra?: Record<string, number>; ice?: number };
const hop = (t: number, a: number) => (t > a && t < a + 0.35 ? Math.sin(((t - a) / 0.35) * Math.PI) * 0.35 : 0);
const popY = (t: number, a: number) => (back((t - a) / 0.35) - 1) * 1.6;
const bounce = (t: number, ph = 0) => Math.abs(Math.sin(t * Math.PI * 1.48 + ph)) * 0.3; // finale bounce (133 BPM)
/** Block 1: Pucky "passes to himself", shoots himself into the far boards and slides down. */
const PUCKY_B1 = (t: number) => {
  if (t < T.wind) return [-1.0, hop(t, S("p_myself")), 1.0];
  if (t < T.launch) return v3([-1.0, 0, 1.0], [-2.0, 0, 1.7], io((t - T.wind) / (T.launch - T.wind)));
  if (t < T.hit) { const k = (t - T.launch) / (T.hit - T.launch); const p = v3([-2.0, 0, 1.7], WALL, Easing.in(Easing.quad)(k)); return [p[0], p[1] + Math.sin(k * Math.PI) * 0.7, p[2]]; }
  return [WALL[0], lerp(WALL[1], 0, sm((t - 15.3) / 2.2)), WALL[2]];
};
const splat = (t: number) => (t >= T.hit ? Math.exp(-(t - T.hit) * 1.2) : 0);
const frozen = (t: number) => t >= T.freeze + 0.05 && t < T.santa + 0.05;

const headsAt = (t: number): H3[] => {
  const b = BLOCK(t); const out: H3[] = [];
  if (b === 0 || t >= T.whipHome) {
    const tt = t >= T.whipHome ? t - T.whipHome : t; const home = t >= T.whipHome;
    out.push({ who: "pucky", p: [0, hop(tt, 0.2), 1.0], mood: home ? "happy" : tt < T.nobody - 0.1 ? "happy" : tt < S("b_off") ? "shock" : on("h_dates", tt) ? "sad" : "shock", talk: home ? 0 : talk("pucky", t), tilt: Math.sin(tt * 2.4) * 5, look: tt > S("b_off") ? [tt > S("h_dates") ? 1 : -1, 0] : [0, 0], big: on("p_merry", tt) ? 1.15 : 1 });
    if (!home && tt > S("b_off") - 0.4) out.push({ who: "biscuit", p: [-3.0, popY(tt, S("b_off") - 0.4), -0.8], mood: on("b_off", tt, 0.1, 0.4) ? "smug" : "bored", talk: talk("biscuit", t), look: [1, 0] });
    if (!home && tt > S("h_dates") - 0.4) out.push({ who: "helmy", p: [3.2, popY(tt, S("h_dates") - 0.4), -0.8], mood: tt > T.d24 ? "star" : "happy", talk: talk("helmy", t), extra: { visor: tt > T.d24 ? 1 : 0 }, look: [-1, 0] });
  } else if (b === 1) {
    const sp = splat(t);
    out.push({ who: "pucky", p: PUCKY_B1(t), mood: t > T.hit ? "dizzy" : t > T.wind ? "angry" : on("p_myself", t) ? "star" : "happy", talk: talk("pucky", t), tilt: t > T.hit ? Math.sin(t * 9) * 8 * sp + 6 : t > T.wind && t < T.launch ? -20 : 0, kx: 1 + sp * 0.45, ky: 1 - sp * 0.38, big: on("p_myself", t) ? 1.15 : 1, look: [1, 0] });
    out.push({ who: "zam", p: [-3.0, hop(t, S("z_won")), -0.4], mood: on("z_won", t, 0.1, 0.6) ? "happy" : t > T.hit ? "shock" : "happy", talk: talk("zam", t), look: [1, 0] });
    out.push({ who: "biscuit", p: [-0.4, hop(t, S("b_wall")), -1.8], mood: on("b_wall", t, 0.1, 1.2) ? "smug" : t > T.hit ? "laugh" : "bored", talk: talk("biscuit", t), look: [1, 0] });
  } else if (b === 2) {
    out.push({ who: "clubby", p: [-1.6, hop(t, S("c_back")), -1.5], mood: on("c_back", t) ? "smug" : t > T.jokes ? "angry" : "happy", talk: talk("clubby", t), look: [1, 0], tilt: t > T.jokes ? Math.sin(t * 30) * 4 : 0 });
    out.push({ who: "helmy", p: [1.6, hop(t, S("h_true")), -1.0], mood: t > T.y1971 && t < S("b_jokes") ? "star" : "happy", talk: talk("helmy", t), extra: { visor: t > T.y1971 ? 1 : 0 }, look: [-1, 0] });
    out.push({ who: "biscuit", p: [3.8, hop(t, S("b_jokes")), -0.3], mood: on("b_jokes", t, 0.1, 1) ? "smug" : "bored", talk: talk("biscuit", t), look: [-1, 0] });
  } else if (b === 3) {
    const fz = frozen(t);
    out.push({ who: "agenty", p: [0, popY(t, 30.05) + (fz ? 0 : hop(t, S("a_trade"))), -1.5], mood: fz ? "shock" : t > T.santa ? "laugh" : "smug", talk: fz ? talk("agenty", t) * 0.25 : talk("agenty", t), extra: { shades: t > T.santa ? 0 : 1 }, ice: fz ? 1 : 0, tilt: fz ? 0 : Math.sin(t * 3) * 4 });
    out.push({ who: "helmy", p: [3.2, hop(t, S("h_freeze")), -0.6], mood: on("h_freeze", t) ? (t > T.freeze ? "wink" : "smug") : t > T.santa ? "shock" : "happy", talk: talk("helmy", t), extra: { visor: 1 }, look: [-1, 0] });
    out.push({ who: "pucky", p: [-3.2, hop(t, T.trade), -0.6], mood: t > T.santa ? "laugh" : t > T.freeze ? "shock" : t > T.trade ? "love" : "happy", talk: 0, look: [1, 0] });
  } else if (b === 4) {
    if (t < T.bury + 0.04) out.push({ who: "pucky", p: [PILE[0], hop(t, S("p_crowd")) + (t > T.crowd ? hop(t, T.crowd + 0.4) : 0), PILE[2]], mood: t > E("p_crowd") - 0.3 ? "shock" : on("p_crowd", t) ? "love" : t > T.bears ? "star" : "happy", talk: talk("pucky", t), big: on("p_crowd", t) ? 1.2 : 1, tilt: Math.sin(t * 4) * 6 });
    out.push({ who: "zam", p: [-3.4, hop(t, S("z_bears")), -0.6], mood: t > T.bury ? "shock" : on("z_bears", t) ? "love" : "happy", talk: talk("zam", t), look: [1, 0] });
    out.push({ who: "helmy", p: [3.4, hop(t, S("h_hundred")), -0.8], mood: t > T.bury ? "shock" : t > T.hundred ? "star" : "happy", talk: talk("helmy", t), extra: { visor: t > T.hundred ? 1 : 0 }, look: [-1, 0] });
  } else if (t < T.dark) {
    out.push({ who: "biscuit", p: [2.6, hop(t, S("b_somewhere")) + (t > 52 ? bounce(t) : 0), -0.2], mood: on("b_somewhere", t, 0.1, 0.4) ? "bored" : "happy", talk: talk("biscuit", t), look: [-1, 0] });
    out.push({ who: "zam", p: [-2.6, hop(t, S("z_merry")) + (t > 52 ? bounce(t, 1) : 0), -0.2], mood: t > T.merry ? "laugh" : "happy", talk: talk("zam", t), look: [1, 0] });
    if (t > 51.8) {
      out.push({ who: "helmy", p: [4.8, popY(t, 51.8) + bounce(t, 0.5), -2.2], mood: "star", talk: 0, extra: { visor: 1 }, look: [-1, 0] });
      out.push({ who: "clubby", p: [-4.8, popY(t, 51.95) + bounce(t, 1.5), -2.2], mood: "happy", talk: 0, look: [1, 0] });
      out.push({ who: "agenty", p: [0, popY(t, 52.1) + bounce(t, 2), -3.4], mood: "laugh", talk: 0, extra: { shades: 1 } });
    }
  } else if (t > T.pop) {
    const top = 0.9;
    out.push({ who: "pucky", p: [PILE[0], top + popY(t, T.pop) * 0.9, PILE[2]], mood: t < S("p_anybody") ? "shock" : t < E("p_anybody") + 0.2 ? "sad" : "shock", talk: talk("pucky", t), tilt: Math.sin(t * 2.6) * 7, look: [Math.sin(t * 1.7) > 0 ? 1 : -1, 0] });
  }
  return out;
};
const headPos = (t: number, who: Who) => headsAt(t).find((h) => h.who === who)?.p ?? [0, 0, 0];

// ------------------------------------------------------------------ cameras
type Shot = { t: number; dof: number; cam: (t: number, k: number) => Cam };
const C = (pos: number[], tgt: number[], fov = 46): Cam => ({ pos, tgt, fov, roll: 0 });
const CU = (who: Who, ang: number, d = 6.2, h = 1.25, fov = 46, push = 0.88, swing = 0.12): Shot["cam"] => (t, k) => {
  const p = headPos(t, who); const dd = lerp(d, d * push, k); const a = ang + lerp(-swing, swing, k);
  return C([p[0] + Math.sin(a) * dd, h + p[1] * 0.5, p[2] + Math.cos(a) * dd], [p[0], p[1] + 0.9, p[2]], fov);
};
const MOVE = (a: Cam, b: Cam): Shot["cam"] => (_t, k) => ({ pos: v3(a.pos, b.pos, k), tgt: v3(a.tgt, b.tgt, k), fov: lerp(a.fov, b.fov, k), roll: 0 });
const SHOTS: Shot[] = [
  // B0 lonely moonlit rink
  { t: 0, dof: 5, cam: CU("pucky", 0.15, 6.0, 1.2) },
  { t: 1.35, dof: 0, cam: MOVE(C([0, 9, 15], [0, 1.5, -3], 56), C([0, 6.5, 12], [0, 1.5, -3], 54)) }, // empty seats, tree, snow
  { t: 2.6, dof: 5, cam: CU("biscuit", 0.3, 6.0, 1.25) },
  { t: 4.3, dof: 0, cam: MOVE(C([8, 3, 9], [-4, 2.6, -8], 50), C([6, 3, 9], [-6, 2.6, -8], 50)) }, // pan across the empty seats
  { t: 5.45, dof: 5, cam: CU("helmy", -0.35, 6.3, 1.3) },
  { t: T.d24 - 0.1, dof: 0, cam: MOVE(C([0.4, 7.4, 10.5], [0, 9.3, 2], 54), C([0.1, 7.8, 9.6], [0, 9.4, 2], 50)) }, // jumbotron
  { t: 8.7, dof: 4, cam: CU("pucky", -0.3, 5.6, 1.15) },
  // B1 Pucky vs. the wall
  { t: 10, dof: 4, cam: CU("pucky", 0.25, 5.8, 1.15) },
  { t: 11.7, dof: 0, cam: MOVE(C([-9, 1.6, 7.5], [0, 0.6, -1], 50), C([-7.5, 1.4, 7.5], [1.5, 0.6, -1.5], 50)) },
  { t: T.launch - 0.05, dof: 0, cam: (t) => { const p = PUCKY_B1(Math.min(t, T.hit)); return C([p[0] - 2.4, 1.3, p[2] + 4.6], [p[0] + 0.6, 0.6, p[2] - 1.2], 52); } },
  { t: T.hit + 0.05, dof: 2, cam: MOVE(C([WALL[0] + 0.3, 1.1, WALL[2] + 4.4], [WALL[0], 0.8, WALL[2]], 46), C([WALL[0] + 0.1, 1.0, WALL[2] + 3.4], [WALL[0], 0.8, WALL[2]], 46)) },
  { t: 14.8, dof: 5, cam: CU("zam", 0.3, 6.0, 1.25) },
  { t: 16.1, dof: 5, cam: CU("biscuit", 0.25, 6.0, 1.3) },
  { t: 17.3, dof: 2, cam: MOVE(C([WALL[0] - 0.6, 0.9, WALL[2] + 4.0], [WALL[0], 0.5, WALL[2]], 46), C([WALL[0] - 0.3, 0.8, WALL[2] + 3.3], [WALL[0], 0.4, WALL[2]], 46)) },
  { t: 18.7, dof: 0, cam: MOVE(C([-2, 2.2, 6.5], [1.2, 0.6, -3], 52), C([-1, 2.0, 6], [1.5, 0.6, -3], 52)) },
  // B2 sepia 1950s flashback
  { t: 20, dof: 4, cam: CU("clubby", 0.25, 6.0, 1.25) },
  { t: 22.7, dof: 5, cam: CU("helmy", -0.25, 6.2, 1.3) },
  { t: T.y1971 + 0.2, dof: 0, cam: MOVE(C([-8, 4, 9], [2, 2.5, -7], 52), C([-6.5, 3.4, 8.5], [2, 2.5, -7], 52)) }, // old-time crowd
  { t: 26.0, dof: 5, cam: CU("biscuit", -0.3, 6.0, 1.3) },
  { t: T.jokes + 0.2, dof: 4, cam: CU("clubby", -0.4, 5.6, 1.2) },
  { t: 28.9, dof: 0, cam: MOVE(C([0, 2.6, 7.5], [1, 0.8, -1], 52), C([0.5, 2.3, 6.8], [1, 0.8, -1], 52)) },
  // B3 gold lounge – roster freeze
  { t: 30, dof: 5, cam: CU("agenty", 0.0, 6.2, 1.3) },
  { t: 31.9, dof: 5, cam: CU("helmy", -0.3, 6.0, 1.3) },
  { t: T.freeze - 0.05, dof: 4, cam: CU("agenty", 0.25, 5.4, 1.2, 46, 0.85) },
  { t: 34.6, dof: 0, cam: MOVE(C([0, 2.6, 7.5], [0, 0.8, -1.2], 52), C([0, 2.3, 6.6], [0, 0.8, -1.2], 52)) },
  { t: 35.4, dof: 5, cam: CU("agenty", -0.2, 5.6, 1.25) },
  { t: 37.4, dof: 4, cam: CU("pucky", 0.35, 5.8, 1.15) },
  { t: 38.6, dof: 0, cam: MOVE(C([-1, 2.4, 7.5], [0, 0.9, -1.4], 52), C([1, 2.2, 7], [0, 0.9, -1.4], 52)) },
  // B4 teddy-bear toss
  { t: 40, dof: 0, cam: MOVE(C([0, 2.4, 11], [0, 3.5, -6], 54), C([0, 5.5, 12], [0, 1.5, -2], 54)) },
  { t: 41.2, dof: 5, cam: CU("zam", 0.3, 6.0, 1.25) },
  { t: 42.7, dof: 5, cam: CU("helmy", -0.3, 6.2, 1.3) },
  { t: 44.1, dof: 0, cam: MOVE(C([-8, 3.5, 7], [0, 0.6, 0], 52), C([-6, 3.0, 7], [1, 0.6, 0], 52)) },
  { t: 45.5, dof: 4, cam: CU("pucky", 0.2, 5.6, 1.15, 46, 0.82) },
  { t: T.bury - 0.25, dof: 0, cam: MOVE(C([0, 5.5, 7.5], [0, 0.6, 0.8], 50), C([0, 4.6, 6.6], [0, 0.6, 0.8], 50)) },
  { t: 48.6, dof: 0, cam: MOVE(C([1.5, 0.8, 5.2], [0, 0.9, 0.8], 48), C([0.8, 0.9, 4.4], [0, 0.9, 0.8], 46)) },
  // B5 finale, then lights out
  { t: 50, dof: 5, cam: CU("biscuit", -0.3, 6.0, 1.3) },
  { t: 51.6, dof: 0, cam: MOVE(C([-1.2, 1.0, 5.2], [0, 0.9, 0.8], 48), C([-0.6, 1.0, 4.6], [0, 0.9, 0.8], 48)) },
  { t: 52.1, dof: 5, cam: CU("zam", 0.3, 6.0, 1.25) },
  { t: 53.4, dof: 0, cam: MOVE(C([0, 4, 10.5], [0, 1.4, -1], 54), C([0, 6, 12], [0, 2, -1], 56)) },
  { t: T.dark, dof: 0, cam: MOVE(C([0, 2.6, 7.6], [0, 1.0, 0.8], 50), C([0, 2.2, 6.0], [0, 1.2, 0.8], 48)) },
  { t: T.pop + 0.1, dof: 4, cam: (t, k) => CU("pucky", 0.15, 5.8, 1.9, 46, 0.9)(t, k) },
  { t: 56.75, dof: 0, cam: MOVE(C([0, 7, 13], [0, 1.2, -1], 56), C([0, 8.5, 14.5], [0, 1.2, -1], 56)) }, // all alone again
  // loop home: identical to the first shot
  { t: T.whipHome, dof: 5, cam: (t) => CU("pucky", 0.15, 6.0, 1.2)(t, io((t - T.whipHome) / 1.35)) },
];
const shotIdx = (t: number) => { let i = 0; SHOTS.forEach((s, j) => { if (t >= s.t) i = j; }); return i; };
const camAt = (t: number) => {
  const i = shotIdx(t), s = SHOTS[i], e = SHOTS[i + 1]?.t ?? END + 1;
  let c = s.cam(t, io((t - s.t) / (e - s.t)));
  const n = (q: string, f: number) => Math.sin(t * f + random(q) * 6) * 0.03;
  c = { ...c, pos: [c.pos[0] + n("hx", 1.1), c.pos[1] + n("hy", 1.6), c.pos[2]] };
  const hits = [T.hit, 30, T.freeze, T.santa, T.bury, 50];
  const sh = hits.reduce((m, h) => m + (t >= h && t < h + 0.35 ? Math.pow(1 - (t - h) / 0.35, 2) : 0), 0);
  if (sh > 0) { const r = (q: string) => (random(`${q}${Math.floor(t * 60)}`) - 0.5) * 0.22 * sh; c = { ...c, pos: [c.pos[0] + r("x"), c.pos[1] + r("y"), c.pos[2]], roll: c.roll + r("r") * 0.5 }; }
  return { c, dof: s.dof, cut: t - s.t < 0.06 && s.t > 0 };
};

// ------------------------------------------------------------------ textures
const useTex = () => useMemo(() => {
  const ice = canvasTex(2048, 900, (g) => {
    g.fillStyle = "#f4f9ff"; g.fillRect(0, 0, 2048, 900);
    for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(190,215,240,${Math.random() * 0.14})`; g.fillRect(Math.random() * 2048, Math.random() * 900, 30 + Math.random() * 120, 2); }
    const X = (x: number) => 1024 + (x / RX) * 1024;
    g.fillStyle = "#e2262f"; g.fillRect(X(0) - 12, 0, 24, 900); g.fillStyle = "#1f5fd6"; g.fillRect(X(-4.2) - 18, 0, 36, 900); g.fillRect(X(4.2) - 18, 0, 36, 900);
    g.fillStyle = "#e2262f"; g.fillRect(X(-10.3) - 5, 0, 10, 900); g.fillRect(X(10.3) - 5, 0, 10, 900);
    g.strokeStyle = "#e2262f"; g.lineWidth = 8; [[-7.5, 220], [-7.5, 680], [7.5, 220], [7.5, 680]].forEach(([x, y]) => { g.beginPath(); g.arc(X(x), y, 120, 0, 7); g.stroke(); });
    g.strokeStyle = "#1f5fd6"; g.beginPath(); g.arc(1024, 450, 130, 0, 7); g.stroke(); drawOcto(g, 1024, 460, 1.4);
    // snowdrift patches near the boards
    for (let i = 0; i < 90; i++) { const x = Math.random() * 2048, y = Math.random() < 0.5 ? Math.random() * 70 : 830 + Math.random() * 70; g.fillStyle = "rgba(255,255,255,0.8)"; g.beginPath(); g.ellipse(x, y, 40 + Math.random() * 80, 14 + Math.random() * 20, 0, 0, 7); g.fill(); }
  });
  const soft = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 1, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
  const blob = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, "rgba(10,10,30,0.6)"); gr.addColorStop(1, "rgba(10,10,30,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
  const jumbo = canvasTex(512, 256, (g) => { g.fillStyle = "#05020f"; g.fillRect(0, 0, 512, 256); g.fillStyle = "#ff3b3b"; g.font = "bold 52px Arial"; g.textAlign = "center"; g.fillText("MERRY CHRISTMAS!", 256, 90); g.fillStyle = "#36f2a0"; g.font = "bold 40px Arial"; g.fillText("NO GAMES DEC 24–26", 256, 160); g.fillStyle = "#ffd23f"; g.font = "bold 30px Arial"; g.fillText("★ HOME FOR THE HOLIDAYS ★", 256, 215); drawOcto(g, 474, 226, 0.85); });
  const banner = canvasTex(1024, 128, (g) => { g.fillStyle = "#0a0618"; g.fillRect(0, 0, 1024, 128); g.font = "bold 66px Arial"; g.textAlign = "center"; for (let i = 0; i < 3; i++) { g.fillStyle = ["#ff3b3b", "#36f2a0", "#ffd23f"][i]; g.fillText("HAPPY HOLIDAYS ★", 170 + i * 340, 90); } }, [3, 1]);
  return { ice, soft, blob, jumbo, banner };
}, []);
type TX = ReturnType<typeof useTex>;

// ------------------------------------------------------------------ arena pieces
const Seats: React.FC<{ t: number; fans: boolean; roar: number; tint: string }> = ({ t, fans, roar, tint }) => {
  const objs = useMemo(() => {
    const rows = 15, per = 120; const seats = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.45, 0.5), new THREE.MeshStandardMaterial({ color: "#5a1424", roughness: 0.8 }), rows * per);
    const fm = new THREE.InstancedMesh(new THREE.SphereGeometry(0.23, 8, 6), new THREE.MeshStandardMaterial({ roughness: 0.6 }), rows * per);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color(); let n = 0;
    for (let r = 0; r < rows; r++) for (let i = 0; i < per; i++) {
      const a = (i / per) * Math.PI * 2; const ex = RX + 3.2 + r * 0.85, ez = RZ + 4.6 + r * 0.85;
      const x = Math.cos(a) * ex, z = Math.sin(a) * ez, y = 1.3 + r * 0.55;
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -a + Math.PI / 2);
      m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, 1, 1)); seats.setMatrixAt(n, m);
      m.compose(new THREE.Vector3(x, y + 0.45, z), q, new THREE.Vector3(1, 1, 1)); fm.setMatrixAt(n, m);
      fm.setColorAt(n, col.set(["#ff3b3b", "#36f2a0", "#ffffff", "#ffd23f", "#2fe6ff", "#ff7ad9", "#3d8bff", "#ff8a3d"][Math.floor(random(`fc${n}`) * 8)])); n++;
    }
    return { seats, fm, mat: fm.material as THREE.MeshStandardMaterial };
  }, []);
  objs.fm.visible = fans;
  objs.fm.position.y = Math.abs(Math.sin(t * Math.PI * 2.2)) * (0.05 + roar * 0.22);
  objs.mat.emissive.set(tint); objs.mat.emissiveIntensity = 0.25;
  return <><primitive object={objs.seats} /><primitive object={objs.fm} /></>;
};
const Boards: React.FC = () => {
  const geo = useMemo(() => {
    const outer = rinkShape(1.03); const hole = new THREE.Path(rinkShape(1).getPoints(64)); outer.holes.push(hole);
    return new THREE.ExtrudeGeometry(outer, { depth: 1.05, bevelEnabled: false, curveSegments: 24 });
  }, []);
  return <group rotation={[-Math.PI / 2, 0, 0]}><mesh geometry={geo}><meshStandardMaterial color="#f4f6fb" roughness={0.5} /></mesh>
    <mesh geometry={geo} scale={[1.002, 1.002, 0.2]}><meshStandardMaterial color="#d8202c" /></mesh></group>;
};
const BULB_COLS = ["#ff3b3b", "#36f2a0", "#ffd23f", "#3d8bff"];
/** Christmas lights along the top of the boards: 4 colour groups twinkling in turn. */
const Garland: React.FC<{ t: number; o: number }> = ({ t, o }) => {
  const objs = useMemo(() => {
    const pts = rinkShape(1.015).getSpacedPoints(160);
    return BULB_COLS.map((c, g) => {
      const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 8, 6), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 2 }), 40);
      const m = new THREE.Matrix4(); let n = 0;
      pts.forEach((p, i) => { if (i % 4 !== g || n >= 40) return; m.makeTranslation(p.x, 1.08 + Math.sin(i * 0.9) * 0.03, -p.y); mesh.setMatrixAt(n++, m); });
      mesh.count = n; return mesh;
    });
  }, []);
  objs.forEach((mesh, g) => { (mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = o * (0.6 + 2.2 * Math.pow(Math.max(0, Math.sin(t * 3 + g * 1.57)), 3)); });
  return <>{objs.map((m, i) => <primitive key={i} object={m} />)}</>;
};
/** Big Christmas tree behind the far boards with twinkling lights and a star. */
const TREE = [0, 0, -RZ - 2.6];
const Tree: React.FC<{ t: number; o: number }> = ({ t, o }) => {
  const lights = useMemo(() => BULB_COLS.map((c, g) => {
    const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 2 }), 30);
    const m = new THREE.Matrix4();
    for (let i = 0; i < 30; i++) { const h = random(`th${g}${i}`) * 6.2; const rr = 2.35 * (1 - h / 6.8) + 0.05; const a = random(`ta${g}${i}`) * Math.PI * 2; m.makeTranslation(TREE[0] + Math.cos(a) * rr, 0.6 + h, TREE[2] + Math.sin(a) * rr); mesh.setMatrixAt(i, m); }
    return mesh;
  }), []);
  lights.forEach((mesh, g) => { (mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = o * (0.8 + 2.5 * Math.pow(Math.max(0, Math.sin(t * 2.2 + g * 1.57)), 3)); });
  return <group>
    <mesh position={[TREE[0], 0.4, TREE[2]]}><cylinderGeometry args={[0.3, 0.35, 0.8, 12]} /><meshStandardMaterial color="#5a3418" /></mesh>
    {[[2.5, 2.4, 1.6], [2.0, 2.2, 3.1], [1.5, 2.0, 4.5], [0.95, 1.8, 5.8]].map(([r, h, y], i) => <mesh key={i} position={[TREE[0], y, TREE[2]]}><coneGeometry args={[r, h, 18]} /><meshStandardMaterial color={i % 2 ? "#1f7a3a" : "#17652f"} roughness={0.8} /></mesh>)}
    <mesh position={[TREE[0], 7.0, TREE[2]]} rotation={[0, t * 1.2, 0]}><octahedronGeometry args={[0.45, 0]} /><meshStandardMaterial color="#ffd23f" emissive="#ffc400" emissiveIntensity={1.5 + Math.sin(t * 4) * 0.6} /></mesh>
    {lights.map((m, i) => <primitive key={i} object={m} />)}
  </group>;
};
const Net3D: React.FC<{ x: number }> = ({ x }) => (
  <group position={[x, 0, 0]} rotation={[0, x > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}>
    {[-0.9, 0.9].map((px) => <mesh key={px} position={[px, 0.6, 0]}><cylinderGeometry args={[0.05, 0.05, 1.2, 10]} /><meshStandardMaterial color="#e0262f" /></mesh>)}
    <mesh position={[0, 1.2, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.05, 0.05, 1.85, 10]} /><meshStandardMaterial color="#e0262f" /></mesh>
    <mesh position={[0, 0.6, -0.45]}><boxGeometry args={[1.8, 1.2, 0.9]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.35} wireframe /></mesh>
    {/* little wreath on the crossbar */}
    <mesh position={[0, 1.25, 0.06]}><torusGeometry args={[0.22, 0.07, 8, 20]} /><meshStandardMaterial color="#1f7a3a" /></mesh>
  </group>
);
/** Falling snow inside the arena. */
const Snow: React.FC<{ t: number; tex: TX; o: number }> = ({ t, tex, o }) => {
  const { geo, base } = useMemo(() => {
    const n = 1400; const base = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { base[i * 4] = (random(`sx${i}`) - 0.5) * 34; base[i * 4 + 1] = random(`sy${i}`) * 13; base[i * 4 + 2] = (random(`sz${i}`) - 0.5) * 24; base[i * 4 + 3] = 0.5 + random(`sv${i}`) * 0.7; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); return { geo, base };
  }, []);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const v = base[i * 4 + 3]; const y = ((base[i * 4 + 1] - t * v) % 13 + 13) % 13;
    pos.setXYZ(i, base[i * 4] + Math.sin(t * 0.7 + i) * 0.4, y, base[i * 4 + 2] + Math.cos(t * 0.5 + i * 1.3) * 0.3);
  }
  pos.needsUpdate = true;
  return <points geometry={geo}><pointsMaterial map={tex.soft} size={0.16} color="#ffffff" transparent opacity={o} depthWrite={false} sizeAttenuation /></points>;
};
/** Teddy bears: instanced body / head / ears / snout. */
const Bears: React.FC<{ t: number }> = ({ t }) => {
  const objs = useMemo(() => {
    const n = BEARS.length; const mk = (g: THREE.BufferGeometry, cnt: number, col?: string) => new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: col ?? "#ffffff", roughness: 0.95 }), cnt);
    const body = mk(new THREE.SphereGeometry(0.2, 12, 9), n), head = mk(new THREE.SphereGeometry(0.15, 12, 9), n), ears = mk(new THREE.SphereGeometry(0.06, 8, 6), n * 2), snout = mk(new THREE.SphereGeometry(0.065, 8, 6), n, "#f2dcc0");
    const col = new THREE.Color();
    BEARS.forEach((b, i) => { col.set(BEAR_COLS[b.col]); body.setColorAt(i, col); head.setColorAt(i, col); ears.setColorAt(i * 2, col); ears.setColorAt(i * 2 + 1, col); });
    return { body, head, ears, snout };
  }, []);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), off = new THREE.Vector3(), P = new THREE.Vector3(), Sc = new THREE.Vector3();
  const hide = new THREE.Matrix4().makeScale(0, 0, 0);
  const set = (mesh: THREE.InstancedMesh, i: number, local: number[], sc: number[], base: number[], s: number) => {
    off.set(local[0] * s, local[1] * s, local[2] * s).applyQuaternion(q); P.set(base[0], base[1], base[2]).add(off); Sc.set(sc[0] * s, sc[1] * s, sc[2] * s);
    m.compose(P, q, Sc); mesh.setMatrixAt(i, m);
  };
  BEARS.forEach((b, i) => {
    const st = bearsOn(t) ? bearAt(b, t) : null;
    if (!st) { objs.body.setMatrixAt(i, hide); objs.head.setMatrixAt(i, hide); objs.ears.setMatrixAt(i * 2, hide); objs.ears.setMatrixAt(i * 2 + 1, hide); objs.snout.setMatrixAt(i, hide); return; }
    e.set(st.rot[0], st.rot[1], st.rot[2]); q.setFromEuler(e);
    set(objs.body, i, [0, 0, 0], [1, 1.1, 0.9], st.p, b.s);
    set(objs.head, i, [0, 0.27, 0.02], [1, 1, 1], st.p, b.s);
    set(objs.ears, i * 2, [-0.11, 0.39, 0], [1, 1, 0.6], st.p, b.s); set(objs.ears, i * 2 + 1, [0.11, 0.39, 0], [1, 1, 0.6], st.p, b.s);
    set(objs.snout, i, [0, 0.24, 0.14], [1, 0.8, 0.8], st.p, b.s);
  });
  [objs.body, objs.head, objs.ears, objs.snout].forEach((o) => { o.instanceMatrix.needsUpdate = true; });
  return <>{[objs.body, objs.head, objs.ears, objs.snout].map((o, i) => <primitive key={i} object={o} />)}</>;
};
const up = new THREE.Vector3(0, 1, 0);
const Beam: React.FC<{ from: number[]; to: number[]; color: string; o: number }> = ({ from, to, color, o }) => {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to); const d = b.clone().sub(a); const len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(up, d.clone().normalize().negate());
  const mid = a.clone().add(b).multiplyScalar(0.5);
  return <>
    <mesh position={mid.toArray()} quaternion={q.toArray() as [number, number, number, number]}><cylinderGeometry args={[0.25, 1.9, len, 24, 1, true]} /><meshBasicMaterial color={color} transparent opacity={0.13 * o} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} /></mesh>
    <mesh position={[to[0], 0.12, to[2]]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.9, 32]} /><meshBasicMaterial color={color} transparent opacity={0.35 * o} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
  </>;
};
type Look = { bg: string; hemi: number; key: number; keyCol: string; beams: string[]; beamO: number; sweep: number; aim?: number[]; tint: string; roar: number; fans: boolean; snow: number; lights: number };
const lookAt = (t: number): Look => {
  const b = t >= T.whipHome ? 0 : BLOCK(t);
  const beat = Math.pow(Math.abs(Math.cos(t * Math.PI * 1.48)), 6);
  const moon = (aim: number[]): Look => ({ bg: "#020614", hemi: 0.75, key: 1.3, keyCol: "#a8c8ff", beams: ["#cfe2ff"], beamO: 1.0, sweep: 0, aim, tint: "#0a1840", roar: 0, fans: false, snow: 0.9, lights: 0.8 });
  if (b === 0) return moon(headPos(t, "pucky"));
  if (b === 1) return { ...moon(PUCKY_B1(t)), hemi: 0.85, key: 1.5 };
  if (b === 2) return { bg: "#140c06", hemi: 1.15, key: 1.6, keyCol: "#ffe2b8", beams: ["#ffd9a0", "#ffd9a0"], beamO: 0.8, sweep: 0.2, tint: "#2a1a0a", roar: 0.25, fans: true, snow: 0.4, lights: 0.6 };
  if (b === 3) { const ice = frozen(t) ? 1 : 0; return { bg: "#120a02", hemi: 1.1, key: 1.9, keyCol: ice ? "#c8f0ff" : "#ffd890", beams: ice ? ["#8fe8ff", "#ffffff", "#8fe8ff"] : ["#ffc93d", "#ffe9a0", "#ffc93d"], beamO: 1.0, sweep: 0.4, tint: "#4a3000", roar: 0.2, fans: true, snow: 0.3, lights: 1 }; }
  if (b === 4) return { bg: "#0a0412", hemi: 1.25, key: 2.2, keyCol: "#fff0e0", beams: ["#ff3b3b", "#36f2a0", "#ffd23f", "#ff3b3b", "#36f2a0", "#ffd23f"], beamO: 0.8 + beat * 0.4, sweep: 1.1, tint: "#401030", roar: t < T.bury ? 1 : 0.7, fans: true, snow: 0.5, lights: 1.2 };
  if (t < T.dark) return { bg: "#06031a", hemi: 1.3, key: 2.4, keyCol: "#ffffff", beams: ["#ff3b3b", "#36f2a0", "#ffd23f", "#ff7ad9", "#ff3b3b", "#36f2a0", "#ffd23f", "#2fe6ff"], beamO: 0.9 + beat * 0.6, sweep: 1.7, tint: "#2a1060", roar: 0.9, fans: true, snow: 1.0, lights: 1.4 };
  return { ...moon([PILE[0], 0, PILE[2]]), snow: 1.0 };
};
const ArenaWorld: React.FC<{ t: number; tex: TX }> = ({ t, tex }) => {
  const L = lookAt(t);
  const rinkGeo = useMemo(() => { const g = new THREE.ShapeGeometry(rinkShape(1), 32); const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + RX) / (2 * RX), (p.getY(i) + RZ) / (2 * RZ)); uv.needsUpdate = true; return g; }, []);
  const beams = L.beams.map((col, i) => {
    const n = L.beams.length; const fx = n === 1 ? 0 : -10 + (20 * i) / (n - 1);
    const from = n === 1 ? [L.aim ? L.aim[0] * 0.4 : 0, 13.5, 4] : [fx, 13.5, -2 + (i % 2) * 4];
    const ph = t * L.sweep + i * 1.7;
    const to = L.aim ? [L.aim[0], 0, L.aim[2]] : n === 2 ? [i ? 1.6 : -1.6, 0, -1.2] : [Math.sin(ph) * 8.5, 0, Math.cos(ph * 1.3) * 3.6];
    return { from, to, col };
  });
  return <>
    <color attach="background" args={[L.bg]} />
    <fog attach="fog" args={[L.bg, 26, 70]} />
    <hemisphereLight args={["#e8eeff", "#1a1020", L.hemi]} />
    <directionalLight position={[0, 20, 8]} intensity={L.key} color={L.keyCol} />
    <directionalLight position={[-10, 8, 12]} intensity={0.5} color="#ffd9f0" />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}><planeGeometry args={[90, 70]} /><meshStandardMaterial color="#14121c" roughness={0.9} /></mesh>
    <mesh geometry={rinkGeo} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}><meshStandardMaterial map={tex.ice} color="#cfd9ea" roughness={0.12} metalness={0.3} /></mesh>
    <Boards />
    <Garland t={t} o={L.lights} />
    <Tree t={t} o={L.lights} />
    <Net3D x={NETX} /><Net3D x={-NETX} />
    <Seats t={t} fans={L.fans} roar={L.roar} tint={L.tint} />
    <mesh position={[0, 1.15, -RZ - 4.0]}><planeGeometry args={[34, 0.6]} /><meshBasicMaterial map={tex.banner} toneMapped={false} /></mesh>
    <mesh position={[0, 10.5, 0]}><boxGeometry args={[4, 2.2, 4]} /><meshStandardMaterial color="#111" /></mesh>
    {[0, 1, 2, 3].map((i) => { const a = (i * Math.PI) / 2; return <mesh key={i} position={[Math.sin(a) * 2.02, 10.5, Math.cos(a) * 2.02]} rotation={[0, a, 0]}><planeGeometry args={[3.6, 1.8]} /><meshBasicMaterial map={tex.jumbo} toneMapped={false} /></mesh>; })}
    {beams.map((bm, i) => <Beam key={i} from={bm.from} to={bm.to} color={bm.col} o={L.beamO} />)}
    <Snow t={t} tex={tex} o={L.snow} />
    <Bears t={t} />
    {/* Pucky's ice spray when he launches himself */}
    {BLOCK(t) === 1 && t > T.launch && t < T.hit + 0.2 && [...Array(12)].map((_, i) => { const p = PUCKY_B1(t - i * 0.025); return <sprite key={i} position={[p[0], 0.25 + i * 0.02, p[2]]} scale={[0.9 - i * 0.05, 0.6, 1]}><spriteMaterial map={tex.soft} color="#e8f6ff" transparent opacity={0.6 - i * 0.045} depthWrite={false} /></sprite>; })}
    {/* snow puff when Pucky hits the boards */}
    {BLOCK(t) === 1 && t > T.hit && t < T.hit + 1.2 && [...Array(24)].map((_, i) => { const k = cl((t - T.hit) * 1.3 + random(`wp${i}`) * 0.15); return <sprite key={i} position={[WALL[0] + Math.cos(i * 2.4) * k * 1.6, 0.6 + Math.sin(k * Math.PI) * (0.6 + random(`wh${i}`)), WALL[2] + 0.3 + Math.abs(Math.sin(i * 2.4)) * k]} scale={[0.5, 0.5, 1]}><spriteMaterial map={tex.soft} color="#ffffff" transparent opacity={(1 - k) * 0.9} depthWrite={false} /></sprite>; })}
  </>;
};
const World: React.FC<{ t: number; c: Cam; hs: H3[] }> = ({ t, c, hs }) => {
  const tex = useTex(); const { width, height } = useVideoConfig();
  return <ThreeCanvas width={width} height={height} gl={{ antialias: true }} camera={{ fov: 46, near: 0.1, far: 400, position: [0, 2, 8] }}>
    <CamRig c={c} />
    <ArenaWorld t={t} tex={tex} />
    {hs.map((h) => <mesh key={h.who} rotation={[-Math.PI / 2, 0, 0]} position={[h.p[0], 0.13, h.p[2]]} scale={Math.max(0.15, 1 - h.p[1] * 0.4)}><planeGeometry args={[1.9, 1.9]} /><meshBasicMaterial map={tex.blob} transparent depthWrite={false} /></mesh>)}
  </ThreeCanvas>;
};

// ------------------------------------------------------------------ projected heads
const RIM: Record<Who, string> = { pucky: "#ff8ad8", zam: "#8ff0ff", biscuit: "#ffd27a", helmy: "#9ffff0", clubby: "#ffe08a", agenty: "#ffb0e6" };
const projector = new THREE.PerspectiveCamera(46, 1080 / 1920, 0.1, 400);
const toScreen = (x: number, y: number, z: number) => {
  const v = new THREE.Vector3(x, y, z); const vv = v.clone().applyMatrix4(projector.matrixWorldInverse);
  v.project(projector); return { sx: (v.x + 1) * 540, sy: (1 - v.y) * 960, depth: -vv.z, focal: 960 / Math.tan((projector.fov * Math.PI) / 360) };
};

// ------------------------------------------------------------------ 2D props
const SantaHat: React.FC<{ t: number }> = ({ t }) => {
  const sw = Math.sin(t * 3.2) * 14;
  return <g transform="translate(-10,-128)">
    <path d={`M-120 0 C-100 -110 -20 -170 ${70 + sw} ${-185 + Math.abs(sw) * 0.3} C${130 + sw} -190 ${170 + sw} -150 ${165 + sw} -110 C110 -120 90 -60 120 0 Z`} fill="#e3262f" stroke="#2a1b2e" strokeWidth={12} strokeLinejoin="round" />
    <path d="M-80 -30 C-60 -100 0 -140 60 -150" stroke="#ff7a7a" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.7} />
    <circle cx={165 + sw} cy={-108} r={34} fill="#ffffff" stroke="#2a1b2e" strokeWidth={10} />
    <rect x={-150} y={-30} width={300} height={62} rx={31} fill="#ffffff" stroke="#2a1b2e" strokeWidth={12} />
    <path d="M-120 -8 Q-60 -18 0 -10" stroke="#d8e4f0" strokeWidth={10} fill="none" strokeLinecap="round" />
  </g>;
};
const IceBlock: React.FC<{ k: number; crack: boolean }> = ({ k, crack }) => (
  <g transform={`scale(${lerp(1.4, 1, back(k))})`} opacity={cl(k * 3)}>
    <rect x={-215} y={-215} width={430} height={430} rx={46} fill="#bff0ff" fillOpacity={0.55} stroke="#ffffff" strokeWidth={14} />
    <rect x={-215} y={-215} width={430} height={430} rx={46} fill="none" stroke="#2a1b2e" strokeWidth={8} opacity={0.6} />
    <path d="M-170 -150 L-60 -190 M-180 -90 L-120 -110 M120 160 L180 120" stroke="#ffffff" strokeWidth={14} strokeLinecap="round" opacity={0.9} />
    {crack && <path d="M-40 -215 L-10 -90 L-80 0 L20 90 L-20 215 M-10 -90 L120 -40 M20 90 L160 120" stroke="#2a1b2e" strokeWidth={8} fill="none" />}
  </g>
);
const Shards: React.FC<{ t: number }> = ({ t }) => {
  const k = cl((t - T.santa) / 0.7); if (k <= 0 || k >= 1) return null;
  return <g>{[...Array(14)].map((_, i) => { const a = (i / 14) * Math.PI * 2; const r = 180 + k * 420; return <path key={i} transform={`translate(${Math.cos(a) * r},${Math.sin(a) * r + k * k * 300}) rotate(${k * 400 + i * 40})`} d="M-30 -20 L30 -30 L20 30 L-25 20 Z" fill="#bff0ff" stroke="#ffffff" strokeWidth={6} opacity={1 - k} />; })}</g>;
};

// ------------------------------------------------------------------ HUD, captions, cards
const WordCap: React.FC<{ t: number; col: string; style: number }> = ({ t, col, style }) => {
  const w = WORDS.find((x, i) => t >= x.start - 0.03 && t < (WORDS[i + 1]?.start ?? x.end + 0.5) - 0.03 && t <= x.end + 0.45);
  if (!w) return null;
  const age = t - w.start; const s = age < 0.08 ? lerp(0.6, 1.14, age / 0.08) : lerp(1.14, 1, cl((age - 0.08) / 0.1));
  const txt = w.display.replace(/[.,…–]+$/, "").toUpperCase();
  const fam = style === 2 ? "Georgia, 'Times New Roman', serif" : KID_FONT;
  const rot = [-3, 3, 0, -2, 4, -3][style];
  return <div style={{ position: "absolute", left: 60, right: 170, top: 1360, textAlign: "center", zIndex: 8, transform: `scale(${s}) rotate(${rot}deg)`, fontFamily: fam, fontWeight: 700, fontStyle: style === 2 ? "normal" : "italic", fontSize: style === 2 ? 116 : 128, lineHeight: 1, color: w.keyword ? col : style === 2 ? "#fff3dc" : "#ffffff", WebkitTextStroke: `18px ${style === 2 ? "#2a1606" : "#14121c"}`, paintOrder: "stroke fill", textShadow: "0 10px 0 #14121c, 0 18px 30px #0008" }}>{txt}</div>;
};
const Card: React.FC<{ t: number; a: number; b: number; big: string; small: string; src?: string; top?: number; accent?: string; bg?: string }> = ({ t, a, b, big, small, src = "source: NHL.com", top = 240, accent = "#2fe6ff", bg = "#ffffffde" }) => {
  const k = back((t - a) / 0.35) * (1 - sm((t - b) / 0.3)); if (k <= 0.01) return null;
  return <div style={{ position: "absolute", left: 70, top, zIndex: 7, transform: `translateX(${(1 - k) * -120}px)`, opacity: Math.min(1, k * 1.5), padding: "16px 30px", background: bg, borderLeft: `14px solid ${accent}`, borderRadius: 14, boxShadow: "0 12px 30px #0006", fontFamily: KID_FONT, whiteSpace: "nowrap" }}>
    <div style={{ fontSize: 66, fontWeight: 700, color: "#14121c", lineHeight: 1 }}>{big}</div>
    <div style={{ fontSize: 34, fontWeight: 600, color: "#3a3550" }}>{small}</div>
    {src && <div style={{ fontSize: 22, color: "#6a6580" }}>{src}</div>}
  </div>;
};
/** Calendar pages tearing off: DEC 24 → 25 → 26, all with a big "NO GAME" stamp. */
const Calendar: React.FC<{ t: number }> = ({ t }) => {
  const a = T.d24 - 0.3, z = 8.6; const k = back((t - a) / 0.3) * (1 - sm((t - z) / 0.2)); if (k <= 0.01) return null;
  const day = t < T.d24 + 0.35 ? 24 : t < T.d24 + 0.75 ? 25 : 26;
  return <div style={{ position: "absolute", right: 190, top: 1030, zIndex: 7, transform: `scale(${k * 0.8}) rotate(4deg)`, transformOrigin: "right top", width: 250, fontFamily: KID_FONT, textAlign: "center", borderRadius: 18, overflow: "hidden", boxShadow: "0 14px 30px #0009", border: "6px solid #14121c" }}>
    <div style={{ background: "#e3262f", color: "#fff", fontSize: 44, fontWeight: 700, padding: "6px 0" }}>DEC</div>
    <div style={{ background: "#fff", color: "#14121c", fontSize: 130, fontWeight: 700, lineHeight: 1.1, position: "relative" }}>{day}
      <div style={{ position: "absolute", left: 10, right: 10, top: 48, border: "6px solid #36a05a", color: "#36a05a", fontSize: 40, borderRadius: 10, transform: "rotate(-14deg)", background: "#ffffffcc" }}>NO GAME</div>
    </div>
  </div>;
};
const ScoreBug: React.FC<{ t: number }> = ({ t }) => {
  const a = T.wall + 0.05, z = 19.85; const k = back((t - a) / 0.3) * (1 - sm((t - z) / 0.2)); if (k <= 0.01) return null;
  return <div style={{ position: "absolute", right: 190, top: 240, zIndex: 7, transform: `scale(${k})`, transformOrigin: "right top", display: "flex", fontFamily: KID_FONT, fontWeight: 700, fontSize: 52, borderRadius: 16, overflow: "hidden", border: "6px solid #14121c", boxShadow: "0 12px 24px #0008" }}>
    <div style={{ background: "#2a2c40", color: "#fff", padding: "8px 20px" }}>PUCKY 0</div>
    <div style={{ background: "#ffd23f", color: "#14121c", padding: "8px 20px" }}>WALL 1</div>
  </div>;
};
const SantaList: React.FC<{ t: number }> = ({ t }) => {
  const a = T.santa + 0.1, z = 39.85; const k = sm((t - a) / 0.45) * (1 - sm((t - z) / 0.2)); if (k <= 0.01) return null;
  const st = t > T.santa + 0.55 ? Easing.out(Easing.back(2.6))(cl((t - T.santa - 0.55) / 0.18)) : 0;
  return <div style={{ position: "absolute", left: 300, top: 230, zIndex: 7, width: 480, fontFamily: KID_FONT, transform: "rotate(-3deg)" }}>
    <div style={{ height: 300 * k, overflow: "hidden", background: "#fbefcf", border: "6px solid #8a5a20", borderRadius: 14, boxShadow: "0 14px 30px #0009", padding: "0 26px" }}>
      <div style={{ fontSize: 50, fontWeight: 700, color: "#b0202a", textAlign: "center", paddingTop: 12 }}>CONTRACT</div>
      <div style={{ fontSize: 34, color: "#3a2a10", lineHeight: 1.35 }}>Client: <b>SANTA</b><br />Job: delivers presents<br />Agent: Agenty ✍️</div>
    </div>
    {st > 0 && <div style={{ position: "absolute", left: 150, top: 150, transform: `rotate(-14deg) scale(${lerp(2.2, 1, st)})`, opacity: Math.min(1, st * 1.4), padding: "6px 20px", border: "8px solid #ff2bd6", borderRadius: 14, color: "#ff2bd6", fontWeight: 700, fontSize: 64, background: "#ffffffcc" }}>SIGNED!</div>}
  </div>;
};
const BearCounter: React.FC<{ t: number }> = ({ t }) => {
  const a = T.bears, z = 49.85; const k = back((t - a) / 0.3) * (1 - sm((t - z) / 0.2)); if (k <= 0.01) return null;
  const n = Math.round(102343 * Easing.out(Easing.cubic)(cl((t - a) / (T.bury - a))));
  return <div style={{ position: "absolute", right: 190, top: 470, zIndex: 7, transform: `scale(${k})`, transformOrigin: "right top", padding: "8px 24px 12px", background: "#0b0710ee", border: "6px solid #ffd23f", borderRadius: 18, fontFamily: KID_FONT, textAlign: "center", boxShadow: "0 0 30px #ffd23f66" }}>
    <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: 3, color: "#ffffffaa" }}>🧸 BEARS ON ICE</div>
    <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1, color: "#ffd23f", fontVariantNumeric: "tabular-nums" }}>{n.toLocaleString("en-US")}</div>
  </div>;
};

// ------------------------------------------------------------------ composition
export const XmasSpecial: React.FC<{ music?: string }> = ({ music = "music_xmas_ai.mp3" }) => {
  useKidFont();
  const f = useCurrentFrame(); const t = f / FPS; const b = t >= T.whipHome ? 0 : BLOCK(t);
  const { c, dof, cut } = camAt(t); applyCam(projector, c);
  const hs = headsAt(t);
  const proj = hs.map((h) => {
    const base = toScreen(h.p[0], h.p[1], h.p[2]); const ctr = toScreen(h.p[0], h.p[1] + HEAD_H / 2, h.p[2]);
    return { h, bx: base.sx, by: base.sy, depth: ctr.depth, s: ((R / 175) * ctr.focal) / Math.max(0.3, ctr.depth) };
  }).filter((p) => p.depth > 0.6 && p.s < 7).sort((a, z) => z.depth - a.depth);
  const trans = [10, 20, 30, 40, 50].map((x) => (t > x - 0.12 && t < x + 0.12 ? 1 - Math.abs(t - x) / 0.12 : 0)).reduce((a, z) => Math.max(a, z), 0);
  const darkT = t > T.dark - 0.15 && t < T.dark + 0.25 ? (t < T.dark ? (t - T.dark + 0.15) / 0.15 : 1 - (t - T.dark) / 0.25) : 0;
  const whip = t > T.whipHome - 0.15 && t < T.whipHome + 0.15 ? 1 - Math.abs(t - T.whipHome) / 0.15 : 0;
  const sepia = b === 2; const gold = b === 3; const iceFlash = gold && t > T.freeze && t < T.freeze + 0.25 ? 1 - (t - T.freeze) / 0.25 : 0;
  const capCol = ["#8fd8ff", "#ffd23f", "#f0c27a", "#ffd23f", "#ff5a5a", "#36f2a0"][b];
  const finale = b === 5 && t < T.dark;
  const confetti = finale && t > 52.0 ? [...Array(70)].map((_, i) => ({ x: random(`cx${i}`) * 1080, y: -60 + ((t - 52.0) * (380 + random(`cv${i}`) * 380)) + random(`cy${i}`) * -500, r: (t - 52) * 400 * (random(`cr${i}`) - 0.5), col: ["#ff3b3b", "#36f2a0", "#ffd23f", "#ffffff", "#2fe6ff"][i % 5] })) : [];
  const sfx: [string, number, number][] = [
    ["sfx/wind.wav", 0.0, 0.45], ["sfx/sleigh.wav", 0.15, 0.35], ["sfx/crickets.wav", T.nobody + 0.3, 0.35], ["pop.wav", S("b_off") - 0.4, 0.55], ["pop.wav", S("h_dates") - 0.4, 0.55], ["sfx/chime.wav", T.d24 - 0.2, 0.55], ["sfx/tape_rip.wav", T.d24 + 0.35, 0.4], ["sfx/tape_rip.wav", T.d24 + 0.75, 0.4], ["sfx/wind.wav", 7.0, 0.35],
    ["whoosh.wav", 9.9, 0.8], ["sfx/scrape.wav", T.wind, 0.4], ["whoosh.wav", T.launch, 0.8], ["sfx/carve.wav", T.launch, 0.5], ["sfx/splat.wav", T.hit - 0.02, 0.9], ["sfx/door_slam.wav", T.hit, 0.6], ["sfx/crowd.wav", T.hit + 0.3, 0.2], ["sfx/scrape.wav", 15.4, 0.25], ["sfx/crowd.wav", T.wall + 0.2, 0.4], ["sfx/beep.mp3", T.wall + 0.05, 0.4],
    ["whoosh.wav", 19.9, 0.8], ["sfx/film_crackle_long.wav", 20.0, 0.4], ["sfx/chime.wav", T.y1971 - 0.1, 0.5], ["sfx/scratch.wav", T.jokes - 0.1, 0.45], ["sfx/crowd.wav", T.jokes + 0.4, 0.35],
    ["whoosh.wav", 29.9, 0.8], ["sfx/sleigh.wav", 30.0, 0.5], ["pop.wav", 30.05, 0.6], ["sfx/freeze.wav", T.freeze - 0.05, 0.85], ["sfx/chime.wav", T.freeze + 0.2, 0.4], ["sfx/ice_crack.wav", T.santa - 0.02, 0.85], ["sfx/shutter.mp3", T.santa + 0.1, 0.3], ["pop.wav", T.santa + 0.55, 0.7], ["sfx/crowd.wav", T.santa + 0.7, 0.4],
    ["whoosh.wav", 39.9, 0.8], ["sfx/crowd.wav", 40.0, 0.55], ["sfx/bear_rain.wav", 41.0, 0.55], ["sfx/bear_rain.wav", 43.6, 0.6], ["sfx/squeak.wav", 42.0, 0.4], ["sfx/squeak.wav", 44.3, 0.35], ["sfx/chime.wav", T.hundred - 0.1, 0.5], ["sfx/crowd.wav", T.hundred + 0.6, 0.5], ["sfx/bury.wav", T.bury - 0.1, 1.0], ["sfx/squeak.wav", T.bury + 0.35, 0.6], ["sfx/crowd.wav", T.bury + 0.3, 0.6],
    ["whoosh.wav", 49.9, 0.8], ["sfx/squeak.wav", 51.4, 0.5], ["sfx/sleigh.wav", 52.0, 0.55], ["sfx/crowd.wav", T.merry, 0.55], ["sfx/sleigh.wav", 53.2, 0.45],
    ["sfx/wind.wav", T.dark, 0.5], ["sfx/plop.wav", T.pop, 0.8], ["pop.wav", T.pop + 0.05, 0.6], ["sfx/crickets.wav", E("p_anybody") + 0.1, 0.4], ["whoosh.wav", T.whipHome - 0.1, 0.9],
  ];

  return (
    <AbsoluteFill style={{ background: "#020614", overflow: "hidden" }}>
      <AbsoluteFill style={{ filter: `${dof ? `blur(${dof}px) ` : ""}saturate(${sepia ? 0.25 : 1.2}) contrast(1.08)` }}><World t={t} c={c} hs={hs} /></AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>{(Object.keys(RIM) as Who[]).map((w) => <LitDefs key={w} id={`lit-${w}`} rim={RIM[w]} lead />)}</defs>
        {proj.map(({ h, bx, by, s }) => { const Hd = HEADS[h.who] as React.FC<Record<string, unknown>>;
          const iceK = h.ice ? cl((t - T.freeze) / 0.3) : 0;
          return <g key={h.who} transform={`translate(${bx},${by}) scale(${s}) scale(${h.kx ?? 1},${h.ky ?? 1}) rotate(${h.tilt ?? 0}) translate(0,-160)`}>
            <g filter={`url(#lit-${h.who})`}><Hd t={t} talk={h.talk} mood={h.mood} look={h.look} big={h.big} {...(h.extra ?? {})} /></g>
            {h.who === "pucky" && <SantaHat t={t} />}
            {iceK > 0 && <IceBlock k={iceK} crack={t > T.santa - 0.4} />}
            {h.who === "agenty" && gold && <Shards t={t} />}
          </g>; })}
      </svg>
      {/* light grading per block */}
      {(b === 0 || (b === 5 && t >= T.dark) || b === 1) && <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 45%, #000818bb 100%)" }} />}
      {sepia && <AbsoluteFill style={{ background: "#a0682a", mixBlendMode: "color", opacity: 0.85 }} />}
      {sepia && <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 45%, #2a1606cc 100%)" }} />}
      {sepia && <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.5 }}>{[...Array(4)].map((_, i) => <line key={i} x1={random(`sc${i}${Math.floor(t * 12)}`) * 1080} y1={0} x2={random(`sc${i}${Math.floor(t * 12)}`) * 1080 + 10} y2={1920} stroke="#fff6e0" strokeWidth={2} />)}{[...Array(30)].map((_, i) => <circle key={`d${i}`} cx={random(`dx${i}${Math.floor(t * 12)}`) * 1080} cy={random(`dy${i}${Math.floor(t * 12)}`) * 1920} r={2 + random(`dr${i}`) * 3} fill="#1a0e04" />)}</svg>}
      {gold && <AbsoluteFill style={{ background: frozen(t) ? "radial-gradient(circle at 50% 40%, #a0eaff44, transparent 65%)" : "radial-gradient(circle at 50% 35%, #ffd76a55, transparent 60%)", mixBlendMode: "screen" }} />}
      {frozen(t) && <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 55%, #bff0ffaa 100%)" }} />}
      {iceFlash > 0 && <AbsoluteFill style={{ background: "#e8fbff", opacity: iceFlash * 0.8 }} />}
      {b === 4 && <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 30%, #ffb06a33, transparent 60%)", mixBlendMode: "screen" }} />}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 58%, #05020faa 100%)" }} />
      {confetti.length > 0 && <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{confetti.map((p, i) => <rect key={i} x={p.x} y={p.y} width={22} height={12} fill={p.col} transform={`rotate(${p.r} ${p.x} ${p.y})`} />)}</svg>}

      {/* fact cards / HUD */}
      {t < T.whipHome && <>
        <Card t={t} a={T.off - 0.1} b={9.85} big="NO NHL GAMES" small="Dec 24–26 · holiday break" accent="#36f2a0" />
        <Calendar t={t} />
        <ScoreBug t={t} />
        <Card t={t} a={T.y1971 - 0.1} b={29.85} big="1926 – 1971" small="NHL games on Christmas Day" src="source: NHL.com · The Hockey News" accent="#c8862a" bg="#fbefcfe6" />
        <Card t={t} a={T.freeze} b={T.santa - 0.3} big="ROSTER FREEZE" small="no trades over the holidays" accent="#8fe8ff" />
        <SantaList t={t} />
        <Card t={t} a={T.hundred - 0.1} b={49.85} big="102,343 TEDDY BEARS" small="one game · Hershey Bears (AHL), 2025" src="source: theahl.com · hersheybears.com" accent="#ff3b3b" />
        <BearCounter t={t} />
      </>}
      {finale && t > T.merry - 0.1 && <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", zIndex: 8, fontFamily: KID_FONT, fontWeight: 700, fontStyle: "italic", fontSize: 130, lineHeight: 1.0, color: "#ff3b3b", WebkitTextStroke: "18px #14121c", paintOrder: "stroke fill", transform: `scale(${back((t - T.merry + 0.1) / 0.3)}) rotate(-5deg)`, textShadow: "0 14px 0 #14121c" }}>MERRY<br /><span style={{ color: "#36f2a0" }}>CHRISTMAS!</span></div>}
      {cut && <AbsoluteFill style={{ background: "#fff", opacity: 0.16 }} />}
      {trans > 0 && <AbsoluteFill style={{ background: b === 2 || (b === 1 && t > 19) ? "#f3e2c0" : b === 3 || (b === 2 && t > 29) ? "#ffe9a0" : "#fff", opacity: trans * 0.9, zIndex: 9 }} />}
      {darkT > 0 && <AbsoluteFill style={{ background: "#000", opacity: darkT, zIndex: 9 }} />}
      {whip > 0 && <AbsoluteFill style={{ zIndex: 9, background: "linear-gradient(90deg, transparent, #fff 40%, #d8ecff 60%, transparent)", opacity: whip }} />}
      {t < T.whipHome && <WordCap t={t} col={capCol} style={b} />}
      <Watermark t={t} tag="CHRISTMAS SPECIAL" />

      {Object.keys(PLACE).map((id) => <Sequence key={id} from={Math.round(PLACE[id] * FPS)}><Audio src={staticFile("ep/xmas-special.mp3")} startFrom={Math.max(0, Math.round((SRC[id][0] - 0.03) * FPS))} endAt={Math.round((SRC[id][1] + 0.08) * FPS)} /></Sequence>)}
      {music !== "none" && <Audio src={staticFile(music)} volume={(fr) => { const tt = fr / FPS; return tt >= 50 && tt < 54.3 ? 0.3 : 0.24; }} />}
      {sfx.map(([s, at, v], i) => <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={s.includes("wind") || s.includes("long") || s.includes("rain") ? 400 : 150}><Audio src={staticFile(s)} volume={v} /></Sequence>)}
    </AbsoluteFill>
  );
};
