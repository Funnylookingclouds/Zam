/**
 * WHY…? #2 – "Why Do Hockey Players Change Every 40 Seconds?" – cinematic 3D, packed night arena.
 * Blocks: rock light show → Pucky's 8-second "shift" (drum&bass, power-down) → heartbeat bench → bench-door funk
 * → sepia "back in my day" + gold contract lounge → stadium anthem with GO! chant, Pucky scores, loops home.
 */
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Easing, Sequence, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import WORDS_RAW from "../../data/why_shifts_words.json";
import { HEADS, KID_FONT, LitDefs, Mood, useKidFont, Who } from "../../heads/Heads";
import { Watermark } from "../../zam/Arena2";
import { W } from "../../episodes/heads_cupday";
import { mouthOpen } from "../../mascots/Gang";
import { Cam, CamRig, applyCam, canvasTex, drawOcto } from "../arena3d/ArenaDrop3D";

const FPS = 60;
const END = 58.0;
export const WHY_SHIFTS_FRAMES = Math.round(END * FPS);
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const io = (k: number) => Easing.inOut(Easing.cubic)(cl(k));
const sm = (k: number) => { const x = cl(k); return x * x * (3 - 2 * x); };
const back = (k: number) => Easing.out(Easing.back(1.8))(cl(k));
const v3 = (a: number[], b: number[], k: number) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

