/**
 * WHY…? #1 – "Why Is Hockey Ice White?" – first full episode in the cinematic 3D look.
 * Six 3D worlds (dawn pond → arena cutaway → paint mist → line crane → night flood → game lights),
 * depth-of-field, a cut every ~1.5 s, one-word centre captions. Loops back to the pond.
 */
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Easing, Sequence, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import WORDS_RAW from "../../data/why_ice_white_words.json";
import { HEADS, KID_FONT, LitDefs, Mood, useKidFont, Who } from "../../heads/Heads";
import { Watermark } from "../../zam/Arena2";
import { W } from "../../episodes/heads_cupday";
import { mouthOpen } from "../../mascots/Gang";
import { Cam, CamRig, applyCam, canvasTex, drawOcto } from "../arena3d/ArenaDrop3D";

const FPS = 60;
const END = 58.0;
export const WHY_ICE_FRAMES = Math.round(END * FPS);
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const io = (k: number) => Easing.inOut(Easing.cubic)(cl(k));
const sm = (k: number) => { const x = cl(k); return x * x * (3 - 2 * x); };
const back = (k: number) => Easing.out(Easing.back(1.8))(cl(k));
const v3 = (a: number[], b: number[], k: number) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

// ------------------------------------------------------------------ voice placement
const PLACE: Record<string, number> = {
  p_grey: 0.25, b_clear: 2.6, h_white: 6.2,
  z_fence: 10.5, h_layers: 13.3,
  h_coats: 20.5, z_oops: 25.5,
  c_ketchup: 30.6, b_didnt: 35.2,
  h_gallons: 40.6, a_tickets: 45.0,
  p_see: 50.6, b_lose: 54.3,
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
const BLOCK = (t: number) => Math.min(5, Math.floor(t / 10));
const T = {
  white: wIn("h_white", "white"), layers0: S("h_layers"), coats: S("h_coats"), spray0: 21.2, zamHit: 24.4,
  ketchup: wIn("c_ketchup", "ketchup"), didnt: S("b_didnt"), gallons0: wIn("h_gallons", "15000"), tickets: wIn("a_tickets", "tickets"),
  see: wIn("p_see", "see"), lose: wIn("b_lose", "lose"), whipHome: 57.45,
};

// ------------------------------------------------------------------ rink geometry (arena worlds)
const RX = 12, RZ = 5.2, RC = 2.6; // half length / half width / corner radius (stylised)
const rinkShape = (grow = 1) => {
  const s = new THREE.Shape(); const x = RX * grow, z = RZ * grow, c = Math.min(RC * grow, z);
  s.moveTo(-x + c, -z); s.lineTo(x - c, -z); s.quadraticCurveTo(x, -z, x, -z + c); s.lineTo(x, z - c); s.quadraticCurveTo(x, z, x - c, z);
  s.lineTo(-x + c, z); s.quadraticCurveTo(-x, z, -x, z - c); s.lineTo(-x, -z + c); s.quadraticCurveTo(-x, -z, -x + c, -z); return s;
};

// ------------------------------------------------------------------ heads per block
const R = 0.75, HEAD_H = (317 / 175) * R;
type H3 = { who: Who; p: number[]; mood: Mood; talk: number; kx?: number; ky?: number; tilt?: number; look?: [number, number]; big?: number; extra?: Record<string, number>; white?: number };
const hop = (t: number, a: number) => (t > a && t < a + 0.35 ? Math.sin(((t - a) / 0.35) * Math.PI) * 0.35 : 0);
const popY = (t: number, a: number) => (back((t - a) / 0.35) - 1) * 1.6;
const PUCKY_POND = (t: number) => { const a = t * 0.55; return [-1.2 + Math.sin(a) * 2.2, 0, 0.6 + Math.sin(a * 2) * 0.8]; };
const pondPucky = (t: number) => PUCKY_POND(t);
const ZAM_DRIVE = (t: number) => [lerp(-10.5, 10.5, cl((t - 40.2) / 9.6)), 0, -2.6];
const PUCK5 = (t: number) => {
  if (t < T.lose + 0.2) return [lerp(-9, -1.4, io((t - 50.1) / 3.6)), 0, lerp(2.4, 0.6, io((t - 50.1) / 3.6))];
  const k = cl((t - T.lose - 0.2) / 1.4); return [lerp(-1.4, -9, k), Math.sin(k * Math.PI) * 4 + k * 6, lerp(0.6, 6, k)];
};

const headsAt = (t: number): H3[] => {
  const b = BLOCK(t); const out: H3[] = [];
  if (b === 0 || t >= T.whipHome) {
    const tt = t >= T.whipHome ? t - T.whipHome : t;
    out.push({ who: "pucky", p: pondPucky(tt), mood: tt < 1.6 ? "shock" : on("b_clear", tt) ? "angry" : tt > T.white - 0.1 ? "star" : "sad", talk: t >= T.whipHome ? 0 : talk("pucky", t), tilt: Math.sin(tt * 1.1) * 8, look: [1, 0], big: tt > T.white ? 1.25 : 1 });
    out.push({ who: "biscuit", p: [3.4, hop(tt, S("b_clear")), -2.4], mood: on("b_clear", tt, 0.1, 0.6) ? "smug" : "bored", talk: talk("biscuit", t), look: [-1, 0] });
    if (tt > S("h_white") - 0.4 && t < T.whipHome) out.push({ who: "helmy", p: [-3.6, popY(tt, S("h_white") - 0.4), -2.6], mood: tt > T.white ? "star" : "happy", talk: talk("helmy", t), extra: { visor: tt > T.white ? 1 : 0 } });
  } else if (b === 1) {
    out.push({ who: "zam", p: [-2.6, hop(t, S("z_fence")), 1.0], mood: on("z_fence", t, 0.1, 1.5) ? "shock" : "happy", talk: talk("zam", t), look: [1, 0] });
    out.push({ who: "helmy", p: [1.6, hop(t, S("h_layers")), -0.6], mood: on("h_layers", t) ? "happy" : "wink", talk: talk("helmy", t), extra: { visor: 1 } });
    out.push({ who: "pucky", p: [4.6, 0, 1.6], mood: t > 16.5 ? "love" : "bored", talk: 0, tilt: Math.sin(t * 2) * 4, look: [-1, 0] });
  } else if (b === 2) {
    const wz = sm((t - T.zamHit) / 0.5);
    out.push({ who: "helmy", p: [-2.8, hop(t, S("h_coats")), 0.4], mood: on("h_coats", t) ? "laugh" : "happy", talk: talk("helmy", t), extra: { visor: 1 } });
    out.push({ who: "zam", p: [1.4, hop(t, S("z_oops")), 0.2], mood: t > T.zamHit ? (on("z_oops", t, 0.1, 2) ? "dizzy" : "shock") : "happy", talk: talk("zam", t), white: wz, tilt: t > T.zamHit ? Math.sin(t * 7) * 5 : 0 });
    out.push({ who: "pucky", p: [4.4, 0, 1.8], mood: t > T.zamHit + 0.2 ? "laugh" : "happy", talk: 0, look: [-1, 0] });
  } else if (b === 3) {
    out.push({ who: "clubby", p: [-3.2, hop(t, S("c_ketchup")), 1.0], mood: on("c_ketchup", t) ? "smug" : t > T.didnt ? "angry" : "happy", talk: talk("clubby", t), look: [1, 0] });
    out.push({ who: "biscuit", p: [2.8, hop(t, S("b_didnt")), 0.6], mood: on("b_didnt", t, 0.1, 1.5) ? "smug" : "bored", talk: talk("biscuit", t), look: [-1, 0] });
    out.push({ who: "pucky", p: [0, 0, 2.6], mood: t > T.ketchup && t < T.didnt ? "laugh" : "happy", talk: 0 });
  } else if (b === 4) {
    out.push({ who: "helmy", p: [-3.0, hop(t, S("h_gallons")), 1.4], mood: t > T.gallons0 ? "star" : "happy", talk: talk("helmy", t), extra: { visor: 1 } });
    out.push({ who: "agenty", p: [3.0, hop(t, S("a_tickets")), 1.2], mood: on("a_tickets", t) ? (t > T.tickets ? "laugh" : "smug") : "happy", talk: talk("agenty", t), extra: { shades: on("a_tickets", t) && t > T.tickets ? 0 : 1 }, look: [-1, 0] });
    out.push({ who: "zam", p: ZAM_DRIVE(t), mood: "laugh", talk: 0, tilt: Math.sin(t * 6) * 4, look: [1, 0] });
    out.push({ who: "pucky", p: [0.1, 0, 2.8], mood: "shock", talk: 0 });
  } else {
    out.push({ who: "pucky", p: PUCK5(t), mood: t > T.lose + 0.1 ? "dizzy" : on("p_see", t) ? "star" : "happy", talk: talk("pucky", t), tilt: t > T.lose ? (t - T.lose) * 500 : Math.sin(t * 2) * 5, look: [1, 0], big: on("p_see", t) ? 1.2 : 1 });
    out.push({ who: "biscuit", p: [9.6, hop(t, S("b_lose")), 0.2], mood: on("b_lose", t, 0.1, 2) ? "smug" : "bored", talk: talk("biscuit", t), look: [-1, 0] });
  }
  return out;
};
const headPos = (t: number, who: Who) => headsAt(t).find((h) => h.who === who)?.p ?? [0, 0, 0];

// ------------------------------------------------------------------ cameras
type Shot = { t: number; dof: number; cam: (t: number, k: number) => Cam };
const C = (pos: number[], tgt: number[], fov = 46): Cam => ({ pos, tgt, fov, roll: 0 });
/** Close-up on a (possibly moving) head: orbit angle `ang`, distance d→d*push. */
const CU = (who: Who, ang: number, d = 6.2, h = 1.25, fov = 46, push = 0.88, swing = 0.12): Shot["cam"] => (t, k) => {
  const p = headPos(t, who); const dd = lerp(d, d * push, k); const a = ang + lerp(-swing, swing, k);
  return C([p[0] + Math.sin(a) * dd, h, p[2] + Math.cos(a) * dd], [p[0], p[1] + 0.9, p[2]], fov);
};
const MOVE = (a: Cam, b: Cam): Shot["cam"] => (_t, k) => ({ pos: v3(a.pos, b.pos, k), tgt: v3(a.tgt, b.tgt, k), fov: lerp(a.fov, b.fov, k), roll: 0 });
const SHOTS: Shot[] = [
  // B0 dawn pond
  { t: 0, dof: 6, cam: CU("pucky", 0.2, 6.0, 1.2) },
  { t: 1.75, dof: 0, cam: MOVE(C([0.5, 4.2, 11.5], [0, 0.4, -0.5], 46), C([0.2, 3.3, 10.2], [0, 0.5, -0.5], 46)) },
  { t: 2.55, dof: 5, cam: CU("biscuit", -0.35, 6.2, 1.3) },
  { t: 4.7, dof: 2, cam: MOVE(C([-5.0, 0.4, 0.6], [-5.6, 0.0, -3.6], 50), C([-5.0, 0.35, 0.1], [-5.7, 0.0, -3.8], 50)) }, // ice macro: dark clear ice
  { t: 6.1, dof: 5, cam: CU("helmy", -0.55, 6.4, 1.35) },
  { t: 8.1, dof: 0, cam: MOVE(C([-12, 10, 16], [0, 0.4, -1.0], 48), C([-7, 5.2, 12], [0, 0.6, -1.5], 48)) },
  // B1 arena cutaway – camera dives down to the concrete
  { t: 10, dof: 0, cam: MOVE(C([0, 16, 15], [0, 0, 0], 50), C([0, 7, 10], [0, 0.3, 0], 50)) },
  { t: 11.0, dof: 5, cam: CU("zam", 0.25, 6.2, 1.2) },
  { t: 12.9, dof: 3, cam: MOVE(C([-8.0, 0.4, 3.0], [-8.6, 0.0, -1.5], 50), C([-7.4, 0.35, 2.6], [-8.2, 0.0, -1.5], 50)) }, // pipes macro
  { t: 14.4, dof: 5, cam: CU("helmy", -0.25, 6.4, 1.3) },
  { t: 16.3, dof: 0, cam: MOVE(C([-8.5, 4.0, 6.5], [0, 0.0, 0], 46), C([-5, 3.0, 7.5], [1, 0.1, 0], 46)) },
  { t: 18.2, dof: 4, cam: CU("pucky", -0.4, 6.0, 1.1) },
  // B2 paint mist
  { t: 20, dof: 0, cam: MOVE(C([7, 5.0, 8], [0, 1.0, 0], 50), C([5, 4.0, 8], [0, 1.0, 0], 50)) },
  { t: 21.5, dof: 5, cam: CU("helmy", 0.3, 6.3, 1.3) },
  { t: 23.3, dof: 2, cam: MOVE(C([-3, 2.2, 8.5], [1.4, 1.0, 0.2], 46), C([-1.5, 1.8, 7.4], [1.4, 1.0, 0.2], 46)) }, // spray hits Zam
  { t: 25.2, dof: 5, cam: CU("zam", -0.2, 6.0, 1.25) },
  { t: 27.2, dof: 3, cam: CU("pucky", -0.45, 6.2, 1.2) },
  { t: 28.6, dof: 0, cam: MOVE(C([0, 9, 8.5], [0, 0, 0], 50), C([0, 11, 7.5], [0, 0, 0], 50)) },
  // B3 line crane (top-down)
  { t: 30, dof: 0, cam: MOVE(C([0.01, 19, 0.6], [0, 0, 0], 52), C([0.01, 16, 0.4], [0, 0, 0], 52)) },
  { t: 31.2, dof: 5, cam: CU("clubby", 0.3, 6.2, 1.25) },
  { t: 33.4, dof: 0, cam: MOVE(C([-6, 3.5, 6], [-1.0, 0.1, 0], 46), C([-3, 3.0, 6], [0, 0.1, 0], 46)) }, // ketchup line
  { t: 35.0, dof: 5, cam: CU("biscuit", -0.3, 6.2, 1.3) },
  { t: 36.8, dof: 0, cam: MOVE(C([0.01, 14, 5], [0, 0, 0], 50), C([0.01, 18, 2], [0, 0, 0], 50)) },
  { t: 38.5, dof: 4, cam: CU("pucky", 0.0, 6.0, 1.1) },
  // B4 night flood
  { t: 40, dof: 0, cam: (t) => { const z = ZAM_DRIVE(t); return C([z[0] + 2.5, 2.4, 6.5], [z[0], 0.5, z[2]], 46); } },
  { t: 41.2, dof: 5, cam: CU("helmy", 0.3, 6.3, 1.3) },
  { t: 43.4, dof: 2, cam: (t, k) => { const z = ZAM_DRIVE(t); return C([z[0] - 3.5, 1.4, z[2] + 5.8], [z[0], 0.6, z[2]], 46); } },
  { t: 44.8, dof: 5, cam: CU("agenty", -0.3, 6.2, 1.3) },
  { t: 46.9, dof: 0, cam: MOVE(C([9, 6, 7.5], [0, 0, -1], 50), C([7, 5, 8], [0, 0, -1], 50)) },
  { t: 48.6, dof: 3, cam: CU("pucky", 0.25, 6.0, 1.1) },
  // B5 game lights
  { t: 50, dof: 0, cam: MOVE(C([0, 12, 8.5], [0, 1, 0], 50), C([0, 6, 8.5], [0, 1, 0], 50)) },
  { t: 50.6, dof: 4, cam: (t, k) => { const p = PUCK5(t); return C([p[0] - 1.0, 1.0, p[2] + 5.6], [p[0] + 0.4, 0.75, p[2]], 46); } },
  { t: 52.9, dof: 0, cam: MOVE(C([-4, 0.4, 4], [4, 0.6, -0.5], 46), C([-3, 0.35, 3.4], [4, 0.6, -0.5], 46)) }, // sparkle macro
  { t: 54.1, dof: 5, cam: CU("biscuit", -0.35, 6.2, 1.3) },
  { t: 55.7, dof: 0, cam: (t, k) => { const p = PUCK5(t); return C([2, 4, 8.2], [p[0] * 0.5, Math.max(1, p[1] * 0.8), p[2] * 0.5], 50); } },
  // loop home: identical to the first shot
  { t: T.whipHome, dof: 6, cam: (t) => CU("pucky", 0.2, 6.0, 1.2)(t, io((t - T.whipHome) / 1.75)) },
];
const shotIdx = (t: number) => { let i = 0; SHOTS.forEach((s, j) => { if (t >= s.t) i = j; }); return i; };
const camAt = (t: number) => {
  const i = shotIdx(t), s = SHOTS[i], e = SHOTS[i + 1]?.t ?? END + 1;
  let c = s.cam(t, io((t - s.t) / (e - s.t)));
  const n = (q: string, f: number) => Math.sin(t * f + random(q) * 6) * 0.025;
  c = { ...c, pos: [c.pos[0] + n("hx", 0.9), c.pos[1] + n("hy", 1.3), c.pos[2]] };
  const hits = [T.zamHit, T.lose];
  const sh = hits.reduce((m, h) => m + (t >= h && t < h + 0.35 ? Math.pow(1 - (t - h) / 0.35, 2) : 0), 0);
  if (sh > 0) { const r = (q: string) => (random(`${q}${Math.floor(t * 60)}`) - 0.5) * 0.2 * sh; c = { ...c, pos: [c.pos[0] + r("x"), c.pos[1] + r("y"), c.pos[2]], roll: r("r") * 0.5 }; }
  return { c, dof: s.dof, cut: t - s.t < 0.06 && s.t > 0 };
};

// ------------------------------------------------------------------ textures
const lineTex = (stage: number, ketchup = false) => canvasTex(2048, 900, (g) => {
  g.fillStyle = "#f7fbff"; g.fillRect(0, 0, 2048, 900);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(200,220,240,${Math.random() * 0.12})`; g.fillRect(Math.random() * 2048, Math.random() * 900, 30 + Math.random() * 80, 2); }
  const X = (x: number) => 1024 + (x / RX) * 1024;
  if (stage >= 1) { g.fillStyle = ketchup ? "#c8141e" : "#e2262f"; g.fillRect(X(0) - 12, 0, 24, 900); if (ketchup) { for (let y = 0; y < 900; y += 40) { g.beginPath(); g.arc(X(0) + (Math.random() - 0.5) * 20, y, 14 + Math.random() * 8, 0, 7); g.fill(); } } }
  if (stage >= 2) { g.fillStyle = "#1f5fd6"; g.fillRect(X(-4.2) - 18, 0, 36, 900); g.fillRect(X(4.2) - 18, 0, 36, 900); }
  if (stage >= 3) { g.fillStyle = "#e2262f"; g.fillRect(X(-10.3) - 5, 0, 10, 900); g.fillRect(X(10.3) - 5, 0, 10, 900); g.fillStyle = "#5aa7ff"; [-10.3, 10.3].forEach((x) => { g.beginPath(); g.arc(X(x) - Math.sign(x) * 0, 450, 70, x < 0 ? -Math.PI / 2 : Math.PI / 2, x < 0 ? Math.PI / 2 : (3 * Math.PI) / 2); g.fill(); }); }
  if (stage >= 4) { g.strokeStyle = "#e2262f"; g.lineWidth = 8; [[-7.5, 220], [-7.5, 680], [7.5, 220], [7.5, 680]].forEach(([x, y]) => { g.beginPath(); g.arc(X(x), y, 120, 0, 7); g.stroke(); g.fillStyle = "#e2262f"; g.beginPath(); g.arc(X(x), y, 14, 0, 7); g.fill(); }); g.strokeStyle = "#1f5fd6"; g.beginPath(); g.arc(1024, 450, 130, 0, 7); g.stroke(); drawOcto(g, 1024, 460, 1.4); }
});
const useTex = () => useMemo(() => {
  const mk = (stops: [number, string][]) => canvasTex(16, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, 16, 512); });
  const dawn = mk([[0, "#3b4c9a"], [0.38, "#c98bb8"], [0.56, "#ffb58a"], [0.64, "#ffd9a6"], [1, "#fff0d8"]]);
  const snow = canvasTex(512, 512, (g) => { g.fillStyle = "#f4f6ff"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${190 + Math.random() * 40},${180 + Math.random() * 30},230,${Math.random() * 0.16})`; g.beginPath(); g.arc(Math.random() * 512, Math.random() * 512, 2 + Math.random() * 14, 0, 7); g.fill(); } }, [14, 14]);
  const pond = canvasTex(1024, 1024, (g) => {
    const gr = g.createRadialGradient(512, 512, 60, 512, 512, 512); gr.addColorStop(0, "#3c4a5c"); gr.addColorStop(0.8, "#56677a"); gr.addColorStop(1, "#9aa9b8"); g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(220,235,255,${0.15 + Math.random() * 0.35})`; g.beginPath(); g.arc(Math.random() * 1024, Math.random() * 1024, 2 + Math.random() * 7, 0, 7); g.fill(); } // frozen bubbles
    g.strokeStyle = "rgba(255,255,255,0.35)"; for (let i = 0; i < 40; i++) { g.lineWidth = 1 + Math.random() * 2; g.beginPath(); let x = Math.random() * 1024, y = Math.random() * 1024; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += Math.random() * 80 - 40; y += Math.random() * 80 - 40; g.lineTo(x, y); } g.stroke(); }
    drawOcto(g, 300, 640, 1.2);
  });
  const concrete = canvasTex(1024, 512, (g) => { g.fillStyle = "#8d9196"; g.fillRect(0, 0, 1024, 512); for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${60 + Math.random() * 80},${60 + Math.random() * 80},${70 + Math.random() * 80},0.25)`; g.fillRect(Math.random() * 1024, Math.random() * 512, 2, 2); } });
  const water = canvasTex(512, 512, (g) => { g.fillStyle = "rgba(170,220,255,0.55)"; g.fillRect(0, 0, 512, 512); g.strokeStyle = "rgba(255,255,255,0.6)"; for (let i = 0; i < 70; i++) { g.lineWidth = 2; g.beginPath(); const x = Math.random() * 512, y = Math.random() * 512; g.ellipse(x, y, 20 + Math.random() * 50, 6 + Math.random() * 10, 0, 0, 7); g.stroke(); } }, [6, 3]);
  const blob = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, "rgba(20,30,60,0.55)"); gr.addColorStop(1, "rgba(20,30,60,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
  const soft = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 1, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
  const cloud = canvasTex(256, 128, (g) => { for (let i = 0; i < 14; i++) { const gr = g.createRadialGradient(40 + i * 13, 70 + Math.sin(i) * 14, 4, 40 + i * 13, 70 + Math.sin(i) * 14, 46); gr.addColorStop(0, "rgba(255,230,230,0.75)"); gr.addColorStop(1, "rgba(255,230,230,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 128); } });
  const jumbo = canvasTex(512, 256, (g) => { g.fillStyle = "#05020f"; g.fillRect(0, 0, 512, 256); g.fillStyle = "#2fe6ff"; g.font = "bold 70px Arial"; g.textAlign = "center"; g.fillText("WHY…? #1", 256, 110); g.fillStyle = "#ffd23f"; g.font = "bold 40px Arial"; g.fillText("WHITE ICE!", 256, 180); drawOcto(g, 470, 220, 0.9); });
  const lines = [0, 1, 2, 3, 4].map((s) => lineTex(s));
  const ketchupLine = lineTex(1, true);
  return { dawn, snow, pond, concrete, water, blob, soft, cloud, jumbo, lines, ketchupLine };
}, []);
type TX = ReturnType<typeof useTex>;

// ------------------------------------------------------------------ pond world (B0 + loop)
const Pines: React.FC = () => {
  const objs = useMemo(() => {
    const N = 170;
    const green = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1.6, 9), new THREE.MeshStandardMaterial({ color: "#1f4d3a", roughness: 0.9 }), N * 3);
    const caps = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 0.7, 9), new THREE.MeshStandardMaterial({ color: "#fbf4ff", roughness: 0.8 }), N * 3);
    const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.16, 1, 6), new THREE.MeshStandardMaterial({ color: "#4a2f1c" }), N);
    const m = new THREE.Matrix4(); const q = new THREE.Quaternion(); let j = 0, nt = 0;
    for (let i = 0; i < N; i++) {
      const a = random(`pa${i}`) * Math.PI * 2, r = 10.5 + random(`pr${i}`) * 38;
      const x = Math.cos(a) * r, z = Math.sin(a) * r - 4, h = 2.6 + random(`ph${i}`) * 3.4;
      if (z > 6 && Math.abs(x) < 9) continue;
      m.compose(new THREE.Vector3(x, 0.5, z), q, new THREE.Vector3(1, 1, 1)); trunks.setMatrixAt(nt++, m);
      for (let k = 0; k < 3; k++) {
        const w = (h / 3.2) * (1.05 - k * 0.27), y = 1 + k * h * 0.27;
        m.compose(new THREE.Vector3(x, y + 0.6, z), q, new THREE.Vector3(w, h * 0.32, w)); green.setMatrixAt(j, m);
        m.compose(new THREE.Vector3(x, y + 0.95, z), q, new THREE.Vector3(w * 0.72, h * 0.25, w * 0.72)); caps.setMatrixAt(j, m); j++;
      }
    }
    green.count = j; caps.count = j; trunks.count = nt;
    return [green, caps, trunks];
  }, []);
  return <>{objs.map((o, i) => <primitive key={i} object={o} />)}</>;
};
const PondWorld: React.FC<{ t: number; tex: TX }> = ({ t, tex }) => (
  <>
    <color attach="background" args={["#e9b9a8"]} />
    <fog attach="fog" args={["#f3cdb8", 20, 90]} />
    <hemisphereLight args={["#ffd9e6", "#fff4ea", 1.5]} />
    <directionalLight position={[-30, 6, -40]} intensity={2.6} color="#ffb070" />
    <directionalLight position={[10, 12, 15]} intensity={0.8} color="#c9d4ff" />
    <mesh scale={[-1, 1, 1]}><sphereGeometry args={[180, 32, 16]} /><meshBasicMaterial map={tex.dawn} side={THREE.BackSide} fog={false} /></mesh>
    <sprite position={[-55, 9, -110]} scale={[70, 70, 1]}><spriteMaterial map={tex.soft} color="#ffcf8a" transparent fog={false} /></sprite>
    {[...Array(9)].map((_, i) => <sprite key={i} position={[(random(`cx${i}`) - 0.5) * 220 + t * 0.6, 30 + random(`cy${i}`) * 26, -120 - random(`cz${i}`) * 30]} scale={[70, 30, 1]}><spriteMaterial map={tex.cloud} transparent fog={false} opacity={0.85} /></sprite>)}
    {[...Array(7)].map((_, i) => <mesh key={i} position={[-90 + i * 30, 0, -120 - random(`mz${i}`) * 20]}><coneGeometry args={[28 + random(`mr${i}`) * 12, 30 + random(`mh${i}`) * 22, 6]} /><meshStandardMaterial color="#d9c3dc" roughness={1} /></mesh>)}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}><planeGeometry args={[300, 300]} /><meshStandardMaterial map={tex.snow} roughness={1} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, -0.5]}><circleGeometry args={[7.5, 64]} /><meshStandardMaterial map={tex.pond} roughness={0.08} metalness={0.3} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -0.5]}><torusGeometry args={[7.7, 0.45, 8, 64]} /><meshStandardMaterial color="#fbf6ff" roughness={1} /></mesh>
    <Pines />
    <group position={[-7.5, 0, -9]} rotation={[0, 0.5, 0]}>
      <mesh position={[0, 1.4, 0]}><boxGeometry args={[4.4, 2.8, 3.4]} /><meshStandardMaterial color="#7a4524" roughness={0.9} /></mesh>
      <mesh position={[0, 3.35, 0]}><coneGeometry args={[3.5, 1.6, 4]} /><meshStandardMaterial color="#fbf6ff" roughness={0.8} /></mesh>
      <mesh position={[0.8, 1.6, 1.72]}><planeGeometry args={[1.0, 0.8]} /><meshStandardMaterial color="#ffb347" emissive="#ff9a2a" emissiveIntensity={1.8} /></mesh>
      {[...Array(7)].map((_, i) => { const k = ((t * 0.18 + i / 7) % 1); return <sprite key={i} position={[1.4 + k * 1.6, 4.7 + k * 4, -0.4 - k]} scale={[0.6 + k * 2.4, 0.6 + k * 2.4, 1]}><spriteMaterial map={tex.soft} color="#e6e2ee" transparent opacity={0.55 * (1 - k)} depthWrite={false} /></sprite>; })}
    </group>
  </>
);

