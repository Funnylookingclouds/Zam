// "The Puck-O-Matic 1000" – ~49 s 1930s retro special. Fact: Finland is called the "goalie factory"; three Finnish
// goalies have won the Vezina Trophy (Kiprusoff 2005-06, Rask 2013-14, Rinne 2017-18 – NHL.com). Gag (cartoon
// invention, labelled as such): coach Clubby's giant puck cannon fires 1000 pucks at Biscuit, who saves everything
// (even while sipping coffee and reading the paper). Sepia world with three colour elements: the LED save counter,
// Pucky (the only coloured puck – he sneaks into the hopper) and the red goal light. Pucky = shot 1000 = the one goal.
// Callback ending: "Again. Another thousand." – "Oops… I fell." (Biscuit lies across the goal line and snores).
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import WORDS_RAW from "../data/puck_o_matic_words.json";
import { KID_FONT, RetroCtx, useKidFont } from "../heads/Heads";
import { DRAW, Mood, mouthOpen } from "../mascots/Gang";
import { W, clamp, ease } from "./heads_cupday";
import { FilmOverlay, RetroDefs } from "./retro_sheet";
import { Octo, Word } from "./retro_puckyday";
import { Rink } from "./retro_oops_fell";

const FPS = 60, BEAT = 60 / 130;
const INK = "#1f1810";
const RAW = WORDS_RAW as W[];
const PLACE: Record<string, number> = {
  h_factory: 0.3, c_this: 3.6, b_ohno: 7.25, c_fire: 8.6, h_500: 15.0, b_boring: 19.1, z_more: 23.2,
  h_999: 29.0, p_hi: 32.0, b_pucky: 33.1, p_goal: 36.0, b_polite: 37.7, c_again: 39.5, b_fell: 41.8,
};
const SRC: Record<string, [number, number]> = {};
RAW.forEach((w) => { const s = SRC[w.segment]; SRC[w.segment] = s ? [s[0], w.end] : [w.start, w.end]; });
const WORDS: W[] = RAW.map((w) => { const d = PLACE[w.segment] - SRC[w.segment][0]; return { ...w, start: w.start + d, end: w.end + d }; });
const S = (id: string) => PLACE[id];
const E = (id: string) => PLACE[id] + SRC[id][1] - SRC[id][0];
const wIn = (id: string, d: string) => WORDS.find((w) => w.segment === id && w.display.toLowerCase().replace(/[^a-z0-9']/g, "").startsWith(d))!.start;
const T = {
  reveal: wIn("c_this", "this"), fire: S("c_fire") + 0.25, coffee: E("h_500") + 0.05, news: E("b_boring") + 0.05, B: 21.0,
  zamIn: 22.6, dump: E("z_more") + 0.1, C: 25.2, freeze: 28.65, barrel: E("h_999") + 0.05,
  slow0: E("b_pucky") + 0.1, goal: 35.6, spinUp: E("c_again") - 0.4, lie: E("b_fell") + 0.05, D: 43.0,
};
const FOLLOW = 46.8, END = 49.3;
export const RETRO_PUCK_O_MATIC_FRAMES = Math.round(END * FPS);
type Who = "clubby" | "helmy" | "pucky" | "biscuit" | "zam";
const CODE: Record<string, Who> = { c: "clubby", h: "helmy", p: "pucky", b: "biscuit", z: "zam" };
const rnd = (k: number) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const SEGWORDS: Record<string, W[]> = {};
WORDS.forEach((w) => { (SEGWORDS[w.segment] ??= []).push(w); });
const CHUNKS: W[][] = (() => {
  const out: W[][] = []; let cur: W[] = [];
  WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (cur.length === 3 || /[.?!,:…]$/.test(w.display) || !n || n.segment !== w.segment) { out.push(cur); cur = []; } });
  return out;
})();
const hopOnBeat = (t: number, h: number) => Math.abs(Math.sin(Math.PI * t / BEAT)) * h;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const LED = "#3dff8a", RED = "#ff3b30";

// ---------------- geometry ----------------
const MX = 820, MY = 1260;              // machine centre
const MUZ: [number, number] = [575, 1240]; // muzzle
const BX = 300, BY = 1250;              // Biscuit
const NX = 210, NY = 1350;              // net bottom centre
const PILE_Y = 1455;

// ---------------- shot schedule ----------------
type Shot = { tl: number; i: number; ty: number; kind: "save" | "cup" | "news" | "sleep" };
const FLIGHT = 0.2;
const SHOTS: Shot[] = (() => {
  const win: [number, number, number, number, Shot["kind"]][] = [
    [T.fire, 15.0, 0.26, 0.11, "save"], [15.0, T.coffee, 0.14, 0.14, "save"], [T.coffee, T.news - 0.1, 0.34, 0.34, "cup"],
    [T.news, T.B, 0.28, 0.28, "news"], [T.B, T.zamIn + 0.2, 0.12, 0.12, "save"], [T.zamIn + 0.2, T.C, 0.32, 0.32, "save"],
    [T.C, T.freeze - 0.05, 0.12, 0.07, "save"], [T.D, FOLLOW - 0.3, 0.24, 0.24, "sleep"],
  ];
  const out: Shot[] = []; let i = 0;
  win.forEach(([a, b, d0, d1, kind]) => { let t = a; while (t < b) { out.push({ tl: t, i, ty: kind === "sleep" ? 1300 : kind === "news" ? 1170 + rnd(i) * 80 : 1110 + rnd(i * 1.7) * 240, kind }); i++; t += lerp(d0, d1, (t - a) / (b - a)); } });
  return out;
})();
const counter = (t: number) => {
  if (t < T.fire) return 0;
  if (t < 15.0) return Math.round(500 * Math.pow((t - T.fire) / (15.0 - T.fire), 1.6));
  if (t < T.zamIn) return Math.round(lerp(500, 800, (t - 15.0) / (T.zamIn - 15.0)));
  if (t < T.C) return Math.round(lerp(800, 830, (t - T.zamIn) / (T.C - T.zamIn)));
  if (t < T.freeze) return Math.round(lerp(830, 999, Math.pow((t - T.C) / (T.freeze - T.C), 0.8)));
  if (t < T.D) return 999;
  return Math.round(lerp(0, 64, clamp((t - T.D) / (FOLLOW - T.D))));
};

// ---------------- props ----------------
const Net: React.FC<{ t: number }> = ({ t }) => <g transform={`translate(${NX},${NY})`}>
  <path d="M-150 0 V-220 H150 V0" fill="#efe4cc" fillOpacity={0.3} stroke={INK} strokeWidth={14} />
  {Array.from({ length: 11 }).map((_, i) => <path key={i} d={`M${-140 + i * 28} -215 L${-120 + i * 24} -6`} stroke={INK} strokeWidth={3} opacity={0.5} />)}
  {Array.from({ length: 7 }).map((_, i) => <path key={`h${i}`} d={`M-146 ${-195 + i * 29} H146`} stroke={INK} strokeWidth={3} opacity={0.45} />)}
  <rect x={-34} y={-262} width={68} height={44} rx={10} fill="#5f574a" stroke={INK} strokeWidth={6} />
  <Octo x={-110} y={-40} t={t} s={0.26} />
</g>;
const Machine: React.FC<{ t: number; spin: number; puff: number; shake: number }> = ({ t, spin, puff, shake }) => <g transform={`translate(${MX + shake},${MY})`}>
  {/* hopper */}
  <path d="M60 -110 L20 -270 H200 L160 -110 Z" fill="#a89670" stroke={INK} strokeWidth={9} />
  {Array.from({ length: 6 }).map((_, i) => <ellipse key={i} cx={50 + i * 24} cy={-262 - (i % 2) * 10} rx={20} ry={9} fill="#1a1612" stroke={INK} strokeWidth={3} />)}
  {/* body */}
  <rect x={-140} y={-120} width={300} height={240} rx={26} fill="#b09a68" stroke={INK} strokeWidth={10} />
  {[-110, 130].map((x) => [-90, 90].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r={9} fill="#5f574a" stroke={INK} strokeWidth={3} />))}
  <rect x={-100} y={-76} width={220} height={58} rx={10} fill="#efe4cc" stroke={INK} strokeWidth={6} />
  <text x={10} y={-36} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={30} fill={INK}>PUCK-O-MATIC 1000</text>
  <text x={10} y={20} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={20} fill="#3a342b">*cartoon invention</text>
  {/* gauges + crank */}
  {[-60, 60].map((x, i) => <g key={x} transform={`translate(${x},68)`}><circle r={34} fill="#efe4cc" stroke={INK} strokeWidth={6} /><path d={`M0 0 L${Math.cos(-2.4 + spin * 0.02 + i + Math.sin(t * 9) * 0.2) * 26} ${Math.sin(-2.4 + spin * 0.02 + i) * 26}`} stroke={INK} strokeWidth={6} strokeLinecap="round" /></g>)}
  <g transform={`translate(160,0) rotate(${spin * 3})`}><path d="M0 0 L50 0 L50 40" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" /></g>
  {/* pipes + steam */}
  <path d="M-60 -120 V-200 Q-60 -230 -30 -230" stroke={INK} strokeWidth={26} fill="none" /><path d="M-60 -120 V-200 Q-60 -230 -30 -230" stroke="#a89670" strokeWidth={14} fill="none" />
  {Array.from({ length: 3 }).map((_, i) => { const a = (t * 0.8 + i / 3) % 1; return <circle key={i} cx={-30 + a * 40} cy={-240 - a * 160} r={20 + a * 40} fill="#fbf7ee" stroke={INK} strokeWidth={4} opacity={0.9 - a * 0.9} />; })}
  {/* wheels */}
  {[-90, 110].map((x) => <g key={x} transform={`translate(${x},130) rotate(${spin})`}><circle r={44} fill="#5f574a" stroke={INK} strokeWidth={8} /><path d="M-40 0 H40 M0 -40 V40" stroke={INK} strokeWidth={6} /></g>)}
  {/* gatling barrels (pointing left) */}
  <rect x={-200} y={-50} width={70} height={84} rx={12} fill="#8f7f5e" stroke={INK} strokeWidth={8} />
  {Array.from({ length: 6 }).map((_, i) => { const a = (spin * 6 + i * 60) * Math.PI / 180; const dy = Math.sin(a) * 26, z = Math.cos(a); return <rect key={i} x={-250} y={-20 + dy - 9} width={60} height={18} rx={8} fill={z > 0 ? "#a89670" : "#6d6250"} stroke={INK} strokeWidth={5} />; })}
  <circle cx={-252} cy={-20} r={34} fill="none" stroke={INK} strokeWidth={9} />
  {puff > 0 && <g opacity={puff}>{[0, 1, 2].map((i) => <circle key={i} cx={-290 - i * 30} cy={-20 + (i - 1) * 22} r={30 - i * 6} fill="#fbf7ee" stroke={INK} strokeWidth={4} />)}</g>}
