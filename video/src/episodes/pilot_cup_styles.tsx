// "ZAM LOST THE STANLEY CUP!" – 20 s STYLE PILOT for the 8-min episode. One cut per era, each era in its own film style
// (grammar inspired by style studies: scratch film, copperplate engraving, 1920s newsreel, comic page, pop-art print,
// 80s cel anime on VHS), all drawn in code with the original ZAM gang (mascots/Gang.tsx). Lines reuse the approved script.
// Facts: 1892 bowl bought for 10 guineas ≈ $50 (NHL.com); 1905 canal kick = legend; 1924 Cup left by the road (NHL.com);
// 'BQSTQN BRUINS' 1971–72 engraving (HHOF); the Cup sank in a player's pool, early '90s (NHL.com). No real people/logos.
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import WORDS_RAW from "../data/pilot_cup_styles_words.json";
import { KID_FONT, useKidFont } from "../heads/Heads";
import { DRAW, Mood, mouthOpen } from "../mascots/Gang";
import { Bowl, Bubbles, Cup, Octo, W, clamp, ease } from "./heads_cupday";
import { FilmOverlay, RetroDefs } from "./retro_sheet";

const FPS = 60;
const INK = "#2a1b2e";
const RAW = WORDS_RAW as W[];
const PLACE: Record<string, number> = { p_pool: 0.35, b_how: 2.85, h_fifty: 4.85, z_ice: 7.5, b_tire: 9.85, p_q: 12.05, z_rock: 14.55, z_oops: 18.35 };
const SRC: Record<string, [number, number]> = {};
RAW.forEach((w) => { const s = SRC[w.segment]; SRC[w.segment] = s ? [s[0], w.end] : [w.start, w.end]; });
const WORDS: W[] = RAW.map((w) => { const d = PLACE[w.segment] - SRC[w.segment][0]; return { ...w, start: w.start + d, end: w.end + d }; });
const SEGWORDS: Record<string, W[]> = {};
WORDS.forEach((w) => { (SEGWORDS[w.segment] ??= []).push(w); });
const CHUNKS: W[][] = (() => {
  const out: W[][] = []; let cur: W[] = [];
  WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (cur.length === 3 || /[.?!,:]$/.test(w.display) || !n || n.segment !== w.segment) { out.push(cur); cur = []; } });
  return out;
})();
type Who = "pucky" | "zam" | "biscuit" | "helmy";
const CODE: Record<string, Who> = { p: "pucky", z: "zam", b: "biscuit", h: "helmy" };
const rnd = (k: number) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------------- stations ----------------
type St = "arena" | "scratch" | "engrave" | "news" | "comic" | "pop" | "anime" | "finale";
const ST: { from: number; st: St; year: string }[] = [
  { from: 0, st: "arena", year: "NOW" }, { from: 2.5, st: "scratch", year: "◀◀" }, { from: 4.5, st: "engrave", year: "1892" },
  { from: 7.0, st: "news", year: "1905" }, { from: 9.5, st: "comic", year: "1924" }, { from: 11.5, st: "pop", year: "1972" },
  { from: 14.0, st: "anime", year: "'90s" }, { from: 16.5, st: "finale", year: "NOW" },
];
const END = 20.0;
export const PILOT_CUP_STYLES_FRAMES = Math.round(END * FPS);
const STYLE_NAME: Record<St, string> = { arena: "", scratch: "SCRATCH FILM", engrave: "COPPER ENGRAVING", news: "NEWSREEL", comic: "COMIC PAGE", pop: "POP ART", anime: "80s ANIME · VHS", finale: "" };

// ---------------- shared bits ----------------
type Cast = { who: Who; x: number; y: number; s?: number; mood?: Mood; flip?: boolean; rot?: number; hop?: number };
export const Big: React.FC<{ x: number; y: number; text: string; size: number; fill: string; stroke?: string; rot?: number; sc?: number; sw?: number; font?: string; ls?: number }> = ({ x, y, text, size, fill, stroke = INK, rot = 0, sc = 1, sw = 14, font = KID_FONT, ls = 0 }) => (
  <text x={0} y={0} textAnchor="middle" fontFamily={font} fontWeight={700} fontSize={size} fill={fill} stroke={stroke} strokeWidth={sw} paintOrder="stroke" letterSpacing={ls} transform={`translate(${x},${y}) rotate(${rot}) scale(${sc})`}>{text}</text>
);
export const pop = (age: number, b = 2.2) => (age < 0 ? 0 : ease(age / 0.2, b));
export const Burst: React.FC<{ x: number; y: number; r: number; fill: string; n?: number; rot?: number }> = ({ x, y, r, fill, n = 14, rot = 0 }) => (
  <path transform={`translate(${x},${y}) rotate(${rot})`} fill={fill} stroke={INK} strokeWidth={10} strokeLinejoin="round"
    d={Array.from({ length: n * 2 }).map((_, i) => { const a = (i / (n * 2)) * Math.PI * 2, rr = i % 2 ? r * 0.62 : r * (0.95 + rnd(i) * 0.1); return `${i ? "L" : "M"}${Math.cos(a) * rr} ${Math.sin(a) * rr * 0.8}`; }).join(" ") + "Z"} />
);

// ---------------- 3D effects ----------------
/** time-portal tunnel: rings rushing toward the camera in perspective + star streaks. k = strength 0..1 */
export const Vortex: React.FC<{ t: number; k: number }> = ({ t, k }) => {
  const C = ["#ff3fa4", "#3ad7ff", "#ffd23f", "#7cdc5a", "#b26bff"];
  return <g opacity={Math.min(1, k * 1.4)}>
    <rect width={1080} height={1920} fill="#0a0420" opacity={k * 0.85} />
    {Array.from({ length: 18 }).map((_, i) => {
      const z = 1 - ((i / 18 + t * 1.6) % 1); // 1 far .. 0 near
      const r = 40 / (z + 0.04);
      const cx = 540 + Math.sin(t * 3 + z * 4) * 120 * z, cy = 900 + Math.cos(t * 2.4 + z * 4) * 160 * z;
      return <ellipse key={i} cx={cx} cy={cy} rx={r} ry={r * 1.25} fill="none" stroke={C[i % 5]} strokeWidth={Math.max(2, 26 * (1 - z))} opacity={Math.min(1, (1 - z) * 1.6)} strokeDasharray={`${r * 0.9} ${r * 0.35}`} transform={`rotate(${t * 220 * (i % 2 ? 1 : -1) + i * 20} ${cx} ${cy})`} />;
    })}
    {Array.from({ length: 40 }).map((_, i) => { const a = rnd(i) * Math.PI * 2, z = (rnd(i + 7) + t * 2.2) % 1, r0 = 60 + z * z * 1300; return <path key={`s${i}`} d={`M${540 + Math.cos(a) * r0} ${900 + Math.sin(a) * r0} l${Math.cos(a) * 140 * z} ${Math.sin(a) * 140 * z}`} stroke="#fff" strokeWidth={2 + z * 6} strokeLinecap="round" opacity={z} />; })}
    <circle cx={540} cy={900} r={90 + Math.sin(t * 20) * 10} fill="#fff" opacity={0.85 * k} />
  </g>;
};
/** foreground depth bokeh (moves faster than the set = parallax) */
export const Bokeh: React.FC<{ t: number; seed: number; c: string[] }> = ({ t, seed, c }) => <g>
  {Array.from({ length: 9 }).map((_, i) => { const x = ((rnd(i + seed) * 1400 + t * (80 + rnd(i) * 160)) % 1400) - 160, y = 300 + rnd(i * 3 + seed) * 1300, r = 30 + rnd(i * 5) * 70; return <circle key={i} cx={x} cy={y} r={r} fill={c[i % c.length]} opacity={0.18} />; })}