// ------------------------------------------------------------------ arena world (B1–B5)
const Seats: React.FC<{ crowd: boolean; t: number }> = ({ crowd, t }) => {
  const objs = useMemo(() => {
    const rows = 14, per = 110; const seats = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.45, 0.5), new THREE.MeshStandardMaterial({ color: "#7a1f2b", roughness: 0.8 }), rows * per);
    const fans = new THREE.InstancedMesh(new THREE.SphereGeometry(0.22, 8, 6), new THREE.MeshStandardMaterial({ roughness: 0.7 }), rows * per);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color(); let n = 0;
    for (let r = 0; r < rows; r++) for (let i = 0; i < per; i++) {
      const a = (i / per) * Math.PI * 2; const ex = RX + 3.2 + r * 0.85, ez = RZ + 4.6 + r * 0.85;
      const x = Math.cos(a) * ex, z = Math.sin(a) * ez, y = 1.3 + r * 0.55;
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -a + Math.PI / 2);
      m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, 1, 1)); seats.setMatrixAt(n, m);
      m.compose(new THREE.Vector3(x, y + 0.45, z), q, new THREE.Vector3(1, 1, 1)); fans.setMatrixAt(n, m);
      fans.setColorAt(n, col.set(["#ffd23f", "#2fe6ff", "#ff7ad9", "#ffffff", "#ff6a3d", "#36f2a0"][Math.floor(random(`fc${n}`) * 6)])); n++;
    }
    return { seats, fans };
  }, []);
  objs.fans.visible = crowd; objs.fans.position.y = crowd ? Math.abs(Math.sin(t * 6)) * 0.08 : 0;
  return <><primitive object={objs.seats} /><primitive object={objs.fans} /></>;
};
const Boards: React.FC = () => {
  const geo = useMemo(() => {
    const outer = rinkShape(1.03); const hole = new THREE.Path(rinkShape(1).getPoints(64)); outer.holes.push(hole);
    return new THREE.ExtrudeGeometry(outer, { depth: 1.05, bevelEnabled: false, curveSegments: 24 });
  }, []);
  return <group rotation={[-Math.PI / 2, 0, 0]}><mesh geometry={geo}><meshStandardMaterial color="#f4f6fb" roughness={0.5} /></mesh>
    <mesh geometry={geo} scale={[1.002, 1.002, 0.2]} position={[0, 0, 0]}><meshStandardMaterial color="#ffd23f" /></mesh></group>;
};
const Net3D: React.FC<{ x: number }> = ({ x }) => (
  <group position={[x, 0, 0]} rotation={[0, x > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}>
    {[-0.9, 0.9].map((px) => <mesh key={px} position={[px, 0.6, 0]}><cylinderGeometry args={[0.05, 0.05, 1.2, 10]} /><meshStandardMaterial color="#e0262f" /></mesh>)}
    <mesh position={[0, 1.2, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.05, 0.05, 1.85, 10]} /><meshStandardMaterial color="#e0262f" /></mesh>
    <mesh position={[0, 0.6, -0.45]}><boxGeometry args={[1.8, 1.2, 0.9]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.3} wireframe /></mesh>
  </group>
);
const Pipes: React.FC = () => {
  const mesh = useMemo(() => {
    const N = 64; const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.05, RZ * 2, 8), new THREE.MeshStandardMaterial({ color: "#c7ccd6", metalness: 0.7, roughness: 0.3 }), N);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2);
    for (let i = 0; i < N; i++) { m.compose(new THREE.Vector3(-RX + 0.3 + i * ((RX * 2 - 0.6) / (N - 1)), 0.04, 0), q, new THREE.Vector3(1, 1, 1)); im.setMatrixAt(i, m); }
    return im;
  }, []);
  return <primitive object={mesh} />;
};
const ArenaWorld: React.FC<{ t: number; tex: TX }> = ({ t, tex }) => {
  const b = BLOCK(t);
  const rinkGeo = useMemo(() => new THREE.ShapeGeometry(rinkShape(1), 32), []);
  const growGeo = useMemo(() => { const g = new THREE.ShapeGeometry(rinkShape(1), 32); const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + RX) / (2 * RX), (p.getY(i) + RZ) / (2 * RZ)); uv.needsUpdate = true; return g; }, []);
  const night = b === 4, game = b === 5;
  const bg = night ? "#050818" : game ? "#0a0a18" : "#1a1c24";
  const freeze = b === 1 ? cl((t - T.layers0) / 4.5) : 1;
  const paint = b === 2 ? sm((t - T.spray0) / 6.5) : b > 2 ? 1 : 0;
  const lineStage = b < 3 ? 0 : b > 3 ? 4 : t < T.ketchup ? 0 : t < T.didnt + 0.3 ? -1 : t < 37 ? 2 : t < 38.4 ? 3 : 4;
  const floorTex = lineStage === -1 ? tex.ketchupLine : tex.lines[Math.max(0, lineStage)];
  const flood = b === 4 ? cl((t - 40.2) / 9.6) : 0;
  return <>
    <color attach="background" args={[bg]} />
    <fog attach="fog" args={[bg, 25, 70]} />
    <hemisphereLight args={[night ? "#6a84ff" : "#e8f0ff", "#202030", night ? 1.1 : game ? 1.3 : 1.0]} />
    <directionalLight position={[0, 20, 6]} intensity={night ? 0.6 : game ? 2.4 : 1.6} color={night ? "#7fa0ff" : "#ffffff"} />
    {game && <directionalLight position={[-8, 10, 10]} intensity={1.2} color="#ffe2b0" />}
    {/* concrete floor everywhere */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}><planeGeometry args={[80, 60]} /><meshStandardMaterial map={tex.concrete} roughness={0.9} color="#7b7f86" /></mesh>
    {b === 1 && <Pipes />}
    {/* frozen water layers */}
    <mesh geometry={rinkGeo} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02 + freeze * 0.06, 0]}><meshStandardMaterial color="#cfeeff" transparent opacity={b === 1 ? 0.15 + freeze * 0.55 : 0.75} roughness={0.05} metalness={0.2} /></mesh>
    {/* white paint spreading from the centre */}
    {paint > 0.01 && <mesh key={b >= 3 ? `tx${lineStage}` : "plain"} geometry={growGeo} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.09, 0]} scale={[paint, paint, 1]}><meshStandardMaterial map={b >= 3 ? floorTex : undefined} color="#ffffff" roughness={game ? 0.06 : 0.3} metalness={game ? 0.25 : 0} /></mesh>}
    {/* night flood: water sheet behind Zam */}
    {flood > 0 && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[lerp(-RX, 0, flood) , 0.11, 0]} scale={[flood, 1, 1]}><planeGeometry args={[RX * 2, RZ * 2]} /><meshStandardMaterial map={tex.water} transparent opacity={0.45} roughness={0.05} metalness={0.1} color="#e6f6ff" emissive="#2a5a9a" emissiveIntensity={0.35} /></mesh>}
    <Boards />
    <Net3D x={RX - 1.6} />
    {b !== 1 && <Net3D x={-RX + 1.6} />}
    <Seats crowd={game} t={t} />
    {/* roof lights / jumbotron */}
    {b !== 3 && <mesh position={[0, 10, 0]}><boxGeometry args={[4, 2.2, 4]} /><meshStandardMaterial color="#111" /></mesh>}
    {b !== 3 && [0, 1, 2, 3].map((i) => { const a = (i * Math.PI) / 2; return <mesh key={i} position={[Math.sin(a) * 2.02, 10, Math.cos(a) * 2.02]} rotation={[0, a, 0]}><planeGeometry args={[3.6, 1.8]} /><meshBasicMaterial map={tex.jumbo} /></mesh>; })}
    {/* light shafts */}
    {(b === 2 || game) && [...Array(game ? 6 : 4)].map((_, i) => { const x = -9 + i * (18 / ((game ? 6 : 4) - 1)); return <mesh key={i} position={[x, 6, -1 + (i % 2) * 2]} rotation={[0, 0, Math.sin(t * 0.6 + i) * (game ? 0.25 : 0.06)]}><cylinderGeometry args={[0.3, 2.4, 12, 24, 1, true]} /><meshBasicMaterial color={game ? ["#ffd23f", "#2fe6ff", "#ff7ad9"][i % 3] : "#fff6e0"} transparent opacity={game ? 0.12 : 0.1} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} /></mesh>; })}
    {/* paint mist */}
    {b === 2 && [...Array(70)].map((_, i) => { const k = ((t - T.spray0) * 0.35 + random(`pm${i}`)) % 1; if (t < T.spray0) return null; return <sprite key={i} position={[(random(`mx${i}`) - 0.5) * 22, 0.5 + k * 5, (random(`mz${i}`) - 0.5) * 9]} scale={[2 + k * 4, 2 + k * 4, 1]}><spriteMaterial map={tex.soft} transparent opacity={0.35 * Math.sin(k * Math.PI)} depthWrite={false} /></sprite>; })}
    {/* spray cone at Zam */}
    {b === 2 && t > T.zamHit - 0.6 && t < T.zamHit + 0.4 && [...Array(30)].map((_, i) => { const k = ((t * 3 + i / 30) % 1); return <sprite key={i} position={[lerp(-1.2, 1.4, k), 1.2 + Math.sin(i) * 0.3 * k, lerp(0.2, 0.2, k) + Math.cos(i * 3) * 0.4 * k]} scale={[0.3 + k, 0.3 + k, 1]}><spriteMaterial map={tex.soft} transparent opacity={0.9 * (1 - k)} depthWrite={false} /></sprite>; })}
    {/* ketchup bottle */}
    {b === 3 && t > T.ketchup - 0.2 && t < T.didnt + 0.25 && <group position={[-1.6, 1.4, 1.0]} rotation={[0, 0, -2.2]} scale={sm((t - T.ketchup + 0.2) / 0.25) * (1 - sm((t - T.didnt) / 0.25))}>
      <mesh><cylinderGeometry args={[0.28, 0.32, 1.0, 16]} /><meshStandardMaterial color="#d8141e" roughness={0.3} /></mesh>
      <mesh position={[0, 0.62, 0]}><cylinderGeometry args={[0.12, 0.22, 0.3, 16]} /><meshStandardMaterial color="#fff" /></mesh>
    </group>}
    {/* game sparkles */}
    {game && [...Array(60)].map((_, i) => { const tw = Math.abs(Math.sin(t * 3 + i * 1.7)); return <sprite key={i} position={[(random(`sx${i}`) - 0.5) * RX * 1.8, 0.14, (random(`sz${i}`) - 0.5) * RZ * 1.8]} scale={[0.25 * tw, 0.25 * tw, 1]}><spriteMaterial map={tex.soft} color="#e6fbff" transparent depthWrite={false} /></sprite>; })}
  </>;
};

