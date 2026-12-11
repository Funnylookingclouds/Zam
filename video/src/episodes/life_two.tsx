// "Life of a Puck #2: One Puck, One Game" – 58 s. Six 10-second blocks, each with its own LOOK + MUSIC + GRAPHICS so the
// viewer gets something new every ~10 s: 1 sepia freezer · 2 purple lab · 3 pop-art comic · 4 8-bit race · 5 VHS fan cam ·
// 6 gold lounge → back into the freezer (loops to frame 0).
// Facts: game pucks are frozen (~ -10 °C) so they don't bounce (NHL.com "Professor of the Puck"); colour-changing pucks
// are purple when cold, since 2019 (Cronkite News); hardest shot 108.8 mph, Zdeno Chara, 2012 All-Star Skills (NHL.com);
// fans usually keep pucks that fly into the stands – a tradition, not a rule (ESPN / The Hockey Writers).
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import WORDS_RAW from "../data/life_two_words.json";
import { KID_FONT, RetroCtx, useKidFont } from "../heads/Heads";
import { DRAW, Mood, mouthOpen } from "../mascots/Gang";
import { W, clamp, ease } from "./heads_cupday";
import { FilmOverlay, RetroDefs } from "./retro_sheet";
import { Octo } from "./retro_puckyday";