// ------------------------------------------------------------------ voice placement
const PLACE: Record<string, number> = {
  p_fast: 0.25, z_pizza: 3.0, h_forty: 5.5, p_forever: 8.6,
  h_speed: 12.6, p_nap: 18.2,
  b_eight: 20.9, h_swap: 23.8, z_birds: 27.0,
  b_door: 30.4,
  c_whole: 37.5, b_stick: 40.4, a_bench: 43.7,
  p_go: 52.4,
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
const BL = [0, 10.6, 20.6, 30, 37, 47];
const BLOCK = (t: number) => { let b = 0; BL.forEach((x, i) => { if (t >= x) b = i; }); return b; };
const T = {
  leave: wIn("p_fast", "leave"), pizza: wIn("z_pizza", "pizza"), forty: wIn("h_forty", "40"),
  run0: wIn("p_forever", "forever"), mph: wIn("h_speed", "25"), dead: 17.7,
  swap: wIn("h_swap", "swap"), fly: wIn("z_birds", "fly"), birds: wIn("z_birds", "birds"),
  door: wIn("b_door", "door"), slams: [33.0, 34.2, 35.35],
  whole: wIn("c_whole", "whole"), stick: wIn("b_stick", "stick"), wall: wIn("b_stick", "wall"),
  lounge: 43.2, sign: wIn("a_bench", "sign"), benchW: wIn("a_bench", "bench"),
  go: wIn("p_go", "go"), goal: 55.6, whipHome: 57.45,
};

// ------------------------------------------------------------------ rink geometry
const RX = 12, RZ = 5.2, RC = 2.6;
const rinkShape = (grow = 1) => {
  const s = new THREE.Shape(); const x = RX * grow, z = RZ * grow, c = Math.min(RC * grow, z);
  s.moveTo(-x + c, -z); s.lineTo(x - c, -z); s.quadraticCurveTo(x, -z, x, -z + c); s.lineTo(x, z - c); s.quadraticCurveTo(x, z, x - c, z);
  s.lineTo(-x + c, z); s.quadraticCurveTo(-x, z, -x, z - c); s.lineTo(-x, -z + c); s.quadraticCurveTo(-x, -z, -x + c, -z); return s;
};
const DOORS = [-3.6, 3.6]; // bench doors on the far boards (z = -RZ)
const NETX = RX - 1.6;

// ------------------------------------------------------------------ skater streaks (no players – glowing speed trails)
const NSTREAK = 6;
const LAP = (ph: number) => [Math.cos(ph) * (RX - 2.4), 0.55, Math.sin(ph) * (RZ - 1.3)];
const streakPh = (i: number, t: number) => t * (0.85 + (i % 3) * 0.12) + (i / NSTREAK) * Math.PI * 2;
const EVENTS: { i: number; t: number }[] = (() => {
  const ev: { i: number; t: number }[] = [];
  [[T.leave - 0.1, [0, 1, 2]], [6.8, [3, 4]], [T.swap - 0.2, [0, 2, 4]], [T.swap + 0.9, [1, 3, 5]], [28.4, [0, 5]]].forEach(([tt, is]) => (is as number[]).forEach((i, k) => ev.push({ i, t: (tt as number) + k * 0.18 })));
  for (let k = 0; k < 12; k++) ev.push({ i: k % NSTREAK, t: 30.3 + k * 0.55 }); // busy door block
  for (let k = 0; k < 6; k++) ev.push({ i: (k * 2) % NSTREAK, t: 48.2 + k * 0.7 });
  return ev;
})();
const streakVisible = (t: number) => { const b = BLOCK(t); return t < T.whipHome && (b === 0 || b === 2 || b === 3 || (b === 5 && t < T.go)); };
const streakAt = (i: number, t: number) => {
  let p = LAP(streakPh(i, t)); let swapN = 0;
  for (const e of EVENTS) {
    if (e.i !== i) continue;
    if (t >= e.t + 0.7) { swapN++; continue; }
    if (t < e.t) continue;
    const door = [DOORS[i % 2], 0.55, -RZ - 0.6];
    const k = (t - e.t) / 0.35;
    p = k < 1 ? v3(LAP(streakPh(i, e.t)), door, io(k)) : v3(door, LAP(streakPh(i, e.t + 0.7)), io(k - 1));
    if (k >= 1) swapN++;
  }
  const col = (i % 2 ? ["#ff4040", "#ff9a3d"] : ["#3d8bff", "#36f2ff"])[swapN % 2];
  return { p, col };
};
const doorOpen = (d: number, t: number) => {
  let a = 0;
  for (const e of EVENTS) { if (e.i % 2 !== d) continue; const k = (t - e.t - 0.1) / 0.6; if (k > 0 && k < 1) a = Math.max(a, Math.sin(k * Math.PI)); }
  if (d === 0 && BLOCK(t) === 3) T.slams.forEach((s) => { const k = (t - (s - 0.45)) / 0.45; if (k > 0 && k < 1) a = Math.max(a, k < 0.8 ? 1 : 1 - (k - 0.8) / 0.2); else if (t >= s && t < s + 0.25) a = 0; });
  return a * 1.35;
};

// ------------------------------------------------------------------ heads per block
const R = 0.75, HEAD_H = (317 / 175) * R;
type H3 = { who: Who; p: number[]; mood: Mood; talk: number; kx?: number; ky?: number; tilt?: number; look?: [number, number]; big?: number; extra?: Record<string, number>; sweat?: number; wings?: number };
const hop = (t: number, a: number) => (t > a && t < a + 0.35 ? Math.sin(((t - a) / 0.35) * Math.PI) * 0.35 : 0);
const popY = (t: number, a: number) => (back((t - a) / 0.35) - 1) * 1.6;
/** Pucky's 8-second shift: accelerating laps, then running out of gas at T.dead. */
const PUCKY_RUN = (t: number) => {
  const u = cl(t - T.run0, 0, 20);
  const ph = 1.4 * u + 0.12 * u * u - (t > T.dead ? 0 : 0); // accelerate
  const phD = 1.4 * (T.dead - T.run0) + 0.12 * (T.dead - T.run0) ** 2;
  const phase = t < T.dead ? ph : phD + 2.2 * Math.sin(Math.min(1, (t - T.dead) / 1.1) * Math.PI / 2) * 0.45;
  return [Math.cos(-Math.PI / 2 + phase) * 7.5, 0, Math.sin(-Math.PI / 2 + phase) * 3.0 + 0.6];
};
const PUCKY_DOOR = (t: number) => { // B3: rushes the bench door, gets slammed back three times
  let z = lerp(0.4, -2.6, io((t - 31.6) / 1.1));
  T.slams.forEach((s, j) => { if (t >= s - 0.5 && t < s) z = lerp(-1.6, -4.0, io((t - (s - 0.5)) / 0.5)); if (t >= s && t < s + 0.7) z = lerp(-4.0, -1.0 - j * 0.3, Easing.out(Easing.quad)(cl((t - s) / 0.5))); });
  if (t >= T.slams[2] + 0.7) z = -1.6;
  return [DOORS[0] + 0.2, 0, z];
};
const PUCKY_GOAL = (t: number) => {
  if (t < T.go) return [-1.5, hop(t, S("p_go")), 1.0];
  const k = cl((t - T.go) / (T.goal - T.go)); return [lerp(-1.5, NETX + 0.2, Easing.in(Easing.quad)(k)), Math.sin(k * Math.PI) * 0.6, lerp(1.0, 0, k)];
};
const slammed = (t: number) => T.slams.some((s) => t >= s && t < s + 0.9);

const headsAt = (t: number): H3[] => {
  const b = BLOCK(t); const out: H3[] = [];
  if (b === 0 || t >= T.whipHome) {
    const tt = t >= T.whipHome ? t - T.whipHome : t; const home = t >= T.whipHome;
    out.push({ who: "pucky", p: [0.2, hop(tt, 0.2), 1.0], mood: tt < 1.4 ? "shock" : on("p_forever", tt) ? "star" : tt > T.forty && tt < S("p_forever") ? "shock" : "happy", talk: home ? 0 : talk("pucky", t), tilt: Math.sin(tt * 3) * 6, look: [Math.sin(tt * 2.2), 0], big: on("p_forever", tt) ? 1.2 : 1 });
    if (!home) out.push({ who: "zam", p: [-3.2, hop(tt, S("z_pizza")), -0.9], mood: on("z_pizza", tt, 0.1, 1.4) ? "love" : "happy", talk: talk("zam", t), look: [1, 0] });
    if (!home && tt > S("h_forty") - 0.4) out.push({ who: "helmy", p: [3.3, popY(tt, S("h_forty") - 0.4), -0.8], mood: tt > T.forty ? "star" : "happy", talk: talk("helmy", t), extra: { visor: tt > T.forty ? 1 : 0 }, look: [-1, 0] });
  } else if (b === 1) {
    const dead = t > T.dead;
    out.push({ who: "pucky", p: PUCKY_RUN(t), mood: dead ? "dizzy" : t > 15.6 ? "shock" : "star", talk: talk("pucky", t), tilt: dead ? lerp(0, 70, sm((t - T.dead) / 0.6)) : -18 + Math.sin(t * 14) * 5, sweat: cl((t - 14.5) / 2), big: 1, look: [1, 0] });
    out.push({ who: "helmy", p: [0.6, hop(t, S("h_speed")), -0.6], mood: t > T.mph ? "star" : "happy", talk: talk("helmy", t), extra: { visor: 1 } });
    out.push({ who: "biscuit", p: [-2.2, 0, -1.2], mood: dead ? "smug" : "bored", talk: 0, look: [1, 0] });
  } else if (b === 2) {
    const wing = t > T.fly - 0.1 ? sm((t - T.fly + 0.1) / 0.4) : 0;
    out.push({ who: "pucky", p: [-3.4, 0, -2.6], mood: t < 22.3 ? "dizzy" : "sad", talk: 0, tilt: 78, sweat: 1, ky: 0.92 + Math.sin(t * 7.2) * 0.04 });
    out.push({ who: "biscuit", p: [-0.6, hop(t, S("b_eight")), -1.4], mood: on("b_eight", t, 0.1, 1) ? "smug" : t > T.birds ? "bored" : "happy", talk: talk("biscuit", t), look: [-1, 0] });
    out.push({ who: "helmy", p: [2.2, hop(t, S("h_swap")), -1.0], mood: on("h_swap", t) ? "laugh" : "happy", talk: talk("helmy", t), extra: { visor: 1 }, look: [-1, 0] });
    out.push({ who: "zam", p: [4.8, hop(t, S("z_birds")) + wing * (1.2 + Math.sin(t * 9) * 0.25), -0.4], mood: wing > 0 ? "laugh" : on("z_birds", t) ? "shock" : "happy", talk: talk("zam", t), wings: wing, look: [-1, 0], tilt: wing * Math.sin(t * 9) * 6 });
  } else if (b === 3) {
    const sl = slammed(t);
    out.push({ who: "biscuit", p: [1.4, hop(t, S("b_door")), -1.6], mood: on("b_door", t, 0.1, 0.4) ? "smug" : t > T.slams[0] ? "laugh" : "bored", talk: talk("biscuit", t), look: [-1, 0] });
    out.push({ who: "pucky", p: PUCKY_DOOR(t), mood: sl ? "dizzy" : t > 31.4 ? "angry" : "happy", talk: 0, tilt: sl ? Math.sin(t * 20) * 25 : 0, kx: sl && T.slams.some((s) => t - s < 0.15 && t >= s) ? 1.35 : 1, ky: sl && T.slams.some((s) => t - s < 0.15 && t >= s) ? 0.7 : 1 });
    out.push({ who: "zam", p: [4.4, 0, -0.6], mood: t > T.slams[0] ? "laugh" : "happy", talk: 0, look: [-1, 0] });
  } else if (b === 4) {
    if (t < T.lounge) {
      out.push({ who: "clubby", p: [-1.6, hop(t, S("c_whole")), -3.3], mood: on("c_whole", t) ? (t > T.whole ? "star" : "smug") : t > S("b_stick") ? "angry" : "happy", talk: talk("clubby", t), tilt: t > T.wall ? lerp(0, -16, sm((t - T.wall) / 0.4)) : 0, look: [1, 0] });
      out.push({ who: "biscuit", p: [2.2, hop(t, S("b_stick")), -2.4], mood: on("b_stick", t, 0.1, 1) ? "smug" : "bored", talk: talk("biscuit", t), look: [-1, 0] });
      out.push({ who: "pucky", p: [4.4, 0, -0.6], mood: t > T.stick ? "laugh" : "bored", talk: 0, look: [-1, 0] });
    } else {
      out.push({ who: "agenty", p: [0, popY(t, T.lounge + 0.1), -2.2], mood: t > T.sign ? "laugh" : "smug", talk: talk("agenty", t), extra: { shades: t > T.sign ? 0 : 1 } });
      out.push({ who: "pucky", p: [-3.0, 0, -1.0], mood: t > T.benchW ? "love" : "shock", talk: 0, look: [1, 0] });
      out.push({ who: "biscuit", p: [3.0, 0, -1.0], mood: "bored", talk: 0, look: [-1, 0] });
    }
  } else {
    const scored = t > T.goal;
    out.push({ who: "pucky", p: PUCKY_GOAL(t), mood: scored ? "laugh" : t > T.go ? "star" : on("p_go", t) ? "angry" : t < 50 ? "sad" : "happy", talk: talk("pucky", t), tilt: t > T.go && !scored ? -30 : Math.sin(t * 3) * 5, sweat: t < 50 ? 1 - cl((t - 48) / 2) : 0, look: [1, 0], big: on("p_go", t) ? 1.2 : 1 });
    out.push({ who: "biscuit", p: [NETX - 0.3, hop(t, T.goal), 0.6], mood: scored ? "shock" : "bored", talk: 0, look: [-1, 0] });
    out.push({ who: "zam", p: [-4.6, hop(t, T.goal + 0.1) + (t % 0.8 < 0.4 && t > 47.2 ? 0.25 : 0), -1.8], mood: scored ? "laugh" : "happy", talk: 0, look: [1, 0] });
    out.push({ who: "helmy", p: [3.0, hop(t, T.goal + 0.2) + ((t + 0.4) % 0.8 < 0.4 && t > 47.2 ? 0.25 : 0), -2.4], mood: scored ? "star" : "happy", talk: 0, extra: { visor: 1 }, look: [-1, 0] });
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
const CHASE = (side: number, d = 5.2, h = 1.1): Shot["cam"] => (t) => {
  const p = PUCKY_RUN(t), q = PUCKY_RUN(t - 0.15); const dx = p[0] - q[0], dz = p[2] - q[2]; const n = Math.hypot(dx, dz) || 1;
  const tx = dx / n, tz = dz / n; // tangent
  return { pos: [p[0] - tx * d * 0.6 + tz * side * d * 0.8, h, p[2] - tz * d * 0.6 - tx * side * d * 0.8], tgt: [p[0] + tx * 1.2, 0.9, p[2] + tz * 1.2], fov: 50, roll: side * 0.06 };
};
const SHOTS: Shot[] = [
  // B0 rock light show
  { t: 0, dof: 5, cam: CU("pucky", 0.15, 6.0, 1.2) },
  { t: 1.4, dof: 0, cam: MOVE(C([0, 2.2, 9.5], [-2, 0.6, -3], 52), C([3, 2.6, 9], [-3, 0.6, -4], 52)) }, // streaks dive to the bench
  { t: 2.8, dof: 5, cam: CU("zam", 0.3, 6.0, 1.25) },
  { t: 4.6, dof: 0, cam: MOVE(C([-10, 7.5, 13], [0, 1, 0], 50), C([-6, 5, 11], [0, 1, 0], 50)) },
  { t: 5.4, dof: 5, cam: CU("helmy", -0.35, 6.3, 1.3) },
  { t: 7.3, dof: 0, cam: MOVE(C([0, 13, 0.5], [0, 0, 0], 60), C([0, 10, 0.5], [0, 0, 0], 60)) }, // top-down: streak laps
  { t: 8.5, dof: 4, cam: CU("pucky", -0.3, 5.6, 1.15) },
  // B1 Pucky's shift – chase cams
  { t: 10.6, dof: 0, cam: CHASE(1) },
  { t: 12.2, dof: 0, cam: MOVE(C([-11, 1.2, 7.5], [0, 0.8, 0], 50), C([-8, 1.0, 7.5], [3, 0.8, 0], 50)) },
  { t: 12.9, dof: 5, cam: CU("helmy", 0.25, 6.3, 1.3) },
  { t: 14.6, dof: 0, cam: CHASE(-1, 4.6, 0.8) },
  { t: 16.0, dof: 0, cam: MOVE(C([0, 11, 9], [0, 0, 0], 52), C([0, 9, 9], [0, 0, 0], 52)) },
  { t: 17.2, dof: 0, cam: CHASE(1, 5.6, 1.3) },
  { t: 18.1, dof: 4, cam: CU("pucky", 0.2, 5.2, 1.0, 46, 0.8) },
  { t: 19.6, dof: 5, cam: CU("biscuit", -0.3, 6.2, 1.3) },
  // B2 heartbeat bench
  { t: 20.6, dof: 5, cam: CU("biscuit", 0.25, 6.0, 1.3) },
  { t: 22.3, dof: 3, cam: CU("pucky", 0.4, 5.4, 1.0) },
  { t: 23.6, dof: 5, cam: CU("helmy", -0.2, 6.3, 1.3) },
  { t: 24.7, dof: 0, cam: MOVE(C([-1, 3.2, 7], [-2, 0.5, -4.5], 50), C([2, 3.0, 7], [1, 0.5, -4.5], 50)) }, // streaks through the doors
  { t: 26.6, dof: 5, cam: CU("zam", 0.2, 6.2, 1.25) },
  { t: 28.0, dof: 0, cam: (t) => { const p = headPos(t, "zam"); return C([p[0] - 2.5, 0.6, p[2] + 6.5], [p[0], p[1] + 1.2, p[2]], 50); } },
  // B3 bench-door funk
  { t: 30, dof: 0, cam: MOVE(C([0, 4.5, 6], [0, 0.6, -5], 52), C([0, 3.2, 5], [0, 0.6, -5], 52)) },
  { t: 30.9, dof: 5, cam: CU("biscuit", 0.25, 6.0, 1.3) },
  { t: 32.4, dof: 0, cam: MOVE(C([DOORS[0] + 4.5, 1.6, 2.5], [DOORS[0], 0.8, -3.6], 48), C([DOORS[0] + 3.8, 1.4, 2.0], [DOORS[0], 0.8, -3.6], 48)) },
  { t: 33.6, dof: 2, cam: MOVE(C([DOORS[0] - 3.5, 1.1, 1.5], [DOORS[0], 0.8, -3.4], 48), C([DOORS[0] - 2.8, 1.0, 1.0], [DOORS[0], 0.8, -3.4], 48)) },
  { t: 34.8, dof: 0, cam: MOVE(C([DOORS[0] + 2.6, 4.5, 4], [DOORS[0], 0.4, -3.2], 50), C([DOORS[0] + 1.6, 3.5, 3.4], [DOORS[0], 0.4, -3.2], 50)) },
  { t: 35.9, dof: 5, cam: CU("biscuit", -0.3, 6.0, 1.3) },
  // B4 sepia + gold lounge
  { t: 37, dof: 4, cam: CU("clubby", 0.25, 6.2, 1.25) },
  { t: 39.6, dof: 0, cam: MOVE(C([-1, 2.0, 5.5], [0, 0.8, -3], 50), C([0.5, 1.8, 5.0], [0, 0.8, -3], 50)) },
  { t: 40.3, dof: 5, cam: CU("biscuit", -0.25, 6.0, 1.3) },
  { t: 41.9, dof: 4, cam: CU("clubby", -0.4, 5.6, 1.2) },
  { t: 43.2, dof: 5, cam: CU("agenty", 0.0, 6.2, 1.3) },
  { t: 45.2, dof: 0, cam: MOVE(C([0, 3.5, 7.5], [0, 0.8, -3.5], 52), C([0, 2.8, 6.5], [0, 0.8, -3.5], 52)) },
  { t: 46.1, dof: 4, cam: CU("pucky", 0.4, 5.8, 1.15) },
  // B5 anthem
  { t: 47, dof: 0, cam: MOVE(C([0, 15, 14], [0, 2, 0], 56), C([0, 6, 12], [0, 1, 0], 52)) },
  { t: 48.6, dof: 0, cam: MOVE(C([-9, 2.0, 6.5], [6, 4.5, -12], 56), C([-7, 1.6, 6.5], [6, 4.5, -12], 56)) }, // crowd chanting
  { t: 50.0, dof: 4, cam: CU("pucky", 0.25, 6.0, 1.2) },
  { t: 51.3, dof: 0, cam: MOVE(C([5, 1.0, 5], [-1.5, 1.0, 1], 48), C([4, 0.9, 4.2], [-1.5, 1.0, 1], 48)) },
  { t: 52.3, dof: 4, cam: CU("pucky", -0.2, 5.4, 1.15, 46, 0.78) },
  { t: T.go + 0.05, dof: 0, cam: (t) => { const p = PUCKY_GOAL(t); return C([p[0] - 2.6, 1.0, p[2] + 4.2], [p[0] + 0.6, 0.8, p[2]], 52); } },
  { t: T.goal - 0.35, dof: 0, cam: MOVE(C([NETX - 5.5, 1.6, 4.5], [NETX, 0.8, 0.2], 50), C([NETX - 4.8, 1.4, 3.8], [NETX, 0.8, 0.2], 50)) },
  { t: 56.5, dof: 0, cam: MOVE(C([2, 6, 11], [3, 1.5, 0], 54), C([0, 8, 12], [2, 2, 0], 56)) },
  // loop home: identical to the first shot
  { t: T.whipHome, dof: 5, cam: (t) => CU("pucky", 0.15, 6.0, 1.2)(t, io((t - T.whipHome) / 1.4)) },
];
const shotIdx = (t: number) => { let i = 0; SHOTS.forEach((s, j) => { if (t >= s.t) i = j; }); return i; };
const camAt = (t: number) => {
  const i = shotIdx(t), s = SHOTS[i], e = SHOTS[i + 1]?.t ?? END + 1;
  let c = s.cam(t, io((t - s.t) / (e - s.t)));
  const n = (q: string, f: number) => Math.sin(t * f + random(q) * 6) * 0.03;
  c = { ...c, pos: [c.pos[0] + n("hx", 1.1), c.pos[1] + n("hy", 1.6), c.pos[2]] };
  const hits = [10.6, T.dead, ...T.slams, 47, T.go, T.goal];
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
    g.fillStyle = "#5aa7ff"; [-10.3, 10.3].forEach((x) => { g.beginPath(); g.arc(X(x), 450, 70, x < 0 ? -Math.PI / 2 : Math.PI / 2, x < 0 ? Math.PI / 2 : (3 * Math.PI) / 2); g.fill(); });
    g.strokeStyle = "#e2262f"; g.lineWidth = 8; [[-7.5, 220], [-7.5, 680], [7.5, 220], [7.5, 680]].forEach(([x, y]) => { g.beginPath(); g.arc(X(x), y, 120, 0, 7); g.stroke(); g.fillStyle = "#e2262f"; g.beginPath(); g.arc(X(x), y, 14, 0, 7); g.fill(); });
    g.strokeStyle = "#1f5fd6"; g.beginPath(); g.arc(1024, 450, 130, 0, 7); g.stroke(); drawOcto(g, 1024, 460, 1.4);
  });
  const soft = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 1, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
  const blob = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, "rgba(10,10,30,0.6)"); gr.addColorStop(1, "rgba(10,10,30,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
  const jumbo = canvasTex(512, 256, (g) => { g.fillStyle = "#05020f"; g.fillRect(0, 0, 512, 256); g.fillStyle = "#2fe6ff"; g.font = "bold 70px Arial"; g.textAlign = "center"; g.fillText("WHY…? #2", 256, 110); g.fillStyle = "#ffd23f"; g.font = "bold 46px Arial"; g.fillText("GO! GO! GO!", 256, 185); drawOcto(g, 470, 222, 0.9); });
  const banner = canvasTex(1024, 128, (g) => { g.fillStyle = "#0a0618"; g.fillRect(0, 0, 1024, 128); g.font = "bold 72px Arial"; g.textAlign = "center"; for (let i = 0; i < 3; i++) { g.fillStyle = ["#ff2bd6", "#2fe6ff", "#ffd23f"][i]; g.fillText("FRESH LEGS!", 170 + i * 340, 92); } }, [3, 1]);
  return { ice, soft, blob, jumbo, banner };
}, []);
type TX = ReturnType<typeof useTex>;