</g>;
const PuckDot: React.FC<{ x: number; y: number; r?: number; a?: number }> = ({ x, y, r = 1, a = 0 }) => <g transform={`translate(${x},${y}) rotate(${a}) scale(${r})`}>
  <ellipse cx={0} cy={8} rx={36} ry={14} fill="#111" stroke={INK} strokeWidth={4} /><rect x={-36} y={-10} width={72} height={18} fill="#1c1c1c" /><ellipse cx={0} cy={-10} rx={36} ry={14} fill="#2b2b2b" stroke={INK} strokeWidth={4} /></g>;
const Card: React.FC<{ top: number; age: number; big: string; small: string; src?: string; rot?: number }> = ({ top, age, big, small, src, rot = 3 }) => age < 0 ? null : (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", fontFamily: KID_FONT, fontWeight: 700 }}>
    <div style={{ transform: `scale(${ease(age / 0.22, 2.2)}) rotate(${rot}deg)`, padding: "10px 40px 16px", background: "#1a130b", color: "#efe4cc", border: "8px solid #efe4cc", borderRadius: 24, textAlign: "center", maxWidth: 920 }}>
      <div style={{ fontSize: 64, lineHeight: 1.05, color: "#f5c542" }}>{big}</div>
      <div style={{ fontSize: 36, letterSpacing: 1 }}>{small}</div>
      {src && <div style={{ fontSize: 26, color: "#bfae8a" }}>source: {src}</div>}</div></div>
);

