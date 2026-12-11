// PUCK RACE #1 "The Great Puck Plinko" – 58 s, six 10 s blocks: neon start chutes · musical plinko (every peg = a note,
// schedule from scripts/puckrace/plinko_sim.py) · spiral funnel · ice tunnel (Zam crashes the race) · slow-mo replay
// (finish line is a goal – Biscuit saves everyone) · podium ("Goalies always win.") → "REMATCH!" → back into the gate.
// Facts: NHL puck 1" thick, 3" wide, 5.5–6 oz (NHL rulebook / IIHF); FoxTrax glowing TV puck debuted at the 1996 All-Star
// Game (theScore / NHL.com); the first indoor game (Montreal, 3 March 1875) used a wooden puck (McGill / History.com).
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import WORDS_RAW from "../../data/puck_race_1_words.json";
import PLINKO from "../../data/puck_race_1_plinko.json";
import { KID_FONT, useKidFont } from "../../heads/Heads";
import { DRAW, Mood, mouthOpen } from "../../mascots/Gang";
import { W, clamp, ease } from "../../episodes/heads_cupday";
import {
  Booth, Comet, Hit, IceTunnel, INK, LANE_X, NeonChutes, PickYourRacer, PlinkoBoard, Podium, RaceDefs, Racer, RacerKind,
  ReplayRink, SpiralFunnel, SplitFlap, Trophy, lerp, rnd, spiralPt,
} from "./RaceKit";

const FPS = 60;
const RAW = WORDS_RAW as W[];
const PLACE: Record<string, number> = {
  h_off: 0.1, p_speed: 1.2, h_inch: 3.3, b_brains: 6.5,
  g_glow: 10.3, h_glowy: 11.6, p_show: 15.0,
  w_wood: 20.3, h_wooden: 24.0, b_slow: 27.3,
  z_fresh: 30.5, p_zam: 32.6, z_now: 34.9,
  h_photo: 40.3, b_save: 44.0,
  h_nobody: 50.6, b_goalies: 52.8, p_rematch: 54.9,
};
const SAVE_T = [44.0, 45.0, 46.0, 47.0];
const SRC: Record<string, [number, number]> = {};
RAW.forEach((w) => { const s = SRC[w.segment]; SRC[w.segment] = s ? [s[0], w.end] : [w.start, w.end]; });
const SAVE_W = RAW.filter((w) => w.segment === "b_save");
const WORDS: W[] = RAW.map((w) => {
  if (w.segment === "b_save") { const i = SAVE_W.indexOf(w); const d = SAVE_T[i] - w.start; return { ...w, start: w.start + d, end: w.end + d }; }
  const d = PLACE[w.segment] - SRC[w.segment][0]; return { ...w, start: w.start + d, end: w.end + d };
});
const S = (id: string) => PLACE[id];
const E = (id: string) => (id === "b_save" ? SAVE_T[3] + 0.4 : PLACE[id] + SRC[id][1] - SRC[id][0]);

