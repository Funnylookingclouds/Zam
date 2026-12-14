// "WHY…? Football Edition #1 – Why Is a Football Black and White?" – 58 s, six 10-second blocks:
// 1 night pitch (kick-off gag) · 2 old black-and-white TV · 3 pop-art comic · 4 chalkboard tactics ·
// 5 colour burst (1970 colour TV) · 6 night pitch finale (paint gag) → loops back into frame 0.
// Facts: 1970 World Cup ball – black/white pattern designed to stand out on black-and-white TVs; earlier balls
// were mostly brown (FIFA.com "Telstar story"); 12 black pentagons + 20 white hexagons = 32 panels (FIFA.com);
// Mexico 1970 = first World Cup shown in colour, most viewers still had black-and-white sets (ESPN, Wikipedia).
// No brand names or logos: generic ball, generic boot, made-up fan colours.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import WORDS_RAW from "../data/football_bw_words.json";
import { KID_FONT, useKidFont, LitDefs, Bouncer, PuckyHead, Mood } from "../heads/Heads";
import { BolleyHead, KickyHead, GloveyHead, ReffyHead, CrazieHead } from "../heads/FootballHeads";
import { mouthOpen } from "../mascots/Gang";
import { W, clamp, ease } from "./heads_cupday";
import { FilmOverlay } from "./retro_sheet";
import { Octo } from "./retro_puckyday";