const FPS = 60;
const INK = "#1f1810";
const PURPLE = "#a855f7";
const RAW = WORDS_RAW as W[];
const PLACE: Record<string, number> = {
  p_freezer: 0.15, h_bounce: 2.9, b_chill: 6.3,
  p_purple: 10.2, h_cold: 12.0, z_grape: 15.0, c_game: 17.6,
  c_slap: 20.3, h_hardest: 23.4, p_whee: 27.3,
  p_cheetah: 32.0, z_wait: 34.3, p_high: 36.6,
  a_mine: 41.3, h_keep: 43.3, b_retire: 47.0,
  a_home: 50.3, p_fancy: 52.0, a_fresh: 53.3, p_again: 55.2,
};
const SRC: Record<string, [number, number]> = {};
RAW.forEach((w) => { const s = SRC[w.segment]; SRC[w.segment] = s ? [s[0], w.end] : [w.start, w.end]; });
const WORDS: W[] = RAW.map((w) => { const d = PLACE[w.segment] - SRC[w.segment][0]; return { ...w, start: w.start + d, end: w.end + d }; });
const S = (id: string) => PLACE[id];
const E = (id: string) => PLACE[id] + SRC[id][1] - SRC[id][0];
const wIn = (id: string, d: string) => WORDS.find((w) => w.segment === id && w.display.toLowerCase().replace(/[^a-z0-9']/g, "").startsWith(d))!.start;

const END = 58.0;
export const LIFE_TWO_FRAMES = Math.round(END * FPS);
const BL = [0, 10, 20, 30, 40, 50, 56.6];
const T = {
  hop: 8.0, thunk: 8.75, tint: 9.2,
  zamIn: 14.6, lick: E("z_grape") + 0.1, clubIn: 17.3, yank: E("c_game") + 0.2,
  wind: S("c_slap"), blam: E("c_slap") + 0.12, panels: 23.2, gauge: 23.7, burst: 27.2,
  go: 31.6, ramp: 35.6, launch: 37.5, over: 38.5,
  fall: 40.0, catchT: 40.9, contract: S("a_mine") + 0.5, jumboH: 43.2, jumboB: 46.9, run: 48.7,
  point: S("a_fresh") + 0.3, door: 54.3, flick: 55.0, slam: 56.0,
};
type Who = "pucky" | "zam" | "biscuit" | "helmy" | "clubby" | "agenty";
const CODE: Record<string, Who> = { p: "pucky", z: "zam", b: "biscuit", h: "helmy", c: "clubby", a: "agenty" };
const rnd = (k: number) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const SEGWORDS: Record<string, W[]> = {};
WORDS.forEach((w) => { (SEGWORDS[w.segment] ??= []).push(w); });
const CHUNKS: W[][] = (() => {
  const out: W[][] = []; let cur: W[] = [];
  WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (cur.length === 3 || /[.?!,:…]$/.test(w.display) || !n || n.segment !== w.segment) { out.push(cur); cur = []; } });
  return out;
})();
const blockAt = (t: number) => (t >= BL[6] ? 0 : BL.slice(0, 6).reduce((k, b, i) => (t >= b ? i : k), 0));

type Cast = { key: string; who: Who; x: number; y: number; s?: number; mood?: Mood; flip?: boolean; rot?: number; hop?: number; sq?: number; arm?: number; frost?: number; purple?: number; shiver?: boolean };
type Shot = [number, number, number, number]; // from, x, y, zoom
const SHOTS: Shot[][] = [
  [[0, 540, 1150, 1.5], [2.75, 300, 980, 1.6], [6.15, 800, 1150, 1.5], [7.6, 540, 1050, 1.0], [9.0, 540, 1180, 1.75], [BL[6], 540, 1150, 1.5]],
  [[10, 540, 1200, 1.6], [11.8, 680, 1100, 1.2], [14.5, 540, 1150, 1.0], [16.1, 430, 1200, 1.45], [17.3, 780, 1200, 1.5], [18.6, 540, 1100, 1.0]],
  [[20, 540, 960, 1.0], [21.4, 470, 1050, 1.3], [T.blam, 540, 960, 1.0]],
  [[30, 540, 960, 1.0], [34.2, 330, 1340, 1.6], [35.45, 540, 960, 1.0]],
  [[40, 540, 760, 1.0], [41.1, 620, 1100, 1.35], [43.2, 540, 960, 1.0], [46.85, 800, 420, 1.6], [48.6, 540, 960, 1.0]],
  [[50, 560, 1100, 1.05], [51.9, 700, 1200, 1.6], [53.2, 380, 1150, 1.5], [54.25, 620, 1100, 1.05], [55.95, 880, 1120, 1.45]],
];
const ALLCUTS = SHOTS.flat().map((s) => s[0]).filter((x) => x > 0 && !BL.includes(x));

// ------------------------------------------------------------ sets
const Freezer: React.FC<{ t: number }> = ({ t }) => <g>
  <rect width={1080} height={1920} fill="#dfe6e8" />
  {Array.from({ length: 12 }).map((_, r) => Array.from({ length: 6 }).map((__, c) => <rect key={`${r}-${c}`} x={c * 190 - 20} y={r * 170} width={180} height={160} rx={10} fill="#e9eff0" stroke="#b9c2c4" strokeWidth={4} />))}
  {[760, 1020].map((y) => <g key={y}><rect x={0} y={y} width={1080} height={26} fill="#a9b3b5" stroke={INK} strokeWidth={6} />
    {Array.from({ length: 9 }).map((_, i) => i === 1 && y === 1020 ? null : <g key={i} transform={`translate(${70 + i * 120},${y - 16})`}><ellipse cx={0} cy={0} rx={44} ry={16} fill="#1a1612" stroke={INK} strokeWidth={4} /><rect x={-44} y={-22} width={88} height={22} fill="#26211b" /><ellipse cx={0} cy={-22} rx={44} ry={16} fill="#3a342b" stroke={INK} strokeWidth={4} /></g>)}</g>)}
  <path d={`M0 0 H1080 V120 ${Array.from({ length: 14 }).map((_, i) => `L${1080 - i * 80} ${120 + (i % 2 ? 70 + (i % 3) * 25 : 0)}`).join(" ")} L0 130 Z`} fill="#f7f9f9" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
  <rect x={0} y={1420} width={1080} height={500} fill="#eef2f2" stroke={INK} strokeWidth={6} />
  {Array.from({ length: 26 }).map((_, i) => { const y = (rnd(i) * 1920 + t * 110 * (0.6 + rnd(i + 4))) % 1920; const x = rnd(i + 9) * 1080 + Math.sin(t * 2 + i) * 20; return <text key={i} x={x} y={y} fontFamily={KID_FONT} fontWeight={700} fontSize={30 + rnd(i) * 22} fill="#fff" stroke={INK} strokeWidth={3} paintOrder="stroke">✱</text>; })}
  <Octo x={960} y={990} t={t} s={0.42} />
  <g transform="translate(990,560)"><rect x={-16} y={0} width={32} height={220} rx={16} fill="#fbf7ee" stroke={INK} strokeWidth={5} /><circle cx={0} cy={232} r={26} fill="#5f574a" stroke={INK} strokeWidth={5} /><rect x={-7} y={170 + Math.sin(t * 2) * 4} width={14} height={62} fill="#5f574a" /><text x={-40} y={30} textAnchor="end" fontFamily={KID_FONT} fontWeight={700} fontSize={40} fill={INK}>−10°</text></g>
</g>;
const Frost: React.FC<{ t: number; k: number }> = ({ t, k }) => k <= 0 ? null : <g opacity={k}>
  <path d="M-100 -52 Q-60 -78 0 -80 Q60 -78 100 -52" stroke="#fff" strokeWidth={16} fill="none" strokeLinecap="round" />
  {Array.from({ length: 7 }).map((_, i) => <path key={i} d={`M${-84 + i * 28} 80 l9 ${30 + rnd(i + 3) * 26} l9 ${-30 - rnd(i + 3) * 26} Z`} fill="#fbf7ee" stroke={INK} strokeWidth={3} />)}
  {Array.from({ length: 6 }).map((_, i) => <path key={`s${i}`} transform={`translate(${-90 + rnd(i) * 180},${-30 + rnd(i + 9) * 90}) scale(${0.5 + 0.4 * Math.abs(Math.sin(t * 5 + i))})`} d="M0 -14 V14 M-14 0 H14 M-10 -10 L10 10 M10 -10 L-10 10" stroke="#fff" strokeWidth={4} />)}
</g>;
const Lab: React.FC<{ t: number }> = ({ t }) => <g>
  <rect width={1080} height={1920} fill="#2a2350" />
  {Array.from({ length: 10 }).map((_, i) => <rect key={i} x={0} y={i * 200} width={1080} height={100} fill="#30295c" />)}
  {/* CRT monitor */}
  <g transform="translate(250,560)"><rect x={-190} y={-150} width={380} height={300} rx={40} fill="#4b4470" stroke={INK} strokeWidth={8} /><rect x={-160} y={-120} width={320} height={240} rx={26} fill="#0d0a1f" />
    <path d={`M-150 0 ${Array.from({ length: 30 }).map((_, i) => `L${-150 + i * 10} ${Math.sin(i * 0.8 + t * 8) * (40 + 20 * Math.sin(t))}`).join(" ")}`} stroke="#d8b4fe" strokeWidth={6} fill="none" />
    <text x={0} y={100} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={30} fill="#d8b4fe">PUCK SCAN</text></g>
  {/* shelves with flasks */}
  <rect x={560} y={600} width={500} height={20} fill="#4b4470" stroke={INK} strokeWidth={5} />
  {[0, 1, 2, 3].map((i) => { const x = 620 + i * 120; const c = ["#d8b4fe", "#67e8f9", "#f0abfc", "#a5b4fc"][i]; return <g key={i}><path d={`M${x - 16} 520 V470 H${x + 16} V520 L${x + 40} 598 H${x - 40} Z`} fill="#ffffff22" stroke={INK} strokeWidth={5} /><path d={`M${x - 30} 565 L${x + 30} 565 L${x + 38} 596 H${x - 38} Z`} fill={c} />
    {[0, 1].map((j) => { const a = (t * 0.9 + i * 0.3 + j * 0.5) % 1; return <circle key={j} cx={x + Math.sin(t * 4 + i + j) * 8} cy={560 - a * 140} r={8 + j * 4} fill="none" stroke={c} strokeWidth={4} opacity={1 - a} />; })}</g>; })}
  <Octo x={1000} y={540} t={t} s={0.34} />
  {/* lab table */}
  <rect x={120} y={1400} width={840} height={40} rx={10} fill="#5d5585" stroke={INK} strokeWidth={7} />
  <rect x={170} y={1440} width={30} height={300} fill="#3d3566" stroke={INK} strokeWidth={6} /><rect x={880} y={1440} width={30} height={300} fill="#3d3566" stroke={INK} strokeWidth={6} />
  <rect x={0} y={1740} width={1080} height={180} fill="#1b1638" />
</g>;
const Halftone: React.FC<{ id: string; c: string; bg: string }> = ({ id, c, bg }) => <defs><pattern id={id} width={26} height={26} patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><rect width={26} height={26} fill={bg} /><circle cx={13} cy={13} r={6} fill={c} /></pattern></defs>;
const Panel: React.FC<{ x: number; y: number; w: number; h: number; fill: string; children?: React.ReactNode; clip: string; shake?: number }> = ({ x, y, w, h, fill, children, clip, shake = 0 }) => <g transform={`translate(${shake},${shake * 0.6})`}>
  <defs><clipPath id={clip}><rect x={x} y={y} width={w} height={h} /></clipPath></defs>
  <rect x={x + 14} y={y + 14} width={w} height={h} fill={INK} />
  <g clipPath={`url(#${clip})`}><rect x={x} y={y} width={w} height={h} fill={fill} />{children}</g>
  <rect x={x} y={y} width={w} height={h} fill="none" stroke={INK} strokeWidth={12} />
</g>;
const Burst: React.FC<{ x: number; y: number; r: number; fill: string; rot?: number; n?: number }> = ({ x, y, r, fill, rot = 0, n = 14 }) => <path transform={`translate(${x},${y}) rotate(${rot})`} d={Array.from({ length: n * 2 }).map((_, i) => { const a = (i / (n * 2)) * Math.PI * 2, rr = i % 2 ? r * 0.62 : r * (0.9 + rnd(i) * 0.2); return `${i ? "L" : "M"}${Math.cos(a) * rr} ${Math.sin(a) * rr}`; }).join(" ") + "Z"} fill={fill} stroke={INK} strokeWidth={10} strokeLinejoin="round" />;
const ComicText: React.FC<{ x: number; y: number; text: string; size: number; fill: string; rot?: number; sc?: number }> = ({ x, y, text, size, fill, rot = 0, sc = 1 }) => <text x={x} y={y} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={size} fill={fill} stroke={INK} strokeWidth={size / 9} paintOrder="stroke" transform={`rotate(${rot} ${x} ${y}) translate(${x * (1 - sc)},${y * (1 - sc)}) scale(${sc})`}>{text}</text>;
const PIX = 20;
const Cheetah: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => {
  const px = (cx: number, cy: number, c: string, w = 1, h = 1) => <rect key={`${cx}-${cy}-${c}`} x={cx * PIX} y={cy * PIX} width={w * PIX} height={h * PIX} fill={c} />;
  const O = "#f59e0b", K = "#1c1917";
  return <g transform={`translate(${x - 140},${y - 80})`} shapeRendering="crispEdges">
    {px(1, 2, O, 9, 3)}{px(10, 0, O, 3, 3)}{px(12, 1, K)}{px(13, 2, K)}{px(0, 1, O, 1, 1)}{px(-1, 0, O)}
    {[[2, 2], [4, 3], [6, 2], [8, 3], [3, 4], [7, 4]].map(([a, b]) => px(a, b, K))}
    {(f % 2 ? [[1, 5], [3, 6], [8, 5], [10, 6]] : [[2, 6], [3, 5], [9, 6], [9, 5]]).map(([a, b]) => px(a, b, O))}
    {px(10, -1, O)}{px(12, -1, O)}
  </g>;
};
const Ramp: React.FC<{ x: number; y: number }> = ({ x, y }) => <g shapeRendering="crispEdges">{Array.from({ length: 8 }).map((_, i) => <rect key={i} x={x + i * PIX} y={y - (i + 1) * PIX} width={PIX} height={(i + 1) * PIX} fill={i % 2 ? "#ef4444" : "#fbbf24"} />)}</g>;
const Stands: React.FC<{ t: number }> = ({ t }) => <g>
  <rect width={1080} height={1920} fill="#2b2f45" />
  {Array.from({ length: 9 }).map((_, r) => <g key={r}><rect x={0} y={260 + r * 150} width={1080} height={150} fill={r % 2 ? "#3a3f5c" : "#343954"} />
    {Array.from({ length: 8 }).map((_, c) => { const x = 60 + c * 140 + (r % 2) * 70, y = 330 + r * 150 + Math.abs(Math.sin(t * 6 + r + c * 1.7)) * -14; const col = ["#ef4444", "#3b82f6", "#facc15", "#22c55e", "#f97316", "#e5e7eb"][(r * 3 + c) % 6];
      return (r >= 5 && c >= 2 && c <= 5) ? null : <g key={c}><circle cx={x} cy={y} r={38} fill={col} stroke={INK} strokeWidth={5} /><circle cx={x - 12} cy={y - 6} r={5} fill={INK} /><circle cx={x + 12} cy={y - 6} r={5} fill={INK} /><path d={`M${x - 12} ${y + 12} q12 10 24 0`} stroke={INK} strokeWidth={4} fill="none" />
        {(r + c) % 3 === 0 && <path d={`M${x + 34} ${y} l${24 + Math.sin(t * 8 + c) * 10} -60`} stroke={INK} strokeWidth={6} />}</g>; })}</g>)}
  {/* jumbotron */}
  <rect x={580} y={200} width={440} height={380} rx={16} fill="#111" stroke={INK} strokeWidth={10} />
  {/* glass */}
  <rect x={0} y={1440} width={1080} height={480} fill="#9fb4c7" opacity={0.25} stroke="#e5edf5" strokeWidth={6} />
  <rect x={0} y={1640} width={1080} height={280} fill="#e8f1f8" />
  <Octo x={110} y={1340} t={t} s={0.4} />
</g>;
const Lounge: React.FC<{ t: number; door: number }> = ({ t, door }) => <g>
  <defs><radialGradient id="lgSpot" cx="0.5" cy="0.45" r="0.6"><stop offset="0" stopColor="#7f1d1d" /><stop offset="1" stopColor="#2a0707" /></radialGradient></defs>
  <rect width={1080} height={1920} fill="url(#lgSpot)" />
  {Array.from({ length: 8 }).map((_, r) => Array.from({ length: 7 }).map((__, c) => <path key={`${r}-${c}`} d={`M${c * 170 + (r % 2) * 85} ${140 + r * 170} l30 50 l-30 50 l-30 -50 Z`} fill="none" stroke="#d4a017" strokeWidth={3} opacity={0.35} />))}
  {[640, 900].map((y, si) => <g key={y}><rect x={40} y={y} width={720} height={26} fill="#a16207" stroke={INK} strokeWidth={6} />
    {Array.from({ length: 5 }).map((_, i) => si === 1 && i === 3 ? <Octo key={i} x={130 + i * 140} y={y - 44} t={t} s={0.42} /> : <g key={i} transform={`translate(${130 + i * 140},${y})`}><rect x={-20} y={-30} width={40} height={30} fill="#d4a017" stroke={INK} strokeWidth={4} />
      <ellipse cx={0} cy={-46} rx={44} ry={16} fill="#facc15" stroke={INK} strokeWidth={4} /><rect x={-44} y={-62} width={88} height={16} fill="#eab308" /><ellipse cx={0} cy={-62} rx={44} ry={16} fill="#fde047" stroke={INK} strokeWidth={4} />
      <path d={`M${-20 + Math.sin(t * 3 + i) * 10} -70 l6 -12 l6 12 l-6 12 Z`} fill="#fff" opacity={0.7 + 0.3 * Math.sin(t * 5 + i)} /></g>)}</g>)}
  <g transform="translate(560,300)"><rect x={-110} y={-80} width={220} height={160} fill="#fef3c7" stroke="#a16207" strokeWidth={14} /><text x={0} y={10} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={44} fill="#b91c1c" transform="rotate(-10)">SIGNED!</text></g>
  {/* gold freezer */}
  <g transform="translate(930,0)"><rect x={-120} y={880} width={240} height={560} rx={24} fill="#eab308" stroke={INK} strokeWidth={9} />
    <rect x={-100} y={900} width={200} height={520} fill="#e0f2fe" />
    {door > 0 && Array.from({ length: 6 }).map((_, i) => { const a = (t * 1.3 + i / 6) % 1; return <circle key={i} cx={-90 * a * door - 40} cy={1000 + i * 60} r={30 + a * 40} fill="#fff" opacity={(1 - a) * 0.8 * door} />; })}
    <g transform={`translate(-120,0) scale(${1 - 1.3 * door},1)`}><rect x={0} y={880} width={240} height={560} rx={24} fill="#facc15" stroke={INK} strokeWidth={9} /><rect x={196} y={1100} width={20} height={130} rx={10} fill="#a16207" /><text x={120} y={980} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={36} fill="#7c2d12">FREEZER</text></g></g>
  <rect x={0} y={1440} width={1080} height={480} fill="#5b2a0e" />
  {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={0} y={1440 + i * 80} width={1080} height={4} fill="#3b1a08" />)}
  <path d="M440 0 L180 1500 L1000 1500 L700 0 Z" fill="#fff7d6" opacity={0.12} />