// ------------------------------------------------------------------ arena
const Seats: React.FC<{ t: number; roar: number; tint: string }> = ({ t, roar, tint }) => {
  const objs = useMemo(() => {
    const rows = 15, per = 120; const seats = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.45, 0.5), new THREE.MeshStandardMaterial({ color: "#3a1630", roughness: 0.8 }), rows * per);
    const fans = new THREE.InstancedMesh(new THREE.SphereGeometry(0.23, 8, 6), new THREE.MeshStandardMaterial({ roughness: 0.6 }), rows * per);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color(); let n = 0;
    for (let r = 0; r < rows; r++) for (let i = 0; i < per; i++) {
      const a = (i / per) * Math.PI * 2; const ex = RX + 3.2 + r * 0.85, ez = RZ + 4.6 + r * 0.85;
      const x = Math.cos(a) * ex, z = Math.sin(a) * ez, y = 1.3 + r * 0.55;
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -a + Math.PI / 2);
      m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, 1, 1)); seats.setMatrixAt(n, m);
      m.compose(new THREE.Vector3(x, y + 0.45, z), q, new THREE.Vector3(1, 1, 1)); fans.setMatrixAt(n, m);
      fans.setColorAt(n, col.set(["#ffd23f", "#2fe6ff", "#ff7ad9", "#ffffff", "#ff6a3d", "#36f2a0", "#ff3b3b", "#3d8bff"][Math.floor(random(`fc${n}`) * 8)])); n++;
    }
    return { seats, fans, fm: fans.material as THREE.MeshStandardMaterial };
  }, []);
  objs.fans.position.y = Math.abs(Math.sin(t * Math.PI * 2.5)) * (0.06 + roar * 0.22);
  objs.fm.emissive.set(tint); objs.fm.emissiveIntensity = 0.25;
  return <><primitive object={objs.seats} /><primitive object={objs.fans} /></>;
};
const Boards: React.FC = () => {
  const geo = useMemo(() => {
    const outer = rinkShape(1.03); const hole = new THREE.Path(rinkShape(1).getPoints(64)); outer.holes.push(hole);
    return new THREE.ExtrudeGeometry(outer, { depth: 1.05, bevelEnabled: false, curveSegments: 24 });
  }, []);
  return <group rotation={[-Math.PI / 2, 0, 0]}><mesh geometry={geo}><meshStandardMaterial color="#f4f6fb" roughness={0.5} /></mesh>
    <mesh geometry={geo} scale={[1.002, 1.002, 0.2]}><meshStandardMaterial color="#ffd23f" /></mesh></group>;
};
const Net3D: React.FC<{ x: number; glow: number }> = ({ x, glow }) => (
  <group position={[x, 0, 0]} rotation={[0, x > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}>
    {[-0.9, 0.9].map((px) => <mesh key={px} position={[px, 0.6, 0]}><cylinderGeometry args={[0.05, 0.05, 1.2, 10]} /><meshStandardMaterial color="#e0262f" emissive="#ff2020" emissiveIntensity={glow} /></mesh>)}
    <mesh position={[0, 1.2, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.05, 0.05, 1.85, 10]} /><meshStandardMaterial color="#e0262f" emissive="#ff2020" emissiveIntensity={glow} /></mesh>
    <mesh position={[0, 0.6, -0.45]}><boxGeometry args={[1.8, 1.2, 0.9]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.35} wireframe /></mesh>
    {/* goal light */}
    <mesh position={[0, 2.6, -1.4]}><sphereGeometry args={[0.28, 16, 10]} /><meshStandardMaterial color="#ff3030" emissive="#ff1010" emissiveIntensity={glow * 4} /></mesh>
  </group>
);
const BenchDoors: React.FC<{ t: number }> = ({ t }) => (
  <>
    {DOORS.map((x, d) => <group key={d}>
      {/* bench box behind the boards */}
      <mesh position={[x, 0.45, -RZ - 1.05]}><boxGeometry args={[5.6, 0.9, 1.3]} /><meshStandardMaterial color={d ? "#4a1820" : "#16204a"} roughness={0.7} /></mesh>
      {/* the door: hinged at its left edge */}
      <group position={[x - 0.6, 0, -RZ - 0.02]} rotation={[0, doorOpen(d, t), 0]}>
        <mesh position={[0.6, 0.53, 0]}><boxGeometry args={[1.2, 1.05, 0.08]} /><meshStandardMaterial color="#f4f6fb" roughness={0.45} /></mesh>
        <mesh position={[0.6, 0.12, 0.045]}><boxGeometry args={[1.2, 0.2, 0.02]} /><meshStandardMaterial color="#ffd23f" /></mesh>
        <mesh position={[1.05, 0.6, 0.06]}><sphereGeometry args={[0.06, 10, 8]} /><meshStandardMaterial color="#888" metalness={0.8} roughness={0.2} /></mesh>
      </group>
    </group>)}
  </>
);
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
type Look = { bg: string; hemi: number; key: number; keyCol: string; beams: string[]; beamO: number; sweep: number; tint: string; roar: number };
const lookAt = (t: number): Look => {
  const b = t >= T.whipHome ? 0 : BLOCK(t);
  const beat = Math.pow(Math.abs(Math.cos(t * Math.PI * 2.5)), 6);
  if (b === 0) return { bg: "#07041a", hemi: 1.1, key: 1.9, keyCol: "#ffffff", beams: ["#2fe6ff", "#ff2bd6", "#ffd23f", "#2fe6ff", "#ff2bd6", "#ffd23f"], beamO: 0.8 + beat * 0.4, sweep: 0.9, tint: "#3a1a6a", roar: 0.6 };
  if (b === 1) { const dim = t > T.dead ? 1 - 0.65 * sm((t - T.dead) / 0.5) : 1; return { bg: "#12030a", hemi: 1.0 * dim, key: 2.0 * dim, keyCol: "#ffe0e0", beams: ["#ff2020", "#ffffff", "#ff2020", "#ffffff"], beamO: (0.9 + beat * 0.5) * dim, sweep: 2.2 * dim, tint: "#5a0a10", roar: 0.8 * dim }; }
  if (b === 2) { const hb = Math.pow(Math.abs(Math.sin(t * Math.PI * 1.25)), 8); return { bg: "#050617", hemi: 0.9 + hb * 0.3, key: 1.5 + hb * 0.5, keyCol: "#cfd8ff", beams: ["#ff3355", "#3d8bff"], beamO: 0.5 + hb * 0.7, sweep: 0.3, tint: "#1a1040", roar: 0.2 }; }
  if (b === 3) return { bg: "#100518", hemi: 1.1, key: 1.8, keyCol: "#ffe6c8", beams: ["#ff8a00", "#b23dff", "#ff8a00", "#b23dff", "#36f2a0"], beamO: 0.9 + beat * 0.4, sweep: 1.3, tint: "#40104a", roar: 0.5 };
  if (b === 4 && t < T.lounge) return { bg: "#140c06", hemi: 1.15, key: 1.6, keyCol: "#ffe2b8", beams: ["#ffd9a0"], beamO: 0.9, sweep: 0.1, tint: "#2a1a0a", roar: 0.1 };
  if (b === 4) return { bg: "#120a02", hemi: 1.1, key: 1.9, keyCol: "#ffd890", beams: ["#ffc93d", "#ffe9a0", "#ffc93d"], beamO: 1.0, sweep: 0.4, tint: "#4a3000", roar: 0.3 };
  return { bg: "#06031a", hemi: 1.3, key: 2.4, keyCol: "#ffffff", beams: ["#2fe6ff", "#ff2bd6", "#ffd23f", "#36f2a0", "#ff3b3b", "#2fe6ff", "#ff2bd6", "#ffd23f"], beamO: 0.9 + beat * 0.6, sweep: t > T.go ? 2.4 : 1.6, tint: "#2a1060", roar: t < T.go ? 1 : 0.7 };
};
const ArenaWorld: React.FC<{ t: number; tex: TX }> = ({ t, tex }) => {
  const L = lookAt(t);
  const rinkGeo = useMemo(() => { const g = new THREE.ShapeGeometry(rinkShape(1), 32); const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + RX) / (2 * RX), (p.getY(i) + RZ) / (2 * RZ)); uv.needsUpdate = true; return g; }, []);
  const b = t >= T.whipHome ? 0 : BLOCK(t);
  const goalGlow = b === 5 && t > T.goal ? 0.6 + 0.4 * Math.sin(t * 20) : 0;
  const beams = L.beams.map((col, i) => {
    const n = L.beams.length; const fx = n === 1 ? 0 : -10 + (20 * i) / (n - 1);
    const from = [fx, 13.5, -2 + (i % 2) * 4];
    const ph = t * L.sweep + i * 1.7;
    const to = n === 1 ? [-1.6, 0, -3.0] : [Math.sin(ph) * 8.5, 0, Math.cos(ph * 1.3) * 3.6];
    return { from, to, col };
  });
  return <>
    <color attach="background" args={[L.bg]} />
    <fog attach="fog" args={[L.bg, 26, 70]} />
    <hemisphereLight args={["#e8eeff", "#1a1020", L.hemi]} />
    <directionalLight position={[0, 20, 8]} intensity={L.key} color={L.keyCol} />
    <directionalLight position={[-10, 8, 12]} intensity={0.6} color="#ffd9f0" />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}><planeGeometry args={[90, 70]} /><meshStandardMaterial color="#14121c" roughness={0.9} /></mesh>
    <mesh geometry={rinkGeo} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}><meshStandardMaterial map={tex.ice} color="#cfd9ea" roughness={0.12} metalness={0.3} /></mesh>
    <Boards />
    <BenchDoors t={t} />
    <Net3D x={NETX} glow={goalGlow} />
    <Net3D x={-NETX} glow={0} />
    <Seats t={t} roar={L.roar} tint={L.tint} />
    {/* LED ribbon on the seats */}
    <mesh position={[0, 1.15, -RZ - 4.0]}><planeGeometry args={[34, 0.6]} /><meshBasicMaterial map={tex.banner} toneMapped={false} /></mesh>
    {/* jumbotron */}
    <mesh position={[0, 10.5, 0]}><boxGeometry args={[4, 2.2, 4]} /><meshStandardMaterial color="#111" /></mesh>
    {[0, 1, 2, 3].map((i) => { const a = (i * Math.PI) / 2; return <mesh key={i} position={[Math.sin(a) * 2.02, 10.5, Math.cos(a) * 2.02]} rotation={[0, a, 0]}><planeGeometry args={[3.6, 1.8]} /><meshBasicMaterial map={tex.jumbo} toneMapped={false} /></mesh>; })}
    {beams.map((bm, i) => <Beam key={i} from={bm.from} to={bm.to} color={bm.col} o={L.beamO} />)}
    {/* skater speed streaks */}
    {streakVisible(t) && [...Array(NSTREAK)].map((_, i) => { const s = streakAt(i, t); return <group key={i}>
      <mesh position={s.p as [number, number, number]}><sphereGeometry args={[0.32, 16, 12]} /><meshBasicMaterial color={s.col} toneMapped={false} /></mesh>
      {[...Array(8)].map((__, j) => { const q = streakAt(i, t - (j + 1) * 0.035).p; return <sprite key={j} position={q as [number, number, number]} scale={[1.3 - j * 0.12, 1.3 - j * 0.12, 1]}><spriteMaterial map={tex.soft} color={s.col} transparent opacity={0.7 - j * 0.08} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>; })}
      <sprite position={[s.p[0], 0.1, s.p[2]]} scale={[1.6, 1.6, 1]}><spriteMaterial map={tex.soft} color={s.col} transparent opacity={0.35} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
    </group>; })}
    {/* Pucky's ice spray while sprinting */}
    {b === 1 && t < T.dead + 0.3 && [...Array(14)].map((_, i) => { const p = PUCKY_RUN(t - i * 0.03); return <sprite key={i} position={[p[0], 0.25 + i * 0.02, p[2]]} scale={[0.9 - i * 0.05, 0.6, 1]}><spriteMaterial map={tex.soft} color="#e8f6ff" transparent opacity={0.6 - i * 0.04} depthWrite={false} /></sprite>; })}
    {/* goal spray */}
    {b === 5 && t > T.goal && [...Array(30)].map((_, i) => { const k = cl((t - T.goal) * 1.4 + random(`gs${i}`) * 0.2); return <sprite key={i} position={[NETX - 0.4 + Math.cos(i * 2.4) * k * 2.4, 0.3 + Math.sin(k * Math.PI) * (1 + random(`gh${i}`) * 2), Math.sin(i * 2.4) * k * 2.4]} scale={[0.35, 0.35, 1]}><spriteMaterial map={tex.soft} color={["#ffd23f", "#2fe6ff", "#ff2bd6"][i % 3]} transparent opacity={1 - k * 0.6} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>; })}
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
const Pizza: React.FC<{ k: number }> = ({ k }) => (
  <g transform={`scale(${k}) rotate(${-12 + Math.sin(k * 9) * 4})`}>
    <path d="M0 -150 L-95 110 Q0 150 95 110 Z" fill="#ffcc55" stroke="#2a1b2e" strokeWidth={12} strokeLinejoin="round" />
    <path d="M-95 110 Q0 150 95 110 L105 135 Q0 180 -105 135 Z" fill="#d98a3a" stroke="#2a1b2e" strokeWidth={12} strokeLinejoin="round" />
    {[[-20, -40], [30, 20], [-35, 70], [40, 85]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={20} fill="#d8323a" stroke="#2a1b2e" strokeWidth={6} />)}
  </g>
);
const Wings: React.FC<{ k: number; t: number }> = ({ k, t }) => {
  const f = Math.sin(t * 18) * 22;
  const wing = (s: number) => <g transform={`scale(${s},1) translate(120,-170) rotate(${-f - 10})`}>
    <path d="M0 0 C60 -90 190 -120 240 -60 C200 -50 210 -10 170 0 C150 30 120 20 100 40 C70 50 40 40 0 20 Z" fill="#ffffff" stroke="#2a1b2e" strokeWidth={12} strokeLinejoin="round" />
    <path d="M60 -20 C110 -50 160 -60 200 -50 M50 10 C90 -5 130 -10 160 -5" stroke="#b8c8e0" strokeWidth={8} fill="none" strokeLinecap="round" />
  </g>;
  return <g transform={`scale(${k})`}>{wing(1)}{wing(-1)}</g>;
};
const Sweat: React.FC<{ k: number; t: number }> = ({ k, t }) => (
  <g opacity={k}>{[[-150, -250], [140, -280], [170, -150], [-170, -140]].map(([x, y], i) => { const ph = (t * 1.6 + i * 0.27) % 1; return <path key={i} transform={`translate(${x + Math.sign(x) * ph * 40},${y + ph * 120}) scale(${1 - ph * 0.3})`} d="M0 -34 C16 -10 22 4 22 14 C22 28 12 36 0 36 C-12 36 -22 28 -22 14 C-22 4 -16 -10 0 -34 Z" fill="#8fd8ff" stroke="#2a1b2e" strokeWidth={7} opacity={1 - ph * 0.6} />; })}</g>
);