const END = 58.0;
export const PUCK_RACE_1_FRAMES = Math.round(END * FPS);
const BL = [0, 10, 20, 30, 40, 50, 55.7];
const T = { gate: 0.0, brains: S("b_brains") + 0.6, funnel: 8.7, pling: (PLINKO as unknown as Record<string, Hit[]>).pucky[7][0], zamIn: 30.3, zamGo: 35.6, freeze: 40.0, replay: 42.8, nobody: 51.3, jump: 54.4, whoosh: 55.5 };
const CODE: Record<string, string> = { h: "helmy", b: "biscuit", p: "pucky", g: "glowy", w: "woody", z: "zam" };
const SEGWORDS: Record<string, W[]> = {};
WORDS.forEach((w) => { (SEGWORDS[w.segment] ??= []).push(w); });
const CHUNKS: W[][] = (() => {
  const out: W[][] = []; let cur: W[] = [];
  WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (cur.length === 3 || /[.?!,:…]$/.test(w.display) || !n || n.segment !== w.segment) { out.push(cur); cur = []; } });
  return out;
})();
const blockAt = (t: number) => (t >= BL[6] ? 0 : BL.slice(0, 6).reduce((k, b, i) => (t >= b ? i : k), 0));
const HITS = PLINKO as unknown as Record<string, Hit[]>;
const ALL_HITS: Hit[] = Object.values(HITS).flat();
const plinkoPos = (k: string, t: number): [number, number, number] => {
  const h = HITS[k]; const lift = 58;
  if (t < h[0][0]) { const a = clamp((t - (h[0][0] - 0.4)) / 0.4); return [h[0][1], lerp(150, h[0][2] - lift, a * a), 0]; }
  for (let i = 0; i < h.length - 1; i++) {
    if (t < h[i + 1][0]) { const k2 = (t - h[i][0]) / (h[i + 1][0] - h[i][0]); const arc = k === "pucky" && i === 7 ? 300 : 70;
      return [lerp(h[i][1], h[i + 1][1], k2), lerp(h[i][2], h[i + 1][2], k2) - lift - Math.sin(k2 * Math.PI) * arc, i]; }
  }
  const last = h[h.length - 1]; return [last[1], last[2] - lift + (t - last[0]) * 900, h.length];
};

type R = { kind: RacerKind; x: number; y: number; s: number; mood: Mood; rot?: number; sq?: number; flip?: boolean };

