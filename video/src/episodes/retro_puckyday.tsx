// "A Day at Work with Pucky" re-made in the 1930s retro look (original ZAM gang, sepia film, on twos).
// Same script + same voice track as pucky_day.tsx / pucky_day_toon.tsx (radio-EQ'd), so the styles can be compared 1:1.
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import WORDS_RAW from "../data/pucky_day_words.json";
import { KID_FONT, RetroCtx, useKidFont } from "../heads/Heads";
import { DRAW, Mood, mouthOpen } from "../mascots/Gang";
import { W, clamp, ease } from "./heads_cupday";
import { FilmOverlay, RetroDefs } from "./retro_sheet";

// v2 "hook" cut (Shorts tips): cold-open teaser with the shocking fact (108.8 mph) in the first 3.5 s,
// loud SFX, bold top text, arrow, reaction "meme" close-up → "REWIND TO 5:00 AM" intertitle → the day (intro line cut).
const FPS = 60, TZ = 3.5, REW_END = 4.05;
const RAW = WORDS_RAW as W[];
const SH_A = 0.1 - 23.38, SH_B = 2.5 - 28.38, D = 4.15 - 5.07; // teaser snippets + main VO shift (mp3 time → video time)
const tease = (lo: number, hi: number, sh: number, id: string) => RAW.filter((w) => w.segment === "p_game" && w.start >= lo && w.end <= hi).map((w) => ({ ...w, segment: id, start: w.start + sh, end: w.end + sh }));
const WORDS = [...tease(23.3, 25.7, SH_A, "p_teaseA"), ...tease(28.3, 29.3, SH_B, "p_teaseB"),
  ...RAW.filter((w) => w.segment !== "z_intro").map((w) => ({ ...w, start: w.start + D, end: w.end + D }))];