// ------------------------------------------------------------------ HUD, captions, cards
const WordCap: React.FC<{ t: number; col: string }> = ({ t, col }) => {
  const w = WORDS.find((x, i) => t >= x.start - 0.03 && t < (WORDS[i + 1]?.start ?? x.end + 0.5) - 0.03 && t <= x.end + 0.45);
  if (!w) return null;
  const age = t - w.start; const s = age < 0.08 ? lerp(0.6, 1.14, age / 0.08) : lerp(1.14, 1, cl((age - 0.08) / 0.1));
  const txt = w.display.replace(/[.,…]+$/, "").toUpperCase();
  return <div style={{ position: "absolute", left: 60, right: 170, top: 1360, textAlign: "center", zIndex: 8, transform: `scale(${s}) rotate(-3deg)`, fontFamily: KID_FONT, fontWeight: 700, fontStyle: "italic", fontSize: 128, lineHeight: 1, color: w.keyword ? col : "#ffffff", WebkitTextStroke: "18px #14121c", paintOrder: "stroke fill", textShadow: "0 10px 0 #14121c, 0 18px 30px #0008" }}>{txt}</div>;
};
const Card: React.FC<{ t: number; a: number; b: number; big: string; small: string; src?: string; top?: number; accent?: string }> = ({ t, a, b, big, small, src = "source: NHL.com", top = 240, accent = "#2fe6ff" }) => {
  const k = back((t - a) / 0.35) * (1 - sm((t - b) / 0.3)); if (k <= 0.01) return null;
  return <div style={{ position: "absolute", left: 70, top, zIndex: 7, transform: `translateX(${(1 - k) * -120}px)`, opacity: Math.min(1, k * 1.5), padding: "16px 30px", background: "#ffffffde", borderLeft: `14px solid ${accent}`, borderRadius: 14, boxShadow: "0 12px 30px #0006", fontFamily: KID_FONT, whiteSpace: "nowrap" }}>
    <div style={{ fontSize: 66, fontWeight: 700, color: "#14121c", lineHeight: 1 }}>{big}</div>
    <div style={{ fontSize: 34, fontWeight: 600, color: "#3a3550" }}>{small}</div>
    {src && <div style={{ fontSize: 22, color: "#6a6580" }}>{src}</div>}
  </div>;
};
const ShiftClock: React.FC<{ t: number }> = ({ t }) => {
  const a = T.run0, z = 20.6; const k = back((t - a) / 0.3) * (1 - sm((t - z + 0.25) / 0.25)); if (k <= 0.01) return null;
  const el = Math.min(t, T.dead) - a; const dead = t > T.dead;
  const secs = Math.max(0, Math.floor(el)); const blink = dead && Math.floor(t * 4) % 2 === 0;
  return <div style={{ position: "absolute", right: 190, top: 220, zIndex: 7, transform: `scale(${k})`, transformOrigin: "right top", padding: "10px 26px 14px", background: "#0b0710ee", border: `6px solid ${dead ? "#ff3b3b" : "#36f2a0"}`, borderRadius: 18, boxShadow: `0 0 30px ${dead ? "#ff3b3b88" : "#36f2a088"}`, fontFamily: KID_FONT, textAlign: "center" }}>
    <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: 4, color: "#ffffffaa" }}>PUCKY'S SHIFT</div>
    <div style={{ fontSize: 110, fontWeight: 700, lineHeight: 1, color: dead ? "#ff3b3b" : "#36f2a0", opacity: blink ? 0.35 : 1, fontVariantNumeric: "tabular-nums" }}>0:{String(secs).padStart(2, "0")}</div>
    <div style={{ fontSize: 30, fontWeight: 700, color: "#ffd23f" }}>{dead ? "OUT OF GAS!" : "GOAL: 0:40"}</div>
  </div>;
};
const Speedo: React.FC<{ t: number }> = ({ t }) => {
  const k = back((t - (T.mph - 0.3)) / 0.35) * (1 - sm((t - 17.4) / 0.3)); if (k <= 0.01) return null;
  const v = 24.9 * Easing.out(Easing.cubic)(cl((t - T.mph + 0.3) / 1.0)) + (t > T.mph + 0.7 ? Math.sin(t * 30) * 0.15 : 0);
  const ang = -120 + (v / 30) * 240;
  return <div style={{ position: "absolute", left: 60, top: 470, zIndex: 7, transform: `scale(${k})`, transformOrigin: "left top", fontFamily: KID_FONT }}>
    <svg width={360} height={280} viewBox="-180 -180 360 280">
      <path d="M-150 60 A160 160 0 1 1 150 60" fill="#0b0710dd" stroke="#ffffff" strokeWidth={10} />
      {[...Array(7)].map((_, i) => { const a = ((-120 + i * 40) * Math.PI) / 180; return <line key={i} x1={Math.sin(a) * 120} y1={-Math.cos(a) * 120} x2={Math.sin(a) * 145} y2={-Math.cos(a) * 145} stroke={i > 4 ? "#ff3b3b" : "#fff"} strokeWidth={8} strokeLinecap="round" />; })}
      <line x1={0} y1={0} x2={Math.sin((ang * Math.PI) / 180) * 125} y2={-Math.cos((ang * Math.PI) / 180) * 125} stroke="#ff3b3b" strokeWidth={12} strokeLinecap="round" />
      <circle r={18} fill="#ff3b3b" stroke="#fff" strokeWidth={5} />
      <text y={70} textAnchor="middle" fontSize={64} fontWeight={700} fill="#ffd23f" stroke="#14121c" strokeWidth={10} paintOrder="stroke">{v.toFixed(1)}</text>
      <text y={100} textAnchor="middle" fontSize={26} fontWeight={700} fill="#fff">MPH · NHL EDGE TOP SPEED</text>
    </svg>
  </div>;
};
const Stamps: React.FC<{ t: number }> = ({ t }) => (
  <>{[[640, 470, -12], [280, 640, 10], [760, 660, -6], [220, 430, 14], [520, 560, -18]].map(([x, y, r], i) => {
    const a = T.sign + 0.15 + i * 0.28; const k = t < a ? 0 : Easing.out(Easing.back(2.6))(cl((t - a) / 0.18)); if (!k || t > 46.9) return null;
    return <div key={i} style={{ position: "absolute", left: x, top: y, zIndex: 7, transform: `translate(-50%,-50%) rotate(${r}deg) scale(${lerp(2.2, 1, k)})`, opacity: Math.min(1, k * 1.4), padding: "8px 22px", border: "8px solid #ff2bd6", borderRadius: 14, color: "#ff2bd6", fontFamily: KID_FONT, fontWeight: 700, fontSize: 64, background: "#ffffffcc" }}>SIGNED!</div>;
  })}</>
);