</g>;
/** extruded 3D type */
export const Extrude: React.FC<{ x: number; y: number; text: string; size: number; fill: string; side: string; depth?: number; ang?: number; sc?: number }> = ({ x, y, text, size, fill, side, depth = 14, ang = 0, sc = 1 }) => {
  const dx = Math.cos(ang) * 1.0, dy = 1.2;
  return <g transform={`translate(${x},${y}) scale(${sc})`}>
    {Array.from({ length: depth }).map((_, i) => <text key={i} x={(depth - i) * dx} y={(depth - i) * dy} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={size} fill={side} stroke={side} strokeWidth={14}>{text}</text>)}
    <text x={0} y={0} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={size} fill={fill} stroke={INK} strokeWidth={12} paintOrder="stroke">{text}</text>
  </g>;
};
/** 3D-spin glints over the (symmetric) Cup: highlights orbit around the tiers */
export const SpinCup: React.FC<{ t: number; spin: number }> = ({ t, spin }) => <g>
  <Cup t={t} />
  {[[-400, 110], [-245, 60], [-200, 120], [-154, 104], [-108, 96], [-62, 88]].map(([y, w], i) => [0, 2.1, 4.2].map((ph, k) => { const a = spin + ph + i * 0.3, c = Math.cos(a); return c > 0.1 ? <rect key={`${i}-${k}`} x={Math.sin(a) * w - 5} y={y - 18} width={10 + c * 8} height={36} rx={5} fill="#fff" opacity={c * 0.85} /> : null; }))}
</g>;

// ---------------- sets ----------------
export const NeonArena: React.FC<{ t: number; spot: number }> = ({ t, spot }) => <g>
  <defs>
    <linearGradient id="naSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#120a2e" /><stop offset="0.6" stopColor="#2a1258" /><stop offset="1" stopColor="#0b0620" /></linearGradient>
    <radialGradient id="naSpot" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#fff6c8" stopOpacity={0.55} /><stop offset="1" stopColor="#fff6c8" stopOpacity={0} /></radialGradient>
  </defs>
  <rect width={1080} height={1920} fill="url(#naSky)" />
  {Array.from({ length: 5 }).map((_, r) => Array.from({ length: 12 }).map((__, c) => { const h = Math.abs(Math.sin(t * 6 + c * 1.3 + r)) * 18; return <g key={`${r}-${c}`}><circle cx={c * 96 + (r % 2) * 48} cy={420 + r * 90 - h} r={26} fill={["#3a2a6e", "#4a2f80", "#2f2460"][(r + c) % 3]} />{(r + c) % 4 === 0 && <rect x={c * 96 + (r % 2) * 48 - 22} y={370 + r * 90 - h * 2} width={44} height={30} rx={6} fill={["#ff3fa4", "#3ad7ff", "#ffd23f"][(r * 3 + c) % 3]} />}</g>; }))}
  <rect x={0} y={860} width={1080} height={60} fill="#ff3fa4" opacity={0.85} /><text x={540} y={904} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={44} fill="#fff">★ ZAM ARENA ★ FINAL TOMORROW ★</text>
  <rect x={0} y={920} width={1080} height={1000} fill="#14214a" />
  <path d="M0 920 H1080" stroke="#3ad7ff" strokeWidth={8} />
  <ellipse cx={spot} cy={1420} rx={460} ry={260} fill="url(#naSpot)" />
  <path d={`M${spot - 80} 0 L${spot - 420} 1420 L${spot + 420} 1420 L${spot + 80} 0 Z`} fill="#fff6c8" opacity={0.08} />