const seg = (id: string) => WORDS.find((w) => w.segment === id)!.start;
const segEnd = (id: string) => WORDS.filter((w) => w.segment === id).slice(-1)[0].end;
const wIn = (id: string, d: string) => WORDS.find((w) => w.segment === id && w.display.toLowerCase().replace(/[^a-z0-9']/g, "").startsWith(d))!.start;
const VO_END = WORDS[WORDS.length - 1].end;
const IRIS = VO_END + 0.15, END = IRIS + 0.6, FOLLOW = END + 1.1;
export const RETRO_PUCKYDAY_FRAMES = Math.round((FOLLOW + 2.0) * FPS);
const DUR = RETRO_PUCKYDAY_FRAMES / FPS;
const INK = "#1f1810";
const CODE: Record<string, "zam" | "pucky" | "helmy" | "clubby" | "biscuit"> = { z: "zam", p: "pucky", h: "helmy", c: "clubby", b: "biscuit" };
const rnd = (k: number) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const T = {
  wake: seg("p_wake"), wakeW: wIn("p_wake", "wake"), minus: wIn("p_wake", "minus"), cozy: wIn("p_wake", "cozy"),
  bounce: seg("h_bounce"), warm: seg("p_warm"), slaps: wIn("p_warm", "slaps"), fine: wIn("p_warm", "it's"), partners: seg("c_partners"),
  game: seg("p_game"), hardest: wIn("p_game", "hardest"), mph: wIn("p_game", "1088"), chara: wIn("p_game", "zdeno"), felt: wIn("p_game", "i"),
  mask: seg("b_mask"), every: wIn("b_mask", "every"), single: wIn("b_mask", "single"), day: wIn("b_mask", "day"),
  swap: seg("p_swap"), swapsW: wIn("p_swap", "swaps"), colour: seg("h_colour"), cool: seg("p_cool"), coolW: wIn("p_cool", "cool"),
};
const SEGWORDS: Record<string, W[]> = {};
WORDS.forEach((w) => { (SEGWORDS[w.segment] ??= []).push(w); });
const CHUNKS: W[][] = (() => {
  const out: W[][] = []; let cur: W[] = [];
  WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (cur.length === 3 || /[.?!,:]$/.test(w.display) || !n || n.segment !== w.segment) { out.push(cur); cur = []; } });
  return out;
})();

// ---------------- sets ----------------
export type Bg = "stage" | "freezer" | "board" | "rink";
export const Octo: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>{[-30, -15, 0, 15, 30].map((xx, i) => <path key={i} d={`M${xx} 16 q${8 + Math.sin(t * 5 + i) * 6} 20 0 38`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />)}
    <ellipse cx={0} cy={0} rx={40} ry={34} fill="#cbbd9c" stroke={INK} strokeWidth={6} /><circle cx={-13} cy={-4} r={6} fill={INK} /><circle cx={13} cy={-4} r={6} fill={INK} /></g>
);
export const Set: React.FC<{ bg: Bg; t: number; empty?: boolean }> = ({ bg, t, empty }) => {
  if (bg === "freezer") return <g>
    <rect width={1080} height={1920} fill="#d9dfe0" />
    {Array.from({ length: 12 }).map((_, r) => Array.from({ length: 6 }).map((__, c) => <rect key={`${r}-${c}`} x={c * 190 - 20} y={r * 170} width={180} height={160} rx={10} fill="#e6ebeb" stroke="#b9c2c4" strokeWidth={4} />))}
    <path d={`M0 0 H1080 V110 ${Array.from({ length: 14 }).map((_, i) => `L${1080 - i * 80} ${110 + (i % 2 ? 70 + (i % 3) * 25 : 0)}`).join(" ")} L0 120 Z`} fill="#f7f9f9" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <rect x={0} y={1420} width={1080} height={500} fill="#eef2f2" stroke={INK} strokeWidth={6} />
    {[0, 1, 2].map((i) => <rect key={i} x={120 + i * 300} y={1400} width={240} height={30} rx={6} fill="#c7cfd1" stroke={INK} strokeWidth={5} />)}
    {Array.from({ length: 22 }).map((_, i) => { const y = (rnd(i) * 1920 + t * 120 * (0.6 + rnd(i + 4))) % 1920; const x = rnd(i + 9) * 1080 + Math.sin(t * 2 + i) * 20; return <text key={i} x={x} y={y} fontFamily={KID_FONT} fontWeight={700} fontSize={34 + rnd(i) * 20} fill="#fff" stroke={INK} strokeWidth={3} paintOrder="stroke">✱</text>; })}
    <Octo x={960} y={330} t={t} s={0.7} />
  </g>;
  if (bg === "board") return <g>
    <rect width={1080} height={1920} fill="#e8dcc2" />
    {Array.from({ length: 14 }).map((_, i) => <rect key={i} x={i * 80} y={0} width={36} height={1920} fill="#dccfb2" />)}
    <rect x={70} y={300} width={940} height={640} rx={20} fill="#3c3a33" stroke="#7a5a35" strokeWidth={26} />
    <rect x={0} y={1450} width={1080} height={470} fill="#cdbd98" stroke={INK} strokeWidth={6} />
  </g>;
  if (bg === "rink") return <g>
    <rect width={1080} height={1920} fill="#cdbf9f" />
    {empty && Array.from({ length: 5 }).map((_, r) => Array.from({ length: 11 }).map((__, i) => {
      const x = i * 104 + (r % 2) * 52 - 20, y = 170 + r * 120;
      return <g key={`e${r}-${i}`} transform={`translate(${x},${y})`}><rect x={-32} y={-24} width={64} height={70} rx={14} fill={["#b3a37f", "#9d8d6a"][(r + i) % 2]} stroke={INK} strokeWidth={4} /><rect x={-38} y={40} width={76} height={18} rx={6} fill="#8f7f5e" stroke={INK} strokeWidth={4} /></g>;
    }))}
    {!empty && Array.from({ length: 5 }).map((_, r) => Array.from({ length: 11 }).map((__, i) => {
      const x = i * 104 + (r % 2) * 52 - 20, y = 170 + r * 120, b = Math.abs(Math.sin(t * 8 + r * 3 + i)) * 10;
      return <g key={`${r}-${i}`} transform={`translate(${x},${y - b})`}><rect x={-30} y={20} width={60} height={70} rx={22} fill={["#b3a37f", "#9d8d6a", "#c9bb98"][(r + i) % 3]} stroke={INK} strokeWidth={4} />
        <circle r={28} fill="#efe4cc" stroke={INK} strokeWidth={4} /><ellipse cx={-9} cy={-2} rx={5} ry={8} fill={INK} /><ellipse cx={9} cy={-2} rx={5} ry={8} fill={INK} /><path d="M-10 12 Q0 20 10 12" stroke={INK} strokeWidth={3} fill="none" /></g>;
    }))}
    <rect x={0} y={790} width={1080} height={90} fill="#efe4cc" stroke={INK} strokeWidth={7} />
    <text x={40} y={852} fontFamily={KID_FONT} fontWeight={700} fontSize={46} fill={INK}>ZAM ARENA · EST. 1892</text>
    <rect x={0} y={880} width={1080} height={1040} fill="#f2ead8" />
    {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${-60 + i * 260} ${1000 + i * 170} q160 -16 320 0`} stroke="#c9b993" strokeWidth={5} fill="none" />)}
    <rect x={0} y={1180} width={1080} height={18} fill="#8f7f5e" opacity={0.6} />
    <Octo x={1010} y={250} t={t} s={0.55} />
  </g>;
  return <g>
    <rect width={1080} height={1920} fill="#e8dcc2" />
    {Array.from({ length: 14 }).map((_, i) => <rect key={i} x={i * 80} y={0} width={36} height={1080} fill="#d8caa9" />)}
    {/* stage curtains */}
    {[-1, 1].map((s) => <path key={s} d={s < 0 ? "M0 0 H210 Q150 500 230 1100 Q120 1150 0 1120 Z" : "M1080 0 H870 Q930 500 850 1100 Q960 1150 1080 1120 Z"} fill="#8c7350" stroke={INK} strokeWidth={8} />)}
    {[-1, 1].map((s) => [0, 1, 2].map((k) => <path key={`${s}${k}`} d={s < 0 ? `M${40 + k * 55} 0 Q${30 + k * 50} 500 ${60 + k * 55} 1110` : `M${1040 - k * 55} 0 Q${1050 - k * 50} 500 ${1020 - k * 55} 1110`} stroke="#6d5839" strokeWidth={6} fill="none" />))}
    <path d="M0 0 H1080 V120 Q540 190 0 120 Z" fill="#8c7350" stroke={INK} strokeWidth={8} />
    <rect x={0} y={1100} width={1080} height={820} fill="#cdbd98" stroke={INK} strokeWidth={8} />
    {Array.from({ length: 9 }).map((_, i) => <line key={i} x1={i * 130} y1={1100} x2={i * 130 - 80} y2={1920} stroke="#b4a37e" strokeWidth={5} />)}
    <Octo x={540} y={60} t={t} s={0.6} />
  </g>;
};

// ---------------- props ----------------
const Clock: React.FC<{ x: number; y: number; t: number; ring: boolean }> = ({ x, y, t, ring }) => {
  const sh = ring ? Math.sin(t * 60) * 8 : 0;
  return <g transform={`translate(${x + sh},${y}) rotate(${sh})`}>
    {[-1, 1].map((s) => <circle key={s} cx={s * 62} cy={-92} r={30} fill="#cfc4a8" stroke={INK} strokeWidth={7} />)}
    <circle r={110} fill="#efe4cc" stroke={INK} strokeWidth={10} />
    {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M0 -92 v14`} stroke={INK} strokeWidth={5} transform={`rotate(${i * 30})`} />)}
    <path d="M0 0 L0 -70" stroke={INK} strokeWidth={9} strokeLinecap="round" /><path d="M0 0 L46 30" stroke={INK} strokeWidth={9} strokeLinecap="round" transform="rotate(30)" />
    <text x={0} y={60} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={36} fill={INK}>5 A.M.</text>
    {ring && [-1, 1].map((s) => <path key={`r${s}`} d={`M${s * 130} -60 l${s * 30} -20 M${s * 140} -20 l${s * 36} 0 M${s * 130} 20 l${s * 30} 20`} stroke={INK} strokeWidth={6} strokeLinecap="round" />)}
  </g>;
};
const Thermo: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <g transform={`translate(${x},${y}) scale(${k})`}>
    <rect x={-26} y={-200} width={52} height={230} rx={26} fill="#f4efe2" stroke={INK} strokeWidth={8} />
    <circle cx={0} cy={50} r={44} fill="#555" stroke={INK} strokeWidth={8} /><rect x={-10} y={-60} width={20} height={110} fill="#555" />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M26 ${-170 + i * 45} h18`} stroke={INK} strokeWidth={5} />)}
    <text x={60} y={-60} fontFamily={KID_FONT} fontWeight={700} fontSize={64} fill={INK}>−10°C</text>
  </g>
);
export const PlainPuck: React.FC<{ s?: number; frost?: boolean; shade?: string; label?: string }> = ({ s = 1, frost, shade = "#2b2b2b", label }) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={30} rx={100} ry={36} fill="#111" stroke={INK} strokeWidth={6} />
    <rect x={-100} y={-30} width={200} height={60} fill={shade} /><path d="M-100 -30 V30 M100 -30 V30" stroke={INK} strokeWidth={6} />
    <ellipse cx={0} cy={-30} rx={100} ry={36} fill={shade} stroke={INK} strokeWidth={6} />
    {frost && <g>{[-70, -20, 30, 75].map((x, i) => <path key={i} d={`M${x} -60 l8 ${30 + (i % 2) * 18} l8 ${-30 - (i % 2) * 18}`} fill="#fff" stroke={INK} strokeWidth={4} />)}<path d="M-80 -42 Q0 -70 80 -42" stroke="#fff" strokeWidth={10} fill="none" /></g>}
    {label && <text x={0} y={130} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={52} fill={INK}>{label}</text>}
  </g>
);
export const Word: React.FC<{ x: number; y: number; age: number; text: string; size?: number; rot?: number }> = ({ x, y, age, text, size = 120, rot = -8 }) => age < 0 || age > 0.8 ? null : (
  <text x={x} y={y} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={size * (age < 0.1 ? 0.5 + age * 6 : 1.05)} fill="#efe4cc" stroke={INK} strokeWidth={12} paintOrder="stroke" transform={`rotate(${rot} ${x} ${y})`}>{text}</text>
);
const Glove: React.FC<{ x: number; y: number; rot?: number }> = ({ x, y, rot = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot})`}>
    <path d="M0 0 L-520 -40" stroke={INK} strokeWidth={22} strokeLinecap="round" /><path d="M0 0 L-520 -40" stroke="#3a3a3a" strokeWidth={10} strokeLinecap="round" />
    <ellipse cx={20} cy={0} rx={56} ry={46} fill="#fbf7ee" stroke={INK} strokeWidth={8} />
    {[-24, 0, 24].map((yy, i) => <path key={i} d={`M50 ${yy} q40 -6 46 10`} stroke={INK} strokeWidth={8} fill="#fbf7ee" strokeLinecap="round" />)}
    <path d="M-30 -30 L-40 30" stroke={INK} strokeWidth={10} strokeLinecap="round" />
  </g>
);