// ------------------------------------------------------------------ composition
export const WhyShifts: React.FC = () => {
  useKidFont();
  const f = useCurrentFrame(); const t = f / FPS; const b = t >= T.whipHome ? 0 : BLOCK(t);
  const { c, dof, cut } = camAt(t); applyCam(projector, c);
  const hs = headsAt(t);
  const proj = hs.map((h) => {
    const base = toScreen(h.p[0], h.p[1], h.p[2]); const ctr = toScreen(h.p[0], h.p[1] + HEAD_H / 2, h.p[2]);
    return { h, bx: base.sx, by: base.sy, depth: ctr.depth, s: ((R / 175) * ctr.focal) / Math.max(0.3, ctr.depth) };
  }).filter((p) => p.depth > 0.6 && p.s < 7).sort((a, z) => z.depth - a.depth);
  const zamP = proj.find((p) => p.h.who === "zam");
  const trans = [10.6, 20.6, 30, 37, 43.2, 47].map((x) => (t > x - 0.12 && t < x + 0.12 ? 1 - Math.abs(t - x) / 0.12 : 0)).reduce((a, z) => Math.max(a, z), 0);
  const whip = t > T.whipHome - 0.15 && t < T.whipHome + 0.15 ? 1 - Math.abs(t - T.whipHome) / 0.15 : 0;
  const sepia = b === 4 && t < T.lounge; const gold = b === 4 && t >= T.lounge;
  const speed = b === 1 && t > T.run0 && t < T.dead ? cl((t - T.run0) / 1.5) : b === 5 && t > T.go && t < T.goal + 0.2 ? 1 : 0;
  const downbeat = Math.pow(Math.max(0, Math.cos(((t % 1.6) / 1.6) * Math.PI * 2)), 40); // once per bar (0.625 Hz)
  const flashO = (b === 0 || b === 5) && t < T.whipHome ? downbeat * 0.1 : 0;
  const capCol = ["#ffd23f", "#ff5a5a", "#8fd8ff", "#ffb13d", sepia ? "#f0c27a" : "#ffd23f", "#36f2a0"][b];
  const pizzaK = b === 0 && t > T.pizza - 0.1 && t < 7.0 ? back((t - T.pizza + 0.1) / 0.3) * (1 - sm((t - 6.7) / 0.3)) : 0;
  const confetti = b === 5 && t > T.goal ? [...Array(60)].map((_, i) => ({ x: random(`cx${i}`) * 1080, y: -60 + ((t - T.goal) * (420 + random(`cv${i}`) * 380)) + random(`cy${i}`) * -500, r: (t - T.goal) * 400 * (random(`cr${i}`) - 0.5), col: ["#ffd23f", "#2fe6ff", "#ff2bd6", "#36f2a0", "#ff3b3b"][i % 5] })) : [];
  const sfx: [string, number, number][] = [
    ["sfx/carve.wav", 0.05, 0.5], ["sfx/crowd.wav", 0.1, 0.35], ["whoosh.wav", T.leave - 0.1, 0.6], ["sfx/door_slam.wav", T.leave + 0.2, 0.45], ["sfx/carve.wav", T.leave + 0.4, 0.4],
    ["pop.wav", T.pizza - 0.1, 0.7], ["sfx/chime.wav", T.forty + 0.1, 0.6], ["sfx/door_slam.wav", 7.2, 0.4], ["sfx/carve.wav", 7.5, 0.35],
    ["sfx/whistle.wav", T.run0 - 0.1, 0.55], ["whoosh.wav", 10.5, 0.8], ["sfx/carve.wav", 11.0, 0.55], ["sfx/carve.wav", 12.1, 0.5], ["sfx/crowd.wav", 11.2, 0.4], ["sfx/tick.wav", 13.0, 0.3], ["sfx/beep.mp3", T.mph, 0.45], ["sfx/carve.wav", 14.4, 0.5], ["sfx/carve.wav", 15.6, 0.5], ["sfx/heartbeat.wav", 15.4, 0.6], ["sfx/boing.wav", T.dead + 0.2, 0.5], ["sfx/snore.wav", E("p_nap") + 0.1, 0.35],
    ["whoosh.wav", 20.5, 0.8], ["sfx/heartbeat.wav", 20.7, 0.45], ["sfx/crowd.wav", E("b_eight") + 0.1, 0.45], ["sfx/door_slam.wav", T.swap + 0.3, 0.5], ["sfx/door_slam.wav", T.swap + 1.3, 0.45], ["sfx/carve.wav", T.swap + 0.6, 0.45], ["sfx/flap.wav", T.fly, 0.7], ["sfx/flap.wav", T.fly + 0.9, 0.6], ["pop.wav", T.fly - 0.05, 0.6], ["sfx/crowd.wav", T.birds + 0.4, 0.4],
    ["whoosh.wav", 29.9, 0.8], ["sfx/door_slam.wav", T.door + 0.05, 0.5], ["sfx/door_slam.wav", 31.4, 0.45], ["sfx/carve.wav", 32.0, 0.5],
    ...T.slams.flatMap((s) => [["sfx/door_slam.wav", s - 0.02, 0.9], ["sfx/boing.wav", s + 0.03, 0.55]] as [string, number, number][]), ["sfx/crowd.wav", T.slams[1] + 0.2, 0.5], ["sfx/crowd.wav", T.slams[2] + 0.3, 0.55],
    ["whoosh.wav", 36.9, 0.8], ["sfx/film_crackle.wav", 37.0, 0.45], ["pop.wav", T.wall - 0.05, 0.6], ["sfx/scratch.wav", S("b_stick") - 0.15, 0.45], ["sfx/crowd.wav", T.wall + 0.3, 0.4],
    ["sfx/chime.wav", T.lounge, 0.5], ...[0, 1, 2, 3, 4].map((i) => ["pop.wav", T.sign + 0.15 + i * 0.28, 0.6] as [string, number, number]), ["sfx/shutter.mp3", T.benchW, 0.4],
    ["whoosh.wav", 46.9, 0.8], ["sfx/chant_go.wav", 47.0, 0.85], ["sfx/heartbeat.wav", 50.3, 0.4], ["sfx/whistle.wav", T.go, 0.7], ["sfx/carve.wav", T.go + 0.1, 0.7], ["whoosh.wav", T.go + 0.2, 0.7],
    ["sfx/horn.wav", T.goal, 0.75], ["sfx/crowd.wav", T.goal + 0.05, 0.7], ["sfx/crowd.wav", T.goal + 0.9, 0.5], ["whoosh.wav", T.whipHome - 0.1, 0.9],
  ];

  return (
    <AbsoluteFill style={{ background: "#07041a", overflow: "hidden" }}>
      <AbsoluteFill style={{ filter: `${dof ? `blur(${dof}px) ` : ""}saturate(${sepia ? 0.25 : 1.25}) contrast(1.08)` }}><World t={t} c={c} hs={hs} /></AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>{(Object.keys(RIM) as Who[]).map((w) => <LitDefs key={w} id={`lit-${w}`} rim={RIM[w]} lead />)}</defs>
        {proj.map(({ h, bx, by, s }) => { const Hd = HEADS[h.who] as React.FC<Record<string, unknown>>;
          return <g key={h.who} transform={`translate(${bx},${by}) scale(${s}) scale(${h.kx ?? 1},${h.ky ?? 1}) rotate(${h.tilt ?? 0}) translate(0,-160)`}>
            {(h.wings ?? 0) > 0 && <Wings k={h.wings ?? 0} t={t} />}
            <g filter={`url(#lit-${h.who})`}><Hd t={t} talk={h.talk} mood={h.mood} look={h.look} big={h.big} {...(h.extra ?? {})} /></g>
            {(h.sweat ?? 0) > 0 && <Sweat k={h.sweat ?? 0} t={t} />}
          </g>; })}
        {pizzaK > 0 && zamP && <g transform={`translate(${zamP.bx + 230 * zamP.s},${zamP.by - 420 * zamP.s}) scale(${zamP.s})`}><Pizza k={pizzaK} /></g>}
      </svg>
      {/* light grading per block */}
      {speed > 0 && <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: speed * 0.55 }}>
        {[...Array(28)].map((_, i) => { const a = random(`sl${i}`) * Math.PI * 2, r0 = 520 + ((t * 2600 + random(`sr${i}`) * 900) % 900); return <line key={i} x1={540 + Math.cos(a) * r0} y1={900 + Math.sin(a) * r0} x2={540 + Math.cos(a) * (r0 + 260)} y2={900 + Math.sin(a) * (r0 + 260)} stroke="#ffffff" strokeWidth={6 + random(`sw${i}`) * 8} strokeLinecap="round" />; })}
      </svg>}
      {b === 1 && <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, transparent 50%, ${t > T.dead ? "#000000aa" : "#ff00203a"} 100%)` }} />}
      {b === 2 && <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 45%, #ff1a4a44 100%)", opacity: Math.pow(Math.abs(Math.sin(t * Math.PI * 1.25)), 8) }} />}
      {sepia && <AbsoluteFill style={{ background: "#a0682a", mixBlendMode: "color", opacity: 0.85 }} />}
      {sepia && <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 45%, #2a1606cc 100%)" }} />}
      {sepia && <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.5 }}>{[...Array(4)].map((_, i) => <line key={i} x1={random(`sc${i}${Math.floor(t * 12)}`) * 1080} y1={0} x2={random(`sc${i}${Math.floor(t * 12)}`) * 1080 + 10} y2={1920} stroke="#fff6e0" strokeWidth={2} />)}{[...Array(30)].map((_, i) => <circle key={`d${i}`} cx={random(`dx${i}${Math.floor(t * 12)}`) * 1080} cy={random(`dy${i}${Math.floor(t * 12)}`) * 1920} r={2 + random(`dr${i}`) * 3} fill="#1a0e04" />)}</svg>}
      {gold && <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 35%, #ffd76a55, transparent 60%)", mixBlendMode: "screen" }} />}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 58%, #05020faa 100%)" }} />
      {flashO > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flashO, mixBlendMode: "screen" }} />}
      {b === 5 && t > T.goal && t < T.whipHome && <AbsoluteFill style={{ background: "#ff1a1a", opacity: 0.18 * (0.5 + 0.5 * Math.sin(t * 20)), mixBlendMode: "screen" }} />}
      {confetti.length > 0 && <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{confetti.map((p, i) => <rect key={i} x={p.x} y={p.y} width={22} height={12} fill={p.col} transform={`rotate(${p.r} ${p.x} ${p.y})`} />)}</svg>}

      {/* fact cards / HUD */}
      {t < T.whipHome && <>
        <Card t={t} a={T.forty - 0.1} b={10.45} big="≈ 40 SECONDS" small="a typical NHL shift (30–45 s)" />
        <ShiftClock t={t} />
        <Speedo t={t} />
        <Card t={t} a={T.swap - 0.1} b={29.8} big="CHANGE ON THE FLY" small="lines swap while play goes on" accent="#ff3b6a" />
        <Card t={t} a={31.2} b={36.85} big="4 LINES + 3 PAIRS" small="forwards & defense take turns" accent="#ff8a00" />
        <Card t={t} a={47.4} b={53.3} big="FRESH LEGS WIN" small="≈40 s shifts · ≈25 mph" src="source: NHL.com · NHL EDGE" accent="#36f2a0" />
        <Stamps t={t} />
      </>}
      {b === 5 && t > T.goal && t < T.whipHome && <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", zIndex: 8, fontFamily: KID_FONT, fontWeight: 700, fontStyle: "italic", fontSize: 190, color: "#ffd23f", WebkitTextStroke: "20px #14121c", paintOrder: "stroke fill", transform: `scale(${back((t - T.goal) / 0.3)}) rotate(-6deg)`, textShadow: "0 14px 0 #14121c" }}>GOAL!</div>}
      {cut && <AbsoluteFill style={{ background: "#fff", opacity: 0.16 }} />}
      {trans > 0 && <AbsoluteFill style={{ background: b === 4 && !gold ? "#f3e2c0" : "#fff", opacity: trans * 0.9, zIndex: 9 }} />}
      {whip > 0 && <AbsoluteFill style={{ zIndex: 9, background: "linear-gradient(90deg, transparent, #fff 40%, #ffd9f0 60%, transparent)", opacity: whip }} />}
      {t < T.whipHome && <WordCap t={t} col={capCol} />}
      <Watermark t={t} tag="WHY…? #2" />

      {Object.keys(PLACE).map((id) => <Sequence key={id} from={Math.round(PLACE[id] * FPS)}><Audio src={staticFile("ep/why-shifts.mp3")} startFrom={Math.max(0, Math.round((SRC[id][0] - 0.03) * FPS))} endAt={Math.round((SRC[id][1] + 0.08) * FPS)} /></Sequence>)}
      <Audio src={staticFile("music_why_shifts.mp3")} volume={(fr) => { const tt = fr / FPS; return tt >= 47 && tt < 53.4 ? 0.3 : 0.24; }} />
      {sfx.map(([s, at, v], i) => <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={s.includes("chant") ? 400 : 150}><Audio src={staticFile(s)} volume={v} /></Sequence>)}
    </AbsoluteFill>
  );
};