</g>;
// cross-section pool tank (arena cold open)
export const PoolTank: React.FC<{ t: number; sink: number }> = ({ t, sink }) => <g>
  <rect x={100} y={1180} width={880} height={360} rx={30} fill="#1f8fe0" stroke={INK} strokeWidth={10} />
  <rect x={110} y={1190} width={860} height={50} fill="#7fd0ff" opacity={0.6} />
  {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M${140 + i * 140} ${1215 + Math.sin(t * 5 + i) * 6} q35 -14 70 0`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.7} />)}
  {Array.from({ length: 7 }).map((_, i) => <path key={i} d={`M${150 + i * 120} 1260 l40 260`} stroke="#5cc0ff" strokeWidth={10} opacity={0.25} />)}
  <path d="M880 1080 V1300 M940 1080 V1300 M880 1130 H940 M880 1190 H940 M880 1250 H940" stroke="#d6dde7" strokeWidth={12} strokeLinecap="round" />
</g>;

// ---------------- the page ----------------
export const PilotCupStyles: React.FC = () => {
  useKidFont();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const tq = Math.floor(t * 12) / 12; // on twos
  const ffr = Math.floor(t * 12);
  const si = ST.reduce((k, s, i) => (t >= s.from ? i : k), 0);
  const S = ST[si];
  const sa = t - S.from; // age in station
  const sq12 = tq - S.from;
  const cur = WORDS.find((w) => t >= w.start - 0.04 && t <= w.end + 0.12);
  const spk = cur ? CODE[cur.segment[0]] : null;
  const segId = cur?.segment ?? null;
  const mouth = (who: string) => (spk === who && segId ? mouthOpen(SEGWORDS[segId], t) : 0);
  const at = (id: string) => PLACE[id];

  const draw = (c: Cast, key?: string) => {
    const Dr = DRAW[c.who];
    const talk = spk === c.who, open = mouth(c.who);
    const bounce = talk && !c.hop ? Math.abs(Math.sin(t * 14)) * 12 : 0;
    const sq = talk ? open * 0.08 : 0;
    const s = (c.s ?? 1) * 1.55;
    const arm = talk ? Math.sin(t * 16) * 26 : Math.sin(t * 4 + c.x) * 8;
    return <g key={key ?? c.who}>
      <ellipse cx={c.x} cy={c.y + 150 * s * 0.85} rx={130 * s * 0.8} ry={16 * s * 0.6} fill="#05020f" opacity={0.45} />
      <g transform={`translate(${c.x},${c.y - bounce - (c.hop ?? 0)}) rotate(${c.rot ?? 0}) scale(${s * (c.flip ? -1 : 1) * (1 + sq)},${s * (1 - sq)})`}>
        <Dr p={{ open, blink: (ffr + Math.round(c.x)) % 37 === 0, look: spk && spk !== c.who ? 10 : 0, arm, mood: c.mood ?? "talk", t }} />
      </g>
    </g>;
  };

  const build = (S: (typeof ST)[number], sa: number) => {
  let scene: React.ReactNode = null;
  let over: React.ReactNode = null;
  if (S.st === "arena") {
    const sink = clamp((t - 0.15) / 2.2);
    const z = 1 + 0.08 * ease(sa / 2.4, 0);
    scene = <g transform={`translate(540,1100) scale(${z}) translate(-540,-1100)`}>
      <NeonArena t={tq} spot={330} />
      <PoolTank t={tq} sink={sink} />
      <g transform={`translate(640,${1150 + sink * 330}) rotate(${sink * 25}) scale(0.5)`}><SpinCup t={tq} spin={t * 7} /></g>
      <g transform={`translate(640,${1250 + sink * 280})`}><Bubbles a={(t * 0.9) % 1.2} /></g>
      <g transform="translate(960,1500)"><Octo t={tq} s={0.45} /></g>
      {draw({ who: "pucky", x: 400, y: 1010, s: 1.0, mood: t > 1.1 ? "shock" : "wow", hop: t < 0.5 ? Math.sin(Math.PI * clamp(t / 0.5)) * 60 : 0 })}
      <Bokeh t={t} seed={3} c={["#ff3fa4", "#3ad7ff", "#ffd23f"]} />
    </g>;
    over = <g><Big x={720} y={1060} text="PLASK!" size={130} fill="#7fd0ff" rot={-8} sc={pop(t - 0.15)} />
      {t < 2.3 && <g><rect x={170} y={240} width={740} height={160} rx={26} fill="#ffd23f" stroke={INK} strokeWidth={10} transform={`rotate(-2 540 320) scale(${pop(t - 0.05)})`} style={{ transformOrigin: "540px 320px" }} />
        <Big x={540} y={350} text="WHERE'S THE CUP?!" size={84} fill="#fff" sw={12} rot={-2} sc={pop(t - 0.05)} /></g>}</g>;
  } else if (S.st === "scratch") {
    const boil = ffr % 3;
    scene = <g>
      <defs>
        <filter id="scrF" x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={boil + 1} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={9} xChannelSelector="R" yChannelSelector="G" result="d" />
          <feColorMatrix in="d" type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 0 1" result="lum" />
          <feConvolveMatrix in="lum" order={3} kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true" result="e" />
          <feColorMatrix in="e" type="matrix" values="0 0 0 0 1  0 0 0 0 0.93  0 0 0 0 0.7  5 0 0 0 0" result="lines" />
          <feGaussianBlur in="lines" stdDeviation={5} result="glow" />
          <feColorMatrix in="glow" type="matrix" values="0 0 0 0 1  0 0 0 0 0.35  0 0 0 0 0.6  0 0 0 1.4 0" result="glow2" />
          <feMerge><feMergeNode in="glow2" /><feMergeNode in="lines" /><feMergeNode in="lines" /></feMerge>
        </filter>
      </defs>
      <rect width={1080} height={1920} fill="#050403" />
      {/* scratched sprocket edges */}
      {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={18} y={((i * 170 - tq * 900) % 2040 + 2040) % 2040 - 60} width={34} height={70} rx={8} fill="none" stroke="#f2e6c8" strokeWidth={3} opacity={0.5} />)}
      {/* backwards spinning clock, scratched */}
      <g transform={`translate(540,640) rotate(${(rnd(ffr) - 0.5) * 3})`} filter="url(#scrF)">
        <circle r={210} fill="#f2e6c8" /><circle r={190} fill="#050403" />
        {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={-6} y={-180} width={12} height={34} fill="#f2e6c8" transform={`rotate(${i * 30})`} />)}
        <rect x={-8} y={-160} width={16} height={170} fill="#ff4fa0" transform={`rotate(${-tq * 900})`} /><rect x={-10} y={-110} width={20} height={120} fill="#3ad7ff" transform={`rotate(${-tq * 75})`} />
      </g>
      <g filter="url(#scrF)">{draw({ who: "biscuit", x: 540, y: 1230, s: 1.15, mood: "grumpy", rot: (rnd(ffr + 4) - 0.5) * 4 })}</g>
    </g>;
    over = <g>
      <g transform={`translate(${(rnd(ffr * 2) - 0.5) * 10},0)`}>
        <Big x={540} y={290} text="◀◀ REWIND" size={128} fill="#050403" stroke="#ff4fa0" sw={8} ls={6} />
        <Big x={540} y={380} text="24 HOURS EARLIER" size={56} fill="#050403" stroke="#3ad7ff" sw={5} ls={8} />
      </g>
      {Array.from({ length: 5 }).map((_, i) => { const x = rnd(ffr * 7 + i) * 1080; return <path key={i} d={`M${x} 0 l${(rnd(i + ffr) - 0.5) * 40} 1920`} stroke="#f2e6c8" strokeWidth={1 + rnd(i * 9 + ffr) * 3} opacity={0.35} />; })}
      {sa < 0.12 && <rect width={1080} height={1920} fill="#f2e6c8" opacity={1 - sa / 0.12} />}
    </g>;
  } else if (S.st === "engrave") {
    const PAPER = "#efe4cc", SEP = "#2b1d12";
    const cut = clamp(sa / 0.75); // burin reveal
    const wash = clamp((sa - 1.2) / 0.5);
    const subject = (k: string) => <g key={k}>
      <g transform="translate(760,1120) scale(1.5)"><Bowl k={1} silver /></g>
      {draw({ who: "helmy", x: 330, y: 1170, s: 1.25, mood: t > at("h_fifty") + 0.9 ? "wow" : "talk" }, k + "h")}
    </g>;
    scene = <g>
      <defs>
        <pattern id="hatch" width={12} height={12} patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width={12} height={12} fill="#fff" /><rect width={12} height={4.5} fill="#000" /></pattern>
        <pattern id="hatch2" width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(-50)"><rect width={14} height={4} fill={SEP} /></pattern>
        <filter id="engF" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 1 0" />
          <feComponentTransfer><feFuncR type="discrete" tableValues="0.17 0.94 0.94 0.94" /><feFuncG type="discrete" tableValues="0.11 0.89 0.89 0.89" /><feFuncB type="discrete" tableValues="0.07 0.8 0.8 0.8" /></feComponentTransfer>
        </filter>
        <filter id="engMask" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="-0.3 -0.59 -0.11 0 1  -0.3 -0.59 -0.11 0 1  -0.3 -0.59 -0.11 0 1  0 0 0 1 0" />
          <feComponentTransfer><feFuncR type="discrete" tableValues="0 0 1 1" /><feFuncG type="discrete" tableValues="0 0 1 1" /><feFuncB type="discrete" tableValues="0 0 1 1" /></feComponentTransfer>
        </filter>
        <mask id="engM"><g filter="url(#engMask)">{subject("m")}</g></mask>
        <clipPath id="engCut"><rect x={0} y={0} width={1080} height={480 + cut * 1100} /></clipPath>
      </defs>
      <rect width={1080} height={1920} fill={PAPER} />
      <rect width={1080} height={1920} fill="url(#hatch2)" opacity={0.06} />
      <rect x={70} y={460} width={940} height={1020} fill="none" stroke={SEP} strokeWidth={4} />
      <rect x={84} y={474} width={912} height={992} fill="none" stroke={SEP} strokeWidth={1.5} />
      <g clipPath="url(#engCut)">
        {/* engraved shop: shelf + gas lamp in line work */}
        <path d="M120 760 H960 M120 772 H960" stroke={SEP} strokeWidth={4} />
        {[200, 330, 820].map((x, i) => <path key={i} d={`M${x - 40} 760 q40 -110 80 0 Z`} fill="none" stroke={SEP} strokeWidth={4} />)}
        <path d="M560 520 V640 M530 640 h60 l-12 60 h-36 Z" fill="none" stroke={SEP} strokeWidth={4} />
        <g filter="url(#engF)">{subject("a")}</g>
        <rect x={0} y={0} width={1080} height={1920} fill="url(#hatch)" mask="url(#engM)" opacity={0.0} />
        <g mask="url(#engM)"><rect width={1080} height={1920} fill="url(#hatch2)" /></g>
        <g opacity={wash * 0.38} style={{ mixBlendMode: "multiply" }}>{subject("w")}</g>
      </g>
      {/* burin tip on the cut line */}
      {cut < 1 && <g transform={`translate(${540 + Math.sin(sa * 30) * 380},${480 + cut * 1100})`}><path d="M0 0 L60 -90 L80 -78 L14 6 Z" fill="#b08a4a" stroke={SEP} strokeWidth={4} /><path d="M-40 4 H40" stroke={SEP} strokeWidth={3} /></g>}
    </g>;
    over = <g>
      <text x={540} y={300} textAnchor="middle" fontFamily="Georgia, 'Times New Roman', serif" fontSize={64} letterSpacing={8} fill={SEP}>PLATE I. — LONDON, 1892.</text>
      <text x={540} y={370} textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize={46} fill={SEP}>The Original Bowl.</text>
      <text x={110} y={1455} fontFamily="Georgia, serif" fontStyle="italic" fontSize={24} fill={SEP}>ZAM del.</text>
      <text x={970} y={1455} textAnchor="end" fontFamily="Georgia, serif" fontStyle="italic" fontSize={24} fill={SEP}>source: NHL.com</text>
      {t >= at("h_fifty") + 0.2 && <g transform={`translate(760,620) scale(${pop(t - at("h_fifty") - 0.2)})`}>
        <circle r={128} fill={PAPER} stroke={SEP} strokeWidth={6} /><circle r={114} fill="none" stroke={SEP} strokeWidth={2} />
        <text y={-14} textAnchor="middle" fontFamily="Georgia, serif" fontSize={44} fill={SEP}>10 guineas</text>
        <text y={44} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={56} fill="#9a3b1c">≈ $50</text></g>}
      {sa < 0.1 && <rect width={1080} height={1920} fill="#fff" opacity={1 - sa / 0.1} />}
    </g>;
  } else if (S.st === "news") {
    const spin = clamp(sa / 0.5);
    const shrink = clamp((sa - 0.75) / 0.3);
    const slide = clamp((t - at("z_ice") - 0.1) / 1.6);
    scene = <g>
      <g filter="url(#retroInk)">
        <rect width={1080} height={1920} fill="#cdd6db" />
        <rect y={0} width={1080} height={900} fill="#6f7c88" />
        {Array.from({ length: 30 }).map((_, i) => <circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 3) * 800} r={2 + rnd(i) * 3} fill="#fff" />)}
        {[[80, 520, 160, 380], [260, 600, 120, 300], [420, 460, 220, 440], [700, 560, 140, 340], [860, 500, 180, 400]].map(([x, y, w, h], i) => <g key={i}><rect x={x} y={y} width={w} height={h} fill="#3b434c" />{Array.from({ length: 6 }).map((_, k) => <rect key={k} x={x + 20 + (k % 2) * (w / 2)} y={y + 30 + Math.floor(k / 2) * 80} width={26} height={40} fill={(i + k) % 3 ? "#e8e2c8" : "#3b434c"} />)}</g>)}
        <path d="M0 900 Q540 860 1080 900 V1100 H0 Z" fill="#f4f6f7" />
        <rect y={1060} width={1080} height={440} fill="#dfe8ee" />
        {Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M${(i * 160 - tq * 400) % 1300 - 100} ${1150 + (i % 3) * 110} h120`} stroke="#fff" strokeWidth={8} strokeLinecap="round" />)}
        <path d="M0 1500 Q540 1460 1080 1500 V1920 H0 Z" fill="#f4f6f7" />
        <g transform={`translate(${200 + slide * 700},${1260 - Math.abs(Math.sin(slide * 9)) * 30}) rotate(${slide * 540}) scale(0.42)`}><Cup t={tq} /></g>
        {Array.from({ length: 6 }).map((_, i) => { const a = (tq * 2 + i / 6) % 1; return <circle key={i} cx={260 + slide * 520 - a * 260} cy={1400 - a * 60} r={30 + a * 50} fill="#fff" opacity={1 - a} />; })}
        {draw({ who: "zam", x: 240 + slide * 520, y: 1230, s: 1.2, mood: "laugh", rot: -12 + Math.sin(tq * 10) * 6 })}
      </g>
    </g>;
    const pk = spin < 1 ? ease(spin, 1.2) : 1;
    over = <g>
      <g transform={`translate(${540},${interpolate(shrink, [0, 1], [900, 560])}) rotate(${(1 - spin) * 720 + shrink * -4}) scale(${pk * interpolate(shrink, [0, 1], [1.0, 0.5])})`} filter="url(#retroInk)">
        <rect x={-430} y={-560} width={860} height={1120} fill="#f1ead8" stroke="#1f1810" strokeWidth={8} />
        <text y={-440} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={84} fill="#1f1810">The Daily Puck</text>
        <path d="M-390 -410 H390 M-390 -400 H390" stroke="#1f1810" strokeWidth={4} />
        <text y={-320} textAnchor="middle" fontFamily="Georgia, serif" fontSize={34} fill="#1f1810">OTTAWA · 1905 · EXTRA!</text>
        <text y={-170} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={900} fontSize={120} fill="#1f1810">CUP KICKED</text>
        <text y={-40} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={900} fontSize={100} fill="#1f1810">ONTO CANAL!</text>
        <text y={40} textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize={46} fill="#1f1810">— or so the legend says —</text>
        {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={-390 + (i % 3) * 270} y={100 + Math.floor(i / 3) * 140} width={240} height={14} fill="#1f1810" opacity={0.35} />)}
        <text y={520} textAnchor="middle" fontFamily="Georgia, serif" fontSize={26} fill="#1f1810">source: Ottawa Citizen</text>
      </g>
      <Big x={760} y={1110} text="KLONK!" size={110} fill="#efe4cc" stroke="#1f1810" rot={8} sc={pop(t - at("z_ice") - 0.35)} />
    </g>;
  } else if (S.st === "comic") {
    const PZ: [number, number, number][] = [[540, 560, 1.3], [400, 1080, 1.45], [540, 960, 1.0]];
    const ph = t < 9.85 ? 0 : t < 10.95 ? 1 : 2;
    const [cx0, cy0, z0] = PZ[ph];
    const k = clamp((t - [9.5, 9.85, 10.95][ph]) / 0.18);
    const [px, py, pz] = ph === 0 ? PZ[0] : PZ[ph - 1];
    const cz = pz + (z0 - pz) * ease(k, 0), cx = px + (cx0 - px) * ease(k, 0), cy = py + (cy0 - py) * ease(k, 0);
    const ccx = Math.min(Math.max(cx, 540 / cz), 1080 - 540 / cz), ccy = Math.min(Math.max(cy, 960 / cz), 1920 - 960 / cz);
    scene = <g transform={`translate(${540 - ccx * cz},${960 - ccy * cz}) scale(${cz})`}>
      <defs>
        <pattern id="benday" width={16} height={16} patternUnits="userSpaceOnUse"><circle cx={8} cy={8} r={4} fill="#1f4fbf" opacity={0.35} /></pattern>
        <pattern id="bendayR" width={18} height={18} patternUnits="userSpaceOnUse"><circle cx={9} cy={9} r={5} fill="#e63946" opacity={0.4} /></pattern>
        <clipPath id="pA"><rect x={60} y={240} width={960} height={560} /></clipPath>
        <clipPath id="pB"><rect x={60} y={830} width={560} height={660} /></clipPath>
        <clipPath id="pC"><rect x={650} y={830} width={370} height={660} /></clipPath>
      </defs>
      <rect width={1080} height={1920} fill="#fff8e7" />
      {/* panel A: car + flat tire */}
      <g clipPath="url(#pA)">
        <rect x={60} y={240} width={960} height={560} fill="#ffd23f" /><rect x={60} y={240} width={960} height={560} fill="url(#bendayR)" />
        <rect x={60} y={660} width={960} height={140} fill="#e9eef5" />
        <g transform={`translate(540,640) rotate(${t > 9.55 ? -4 : 0})`}>
          <rect x={-300} y={-150} width={600} height={130} rx={30} fill="#2f6bd8" stroke={INK} strokeWidth={10} />
          <path d="M-200 -150 L-150 -260 H120 L170 -150 Z" fill="#2f6bd8" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
          <rect x={-140} y={-245} width={120} height={85} fill="#cfe9ff" stroke={INK} strokeWidth={7} /><rect x={0} y={-245} width={120} height={85} fill="#cfe9ff" stroke={INK} strokeWidth={7} />
          {[-90, 50].map((x, i) => <circle key={i} cx={x + 10} cy={-205} r={30} fill="#1d1d26" />)}
          <g transform="translate(-30,-300) scale(0.32)"><Cup t={tq} /></g>
          <circle cx={-190} cy={0} r={72} fill="#1d1d26" stroke={INK} strokeWidth={8} /><circle cx={-190} cy={0} r={28} fill="#c9ced6" />
          <ellipse cx={200} cy={30} rx={92} ry={t > 9.55 ? 40 : 72} fill="#1d1d26" stroke={INK} strokeWidth={8} /><ellipse cx={200} cy={30} rx={28} ry={t > 9.55 ? 14 : 28} fill="#c9ced6" />
        </g>
      </g>
      <rect x={60} y={240} width={960} height={560} fill="none" stroke={INK} strokeWidth={10} />
      {/* panel B: Biscuit deadpan */}
      <g clipPath="url(#pB)">
        <rect x={60} y={830} width={560} height={660} fill="#7cc8ff" /><rect x={60} y={830} width={560} height={660} fill="url(#benday)" />
        {draw({ who: "biscuit", x: 340, y: 1180, s: 1.05, mood: "tired" })}
      </g>
      <rect x={60} y={830} width={560} height={660} fill="none" stroke={INK} strokeWidth={10} />
      {/* panel C: cup alone in the snow */}
      <g clipPath="url(#pC)">
        <rect x={650} y={830} width={370} height={660} fill="#1c2a5a" />
        {Array.from({ length: 22 }).map((_, i) => <circle key={i} cx={660 + rnd(i) * 360} cy={840 + ((rnd(i + 5) * 640 + tq * 90) % 640)} r={4 + rnd(i) * 4} fill="#fff" />)}
        <path d="M650 1330 Q835 1290 1020 1330 V1490 H650 Z" fill="#fff" stroke={INK} strokeWidth={6} />
        <g transform="translate(835,1335) scale(0.42)"><Cup t={tq} /></g>
        <g transform="translate(985,1300)"><Octo t={tq} s={0.32} /></g>
        <text x={835} y={940} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={40} fill="#fff">chirp… chirp…</text>
      </g>
      <rect x={650} y={830} width={370} height={660} fill="none" stroke={INK} strokeWidth={10} />
      {/* caption boxes (comic style) */}
      <rect x={80} y={258} width={420} height={70} fill="#fff8e7" stroke={INK} strokeWidth={6} />
      <text x={290} y={308} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={40} fill={INK}>MONTREAL, 1924…</text>
      <rect x={668} y={1410} width={334} height={64} fill="#fff8e7" stroke={INK} strokeWidth={5} />
      <text x={835} y={1453} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={28} fill={INK}>LEFT BY THE ROAD!</text>
      {t > 9.55 && <g transform={`translate(740,430) scale(${pop(t - 9.55)})`}><Burst x={0} y={0} r={170} fill="#fff" rot={-6} /><Big x={0} y={22} text="PSSSHHH!" size={66} fill="#e63946" sw={8} rot={-6} /></g>}
    </g>;
    over = ph === 2 ? <text x={540} y={1530} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={28} fill={INK}>source: NHL.com</text> : null;
  } else if (S.st === "pop") {
    const CELL: { bg: string; hue: number; x: number; y: number }[] = [
      { bg: "#ff3fa4", hue: 0, x: 40, y: 230 }, { bg: "#ffd23f", hue: 120, x: 550, y: 230 },
      { bg: "#3ad7ff", hue: 220, x: 40, y: 770 }, { bg: "#7cdc5a", hue: 300, x: 550, y: 770 },
    ];
    const stamp = 11.75;
    const dots = sa < 0.35 ? Math.sin(Math.PI * sa / 0.35) : 0;
    scene = <g>
      <defs>
        <pattern id="popDots" width={22} height={22} patternUnits="userSpaceOnUse"><circle cx={11} cy={11} r={5.5} fill="#e63946" /></pattern>
        <pattern id="popDotsK" width={18} height={18} patternUnits="userSpaceOnUse"><circle cx={9} cy={9} r={3.5} fill={INK} opacity={0.25} /></pattern>
        {CELL.map((c, i) => <filter key={i} id={`hue${i}`}><feColorMatrix type="hueRotate" values={String(c.hue)} /><feColorMatrix type="saturate" values="1.6" /></filter>)}
        {CELL.map((c, i) => <clipPath key={i} id={`cell${i}`}><rect x={c.x} y={c.y} width={490} height={520} /></clipPath>)}
      </defs>
      <rect width={1080} height={1920} fill="#fff3a8" /><rect width={1080} height={1920} fill="url(#popDots)" opacity={0.6} />
      {CELL.map((c, i) => {
        const shift = i % 2 ? 6 : -6;
        return <g key={i} clipPath={`url(#cell${i})`}>
          <rect x={c.x} y={c.y} width={490} height={520} fill={c.bg} /><rect x={c.x} y={c.y} width={490} height={520} fill="url(#popDotsK)" />
          <g filter={`url(#hue${i})`} transform={`translate(${shift},${-shift / 2})`}>{draw({ who: "pucky", x: c.x + 245, y: c.y + 250, s: 0.82, mood: t > 12.4 ? "angry" : "shock", rot: (i % 2 ? 4 : -4) }, `pk${i}`)}</g>
        </g>;
      })}
      {CELL.map((c, i) => <rect key={i} x={c.x} y={c.y} width={490} height={520} fill="none" stroke={INK} strokeWidth={10} />)}
    </g>;
    const sk = pop(t - stamp, 2.6);
    const qPulse = 1 + Math.sin(t * 14) * 0.08;
    over = <g>
      {t >= stamp && <g transform={`translate(540,1395) rotate(-4) scale(${sk * 0.9})`}>
        <rect x={-500} y={-110} width={1000} height={220} rx={20} fill="#dfe5ec" stroke={INK} strokeWidth={12} />
        <rect x={-480} y={-90} width={960} height={180} rx={12} fill="none" stroke="#8d97a8" strokeWidth={4} />
        <text x={0} y={42} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={900} fontSize={100} letterSpacing={4} fill="#4b5563">BQSTQN BRUINS</text>
        {[-318, -72].map((x, i) => t > 12.4 && <ellipse key={i} cx={x} cy={0} rx={54 * qPulse} ry={68 * qPulse} fill="none" stroke="#e63946" strokeWidth={12} />)}
      </g>}
      {t >= stamp + 0.3 && <g transform={`translate(700,1490) scale(${pop(t - stamp - 0.3)})`}><rect x={-330} y={-30} width={660} height={56} rx={12} fill="#fff" stroke={INK} strokeWidth={6} /><text y={10} fontSize={30} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fill={INK}>1971–72 · source: Hockey Hall of Fame</text></g>}
      {dots > 0 && <g>{Array.from({ length: 12 }).map((_, r) => Array.from({ length: 7 }).map((__, c) => <circle key={`${r}-${c}`} cx={c * 170 + (r % 2) * 85} cy={r * 170} r={dots * 125} fill="#e63946" />))}</g>}
    </g>;
  } else if (S.st === "anime") {
    const splash = 14.45;
    const close = t >= at("z_rock") - 0.05;
    const glitch = sa < 0.18;
    scene = <g transform={glitch ? `translate(${(rnd(ffr) - 0.5) * 60},0)` : undefined}>
      <defs>
        <linearGradient id="anSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2b0f5e" /><stop offset="0.45" stopColor="#c2368f" /><stop offset="0.75" stopColor="#ff8a3d" /><stop offset="1" stopColor="#ffd56b" /></linearGradient>
        <linearGradient id="anSun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff27a" /><stop offset="1" stopColor="#ff4f8b" /></linearGradient>
        <filter id="celF" colorInterpolationFilters="sRGB">
          <feComponentTransfer><feFuncR type="discrete" tableValues="0.05 0.35 0.7 1" /><feFuncG type="discrete" tableValues="0.05 0.35 0.7 1" /><feFuncB type="discrete" tableValues="0.1 0.4 0.75 1" /></feComponentTransfer>
          <feColorMatrix type="saturate" values="1.35" result="cel" />
          <feMorphology in="SourceAlpha" operator="dilate" radius={5} result="d" /><feFlood floodColor="#ff4fd8" /><feComposite in2="d" operator="in" result="rim" />
          <feGaussianBlur in="rim" stdDeviation={6} result="rimG" />
          <feMerge><feMergeNode in="rimG" /><feMergeNode in="cel" /></feMerge>
        </filter>
      </defs>
      {!close ? <g>
        <rect width={1080} height={1920} fill="url(#anSky)" />
        <circle cx={540} cy={760} r={300} fill="url(#anSun)" />
        {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={200} y={800 + i * 42} width={680} height={8 + i * 4} fill="#c2368f" />)}
        {[[120, 1100, 1], [960, 1060, -1]].map(([x, y, f], i) => <g key={i} transform={`translate(${x},${y}) scale(${f},1)`}><path d="M0 0 q20 -300 60 -560" stroke="#1a0a2e" strokeWidth={30} fill="none" />{[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M60 -560 q${-160 + k * 80} ${-40 + Math.abs(k - 2) * 40} ${-220 + k * 110} ${80 + Math.abs(k - 2) * 50}`} stroke="#1a0a2e" strokeWidth={26} fill="none" strokeLinecap="round" />)}</g>)}
        <path d="M0 1100 H1080 V1920 H0 Z" fill="#1a0a2e" />
        {Array.from({ length: 14 }).map((_, i) => { const z = i + 1 - ((t * 3) % 1); const y = 1100 + 820 / z; return y < 1925 ? <path key={i} d={`M0 ${y} H1080`} stroke="#ff4fd8" strokeWidth={Math.max(1.5, 8 / z)} opacity={Math.min(1, 2.5 / z)} /> : null; })}
        {Array.from({ length: 21 }).map((_, i) => <path key={`v${i}`} d={`M540 1100 L${540 + (i - 10) * 260} 1920`} stroke="#ff4fd8" strokeWidth={3} opacity={0.8} />)}
        <path d="M140 1180 H940 L1040 1520 H40 Z" fill="#20d0ff" stroke="#fff" strokeWidth={8} />
        {Array.from({ length: 5 }).map((_, i) => <path key={i} d={`M${200 + i * 160} ${1260 + (i % 2) * 120} q40 -12 80 0`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.8} />)}
        {t < splash ? <g transform={`translate(540,${interpolate(t, [14.0, splash], [600, 1300])}) rotate(${(t - 14) * 200}) scale(0.5)`}><Cup t={tq} /></g>
          : <g>{Array.from({ length: 14 }).map((_, i) => { const a = (i / 14) * Math.PI, g = clamp((t - splash) / 0.5); return <circle key={i} cx={540 + Math.cos(a) * 260 * g * (i % 2 ? 1 : 0.6)} cy={1330 - Math.sin(a) * 340 * g + 500 * g * g} r={26 - g * 10} fill="#dff6ff" stroke="#fff" strokeWidth={4} />; })}
            <g transform="translate(540,1330)"><Bubbles a={(t - splash) * 1.2} /></g></g>}
      </g> : <g>
        <rect width={1080} height={1920} fill="#1a0a2e" />
        {Array.from({ length: 48 }).map((_, i) => { const a = (i / 48) * Math.PI * 2 + rnd(i + ffr) * 0.05, r0 = 360 + rnd(i * 3 + ffr) * 200; return <path key={i} d={`M${540 + Math.cos(a) * r0} ${1000 + Math.sin(a) * r0} L${540 + Math.cos(a) * 1600} ${1000 + Math.sin(a) * 1600}`} stroke={i % 3 ? "#ff4fd8" : "#3ad7ff"} strokeWidth={4 + rnd(i) * 10} opacity={0.75} />; })}
        <g filter="url(#celF)">{draw({ who: "zam", x: 540, y: 1000, s: 1.45, mood: t > at("z_rock") + 0.7 ? "smug" : "talk" })}</g>
      </g>}
    </g>;
    over = <g>
      {t < splash + 0.05 && <g transform={`translate(540,440) scale(${pop(sa - 0.1)})`}><rect x={-420} y={-90} width={840} height={180} rx={20} fill="#1a0a2e" stroke="#3ad7ff" strokeWidth={8} /><Big x={0} y={30} text="DOES IT FLOAT?" size={96} fill="#ffd23f" stroke="#ff4fd8" sw={8} /></g>}
      {t >= splash && t < at("z_rock") && <Big x={540} y={1050} text="SPLOOSH!" size={140} fill="#fff" stroke="#2b0f5e" rot={-6} sc={pop(t - splash)} />}
      {close && t > at("z_rock") + 0.05 && <g transform={`translate(540,440) scale(${pop(t - at("z_rock") - 0.05)})`}><rect x={-390} y={-70} width={780} height={130} rx={18} fill="#ffd23f" stroke={INK} strokeWidth={8} /><text y={22} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={54} fill={INK}>IT SANK! · source: NHL.com</text></g>}
      {/* VHS: scanlines, tracking band, OSD */}
      {Array.from({ length: 160 }).map((_, i) => <rect key={i} x={0} y={i * 12} width={1080} height={3} fill="#000" opacity={0.18} />)}
      {(() => { const y = ((t * 520) % 2300) - 200; return <g opacity={0.55}>{Array.from({ length: 10 }).map((_, i) => <rect key={i} x={rnd(i + ffr) * 200 - 100} y={y + i * 9} width={1200} height={4 + rnd(i * 5 + ffr) * 6} fill="#fff" opacity={rnd(i + ffr * 3) * 0.5} />)}</g>; })()}
      {glitch && Array.from({ length: 14 }).map((_, i) => <rect key={i} x={0} y={rnd(i + ffr) * 1920} width={1080} height={10 + rnd(i * 7 + ffr) * 60} fill={i % 2 ? "#3ad7ff" : "#ff4fd8"} opacity={0.45} />)}
      <text x={60} y={240} fontFamily="'Courier New', monospace" fontWeight={700} fontSize={44} fill="#fff" stroke="#000" strokeWidth={3} paintOrder="stroke">▶ PLAY   SP</text>
      <text x={60} y={292} fontFamily="'Courier New', monospace" fontWeight={700} fontSize={36} fill="#fff" stroke="#000" strokeWidth={3} paintOrder="stroke">EARLY '90s · POOL PARTY</text>
    </g>;
  } else {
    // finale – back in full colour
    const ta = t - 16.5;
    const oops = t >= at("z_oops");
    const octo = t >= at("z_oops") + 0.55;
    scene = <g>
      <NeonArena t={tq} spot={oops ? 540 : 540 + Math.sin(t * 2) * 120} />
      <rect x={430} y={1240} width={220} height={150} rx={14} fill="#3a2a6e" stroke={INK} strokeWidth={8} />
      {oops && <Big x={540} y={1210} text="?" size={140} fill="#ffd23f" sc={pop(t - at("z_oops"))} />}
      {!oops && <g transform={`translate(540,${1240 - Math.sin(t * 3) * 14}) scale(0.5)`}><SpinCup t={tq} spin={t * 5} /></g>}
      {draw({ who: "helmy", x: 170, y: 1180, s: 0.72, mood: oops ? "shock" : "laugh", hop: !oops ? Math.abs(Math.sin(t * 7)) * 40 : 0 })}
      {draw({ who: "biscuit", x: 910, y: 1180, s: 0.72, mood: oops ? "grumpy" : "laugh", hop: !oops ? Math.abs(Math.sin(t * 7 + 1)) * 40 : 0 })}
      {draw({ who: "pucky", x: 330, y: 1380, s: 0.9, mood: oops ? "shock" : "laugh", hop: !oops ? Math.abs(Math.sin(t * 7 + 2)) * 60 : 0 })}
      {draw({ who: "zam", x: 720, y: 1380, s: 0.95, mood: oops ? "sweat" : "laugh", hop: !oops ? Math.abs(Math.sin(t * 7 + 3)) * 60 : 0 })}
      <Bokeh t={t} seed={11} c={["#ff3fa4", "#3ad7ff", "#ffd23f", "#7cdc5a"]} />
      {octo && <g transform={`translate(965,${1480 - pop(t - at("z_oops") - 0.55) * 60})`}><g transform={`translate(-30,-70) rotate(${Math.sin(t * 6) * 8}) scale(0.36)`}><Cup t={tq} /></g><Octo t={tq} s={0.85} /></g>}
    </g>;
    const C = ["#e63946", "#f5b700", "#3ad7ff", "#7cdc5a", "#ff7ac8"];
    over = <g>
      {ta < 1.6 && <g opacity={ta < 1.2 ? 1 : 1 - (ta - 1.2) / 0.4}>{Array.from({ length: 16 }).map((_, i) => { const a = i * 0.3927 + ta; return <path key={i} d={`M540 520 L${540 + Math.cos(a) * 1500} ${520 + Math.sin(a) * 1500} L${540 + Math.cos(a + 0.16) * 1500} ${520 + Math.sin(a + 0.16) * 1500} Z`} fill={C[i % 5]} opacity={0.25} />; })}</g>}
      <g transform={`translate(540,${interpolate(ta, [0, 0.25], [-300, 0], { extrapolateRight: "clamp" })}) rotate(${-3 + Math.sin(t * 3) * 1.5})`}>
        <Extrude x={0} y={380} text="ZAM LOST THE" size={90} fill="#fff" side="#7a2d8f" depth={10} />
        <Extrude x={0} y={530} text="STANLEY CUP!" size={136} fill="#ffd23f" side="#c2368f" depth={18} sc={1 + Math.sin(t * 6) * 0.02} />
        {(() => { const sw = ((t - 16.6) * 1.1) % 2.2 - 0.6; return <g opacity={0.9}><ellipse cx={sw * 700} cy={480} rx={60} ry={220} fill="#fff" opacity={0.25} transform={`rotate(20 ${sw * 700} 480)`} /><circle cx={sw * 700} cy={470} r={22} fill="#fff" /><path d={`M${sw * 700 - 140} 470 H${sw * 700 + 140} M${sw * 700} 360 V580`} stroke="#fff" strokeWidth={4} opacity={0.8} /></g>; })()}
      </g>
      {ta < 2.2 && Array.from({ length: 40 }).map((_, i) => { const a = i * 2.4, sp = 300 + rnd(i) * 600, g = Math.min(ta, 2.2); const x = 540 + Math.cos(a) * sp * g, y = 520 + Math.sin(a) * sp * g * 0.7 + 400 * g * g; return <rect key={i} x={x} y={y} width={18} height={30} fill={C[i % 5]} stroke={INK} strokeWidth={3} transform={`rotate(${ta * 400 + i * 30} ${x} ${y})`} />; })}
      {t >= at("z_oops") - 0.05 && t < at("z_oops") + 0.6 && <Big x={540} y={1150} text="ZOING!" size={110} fill="#3ad7ff" rot={-8} sc={pop(t - at("z_oops") + 0.05)} />}
      {t >= 19.3 && <Big x={600} y={1560} text="THE OCTOPUS?!" size={64} fill="#ff7ab6" sw={12} rot={-5} sc={pop(t - 19.3)} />}
      {t >= 19.05 && <g transform={`translate(540,760) scale(${pop(t - 19.05)})`}><rect x={-400} y={-70} width={800} height={180} rx={24} fill="#1a0f3a" stroke="#3ad7ff" strokeWidth={8} />
        <text y={0} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={70} fill="#fff">FOLLOW FOR MORE!</text>
        <text y={70} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={44} fill="#ffd23f">DID YOU FIND THE OCTOPUS?</text></g>}
      {ta < 0.12 && <rect width={1080} height={1920} fill="#fff" opacity={1 - ta / 0.12} />}
    </g>;
  }
  return { scene, over };
  };

  const chunk = CHUNKS.find((c, k) => t >= c[0].start - 0.04 && t < (CHUNKS[k + 1]?.[0].start ?? 99) - 0.04 && t <= c[c.length - 1].end + 0.4);
  const capFont = S.st === "engrave" ? { fontFamily: "Georgia, serif", color: "#2b1d12", WebkitTextStroke: "0px", textShadow: "none" } : {};
  void sq12;
  // ---------- 2.5D station cameras + 3D transitions ----------
  const TABLE: Partial<Record<St, string>> = { engrave: "#5a3b22", comic: "#3b2a4a", pop: "#e9e2d0" };
  const cam3d = (st: St, a: number): string => {
    switch (st) {
      case "arena": return `rotateX(${5 - a * 2.2}deg) rotateY(${-7 + a * 5}deg) translateZ(${a * 60}px) scale(1.14)`;
      case "scratch": return `rotateZ(${(rnd(ffr) - 0.5) * 1.2}deg) translateZ(${a * 120}px) scale(1.06)`;
      case "engrave": return `translateY(30px) rotateX(${16 - a * 5}deg) rotateZ(${-2 + a * 0.8}deg) scale(${0.9 + a * 0.02})`;
      case "news": return `rotateY(${3 - a * 2}deg) translateZ(${a * 50}px) scale(1.08)`;
      case "comic": return `translateY(20px) rotateX(${14 - a * 4}deg) rotateZ(${-3 + a}deg) scale(0.93)`;
      case "pop": return `rotateY(${Math.sin(a * 1.6) * 14}deg) rotateX(${4}deg) scale(${0.9 + a * 0.03})`;
      case "anime": return `rotateX(${a * 3}deg) translateZ(${a * 90}px) scale(1.06)`;
      default: return `rotateX(${Math.max(0, 10 - a * 12)}deg) translateZ(${Math.max(0, 1 - a * 1.5) * -300}px) scale(1.06)`;
    }
  };
  const TR = 0.34;
  const inT = si > 0 && sa < TR;
  const kk = ease(clamp(sa / TR), 0);
  const TT: Record<number, "tunnel" | "flipX" | "cube" | "page" | "zoom"> = { 1: "tunnel", 2: "flipX", 3: "cube", 4: "page", 5: "cube", 6: "zoom", 7: "tunnel" };
  const tt = TT[si];
  let outStyle: React.CSSProperties = {}, inStyle: React.CSSProperties = {};
  if (inT) {
    if (tt === "cube") { outStyle = { transform: `translateZ(-540px) rotateY(${-90 * kk}deg) translateZ(540px)` }; inStyle = { transform: `translateZ(-540px) rotateY(${90 * (1 - kk)}deg) translateZ(540px)` }; }
    else if (tt === "flipX") { outStyle = { transformOrigin: "50% 100%", transform: `rotateX(${88 * kk}deg)` }; inStyle = { transformOrigin: "50% 0%", transform: `rotateX(${-88 * (1 - kk)}deg)` }; }
    else if (tt === "page") { outStyle = { transformOrigin: "0% 50%", transform: `rotateY(${-150 * kk}deg)`, zIndex: 2 }; inStyle = { filter: `brightness(${0.5 + 0.5 * kk})` }; }
    else if (tt === "tunnel") { outStyle = { transform: `translateZ(${kk * 1300}px)`, opacity: 1 - kk }; inStyle = { transform: `translateZ(${-1500 * (1 - kk)}px) rotateZ(${(1 - kk) * 40}deg)` }; }
    else { outStyle = { transform: `scale(${1 + kk * 0.8})`, opacity: 1 - kk }; inStyle = { transform: `scale(${1.3 - 0.3 * kk})` }; }
  }
  const tunnelK = (() => { for (const i of [1, 7]) { const d = t - ST[i].from; if (d > -0.3 && d < 0.5) return d < 0 ? (d + 0.3) / 0.3 : 1 - d / 0.5; } return 0; })();
  const face = (i: number, style: React.CSSProperties, out: boolean) => {
    const St0 = ST[i];
    const a = t - St0.from;
    const { scene, over } = build(St0, a);
    return <div key={`f${i}`} style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", background: TABLE[St0.st] ?? "#000", zIndex: out ? 1 : 0, ...style }}>
      {TABLE[St0.st] && <div style={{ position: "absolute", inset: 0, background: St0.st === "pop" ? "repeating-linear-gradient(90deg,#e9e2d0 0 60px,#ded6c2 60px 62px)" : `repeating-linear-gradient(${St0.st === "comic" ? 0 : 90}deg, ${TABLE[St0.st]} 0 38px, #00000022 38px 42px)` }} />}
      <div style={{ position: "absolute", inset: 0, transform: `perspective(1400px) ${cam3d(St0.st, a)}`, boxShadow: TABLE[St0.st] ? "0 40px 60px #000000aa" : undefined }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <RetroDefs />
          {scene}
          {over}
        </svg>
        {St0.st === "news" && <FilmOverlay seed={ffr} />}
      </div>
    </div>;
  };
  const musicVol = (f: number) => { const tt = f / FPS; return tt > 18.1 && tt < 18.9 ? 0 : spk ? 0.32 : 0.55; };
  const meterX = (i: number) => 60 + i * 92;

  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      {Object.keys(PLACE).map((id) => <Sequence key={id} from={Math.round(PLACE[id] * FPS)}><Audio src={staticFile("ep/pilot_cup_styles.mp3")} startFrom={Math.max(0, Math.round((SRC[id][0] - 0.03) * FPS))} endAt={Math.round((SRC[id][1] + 0.1) * FPS)} /></Sequence>)}
      <Audio src={staticFile("music_pilot_styles.mp3")} volume={musicVol} />
      {ST.slice(1).map((s) => <Sequence key={s.from} from={Math.round(s.from * FPS)} durationInFrames={30}><Audio src={staticFile("whoosh.wav")} volume={0.3} /></Sequence>)}
      <Sequence from={Math.round(0.15 * FPS)} durationInFrames={60}><Audio src={staticFile("sfx/splash.wav")} volume={0.5} /></Sequence>
      <Sequence from={Math.round(2.5 * FPS)} durationInFrames={60}><Audio src={staticFile("sfx/scratch.wav")} volume={0.55} /></Sequence>
      <Sequence from={Math.round(2.5 * FPS)} durationInFrames={120}><Audio src={staticFile("sfx/film_crackle.wav")} volume={0.35} /></Sequence>
      <Sequence from={Math.round(4.5 * FPS)} durationInFrames={50}><Audio src={staticFile("sfx/scrape.wav")} volume={0.3} /></Sequence>
      <Sequence from={Math.round((at("h_fifty") + 0.2) * FPS)} durationInFrames={60}><Audio src={staticFile("sfx/chime.wav")} volume={0.45} /></Sequence>
      <Sequence from={Math.round(7.0 * FPS)} durationInFrames={50}><Audio src={staticFile("sfx/horn.wav")} volume={0.35} /></Sequence>
      <Sequence from={Math.round(7.0 * FPS)} durationInFrames={150}><Audio src={staticFile("sfx/film_crackle.wav")} volume={0.3} /></Sequence>
      <Sequence from={Math.round((at("z_ice") + 0.35) * FPS)} durationInFrames={40}><Audio src={staticFile("brand/impact.wav")} volume={0.4} /></Sequence>
      <Sequence from={Math.round(9.55 * FPS)} durationInFrames={60}><Audio src={staticFile("sfx/hiss.wav")} volume={0.55} /></Sequence>
      <Sequence from={Math.round(10.95 * FPS)} durationInFrames={40}><Audio src={staticFile("sfx/crickets.wav")} volume={0.4} /></Sequence>
      <Sequence from={Math.round(11.5 * FPS)} durationInFrames={40}><Audio src={staticFile("pop.wav")} volume={0.45} /></Sequence>
      <Sequence from={Math.round(11.75 * FPS)} durationInFrames={50}><Audio src={staticFile("brand/impact.wav")} volume={0.6} /></Sequence>
      <Sequence from={Math.round(12.4 * FPS)} durationInFrames={40}><Audio src={staticFile("brand/ding.wav")} volume={0.4} /></Sequence>
      <Sequence from={Math.round(14.0 * FPS)} durationInFrames={30}><Audio src={staticFile("sfx/vhs.wav")} volume={0.4} /></Sequence>
      <Sequence from={Math.round(14.45 * FPS)} durationInFrames={60}><Audio src={staticFile("sfx/splash.wav")} volume={0.6} /></Sequence>
      <Sequence from={Math.round((at("z_rock") + 0.9) * FPS)} durationInFrames={60}><Audio src={staticFile("brand/rimshot.wav")} volume={0.45} /></Sequence>
      <Sequence from={Math.round(16.5 * FPS)} durationInFrames={90}><Audio src={staticFile("sfx/crowd.wav")} volume={0.35} /></Sequence>
      <Sequence from={Math.round((at("z_oops") + 0.55) * FPS)} durationInFrames={40}><Audio src={staticFile("sfx/boing.wav")} volume={0.5} /></Sequence>
      <Sequence from={Math.round((at("z_oops") + 0.75) * FPS)} durationInFrames={80}><Audio src={staticFile("sfx/crowd.wav")} volume={0.35} /></Sequence>

      <div style={{ position: "absolute", inset: 0, perspective: 1500, perspectiveOrigin: "50% 45%" }}>
        {face(si, inStyle, false)}
        {inT && face(si - 1, outStyle, true)}
      </div>
      {tunnelK > 0 && <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><Vortex t={t} k={tunnelK} /></svg>}

      {chunk && <div style={{ position: "absolute", top: 1560, left: 60, right: 170, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, fontSize: 78, lineHeight: 1.1, color: "#fff", WebkitTextStroke: "14px #1a0f1f", paintOrder: "stroke fill", letterSpacing: 1, transform: `scale(${t - chunk[0].start < 0.08 ? 0.9 + (t - chunk[0].start) * 1.25 : 1})`, ...capFont }}>
        {chunk.map((w, k) => <span key={k} style={{ color: w.keyword ? (S.st === "engrave" ? "#9a3b1c" : "#ffd23f") : undefined }}>{(k ? " " : "") + w.display.replace(/^…/, "").toUpperCase()}</span>)}</div>}

      {/* chapter meter */}
      <div style={{ position: "absolute", top: 118, left: 40, display: "flex", gap: 8, fontFamily: KID_FONT, fontWeight: 700 }}>
        {ST.map((s, i) => <div key={i} style={{ width: 84, textAlign: "center", padding: "4px 0", borderRadius: 10, fontSize: i === si ? 30 : 22, background: i === si ? "#ffd23f" : i < si ? "#5a4a6a" : "#1a0f1f88", color: i === si ? "#1a0f1f" : "#fff", border: "3px solid #1a0f1f", transform: i === si ? `scale(${1 + 0.15 * Math.max(0, 1 - sa / 0.2)})` : undefined, left: meterX(i) }}>{s.year}</div>)}
      </div>
      {STYLE_NAME[S.st] && <div style={{ position: "absolute", top: 178, left: 40, padding: "4px 14px", borderRadius: 8, background: "#000000aa", color: "#fff", fontFamily: KID_FONT, fontWeight: 700, fontSize: 26, letterSpacing: 3, opacity: sa < 0.15 ? sa / 0.15 : 1 }}>STYLE: {STYLE_NAME[S.st]}</div>}
      <div style={{ position: "absolute", top: 56, left: 40, padding: "6px 16px", border: "4px solid #fff", borderRadius: 12, fontFamily: KID_FONT, fontWeight: 700, fontSize: 30, color: "#fff", background: "#1a0f1fcc", letterSpacing: 2 }}>ZAM · LOST THE CUP · PILOT</div>
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: interpolate(t, [END - 0.12, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
    </AbsoluteFill>
  );
};