const World: React.FC<{ t: number; c: Cam; hs: H3[] }> = ({ t, c, hs }) => {
  const tex = useTex(); const { width, height } = useVideoConfig();
  const pond = BLOCK(t) === 0 || t >= T.whipHome;
  return <ThreeCanvas width={width} height={height} gl={{ antialias: true }} camera={{ fov: 46, near: 0.1, far: 400, position: [0, 2, 8] }}>
    <CamRig c={c} />
    {pond ? <PondWorld t={t >= T.whipHome ? t - T.whipHome : t} tex={tex} /> : <ArenaWorld t={t} tex={tex} />}
    {hs.map((h) => <mesh key={h.who} rotation={[-Math.PI / 2, 0, 0]} position={[h.p[0], 0.13, h.p[2]]} scale={Math.max(0.15, 1 - h.p[1] * 0.4)}><planeGeometry args={[1.9, 1.9]} /><meshBasicMaterial map={tex.blob} transparent depthWrite={false} /></mesh>)}
  </ThreeCanvas>;
};

// ------------------------------------------------------------------ projected heads
const RIM: Record<Who, string> = { pucky: "#ffb36b", zam: "#bfe9ff", biscuit: "#ffd27a", helmy: "#bff8ff", clubby: "#ffe08a", agenty: "#ffb0e6" };
const projector = new THREE.PerspectiveCamera(46, 1080 / 1920, 0.1, 400);
const toScreen = (x: number, y: number, z: number) => {
  const v = new THREE.Vector3(x, y, z); const vv = v.clone().applyMatrix4(projector.matrixWorldInverse);
  v.project(projector); return { sx: (v.x + 1) * 540, sy: (1 - v.y) * 960, depth: -vv.z, focal: 960 / Math.tan((projector.fov * Math.PI) / 360) };
};