// ---------------- scenes ----------------
type Cast = { who: "zam" | "pucky" | "helmy" | "clubby" | "biscuit"; x: number; y: number; s?: number; mood?: Mood; flip?: boolean; shades?: boolean; rot?: number; hop?: number };
type Shot = { from: number; bg: Bg; cam: [number, number, number]; chapter?: [string, string] };
const SHOTS: Shot[] = [
  { from: 0, bg: "rink", cam: [540, 1180, 1.0] },
  { from: 1.25, bg: "rink", cam: [600, 1240, 1.3] },
  { from: 2.45, bg: "rink", cam: [700, 1290, 1.8] },
  { from: T.wake - 0.25, bg: "freezer", cam: [540, 1200, 1.0], chapter: ["5:00 AM", "WAKE UP"] },
  { from: T.minus - 0.05, bg: "freezer", cam: [560, 1180, 1.3] },
  { from: T.cozy - 0.05, bg: "freezer", cam: [540, 1250, 1.45] },
  { from: T.bounce - 0.15, bg: "board", cam: [540, 1000, 1.0] },
  { from: T.warm - 0.2, bg: "rink", cam: [540, 1250, 1.0], chapter: ["7:00 AM", "WARM-UPS"] },
  { from: T.slaps - 0.05, bg: "rink", cam: [620, 1240, 1.35] },
  { from: T.fine - 0.05, bg: "rink", cam: [860, 1240, 1.45] },
  { from: T.partners - 0.1, bg: "rink", cam: [300, 1150, 1.45] },
  { from: T.game - 0.2, bg: "rink", cam: [540, 1100, 1.0], chapter: ["7:00 PM", "GAME TIME"] },
  { from: T.mph - 0.1, bg: "rink", cam: [540, 1200, 1.15] },
  { from: T.felt - 0.05, bg: "rink", cam: [820, 1280, 1.4] },
  { from: T.mask - 0.1, bg: "rink", cam: [620, 1200, 1.3] },
  { from: T.every - 0.05, bg: "rink", cam: [600, 1180, 1.3] },
  { from: T.swap - 0.2, bg: "rink", cam: [540, 1250, 1.05], chapter: ["7:12 PM", "SWAP!"] },
  { from: T.swapsW + 0.3, bg: "rink", cam: [720, 1250, 1.3] },
  { from: T.colour - 0.15, bg: "board", cam: [540, 1000, 1.0] },
  { from: T.colour + 1.7, bg: "board", cam: [545, 620, 1.6] },
  { from: T.cool - 0.2, bg: "freezer", cam: [540, 1220, 1.1], chapter: ["10:00 PM", "BACK TO BED"] },
  { from: T.coolW - 0.3, bg: "freezer", cam: [540, 1200, 1.35] },
];