const FPS = 60;
const INK = "#2a1b2e";
const RAW = WORDS_RAW as W[];
const PLACE: Record<string, number> = {
  p_why: 0.15, o_zebra: 2.0, c_chant: 4.3,
  r_brown: 10.3, g_where: 13.3, p_air: 16.5,
  o_patches: 20.3, k_pop: 24.1, p_cool: 26.4,
  r_count: 30.3, o_quilt: 34.1, k_kick: 36.6,
  r_twist: 40.2, p_nothing: 45.2, r_nope: 46.8,
  c_paint: 50.3, g_see: 52.7, p_again: 56.0,
};
const SRC: Record<string, [number, number]> = {};
RAW.forEach((w) => { const s = SRC[w.segment]; SRC[w.segment] = s ? [s[0], w.end] : [w.start, w.end]; });
const WORDS: W[] = RAW.map((w) => { const d = PLACE[w.segment] - SRC[w.segment][0]; return { ...w, start: w.start + d, end: w.end + d }; });
const S = (id: string) => PLACE[id];
const E = (id: string) => PLACE[id] + SRC[id][1] - SRC[id][0];
const wIn = (id: string, d: string) => (WORDS.find((w) => w.segment === id && w.display.toLowerCase().replace(/[^a-z0-9']/g, "").startsWith(d)) ?? WORDS.find((w) => w.segment === id)!).start;
const SEGW: Record<string, W[]> = {};
WORDS.forEach((w) => { (SEGW[w.segment] ??= []).push(w); });

const END = 58.0;
export const FOOTBALL_BW_FRAMES = Math.round(END * FPS);
const BL = [0, 10, 20, 30, 40, 50];
const blockAt = (t: number) => BL.reduce((k, b, i) => (t >= b ? i : k), 0);

type Who = "pucky" | "bolley" | "kicky" | "glovey" | "reffy" | "crazie";
const CODE: Record<string, Who> = { p: "pucky", o: "bolley", k: "kicky", g: "glovey", r: "reffy", c: "crazie" };
const RIM: Record<Who, string> = { pucky: "#ff5a5f", bolley: "#4ade80", kicky: "#ffb347", glovey: "#c6ff5c", reffy: "#ffd23f", crazie: "#2ee6d6" };
const HEAD: Record<Who, React.FC<any>> = { pucky: PuckyHead, bolley: BolleyHead, kicky: KickyHead, glovey: GloveyHead, reffy: ReffyHead, crazie: CrazieHead };

const T = {
  slide: 5.75, kick: 6.45, dive: 6.75, goal: 7.15,
  ballDive: 15.75, ballLand: 16.2,
  pop: wIn("k_pop", "pop"),
  pent: wIn("r_count", "twelve"), hex: wIn("r_count", "twenty"), eq: wIn("o_quilt", "thirtytwo"),
  kicky4: 36.2, launch: E("k_kick") + 0.15,
  colour: wIn("r_twist", "colour"), twistCard: wIn("r_twist", "twist"), most: wIn("r_nope", "most"),
  splat: E("c_paint") + 0.1, bw: 52.45, wash: 54.4, puckIn: 55.3,
};

const rnd = (k: number) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const seg = (t: number) => Object.keys(PLACE).find((s) => t >= S(s) - 0.02 && t <= E(s) + 0.05);
const talkOf = (who: Who, t: number) => { const id = seg(t); return id && CODE[id[0]] === who ? mouthOpen(SEGW[id], t) : 0; };
const hopOf = (who: Who, t: number) => { const id = Object.keys(PLACE).find((s) => CODE[s[0]] === who && t >= S(s) && t < S(s) + 0.3); return id ? Math.sin(((t - S(id)) / 0.3) * Math.PI) * 46 : 0; };

// ------------------------------------------------------------------ props & sets
export const Stadium: React.FC<{ t: number; cheer?: number; octo?: boolean }> = ({ t, cheer = 0, octo }) => {
  const signs = ["GO BOLLEY!", "KICK IT!", "GLOVEY ❤", "REF! REF!", "I ❤ FOOTBALL"];
  return <g>
    <defs>
      <linearGradient id="fbSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#060a24" /><stop offset="1" stopColor="#1d2a6b" /></linearGradient>
      <radialGradient id="fbFl" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#fffbe0" /><stop offset="0.4" stopColor="#fff3b0" stopOpacity={0.6} /><stop offset="1" stopColor="#fff3b0" stopOpacity={0} /></radialGradient>
      <linearGradient id="fbBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff6c8" stopOpacity={0.35} /><stop offset="1" stopColor="#fff6c8" stopOpacity={0} /></linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#fbSky)" />
    {Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 3) * 260} r={2 + rnd(i + 5) * 2} fill="#fff" opacity={0.3 + 0.5 * Math.abs(Math.sin(t * 2 + i))} />)}
    {/* floodlight towers */}
    {[90, 990].map((x, k) => <g key={x}><path d={`M${x - 10} 760 L${x - 4} 150 L${x + 4} 150 L${x + 10} 760 Z`} fill="#2b2e3f" />
      <rect x={x - 70} y={90} width={140} height={70} rx={8} fill="#2b2e3f" stroke="#0b0d1a" strokeWidth={4} />
      {[0, 1, 2].map((j) => [0, 1].map((r) => <circle key={`${j}${r}`} cx={x - 44 + j * 44} cy={110 + r * 30} r={12} fill="#fffbe0" />))}
      <circle cx={x} cy={125} r={160} fill="url(#fbFl)" />
      <path d={`M${x - 60} 160 L${k ? 300 : 780} 1900 L${k ? 620 : 460} 1900 Z`} fill="url(#fbBeam)" /></g>)}
    {/* stands + crowd */}
    <rect x={0} y={300} width={1080} height={520} fill="#141a3d" />
    {Array.from({ length: 6 }).map((_, r) => <rect key={r} x={0} y={320 + r * 84} width={1080} height={10} fill="#232c5c" />)}
    {Array.from({ length: 6 }).map((_, r) => Array.from({ length: 16 }).map((__, c) => {
      const k = r * 16 + c, j = Math.max(0, Math.sin(t * 9 + k)) * (6 + cheer * 22);
      return <g key={k} transform={`translate(${30 + c * 68 + (r % 2) * 30},${380 + r * 84 - j})`}><circle r={20} fill={["#18b7a8", "#ff8a1f", "#ffd23f", "#ff5a8a", "#9b8cff"][k % 5]} opacity={0.75} /><circle cx={-6} cy={-4} r={3} fill="#0b0d1a" /><circle cx={6} cy={-4} r={3} fill="#0b0d1a" /></g>;
    }))}
    {signs.map((s, i) => <g key={s} transform={`translate(${120 + i * 210},${470 + (i % 2) * 150 - Math.max(0, Math.sin(t * 6 + i)) * (10 + cheer * 30)}) rotate(${Math.sin(t * 4 + i) * 6})`}>
      <rect x={-86} y={-34} width={172} height={60} rx={8} fill="#fff" stroke={INK} strokeWidth={5} /><text y={8} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={26} fill={INK}>{s}</text></g>)}
    {octo && <Octo x={1010} y={770} t={t} s={0.32} />}
    {/* ad boards (generic) */}
    <rect x={0} y={790} width={1080} height={50} fill="#0b0d1a" />
    {Array.from({ length: 6 }).map((_, i) => <text key={i} x={((i * 260 - t * 90) % 1560 + 1560) % 1560 - 240} y={827} fontFamily={KID_FONT} fontWeight={700} fontSize={34} fill={["#2ee6d6", "#ffd23f", "#ff5a8a"][i % 3]}>ZAM FOOTBALL ★</text>)}
    {/* pitch */}
    {Array.from({ length: 10 }).map((_, i) => <rect key={i} x={0} y={840 + i * 110} width={1080} height={110} fill={i % 2 ? "#2f9e44" : "#37b24d"} />)}
    <g stroke="#fff" strokeOpacity={0.6} strokeWidth={8} fill="none"><path d="M0 1450 H1080" /><ellipse cx={540} cy={1450} rx={260} ry={90} /><path d="M560 860 H1000 V1060 H560" /></g>
    {/* goal */}
    <g><rect x={640} y={880} width={380} height={200} fill="none" stroke="#fff" strokeWidth={14} />
      {Array.from({ length: 12 }).map((_, i) => <path key={"v" + i} d={`M${652 + i * 31} 886 V1078`} stroke="#fff" strokeOpacity={0.35} strokeWidth={3} />)}
      {Array.from({ length: 6 }).map((_, i) => <path key={"h" + i} d={`M646 ${900 + i * 30} H1014`} stroke="#fff" strokeOpacity={0.35} strokeWidth={3} />)}</g>
  </g>;
};

const BrownBall: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
  <defs><radialGradient id="bbG" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#c08a55" /><stop offset="1" stopColor="#6b4022" /></radialGradient></defs>
  <circle r={70} fill="url(#bbG)" stroke={INK} strokeWidth={6} />
  <path d="M-70 0 Q0 -30 70 0 M-50 -50 Q-10 0 -50 50 M50 -50 Q10 0 50 50" stroke="#4a2a14" strokeWidth={5} fill="none" />
  {[-12, 0, 12].map((d) => <path key={d} d={`M${d - 8} -40 l16 0`} stroke="#f3e3c3" strokeWidth={4} />)}
</g>;

export const Burst: React.FC<{ x: number; y: number; r: number; fill: string; rot?: number; n?: number }> = ({ x, y, r, fill, rot = 0, n = 12 }) => {
  const pts = Array.from({ length: n * 2 }, (_, i) => { const a = (i * Math.PI) / n + (rot * Math.PI) / 180; const rr = i % 2 ? r * 0.62 : r; return `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`; }).join(" ");
  return <polygon points={pts} fill={fill} stroke={INK} strokeWidth={8} strokeLinejoin="round" />;
};
export const Comic: React.FC<{ x: number; y: number; text: string; size: number; fill: string; rot?: number; sc?: number }> = ({ x, y, text, size, fill, rot = 0, sc = 1 }) =>
  <text x={x} y={y} textAnchor="middle" transform={`rotate(${rot} ${x} ${y}) translate(${x},${y}) scale(${sc}) translate(${-x},${-y})`} fontFamily={KID_FONT} fontWeight={700} fontSize={size} fill={fill} stroke={INK} strokeWidth={size * 0.12} paintOrder="stroke" strokeLinejoin="round">{text}</text>;
export const Word: React.FC<{ t: number; at: number; x: number; y: number; text: string; size: number; fill: string; rot?: number; dur?: number }> = ({ t, at, x, y, text, size, fill, rot = 0, dur = 1.3 }) =>
  t >= at && t < at + dur ? <Comic x={x} y={y} text={text} size={size} fill={fill} rot={rot} sc={ease((t - at) / 0.2, 2.4)} /> : null;

type Cast = { who: Who; x: number; y: number; s?: number; mood?: Mood; tilt?: number; op?: number; extra?: Record<string, unknown>; hop?: number };

// ------------------------------------------------------------------ camera shots [from, x, y, zoom]
const SHOTS: [number, number, number, number][] = [
  [0, 300, 1170, 1.6], [1.9, 700, 1170, 1.6], [4.2, 820, 560, 1.9], [5.55, 540, 1060, 1.0], [7.4, 800, 1000, 1.35], [8.7, 540, 1060, 1.05],
  [10, 540, 1060, 1.0], [10.4, 290, 1130, 1.55], [13.2, 760, 1080, 1.55], [15.6, 560, 1150, 1.0], [16.4, 240, 1330, 1.6], [17.9, 560, 1100, 1.0],
  [20, 540, 1060, 1.0], [20.2, 540, 1100, 1.4], [24.0, 830, 1180, 1.55], [T.pop - 0.05, 540, 1060, 1.4], [26.3, 250, 1180, 1.6], [27.9, 540, 1060, 1.0],
  [30, 540, 960, 1.0], [34.0, 760, 1170, 1.6], [36.4, 880, 1220, 1.4], [T.launch - 0.25, 540, 960, 1.0],
  [40, 540, 1080, 1.0], [40.2, 540, 1100, 1.45], [T.colour - 0.05, 540, 1000, 1.0], [45.1, 250, 1230, 1.6], [46.7, 540, 960, 1.0],
  [50, 760, 1170, 1.55], [T.splat - 0.15, 540, 1080, 1.0], [52.6, 560, 1060, 1.12], [T.wash - 0.1, 540, 1080, 1.0], [55.9, 300, 1170, 1.6],
];
const CUTS = SHOTS.map((s) => s[0]).filter((x) => x > 0 && !BL.includes(x));
const camAt = (t: number) => {
  let s = SHOTS[0]; SHOTS.forEach((q) => { if (t >= q[0]) s = q; });
  const z = s[3] * (1 + (t - s[0]) * 0.012);
  const x = clamp(s[1], 540 / z, 1080 - 540 / z), y = clamp(s[2], 960 / z, 1920 - 960 / z);
  return `translate(540,960) scale(${z}) translate(${-x},${-y})`;
};

export const FootballBW: React.FC = () => {
  useKidFont();
  const f = useCurrentFrame(); const t = f / FPS; const b = blockAt(t);

  const draw = (c: Cast) => {
    const H = HEAD[c.who];
    const tk = talkOf(c.who, t);
    return <g key={c.who} opacity={c.op ?? 1}>
      <Bouncer x={c.x} y={c.y} s={c.s ?? 1} hop={(c.hop ?? 0) + hopOf(c.who, t)} squash={tk * 0.5} tilt={c.tilt ?? 0} t={t} shadowO={0.6} shadowC="#05020f">
        <g filter={`url(#lit-${c.who})`}><H t={t} talk={tk} mood={c.mood} big={tk > 0 ? 1.15 : 1} {...(c.extra ?? {})} /></g>
      </Bouncer></g>;
  };

  let scene: React.ReactNode = null;
  let tone = "";
  if (b === 0) {
    const kicked = clamp((t - T.kick) / (T.goal - T.kick));
    const bx = t < T.kick ? 700 : lerp(700, 860, ease(kicked, 0)), by = t < T.kick ? 1250 : lerp(1250, 960, kicked) - Math.sin(kicked * Math.PI) * 260;
    const inNet = t >= T.goal;
    const ky = t < T.slide ? -400 : lerp(-300, 470, ease(clamp((t - T.slide) / 0.45), 1.2));
    const dive = clamp((t - T.dive) / 0.35);
    const cast: Cast[] = [
      { who: "crazie", x: 820, y: 560 - Math.max(0, Math.sin(t * 8)) * 26, s: 0.48, mood: t > T.goal ? "love" : "laugh" },
      { who: "glovey", x: t < T.dive ? 830 : lerp(830, 690, dive), y: 990 + dive * 60, s: 0.55, mood: t < T.dive ? "shock" : t < T.goal + 0.5 ? "shock" : "sad", tilt: -dive * 70 },
      { who: "pucky", x: 300, y: 1250, s: 1.0, mood: t < 1.9 ? "shock" : t < T.kick ? "happy" : t < T.goal ? "shock" : "laugh" },
      ...(t >= T.slide - 0.1 ? [{ who: "kicky" as Who, x: ky + 60, y: 1370, s: 0.68, mood: (t < T.kick ? "angry" : "smug") as Mood, tilt: t < T.kick + 0.2 && t > T.kick - 0.2 ? -18 : 0 }] : []),
      { who: "bolley", x: inNet ? 860 + Math.sin(t * 30) * Math.max(0, 1 - (t - T.goal) * 2) * 14 : bx, y: inNet ? 975 : by, s: t < T.kick ? 1.0 : lerp(1.0, 0.5, kicked), mood: t < 1.9 ? "happy" : t < T.kick ? "angry" : inNet ? "dizzy" : "shock", tilt: t >= T.kick && !inNet ? (t - T.kick) * 900 : 0 },
    ];
    scene = <g><Stadium t={t} cheer={t > T.goal ? 1 : 0.3} octo />
      {inNet && <ellipse cx={860} cy={985} rx={120 + Math.sin(t * 20) * 10 * Math.max(0, 1 - (t - T.goal))} ry={70} fill="#fff" opacity={0.12} />}
      {cast.map(draw)}
      {t >= T.kick && t < T.goal && Array.from({ length: 6 }).map((_, i) => <circle key={i} cx={lerp(700, bx, 1 - i * 0.12)} cy={lerp(1250, by, 1 - i * 0.12)} r={30 - i * 4} fill="#fff" opacity={0.5 - i * 0.07} />)}
      <Word t={t} at={T.kick} x={520} y={1080} text="THWACK!" size={110} fill="#ffd23f" rot={-8} dur={0.7} />
      <Word t={t} at={T.goal} x={540} y={720} text="GOOOAL!" size={150} fill="#ffd23f" rot={-6} dur={2.2} />
    </g>;
  } else if (b === 1) {
    tone = "url(#oldTv)";
    const dive = clamp((t - T.ballDive) / 0.4);
    const cast: Cast[] = [
      { who: "reffy", x: 290, y: 1200, s: 0.9, mood: t < 13.2 ? "smug" : "bored", extra: { card: "none" } },
      { who: "glovey", x: t < T.ballDive ? 760 : lerp(760, 520, dive), y: 1150 + dive * 70, s: 0.85, mood: t < 13.3 ? "happy" : t < T.ballDive ? "shock" : "dizzy", tilt: -dive * 80 },
      { who: "pucky", x: 240, y: 1420, s: 0.72, mood: t < 16.5 ? "smug" : "laugh" },
    ];
    scene = <g><Stadium t={t} cheer={0.1} />
      <BrownBall x={900} y={1330} s={0.7} rot={t * 5} />
      {cast.map(draw)}
      <Word t={t} at={T.ballLand} x={540} y={900} text="WHIFF!" size={110} fill="#fff" rot={6} dur={1.0} />
    </g>;
  } else if (b === 2) {
    const pop = t >= T.pop;
    const cast: Cast[] = [
      { who: "pucky", x: 250, y: 1260, s: 0.85, mood: t < 26.4 ? "happy" : "smug" },
      { who: "kicky", x: 840, y: 1260, s: 0.85, mood: t < 24.1 ? "happy" : "smug" },
      { who: "bolley", x: 540, y: 1130, s: pop ? 1.15 + Math.max(0, 0.15 - (t - T.pop) * 0.5) : 1.05, mood: t < 24.1 ? "happy" : pop ? "star" : "happy" },
    ];
    scene = <g>
      <rect width={1080} height={1920} fill="#ffe14d" />
      {Array.from({ length: 30 }).map((_, r) => Array.from({ length: 18 }).map((__, c) => <circle key={`${r}-${c}`} cx={c * 64 + (r % 2) * 32} cy={r * 64} r={9 + 5 * Math.sin(r * 0.4)} fill="#ff4d4d" opacity={0.35} />))}
      <Burst x={540} y={1080} r={pop ? 640 : 520} fill="#ffffff" rot={t * 12} n={16} />
      <Burst x={540} y={1080} r={pop ? 430 : 360} fill="#4dd0ff" rot={-t * 18} n={14} />
      <rect x={30} y={230} width={1020} height={1500} fill="none" stroke={INK} strokeWidth={14} />
      <path d="M30 820 L420 760 M660 760 L1050 820" stroke={INK} strokeWidth={10} />
      <g><rect x={60} y={260} width={560} height={84} fill="#fff" stroke={INK} strokeWidth={6} /><text x={80} y={318} fontFamily={KID_FONT} fontWeight={700} fontSize={42} fill={INK}>MEANWHILE, IN 1970…</text></g>
      {cast.map(draw)}
      <Word t={t} at={T.pop} x={560} y={760} text="POP!" size={230} fill="#ff4d4d" rot={-10} dur={2.0} />
      <Word t={t} at={wIn("p_cool", "cool")} x={260} y={940} text="COOL ✦" size={90} fill="#fff" rot={-6} dur={1.3} />
    </g>;
  } else if (b === 3) {
    const kx = t < T.kicky4 ? 1300 : lerp(1300, 940, ease(clamp((t - T.kicky4) / 0.4), 1.2));
    const up = clamp((t - T.launch) / 0.9);
    const cast: Cast[] = [
      { who: "reffy", x: 280, y: 1260, s: 0.9, mood: t < T.launch ? "smug" : "shock", extra: { card: t >= T.pent && t < T.eq ? "yellow" : "none" } },
      ...(t >= T.kicky4 ? [{ who: "kicky" as Who, x: kx, y: 1330, s: 0.8, mood: "smug" as Mood, tilt: t > T.launch - 0.15 && t < T.launch + 0.15 ? -20 : 0 }] : []),
      { who: "bolley", x: lerp(760, 1180, up * up), y: 1240 - up * 1300, s: 1.0, mood: t < 34.1 ? "happy" : t < T.launch ? "laugh" : "shock", tilt: up * 720 },
    ];
    const chalk = { stroke: "#f4f1e8", strokeWidth: 7, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
    const tally = (at: number, n: number) => Math.min(n, Math.max(0, Math.floor((t - at) * 14)));
    scene = <g>
      <rect width={1080} height={1920} fill="#7a4a26" />
      <rect x={40} y={180} width={1000} height={1560} rx={10} fill="#1f4d3a" stroke="#4a2a14" strokeWidth={20} />
      {Array.from({ length: 20 }).map((_, i) => <circle key={i} cx={100 + rnd(i) * 880} cy={240 + rnd(i + 2) * 1400} r={30 + rnd(i + 4) * 50} fill="#fff" opacity={0.025} />)}
      <g {...chalk} opacity={0.45}><path d="M120 1500 l40 40 m0 -40 l-40 40 M250 1560 a22 22 0 1 0 1 0 M180 1510 Q300 1420 420 1500" /><path d="M412 1490 l12 12 l-16 6" /></g>
      {/* chalk octopus doodle */}
      <g {...chalk} opacity={0.5} transform="translate(940,1560) scale(0.8)"><ellipse rx={40} ry={32} />{[-24, -8, 8, 24].map((x) => <path key={x} d={`M${x} 28 q8 18 0 34`} />)}<circle cx={-12} cy={-4} r={4} /><circle cx={12} cy={-4} r={4} /></g>
      {t >= T.pent && <g {...chalk}><polygon points="200,330 260,374 238,444 162,444 140,374" /><text x={300} y={420} fill="#f4f1e8" stroke="none" fontFamily={KID_FONT} fontWeight={700} fontSize={90}>× {tally(T.pent, 12)}</text></g>}
      {t >= T.hex && <g {...chalk}><polygon points="600,330 660,365 660,435 600,470 540,435 540,365" /><text x={700} y={420} fill="#f4f1e8" stroke="none" fontFamily={KID_FONT} fontWeight={700} fontSize={90}>× {tally(T.hex, 20)}</text></g>}
      {t >= T.eq && <g><path d="M180 520 H900" {...chalk} /><text x={540} y={650} textAnchor="middle" fill="#ffd23f" fontFamily={KID_FONT} fontWeight={700} fontSize={130}>= 32 PATCHES</text></g>}
      {cast.map(draw)}
      {t >= T.launch && Array.from({ length: 8 }).map((_, i) => { const k = clamp(up - i * 0.05); return <circle key={i} cx={lerp(760, 1180, k * k)} cy={1240 - k * 1300} r={40 - i * 4} fill="#ffd23f" opacity={0.6 - i * 0.06} />; })}
      <Word t={t} at={T.launch} x={560} y={900} text="KA-BOOT!" size={130} fill="#ffd23f" rot={-8} dur={1.6} />
    </g>;
  } else if (b === 4) {
    const col = t >= T.colour;
    tone = col ? "" : "url(#bwTv)";
    const cast: Cast[] = [
      { who: "reffy", x: 540, y: 1150, s: 1.0, mood: t < T.colour ? "smug" : t < 45.2 ? "star" : "smug", extra: { card: t >= T.twistCard && t < T.twistCard + 1.4 ? "red" : "none" } },
      { who: "pucky", x: 250, y: 1310, s: 0.85, mood: t < 45.2 ? "happy" : t < 46.8 ? "sad" : "shock" },
    ];
    const bars = ["#e6e6e6", "#ffd23f", "#2ee6d6", "#37b24d", "#ff5ad1", "#ff4d4d", "#3b5bff"];
    scene = <g>
      {bars.map((c, i) => <rect key={i} x={i * (1080 / 7)} y={0} width={1080 / 7 + 1} height={1920} fill={c} />)}
      <rect y={1380} width={1080} height={540} fill="#1d1f2b" />
      {col && Array.from({ length: 60 }).map((_, i) => { const a = (t - T.colour) * (0.6 + rnd(i)); return <rect key={i} x={rnd(i + 1) * 1080 + Math.sin(t * 3 + i) * 30} y={-40 + ((a * 700 + rnd(i + 2) * 1920) % 2000)} width={18} height={30} fill={bars[i % 7]} stroke={INK} strokeWidth={3} transform={`rotate(${t * 200 + i * 40} ${rnd(i + 1) * 1080} ${(a * 700) % 2000})`} />; })}
      {t >= T.most && <g>{[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${170 + i * 250},${600 + (i % 2) * 30}) scale(${ease((t - T.most - i * 0.1) / 0.25, 2)})`}>
        <rect x={-100} y={-80} width={200} height={160} rx={24} fill="#8a6a44" stroke={INK} strokeWidth={7} /><rect x={-80} y={-64} width={140} height={120} rx={16} fill="#9a9a9a" stroke={INK} strokeWidth={5} />
        <circle cx={82} cy={-30} r={8} fill={INK} /><circle cx={82} cy={0} r={8} fill={INK} /><path d="M-40 -80 L-70 -130 M40 -80 L70 -130" stroke={INK} strokeWidth={6} />
        {Array.from({ length: 5 }).map((_, j) => <rect key={j} x={-80} y={-64 + j * 24 + ((t * 80) % 24)} width={140} height={6} fill="#fff" opacity={0.25} />)}</g>)}</g>}
      {cast.map(draw)}
      <Word t={t} at={T.colour} x={540} y={420} text="COLOUR!" size={170} fill="#ff5ad1" rot={-6} dur={1.8} />
    </g>;
  } else {
    const painted = t >= T.splat && t < T.wash ? 1 : 0;
    const bwOn = t >= T.bw && t < T.wash;
    tone = bwOn ? "url(#bwTv)" : "";
    const pin = clamp((t - T.puckIn) / 0.35);
    const cast: Cast[] = [
      { who: "glovey", x: 830, y: 990, s: 0.55, mood: t < 52.6 ? "happy" : t < T.wash ? "shock" : "love" },
      { who: "crazie", x: 770, y: 1260, s: 0.9, op: 1 - clamp((t - T.puckIn) / 0.3), hop: t > T.puckIn ? (t - T.puckIn) * 900 : 0, mood: t < T.splat ? "laugh" : bwOn ? "shock" : "love" },
      { who: "bolley", x: lerp(420, 700, ease(pin, 1.1)), y: 1250, s: 1.0, op: bwOn ? 0.14 : 1, mood: t < T.splat ? "happy" : t < T.wash ? "shock" : "happy", extra: { paint: painted } },
      ...(t >= T.puckIn ? [{ who: "pucky" as Who, x: lerp(-200, 300, ease(pin, 1.3)), y: 1250, s: 1.0, mood: "shock" as Mood }] : []),
    ];
    scene = <g><Stadium t={t} cheer={0.6} octo />
      {cast.map(draw)}
      {t >= T.splat && t < T.splat + 0.5 && Array.from({ length: 14 }).map((_, i) => { const k = (t - T.splat) / 0.5; return <circle key={i} cx={420 + Math.cos(i * 0.9) * 260 * k} cy={1150 + Math.sin(i * 0.9) * 200 * k} r={26 * (1 - k)} fill={i % 2 ? "#18b7a8" : "#ff8a1f"} />; })}
      {t >= T.wash && t < T.wash + 0.7 && Array.from({ length: 18 }).map((_, i) => { const k = (t - T.wash) / 0.7; return <path key={i} d={`M${330 + i * 12} ${880 + k * 500 + (i % 3) * 30} q6 16 0 26 q-6 -10 0 -26 Z`} fill="#7fd3ff" stroke={INK} strokeWidth={3} />; })}
      <Word t={t} at={T.splat} x={420} y={900} text="SPLAT!" size={130} fill="#ff8a1f" rot={-8} dur={1.0} />
      <Word t={t} at={T.wash} x={420} y={880} text="SPLOOSH!" size={110} fill="#7fd3ff" rot={6} dur={1.0} />
    </g>;
  }

  // ---------------- transitions (0.35 s at each block change)
  const tr = [10, 20, 30, 40, 50].map((at, i) => ({ i, a: t - at + 0.15 })).find((x) => x.a >= 0 && x.a < 0.35);
  const trans = tr && (() => {
    const k = tr.a / 0.35, cover = 1 - Math.abs(k - 0.43) / 0.57;
    if (tr.i === 0) return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: cover }}>{Array.from({ length: 96 }).map((_, j) => <rect key={j} x={0} y={j * 20} width={1080} height={20} fill={`hsl(0,0%,${Math.floor(rnd(j + f * 31) * 100)}%)`} />)}</svg>;
    if (tr.i === 1) return <div style={{ position: "absolute", inset: 0, background: "#ffe14d", opacity: cover, transform: `skewX(-12deg) translateX(${(k - 0.5) * 400}px)` }}><div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(#ff4d4d 30%, transparent 32%)", backgroundSize: "40px 40px" }} /></div>;
    if (tr.i === 2) return <div style={{ position: "absolute", inset: 0, background: "#1f4d3a", opacity: cover, clipPath: `inset(0 ${(1 - cover) * 100}% 0 0)` }} />;
    if (tr.i === 3) return <div style={{ position: "absolute", inset: 0, opacity: cover, background: "linear-gradient(90deg,#e6e6e6 0 14%,#ffd23f 14% 28%,#2ee6d6 28% 43%,#37b24d 43% 57%,#ff5ad1 57% 71%,#ff4d4d 71% 86%,#3b5bff 86%)" }} />;
    return <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: cover }} />;
  })();

  // ---------------- captions (style per block)
  const CHUNKS: W[][] = React.useMemo(() => {
    const out: W[][] = []; let cur: W[] = [];
    WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (cur.length === 3 || /[.?!,:…]$/.test(w.display) || !n || n.segment !== w.segment) { out.push(cur); cur = []; } });
    return out;
  }, []);
  const chunk = CHUNKS.find((q, k) => t >= q[0].start - 0.04 && t < (CHUNKS[k + 1]?.[0].start ?? 99) - 0.04 && t <= q[q.length - 1].end + 0.4);
  const CAP = [
    { bg: "#0b0d1aee", bd: "#2ee6d6", fg: "#fff", kw: "#ffd23f", font: KID_FONT, r: 18 },
    { bg: "#1a1a1a", bd: "#e8e0cc", fg: "#e8e0cc", kw: "#ffffff", font: "Georgia, serif", r: 4 },
    { bg: "#fff", bd: INK, fg: INK, kw: "#ff4d4d", font: KID_FONT, r: 0 },
    { bg: "#1f4d3a", bd: "#f4f1e8", fg: "#f4f1e8", kw: "#ffd23f", font: KID_FONT, r: 12 },
    { bg: "#1d1f2b", bd: "#ff5ad1", fg: "#fff", kw: "#2ee6d6", font: KID_FONT, r: 30 },
    { bg: "#0b0d1aee", bd: "#ffd23f", fg: "#fff", kw: "#ff8a1f", font: KID_FONT, r: 18 },
  ][b];

  // ---------------- fact cards
  const card = (show: boolean, at: number, big: string, small: string, src: string, top = 230) => show && t >= at ? <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", fontFamily: KID_FONT, fontWeight: 700 }}>
    <div style={{ transform: `scale(${ease((t - at) / 0.22, 2.2)}) rotate(-2deg)`, padding: "10px 40px 16px", background: CAP.bg, color: CAP.fg, border: `8px solid ${CAP.bd}`, borderRadius: 24, textAlign: "center", maxWidth: 900, fontFamily: CAP.font }}>
      <div style={{ fontSize: 70, lineHeight: 1.05, color: CAP.kw }}>{big}</div><div style={{ fontSize: 36 }}>{small}</div><div style={{ fontSize: 26, opacity: 0.75 }}>source: {src}</div></div></div> : null;

  const musicVol = (fr: number) => { const tt = fr / FPS; const talking = WORDS.some((w) => tt >= w.start - 0.1 && tt <= w.end + 0.15); return talking ? 0.22 : 0.4; };
  const sfx: [string, number, number, number?][] = [
    ["sfx/crowd.wav", 0.0, 0.18, 300], ["sfx/squeak.wav", T.slide, 0.4], ["brand/impact.wav", T.kick, 0.7], ["whoosh.wav", T.dive, 0.45], ["pop.wav", T.goal, 0.5], ["sfx/crowd.wav", T.goal, 0.55, 200], ["sfx/whistle.wav", T.goal + 0.3, 0.35],
    ["sfx/film_crackle_long.wav", 10.0, 0.22, 600], ["sfx/chime.wav", 11.4, 0.45], ["whoosh.wav", T.ballDive, 0.45], ["sfx/plop.wav", T.ballLand, 0.5], ["brand/rimshot.wav", E("p_air") + 0.1, 0.5],
    ["sfx/chime.wav", 21.6, 0.45], ["pop.wav", T.pop, 0.7], ["brand/impact.wav", T.pop, 0.5], ["brand/boing.wav", wIn("p_cool", "cool"), 0.35],
    ["sfx/tick.wav", T.pent, 0.45], ["sfx/tick.wav", T.hex, 0.45], ["brand/ding.wav", T.eq, 0.45], ["brand/impact.wav", T.launch, 0.8], ["brand/boing.wav", T.launch + 0.05, 0.45], ["whoosh.wav", T.launch + 0.1, 0.5],
    ["brand/riser.wav", T.colour - 0.9, 0.3, 60], ["brand/ding.wav", T.colour, 0.55], ["sfx/crowd.wav", T.colour, 0.35, 120], ["sfx/vhs.wav", T.most, 0.35, 60], ["brand/rimshot.wav", E("r_nope") + 0.05, 0.4],
    ["sfx/splat.wav", T.splat, 0.6], ["sfx/vhs.wav", T.bw, 0.4, 60], ["sfx/splash.wav", T.wash, 0.6], ["whoosh.wav", T.puckIn, 0.4], ["sfx/crowd.wav", T.wash + 0.2, 0.35, 120],
    // block-change stingers
    ["sfx/vhs.wav", 9.85, 0.45, 40], ["pop.wav", 19.9, 0.5], ["sfx/whistle.wav", 29.85, 0.4], ["brand/ding.wav", 39.9, 0.45], ["sfx/whistle.wav", 49.85, 0.4],
  ];

  return (
    <AbsoluteFill style={{ background: "#060a24", overflow: "hidden" }}>
      {Object.keys(PLACE).map((id) => <Sequence key={id} from={Math.round(PLACE[id] * FPS)}><Audio src={staticFile("ep/football-bw.mp3")} startFrom={Math.max(0, Math.round((SRC[id][0] - 0.03) * FPS))} endAt={Math.round((SRC[id][1] + 0.08) * FPS)} /></Sequence>)}
      <Audio src={staticFile("music_football_bw.mp3")} volume={musicVol} />
      {CUTS.map((at) => <Sequence key={at} from={Math.round(at * FPS)} durationInFrames={30}><Audio src={staticFile("whoosh.wav")} volume={0.16} /></Sequence>)}
      {sfx.map(([file, at, v, d], i) => <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={d ?? 90}><Audio src={staticFile(file)} volume={v} /></Sequence>)}

      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <defs>
          {(Object.keys(RIM) as Who[]).map((w) => <LitDefs key={w} id={`lit-${w}`} rim={RIM[w]} />)}
          <filter id="oldTv" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0.30 0.55 0.12 0 0.04  0.28 0.52 0.11 0 0.03  0.24 0.45 0.10 0 0.0  0 0 0 1 0" /></filter>
          <filter id="bwTv" colorInterpolationFilters="sRGB"><feColorMatrix type="saturate" values="0" /></filter>
        </defs>
        <g transform={camAt(t)}><g filter={tone || undefined}>{scene}</g></g>
      </svg>

      {/* per-block overlays */}
      {b === 1 && <>
        <FilmOverlay seed={f} />
        <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg, #00000038 0 3px, transparent 3px 7px)" }} />
        <div style={{ position: "absolute", inset: 0, border: "56px solid #3a2a1c", borderRadius: 90, boxShadow: "inset 0 0 160px #000" }} />
        <div style={{ position: "absolute", top: 150, right: 190, fontFamily: "Georgia, serif", fontWeight: 700, fontSize: 40, color: "#e8e0cc" }}>LIVE · 1966</div>
      </>}
      {b === 4 && t < T.colour && <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg, #00000030 0 3px, transparent 3px 7px)" }} />}
      {b === 5 && t >= T.bw && t < T.wash && <>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg, #00000038 0 3px, transparent 3px 7px)" }} />
        <div style={{ position: "absolute", top: 150, right: 190, fontFamily: "monospace", fontWeight: 900, fontSize: 44, color: "#fff" }}>📺 B&amp;W TV CAM</div>
      </>}
      {(b === 0 || b === 5) && <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 240px #000" }} />}

      {card(b === 1, 11.4, "BROWN BALLS", "before 1970 · hard to see on black-and-white TV", "FIFA.com")}
      {card(b === 2, 21.6, "1970 WORLD CUP BALL", "black patches · made to stand out on TV", "FIFA.com")}
      {card(b === 3 && t < T.launch, T.eq + 0.3, "12 + 20 = 32", "black pentagons + white hexagons", "FIFA.com", 230)}
      {card(b === 4 && t < T.most, T.colour + 0.2, "MEXICO 1970", "first World Cup shown in colour", "FIFA.com · ESPN")}
      {card(b === 4 && t >= T.most, T.most + 0.1, "MOST FANS: B&W TV", "colour TV was still rare in 1970", "ESPN", 230)}

      {chunk && <div style={{ position: "absolute", top: 1560, left: 60, right: 170, textAlign: "center" }}>
        <span style={{ display: "inline-block", padding: "12px 28px", background: CAP.bg, border: `6px solid ${CAP.bd}`, borderRadius: CAP.r, fontFamily: CAP.font, fontWeight: 700, fontSize: 74, lineHeight: 1.1, color: CAP.fg, letterSpacing: 2, transform: `rotate(${b === 2 ? -2 : 0}deg) scale(${t - chunk[0].start < 0.08 ? 0.9 + (t - chunk[0].start) * 1.25 : 1})` }}>
          {chunk.map((w, k) => <span key={k} style={{ color: w.keyword ? CAP.kw : undefined }}>{(k ? " " : "") + w.display.replace(/^…/, "").toUpperCase()}</span>)}</span></div>}

      {trans}
      <div style={{ position: "absolute", top: 60, left: 50, padding: "6px 16px", border: "4px solid #fff", borderRadius: 12, fontFamily: KID_FONT, fontWeight: 700, fontSize: 30, color: "#fff", background: "#0b0d1acc", letterSpacing: 2 }}>ZAM · WHY…? FOOTBALL #1</div>
    </AbsoluteFill>
  );
};