// ------------------------------------------------------------------ captions & cards
const WordCap: React.FC<{ t: number }> = ({ t }) => {
  const w = WORDS.find((x, i) => t >= x.start - 0.03 && t < (WORDS[i + 1]?.start ?? x.end + 0.5) - 0.03 && t <= x.end + 0.45);
  if (!w) return null;
  const age = t - w.start; const s = age < 0.08 ? lerp(0.6, 1.12, age / 0.08) : lerp(1.12, 1, cl((age - 0.08) / 0.1));
  const txt = w.display.replace(/[.,…]+$/, "").toUpperCase();
  return <div style={{ position: "absolute", left: 60, right: 170, top: 1360, textAlign: "center", zIndex: 8, transform: `scale(${s}) rotate(-3deg)`, fontFamily: KID_FONT, fontWeight: 700, fontStyle: "italic", fontSize: 128, lineHeight: 1, color: w.keyword ? "#ffd23f" : "#ffffff", WebkitTextStroke: "18px #14121c", paintOrder: "stroke fill", textShadow: "0 10px 0 #14121c, 0 18px 30px #0008" }}>{txt}</div>;
};
const Card: React.FC<{ t: number; a: number; b: number; big: string; small: string; src?: string }> = ({ t, a, b, big, small, src = "source: NHL.com" }) => {
  const k = back((t - a) / 0.35) * (1 - sm((t - b) / 0.3)); if (k <= 0.01) return null;
  return <div style={{ position: "absolute", left: 70, top: 240, zIndex: 7, transform: `translateX(${(1 - k) * -120}px)`, opacity: Math.min(1, k * 1.5), padding: "16px 30px", background: "#ffffffd9", borderLeft: "14px solid #2fe6ff", borderRadius: 14, boxShadow: "0 12px 30px #0005", fontFamily: KID_FONT }}>
    <div style={{ fontSize: 66, fontWeight: 700, color: "#14121c", lineHeight: 1 }}>{big}</div>
    <div style={{ fontSize: 36, fontWeight: 600, color: "#3a3550" }}>{small}</div>
    <div style={{ fontSize: 22, color: "#6a6580" }}>{src}</div>
  </div>;
};