export const PuckRace1: React.FC = () => {
  useKidFont();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const b = blockAt(t);
  const tail = t >= BL[6];
  const slow = b === 4 && t >= T.replay;
  const tq = Math.floor(t * 12) / 12;
  const ffr = Math.floor(t * 12);
  const cur = WORDS.find((w) => t >= w.start - 0.04 && t <= w.end + 0.12);
  const spk = cur ? CODE[cur.segment[0]] : null;
  const segId = cur?.segment ?? null;
  const mouth = (who: string) => (spk === who && segId ? mouthOpen(SEGWORDS[segId], tq) : 0);
  const hit = (at: number, d = 0.3) => tq >= at && tq < at + d;

  // ---------------- racers + camera per block ----------------
  let racers: R[] = [];
  let cam: [number, number, number] = [540, 960, 1.0];
  let scene: React.ReactNode = null;
  let extra: React.ReactNode = null;
  const bob = (k: number) => Math.sin(tq * 9 + k) * 10;

  if (b === 0) {
    const gateOpen = tail ? 0 : ease(clamp(tq / 0.25), 1.2);
    const scroll = tail ? 0 : Math.max(0, tq - 0.3) * 900;
    const lights = tail ? (t >= 57.7 ? 3 : t >= 57.0 ? 2 : t >= 56.3 ? 1 : 0) : 3;
    const go = tail ? 0 : ease(clamp((tq - 0.2) / 1.0), 0.6);
    const lanesY = { glowy: 1010, pucky: 960, woody: 880 } as Record<string, number>;
    const fun = tail ? 0 : clamp((tq - T.funnel) / 1.0);
    (["glowy", "pucky", "woody"] as RacerKind[]).forEach((k, i) => {
      const lx = LANE_X[i];
      let y = lerp(425, lanesY[k] + bob(i) + Math.sin(tq * 1.7 + i * 2) * 40, go);
      let x = lx;
      if (fun > 0) { x = lerp(lx, 540 + (i - 1) * 60, fun); y = y + fun * fun * 1300; }
      racers.push({ kind: k, x, y, s: 0.55, mood: tail ? "determined" : k === "pucky" ? (tq >= T.brains - 0.6 && tq < T.funnel ? "dizzy" : tq < 1.1 ? "shock" : "proud") : k === "glowy" ? "laugh" : tq < 1.2 ? "shock" : "tired", rot: tail ? 0 : Math.sin(tq * 6 + i) * 6 });
    });
    cam = tail ? [540, 960, 1.0] : tq < 1.15 ? [540, 960, 1.0] : tq < 3.2 ? [435, 980, 1.6] : tq < 6.4 ? [540, 960, 1.0] : tq < 7.9 ? [435, 980, 1.8] : [540, 960, 1.0];
    scene = <NeonChutes t={tq} scroll={scroll} gateOpen={gateOpen} lights={lights} />;
    extra = <>{!tail && tq >= T.brains && tq < T.brains + 1.2 && racers.filter((r) => r.kind === "pucky").map((r) => <g key="st">{[0, 1, 2].map((i) => { const a = tq * 6 + i * 2.1; return <text key={i} x={r.x + Math.cos(a) * 110} y={r.y - 120 + Math.sin(a) * 30} fontSize={44} textAnchor="middle">⭐</text>; })}</g>)}</>;
  } else if (b === 1) {
    (["woody", "glowy", "pucky"] as RacerKind[]).forEach((k) => {
      const [x, y, i] = plinkoPos(k, tq);
      racers.push({ kind: k, x, y, s: 0.42, mood: k === "pucky" ? (tq < T.pling ? (tq >= S("p_show") ? "angry" : "determined") : tq < T.pling + 1.5 ? "dizzy" : "grumpy") : k === "glowy" ? (spk === "glowy" ? "talk" : "proud") : "tired", rot: Math.sin(i * 1.7) * 25, sq: i >= 0 && tq - HITS[k][Math.min(i, HITS[k].length - 1)][0] < 0.08 ? 0.2 : 0 });
    });
    const g = plinkoPos("glowy", tq), p = plinkoPos("pucky", tq);
    cam = tq < 11.5 ? [540, 960, 1.0] : tq < 14.9 ? [g[0], g[1] + 120, 1.35] : tq < T.pling + 1.0 ? [p[0], p[1] + 80, 1.6] : [540, 960, 1.0];
    const trail: [number, number][] = Array.from({ length: 10 }).map((_, i) => { const q = plinkoPos("glowy", t - (i + 1) * 0.035); return [q[0], q[1]]; });
    scene = <PlinkoBoard t={tq} hits={ALL_HITS} />;
    extra = <><g style={{ mixBlendMode: "screen" }}><Comet pts={trail} r={48} /></g>
      {tq >= T.pling && tq < T.pling + 0.8 && <text x={p[0]} y={p[1] - 170} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={130 * (tq - T.pling < 0.1 ? 0.6 + (tq - T.pling) * 4 : 1)} fill="#fde047" stroke={INK} strokeWidth={13} paintOrder="stroke" transform={`rotate(-8 ${p[0]} ${p[1] - 170})`}>PLING!</text>}</>;
  } else if (b === 2) {
    const trackRot = (tq * 20 * Math.PI) / 180;
    const gk = clamp((tq - 20.0) / 5.5), pk = clamp((tq - 20.0) / 7.0), wk = tq < 27.8 ? 0.03 : lerp(0.03, 1, clamp((tq - 27.8) / 2.0));
    const add = (k: RacerKind, prog: number, mood: Mood, spin = 0) => { if (prog >= 1) return; const [x, y] = spiralPt(prog, trackRot); const sh = prog > 0.9 ? 1 - (prog - 0.9) * 6 : 1; racers.push({ kind: k, x, y: y - 40, s: 0.45 * Math.max(0.3, sh), mood, rot: spin }); };
    add("glowy", gk, "laugh", gk * 400);
    add("pucky", pk, pk > 0.6 ? "dizzy" : "determined", pk * 500);
    add("woody", wk, tq < 27.3 ? (spk === "woody" ? "talk" : "dizzy") : tq < 27.8 ? "sad" : "shock", tq * 720);
    const wp = spiralPt(0.03, trackRot);
    cam = tq < 20.2 ? [540, 1040, 1.0] : tq < 24.0 ? [wp[0], wp[1] + 60, 1.5] : tq < 27.2 ? [540, 1040, 1.0] : tq < 28.6 ? [540, 1040, 1.2] : [540, 1040, 1.0];
    scene = <SpiralFunnel t={tq} />;
    extra = <>{tq >= 21.0 && tq < 27.8 && (() => { const [x, y] = spiralPt(0.03, trackRot); return <text x={x} y={y - 140} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={70} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke">{["@", "~", "@", "?!"][Math.floor(tq * 4) % 4]}</text>; })()}</>;
  } else if (b === 3) {
    const sp = tq < T.zamGo ? 1.2 : 2.6;
    racers = [
      { kind: "glowy", x: 560 + Math.sin(tq * 2) * 30, y: 1220 + bob(1), s: 0.6, mood: tq >= T.zamGo ? "shock" : "laugh" },
      { kind: "woody", x: 790, y: 1300 + bob(2), s: 0.64, mood: tq >= T.zamIn ? "shock" : "tired" },
      { kind: "pucky", x: 320, y: 1300 + bob(0), s: 0.7, mood: tq < T.zamIn ? "proud" : tq < T.zamGo ? (spk === "pucky" ? "angry" : "shock") : "sweat" },
    ];
    if (tq >= T.zamIn) {
      const k = ease(clamp((tq - T.zamIn) / 0.5), 1.4);
      let z: R = { kind: "zam", x: lerp(1400, 880, k), y: 1120 + bob(3), s: 0.75, mood: tq < S("z_now") ? "laugh" : "determined" };
      if (tq >= T.zamGo) { const g2 = clamp((tq - T.zamGo) / 0.8), g3 = clamp((tq - T.zamGo - 0.8) / 2.0); z = { ...z, x: lerp(880, 540, g2), y: lerp(1120, 1420, g2) - g3 * 600, s: lerp(0.75, 1.1, g2) * (1 - g3 * 0.8), mood: "starry" }; }
      racers.push(z);
    }
    cam = tq < 30.4 ? [540, 960, 1.0] : tq < 32.5 ? [800, 1150, 1.3] : tq < 34.8 ? [380, 1250, 1.5] : tq < T.zamGo ? [760, 1150, 1.4] : [540, 960, 1.0];
    scene = <IceTunnel t={t} speed={sp} />;
    const z = racers.find((r) => r.kind === "zam");
    extra = <>{tq >= T.zamIn && tq < T.zamIn + 0.8 && Array.from({ length: 18 }).map((_, i) => { const a = tq - T.zamIn; return <rect key={i} x={1000 - a * (300 + rnd(i) * 700)} y={900 + rnd(i + 4) * 500 + a * a * 600} width={40} height={40} fill={i % 2 ? "#e0f2fe" : "#7dd3fc"} stroke={INK} strokeWidth={4} transform={`rotate(${a * 500 + i * 30} 1000 1100)`} />; })}
      {z && Array.from({ length: 10 }).map((_, i) => { const a = (tq * 2 + i / 10) % 1; return <circle key={`sp${i}`} cx={z.x + (rnd(i) - 0.5) * 200 * a} cy={z.y + 120 + a * 60} r={14 + a * 30} fill="#fff" opacity={(1 - a) * 0.8} />; })}
      {tq >= S("z_fresh") && tq < S("z_fresh") + 0.9 && <text x={860} y={880} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={110} fill="#fff" stroke={INK} strokeWidth={11} paintOrder="stroke" transform="rotate(8 860 880)">CRASH!</text>}</>;
  } else if (b === 4) {
    const order: RacerKind[] = ["pucky", "glowy", "woody", "zam"];
    const st = slow ? tq : T.replay;
    order.forEach((k, i) => {
      if (!slow) { racers.push({ kind: k, x: 520 + i * 70, y: 1180 - i * 25 - Math.abs(Math.sin(i)) * 60, s: k === "zam" ? 0.55 : 0.45, mood: "shock", rot: (i - 1.5) * 12 }); return; }
      const sv = SAVE_T[i], a0 = sv - 1.2;
      if (st < a0) { racers.push({ kind: k, x: -200, y: 1250, s: 0.45, mood: "determined" }); return; }
      if (st < sv) { const k2 = (st - a0) / 1.2; racers.push({ kind: k, x: lerp(-200, 700, k2), y: 1250 + bob(i), s: k === "zam" ? 0.55 : 0.45, mood: "determined" }); return; }
      const k3 = clamp((st - sv) / 0.7); racers.push({ kind: k, x: lerp(700, 260 + i * 110, k3), y: 1250 - Math.sin(k3 * Math.PI) * 260 + (k3 >= 1 ? 40 : 0), s: k === "zam" ? 0.55 : 0.45, mood: k3 >= 1 ? "dizzy" : "shock", rot: k3 < 1 ? k3 * 540 : 0 });
    });
    cam = !slow ? [620, 1180, lerp(1.1, 1.3, clamp((tq - T.freeze) / 2.8))] : [600, 1200, 1.15];
    const saveN = SAVE_T.filter((s) => tq >= s).length - 1;
    const saveAge = saveN >= 0 ? tq - SAVE_T[saveN] : 99;
    const bisc = <g transform={`translate(880,${1180 - (saveAge < 0.3 ? 30 : 0)}) rotate(${saveAge < 0.3 ? (saveN % 2 ? 14 : -14) : 0}) scale(${0.85 * 1.55 * (saveAge < 0.15 ? 1.1 : 1)},${0.85 * 1.55 * (saveAge < 0.15 ? 0.9 : 1)})`}><DRAW.biscuit p={{ open: mouth("biscuit"), blink: false, look: -10, arm: saveAge < 0.3 ? 80 : 30, mood: saveN >= 3 && saveAge > 0.5 ? "smug" : saveAge < 0.4 ? "determined" : "proud", t: tq }} /></g>;
    scene = <><ReplayRink t={tq} />{bisc}</>;
    extra = <>{SAVE_T.map((sv, i) => { const a = tq - sv; if (a < 0 || a > 0.9) return null; const len = 900;
      return <g key={i}><circle cx={760} cy={1210} r={150} fill="none" stroke="#fde047" strokeWidth={14} strokeDasharray={len} strokeDashoffset={len * (1 - clamp(a / 0.25))} strokeLinecap="round" />
        <text x={760} y={980} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={110} fill="#fde047" stroke={INK} strokeWidth={10} paintOrder="stroke" transform={`rotate(${i % 2 ? 8 : -8} 760 980)`}>SAVE!</text></g>; })}</>;
  } else {
    racers = [
      { kind: "pucky", x: tq >= T.jump ? lerp(220, 540, ease(clamp((tq - T.jump) / 0.3), 1.4)) : 220, y: tq >= T.jump ? 1420 - Math.sin(clamp((tq - T.jump) / 0.5) * Math.PI) * 300 : 1440, s: tq >= T.jump ? 0.7 : 0.45, mood: tq >= T.jump ? "angry" : tq >= T.nobody ? "shock" : "dizzy" },
      { kind: "glowy", x: 420, y: 1450, s: 0.42, mood: tq >= T.nobody ? "sad" : "dizzy", rot: -10 },
      { kind: "woody", x: 660, y: 1450, s: 0.42, mood: "tired", rot: 12 },
      { kind: "zam", x: 880, y: 1440, s: 0.45, mood: tq >= T.nobody ? "laugh" : "dizzy" },
    ];
    cam = tq < S("b_goalies") - 0.1 ? [540, 1150, 1.05] : tq < T.jump ? [530, 1060, 1.5] : [540, 1250, 1.2];
    const bOpen = mouth("biscuit");
    scene = <><Podium t={tq} />
      <g transform={`translate(530,${1060 - (spk === "biscuit" ? Math.abs(Math.sin(tq * 14)) * 10 : 0)}) scale(${0.8 * 1.55})`}><DRAW.biscuit p={{ open: bOpen, blink: false, look: 0, arm: 60, mood: tq >= S("b_goalies") ? "smug" : "proud", t: tq }} /></g>
      <Trophy x={710} y={tq >= S("b_goalies") ? 980 - Math.abs(Math.sin(tq * 4)) * 30 : 1010} s={0.8} /></>;
    extra = <>{tq >= T.nobody && tq < S("b_goalies") + 0.2 && <g transform={`translate(540,560) rotate(-8) scale(${ease((tq - T.nobody) / 0.2, 2.5)})`}><rect x={-330} y={-90} width={660} height={160} rx={20} fill="none" stroke="#ef4444" strokeWidth={14} /><text x={0} y={40} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={120} fill="#ef4444">NOBODY!</text></g>}
      {tq >= S("p_rematch") && <text x={540} y={900} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={150} fill="#fde047" stroke={INK} strokeWidth={14} paintOrder="stroke" transform="rotate(-6 540 900)">REMATCH!</text>}</>;
  }

  const cz = cam[2], cx = b === 0 || b === 3 ? cam[0] : Math.min(Math.max(cam[0], 540 / cz), 1080 - 540 / cz), cy = Math.min(Math.max(cam[1], 960 / cz), 1920 - 960 / cz);
  const shake = hit(T.pling, 0.25) || hit(T.zamIn, 0.4) || SAVE_T.some((s) => hit(s, 0.2)) || hit(T.nobody, 0.25) ? (rnd(ffr * 5) - 0.5) * 36 : 0;
  const camT = `translate(${540 - cx * cz + shake}, ${960 - cy * cz + (rnd(ffr + 9) - 0.5) * 4}) scale(${cz})`;
  const drawRacer = (r: R) => <Racer key={r.kind} kind={r.kind} x={r.x} y={r.y} s={r.s} rot={r.rot} sq={r.sq} mood={spk === r.kind && r.mood !== "dizzy" ? (r.mood === "angry" || r.mood === "shock" ? r.mood : "talk") : r.mood} open={mouth(r.kind)} t={tq} blink={(ffr + Math.round(r.x)) % 37 === 0} />;

  // ---------------- transitions ----------------
  const tr = [10, 20, 30, 40, 50, BL[6]].map((at, i) => ({ i, a: t - at + 0.15 })).find((x) => x.a >= 0 && x.a < 0.35);
  const trans = tr && (() => {
    const k = tr.a / 0.35, cover = 1 - Math.abs(k - 0.43) / 0.57;
    const c = ["#fde047", "#fbbf24", "#7dd3fc", "#fff", "#a855f7", "#f0abfc"][tr.i];
    return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {tr.i % 2 === 0 ? Array.from({ length: 12 }).map((_, j) => <rect key={j} x={0} y={j * 160} width={1080 * cover * (1 + rnd(j) * 0.3)} height={160} fill={j % 2 ? c : "#0b0620"} transform={j % 2 ? `translate(${1080 * (1 - cover)},0)` : ""} />)
        : <circle cx={540} cy={960} r={1300 * cover} fill={c} />}
      <text x={540} y={990} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={110} fill="#0b0620" opacity={cover > 0.6 ? 1 : 0}>{["PLINKO!", "SPIRAL!", "TUNNEL!", "REPLAY!", "RESULTS!", "AGAIN!"][tr.i]}</text>
    </svg>;
  })();

  // ---------------- captions + cards ----------------
  const chunk = CHUNKS.find((q, k) => t >= q[0].start - 0.04 && t < (CHUNKS[k + 1]?.[0].start ?? 99) - 0.04 && t <= q[q.length - 1].end + 0.4);
  const CAP = [
    { bg: "#1e1b4b", bd: "#f0abfc", fg: "#fff", kw: "#22d3ee" },
    { bg: "#134e4a", bd: "#fde047", fg: "#fff", kw: "#fde047" },
    { bg: "#78350f", bd: "#fde68a", fg: "#fef3c7", kw: "#fbbf24" },
    { bg: "#0c4a6e", bd: "#e0f2fe", fg: "#fff", kw: "#7dd3fc" },
    { bg: "#111827", bd: "#ef4444", fg: "#fff", kw: "#fde047" },
    { bg: "#2e1065", bd: "#facc15", fg: "#fff", kw: "#facc15" },
  ][b];
  const card = (show: boolean, at: number, big: string, small: string, src: string, top = 170) => show && tq >= at ? <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", fontFamily: KID_FONT, fontWeight: 700 }}>
    <div style={{ transform: `scale(${ease((tq - at) / 0.22, 2.2)}) rotate(-2deg)`, padding: "10px 40px 16px", background: CAP.bg, color: CAP.fg, border: `8px solid ${CAP.bd}`, borderRadius: 24, textAlign: "center", maxWidth: 900, boxShadow: "8px 8px 0 #000" }}>
      <div style={{ fontSize: 74, lineHeight: 1.05, color: CAP.kw }}>{big}</div><div style={{ fontSize: 36 }}>{small}</div><div style={{ fontSize: 26, opacity: 0.75 }}>source: {src}</div></div></div> : null;

  // ---------------- audio ----------------
  const musicVol = (f: number) => { const tt = f / FPS; const talking = WORDS.some((w) => tt >= w.start - 0.1 && tt <= w.end + 0.15); return tt >= 54.8 ? 0 : tt >= 10 && tt < 20 ? (talking ? 0.12 : 0.22) : talking ? 0.2 : 0.42; };
  const sfx: [string, number, number, number?][] = [
    ["sfx/horn.wav", 0.0, 0.45], ["whoosh.wav", 0.3, 0.4], ["sfx/crowd.wav", 0.2, 0.3, 150], ["sfx/chime.wav", S("h_inch") + 0.7, 0.45], ["brand/rimshot.wav", E("b_brains") + 0.05, 0.5], ["whoosh.wav", T.funnel, 0.4],
    ["sfx/chime.wav", S("h_glowy") + 0.8, 0.45], ["brand/impact.wav", T.pling, 0.5], ["sfx/crowd.wav", T.pling + 0.1, 0.3, 100],
    ["sfx/chime.wav", S("h_wooden") + 0.6, 0.45], ["sfx/boing.wav", 27.8, 0.4], ["sfx/crickets.wav", E("b_slow"), 0.3, 60],
    ["sfx/crack.wav", T.zamIn, 0.6], ["brand/impact.wav", T.zamIn + 0.05, 0.6], ["sfx/scrape.wav", T.zamIn + 0.2, 0.4, 90], ["sfx/honk.wav", E("z_now"), 0.5], ["whoosh.wav", T.zamGo, 0.5],
    ["sfx/shutter.mp3", T.freeze, 0.6], ["sfx/tape_rip.wav", T.replay - 0.2, 0.4], ...SAVE_T.map((s) => ["brand/impact.wav", s, 0.55] as [string, number, number]), ...SAVE_T.map((s) => ["pop.wav", s + 0.05, 0.4] as [string, number, number]), ["sfx/crowd.wav", SAVE_T[3] + 0.3, 0.4, 150],
    ["brand/riser.wav", 49.6, 0.3, 60], ["brand/impact.wav", T.nobody, 0.6], ["sfx/crickets.wav", T.nobody + 0.3, 0.3, 60], ["brand/rimshot.wav", E("b_goalies") + 0.05, 0.5], ["sfx/boing.wav", T.jump, 0.45], ["whoosh.wav", T.whoosh, 0.5],
    ["sfx/beep.mp3", 56.3, 0.5], ["sfx/beep.mp3", 57.0, 0.5],
    ["whoosh.wav", 9.85, 0.4], ["sfx/beep.mp3", 19.9, 0.3], ["whoosh.wav", 29.85, 0.4], ["sfx/vhs.wav", 39.85, 0.4, 40], ["brand/ding.wav", 49.9, 0.45],
  ];

  return (
    <AbsoluteFill style={{ background: "#0b0620", overflow: "hidden" }}>
      {Object.keys(PLACE).filter((id) => id !== "b_save").map((id) => <Sequence key={id} from={Math.round(PLACE[id] * FPS)}><Audio src={staticFile("ep/puck-race-1.mp3")} startFrom={Math.max(0, Math.round((SRC[id][0] - 0.03) * FPS))} endAt={Math.round((SRC[id][1] + 0.08) * FPS)} /></Sequence>)}
      {SAVE_W.map((w, i) => <Sequence key={`sv${i}`} from={Math.round(SAVE_T[i] * FPS)}><Audio src={staticFile("ep/puck-race-1.mp3")} startFrom={Math.round((w.start - 0.03) * FPS)} endAt={Math.round((w.end + 0.06) * FPS)} /></Sequence>)}
      <Audio src={staticFile("music_puck_race_1.mp3")} volume={musicVol} />
      <Audio src={staticFile("sfx/puck_race_1_plinko.wav")} volume={0.55} />
      {sfx.map(([f, at, v, d], i) => <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={d ?? 90}><Audio src={staticFile(f)} volume={v} /></Sequence>)}

      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <RaceDefs />
        <g transform={camT}>{scene}{racers.map(drawRacer)}{extra}</g>
      </svg>

      {b === 4 && <>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 110, background: "#000" }} /><div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 110, background: "#000" }} />
        <div style={{ position: "absolute", top: 160, left: 0, right: 0 }}><SplitFlap text="PHOTO FINISH" age={tq - T.freeze} size={62} /></div>
        {slow && <div style={{ position: "absolute", top: 300, left: -30, padding: "8px 70px", background: "#ef4444", color: "#fff", fontFamily: KID_FONT, fontWeight: 700, fontSize: 60, transform: "rotate(-6deg)", boxShadow: "6px 6px 0 #000", letterSpacing: 6 }}>◀◀ REPLAY · SLOW-MO</div>}
        {!slow && <div style={{ position: "absolute", inset: 0, background: "#ffffff", opacity: tq - T.freeze < 0.15 ? 0.8 : 0 }} />}
        {slow && <div style={{ position: "absolute", top: 1440, right: 190, fontFamily: "monospace", fontWeight: 900, fontSize: 36, color: "#fde047" }}>x0.25</div>}
      </>}
      {b === 0 && !tail && <PickYourRacer age={tq - 0.35} out={tq - 3.0} />}
      {b === 3 && tq >= 36.4 && tq < 39.5 && <div style={{ position: "absolute", top: 180, left: 0, right: 0, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700 }}><span style={{ display: "inline-block", padding: "10px 30px", background: "#ef4444", color: "#fff", borderRadius: 16, fontSize: 52, boxShadow: "6px 6px 0 #000", transform: `scale(${ease((tq - 36.4) / 0.2, 2)})` }}>👆 FOLLOW FOR RACE #2!</span></div>}

      {card(b === 0 && !tail && tq < 6.4, S("h_inch") + 0.6, "1 INCH × 3 INCHES", "a real NHL puck · 5.5–6 oz", "NHL rulebook / IIHF")}
      {card(b === 1 && tq < 14.9, S("h_glowy") + 0.8, "1996 · GLOW PUCK", "it glowed on TV · NHL All-Star Game", "NHL.com / theScore")}
      {card(b === 2 && tq < 27.2, S("h_wooden") + 0.6, "1875 · WOODEN PUCK", "first indoor game · Montreal", "McGill / History.com")}

      {b !== 5 && <Booth t={tq} talk={spk === "helmy" || (spk === "biscuit" && b !== 4) ? spk : null} open={spk === "helmy" ? mouth("helmy") : mouth("biscuit")} empty={b === 4 ? "biscuit" : undefined} />}

      {chunk && <div style={{ position: "absolute", top: 1560, left: 60, right: 170, textAlign: "center" }}>
        <span style={{ display: "inline-block", padding: "12px 28px", background: CAP.bg, border: `6px solid ${CAP.bd}`, borderRadius: 18, fontFamily: KID_FONT, fontWeight: 700, fontSize: 76, lineHeight: 1.1, color: CAP.fg, letterSpacing: 2, boxShadow: "6px 6px 0 #000", transform: `scale(${t - chunk[0].start < 0.08 ? 0.9 + (t - chunk[0].start) * 1.25 : 1})` }}>
          {chunk.map((w, k) => <span key={k} style={{ color: w.keyword ? CAP.kw : undefined }}>{(k ? " " : "") + w.display.replace(/^…/, "").toUpperCase()}</span>)}</span></div>}

      {trans}
      <div style={{ position: "absolute", top: 60, left: 50, padding: "6px 16px", border: "4px solid #fde047", borderRadius: 12, fontFamily: KID_FONT, fontWeight: 700, fontSize: 30, color: "#fde047", background: "#0b0620cc", letterSpacing: 2 }}>ZAM · PUCK RACE #1</div>
    </AbsoluteFill>
  );
};