</g>;

// ------------------------------------------------------------ cast per block
const castFor = (b: number, tq: number, tail: boolean): Cast[] => {
  const shiverK = (on: boolean) => on ? (rnd(Math.floor(tq * 24) * 7) - 0.5) * 14 : 0;
  if (b === 0) {
    const P: Cast = { key: "p", who: "pucky", x: 540 + shiverK(true), y: 1220, s: 1.0, mood: "scared", frost: 1, arm: 40 + Math.sin(tq * 40) * 20 };
    if (tail) return [{ key: "h", who: "helmy", x: 230, y: 960, s: 0.6, mood: "sad" }, { key: "b", who: "biscuit", x: 850, y: 1230, s: 0.72, mood: "smug", frost: 0.7 }, { ...P, mood: "scared" }];
    if (tq < E("p_freezer")) P.mood = "shock";
    else if (tq < T.hop) P.mood = tq >= S("b_chill") ? "grumpy" : "sad";
    else if (tq < T.thunk) { const k = clamp((tq - T.hop) / (T.thunk - T.hop)); P.hop = Math.sin(k * Math.PI) * 360; P.mood = "determined"; P.x = 540; }
    else { const a = tq - T.thunk; P.sq = a < 0.25 ? 0.35 * (1 - a / 0.25) : 0; P.mood = tq >= T.tint ? "shock" : "dizzy"; P.purple = clamp((tq - T.tint) / 0.6); }
    const H: Cast = { key: "h", who: "helmy", x: 230, y: 960, s: 0.6, mood: tq >= S("h_bounce") && tq < E("h_bounce") + 0.3 ? "talk" : tq >= T.thunk ? "wow" : "proud" };
    const B: Cast = { key: "b", who: "biscuit", x: 850, y: 1230, s: 0.72, mood: tq >= S("b_chill") && tq < T.hop ? "smug" : tq >= T.thunk ? "laugh" : "tired", frost: 0.7 };
    return [H, B, P];
  }
  if (b === 1) {
    const P: Cast = { key: "p", who: "pucky", x: 540, y: 1250, s: 0.95, mood: tq < E("p_purple") + 0.2 ? "shock" : tq < T.lick ? "wow" : tq < T.lick + 0.8 ? "shock" : "sweat", purple: 1, frost: 0.5 };
    if (tq >= T.lick && tq < T.lick + 0.6) { P.sq = 0.15; P.x = 560; }
    if (tq >= T.yank) { const k = clamp((tq - T.yank) / 0.7); P.x = lerp(540, 1500, ease(k, 0)); P.y = 1250 - Math.sin(k * Math.PI) * 300; P.rot = k * 400; P.mood = "scared"; }
    const H: Cast = { key: "h", who: "helmy", x: 830, y: 1020, s: 0.75, mood: tq < S("h_cold") ? "wow" : tq < E("h_cold") + 0.2 ? "talk" : tq >= T.lick ? "shock" : "proud", flip: true };
    const out: Cast[] = [H, P];
    if (tq >= T.zamIn) { const k = ease(clamp((tq - T.zamIn) / 0.35), 1.6); out.unshift({ key: "z", who: "zam", x: lerp(-200, tq >= T.lick - 0.3 && tq < T.lick + 0.7 ? 330 : 220, k), y: 1160, s: 0.8, mood: tq < S("z_grape") ? "starry" : tq < T.lick ? "love" : tq < T.lick + 0.8 ? "bliss" : "laugh" }); }
    if (tq >= T.clubIn) { const k = ease(clamp((tq - T.clubIn) / 0.3), 2); out.push({ key: "c", who: "clubby", x: 880, y: lerp(2200, 1300, k), s: 0.7, mood: tq < E("c_game") + 0.1 ? "angry" : "determined", arm: 80 }); }
    return out;
  }
  if (b === 2) return []; // comic draws its own
  if (b === 3) return [];
  if (b === 4) {
    const A: Cast = { key: "a", who: "agenty", x: 540, y: 1150, s: 1.0, mood: tq < T.catchT ? "shock" : tq < S("a_mine") ? "wow" : tq < E("a_mine") + 0.3 ? "smug" : tq < T.run ? "proud" : "laugh", arm: tq >= T.catchT && tq < T.run ? 70 : undefined };
    if (tq >= T.run) { const k = clamp((tq - T.run) / 1.1); A.x = lerp(540, 1400, k * k); A.hop = Math.abs(Math.sin(tq * 14)) * 50; }
    let P: Cast = { key: "p", who: "pucky", x: 540, y: -300, s: 0.6, mood: "scared", rot: 0 };
    if (tq < T.catchT) { const k = clamp((tq - T.fall) / (T.catchT - T.fall)); P = { ...P, x: lerp(700, 790, k), y: lerp(-300, 1180, k * k), rot: k * 720 }; }
    else { const a = tq - T.catchT; P = { ...P, x: 790, y: 1180, sq: a < 0.2 ? 0.3 : 0, mood: tq < S("h_keep") ? "dizzy" : "sad" }; if (tq >= T.run) { P.x = A.x + 250; P.hop = A.hop; } }
    return [A, P];
  }
  // lounge
  const A: Cast = { key: "a", who: "agenty", x: 330, y: 1180, s: 0.95, mood: tq < E("a_home") + 0.2 ? "proud" : tq < S("a_fresh") ? "smug" : tq < T.flick ? "wink" : tq < T.slam ? "determined" : "laugh", arm: tq >= T.point && tq < T.flick ? 90 : undefined };
  let P: Cast = { key: "p", who: "pucky", x: 690, y: 1240, s: 0.75, mood: tq < S("p_fancy") ? "wow" : tq < S("a_fresh") ? "starry" : tq < T.door ? "love" : "shock" };
  if (tq >= T.flick) { const k = clamp((tq - T.flick) / (T.slam - T.flick - 0.1)); P = { ...P, x: lerp(690, 900, k), y: lerp(1240, 1140, k) - Math.sin(k * Math.PI) * 340, rot: -k * 540, s: lerp(0.75, 0.5, k), mood: "scared" }; }
  if (tq >= T.slam - 0.05) P = { ...P, x: -999 };
  return [A, P];
};

