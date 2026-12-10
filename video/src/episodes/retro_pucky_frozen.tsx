// "How Pucky Gets Game-Ready" – ~23 s 1930s retro sequel to "How Pucky Is Made". Foreman Clubby: "Step four: the freezer!"
// Game pucks are kept frozen so they don't bounce (NHL.com "Professor of the Puck" / The Hockey News), and since 2019
// game pucks carry a coating that is PURPLE when cold and turns clear when warm (Cronkite News / Scouting the Refs).
// Everything is sepia except frozen Pucky, who is the ONLY purple thing. Big gag: Clubby slaps him into a pinball
// ricochet around the factory; every hit warms him and drains the purple. "You're warm. SWAP!" → back in the freezer:
// "WORST. DAY. EVER!" (callback to "BEST. DAY. EVER!").
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import WORDS_RAW from "../data/pucky_frozen_words.json";
import { KID_FONT, RetroCtx, useKidFont } from "../heads/Heads";
import { DRAW, Mood, mouthOpen } from "../mascots/Gang";
import { W, clamp, ease } from "./heads_cupday";
import { FilmOverlay, RetroDefs } from "./retro_sheet";
import { Octo, Word } from "./retro_puckyday";
import { Factory } from "./retro_pucky_made";

const FPS = 60, BEAT = 60 / 130;
const INK = "#1f1810";
const RAW = WORDS_RAW as W[];
const PLACE: Record<string, number> = { c_step4: 0.4, p_what: 2.35, c_frozen: 3.1, p_brr: 6.75, p_purple: 8.65, c_means: 10.0, c_swap: 17.95, p_worst: 20.0 };
const SRC: Record<string, [number, number]> = {};
RAW.forEach((w) => { const s = SRC[w.segment]; SRC[w.segment] = s ? [s[0], w.end] : [w.start, w.end]; });
const WORDS: W[] = RAW.map((w) => { const d = PLACE[w.segment] - SRC[w.segment][0]; return { ...w, start: w.start + d, end: w.end + d }; });
const S = (id: string) => PLACE[id];
const E = (id: string) => PLACE[id] + SRC[id][1] - SRC[id][0];
const wIn = (id: string, d: string) => WORDS.find((w) => w.segment === id && w.display.toLowerCase().replace(/[^a-z0-9']/g, "").startsWith(d))!.start;
const T = {
  open: wIn("c_step4", "freezer"), grab: E("c_frozen") + 0.05, slam1: E("c_frozen") + 0.4, open2: S("p_brr") - 0.3,
  purple: E("p_brr") + 0.15, wind: E("c_means") + 0.1, hit: E("c_means") + 0.45,
  swap: wIn("c_swap", "swap"), flick: E("c_swap") + 0.05, slam2: E("c_swap") + 0.4,
};
// pinball ricochet waypoints (world coords) – one hit every 0.42 s
const PB: [number, number, string][] = [
  [520, 1360, ""], [990, 1010, "BOINK!"], [90, 760, "BANG!"], [540, 340, "CLANG!"], [990, 560, "BONK!"],
  [250, 1150, "DONK!"], [820, 880, "BOING!"], [150, 500, "ZING!"], [720, 690, "PING!"], [520, 1360, "SPLAT!"],
];
const HIT_DT = 0.42;
const LAND = T.hit + HIT_DT * (PB.length - 1);
const FOLLOW = E("p_worst") + 0.55, END = FOLLOW + 2.0;
export const RETRO_PUCKY_FROZEN_FRAMES = Math.round(END * FPS);
type Who = "pucky" | "clubby";
const CODE: Record<string, Who> = { p: "pucky", c: "clubby" };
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
const PURPLE = "#a855f7";

// ---------------- freezer ----------------
const FX = 820, FY0 = 880, FY1 = 1500, FW = 360;
const Freezer: React.FC<{ t: number; door: number; shake: number }> = ({ t, door, shake }) => <g transform={`translate(${shake},0)`}>
  <rect x={FX - FW / 2 - 14} y={FY0 - 14} width={FW + 28} height={FY1 - FY0 + 14} rx={26} fill="#8f7f5e" stroke={INK} strokeWidth={9} />
  {/* inside */}
  <rect x={FX - FW / 2} y={FY0} width={FW} height={FY1 - FY0 - 20} fill="#e9eef0" stroke={INK} strokeWidth={6} />
  {[1080, 1260].map((y) => <path key={y} d={`M${FX - FW / 2} ${y} H${FX + FW / 2}`} stroke={INK} strokeWidth={7} />)}
  {[0, 1, 2].map((i) => <g key={i} transform={`translate(${FX - 110 + i * 110},1060)`}><path d="M-22 -30 L0 20 L22 -30 Z" fill="#cdbd98" stroke={INK} strokeWidth={5} /><circle cx={0} cy={-38} r={24} fill="#fbf7ee" stroke={INK} strokeWidth={5} /></g>)}
  {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={FX - 120 + i * 80} cy={1240} rx={34} ry={14} fill="#1a1612" stroke={INK} strokeWidth={4} />)}
  <Octo x={FX + 110} y={1420} t={t} s={0.42} />
  {Array.from({ length: 8 }).map((_, i) => <path key={`ic${i}`} d={`M${FX - 160 + i * 45} ${FY0 + 2} l10 ${26 + rnd(i) * 30} l10 ${-26 - rnd(i) * 30} Z`} fill="#fbf7ee" stroke={INK} strokeWidth={3} />)}
  {/* door, hinged on the left edge: door = 0 closed .. 1 open */}
  <g transform={`translate(${FX - FW / 2},0) scale(${1 - 1.25 * door},1)`}>
    <rect x={0} y={FY0} width={FW} height={FY1 - FY0 - 20} rx={18} fill="#cdbd98" stroke={INK} strokeWidth={9} />
    <rect x={FW - 50} y={1120} width={22} height={140} rx={10} fill="#5f574a" stroke={INK} strokeWidth={5} />
    {door < 0.5 && <g><circle cx={FW / 2} cy={1100} r={95} fill="#e9eef0" stroke={INK} strokeWidth={8} />
      {Array.from({ length: 5 }).map((_, i) => <path key={i} d={`M${FW / 2 - 70 + i * 30} ${1040 + (i % 2) * 20} l14 14 m-14 0 l14 -14`} stroke="#fff" strokeWidth={5} />)}</g>}
  </g>
  <rect x={FX - 150} y={FY0 - 100} width={300} height={70} rx={12} fill="#efe4cc" stroke={INK} strokeWidth={7} />
  <text x={FX} y={FY0 - 48} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={46} fill={INK}>FREEZER</text>
  {/* thermometer */}
  <g transform={`translate(${FX + FW / 2 + 40},${FY0 + 60})`}><rect x={-14} y={0} width={28} height={200} rx={14} fill="#fbf7ee" stroke={INK} strokeWidth={5} /><circle cx={0} cy={210} r={24} fill="#5f574a" stroke={INK} strokeWidth={5} /><rect x={-6} y={120 + Math.sin(t * 2) * 4} width={12} height={90} fill="#5f574a" /></g>
</g>;
const Frost: React.FC<{ t: number; k: number }> = ({ t, k }) => k <= 0 ? null : <g opacity={k}>
  <path d="M-100 -52 Q-60 -78 0 -80 Q60 -78 100 -52" stroke="#fff" strokeWidth={16} fill="none" strokeLinecap="round" />
  {Array.from({ length: 7 }).map((_, i) => <path key={i} d={`M${-84 + i * 28} 80 l9 ${30 + rnd(i + 3) * 26 + Math.sin(t * 3 + i) * 2} l9 ${-30 - rnd(i + 3) * 26} Z`} fill="#fbf7ee" stroke={INK} strokeWidth={3} />)}
  {Array.from({ length: 6 }).map((_, i) => <path key={`s${i}`} transform={`translate(${-90 + rnd(i) * 180},${-30 + rnd(i + 9) * 90}) scale(${0.5 + 0.4 * Math.abs(Math.sin(t * 5 + i))})`} d="M0 -14 V14 M-14 0 H14 M-10 -10 L10 10 M10 -10 L-10 10" stroke="#fff" strokeWidth={4} />)}
</g>;
const Card: React.FC<{ top: number; age: number; big: string; small: string; src?: string; rot?: number }> = ({ top, age, big, small, src, rot = 3 }) => age < 0 ? null : (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", fontFamily: KID_FONT, fontWeight: 700 }}>
    <div style={{ transform: `scale(${ease(age / 0.22, 2.2)}) rotate(${rot}deg)`, padding: "10px 40px 16px", background: "#1a130b", color: "#efe4cc", border: "8px solid #efe4cc", borderRadius: 24, textAlign: "center", maxWidth: 900 }}>
      <div style={{ fontSize: 70, lineHeight: 1.05, color: "#f5c542" }}>{big}</div>
      <div style={{ fontSize: 38, letterSpacing: 2 }}>{small}</div>
      {src && <div style={{ fontSize: 26, color: "#bfae8a" }}>source: {src}</div>}</div></div>
);

type Shot = { from: number; cam: [number, number, number] };
const SHOTS: Shot[] = [
  { from: 0, cam: [560, 1250, 1.15] },
  { from: T.open - 0.1, cam: [720, 1200, 1.25] },
  { from: S("p_what") - 0.1, cam: [520, 1300, 1.6] },
  { from: S("c_frozen") - 0.1, cam: [560, 1250, 1.15] },
  { from: T.open2 - 0.05, cam: [600, 1250, 1.35] },
  { from: T.purple - 0.05, cam: [520, 1280, 1.55] },
  { from: S("c_means") - 0.1, cam: [560, 1250, 1.15] },
  { from: T.wind - 0.05, cam: [540, 960, 1.0] },
  { from: LAND, cam: [520, 1300, 1.5] },
  { from: S("c_swap") - 0.1, cam: [460, 1200, 1.2] },
  { from: T.flick, cam: [680, 1200, 1.1] },
  { from: S("p_worst") - 0.15, cam: [FX, 1120, 1.6] },
  { from: FOLLOW - 0.05, cam: [600, 1250, 1.12] },
];
type Cast = { key: string; who: Who; x: number; y: number; s?: number; mood?: Mood; flip?: boolean; rot?: number; hop?: number; sq?: number; arm?: number; cap?: boolean; purple?: number; frost?: number; sweat?: boolean };

export const RetroPuckyFrozen: React.FC = () => {
  useKidFont();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const tq = Math.floor(t * 12) / 12;
  const ffr = Math.floor(t * 12);
  const cur = WORDS.find((w) => t >= w.start - 0.04 && t <= w.end + 0.12);
  const spk = cur ? CODE[cur.segment[0]] : null;
  const segId = cur?.segment ?? null;
  const mouth = (who: string) => (spk === who && segId ? mouthOpen(SEGWORDS[segId], tq) : 0);

  const si = SHOTS.reduce((k, s, i) => (tq >= s.from ? i : k), 0);
  const [sx, sy, sz] = SHOTS[si].cam;
  const cz = sz, cx = Math.min(Math.max(sx, 540 / cz), 1080 - 540 / cz), cy = Math.min(Math.max(sy, 960 / cz), 1920 - 960 / cz);
  const jx = (rnd(ffr) - 0.5) * 6, jy = (rnd(ffr + 99) - 0.5) * 8;
  const slam = (at: number) => tq >= at && tq < at + 0.3;
  const hitN = tq < T.hit ? -1 : Math.min(PB.length - 1, Math.floor((tq - T.hit) / HIT_DT));
  const hitAge = hitN < 0 ? 99 : tq - T.hit - hitN * HIT_DT;
  const shake = slam(T.slam1) || slam(T.slam2) || slam(T.hit) || (hitN > 0 && hitAge < 0.17) ? (rnd(ffr * 5) - 0.5) * 40 : 0;
  const cam = `translate(${540 - cx * cz + jx + shake}, ${960 - cy * cz + jy}) scale(${cz})`;

  const PX = 520, PY = 1360;
  // ---------------- Pucky ----------------
  const purpleK = tq < T.purple ? 0 : tq < T.hit ? ease(clamp((tq - T.purple) / 0.3), 1.5) : Math.max(0, 1 - Math.max(0, hitN) / (PB.length - 2));
  let p: Cast = { key: "p", who: "pucky", x: PX, y: PY, s: 0.8, mood: "talk", purple: purpleK };
  if (tq < T.grab) p = { ...p, mood: tq >= S("c_frozen") ? "scared" : tq >= S("p_what") ? "shock" : "proud", hop: tq >= S("p_what") && tq < S("p_what") + 0.35 ? Math.sin((tq - S("p_what")) / 0.35 * Math.PI) * 140 : 0 };
  else if (tq < T.slam1) { const k = clamp((tq - T.grab) / (T.slam1 - T.grab - 0.05)); p = { ...p, x: lerp(PX, FX, k), y: lerp(PY, 1180, k) - Math.sin(k * Math.PI) * 260, rot: k * 360, mood: "scared", s: lerp(0.8, 0.55, k) }; }
  else if (tq < T.open2) p = { ...p, x: -999 };
  else if (tq < T.wind) {
    const k = clamp((tq - T.open2) / 0.4);
    const brr = tq < E("p_brr") + 0.1;
    p = { ...p, x: lerp(FX, PX, ease(k, 0)) + (brr ? (rnd(ffr * 7) - 0.5) * 16 : 0), y: lerp(1180, PY, k) - Math.sin(k * Math.PI) * 200, s: lerp(0.55, 0.8, k), mood: tq >= T.purple ? (tq >= S("c_means") ? "wow" : "shock") : "scared", frost: 1, arm: brr ? 40 + Math.sin(tq * 40) * 20 : undefined };
  } else if (tq < T.hit) { const k = clamp((tq - T.wind) / 0.35); p = { ...p, mood: "scared", sq: k * 0.1, frost: 1 - k * 0.5 }; }
  else if (tq < LAND) {
    const i = Math.min(PB.length - 2, Math.floor((tq - T.hit) / HIT_DT)), k = clamp((tq - T.hit - i * HIT_DT) / HIT_DT);
    p = { ...p, x: lerp(PB[i][0], PB[i + 1][0], k), y: lerp(PB[i][1], PB[i + 1][1], k), rot: (tq - T.hit) * 900, mood: i % 3 === 2 ? "dizzy" : "shock", sq: k < 0.15 ? 0.2 : 0, frost: Math.max(0, 0.5 - i * 0.15), sweat: i >= 3 };
  } else if (tq < T.flick) {
    const melt = clamp((tq - LAND) / 0.9);
    p = { ...p, mood: tq >= S("c_swap") ? "sad" : melt < 0.35 ? "dizzy" : "sweat", sq: slam(LAND) ? 0.3 : 0.12 * melt + Math.sin(tq * 9) * 0.02, y: PY + 10 * melt, sweat: true };
  } else if (tq < T.slam2) { const k = clamp((tq - T.flick) / (T.slam2 - T.flick - 0.05)); p = { ...p, x: lerp(PX, FX, k), y: lerp(PY, 1150, k) - Math.sin(k * Math.PI) * 300, rot: -k * 540, s: lerp(0.8, 0.5, k), mood: "shock" }; }
  else p = { ...p, x: -999 };
  const inWindow = tq >= T.slam2 + 0.15 && tq < FOLLOW;
  const outroP = tq >= FOLLOW;
  if (outroP) p = { ...p, x: 560, y: PY, s: 0.8, mood: "laugh", purple: 1, frost: 1, hop: hopOnBeat(t, 160), rot: Math.sin(Math.PI * t / BEAT) * 10 };

  // ---------------- Clubby (foreman) ----------------
  const CX = 230, CY = 1330;
  let c: Cast = { key: "c", who: "clubby", x: CX, y: CY, s: 0.9, mood: "talk", cap: true, arm: 30 };
  if (tq < T.wind) c = { ...c, mood: tq >= S("c_means") ? "proud" : tq >= T.purple ? "wow" : tq >= T.grab && tq < T.slam1 + 0.3 ? "determined" : "talk", rot: tq >= T.grab && tq < T.slam1 ? -25 : 0 };
  else if (tq < T.hit + 0.35) { const k = tq < T.hit ? clamp((tq - T.wind) / (T.hit - T.wind)) : 1 - clamp((tq - T.hit) / 0.35); c = { ...c, rot: tq < T.hit ? 40 * k : -55 * k, mood: "determined", arm: 70 }; }
  else if (tq < LAND) c = { ...c, mood: hitN >= 5 ? "dizzy" : "wow", rot: hitN === 5 && hitAge < 0.3 ? 12 : 0, sq: hitN === 5 && hitAge < 0.2 ? 0.2 : 0 };
  else if (tq < FOLLOW) c = { ...c, mood: tq >= S("p_worst") ? "smug" : tq >= S("c_swap") ? "talk" : "shock", rot: tq >= T.flick && tq < T.flick + 0.25 ? -45 : 0, arm: tq >= T.swap && tq < T.flick ? 80 : 30 };
  else c = { ...c, mood: "laugh", hop: hopOnBeat(t + BEAT / 2, 80), rot: Math.sin(2 * Math.PI * t / BEAT) * 10 };

  // the new purple puck (swap) – a shiny twin
  const twinOn = tq >= T.swap - 0.05;
  const twinK = clamp((tq - T.swap + 0.05) / 0.3);
  const twin: Cast | null = twinOn ? { key: "twin", who: "pucky", x: outroP ? 850 : 760, y: outroP ? PY : lerp(800, PY, ease(twinK, 1.6)), s: 0.62, mood: outroP ? "laugh" : "smug", purple: 1, frost: 0.8, hop: outroP ? hopOnBeat(t + 0.2, 120) : 0, flip: true } : null;

  const cast: Cast[] = [c];
  if (p.x > -900) cast.push(p);
  if (twin && !(tq >= T.flick && tq < T.slam2 + 0.2 && false)) cast.push(twin);
  const doorOpen = (tq >= T.open && tq < T.slam1) ? ease(clamp((tq - T.open) / 0.25), 1.4) : (tq >= T.open2 && tq < T.open2 + 0.9) ? 1 - clamp((tq - T.open2 - 0.6) / 0.2) : (tq >= T.flick - 0.2 && tq < T.slam2) ? 1 : outroP ? 1 : 0;
  const doorK = tq >= T.open2 && tq < T.open2 + 0.12 ? 1 : doorOpen;
  const fShake = slam(T.slam1) || slam(T.slam2) || (tq >= S("p_worst") && tq < E("p_worst") + 0.1) ? (rnd(ffr * 11) - 0.5) * 18 : 0;

  const tf = (q: Cast) => {
    const talk = spk === q.who && q.key !== "twin", open = q.key === "twin" ? 0 : mouth(q.who);
    const bounce = talk && !q.hop ? Math.abs(Math.sin(tq * 14)) * 10 : 0;
    const sq = q.sq ?? (talk ? open * 0.08 : 0);
    const s = (q.s ?? 1) * 1.55;
    return { open, talk, s, str: `translate(${q.x},${q.y - bounce - (q.hop ?? 0)}) rotate(${q.rot ?? 0}) scale(${s * (q.flip ? -1 : 1) * (1 + sq)},${s * (1 - sq)})` };
  };
  const body = (q: Cast) => {
    const Dr = DRAW[q.who];
    const { open, talk } = tf(q);
    const arm = q.arm !== undefined ? q.arm + (talk ? Math.sin(tq * 16) * 14 : 0) : talk ? Math.sin(tq * 16) * 26 : Math.sin(tq * 4 + q.x) * 8;
    return <Dr p={{ open, blink: (ffr + Math.round(q.x)) % 37 === 0, look: spk && spk !== q.who ? 10 : 0, arm, mood: q.mood ?? "talk", t: tq }} />;
  };
  const draw = (q: Cast) => {
    const { s, str } = tf(q);
    return <g key={q.key}>
      <ellipse cx={q.x} cy={Math.max(q.y, 1300) + 150 * s * 0.85} rx={130 * s * 0.8} ry={16 * s * 0.6} fill={INK} opacity={q.y < 1250 ? 0.12 : 0.3} />
      <g transform={str}>
        {body(q)}
        {q.cap && <g transform="translate(0,-142)"><path d="M-44 0 Q-44 -46 0 -46 Q44 -46 44 0 Z" fill="#5f574a" stroke={INK} strokeWidth={5} /><path d="M-44 0 H70 Q76 8 64 10 H-44 Z" fill="#3a342b" stroke={INK} strokeWidth={5} /></g>}
        {q.sweat && [0, 1, 2].map((i) => { const a = (tq * 1.5 + i / 3) % 1; return <path key={i} d={`M${-120 + i * 110} ${-70 + a * 140} q-10 20 0 30 q10 -10 0 -30`} fill="#fff" stroke={INK} strokeWidth={3} opacity={1 - a} />; })}
      </g>
    </g>;
  };
  // purple layer: same pose drawn OUTSIDE the sepia filter, through a purple duotone filter
  const purpleLayer = cast.filter((q) => (q.purple ?? 0) > 0.01).map((q) => <g key={`pu${q.key}`} transform={tf(q).str} opacity={q.purple} filter="url(#purpleTone)">{body(q)}</g>);
  const frostLayer = cast.filter((q) => (q.frost ?? 0) > 0.01).map((q) => <g key={`fr${q.key}`} transform={tf(q).str}><Frost t={tq} k={q.frost!} /></g>);
  const trail = tq >= T.hit && tq < LAND && [1, 2, 3, 4].map((i) => {
    const tt = tq - i * 0.05; const j = Math.min(PB.length - 2, Math.max(0, Math.floor((tt - T.hit) / HIT_DT))); const k = clamp((tt - T.hit - j * HIT_DT) / HIT_DT);
    return <circle key={i} cx={lerp(PB[j][0], PB[j + 1][0], k)} cy={lerp(PB[j][1], PB[j + 1][1], k)} r={70 - i * 12} fill="#efe9dc" stroke={INK} strokeWidth={4} opacity={0.6 - i * 0.12} />;
  });
  // warm "rubber ball" puck bouncing in the background during the fact
  const bounceT = tq - S("c_frozen") - 0.6;
  const ballPuck = bounceT >= 0 && tq < T.grab && <g transform={`translate(${650 - bounceT * 40},${1380 - Math.abs(Math.sin(bounceT * 5.5)) * 380}) rotate(${bounceT * 200})`}>
    <ellipse cx={0} cy={10} rx={46} ry={18} fill="#111" stroke={INK} strokeWidth={4} /><rect x={-46} y={-14} width={92} height={24} fill="#1c1c1c" /><ellipse cx={0} cy={-14} rx={46} ry={18} fill="#2b2b2b" stroke={INK} strokeWidth={4} /></g>;

  const chunk = CHUNKS.find((q, k) => t >= q[0].start - 0.04 && t < (CHUNKS[k + 1]?.[0].start ?? 99) - 0.04 && t <= q[q.length - 1].end + 0.4);
  const flick = 0.05 + rnd(ffr * 3) * 0.08;
  const iris = interpolate(tq, [END - 0.55, END - 0.1], [1400, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const musicVol = (f: number) => { const tt = f / FPS; return tt < 0.4 ? 0.6 : tt >= T.purple - 0.1 && tt < T.purple + 0.2 ? 0 : tt >= T.hit && tt < LAND ? 0.5 : tt < FOLLOW ? 0.24 : 0.7; };
  const pbSfx = ["sfx/boing.wav", "brand/impact.wav", "pop.wav", "sfx/boing.wav", "sfx/honk.wav", "brand/impact.wav", "pop.wav", "sfx/boing.wav", "brand/impact.wav"];
  const sfx: [string, number, number, number?][] = [
    ["sfx/hiss.wav", T.open, 0.4, 70], ["whoosh.wav", T.grab, 0.4], ["brand/impact.wav", T.slam1, 0.7], ["sfx/hiss.wav", T.open2, 0.35, 60],
    ["sfx/chime.wav", S("c_frozen") + 0.9, 0.45], ["sfx/boing.wav", S("c_frozen") + 0.6, 0.3], ["sfx/boing.wav", S("c_frozen") + 1.2, 0.3], ["sfx/boing.wav", S("c_frozen") + 1.75, 0.3],
    ["brand/riser.wav", T.purple - 0.3, 0.3, 30], ["sfx/chime.wav", T.purple, 0.6], ["sfx/crowd.wav", T.purple + 0.1, 0.3, 120], ["sfx/chime.wav", S("c_means") + 1.0, 0.4],
    ["whoosh.wav", T.wind, 0.4], ["brand/impact.wav", T.hit, 0.7],
    ...PB.slice(1).map((_, i) => [pbSfx[i % pbSfx.length], T.hit + (i + 1) * HIT_DT, 0.5] as [string, number, number]),
    ["sfx/crowd.wav", LAND + 0.1, 0.35, 120], ["pop.wav", T.swap, 0.5], ["whoosh.wav", T.flick, 0.45], ["brand/impact.wav", T.slam2, 0.75],
    ["brand/rimshot.wav", E("p_worst") + 0.15, 0.5],
  ];

  return (
    <AbsoluteFill style={{ background: "#0b0805", overflow: "hidden" }}>
      {Object.keys(PLACE).map((id) => <Sequence key={id} from={Math.round(PLACE[id] * FPS)}><Audio src={staticFile("ep/pucky_frozen.mp3")} startFrom={Math.max(0, Math.round((SRC[id][0] - 0.03) * FPS))} endAt={Math.round((SRC[id][1] + 0.08) * FPS)} /></Sequence>)}
      {/* freezer echo on the last line */}
      {[0.28, 0.56].map((d, i) => <Sequence key={`echo${i}`} from={Math.round((S("p_worst") + d) * FPS)}><Audio src={staticFile("ep/pucky_frozen.mp3")} startFrom={Math.round((SRC.p_worst[0] - 0.03) * FPS)} endAt={Math.round((SRC.p_worst[1] + 0.08) * FPS)} volume={0.32 - i * 0.14} /></Sequence>)}
      <Audio src={staticFile("music_pucky_bounce_long.mp3")} volume={musicVol} />
      <Audio src={staticFile("sfx/film_crackle_long.wav")} volume={0.22} />
      {SHOTS.slice(1).map((s) => <Sequence key={s.from} from={Math.round(s.from * FPS)} durationInFrames={30}><Audio src={staticFile("whoosh.wav")} volume={0.18} /></Sequence>)}
      {sfx.map(([f, at, v, d], i) => <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={d ?? 90}><Audio src={staticFile(f)} volume={v} /></Sequence>)}

      <RetroCtx.Provider value={true}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <RetroDefs />
          <defs>
            <filter id="purpleTone" x="-30%" y="-30%" width="160%" height="160%">
              <feColorMatrix type="matrix" values="0.21 0.41 0.08 0 0.30  0.09 0.17 0.03 0 0.05  0.27 0.53 0.10 0 0.42  0 0 0 1 0" />
              <feDropShadow dx="0" dy="0" stdDeviation="14" floodColor={PURPLE} floodOpacity="0.9" />
            </filter>
            <clipPath id="frWin"><circle cx={FX} cy={1100} r={88} /></clipPath>
          </defs>
          <g transform={cam}>
            <g filter="url(#retroInk)">
              <Factory t={tq} belt={tq >= T.hit && tq < LAND ? tq * 200 : tq * 40} />
              <Octo x={60} y={980} t={tq} s={0.38} />
              {ballPuck}
              <Freezer t={tq} door={doorK} shake={fShake} />
              {inWindow && <g clipPath="url(#frWin)"><g transform={`translate(${FX + fShake},${1120 + Math.sin(tq * 30) * 4}) scale(${0.62 * 1.55})`}><DRAW.pucky p={{ open: mouth("pucky"), blink: false, look: 0, arm: 40, mood: tq >= S("p_worst") ? "angry" : "sad", t: tq }} /></g>
                <rect x={FX - 90} y={1010} width={180} height={180} fill="#fff" opacity={0.25} /></g>}
              {trail}
              {cast.map(draw)}
            </g>
            {purpleLayer}
            {frostLayer}
            {/* purple burst when Pucky freezes */}
            {tq >= T.purple && tq < T.purple + 1.4 && (() => { const a = tq - T.purple; return <g opacity={a < 1 ? 1 : 1 - (a - 1) / 0.4}>
              {Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M${PX} ${PY} L${PX + Math.cos(i * 0.449 + a) * 1300} ${PY + Math.sin(i * 0.449 + a) * 1300} L${PX + Math.cos(i * 0.449 + 0.15 + a) * 1300} ${PY + Math.sin(i * 0.449 + 0.15 + a) * 1300} Z`} fill={i % 2 ? PURPLE : "#d8b4fe"} opacity={0.22 * Math.min(1, a / 0.2)} />)}
              {Array.from({ length: 24 }).map((_, i) => { const ang = i * 2.4, sp = 250 + rnd(i) * 500, g = Math.min(a, 1.4); const x = PX + Math.cos(ang) * sp * g, y = PY + Math.sin(ang) * sp * g * 0.7 + 300 * g * g; return <path key={`s${i}`} transform={`translate(${x},${y}) rotate(${a * 300 + i * 20})`} d="M0 -16 V16 M-16 0 H16 M-11 -11 L11 11 M11 -11 L-11 11" stroke={i % 2 ? PURPLE : "#e9d5ff"} strokeWidth={6} strokeLinecap="round" />; })}
            </g>; })()}
            <g filter="url(#retroInk)">
              <Word x={FX} y={820} age={tq - T.open} text="WHOOSH!" size={100} rot={6} />
              <Word x={PX} y={1100} age={tq - S("p_what")} text="?!" size={150} rot={-8} />
              <Word x={FX} y={830} age={tq - T.slam1} text="SLAM!" size={120} rot={-6} />
              <Word x={300} y={1000} age={bounceT} text="BOING!" size={90} rot={-8} />
              <Word x={330} y={1040} age={tq - T.wind} text="WIND UP…" size={90} rot={6} />
              <Word x={640} y={1200} age={tq - T.hit} text="THWACK!" size={120} rot={-6} />
              {PB.slice(1).map(([x, y, w], i) => <Word key={i} x={Math.min(Math.max(x, 220), 860)} y={y - 110} age={tq - T.hit - (i + 1) * HIT_DT} text={w} size={100} rot={i % 2 ? 7 : -7} />)}
              <Word x={700} y={1060} age={tq - T.swap} text="SWAP!" size={120} rot={6} />
              <Word x={FX} y={830} age={tq - T.slam2} text="SLAM!" size={120} rot={6} />
            </g>
          </g>
        </svg>
      </RetroCtx.Provider>

      {/* puck temperature meter during the big gag (the only other purple) */}
      {tq >= T.wind && tq < S("c_swap") + 0.3 && <div style={{ position: "absolute", top: 230, left: 140, right: 210, fontFamily: KID_FONT, fontWeight: 700, transform: `scale(${ease((tq - T.wind) / 0.2, 2)})` }}>
        <div style={{ background: "#1a130b", border: "6px solid #efe4cc", borderRadius: 18, padding: "8px 18px 12px", color: "#efe4cc" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 32 }}><span style={{ color: "#c084fc" }}>COLD</span><span>PUCK TEMP</span><span style={{ color: "#f5c542" }}>WARM!</span></div>
          <div style={{ height: 34, background: "#3a342b", borderRadius: 17, overflow: "hidden", border: "4px solid #efe4cc" }}>
            <div style={{ height: "100%", width: `${100 - purpleK * 85}%`, background: `linear-gradient(90deg, ${PURPLE}, #f5c542)` }} /></div></div></div>}

      {chunk && <div style={{ position: "absolute", top: 1560, left: 60, right: 170, textAlign: "center" }}>
        <span style={{ display: "inline-block", padding: "12px 28px", background: "#1a130b", border: "6px solid #efe4cc", borderRadius: 18, fontFamily: KID_FONT, fontWeight: 700, fontSize: 80, lineHeight: 1.1, color: "#efe4cc", letterSpacing: 2, transform: `scale(${t - chunk[0].start < 0.08 ? 0.9 + (t - chunk[0].start) * 1.25 : 1})` }}>
          {chunk.map((w, k) => <span key={k} style={{ color: w.keyword ? (/purple/i.test(w.display) ? "#c084fc" : "#f5c542") : undefined }}>{(k ? " " : "") + w.display.replace(/^…/, "").toUpperCase()}</span>)}</span></div>}

      {tq >= S("c_frozen") + 0.9 && tq < T.grab + 0.2 && <Card top={250} age={tq - S("c_frozen") - 0.9} big="GAME PUCKS ARE FROZEN" small="about −10 °C · so they don't bounce" src="NHL.com" rot={-2} />}
      {tq >= S("c_means") + 1.0 && tq < T.wind && <Card top={250} age={tq - S("c_means") - 1.0} big="PURPLE = COLD" small="colour-changing NHL pucks since 2019" src="Cronkite News / Scouting the Refs" rot={2} />}

      {tq < S("p_what") - 0.1 && <div style={{ position: "absolute", top: 190, left: 50, right: 50, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700 }}>
        <div style={{ display: "inline-block", padding: "14px 30px", background: "#efe4cc", color: INK, border: `8px solid ${INK}`, borderRadius: 20, fontSize: 80, lineHeight: 1.05, transform: `rotate(-2deg) scale(${ease(t / 0.2, 2)})`, boxShadow: `10px 10px 0 ${INK}` }}>HOW PUCKY IS MADE<br /><span style={{ color: "#b07d12" }}>STEP 4</span></div></div>}

      {outroP && <div style={{ position: "absolute", top: 600, width: 1080, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, color: INK }}>
        <div style={{ display: "inline-block", padding: "14px 34px", background: "#efe4cc", border: `8px solid ${INK}`, borderRadius: 22, boxShadow: `10px 10px 0 ${INK}`, transform: `rotate(-2deg) scale(${ease((tq - FOLLOW) / 0.2, 2)})` }}>
          <div style={{ fontSize: 88, lineHeight: 1.05 }}>FOLLOW FOR MORE!</div>
          {tq >= FOLLOW + 0.8 && <div style={{ fontSize: 50, marginTop: 10, color: "#8a5f0a" }}>DID YOU FIND THE OCTOPUS?</div>}
        </div></div>}

      <FilmOverlay seed={ffr} />
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: flick }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs><mask id="irisPF"><rect width={1080} height={1920} fill="#fff" /><circle cx={540} cy={1150} r={iris} fill="#000" /></mask></defs>
        <rect width={1080} height={1920} fill="#0b0805" mask="url(#irisPF)" />
      </svg>
      <div style={{ position: "absolute", top: 60, left: 50, padding: "6px 16px", border: "4px solid #efe4cc", borderRadius: 12, fontFamily: KID_FONT, fontWeight: 700, fontSize: 30, color: "#efe4cc", background: "#1a130bcc", letterSpacing: 2 }}>ZAM · HOW PUCKY IS MADE · STEP 4</div>
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: interpolate(t, [END - 0.1, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
    </AbsoluteFill>
  );
};