type CamShot = { from: number; cam: [number, number, number] };
const CAMS: CamShot[] = [
  { from: 0, cam: [540, 1230, 1.15] },
  { from: S("c_this") - 0.1, cam: [640, 1250, 1.3] },
  { from: T.reveal - 0.05, cam: [700, 1180, 1.15] },
  { from: S("b_ohno") - 0.1, cam: [310, 1250, 1.7] },
  { from: S("c_fire") - 0.1, cam: [720, 1110, 1.5] },
  { from: T.fire - 0.05, cam: [470, 1230, 1.05] },
  { from: S("h_500") - 0.1, cam: [420, 1270, 1.3] },
  { from: T.coffee, cam: [320, 1230, 1.6] },
  { from: T.B, cam: [470, 1230, 1.05] },
  { from: T.zamIn, cam: [760, 1260, 1.2] },
  { from: T.C, cam: [470, 1230, 1.05] },
  { from: T.C + 1.7, cam: [430, 1240, 1.25] },
  { from: S("h_999") - 0.1, cam: [560, 1270, 1.3] },
  { from: T.barrel, cam: [600, 1240, 2.0] },
  { from: S("b_pucky") - 0.1, cam: [320, 1250, 1.7] },
  { from: T.slow0, cam: [420, 1240, 1.35] },
  { from: T.goal, cam: [250, 1210, 1.5] },
  { from: S("b_polite") - 0.1, cam: [320, 1250, 1.7] },
  { from: S("c_again") - 0.1, cam: [720, 1110, 1.5] },
  { from: S("b_fell") - 0.1, cam: [340, 1270, 1.4] },
  { from: T.D, cam: [470, 1230, 1.05] },
  { from: FOLLOW - 0.05, cam: [540, 1240, 1.1] },
];
type Cast = { key: string; who: Who; x: number; y: number; s?: number; mood?: Mood; flip?: boolean; rot?: number; hop?: number; sq?: number; arm?: number; color?: boolean; cap?: boolean };