export const RetroPuckyDay: React.FC = () => {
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
  const S = SHOTS[si];
  const [sx, sy, sz] = S.cam;
  const cz = sz, cx = Math.min(Math.max(sx, 540 / cz), 1080 - 540 / cz), cy = Math.min(Math.max(sy, 960 / cz), 1920 - 960 / cz);
  const jx = (rnd(ffr) - 0.5) * 6, jy = (rnd(ffr + 99) - 0.5) * 8;
  const cam = `translate(${540 - cx * cz + jx}, ${960 - cy * cz + jy}) scale(${cz})`;
  const chapter = [...SHOTS].reverse().find((s) => s.chapter && tq >= s.from)?.chapter;
  const chapAge = SHOTS.filter((s) => s.chapter && tq >= s.from).slice(-1)[0];
  const showCard = chapAge && tq - chapAge.from < 0.0; // (no full-screen interruptions: chapter shown as a corner card)
  void showCard;

  // ---------- cast per scene ----------
  const cast: Cast[] = [];
  let props: React.ReactNode = null;
  if (tq < TZ) {
    // cold open: Pucky rockets across the rink, then the "I felt that." reaction close-up
    const hitT = 2.45, hit = tq >= hitT;
    const px = hit ? 700 : 330 + ease(tq / 2.4, 1.3) * 340;
    const wob = hit ? Math.sin((tq - hitT) * 30) * Math.exp(-(tq - hitT) * 4) : 0;
    cast.push({ who: "pucky", x: px, y: 1310, s: hit ? 1.0 : 0.95, mood: hit ? "dizzy" : "scared", rot: hit ? wob * 14 : Math.sin(tq * 40) * 5 });
    props = <g>
      {!hit && [0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${px - 190 - i * 40} ${1230 + i * 34} h${-300 - i * 60}`} stroke={INK} strokeWidth={9} strokeLinecap="round" opacity={1 - i * 0.15} />)}
      {hit && [0, 1, 2].map((i) => { const a = tq * 5 + i * 2.1; return <text key={i} x={700 + Math.cos(a) * 150} y={1080 + Math.sin(a) * 34} fontSize={64} fontFamily={KID_FONT} fontWeight={700} fill={INK} textAnchor="middle">★</text>; })}
      <Word x={720} y={1160} age={tq - hitT - 0.05} text="OUCH!" size={110} rot={6} />
    </g>;
  } else if (S.bg === "freezer" && tq < T.bounce) {
    const awake = tq >= T.wakeW;
    cast.push({ who: "pucky", x: 540, y: 1300, s: 1.15, mood: !awake ? "sleep" : tq < T.minus ? "shock" : tq < T.cozy ? "sweat" : "bliss", rot: awake ? 0 : 6 });
    props = <g><Clock x={230} y={700} t={tq} ring={tq > T.wake + 0.3 && tq < T.wakeW + 0.4} />{tq >= T.minus && <Thermo x={850} y={760} k={ease((tq - T.minus) / 0.25, 1.6)} />}
      <Word x={560} y={980} age={tq - T.wakeW} text="RING!" size={100} /><Word x={540} y={1060} age={tq - T.cozy} text="COZY." size={110} rot={6} /></g>;
  } else if (S.bg === "board" && tq < T.warm) {
    cast.push({ who: "helmy", x: 800, y: 1230, s: 0.95, mood: "proud" });
    const a = (tq - T.bounce) % 1.2 / 1.2;
    props = <g filter="none">
      <text x={540} y={390} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={54} fill="#efe9dc">FUN FACT</text>
      {[{ x: 300, h: 380, l: "WARM" }, { x: 760, h: 150, l: "FROZEN" }].map((b, i) => <g key={i}>
        <path d={`M${b.x - 90} 860 Q${b.x} ${860 - b.h * 2} ${b.x + 90} 860`} stroke="#efe9dc" strokeWidth={5} strokeDasharray="16 14" fill="none" />
        <ellipse cx={b.x - 90 + a * 180} cy={860 - Math.sin(a * Math.PI) * b.h} rx={34} ry={14} fill="#efe9dc" />
        <text x={b.x} y={920} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={48} fill="#efe9dc">{b.l}</text></g>)}
    </g>;
  } else if (S.bg === "rink" && tq < T.game) {
    // warm-ups: Clubby slaps Pucky across the ice
    const hit = tq >= T.slaps + 0.15;
    const fly = clamp((tq - T.slaps - 0.15) / 0.5);
    const swing = tq >= T.slaps - 0.1 && tq < T.slaps + 0.4 ? Math.sin(clamp((tq - T.slaps + 0.1) / 0.5) * Math.PI) * -50 : 0;
    cast.push({ who: "clubby", x: 250, y: 1230, s: 1.0, mood: tq >= T.partners ? "grumpy" : hit ? "determined" : "talk", rot: swing });
    cast.push({ who: "pucky", x: hit ? 600 + fly * 280 : 600, y: 1330 - Math.sin(fly * Math.PI) * 220, s: 0.85, mood: tq >= T.fine ? "dizzy" : hit ? "scared" : "talk", rot: hit && fly < 1 ? fly * 720 : 0 });
    props = <g><Word x={600} y={1050} age={tq - T.slaps - 0.15} text="WHACK!" size={130} />
      {tq >= T.fine && tq < T.partners && [0, 1, 2].map((i) => { const a = tq * 4 + i * 2.1; return <text key={i} x={820 + Math.cos(a) * 110} y={1150 + Math.sin(a) * 30} fontSize={52} fontFamily={KID_FONT} fontWeight={700} fill={INK} textAnchor="middle">★</text>; })}</g>;
  } else if (S.bg === "rink" && tq < T.mask) {
    // game time: the 108.8 mph shot
    const shot = clamp((tq - T.hardest) / 0.5);
    cast.push({ who: "pucky", x: tq < T.felt ? 200 + shot * 1100 : 820, y: tq < T.felt ? 1300 : 1330, s: 0.95, mood: tq < T.hardest ? "proud" : tq < T.felt ? "scared" : "dizzy", flip: false });
    props = <g>
      {tq >= T.hardest && tq < T.felt && [0, 1, 2, 3].map((i) => <path key={i} d={`M${200 + shot * 1100 - 200 - i * 70} ${1260 + i * 30} h-260`} stroke={INK} strokeWidth={8} strokeLinecap="round" opacity={1 - i * 0.2} />)}
      {tq >= T.mph - 0.1 && tq < T.felt && <g transform={`translate(540,1000) scale(${ease((tq - T.mph + 0.1) / 0.25, 2)}) rotate(-3)`}>
        <rect x={-380} y={-140} width={760} height={280} rx={26} fill="#1a130b" stroke="#efe4cc" strokeWidth={10} />
        <text x={0} y={-10} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={150} fill="#efe4cc">108.8</text>
        <text x={0} y={60} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={48} fill="#efe4cc">MPH · {tq >= T.chara ? "ZDENO CHARA · 2012" : "HARDEST SHOT"}</text>
        <text x={0} y={115} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={28} fill="#bfae8a">source: NHL.com</text></g>}
      <Word x={820} y={1080} age={tq - T.felt - 0.2} text="OUCH!" size={110} />
    </g>;
  } else if (S.bg === "rink" && tq < T.swap) {
    // Biscuit's mask: BONK x3
    const hits = [T.every, T.single, T.day];
    const last = hits.reduce((m, h) => (tq >= h ? h : m), -1);
    const k = last > 0 ? clamp((tq - last) / 0.35) : 0;
    cast.push({ who: "biscuit", x: 790, y: 1200, s: 1.0, mood: last > 0 ? "grumpy" : "talk" });
    cast.push({ who: "pucky", x: last > 0 ? 450 - Math.sin(k * Math.PI) * 200 : 260, y: 1300 - Math.sin(k * Math.PI) * 60, s: 0.8, mood: last > 0 ? "dizzy" : "proud", rot: last > 0 ? -k * 40 : 0 });
    props = <g>{hits.map((h, i) => <Word key={i} x={640} y={900 - i * 40} age={tq - h} text="BONK!" size={120} rot={i % 2 ? 8 : -8} />)}</g>;
  } else if (S.bg === "rink") {
    // swap: a gloved hand grabs warm Pucky, drops in a frozen buddy
    const g = clamp((tq - T.swapsW + 0.3) / 0.6);
    cast.push({ who: "pucky", x: 330 + (g > 0.5 ? (g - 0.5) * 2 * -700 : 0), y: 1300 - (g > 0.5 ? (g - 0.5) * 2 * 500 : 0), s: 0.95, mood: g > 0 ? "shock" : "sweat" });
    props = <g>
      {g <= 0 && [0, 1, 2].map((i) => <path key={i} d={`M${420 + (i - 1) * 70} ${1130 - ((tq * 2 + i / 3) % 1) * 80} q12 -20 0 -40 q-12 -20 0 -40`} stroke={INK} strokeWidth={6} fill="none" />)}
      {g > 0 && <Glove x={g < 0.5 ? 420 + 700 * (1 - g * 2) : 420 - (g - 0.5) * 2 * 700} y={1240 - (g > 0.5 ? (g - 0.5) * 2 * 500 : 0)} rot={180} />}
      {tq >= T.swapsW + 0.3 && <g transform={`translate(780,${1330 - (1 - ease((tq - T.swapsW - 0.3) / 0.3, 1.5)) * 400})`}><PlainPuck s={1.35} frost /><text x={0} y={-110} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={56} fill={INK}>brrr!</text></g>}
    </g>;
  } else if (S.bg === "board") {
    cast.push({ who: "helmy", x: 800, y: 1230, s: 0.95, mood: "wow" });
    const k = clamp((tq - T.colour - 0.8) / 1.2);
    props = <g>
      <text x={540} y={390} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={50} fill="#efe9dc">NHL TEST: COLOUR-CHANGE PUCK</text>
      <g transform="translate(330,680)"><PlainPuck s={1.1} shade="#b8b0c4" label="COLD" /></g>
      <path d="M470 680 h120 l-24 -18 M590 680 l-24 18" stroke="#efe9dc" strokeWidth={8} fill="none" strokeLinecap="round" />
      <g transform="translate(760,680)"><PlainPuck s={1.1} shade={k < 0.5 ? "#b8b0c4" : "#2b2b2b"} label="WARM" /></g>
    </g>;
  } else {
    const shades = tq >= T.coolW - 0.15;
    cast.push({ who: "pucky", x: 540, y: 1300, s: 1.15, mood: shades ? "proud" : "bliss", shades });
    props = <g>{shades && [0, 1, 2, 3].map((i) => { const a = ((tq * 1.5 + i / 4) % 1); return <text key={i} x={300 + i * 160} y={1060 - a * 120} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={60} fill="#fff" stroke={INK} strokeWidth={4} paintOrder="stroke" opacity={1 - a}>✦</text>; })}
      <Word x={540} y={980} age={tq - T.coolW} text="COOL!" size={140} /></g>;
  }

  const draw = (c: Cast) => {
    const D = DRAW[c.who];
    const talk = spk === c.who;
    const open = mouth(c.who);
    const bounce = talk ? Math.abs(Math.sin(tq * 14)) * 18 : Math.abs(Math.sin(tq * 5 + c.x)) * 6;
    const sq = talk ? open * 0.08 : 0;
    const arm = talk ? Math.sin(tq * 16) * 26 : Math.sin(tq * 4 + c.x) * 8;
    const s = (c.s ?? 1) * 1.55;
    return <g key={c.who} transform={`translate(${c.x},${c.y - bounce - (c.hop ?? 0)}) rotate(${c.rot ?? 0}) scale(${s * (c.flip ? -1 : 1) * (1 + sq)},${s * (1 - sq)})`}>
      <ellipse cx={0} cy={150} rx={120} ry={14} fill={INK} opacity={0.3} />
      <D p={{ open, blink: (ffr + Math.round(c.x)) % 37 === 0, look: spk && spk !== c.who ? 10 : 0, arm, mood: c.mood ?? "talk", t: tq, shades: c.shades }} />
    </g>;
  };

  const iris = tq < IRIS ? 1400 : interpolate(tq, [IRIS, IRIS + 0.5], [1400, 0], { extrapolateRight: "clamp" });
  const title = tq >= TZ && tq < REW_END; // "REWIND" intertitle
  const flick = 0.05 + rnd(ffr * 3) * 0.08;
  const chunk = CHUNKS.find((c, k) => t >= c[0].start - 0.04 && t < (CHUNKS[k + 1]?.[0].start ?? 99) - 0.04 && t <= c[c.length - 1].end + 0.4);
  const outro = tq >= END;

  return (
    <AbsoluteFill style={{ background: "#0b0805", overflow: "hidden" }}>
      <Sequence from={Math.round((4.95 + D) * FPS)}><Audio src={staticFile("ep/pucky_day_retro.mp3")} startFrom={Math.round(4.95 * FPS)} /></Sequence>
      <Sequence from={Math.round((23.38 + SH_A) * FPS)}><Audio src={staticFile("ep/pucky_day_retro.mp3")} startFrom={Math.round(23.38 * FPS)} endAt={Math.round(25.66 * FPS)} /></Sequence>
      <Sequence from={Math.round((28.38 + SH_B) * FPS)}><Audio src={staticFile("ep/pucky_day_retro.mp3")} startFrom={Math.round(28.38 * FPS)} endAt={Math.round(29.28 * FPS)} /></Sequence>
      {/* loud SFX hook at frame 0 */}
      <Audio src={staticFile("brand/impact.wav")} volume={0.9} />
      <Sequence from={3} durationInFrames={40}><Audio src={staticFile("whoosh.wav")} volume={0.6} /></Sequence>
      <Sequence from={Math.round(0.2 * FPS)} durationInFrames={150}><Audio src={staticFile("sfx/crowd.wav")} volume={0.35} /></Sequence>
      <Sequence from={Math.round(2.45 * FPS)} durationInFrames={40}><Audio src={staticFile("brand/impact.wav")} volume={0.7} /></Sequence>
      <Sequence from={Math.round(2.55 * FPS)} durationInFrames={40}><Audio src={staticFile("sfx/boing.wav")} volume={0.45} /></Sequence>
      <Sequence from={Math.round(TZ * FPS)} durationInFrames={40}><Audio src={staticFile("sfx/scrape.wav")} volume={0.35} /></Sequence>
      <Audio src={staticFile("music_retro_long.mp3")} volume={(f) => (f / FPS < END ? 0.14 : 0.35)} />
      <Audio src={staticFile("sfx/film_crackle_long.wav")} volume={0.3} />
      {SHOTS.slice(1).map((s) => <Sequence key={s.from} from={Math.round(s.from * FPS)} durationInFrames={30}><Audio src={staticFile(s.chapter ? "whoosh.wav" : "pop.wav")} volume={s.chapter ? 0.35 : 0.2} /></Sequence>)}
      <Sequence from={Math.round((T.wake + 0.3) * FPS)} durationInFrames={60}><Audio src={staticFile("brand/ding.wav")} volume={0.5} /></Sequence>
      <Sequence from={Math.round((T.bounce + 0.1) * FPS)} durationInFrames={40}><Audio src={staticFile("sfx/boing.wav")} volume={0.4} /></Sequence>
      <Sequence from={Math.round((T.slaps + 0.15) * FPS)} durationInFrames={40}><Audio src={staticFile("brand/impact.wav")} volume={0.6} /></Sequence>
      <Sequence from={Math.round((T.game - 0.2) * FPS)} durationInFrames={130}><Audio src={staticFile("sfx/crowd.wav")} volume={0.3} /></Sequence>
      {[T.every, T.single, T.day].map((h) => <Sequence key={h} from={Math.round(h * FPS)} durationInFrames={30}><Audio src={staticFile("brand/impact.wav")} volume={0.45} /></Sequence>)}
      <Sequence from={Math.round((T.swapsW + 0.3) * FPS)} durationInFrames={30}><Audio src={staticFile("whoosh.wav")} volume={0.45} /></Sequence>
      <Sequence from={Math.round(T.coolW * FPS)} durationInFrames={40}><Audio src={staticFile("brand/rimshot.wav")} volume={0.55} /></Sequence>
      <Sequence from={Math.round((END + 0.1) * FPS)} durationInFrames={40}><Audio src={staticFile("sfx/honk.wav")} volume={0.35} /></Sequence>

      <RetroCtx.Provider value={true}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <RetroDefs />
          <g transform={cam}>
            <g filter="url(#retroInk)">
              <Set bg={S.bg} t={tq} />
              {props}
              {cast.map(draw)}
            </g>
          </g>
        </svg>
      </RetroCtx.Provider>

      {tq >= REW_END && !outro && chapter && <div style={{ position: "absolute", left: 50, top: 120, display: "flex", gap: 12, alignItems: "center", fontFamily: KID_FONT, fontWeight: 700 }}>
        <div style={{ padding: "6px 16px", background: "#1a130b", color: "#efe4cc", fontSize: 40, borderRadius: 10, border: "4px solid #efe4cc" }}>{chapter[0]}</div>
        <div style={{ padding: "4px 12px", background: "#efe4cc", color: INK, fontSize: 28, border: `4px solid ${INK}` }}>{chapter[1]}</div></div>}
      {!title && chunk && tq < IRIS && <div style={{ position: "absolute", top: 1560, left: 60, right: 170, textAlign: "center" }}>
        <span style={{ display: "inline-block", padding: "12px 28px", background: "#1a130b", border: "6px solid #efe4cc", borderRadius: 18, fontFamily: KID_FONT, fontWeight: 700, fontSize: 80, lineHeight: 1.1, color: "#efe4cc", letterSpacing: 2, transform: `scale(${t - chunk[0].start < 0.08 ? 0.9 + (t - chunk[0].start) * 1.25 : 1})` }}>
          {chunk.map((w, k) => <span key={k} style={{ color: w.keyword || /\d/.test(w.display) ? "#f5c542" : undefined }}>{(k ? " " : "") + w.display.replace(/^…/, "").toUpperCase()}</span>)}</span></div>}

      {/* cold-open hook graphics: bold top text, 108.8 card, arrow */}
      {tq < TZ && <div style={{ position: "absolute", top: 150, left: 50, right: 50, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700 }}>
        <div style={{ display: "inline-block", padding: "14px 30px", background: "#efe4cc", color: INK, border: `8px solid ${INK}`, borderRadius: 20, fontSize: 84, lineHeight: 1.05, transform: "rotate(-2deg)", boxShadow: `10px 10px 0 ${INK}` }}>POV: YOU'RE A<br />HOCKEY PUCK</div></div>}
      {tq < 2.45 && <div style={{ position: "absolute", top: 520, left: 0, right: 0, display: "flex", justifyContent: "center", fontFamily: KID_FONT, fontWeight: 700 }}>
        <div style={{ transform: `scale(${0.85 + 0.15 * ease(tq / 0.2, 2.2)}) rotate(3deg)`, padding: "10px 40px 16px", background: "#1a130b", color: "#efe4cc", border: "8px solid #efe4cc", borderRadius: 24, textAlign: "center" }}>
          <div style={{ fontSize: 150, lineHeight: 1, color: "#f5c542" }}>108.8 MPH</div>
          <div style={{ fontSize: 42, letterSpacing: 3 }}>HARDEST SHOT EVER</div>
          <div style={{ fontSize: 26, color: "#bfae8a" }}>source: NHL.com</div></div></div>}
      {tq < 2.45 && (() => {
        const [scx, scy, scz] = S.cam; const cxx = Math.min(Math.max(scx, 540 / scz), 1080 - 540 / scz), cyy = Math.min(Math.max(scy, 960 / scz), 1920 - 960 / scz);
        const pxw = 330 + ease(tq / 2.4, 1.3) * 340; const tx = 540 + (pxw - cxx) * scz, ty = 960 + (1215 - cyy) * scz;
        return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <path d={`M900 930 Q${(900 + tx) / 2 + 120} ${(930 + ty) / 2 - 40} ${tx + 30} ${ty - 30}`} stroke={INK} strokeWidth={26} fill="none" strokeLinecap="round" />
          <path d={`M900 930 Q${(900 + tx) / 2 + 120} ${(930 + ty) / 2 - 40} ${tx + 30} ${ty - 30}`} stroke="#f5c542" strokeWidth={12} fill="none" strokeLinecap="round" />
          <g transform={`translate(${tx + 30},${ty - 30}) rotate(${Math.atan2(ty - 30 - (930 + ty) / 2 + 40, tx + 30 - (900 + tx) / 2 - 120) * 180 / Math.PI})`}><path d="M10 0 L-50 -36 L-38 0 L-50 36 Z" fill="#f5c542" stroke={INK} strokeWidth={8} strokeLinejoin="round" /></g>
          <text x={880} y={905} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={60} fill="#efe4cc" stroke={INK} strokeWidth={12} paintOrder="stroke" transform="rotate(-6 880 905)">POOR PUCKY!</text>
        </svg>;
      })()}

      {title && <div style={{ position: "absolute", inset: 0, background: "radial-gradient(#efe4cc, #b9a681)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: KID_FONT, fontWeight: 700, color: INK }}>
        <div style={{ border: `10px double ${INK}`, borderRadius: 40, padding: "40px 40px", margin: "0 60px", textAlign: "center" }}>
          <div style={{ fontSize: 60, letterSpacing: 8 }}>◀◀ REWIND ◀◀</div>
          <div style={{ fontSize: 130, lineHeight: 1.05 }}>5:00 AM</div>
          <div style={{ fontSize: 50, marginTop: 14, letterSpacing: 6 }}>· THAT MORNING ·</div>
        </div></div>}

      <FilmOverlay seed={ffr} />
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: flick }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs><mask id="irisPD"><rect width={1080} height={1920} fill="#fff" /><circle cx={540} cy={960} r={iris} fill="#000" /></mask></defs>
        <rect width={1080} height={1920} fill="#0b0805" mask="url(#irisPD)" />
      </svg>

      {/* outro: THE END → follow + octopus, the whole gang bouncing */}
      {outro && <AbsoluteFill style={{ background: "radial-gradient(#efe4cc, #b9a681)" }}>
        <RetroCtx.Provider value={true}>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
            <RetroDefs />
            <g filter="url(#retroInk)">
              {(["helmy", "zam", "clubby", "biscuit", "pucky"] as const).map((w, i) => {
                const x = [200, 540, 880, 300, 760][i], y = [1060, 1000, 1060, 1420, 1420][i];
                const D = DRAW[w];
                return <g key={w} transform={`translate(${x},${y - Math.abs(Math.sin(tq * 9 + i)) * 50}) scale(1.25)`}><D p={{ open: 0.6, blink: false, look: 0, arm: Math.sin(tq * 14 + i) * 30, mood: "bliss", t: tq }} /></g>;
              })}
            </g>
          </svg>
        </RetroCtx.Provider>
        <div style={{ position: "absolute", top: 300, width: 1080, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, color: INK, transform: `scale(${ease(((tq - END) % 1.1) / 0.2, 2)})` }}>
          <div style={{ fontSize: tq < FOLLOW ? 130 : 96, lineHeight: 1.05, padding: "0 60px" }}>{tq < FOLLOW ? "THE END" : "FOLLOW FOR MORE!"}</div>
          {tq >= FOLLOW + 0.7 && <div style={{ fontSize: 56, marginTop: 20 }}>DID YOU FIND THE OCTOPUS?</div>}
        </div>
        <FilmOverlay seed={ffr + 7} />
      </AbsoluteFill>}

      <div style={{ position: "absolute", top: 60, left: 50, padding: "6px 16px", border: "4px solid #efe4cc", borderRadius: 12, fontFamily: KID_FONT, fontWeight: 700, fontSize: 30, color: "#efe4cc", background: "#1a130bcc", letterSpacing: 2 }}>ZAM · A DAY WITH PUCKY</div>
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: interpolate(t, [DUR - 0.2, DUR], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
    </AbsoluteFill>
  );
};