// ------------------------------------------------------------------ composition
export const WhyIceWhite: React.FC = () => {
  useKidFont();
  const f = useCurrentFrame(); const t = f / FPS; const b = BLOCK(t);
  const { c, dof, cut } = camAt(t); applyCam(projector, c);
  const hs = headsAt(t);
  const proj = hs.map((h) => {
    const base = toScreen(h.p[0], h.p[1], h.p[2]); const ctr = toScreen(h.p[0], h.p[1] + HEAD_H / 2, h.p[2]);
    return { h, bx: base.sx, by: base.sy, depth: ctr.depth, s: ((R / 175) * ctr.focal) / Math.max(0.3, ctr.depth) };
  }).filter((p) => p.depth > 0.6 && p.s < 7).sort((a, z) => z.depth - a.depth);
  const gallons = Math.round(15000 * Easing.out(Easing.cubic)(cl((t - T.gallons0) / 1.6)) / 50) * 50;
  const trans = [10, 20, 30, 40, 50].map((x) => (t > x - 0.12 && t < x + 0.12 ? 1 - Math.abs(t - x) / 0.12 : 0)).reduce((a, z) => Math.max(a, z), 0);
  const whip = t > T.whipHome - 0.15 && t < T.whipHome + 0.15 ? 1 - Math.abs(t - T.whipHome) / 0.15 : 0;
  const pondNow = b === 0 || t >= T.whipHome;
  const fg = [...Array(pondNow ? 14 : b === 2 ? 10 : 0)].map((_, i) => { const sp = 120 + random(`fs${i}`) * 140, H = 2300; return { x: (random(`fx${i}`) * 1180 - 50) + Math.sin(t * 1.2 + i) * 40, y: (((random(`fy${i}`) * H + t * sp) % H) + H) % H - 200, r: 10 + random(`fr${i}`) * 26 }; });
  const sfx: [string, number, number][] = [
    ["sfx/scrape.wav", 0.1, 0.35], ["pop.wav", S("b_clear") - 0.1, 0.5], ["pop.wav", S("h_white") - 0.3, 0.6], ["sfx/chime.wav", T.white, 0.6],
    ["whoosh.wav", 9.9, 0.8], ["pop.wav", S("z_fence") - 0.05, 0.5], ["sfx/hiss.wav", T.layers0 + 0.3, 0.35], ["sfx/chime.wav", T.layers0 + 0.5, 0.4],
    ["whoosh.wav", 19.9, 0.8], ["sfx/hiss.wav", T.spray0, 0.5], ["sfx/chime.wav", S("h_coats") + 0.4, 0.5], ["sfx/splash.wav", T.zamHit, 0.8], ["pop.wav", T.zamHit + 0.05, 0.8], ["sfx/crowd.wav", S("z_oops") + 0.8, 0.35],
    ["whoosh.wav", 29.9, 0.8], ["sfx/scrape.wav", 30.5, 0.3], ["pop.wav", T.ketchup - 0.15, 0.8], ["sfx/scratch.wav", T.didnt + 0.1, 0.6], ["sfx/crowd.wav", T.didnt + 0.6, 0.4], ["sfx/scrape.wav", 36.9, 0.35],
    ["whoosh.wav", 39.9, 0.8], ["sfx/splash.wav", 40.3, 0.4], ["sfx/beep.mp3", T.gallons0, 0.5], ["sfx/chime.wav", T.gallons0 + 1.6, 0.6], ["pop.wav", T.tickets, 0.7], ["sfx/crowd.wav", T.tickets + 0.2, 0.35],
    ["whoosh.wav", 49.9, 0.8], ["sfx/horn.wav", 50.1, 0.45], ["sfx/crowd.wav", 50.2, 0.45], ["sfx/chime.wav", T.see, 0.6], ["sfx/crack.wav", T.lose, 0.8], ["sfx/boing.wav", T.lose + 0.05, 0.6], ["sfx/crowd.wav", T.lose + 0.3, 0.5], ["whoosh.wav", T.whipHome - 0.1, 0.9],
  ];

  return (
    <AbsoluteFill style={{ background: "#1a1c24", overflow: "hidden" }}>
      <AbsoluteFill style={{ filter: dof ? `blur(${dof}px) saturate(1.15)` : "saturate(1.15)" }}><World t={t} c={c} hs={hs} /></AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          {(Object.keys(RIM) as Who[]).map((w) => <LitDefs key={w} id={`lit-${w}`} rim={RIM[w]} lead />)}
          <filter id="whiteout"><feColorMatrix type="matrix" values="0.25 0.25 0.25 0 0.72  0.25 0.25 0.25 0 0.72  0.25 0.25 0.25 0 0.74  0 0 0 1 0" /></filter>
        </defs>
        {proj.map(({ h, bx, by, s }) => { const Hd = HEADS[h.who] as React.FC<Record<string, unknown>>;
          const inner = <Hd t={t} talk={h.talk} mood={h.mood} look={h.look} big={h.big} {...(h.extra ?? {})} />;
          return <g key={h.who} transform={`translate(${bx},${by}) scale(${s}) scale(${h.kx ?? 1},${h.ky ?? 1}) rotate(${h.tilt ?? 0}) translate(0,-160)`}>
            <g filter={`url(#lit-${h.who})`}>{inner}</g>
            {(h.white ?? 0) > 0 && [[-90, -230, 70], [70, -260, 55], [120, -120, 45], [-130, -90, 40], [10, -300, 50]].map(([x, y, r], i) => <circle key={`s${i}`} cx={x} cy={y} r={r * (h.white ?? 0)} fill="#ffffff" opacity={0.92} />)}
            {(h.white ?? 0) > 0 && [...Array(6)].map((_, i) => <path key={i} d={`M${-120 + i * 48} -150 q8 ${40 + (i % 3) * 30} 0 ${70 + (i % 3) * 40}`} stroke="#ffffff" strokeWidth={22} strokeLinecap="round" fill="none" opacity={h.white} transform={`translate(0,${(t - T.zamHit) * 20 * (i % 2 + 1)})`} />)}
          </g>; })}
      </svg>
      {/* light grading per world */}
      {pondNow && <AbsoluteFill style={{ background: "radial-gradient(circle at 10% 30%, #ffcf9a88 0%, #ff9a6a22 25%, transparent 50%)", mixBlendMode: "screen" }} />}
      {b === 4 && t < T.whipHome && <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, transparent 40%, #02041899 100%)" }} />}
      {b === 5 && t < T.whipHome && <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 20%, #ffffff33, transparent 50%)", mixBlendMode: "screen" }} />}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs><radialGradient id="bk"><stop offset="0" stopColor="#fff" stopOpacity={0.85} /><stop offset="0.6" stopColor="#fff" stopOpacity={0.35} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></radialGradient></defs>
        {fg.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.r} fill="url(#bk)" />)}
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 62%, #0a1a3a55 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(#0a142833, transparent 12%, transparent 88%, #0a142844)" }} />

      {/* fact cards */}
      {t < T.whipHome && <>
        <Card t={t} a={T.white - 0.1} b={9.9} big="PAINTED WHITE!" small="arena ice isn't naturally white" />
        <Card t={t} a={T.layers0 + 0.3} b={19.9} big="❄ THIN LAYERS" small="water freezes on the concrete" />
        <Card t={t} a={S("h_coats") + 0.3} b={29.9} big="3–4 COATS" small="of white paint (powder + water)" />
        <Card t={t} a={36.9} b={39.9} big="THEN THE LINES" small="red, blue, circles…" />
        <Card t={t} a={T.gallons0 - 0.05} b={49.9} big={`${gallons.toLocaleString("en-US")} GAL`} small="up to 15,000 gallons per rink" />
        <Card t={t} a={T.see + 0.1} b={T.lose} big="WHITE ICE = 👀" small="the black puck is easy to see" src="" />
      </>}
      {cut && <AbsoluteFill style={{ background: "#fff", opacity: 0.16 }} />}
      {trans > 0 && <AbsoluteFill style={{ background: "#fff", opacity: trans * 0.9, zIndex: 9 }} />}
      {whip > 0 && <AbsoluteFill style={{ zIndex: 9, background: "linear-gradient(90deg, transparent, #fff 40%, #ffd9b0 60%, transparent)", opacity: whip }} />}
      {t < T.whipHome && <WordCap t={t} />}
      <Watermark t={t} tag="WHY…? #1" />

      {Object.keys(PLACE).map((id) => <Sequence key={id} from={Math.round(PLACE[id] * FPS)}><Audio src={staticFile("ep/why-ice-white.mp3")} startFrom={Math.max(0, Math.round((SRC[id][0] - 0.03) * FPS))} endAt={Math.round((SRC[id][1] + 0.08) * FPS)} /></Sequence>)}
      <Audio src={staticFile("music_why_ice_white.mp3")} volume={0.22} />
      {sfx.map(([s, at, v], i) => <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={150}><Audio src={staticFile(s)} volume={v} /></Sequence>)}
    </AbsoluteFill>
  );
};