export const RetroPuckOMatic: React.FC = () => {
  useKidFont();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const slowmo = t >= T.slow0 && t < T.goal;
  const tq = slowmo ? Math.floor(t * 6) / 6 : Math.floor(t * 12) / 12;
  const ffr = Math.floor(t * 12);
  const cur = WORDS.find((w) => t >= w.start - 0.04 && t <= w.end + 0.12);
  const spk = cur ? CODE[cur.segment[0]] : null;
  const segId = cur?.segment ?? null;
  const mouth = (who: string) => (spk === who && segId ? mouthOpen(SEGWORDS[segId], tq) : 0);
  const outro = tq >= FOLLOW;

  const ci = CAMS.reduce((k, s, i) => (tq >= s.from ? i : k), 0);
  const [sx, sy, sz] = CAMS[ci].cam;
  const cz = sz, cx = Math.min(Math.max(sx, 540 / cz), 1080 - 540 / cz), cy = Math.min(Math.max(sy, 960 / cz), 1920 - 960 / cz);
  const jx = (rnd(ffr) - 0.5) * 6, jy = (rnd(ffr + 99) - 0.5) * 8;
  const firing = SHOTS.some((s) => tq >= s.tl && tq < s.tl + 0.08);
  const slam = (at: number) => tq >= at && tq < at + 0.3;
  const shake = slam(T.reveal) || slam(T.goal) || slam(T.dump + 0.5) ? (rnd(ffr * 5) - 0.5) * 40 : firing && cz < 1.2 ? (rnd(ffr * 5) - 0.5) * 10 : 0;
  const cam = `translate(${540 - cx * cz + jx + shake}, ${960 - cy * cz + jy}) scale(${cz})`;

  // machine state
  const spinning = (tq >= T.fire - 0.3 && tq < T.freeze) || (tq >= T.spinUp && tq < FOLLOW);
  const spin = spinning ? tq * (tq >= T.C && tq < T.freeze ? 900 : 520) : 0;
  const lastShot = SHOTS.filter((s) => s.tl <= tq).pop();
  const puff = lastShot && tq - lastShot.tl < 0.12 ? 1 - (tq - lastShot.tl) / 0.12 : 0;
  const curtainY = tq < T.reveal ? 0 : ease(clamp((tq - T.reveal) / 0.3), 0) * 700;

  // active pucks
  const live = SHOTS.filter((s) => tq >= s.tl && tq < s.tl + FLIGHT + 0.85);
  const hitX = (s: Shot) => s.kind === "news" ? 400 : s.kind === "sleep" ? 330 + rnd(s.i) * 120 : 360;
  const puckPos = (s: Shot) => {
    const a = tq - s.tl;
    if (a < FLIGHT) { const k = a / FLIGHT; return { x: lerp(MUZ[0], hitX(s), k), y: lerp(MUZ[1], s.ty, k), r: 0.9, rot: 0 }; }
    const b = a - FLIGHT, vx = s.kind === "sleep" ? (rnd(s.i * 3) - 0.3) * 500 : (rnd(s.i * 3) - 0.45) * 700, vy = s.kind === "sleep" ? 1100 : 300 + rnd(s.i * 5) * 600;
    return { x: hitX(s) + vx * b, y: Math.min(PILE_Y, s.ty - vy * b + 1900 * b * b), r: 0.9, rot: b * 900 };
  };
  // Biscuit reacts to the nearest hit
  const near = SHOTS.filter((s) => s.kind !== "sleep" && Math.abs(tq - (s.tl + FLIGHT)) < 0.14).sort((a, b) => Math.abs(tq - a.tl - FLIGHT) - Math.abs(tq - b.tl - FLIGHT))[0];
  const env = near ? 1 - Math.abs(tq - near.tl - FLIGHT) / 0.14 : 0;

  // ---------------- cast ----------------
  let b: Cast = { key: "b", who: "biscuit", x: BX, y: BY, s: 0.95, mood: "talk" };
  if (tq < S("b_ohno")) b = { ...b, mood: tq >= T.reveal ? "shock" : "smug" };
  else if (tq < T.fire) b = { ...b, mood: tq >= S("c_fire") ? "scared" : "sweat", x: BX + (rnd(ffr * 9) - 0.5) * 8 };
  else if (tq < T.freeze && near && near.kind === "save") b = { ...b, y: BY + (near.ty - 1230) * 0.55 * env, x: BX + 20 * env, rot: (near.i % 2 ? 14 : -14) * env, arm: near.ty < 1200 ? 85 : -30, sq: 0.12 * env, mood: tq < 15 ? "determined" : tq >= T.C ? "angry" : "smug" };
  else if (tq < T.freeze) b = { ...b, mood: tq >= T.coffee && tq < T.B ? (tq >= S("b_boring") ? "grumpy" : "tired") : tq >= T.C ? "angry" : "determined", arm: tq >= T.coffee && tq < T.news ? 40 : undefined };
  else if (tq < T.goal) b = { ...b, mood: tq >= S("b_pucky") ? "love" : tq >= S("p_hi") ? "wow" : "determined", arm: tq >= S("b_pucky") ? 90 + Math.sin(tq * 18) * 20 : undefined };
  else if (tq < T.lie) { const k = ease(clamp((tq - T.goal - 0.2) / 0.3), 1.3); const back = clamp((tq - (T.lie - 0.35)) / 0.35); b = { ...b, x: lerp(BX, 450, k * (1 - back)), mood: tq >= S("c_again") ? "shock" : tq >= S("b_polite") ? "smug" : "shock", flip: tq < T.lie - 0.35 }; }
  else if (tq < FOLLOW) { const k = ease(clamp((tq - T.lie) / 0.3), 0); b = { ...b, rot: -90 * k, y: BY + 95 * k, x: BX - 30 * k, mood: k < 1 ? "dizzy" : "sleep", sq: tq >= T.D ? Math.sin(tq * 3) * 0.03 : 0 }; }
  else b = { ...b, mood: "laugh", hop: hopOnBeat(t, 90) };

  let c: Cast = { key: "c", who: "clubby", x: 560, y: 1330, s: 0.85, mood: "talk", cap: true };
  if (tq >= T.reveal) { const k = clamp((tq - T.reveal - 0.1) / 0.4); c = { ...c, x: lerp(560, 720, k), y: lerp(1330, 1010, k) - Math.sin(k * Math.PI) * 220, s: lerp(0.85, 0.7, k), mood: tq >= T.freeze && tq < S("c_again") ? (tq >= T.goal ? "shock" : "wow") : tq >= S("c_fire") ? "determined" : "proud", arm: tq >= S("c_fire") && tq < T.fire + 0.5 ? 90 : 30 };
    if (spinning) c.rot = Math.sin(tq * 30) * 4; }
  if (outro) c = { ...c, mood: "laugh", hop: hopOnBeat(t + BEAT / 2, 60) };

  const hOn = (id: string) => tq >= S(id) - 0.35 && tq < E(id) + 0.35;
  const hPop = (id: string) => { const kin = clamp((tq - S(id) + 0.35) / 0.3), kout = clamp((tq - E(id)) / 0.3); return ease(kin, 1.5) * (1 - kout); };
  const helmy: Cast | null = hOn("h_factory") ? { key: "h", who: "helmy", x: 560, y: 1330 + 500 * (1 - hPop("h_factory")), s: 0.9, mood: "starry" }
    : hOn("h_500") ? { key: "h", who: "helmy", x: 640, y: 1430 + 420 * (1 - hPop("h_500")), s: 0.6, mood: "wow" }
    : hOn("h_999") ? { key: "h", who: "helmy", x: 640, y: 1430 + 420 * (1 - hPop("h_999")), s: 0.6, mood: "shock" }
    : outro ? { key: "h", who: "helmy", x: 640, y: 1440, s: 0.6, mood: "laugh", hop: hopOnBeat(t + 0.2, 60) } : null;
  const zk = clamp((tq - T.zamIn) / 0.6);
  const zam: Cast | null = tq >= T.zamIn && tq < T.C + 0.8 ? { key: "z", who: "zam", x: tq < T.dump + 0.6 ? lerp(1350, 1000, ease(zk, 1.2)) : lerp(1000, 1400, clamp((tq - T.dump - 0.6) / 0.6)), y: 1470, s: 0.7, mood: "laugh", rot: tq >= T.dump && tq < T.dump + 0.5 ? -18 : 0, flip: true }
    : outro ? { key: "z", who: "zam", x: 930, y: 1480, s: 0.65, mood: "laugh", flip: true, hop: hopOnBeat(t + 0.3, 50) } : null;

  // Pucky (colour)
  const pDump = clamp((tq - T.dump) / 0.55);
  let p: Cast | null = null;
  if (tq >= T.dump && tq < T.freeze + 0.1) p = { key: "p", who: "pucky", x: lerp(980, 920, pDump), y: lerp(1420, 1000, pDump) - Math.sin(pDump * Math.PI) * 220, s: 0.32, mood: pDump < 1 ? "wow" : "smug", rot: pDump < 1 ? pDump * 540 : Math.sin(tq * 6) * 10, color: true };
  else if (tq >= T.barrel + 0.35 && tq < T.slow0) { const k = clamp((tq - T.barrel - 0.35) / 0.3); p = { key: "p", who: "pucky", x: lerp(MUZ[0] + 20, MUZ[0] - 50, ease(k, 1.6)), y: MUZ[1] - 10, s: 0.42 * k + 0.05, mood: tq >= S("b_pucky") ? "wink" : "laugh", arm: tq >= S("p_hi") ? 90 + Math.sin(tq * 18) * 25 : 20, color: true }; }
  else if (tq >= T.slow0 && tq < T.goal) { const k = (tq - T.slow0) / (T.goal - T.slow0); p = { key: "p", who: "pucky", x: lerp(MUZ[0] - 50, NX + 10, k), y: lerp(MUZ[1] - 10, NY - 80, k) - Math.sin(k * Math.PI) * 60, s: 0.45, mood: "wink", rot: k * 360, color: true }; }
  else if (tq >= T.goal && tq < T.lie - 0.3) p = { key: "p", who: "pucky", x: NX + 10, y: NY - 80, s: 0.45, mood: tq >= S("b_polite") ? "smug" : "laugh", hop: tq < E("p_goal") + 0.3 ? hopOnBeat(t, 60) : 0, arm: 80 + Math.sin(tq * 14) * 30, color: true };
  else if (outro) p = { key: "p", who: "pucky", x: 470, y: 1400, s: 0.6, mood: "laugh", hop: hopOnBeat(t, 120), color: true };

  const sepiaCast: Cast[] = [c, ...(helmy ? [helmy] : []), b, ...(zam ? [zam] : [])];
  const tf = (q: Cast) => {
    const talk = spk === q.who, open = mouth(q.who);
    const bounce = talk && !q.hop ? Math.abs(Math.sin(tq * 14)) * 10 : 0;
    const sq = q.sq ?? (talk ? open * 0.08 : 0);
    const s = (q.s ?? 1) * 1.55;
    return { open, talk, s, str: `translate(${q.x},${q.y - bounce - (q.hop ?? 0)}) rotate(${q.rot ?? 0}) scale(${s * (q.flip ? -1 : 1) * (1 + sq)},${s * (1 - sq)})` };
  };
  const draw = (q: Cast) => {
    const Dr = DRAW[q.who];
    const { open, talk, s, str } = tf(q);
    const arm = q.arm !== undefined ? q.arm + (talk ? Math.sin(tq * 16) * 14 : 0) : talk ? Math.sin(tq * 16) * 26 : Math.sin(tq * 4 + q.x) * 8;
    return <g key={q.key}>
      {q.y > 1150 && <ellipse cx={q.x} cy={q.y + 140 * s * 0.8} rx={110 * s * 0.8} ry={14 * s * 0.6} fill={INK} opacity={0.28} />}
      <g transform={str}>
        <Dr p={{ open, blink: (ffr + Math.round(q.x)) % 37 === 0, look: spk && spk !== q.who ? 10 : 0, arm, mood: q.mood ?? "talk", t: tq }} />
        {q.cap && <g transform="translate(0,-142)"><path d="M-44 0 Q-44 -46 0 -46 Q44 -46 44 0 Z" fill="#5f574a" stroke={INK} strokeWidth={5} /><path d="M-44 0 H70 Q76 8 64 10 H-44 Z" fill="#3a342b" stroke={INK} strokeWidth={5} /></g>}
      </g>
    </g>;
  };
  // pile (grows with the counter)
  const pileK = clamp(counter(Math.min(tq, T.freeze)) / 999) * (tq >= T.D ? 1 : 1);
  const pile = pileK > 0.01 && <g>
    {Array.from({ length: Math.round(60 * pileK) }).map((_, i) => { const a = rnd(i * 7) * Math.PI; const rr = Math.sqrt(rnd(i * 11)); return <PuckDot key={i} x={420 + Math.cos(a) * 260 * rr * (0.5 + pileK * 0.5)} y={PILE_Y + 20 - Math.sin(a) * 120 * rr * pileK} r={0.75} a={(rnd(i) - 0.5) * 60} />; })}
    {pileK > 0.3 && <Octo x={420} y={PILE_Y - 120 * pileK - 10} t={tq} s={0.3} />}
  </g>;
  const cup = tq >= T.coffee && tq < T.B && <g transform={`translate(${BX + 140},${BY - 30 + Math.sin(tq * 4) * 6})`}>
    <path d="M-30 -30 H30 L24 34 H-24 Z" fill="#fbf7ee" stroke={INK} strokeWidth={6} /><path d="M30 -16 q26 4 20 26 q-6 14 -24 10" fill="none" stroke={INK} strokeWidth={6} />
    {[0, 1].map((i) => <path key={i} d={`M${-10 + i * 18} -40 q-10 -20 0 -40 q10 -20 0 -40`} fill="none" stroke={INK} strokeWidth={4} opacity={0.4 + 0.3 * Math.sin(tq * 6 + i)} transform={`translate(0,${-((tq * 30) % 20)})`} />)}
    <text x={0} y={18} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={18} fill={INK}>KAHVI</text></g>;
  const paper = tq >= T.news && tq < T.B && <g transform={`translate(${BX + 110},${BY - 40}) rotate(-4)`}>
    <rect x={-120} y={-90} width={240} height={170} fill="#efe4cc" stroke={INK} strokeWidth={6} />
    <text x={0} y={-50} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={30} fill={INK}>DAILY PUCK</text>
    {Array.from({ length: 5 }).map((_, i) => <path key={i} d={`M-100 ${-20 + i * 20} H${60 + (i % 2) * 40}`} stroke={INK} strokeWidth={5} opacity={0.6} />)}</g>;
  const zzz = tq >= T.lie + 0.4 && tq < FOLLOW && Array.from({ length: 3 }).map((_, i) => { const a = (t * 0.6 + i / 3) % 1; return <text key={i} x={BX + 20 + a * 90} y={BY - 20 - a * 180} fontFamily={KID_FONT} fontWeight={700} fontSize={44 + a * 30} fill="#efe4cc" stroke={INK} strokeWidth={8} paintOrder="stroke" opacity={1 - a}>Z</text>; });
  const goalOn = tq >= T.goal && tq < S("c_again");

  const chunk = CHUNKS.find((q, k) => t >= q[0].start - 0.04 && t < (CHUNKS[k + 1]?.[0].start ?? 99) - 0.04 && t <= q[q.length - 1].end + 0.4);
  const flick = 0.05 + rnd(ffr * 3) * 0.08;
  const iris = interpolate(tq, [END - 0.55, END - 0.1], [1400, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const musicVol = (f: number) => { const tt = f / FPS; return tt < 0.4 ? 0.6 : tt >= T.freeze && tt < T.goal ? (tt < T.slow0 ? 0 : 0.08) : tt >= T.fire && tt < T.freeze ? 0.32 : tt < FOLLOW ? 0.22 : 0.7; };
  const counterVal = counter(tq);
  const showCounter = tq >= S("c_fire") && tq < FOLLOW;
  const sfx: [string, number, number, number?][] = [
    ["sfx/scratch.wav", T.reveal - 0.05, 0.3, 30], ["brand/impact.wav", T.reveal + 0.05, 0.6], ["sfx/chime.wav", T.reveal + 0.15, 0.5], ["sfx/hiss.wav", T.reveal + 0.3, 0.3, 60],
    ["sfx/chime.wav", S("h_factory") + 0.9, 0.45], ["sfx/horn.wav", S("c_fire") + 0.1, 0.25, 40],
    ["sfx/crowd.wav", 15.05, 0.3, 120], ["sfx/scrape.wav", T.zamIn, 0.4], ["sfx/boing.wav", T.dump + 0.1, 0.4], ["pop.wav", T.dump + 0.55, 0.5],
    ["brand/impact.wav", T.freeze, 0.5], ["sfx/crickets.wav", T.freeze + 0.2, 0.35, 140], ["brand/riser.wav", T.barrel, 0.35, 50], ["pop.wav", T.barrel + 0.35, 0.5],
    ["whoosh.wav", T.slow0, 0.35], ["sfx/horn.wav", T.goal, 0.55, 160], ["sfx/crowd.wav", T.goal + 0.1, 0.45, 160], ["brand/rimshot.wav", E("b_polite") + 0.05, 0.5],
    ["sfx/hiss.wav", T.spinUp, 0.3, 60], ["brand/impact.wav", T.lie + 0.3, 0.55], ["sfx/snore.wav", T.lie + 0.5, 0.35, 220], ["brand/rimshot.wav", T.lie + 0.5, 0.45],
  ];
  const shotSfx = SHOTS.flatMap((s, k) => [["sfx/tick.wav", s.tl, 0.35] as [string, number, number], ...(s.kind === "sleep" ? [["sfx/boing.wav", s.tl + FLIGHT, 0.3] as [string, number, number]] : k % 2 === 0 ? [["pop.wav", s.tl + FLIGHT, 0.22] as [string, number, number]] : [])]);
  const saveWords: [number, string][] = [[T.fire + 0.6, "SAVE!"], [T.fire + 2.2, "GLOVE!"], [T.fire + 3.6, "TUSK SAVE!"], [T.fire + 5.0, "BELLY!"], [T.B + 0.6, "HEADER!"], [T.C + 0.7, "SAVE!"], [T.C + 1.9, "SAVE! SAVE!"], [T.C + 2.9, "SAAAVE!"]];

  return (
    <AbsoluteFill style={{ background: "#0b0805", overflow: "hidden" }}>
      {Object.keys(PLACE).map((id) => <Sequence key={id} from={Math.round(PLACE[id] * FPS)}><Audio src={staticFile("ep/puck_o_matic.mp3")} startFrom={Math.max(0, Math.round((SRC[id][0] - 0.03) * FPS))} endAt={Math.round((SRC[id][1] + 0.08) * FPS)} /></Sequence>)}
      <Audio src={staticFile("music_pucky_bounce_long.mp3")} volume={musicVol} />
      <Audio src={staticFile("sfx/film_crackle_long.wav")} volume={0.22} />
      {CAMS.slice(1).map((s) => <Sequence key={s.from} from={Math.round(s.from * FPS)} durationInFrames={30}><Audio src={staticFile("whoosh.wav")} volume={0.16} /></Sequence>)}
      {[...sfx.filter((x) => x[1] >= 0), ...shotSfx].map(([f, at, v, d], i) => <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={d ?? 60}><Audio src={staticFile(f)} volume={v} /></Sequence>)}

      <RetroCtx.Provider value={true}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <RetroDefs />
          <defs>
            <radialGradient id="redGlow"><stop offset="0" stopColor={RED} stopOpacity={0.75} /><stop offset="1" stopColor={RED} stopOpacity={0} /></radialGradient>
          </defs>
          <g transform={cam}>
            <g filter="url(#retroInk)">
              <Rink t={tq} shine={0} sign="FINNISH GOALIE FACTORY" />
              <Net t={tq} />
              <Machine t={tq} spin={spin} puff={puff} shake={firing ? (rnd(ffr * 13) - 0.5) * 8 : 0} />
              {/* curtain */}
              {curtainY < 690 && <g transform={`translate(0,${curtainY})`}>
                <rect x={560} y={820} width={500} height={620} fill="#8f7f5e" stroke={INK} strokeWidth={9} />
                {Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M${590 + i * 60} 830 Q${600 + i * 60 + Math.sin(tq * 3 + i) * 8} 1130 ${590 + i * 60} 1430`} stroke={INK} strokeWidth={6} fill="none" opacity={0.6} />)}
                <text x={810} y={1000} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={46} fill="#efe4cc" stroke={INK} strokeWidth={6} paintOrder="stroke">TOP SECRET</text></g>}
              {pile}
              {sepiaCast.map(draw)}
              {cup}
              {paper}
              {live.map((s) => { const q = puckPos(s); return <PuckDot key={s.i} x={q.x} y={q.y} r={q.r} a={q.rot} />; })}
              {zzz}
              {outro && <Octo x={130} y={1520} t={tq} s={0.45} />}
            </g>
            {/* ---- colour layer ---- */}
            {goalOn && <g>
              <circle cx={NX} cy={NY - 240} r={260 + Math.sin(tq * 20) * 30} fill="url(#redGlow)" />
              {[0, 1, 2, 3].map((i) => { const a = tq * 6 + i * Math.PI / 2; return <path key={i} d={`M${NX} ${NY - 240} L${NX + Math.cos(a) * 520} ${NY - 240 + Math.sin(a) * 520} L${NX + Math.cos(a + 0.25) * 520} ${NY - 240 + Math.sin(a + 0.25) * 520} Z`} fill={RED} opacity={0.22} />; })}
              <rect x={NX - 34} y={NY - 262} width={68} height={44} rx={10} fill={RED} stroke={INK} strokeWidth={6} />
            </g>}
            {p && draw(p)}
            <g filter="url(#retroInk)">
              <Word x={810} y={900} age={tq - T.reveal} text="TA-DA!" size={120} rot={-6} />
              <Word x={440} y={1050} age={tq - S("c_fire")} text="RAT-A-TAT!" size={110} rot={6} />
              {saveWords.map(([at, w], i) => <Word key={i} x={360 + (i % 2) * 120} y={1000 - (i % 3) * 40} age={tq - at} text={w} size={90} rot={i % 2 ? 7 : -7} />)}
              <Word x={900} y={900} age={tq - T.dump} text="DUMP!" size={100} rot={6} />
              <Word x={560} y={1060} age={tq - T.freeze} text="…" size={160} rot={0} />
              <Word x={300} y={1000} age={tq - T.goal} text="GOAL?!" size={130} rot={-8} />
              <Word x={420} y={1080} age={tq - T.lie - 0.3} text="PLOP!" size={120} rot={6} />
              {SHOTS.filter((s) => s.kind === "sleep" && s.i % 3 === 0).map((s) => <Word key={s.i} x={380 + rnd(s.i) * 140} y={1120} age={tq - s.tl - FLIGHT} text="BOING!" size={80} rot={rnd(s.i) > 0.5 ? 8 : -8} />)}
            </g>
          </g>
        </svg>
      </RetroCtx.Provider>

      {slowmo && <div style={{ position: "absolute", top: 330, left: 0, right: 0, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, fontSize: 70, color: "#efe4cc", letterSpacing: 10, WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill" }}>S L O W - M O</div>}

      {/* colour LED save counter */}
      {showCounter && <div style={{ position: "absolute", top: 200, left: 0, right: 0, display: "flex", justifyContent: "center", fontFamily: KID_FONT, fontWeight: 700 }}>
        <div style={{ background: "#120c06", border: "8px solid #efe4cc", borderRadius: 20, padding: "6px 30px 10px", textAlign: "center", transform: `scale(${ease((tq - S("c_fire")) / 0.2, 2) * (firing ? 1.03 : 1)})`, boxShadow: "8px 8px 0 #000" }}>
          <div style={{ fontSize: 30, letterSpacing: 6, color: "#efe4cc" }}>SAVES</div>
          <div style={{ fontFamily: "Liberation Mono, monospace", fontSize: 104, lineHeight: 1, color: LED, textShadow: `0 0 18px ${LED}, 0 0 4px ${LED}`, letterSpacing: 6 }}>
            {tq >= T.goal && tq < T.D ? <>999<span style={{ fontSize: 60, color: "#efe4cc", textShadow: "none" }}> / 1000</span></> : String(counterVal).padStart(4, "0")}</div>
          {tq >= T.goal && tq < T.D && <div style={{ fontSize: 40, color: RED, textShadow: `0 0 14px ${RED}` }}>GOALS: 1</div>}
        </div></div>}

      {chunk && !outro && <div style={{ position: "absolute", top: 1560, left: 60, right: 170, textAlign: "center" }}>
        <span style={{ display: "inline-block", padding: "12px 28px", background: "#1a130b", border: "6px solid #efe4cc", borderRadius: 18, fontFamily: KID_FONT, fontWeight: 700, fontSize: 76, lineHeight: 1.1, color: "#efe4cc", letterSpacing: 2, transform: `scale(${t - chunk[0].start < 0.08 ? 0.9 + (t - chunk[0].start) * 1.25 : 1})` }}>
          {chunk.map((w, k) => <span key={k} style={{ color: w.keyword ? "#f5c542" : undefined }}>{(k ? " " : "") + w.display.replace(/^…/, "").toUpperCase()}</span>)}</span></div>}

      {tq >= S("h_factory") + 1.1 && tq < S("c_this") + 1.2 && <Card top={230} age={tq - S("h_factory") - 1.1} big="3 FINNISH VEZINA WINNERS" small="Kiprusoff · Rask · Rinne – NHL's best-goalie award" src="NHL.com" rot={-2} />}

      {tq < S("h_factory") + 1.0 && <div style={{ position: "absolute", top: 220, left: 50, right: 50, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700 }}>
        <div style={{ display: "inline-block", padding: "14px 30px", background: "#efe4cc", color: INK, border: `8px solid ${INK}`, borderRadius: 20, fontSize: 80, lineHeight: 1.05, transform: `rotate(-2deg) scale(${ease(t / 0.2, 2)})`, boxShadow: `10px 10px 0 ${INK}` }}>1000 SHOTS.<br /><span style={{ color: "#b07d12" }}>ONE GOALIE.</span></div></div>}

      {outro && <div style={{ position: "absolute", top: 560, width: 1080, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, color: INK }}>
        <div style={{ display: "inline-block", padding: "14px 34px", background: "#efe4cc", border: `8px solid ${INK}`, borderRadius: 22, boxShadow: `10px 10px 0 ${INK}`, transform: `rotate(-2deg) scale(${ease((tq - FOLLOW) / 0.2, 2)})` }}>
          <div style={{ fontSize: 88, lineHeight: 1.05 }}>FOLLOW FOR MORE!</div>
          {tq >= FOLLOW + 0.8 && <div style={{ fontSize: 50, marginTop: 10, color: "#8a5f0a" }}>DID YOU FIND THE OCTOPUS?</div>}
        </div></div>}

      <FilmOverlay seed={ffr} />
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: flick }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs><mask id="irisPOM"><rect width={1080} height={1920} fill="#fff" /><circle cx={540} cy={1200} r={iris} fill="#000" /></mask></defs>
        <rect width={1080} height={1920} fill="#0b0805" mask="url(#irisPOM)" />
      </svg>
      <div style={{ position: "absolute", top: 60, left: 50, padding: "6px 16px", border: "4px solid #efe4cc", borderRadius: 12, fontFamily: KID_FONT, fontWeight: 700, fontSize: 30, color: "#efe4cc", background: "#1a130bcc", letterSpacing: 2 }}>ZAM · PUCK-O-MATIC 1000</div>
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: interpolate(t, [END - 0.1, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
    </AbsoluteFill>
  );
};