// ------------------------------------------------------------ the show
export const LifeTwo: React.FC = () => {
  useKidFont();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const b = blockAt(t);
  const tail = t >= BL[6];
  const fpsQ = b === 3 ? 8 : 12;
  const tq = Math.floor(t * fpsQ) / fpsQ;
  const ffr = Math.floor(t * 12);
  const cur = WORDS.find((w) => t >= w.start - 0.04 && t <= w.end + 0.12);
  const spk = cur ? CODE[cur.segment[0]] : null;
  const segId = cur?.segment ?? null;
  const mouth = (who: string) => (spk === who && segId ? mouthOpen(SEGWORDS[segId], tq) : 0);

  const list = SHOTS[b];
  const sh = list.reduce((k, s) => (tq >= s[0] ? s : k), list[0]);
  const cz = sh[3], cx = Math.min(Math.max(sh[1], 540 / cz), 1080 - 540 / cz), cy = Math.min(Math.max(sh[2], 960 / cz), 1920 - 960 / cz);
  const hand = b === 4 ? 3 : 1;
  const jx = (rnd(ffr) - 0.5) * 6 * hand + (b === 4 ? Math.sin(t * 2.3) * 14 : 0), jy = (rnd(ffr + 99) - 0.5) * 8 * hand + (b === 4 ? Math.sin(t * 1.7) * 10 : 0);
  const hit = (at: number, d = 0.3) => tq >= at && tq < at + d;
  const shake = hit(T.thunk) || hit(T.blam, 0.4) || hit(T.catchT) || hit(T.slam) ? (rnd(ffr * 5) - 0.5) * 40 : 0;
  const cam = `translate(${540 - cx * cz + jx + shake}, ${960 - cy * cz + jy}) scale(${cz})`;

  const cast = castFor(b, tq, tail);
  const tf = (q: Cast) => {
    const talk = spk === q.who, open = mouth(q.who);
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
  const draw = (q: Cast, floor = 1300) => {
    const { s, str } = tf(q);
    return <g key={q.key}>
      <ellipse cx={q.x} cy={Math.max(q.y, floor) + 150 * s * 0.85} rx={130 * s * 0.8} ry={16 * s * 0.6} fill={INK} opacity={q.y < floor - 100 ? 0.12 : 0.3} />
      <g transform={str}>{body(q)}</g>
    </g>;
  };
  const extras = (list: Cast[]) => <>
    {list.filter((q) => (q.purple ?? 0) > 0.01).map((q) => <g key={`pu${q.key}`} transform={tf(q).str} opacity={q.purple} filter="url(#purpleTone)">{body(q)}</g>)}
    {list.filter((q) => (q.frost ?? 0) > 0.01).map((q) => <g key={`fr${q.key}`} transform={tf(q).str}><Frost t={tq} k={q.frost!} /></g>)}
  </>;
  const Word: React.FC<{ x: number; y: number; at: number; text: string; size?: number; rot?: number; fill?: string; dur?: number }> = ({ x, y, at, text, size = 120, rot = -8, fill = "#fff", dur = 0.8 }) => {
    const age = tq - at; if (age < 0 || age > dur) return null;
    return <text x={x} y={y} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={size * (age < 0.1 ? 0.5 + age * 6 : 1.05)} fill={fill} stroke={INK} strokeWidth={size / 10} paintOrder="stroke" transform={`rotate(${rot} ${x} ${y})`}>{text}</text>;
  };

  // ---------------- scenes ----------------
  let scene: React.ReactNode = null;
  if (b === 0) {
    scene = <RetroCtx.Provider value={true}><g filter="url(#retroInk)"><Freezer t={tq} />{cast.map((q) => draw(q, 1330))}
      <Word x={540} y={900} at={T.thunk} text="THUNK." size={130} rot={-4} fill="#efe4cc" />
      <Word x={800} y={700} at={T.hop + 0.05} text="BOING?" size={100} rot={6} fill="#efe4cc" dur={0.6} />
      <Word x={540} y={850} at={0.0} text="BRRR!" size={120} rot={-6} fill="#efe4cc" dur={tail ? 0 : 0.7} /></g>
      {extras(cast)}
      {tq >= T.tint && !tail && <g opacity={clamp((tq - T.tint) / 0.6)}>{Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M540 1220 L${540 + Math.cos(i * 0.449 + tq) * 1300} ${1220 + Math.sin(i * 0.449 + tq) * 1300} L${540 + Math.cos(i * 0.449 + 0.15 + tq) * 1300} ${1220 + Math.sin(i * 0.449 + 0.15 + tq) * 1300} Z`} fill={PURPLE} opacity={0.18} />)}</g>}
    </RetroCtx.Provider>;
  } else if (b === 1) {
    const zam = cast.find((q) => q.key === "z"), rest = cast.filter((q) => q.key !== "p");
    scene = <g>
      <g filter="url(#labTone)"><Lab t={tq} />{rest.map((q) => draw(q, 1300))}</g>
      {/* thermometer meter */}
      {tq >= S("h_cold") - 0.2 && <g transform={`translate(860,1300) scale(${ease((tq - S("h_cold") + 0.2) / 0.25, 2)})`}>
        <rect x={-26} y={-330} width={52} height={330} rx={26} fill="#f5f3ff" stroke={INK} strokeWidth={7} /><circle cx={0} cy={10} r={44} fill={PURPLE} stroke={INK} strokeWidth={7} />
        <rect x={-14} y={-300 + 270 * (1 - clamp((tq - S("h_cold")) / 1.2))} width={28} height={300 - 270 * (1 - clamp((tq - S("h_cold")) / 1.2))} fill={PURPLE} />
        <text x={-60} y={-280} textAnchor="end" fontFamily={KID_FONT} fontWeight={700} fontSize={44} fill="#e9d5ff" stroke={INK} strokeWidth={6} paintOrder="stroke">COLD!</text></g>}
      {draw(cast.find((q) => q.key === "p")!, 1300)}
      {extras(cast.filter((q) => q.key === "p"))}
      {zam && tq >= T.lick - 0.15 && tq < T.lick + 0.55 && <path d={`M${zam.x + 60} 1190 Q${(zam.x + 540) / 2} ${1120 - 60 * Math.sin((tq - T.lick) * 8)} 480 1220`} stroke="#f472b6" strokeWidth={38} fill="none" strokeLinecap="round" />}
      <Word x={460} y={1000} at={T.lick} text="SLURP!" size={120} rot={-6} fill="#f9a8d4" />
      <Word x={760} y={980} at={wIn("c_game", "game")} text="TWEET!" size={110} rot={8} fill="#fde047" />
      <Word x={540} y={900} at={S("p_purple")} text="?!" size={170} rot={-6} fill="#e9d5ff" />
    </g>;
  } else if (b === 2) {
    const A = tq < T.panels, C = tq >= T.burst;
    const wind = clamp((tq - T.wind) / (T.blam - T.wind));
    const swing = tq >= T.blam ? -60 * (1 - clamp((tq - T.blam) / 0.5)) : 45 * wind;
    const pan = hit(T.blam, 0.4) || hit(T.burst, 0.4) ? (rnd(ffr * 3) - 0.5) * 30 : 0;
    const gauge = clamp((tq - T.gauge) / 2.0);
    const mph = Math.min(108.8, Math.round(ease(gauge, 0.3) * 1088) / 10);
    const Club: Cast = { key: "c", who: "clubby", x: 420, y: 1090, s: 1.0, mood: tq < wIn("c_slap", "slap") ? "smug" : tq < T.blam ? "determined" : "laugh", rot: swing, arm: 70 };
    const Pk: Cast = { key: "p", who: "pucky", x: tq < T.blam ? 780 : lerp(780, 1600, clamp((tq - T.blam) / 0.3)), y: 1280, s: 0.7, mood: tq < T.blam ? "scared" : "shock", rot: tq >= T.blam ? (tq - T.blam) * 900 : 0 };
    const Hm: Cast = { key: "h", who: "helmy", x: 260, y: 600, s: 0.62, mood: tq < S("h_hardest") ? "wow" : tq < E("h_hardest") ? "talk" : "starry" };
    const streakX = ((tq - T.panels) * 1400) % 1500 - 200;
    const Pf: Cast = { key: "pf", who: "pucky", x: streakX, y: 1150, s: 0.6, mood: "laugh", rot: tq * 900 };
    const bk = clamp((tq - T.burst) / 2.6);
    const Pb: Cast = { key: "pb", who: "pucky", x: lerp(100, 1000, bk), y: lerp(1500, 260, bk) - Math.sin(bk * Math.PI) * 200, s: lerp(0.8, 1.2, bk), mood: "laugh", rot: Math.sin(tq * 10) * 20 };
    scene = <g>
      <Halftone id="htY" c="#fbbf24" bg="#fde047" /><Halftone id="htC" c="#38bdf8" bg="#7dd3fc" /><Halftone id="htR" c="#ef4444" bg="#f87171" /><Halftone id="htP" c="#f472b6" bg="#f9a8d4" />
      <rect width={1080} height={1920} fill="url(#htP)" />
      {A && <Panel x={40} y={200} w={1000} h={1280} fill="url(#htC)" clip="pA" shake={pan}>
        <rect x={40} y={1340} width={1000} height={140} fill="#e0f2fe" />
        {tq >= T.blam && <Burst x={760} y={1250} r={560 * ease((tq - T.blam) / 0.2, 1.5)} fill="url(#htR)" rot={tq * 40} />}
        {tq >= T.blam && <Burst x={760} y={1250} r={330 * ease((tq - T.blam) / 0.2, 1.5)} fill="#fde047" rot={-tq * 60} />}
        {draw(Club, 1340)}{draw(Pk, 1340)}
        {tq >= T.blam && <ComicText x={540} y={720} text="KA-BLAM!" size={175} fill="#fff" rot={-8} sc={ease((tq - T.blam) / 0.2, 2.5)} />}
        <g><rect x={60} y={220} width={560} height={80} fill="#fef08a" stroke={INK} strokeWidth={6} /><text x={80} y={278} fontFamily={KID_FONT} fontWeight={700} fontSize={44} fill={INK}>MEANWHILE, ON THE ICE…</text></g>
      </Panel>}
      {!A && <>
        <Panel x={40} y={200} w={1000} h={640} fill="url(#htY)" clip="pT" shake={pan}>
          {draw(Hm, 9999)}
          <g transform="translate(730,600)">
            <path d="M-230 0 A230 230 0 0 1 230 0" fill="#fff" stroke={INK} strokeWidth={10} />
            {Array.from({ length: 12 }).map((_, i) => { const a = Math.PI + (i / 11) * Math.PI; return <path key={i} d={`M${Math.cos(a) * 200} ${Math.sin(a) * 200} L${Math.cos(a) * 225} ${Math.sin(a) * 225}`} stroke={i > 8 ? "#ef4444" : INK} strokeWidth={8} />; })}
            <path d={`M0 0 L${Math.cos(Math.PI + (mph / 120) * Math.PI) * 190} ${Math.sin(Math.PI + (mph / 120) * Math.PI) * 190}`} stroke="#ef4444" strokeWidth={14} strokeLinecap="round" />
            <circle r={22} fill={INK} />
            <text x={0} y={-60} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={64} fill={INK}>{mph.toFixed(1)}</text>
            <text x={0} y={-10 + 60} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={36} fill={INK}>MPH</text></g>
          <g><rect x={60} y={220} width={760} height={110} fill="#fef08a" stroke={INK} strokeWidth={6} /><text x={80} y={270} fontFamily={KID_FONT} fontWeight={700} fontSize={42} fill={INK}>NHL RECORD · ZDENO CHARA · 2012</text><text x={80} y={315} fontFamily={KID_FONT} fontWeight={700} fontSize={28} fill="#7c2d12">source: NHL.com · All-Star Skills</text></g>
        </Panel>
        <Panel x={40} y={870} w={1000} h={610} fill="url(#htR)" clip="pB" shake={pan}>
          {Array.from({ length: 10 }).map((_, i) => <rect key={i} x={((i * 230 - tq * 1600) % 1300 + 1300) % 1300 - 150} y={940 + i * 52} width={260} height={14} fill="#fff" opacity={0.8} />)}
          {!C && draw(Pf, 9999)}
          {!C && tq >= S("h_hardest") + 1.4 && <ComicText x={540} y={1420} text="ZOOOM!" size={120} fill="#fde047" rot={-4} />}
          {C && <path d={`M${lerp(100, 1000, bk) - 60} 1480 l40 -90 l60 30 l30 -80 l50 40`} stroke={INK} strokeWidth={10} fill="none" />}
        </Panel>
        {C && <><path d={`M60 1500 Q500 ${1400 - bk * 400} ${lerp(100, 1000, bk)} ${lerp(1500, 260, bk)}`} stroke="#fff" strokeWidth={30} strokeDasharray="40 30" fill="none" opacity={0.8} />
          {draw(Pb, 9999)}<ComicText x={540} y={830} text="WHEEEE!" size={170} fill="#fff" rot={-10} sc={ease((tq - S("p_whee")) / 0.2, 2)} />
          <Burst x={lerp(100, 1000, bk)} y={lerp(1500, 260, bk) + 120} r={90} fill="#fde047" rot={tq * 90} n={9} /></>}
      </>}
    </g>;
  } else if (b === 3) {
    // 8-bit race
    const L = [640, 1000, 1360];
    const race = clamp((tq - T.go) / 1.6);
    const pX = lerp(170, 760, ease(race, 0)), chX = lerp(170, 560, race), zX = tq < S("z_wait") ? lerp(170, 300, race) : lerp(300, 200, clamp((tq - S("z_wait")) / 1.2));
    const scroll = tq < T.go ? 0 : (tq - T.go) * 900;
    const rampX = 1300 - (tq - T.ramp) * 360;
    const up = clamp((tq - T.launch) / 0.9);
    const Pk: Cast = { key: "p", who: "pucky", x: pX, y: L[0] - 70 - up * 1100, s: 0.6, mood: tq < S("p_high") ? (tq < T.go ? "determined" : "laugh") : tq < T.launch ? "shock" : "scared", rot: up * 360 };
    const Zm: Cast = { key: "z", who: "zam", x: zX, y: L[2] - 60, s: 0.5, mood: tq < S("z_wait") ? "determined" : "sweat", hop: Math.abs(Math.sin(tq * 12)) * 20 };
    const count = tq < T.go ? ["3", "2", "1", "GO!"][Math.min(3, Math.floor((tq - 30) / 0.4))] : tq < T.go + 0.4 ? "GO!" : null;
    scene = <g>
      <rect width={1080} height={1920} fill="#0b1020" />
      {Array.from({ length: 50 }).map((_, i) => <rect key={i} x={((rnd(i) * 1200 - scroll * 0.2 * (0.5 + rnd(i + 3))) % 1200 + 1200) % 1200 - 60} y={rnd(i + 7) * 1920} width={8} height={8} fill="#fff" opacity={0.4 + 0.6 * rnd(i + 1)} />)}
      <Octo x={960} y={1800} t={tq} s={0.4} />
      {L.map((y, i) => <g key={i} shapeRendering="crispEdges"><rect x={0} y={y} width={1080} height={60} fill={["#16a34a", "#ca8a04", "#2563eb"][i]} />
        {Array.from({ length: 14 }).map((_, j) => <rect key={j} x={((j * 100 - scroll) % 1400 + 1400) % 1400 - 100} y={y + 20} width={50} height={20} fill="#ffffff55" />)}
        <rect x={0} y={y + 60} width={1080} height={20} fill="#000" /><text x={20} y={y + 50} fontFamily="monospace" fontWeight={700} fontSize={36} fill="#fff">{["P1", "CPU", "P2"][i]}</text></g>)}
      {tq >= T.ramp && rampX > -200 && <Ramp x={rampX} y={L[0]} />}
      <g filter="url(#pixTone)">{draw(Pk, 9999)}{draw(Zm, 9999)}</g>
      <Cheetah x={chX} y={L[1] - 20} f={Math.floor(tq * 8)} />
      {count && <text x={540} y={420} textAnchor="middle" fontFamily="monospace" fontWeight={900} fontSize={230} fill={count === "GO!" ? "#22c55e" : "#fde047"} stroke="#000" strokeWidth={14} paintOrder="stroke">{count}</text>}
      {tq >= T.over && <g shapeRendering="crispEdges"><rect x={90} y={330} width={900} height={240} fill="#000" stroke="#ef4444" strokeWidth={12} />
        <text x={540} y={470} textAnchor="middle" fontFamily="monospace" fontWeight={900} fontSize={120} fill="#ef4444">GAME OVER</text>
        {Math.floor(tq * 3) % 2 === 0 && <text x={540} y={540} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={46} fill="#fde047">FOLLOW TO CONTINUE ▶</text>}</g>}
      <Word x={pX + 40} y={L[0] - 300} at={T.launch} text="BOING!" size={100} rot={-8} fill="#fde047" />
    </g>;
  } else if (b === 4) {
    const jumboWho: Who | null = tq >= T.jumboB ? "biscuit" : tq >= T.jumboH ? "helmy" : null;
    const J: Cast | null = jumboWho ? { key: "j", who: jumboWho, x: 800, y: 450, s: 0.55, mood: jumboWho === "helmy" ? (tq < E("h_keep") ? "talk" : "proud") : "smug" } : null;
    scene = <g>
      <g filter="url(#vhsTone)"><Stands t={tq} />
        <defs><clipPath id="jumbo"><rect x={596} y={216} width={408} height={348} rx={8} /></clipPath></defs>
        <g clipPath="url(#jumbo)"><rect x={596} y={216} width={408} height={348} fill={jumboWho === "biscuit" ? "#1e3a8a" : "#134e4a"} />{J && <g>{draw(J, 9999)}</g>}
          <text x={800} y={556} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={34} fill="#fde047">{J ? (jumboWho === "helmy" ? "FUN FACT!" : "GOALIE CAM") : "FAN CAM!"}</text>
          {Array.from({ length: 18 }).map((_, i) => <rect key={i} x={596} y={216 + i * 20} width={408} height={4} fill="#000" opacity={0.25} />)}</g>
        {cast.map((q) => draw(q, 1300))}
        {tq >= T.contract && tq < T.run && <g transform={`translate(330,1000) rotate(-8) scale(${ease((tq - T.contract) / 0.25, 2)})`}><rect x={-120} y={-150} width={240} height={300} fill="#fff" stroke={INK} strokeWidth={7} />
          {[0, 1, 2, 3].map((i) => <rect key={i} x={-90} y={-110 + i * 40} width={180 - i * 20} height={12} fill="#9ca3af" />)}
          <text x={0} y={90} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={40} fill="#dc2626">SIGN HERE ✗</text><path d="M-90 120 H90" stroke={INK} strokeWidth={4} /></g>}
        <Word x={790} y={900} at={T.catchT} text="GOTCHA!" size={110} rot={6} fill="#fde047" />
        <Word x={330} y={300} at={T.fall} text="INCOMING!" size={90} rot={-4} fill="#fff" dur={0.9} />
      </g>
    </g>;
  } else {
    const door = tq >= T.door && tq < T.slam ? ease(clamp((tq - T.door) / 0.3), 1.2) : 0;
    scene = <g><Lounge t={tq} door={door} />{cast.map((q) => draw(q, 1320))}
      {tq < T.flick && <ellipse cx={690} cy={1430} rx={170} ry={40} fill="#be123c" stroke={INK} strokeWidth={6} />}
      {tq >= S("p_fancy") && tq < T.door && Array.from({ length: 10 }).map((_, i) => { const a = (tq * 0.8 + i / 10) % 1; return <path key={i} transform={`translate(${690 + Math.cos(i * 2.3) * 220 * a},${1150 + Math.sin(i * 2.3) * 200 * a}) scale(${1 - a})`} d="M0 -26 L7 -7 L26 0 L7 7 L0 26 L-7 7 L-26 0 L-7 -7 Z" fill="#fde047" />; })}
      <Word x={900} y={820} at={T.slam} text="SLAM!" size={130} rot={6} fill="#fde047" />
      <Word x={620} y={1000} at={S("p_fancy")} text="✨ FANCY ✨" size={90} rot={-6} fill="#fde047" />
    </g>;
  }

  // ---------------- transitions (0.35 s at every block change) ----------------
  const tr = [10, 20, 30, 40, 50, BL[6]].map((at, i) => ({ at, i, a: t - at + 0.15 })).find((x) => x.a >= 0 && x.a < 0.35);
  const trans = tr && (() => {
    const k = tr.a / 0.35, cover = 1 - Math.abs(k - 0.43) / 0.57;
    if (tr.i === 0) return <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle, #f5d0fe ${k * 60}%, ${PURPLE} ${k * 100}%)`, opacity: cover }} />;
    if (tr.i === 1) return <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: cover, transform: `skewX(-12deg) translateX(${(k - 0.5) * 400}px)` }}><div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(#ef4444 30%, transparent 32%)", backgroundSize: "40px 40px" }} /></div>;
    if (tr.i === 2) return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }} shapeRendering="crispEdges">{Array.from({ length: 12 * 22 }).map((_, j) => rnd(j) < cover * 1.2 ? <rect key={j} x={(j % 12) * 90} y={Math.floor(j / 12) * 90} width={90} height={90} fill={["#000", "#22c55e", "#0b1020"][j % 3]} /> : null)}</svg>;
    if (tr.i === 3) return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: cover }}>{Array.from({ length: 96 }).map((_, j) => <rect key={j} x={0} y={j * 20} width={1080} height={20} fill={`hsl(0,0%,${Math.floor(rnd(j + ffr * 31) * 100)}%)`} />)}</svg>;
    if (tr.i === 4) return <div style={{ position: "absolute", inset: 0, background: "#facc15", opacity: cover, clipPath: `circle(${cover * 120}% at 50% 55%)` }} />;
    return <div style={{ position: "absolute", inset: 0, background: "#f8fafc", opacity: cover }} />;
  })();

  // ---------------- captions (style per block) ----------------
  const chunk = CHUNKS.find((q, k) => t >= q[0].start - 0.04 && t < (CHUNKS[k + 1]?.[0].start ?? 99) - 0.04 && t <= q[q.length - 1].end + 0.4);
  const CAP = [
    { bg: "#1a130b", bd: "#efe4cc", fg: "#efe4cc", kw: "#f5c542", font: KID_FONT },
    { bg: "#2e1065", bd: "#d8b4fe", fg: "#f5f3ff", kw: "#e879f9", font: KID_FONT },
    { bg: "#fef08a", bd: INK, fg: INK, kw: "#dc2626", font: KID_FONT },
    { bg: "#000", bd: "#22c55e", fg: "#86efac", kw: "#fde047", font: "monospace" },
    { bg: "#00000099", bd: "#fff", fg: "#fff", kw: "#facc15", font: KID_FONT },
    { bg: "#450a0a", bd: "#facc15", fg: "#fef3c7", kw: "#facc15", font: KID_FONT },
  ][b];

  const musicVol = (f: number) => { const tt = f / FPS; const talking = WORDS.some((w) => tt >= w.start - 0.1 && tt <= w.end + 0.15); return tt > 56.2 ? 0 : talking ? 0.2 : 0.42; };
  const sfx: [string, number, number, number?][] = [
    ["sfx/hiss.wav", 0.0, 0.25, 60], ["sfx/boing.wav", T.hop, 0.35], ["brand/impact.wav", T.thunk, 0.7], ["sfx/crickets.wav", T.thunk + 0.2, 0.3, 60], ["brand/riser.wav", T.tint, 0.35, 50], ["sfx/chime.wav", 3.5, 0.45],
    ["sfx/chime.wav", S("p_purple"), 0.5], ["sfx/beep.mp3", S("h_cold") + 0.2, 0.35], ["sfx/splash.wav", T.lick, 0.45], ["sfx/peep.mp3", wIn("c_game", "game"), 0.6], ["whoosh.wav", T.yank, 0.45],
    ["whoosh.wav", T.wind + 0.6, 0.4], ["brand/impact.wav", T.blam, 0.8], ["sfx/crowd.wav", T.blam + 0.1, 0.35, 120], ["brand/riser.wav", T.gauge, 0.3, 120], ["sfx/tape_rip.wav", T.burst, 0.5], ["sfx/boing.wav", T.burst + 0.3, 0.35],
    ["sfx/beep.mp3", 30.0, 0.5], ["sfx/beep.mp3", 30.4, 0.5], ["sfx/beep.mp3", 30.8, 0.5], ["sfx/peep.mp3", T.go, 0.5], ["sfx/boing.wav", T.launch, 0.5], ["sfx/honk.wav", T.over, 0.45],
    ["whoosh.wav", T.fall, 0.4], ["brand/impact.wav", T.catchT, 0.6], ["sfx/crowd.wav", T.catchT, 0.45, 150], ["pop.wav", T.contract, 0.5], ["sfx/chime.wav", S("h_keep") + 0.9, 0.45], ["brand/rimshot.wav", E("b_retire") + 0.1, 0.5], ["whoosh.wav", T.run, 0.4],
    ["sfx/chime.wav", S("p_fancy"), 0.5], ["sfx/hiss.wav", T.door, 0.4, 60], ["whoosh.wav", T.flick, 0.45], ["brand/impact.wav", T.slam, 0.8], ["sfx/scratch.wav", T.slam + 0.15, 0.5],
    // block-change stingers
    ["brand/riser.wav", 9.6, 0.25, 30], ["sfx/shutter.mp3", 19.9, 0.5], ["sfx/beep.mp3", 29.9, 0.3], ["sfx/vhs.wav", 39.85, 0.5, 40], ["brand/ding.wav", 49.9, 0.5], ["sfx/hiss.wav", BL[6] - 0.1, 0.4, 60],
  ];
  const card = (show: boolean, at: number, big: string, small: string, src: string, top = 250, theme = CAP) => show && tq >= at ? <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", fontFamily: theme.font, fontWeight: 700 }}>
    <div style={{ transform: `scale(${ease((tq - at) / 0.22, 2.2)}) rotate(-2deg)`, padding: "10px 40px 16px", background: theme.bg, color: theme.fg, border: `8px solid ${theme.bd}`, borderRadius: 24, textAlign: "center", maxWidth: 900 }}>
      <div style={{ fontSize: 76, lineHeight: 1.05, color: theme.kw }}>{big}</div><div style={{ fontSize: 38 }}>{small}</div><div style={{ fontSize: 26, opacity: 0.75 }}>source: {src}</div></div></div> : null;

  return (
    <AbsoluteFill style={{ background: "#0b0805", overflow: "hidden" }}>
      {Object.keys(PLACE).map((id) => <Sequence key={id} from={Math.round(PLACE[id] * FPS)}><Audio src={staticFile("ep/life-two.mp3")} startFrom={Math.max(0, Math.round((SRC[id][0] - 0.03) * FPS))} endAt={Math.round((SRC[id][1] + 0.08) * FPS)} /></Sequence>)}
      {[0.28, 0.56].map((d, i) => <Sequence key={`echo${i}`} from={Math.round((S("p_again") + d) * FPS)}><Audio src={staticFile("ep/life-two.mp3")} startFrom={Math.round((SRC.p_again[0] - 0.03) * FPS)} endAt={Math.round((SRC.p_again[1] + 0.08) * FPS)} volume={0.3 - i * 0.13} /></Sequence>)}
      <Audio src={staticFile("music_life_two.mp3")} volume={musicVol} />
      <Sequence from={0} durationInFrames={10 * FPS}><Audio src={staticFile("sfx/film_crackle_long.wav")} volume={0.2} /></Sequence>
      <Sequence from={Math.round(BL[6] * FPS)}><Audio src={staticFile("sfx/film_crackle_long.wav")} volume={0.2} /></Sequence>
      {ALLCUTS.map((at) => <Sequence key={at} from={Math.round(at * FPS)} durationInFrames={30}><Audio src={staticFile("whoosh.wav")} volume={0.16} /></Sequence>)}
      {sfx.map(([f, at, v, d], i) => <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={d ?? 90}><Audio src={staticFile(f)} volume={v} /></Sequence>)}

      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <RetroDefs />
        <defs>
          <filter id="purpleTone" x="-30%" y="-30%" width="160%" height="160%">
            <feColorMatrix type="matrix" values="0.21 0.41 0.08 0 0.30  0.09 0.17 0.03 0 0.05  0.27 0.53 0.10 0 0.42  0 0 0 1 0" />
            <feDropShadow dx="0" dy="0" stdDeviation="14" floodColor={PURPLE} floodOpacity="0.9" /></filter>
          <filter id="labTone"><feColorMatrix type="matrix" values="0.12 0.25 0.05 0 0.04  0.12 0.25 0.05 0 0.06  0.2 0.4 0.08 0 0.16  0 0 0 1 0" /></filter>
          <filter id="pixTone"><feComponentTransfer><feFuncR type="discrete" tableValues="0 0.4 0.8 1" /><feFuncG type="discrete" tableValues="0 0.4 0.8 1" /><feFuncB type="discrete" tableValues="0 0.4 0.8 1" /></feComponentTransfer></filter>
          <filter id="vhsTone"><feColorMatrix type="saturate" values="0.7" /><feComponentTransfer><feFuncB type="linear" slope="1.1" intercept="0.04" /></feComponentTransfer></filter>
        </defs>
        <g transform={cam}>{scene}</g>
      </svg>

      {/* per-block overlays */}
      {b === 0 && <><FilmOverlay seed={ffr} /><div style={{ position: "absolute", inset: 0, background: "#000", opacity: 0.05 + rnd(ffr * 3) * 0.07 }} /></>}
      {b === 1 && <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg, #00000040 0 3px, transparent 3px 7px)", boxShadow: "inset 0 0 220px #000" }} />}
      {b === 3 && <div style={{ position: "absolute", top: 170, left: 40, right: 40, display: "flex", justifyContent: "space-between", fontFamily: "monospace", fontWeight: 900, fontSize: 44, color: "#fff" }}><span>1P PUCKY</span><span style={{ color: "#fde047" }}>HI 108.8</span><span>LAP 1/1</span></div>}
      {b === 4 && <>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg, #ffffff10 0 2px, transparent 2px 5px)" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: ((t * 420) % 2300) - 200, height: 46, background: "linear-gradient(#ffffff00,#ffffff55,#ffffff00)" }} />
        <div style={{ position: "absolute", top: 150, right: 190, fontFamily: "monospace", fontWeight: 900, fontSize: 48, color: "#fff", textShadow: "3px 0 #f0f, -3px 0 #0ff" }}><span style={{ color: "#ef4444", opacity: Math.floor(t * 2) % 2 ? 1 : 0.2 }}>●</span> REC</div>
        <div style={{ position: "absolute", top: 1470, left: 60, fontFamily: "monospace", fontWeight: 900, fontSize: 40, color: "#fff", textShadow: "3px 0 #f0f, -3px 0 #0ff" }}>PLAY ▶ 00:{String(Math.floor(t - 40) + 12).padStart(2, "0")}</div>
      </>}
      {b === 5 && !tail && <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 260px #000" }} />}
      {tail && <><FilmOverlay seed={ffr} /><div style={{ position: "absolute", inset: 0, background: "#000", opacity: 0.05 + rnd(ffr * 3) * 0.07 }} /></>}

      {/* fact cards */}
      {card(b === 0 && !tail && tq < 7.9, 3.5, "−10 °C", "game pucks are frozen · so they don't bounce", "NHL.com")}
      {card(b === 1 && tq < T.zamIn, S("h_cold") + 1.0, "PURPLE = COLD", "colour-changing pucks · since 2019", "Cronkite News", 250)}
      {card(b === 4 && tq < T.jumboB - 0.1, S("h_keep") + 0.9, "FANS USUALLY KEEP IT!", "a hockey tradition · not a rule", "ESPN", 640)}

      {chunk && <div style={{ position: "absolute", top: 1560, left: 60, right: 170, textAlign: "center" }}>
        <span style={{ display: "inline-block", padding: "12px 28px", background: CAP.bg, border: `6px solid ${CAP.bd}`, borderRadius: b === 3 ? 0 : 18, fontFamily: CAP.font, fontWeight: 700, fontSize: b === 3 ? 66 : 76, lineHeight: 1.1, color: CAP.fg, letterSpacing: 2, transform: `rotate(${b === 2 ? -2 : 0}deg) scale(${t - chunk[0].start < 0.08 ? 0.9 + (t - chunk[0].start) * 1.25 : 1})` }}>
          {chunk.map((w, k) => <span key={k} style={{ color: w.keyword ? CAP.kw : undefined }}>{(k ? " " : "") + w.display.replace(/^…/, "").toUpperCase()}</span>)}</span></div>}

      {trans}
      <div style={{ position: "absolute", top: 60, left: 50, padding: "6px 16px", border: "4px solid #efe4cc", borderRadius: 12, fontFamily: KID_FONT, fontWeight: 700, fontSize: 30, color: "#efe4cc", background: "#1a130bcc", letterSpacing: 2 }}>ZAM · LIFE OF A PUCK #2</div>
    </AbsoluteFill>
  );
};
