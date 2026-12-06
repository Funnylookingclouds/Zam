// "ZAM LOST THE STANLEY CUP!" – STYLE PILOT v2 (~30 s). Same 8 era-styles + 2.5D/3D transitions as v1, now with
// dialogue pairs (line → reaction with a clear face), speaker punch-ins, skating (Pucky/Biscuit glide + brake spray),
// Zam drifting the ice machine (arena + frozen canal → KLONK into a snowbank) and a louder theme with era stabs.
// Facts: 1892 bowl 10 guineas ≈ $50 (NHL.com); 1905 canal kick = legend; 1924 Cup left by the road (NHL.com);
// 'BQSTQN BRUINS' 1971–72 (HHOF); the Cup sank in a player's pool, early '90s (NHL.com). No real people/logos.
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import WORDS_RAW from "../data/pilot_cup_styles2_words.json";
import { KID_FONT, useKidFont } from "../heads/Heads";
import { DRAW, Mood, mouthOpen } from "../mascots/Gang";
import { Bowl, Bubbles, Cup, Octo, W, clamp, ease } from "./heads_cupday";
import { FilmOverlay, RetroDefs } from "./retro_sheet";
import { Big, Bokeh, Burst, Extrude, NeonArena, PoolTank, SpinCup, Vortex, pop } from "./pilot_cup_styles";

const FPS = 60;
const INK = "#2a1b2e";
const RAW = WORDS_RAW as W[];
const PLACE: Record<string, number> = {
  p_pool: 0.5, b_how: 2.45, h_fifty: 5.5, a_million: 7.55, z_ice: 9.6, p_brakes: 11.45, b_tire: 13.35, c_there: 15.0,
  p_q: 18.0, c_fancy: 19.2, h_float: 21.3, z_rock: 23.0, a_where: 26.0, z_oops: 27.7,
};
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
type Who = "pucky" | "zam" | "biscuit" | "helmy" | "agenty" | "clubby";
const CODE: Record<string, Who> = { p: "pucky", z: "zam", b: "biscuit", h: "helmy", a: "agenty", c: "clubby" };
const SKATE_Y: Partial<Record<Who, number>> = { pucky: 88, biscuit: 114, helmy: 112, agenty: 108, clubby: 72 };
const rnd = (k: number) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const at = (id: string) => PLACE[id];
const segEnd = (id: string) => PLACE[id] + (SRC[id][1] - SRC[id][0]);

type St = "arena" | "scratch" | "engrave" | "news" | "comic" | "pop" | "anime" | "finale";
const ST: { from: number; st: St; year: string }[] = [
  { from: 0, st: "arena", year: "NOW" }, { from: 3.75, st: "scratch", year: "◀◀" }, { from: 5.0, st: "engrave", year: "1892" },
  { from: 9.0, st: "news", year: "1905" }, { from: 13.0, st: "comic", year: "1924" }, { from: 17.5, st: "pop", year: "1972" },
  { from: 21.0, st: "anime", year: "'90s" }, { from: 25.0, st: "finale", year: "NOW" },
];
const END = 30.0;
export const PILOT_CUP_STYLES2_FRAMES = Math.round(END * FPS);
const STYLE_NAME: Record<St, string> = { arena: "", scratch: "SCRATCH FILM", engrave: "COPPER ENGRAVING", news: "NEWSREEL", comic: "COMIC PAGE", pop: "POP ART", anime: "80s ANIME · VHS", finale: "" };

type Cast = { who: Who; x: number; y: number; s?: number; mood?: Mood; flip?: boolean; rot?: number; hop?: number; skate?: boolean; speed?: number; spray?: number; sx?: number };
/** camera keys [time, x, y, zoom] → fast eased whip between keys */
const camAt = (t: number, keys: [number, number, number, number][]) => {
  let k = 0; keys.forEach((kk, i) => { if (t >= kk[0]) k = i; });
  const cur = keys[k], prev = keys[Math.max(0, k - 1)];
  const e = k === 0 ? 1 : ease(clamp((t - cur[0]) / 0.2), 0);
  const z = prev[3] + (cur[3] - prev[3]) * e, x = prev[1] + (cur[1] - prev[1]) * e, y = prev[2] + (cur[2] - prev[2]) * e;
  const cx = Math.min(Math.max(x, 540 / z), 1080 - 540 / z), cy = Math.min(Math.max(y, 960 / z), 1920 - 960 / z);
  return `translate(${540 - cx * z},${960 - cy * z}) scale(${z})`;
};
const Snow: React.FC<{ x: number; y: number; age: number; n?: number; c?: string; dir?: number }> = ({ x, y, age, n = 14, c = "#ffffff", dir = -1 }) => age < 0 || age > 0.9 ? null : <g>
  {Array.from({ length: n }).map((_, i) => { const a = Math.PI * (0.15 + 0.7 * rnd(i)) , sp = 260 + rnd(i * 3) * 380; const px = x + dir * Math.cos(a) * sp * age, py = y - Math.sin(a) * sp * age + 700 * age * age; return <circle key={i} cx={px} cy={py} r={(10 + rnd(i * 7) * 14) * (1 - age * 0.6)} fill={c} stroke="#9cc3df" strokeWidth={3} opacity={1 - age} />; })}
</g>;

export const PilotCupStyles2: React.FC = () => {
  useKidFont();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const tq = Math.floor(t * 12) / 12;
  const ffr = Math.floor(t * 12);
  const si = ST.reduce((k, s, i) => (t >= s.from ? i : k), 0);
  const S = ST[si];
  const sa = t - S.from;
  const cur = WORDS.find((w) => t >= w.start - 0.04 && t <= w.end + 0.12);
  const spk = cur ? CODE[cur.segment[0]] : null;
  const segId = cur?.segment ?? null;
  const mouth = (who: string) => (spk === who && segId ? mouthOpen(SEGWORDS[segId], t) : 0);

  const draw = (c: Cast, key?: string) => {
    const Dr = DRAW[c.who];
    const talk = spk === c.who, open = mouth(c.who);
    const bounce = talk && !c.hop ? Math.abs(Math.sin(t * 14)) * 12 : 0;
    const sq = talk ? open * 0.08 : 0;
    const s = (c.s ?? 1) * 1.55;
    const arm = talk ? Math.sin(t * 16) * 26 : c.speed ? -30 + Math.sin(t * 10) * 20 : Math.sin(t * 4 + c.x) * 8;
    const sy = SKATE_Y[c.who] ?? 100;
    const dirX = c.flip ? -1 : 1;
    return <g key={key ?? c.who}>
      {/* speed lines behind a moving character */}
      {(c.speed ?? 0) > 0 && Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M${c.x - dirX * (140 * s * 0.5 + 30 + rnd(i + ffr) * 30)} ${c.y - 100 * s * 0.5 + i * 36 * s * 0.5} h${-dirX * (120 + rnd(i * 3 + ffr) * 160) * (c.speed ?? 0)}`} stroke="#ffffff" strokeWidth={8} strokeLinecap="round" opacity={0.75} />)}
      <ellipse cx={c.x} cy={c.y + 150 * s * 0.85} rx={130 * s * 0.8} ry={16 * s * 0.6} fill="#05020f" opacity={0.45} />
      <g transform={`translate(${c.x},${c.y - bounce - (c.hop ?? 0)}) rotate(${c.rot ?? 0}) scale(${s * (c.flip ? -1 : 1) * (1 + sq) * (c.sx ?? 1)},${s * (1 - sq)})`}>
        {c.skate && [-46, 46].map((x) => <g key={x} transform={`translate(${x},${sy})`}>
          <path d="M-22 -14 Q-24 14 -20 18 H28 Q34 10 22 2 L10 -14 Z" fill="#f8fafc" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M-30 26 H40 Q48 26 46 18" stroke="#c0c8d4" strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d="M-14 18 V26 M26 18 V26" stroke={INK} strokeWidth={4} />
        </g>)}
        <Dr p={{ open, blink: (ffr + Math.round(c.x)) % 37 === 0, look: spk && spk !== c.who ? 10 : 0, arm, mood: c.mood ?? "talk", t }} />
      </g>
      {(c.spray ?? -1) >= 0 && <Snow x={c.x + dirX * 60} y={c.y + 150 * s * 0.8} age={c.spray!} dir={dirX} />}
    </g>;
  };

  const build = (S: (typeof ST)[number], sa: number) => {
    let scene: React.ReactNode = null;
    let over: React.ReactNode = null;
    if (S.st === "arena") {
      const sink = clamp((t - 0.15) / 3.2);
      const pin = clamp(t / 0.55), px = -260 + 640 * ease(pin, 0);
      const bin = clamp((t - 2.05) / 0.4), bx = 1340 - 560 * ease(bin, 0);
      const zt = clamp((t - 0.4) / 1.8), zx = 1150 - 1450 * zt;
      scene = <g transform={camAt(t, [[0, 540, 1100, 1.0], [at("p_pool") + 0.2, 400, 1050, 1.3], [at("b_how") - 0.05, 700, 1060, 1.3], [3.55, 540, 1100, 1.05]])}>
        <NeonArena t={tq} spot={t < at("b_how") ? px : bx} />
        {/* Zam drifts across the back ice */}
        {zt > 0 && zt < 1 && <g>
          {Array.from({ length: 8 }).map((_, i) => { const a = (tq * 2.5 + i / 8) % 1; return <circle key={i} cx={zx + 150 + a * 220} cy={1060 - a * 90} r={30 + a * 60} fill="#e8f4ff" opacity={(1 - a) * 0.8} />; })}
          <path d={`M${zx + 120} 1110 Q${zx + 500} 1080 ${zx + 900} 1120`} stroke="#bfe3ff" strokeWidth={10} fill="none" opacity={0.6} />
          {draw({ who: "zam", x: zx, y: 1000, s: 0.5, mood: "laugh", rot: -18 + Math.sin(t * 9) * 8, speed: 0 }, "zbg")}
        </g>}
        <PoolTank t={tq} sink={sink} />
        <g transform={`translate(640,${1150 + sink * 330}) rotate(${sink * 25}) scale(0.5)`}><SpinCup t={tq} spin={t * 7} /></g>
        <g transform={`translate(640,${1250 + sink * 280})`}><Bubbles a={(t * 0.9) % 1.2} /></g>
        <g transform="translate(960,1500)"><Octo t={tq} s={0.45} /></g>
        {draw({ who: "pucky", x: px, y: 1010, s: 1.0, mood: t > 0.6 ? "shock" : "determined", skate: true, speed: pin < 1 ? 1 : 0, rot: pin < 1 ? 12 : t < 0.8 ? -14 : 0, spray: t - 0.55 })}
        {t > 2.0 && draw({ who: "biscuit", x: bx, y: 1010, s: 0.95, mood: "tired", flip: true, skate: true, speed: bin < 1 ? 0.8 : 0, rot: bin < 1 ? -10 : 0, spray: t - 2.45 })}
        <Bokeh t={t} seed={3} c={["#ff3fa4", "#3ad7ff", "#ffd23f"]} />
      </g>;
      over = <g><Big x={720} y={1080} text="PLASK!" size={120} fill="#7fd0ff" rot={-8} sc={t < 1.0 ? pop(t - 0.15) : 0} />
        <Big x={520} y={980} text="SKRRRT!" size={96} fill="#fff" rot={6} sc={t > 0.55 && t < 1.1 ? pop(t - 0.55) : 0} />
        {t < 2.3 && <g><rect x={170} y={240} width={740} height={160} rx={26} fill="#ffd23f" stroke={INK} strokeWidth={10} transform={`rotate(-2 540 320) scale(${pop(t - 0.05)})`} style={{ transformOrigin: "540px 320px" }} />
          <Big x={540} y={350} text="WHERE'S THE CUP?!" size={84} fill="#fff" sw={12} rot={-2} sc={pop(t - 0.05)} /></g>}</g>;
    } else if (S.st === "scratch") {
      const boil = ffr % 3;
      scene = <g>
        <defs>
          <filter id="scrF2" x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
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
        {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={18} y={((i * 170 - tq * 900) % 2040 + 2040) % 2040 - 60} width={34} height={70} rx={8} fill="none" stroke="#f2e6c8" strokeWidth={3} opacity={0.5} />)}
        <g transform={`translate(540,640) rotate(${(rnd(ffr) - 0.5) * 3})`} filter="url(#scrF2)">
          <circle r={190} fill="#f2e6c8" /><circle r={172} fill="#050403" />
          {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={-6} y={-162} width={12} height={30} fill="#f2e6c8" transform={`rotate(${i * 30})`} />)}
          <rect x={-8} y={-145} width={16} height={155} fill="#ff4fa0" transform={`rotate(${-tq * 900})`} /><rect x={-10} y={-100} width={20} height={110} fill="#3ad7ff" transform={`rotate(${-tq * 75})`} />
        </g>
        {/* the gang tumbles backwards through time */}
        <g filter="url(#scrF2)">
          {draw({ who: "pucky", x: 300 + Math.sin(t * 3) * 40, y: 1150, s: 0.7, mood: "dizzy", rot: -tq * 400 }, "sp")}
          {draw({ who: "biscuit", x: 780, y: 1050 + Math.sin(t * 4) * 40, s: 0.7, mood: "grumpy", rot: tq * 300 }, "sb")}
          {draw({ who: "zam", x: 560, y: 1380, s: 0.7, mood: "laugh", rot: -tq * 250 }, "sz")}
        </g>
      </g>;
      over = <g>
        <g transform={`translate(${(rnd(ffr * 2) - 0.5) * 10},0)`}>
          <Big x={540} y={290} text="◀◀ REWIND" size={128} fill="#050403" stroke="#ff4fa0" sw={8} ls={6} />
          <Big x={540} y={380} text="24 HOURS EARLIER" size={56} fill="#050403" stroke="#3ad7ff" sw={5} ls={8} />
        </g>
        {Array.from({ length: 5 }).map((_, i) => { const x = rnd(ffr * 7 + i) * 1080; return <path key={i} d={`M${x} 0 l${(rnd(i + ffr) - 0.5) * 40} 1920`} stroke="#f2e6c8" strokeWidth={1 + rnd(i * 9 + ffr) * 3} opacity={0.35} />; })}
      </g>;
    } else if (S.st === "engrave") {
      const PAPER = "#efe4cc", SEP = "#2b1d12";
      const cut = clamp(sa / 0.75);
      const wash = clamp((sa - 1.2) / 0.5);
      const money = t >= at("a_million");
      const subject = (k: string) => <g key={k}>
        <g transform="translate(540,1290) scale(1.15)"><Bowl k={1} silver /></g>
        {draw({ who: "helmy", x: 250, y: 1120, s: 0.95, mood: money ? "shock" : t > at("h_fifty") + 0.9 ? "starry" : "talk" }, k + "h")}
        {draw({ who: "agenty", x: 830, y: 1120, s: 0.95, flip: true, mood: money ? "starry" : t > at("h_fifty") + 0.9 ? "shock" : "smug", hop: money ? Math.abs(Math.sin(t * 9)) * 40 : 0 }, k + "a")}
      </g>;
      scene = <g>
        <defs>
          <pattern id="hatch2b" width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(-50)"><rect width={14} height={4} fill={SEP} /></pattern>
          <filter id="engF2" colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 1 0" />
            <feComponentTransfer><feFuncR type="discrete" tableValues="0.17 0.94 0.94 0.94" /><feFuncG type="discrete" tableValues="0.11 0.89 0.89 0.89" /><feFuncB type="discrete" tableValues="0.07 0.8 0.8 0.8" /></feComponentTransfer>
          </filter>
          <filter id="engMask2" colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values="-0.3 -0.59 -0.11 0 1  -0.3 -0.59 -0.11 0 1  -0.3 -0.59 -0.11 0 1  0 0 0 1 0" />
            <feComponentTransfer><feFuncR type="discrete" tableValues="0 0 1 1" /><feFuncG type="discrete" tableValues="0 0 1 1" /><feFuncB type="discrete" tableValues="0 0 1 1" /></feComponentTransfer>
          </filter>
          <mask id="engM2"><g filter="url(#engMask2)">{subject("m")}</g></mask>
          <clipPath id="engCut2"><rect x={0} y={0} width={1080} height={480 + cut * 1100} /></clipPath>
        </defs>
        <rect width={1080} height={1920} fill={PAPER} />
        <rect width={1080} height={1920} fill="url(#hatch2b)" opacity={0.06} />
        <rect x={70} y={460} width={940} height={1020} fill="none" stroke={SEP} strokeWidth={4} />
        <rect x={84} y={474} width={912} height={992} fill="none" stroke={SEP} strokeWidth={1.5} />
        <g clipPath="url(#engCut2)">
          <g transform={camAt(t, [[5.0, 540, 1000, 1.0], [at("h_fifty") + 0.1, 360, 1050, 1.18], [at("a_million") - 0.05, 720, 1050, 1.18]])}>
            <path d="M120 760 H960 M120 772 H960" stroke={SEP} strokeWidth={4} />
            {[200, 330, 820].map((x, i) => <path key={i} d={`M${x - 40} 760 q40 -110 80 0 Z`} fill="none" stroke={SEP} strokeWidth={4} />)}
            <path d="M560 520 V640 M530 640 h60 l-12 60 h-36 Z" fill="none" stroke={SEP} strokeWidth={4} />
            <g filter="url(#engF2)">{subject("a")}</g>
            <g mask="url(#engM2)"><rect width={1080} height={1920} fill="url(#hatch2b)" /></g>
            <g opacity={wash * 0.38} style={{ mixBlendMode: "multiply" }}>{subject("w")}</g>
            {money && Array.from({ length: 8 }).map((_, i) => { const a = ((t - at("a_million")) * 1.2 + i / 8) % 1; return <text key={i} x={830 + Math.sin(i * 2 + a * 6) * 150} y={980 - a * 420} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={70} fill="#2f7d32" stroke={SEP} strokeWidth={3} opacity={1 - a}>$</text>; })}
          </g>
        </g>
        {cut < 1 && <g transform={`translate(${540 + Math.sin(sa * 30) * 380},${480 + cut * 1100})`}><path d="M0 0 L60 -90 L80 -78 L14 6 Z" fill="#b08a4a" stroke={SEP} strokeWidth={4} /><path d="M-40 4 H40" stroke={SEP} strokeWidth={3} /></g>}
      </g>;
      over = <g>
        <text x={540} y={300} textAnchor="middle" fontFamily="Georgia, 'Times New Roman', serif" fontSize={64} letterSpacing={8} fill={SEP}>PLATE I. — LONDON, 1892.</text>
        <text x={540} y={370} textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize={46} fill={SEP}>The Original Bowl.</text>
        <text x={110} y={1455} fontFamily="Georgia, serif" fontStyle="italic" fontSize={24} fill={SEP}>ZAM del.</text>
        <text x={970} y={1455} textAnchor="end" fontFamily="Georgia, serif" fontStyle="italic" fontSize={24} fill={SEP}>source: NHL.com</text>
        {t >= at("h_fifty") + 0.2 && <g transform={`translate(540,600) scale(${pop(t - at("h_fifty") - 0.2)})`}>
          <circle r={118} fill={PAPER} stroke={SEP} strokeWidth={6} /><circle r={104} fill="none" stroke={SEP} strokeWidth={2} />
          <text y={-14} textAnchor="middle" fontFamily="Georgia, serif" fontSize={42} fill={SEP}>10 guineas</text>
          <text y={42} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={54} fill="#9a3b1c">≈ $50</text></g>}
      </g>;
    } else if (S.st === "news") {
      const spin = clamp(sa / 0.5);
      const shrink = clamp((sa - 0.75) / 0.3);
      const crash = 12.15;
      const dk = clamp((t - at("z_ice") + 0.2) / (crash - at("z_ice") + 0.2));
      const zx = 140 + dk * 760, zy = 1250 - Math.sin(dk * Math.PI * 2) * 70;
      const crashed = t >= crash;
      const pk = clamp((t - 11.1) / 1.0), pxx = -200 + 620 * ease(pk, 0);
      scene = <g>
        <g filter="url(#retroInk)">
          <rect width={1080} height={1920} fill="#cdd6db" />
          <rect y={0} width={1080} height={900} fill="#6f7c88" />
          {Array.from({ length: 30 }).map((_, i) => <circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 3) * 800} r={2 + rnd(i) * 3} fill="#fff" />)}
          {[[80, 520, 160, 380], [260, 600, 120, 300], [420, 460, 220, 440], [700, 560, 140, 340], [860, 500, 180, 400]].map(([x, y, w, h], i) => <g key={i}><rect x={x} y={y} width={w} height={h} fill="#3b434c" />{Array.from({ length: 6 }).map((_, k) => <rect key={k} x={x + 20 + (k % 2) * (w / 2)} y={y + 30 + Math.floor(k / 2) * 80} width={26} height={40} fill={(i + k) % 3 ? "#e8e2c8" : "#3b434c"} />)}</g>)}
          <path d="M0 900 Q540 860 1080 900 V1100 H0 Z" fill="#f4f6f7" />
          <rect y={1060} width={1080} height={440} fill="#dfe8ee" />
          {/* drift tracks */}
          <path d={`M140 1400 ${Array.from({ length: 20 }).map((_, i) => { const k = (i / 19) * dk; return `L${140 + k * 760} ${1400 - Math.sin(k * Math.PI * 2) * 70}`; }).join(" ")}`} stroke="#9aa9b5" strokeWidth={10} fill="none" />
          {/* snowbank on the right */}
          <path d="M820 1500 Q900 1240 1080 1260 V1500 Z" fill="#fff" stroke="#9aa9b5" strokeWidth={6} />
          <path d="M0 1500 Q540 1460 1080 1500 V1920 H0 Z" fill="#f4f6f7" />
          {!crashed && <g transform={`translate(${Math.min(980, zx + 160)},${zy + 30 - Math.abs(Math.sin(dk * 12)) * 20}) rotate(${dk * 720}) scale(0.38)`}><Cup t={tq} /></g>}
          {crashed && <g transform="translate(960,1150) rotate(-30) scale(0.38)"><Cup t={tq} /></g>}
          {!crashed && Array.from({ length: 8 }).map((_, i) => { const a = (tq * 2.4 + i / 8) % 1; return <circle key={i} cx={zx - 120 - a * 260} cy={zy + 120 - a * 80} r={30 + a * 60} fill="#fff" opacity={(1 - a) * 0.9} />; })}
          {draw({ who: "zam", x: crashed ? 890 : zx, y: crashed ? 1300 : zy, s: 1.05, mood: crashed ? "dizzy" : t > 11.3 ? "shock" : "laugh", rot: crashed ? 24 : -22 + Math.sin(dk * Math.PI * 4) * 22, flip: false })}
          {t > 11.0 && draw({ who: "pucky", x: pxx, y: 1330, s: 0.85, mood: "scared", skate: true, speed: pk < 1 ? 1 : 0, rot: pk < 1 ? 14 : 0, spray: t - 12.1 })}
          <Snow x={960} y={1260} age={t - crash} n={22} />
        </g>
      </g>;
      const pkk = spin < 1 ? ease(spin, 1.2) : 1;
      over = <g>
        <g transform={`translate(540,${interpolate(shrink, [0, 1], [900, 560])}) rotate(${(1 - spin) * 720 + shrink * -4}) scale(${pkk * interpolate(shrink, [0, 1], [1.0, 0.5])})`} filter="url(#retroInk)">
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
        <Big x={560} y={1050} text="VROOOM!" size={100} fill="#efe4cc" stroke="#1f1810" rot={-6} sc={t > at("z_ice") + 0.6 && t < 11.2 ? pop(t - at("z_ice") - 0.6) : 0} />
        <Big x={760} y={1080} text="KLONK!" size={140} fill="#efe4cc" stroke="#1f1810" rot={8} sc={crashed && t < crash + 0.8 ? pop(t - crash) : 0} />
      </g>;
    } else if (S.st === "comic") {
      const PZ: [number, number, number][] = [[540, 560, 1.3], [400, 1080, 1.45], [835, 1120, 1.75], [540, 960, 1.0]];
      const T0 = [13.0, 13.35, 14.95, 17.05];
      const ph = T0.reduce((k, v, i) => (t >= v ? i : k), 0);
      const k = clamp((t - T0[ph]) / 0.2);
      const [px, py, pz] = ph === 0 ? PZ[0] : PZ[ph - 1];
      const [cx0, cy0, z0] = PZ[ph];
      const cz = pz + (z0 - pz) * ease(k, 0), cx = px + (cx0 - px) * ease(k, 0), cy = py + (cy0 - py) * ease(k, 0);
      const ccx = Math.min(Math.max(cx, 540 / cz), 1080 - 540 / cz), ccy = Math.min(Math.max(cy, 960 / cz), 1920 - 960 / cz);
      const flat = t > 13.1;
      const jack = t > at("c_there") + 0.3 ? Math.abs(Math.sin((t - at("c_there")) * 10)) : 0;
      scene = <g transform={`translate(${540 - ccx * cz},${960 - ccy * cz}) scale(${cz})`}>
        <defs>
          <pattern id="benday2" width={16} height={16} patternUnits="userSpaceOnUse"><circle cx={8} cy={8} r={4} fill="#1f4fbf" opacity={0.35} /></pattern>
          <pattern id="bendayR2" width={18} height={18} patternUnits="userSpaceOnUse"><circle cx={9} cy={9} r={5} fill="#e63946" opacity={0.4} /></pattern>
          <clipPath id="pA2"><rect x={60} y={240} width={960} height={560} /></clipPath>
          <clipPath id="pB2"><rect x={60} y={830} width={560} height={660} /></clipPath>
          <clipPath id="pC2"><rect x={650} y={830} width={370} height={660} /></clipPath>
        </defs>
        <rect width={1080} height={1920} fill="#fff8e7" />
        <g clipPath="url(#pA2)">
          <rect x={60} y={240} width={960} height={560} fill="#ffd23f" /><rect x={60} y={240} width={960} height={560} fill="url(#bendayR2)" />
          <rect x={60} y={660} width={960} height={140} fill="#e9eef5" />
          <g transform={`translate(540,640) rotate(${flat ? -4 : 0})`}>
            <rect x={-300} y={-150} width={600} height={130} rx={30} fill="#2f6bd8" stroke={INK} strokeWidth={10} />
            <path d="M-200 -150 L-150 -260 H120 L170 -150 Z" fill="#2f6bd8" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
            <rect x={-140} y={-245} width={120} height={85} fill="#cfe9ff" stroke={INK} strokeWidth={7} /><rect x={0} y={-245} width={120} height={85} fill="#cfe9ff" stroke={INK} strokeWidth={7} />
            {[-90, 50].map((x, i) => <circle key={i} cx={x + 10} cy={-205} r={30} fill="#1d1d26" />)}
            <g transform="translate(-30,-300) scale(0.32)"><Cup t={tq} /></g>
            <circle cx={-190} cy={0} r={72} fill="#1d1d26" stroke={INK} strokeWidth={8} /><circle cx={-190} cy={0} r={28} fill="#c9ced6" />
            <ellipse cx={200} cy={30} rx={92} ry={flat ? 40 : 72} fill="#1d1d26" stroke={INK} strokeWidth={8} /><ellipse cx={200} cy={30} rx={28} ry={flat ? 14 : 28} fill="#c9ced6" />
          </g>
        </g>
        <rect x={60} y={240} width={960} height={560} fill="none" stroke={INK} strokeWidth={10} />
        <g clipPath="url(#pB2)">
          <rect x={60} y={830} width={560} height={660} fill="#7cc8ff" /><rect x={60} y={830} width={560} height={660} fill="url(#benday2)" />
          {draw({ who: "biscuit", x: 340, y: 1180, s: 1.05, mood: t > at("c_there") ? "grumpy" : "tired" })}
        </g>
        <rect x={60} y={830} width={560} height={660} fill="none" stroke={INK} strokeWidth={10} />
        <g clipPath="url(#pC2)">
          <rect x={650} y={830} width={370} height={660} fill="#1c2a5a" />
          {Array.from({ length: 22 }).map((_, i) => <circle key={i} cx={660 + rnd(i) * 360} cy={840 + ((rnd(i + 5) * 640 + tq * 90) % 640)} r={4 + rnd(i) * 4} fill="#fff" />)}
          <path d="M650 1330 Q835 1290 1020 1330 V1490 H650 Z" fill="#fff" stroke={INK} strokeWidth={6} />
          <g transform="translate(940,1340) scale(0.3)"><Cup t={tq} /></g>
          <g transform="translate(700,1300)"><Octo t={tq} s={0.28} /></g>
          {/* car jack */}
          <g transform={`translate(760,${1330 - jack * 12})`}><path d="M-40 0 L0 -50 L40 0 M-40 -50 L0 0 L40 -50" stroke="#c9ced6" strokeWidth={10} strokeLinecap="round" fill="none" /><rect x={-50} y={-62} width={100} height={14} fill="#e63946" stroke={INK} strokeWidth={4} /></g>
          {draw({ who: "clubby", x: 850, y: 1130, s: 0.62, mood: t > at("c_there") + 0.6 ? "proud" : "talk", hop: jack * 20 })}
        </g>
        <rect x={650} y={830} width={370} height={660} fill="none" stroke={INK} strokeWidth={10} />
        <rect x={80} y={258} width={420} height={70} fill="#fff8e7" stroke={INK} strokeWidth={6} />
        <text x={290} y={308} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={40} fill={INK}>MONTREAL, 1924…</text>
        <rect x={668} y={848} width={334} height={60} fill="#fff8e7" stroke={INK} strokeWidth={5} />
        <text x={835} y={889} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={26} fill={INK}>LEFT BY THE ROAD!</text>
        {flat && <g transform={`translate(740,430) scale(${pop(t - 13.1)})`}><Burst x={0} y={0} r={170} fill="#fff" rot={-6} /><Big x={0} y={22} text="PSSSHHH!" size={66} fill="#e63946" sw={8} rot={-6} /></g>}
      </g>;
      over = ph === 3 ? <text x={540} y={1530} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={28} fill={INK}>source: NHL.com</text> : null;
    } else if (S.st === "pop") {
      const CELL: { bg: string; hue: number; x: number; y: number }[] = [
        { bg: "#ff3fa4", hue: 0, x: 40, y: 230 }, { bg: "#ffd23f", hue: 120, x: 550, y: 230 },
        { bg: "#3ad7ff", hue: 220, x: 40, y: 770 }, { bg: "#7cdc5a", hue: 300, x: 550, y: 770 },
      ];
      const stamp = 17.75;
      const sw = at("c_fancy") - 0.05; // cells flip from Pucky to Clubby
      const dots = sa < 0.35 ? Math.sin(Math.PI * sa / 0.35) : 0;
      scene = <g>
        <defs>
          <pattern id="popDots2" width={22} height={22} patternUnits="userSpaceOnUse"><circle cx={11} cy={11} r={5.5} fill="#e63946" /></pattern>
          <pattern id="popDotsK2" width={18} height={18} patternUnits="userSpaceOnUse"><circle cx={9} cy={9} r={3.5} fill={INK} opacity={0.25} /></pattern>
          {CELL.map((c, i) => <filter key={i} id={`hue2${i}`}><feColorMatrix type="hueRotate" values={String(c.hue)} /><feColorMatrix type="saturate" values="1.6" /></filter>)}
          {CELL.map((c, i) => <clipPath key={i} id={`cell2${i}`}><rect x={c.x} y={c.y} width={490} height={520} /></clipPath>)}
        </defs>
        <rect width={1080} height={1920} fill="#fff3a8" /><rect width={1080} height={1920} fill="url(#popDots2)" opacity={0.6} />
        {CELL.map((c, i) => {
          const fl = t - sw - i * 0.06; // staggered 3D flip
          const sx = fl > -0.12 && fl < 0.12 ? Math.max(0.04, Math.abs(fl) / 0.12) : 1;
          const who: Who = fl >= 0 ? "clubby" : "pucky";
          return <g key={i} clipPath={`url(#cell2${i})`}>
            <rect x={c.x} y={c.y} width={490} height={520} fill={c.bg} /><rect x={c.x} y={c.y} width={490} height={520} fill="url(#popDotsK2)" />
            <g filter={`url(#hue2${i})`} transform={`translate(${i % 2 ? 6 : -6},${i % 2 ? -3 : 3})`}>{draw({ who, x: c.x + 245, y: c.y + (who === "clubby" ? 280 : 250), s: who === "clubby" ? 0.72 : 0.82, mood: who === "clubby" ? (i % 2 ? "wink" : "smug") : t > 18.4 ? "angry" : "shock", rot: (i % 2 ? 4 : -4), sx }, `pk${i}`)}</g>
          </g>;
        })}
        {CELL.map((c, i) => <rect key={i} x={c.x} y={c.y} width={490} height={520} fill="none" stroke={INK} strokeWidth={10} />)}
      </g>;
      const sk = pop(t - stamp, 2.6);
      const qPulse = 1 + Math.sin(t * 14) * 0.08;
      const fancy = t >= at("c_fancy") + 0.9;
      over = <g>
        {t >= stamp && <g transform={`translate(540,1395) rotate(-4) scale(${sk * 0.9})`}>
          <rect x={-500} y={-110} width={1000} height={220} rx={20} fill="#dfe5ec" stroke={INK} strokeWidth={12} />
          <rect x={-480} y={-90} width={960} height={180} rx={12} fill="none" stroke="#8d97a8" strokeWidth={4} />
          <text x={0} y={36} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={900} fontSize={100} letterSpacing={4} fill="#4b5563">{fancy ? "BOSTON BRUINS" : "BQSTQN BRUINS"}</text>
          {[-318, -72].map((x, i) => t > 18.4 && <ellipse key={i} cx={x} cy={0} rx={54 * qPulse} ry={68 * qPulse} fill="none" stroke={fancy ? "#2f9e44" : "#e63946"} strokeWidth={12} />)}
        </g>}
        {t >= stamp + 0.3 && <g transform={`translate(700,1490) scale(${pop(t - stamp - 0.3)})`}><rect x={-330} y={-30} width={660} height={56} rx={12} fill="#fff" stroke={INK} strokeWidth={6} /><text y={10} fontSize={30} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fill={INK}>1971–72 · source: Hockey Hall of Fame</text></g>}
        {dots > 0 && <g>{Array.from({ length: 12 }).map((_, r) => Array.from({ length: 7 }).map((__, c) => <circle key={`${r}-${c}`} cx={c * 170 + (r % 2) * 85} cy={r * 170} r={dots * 125} fill="#e63946" />))}</g>}
      </g>;
    } else if (S.st === "anime") {
      const splash = 22.6;
      const close = t >= at("z_rock") - 0.05;
      const glitch = sa < 0.18;
      scene = <g transform={glitch ? `translate(${(rnd(ffr) - 0.5) * 60},0)` : undefined}>
        <defs>
          <linearGradient id="anSky2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2b0f5e" /><stop offset="0.45" stopColor="#c2368f" /><stop offset="0.75" stopColor="#ff8a3d" /><stop offset="1" stopColor="#ffd56b" /></linearGradient>
          <linearGradient id="anSun2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff27a" /><stop offset="1" stopColor="#ff4f8b" /></linearGradient>
          <filter id="celF2" colorInterpolationFilters="sRGB">
            <feComponentTransfer><feFuncR type="discrete" tableValues="0.05 0.35 0.7 1" /><feFuncG type="discrete" tableValues="0.05 0.35 0.7 1" /><feFuncB type="discrete" tableValues="0.1 0.4 0.75 1" /></feComponentTransfer>
            <feColorMatrix type="saturate" values="1.35" result="cel" />
            <feMorphology in="SourceAlpha" operator="dilate" radius={5} result="d" /><feFlood floodColor="#ff4fd8" /><feComposite in2="d" operator="in" result="rim" />
            <feGaussianBlur in="rim" stdDeviation={6} result="rimG" />
            <feMerge><feMergeNode in="rimG" /><feMergeNode in="cel" /></feMerge>
          </filter>
        </defs>
        {!close ? <g>
          <rect width={1080} height={1920} fill="url(#anSky2)" />
          <circle cx={540} cy={760} r={300} fill="url(#anSun2)" />
          {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={200} y={800 + i * 42} width={680} height={8 + i * 4} fill="#c2368f" />)}
          {[[120, 1100, 1], [960, 1060, -1]].map(([x, y, f], i) => <g key={i} transform={`translate(${x},${y}) scale(${f},1)`}><path d="M0 0 q20 -300 60 -560" stroke="#1a0a2e" strokeWidth={30} fill="none" />{[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M60 -560 q${-160 + k * 80} ${-40 + Math.abs(k - 2) * 40} ${-220 + k * 110} ${80 + Math.abs(k - 2) * 50}`} stroke="#1a0a2e" strokeWidth={26} fill="none" strokeLinecap="round" />)}</g>)}
          <path d="M0 1100 H1080 V1920 H0 Z" fill="#1a0a2e" />
          {Array.from({ length: 14 }).map((_, i) => { const z = i + 1 - ((t * 3) % 1); const y = 1100 + 820 / z; return y < 1925 ? <path key={i} d={`M0 ${y} H1080`} stroke="#ff4fd8" strokeWidth={Math.max(1.5, 8 / z)} opacity={Math.min(1, 2.5 / z)} /> : null; })}
          {Array.from({ length: 21 }).map((_, i) => <path key={`v${i}`} d={`M540 1100 L${540 + (i - 10) * 260} 1920`} stroke="#ff4fd8" strokeWidth={3} opacity={0.8} />)}
          <path d="M140 1180 H940 L1040 1520 H40 Z" fill="#20d0ff" stroke="#fff" strokeWidth={8} />
          {Array.from({ length: 5 }).map((_, i) => <path key={i} d={`M${200 + i * 160} ${1260 + (i % 2) * 120} q40 -12 80 0`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.8} />)}
          {t < splash ? <g transform={`translate(600,${interpolate(t, [21.0, splash], [560, 1300])}) rotate(${(t - 21) * 200}) scale(0.5)`}><SpinCup t={tq} spin={t * 9} /></g>
            : <g>{Array.from({ length: 14 }).map((_, i) => { const a = (i / 14) * Math.PI, g = clamp((t - splash) / 0.5); return <circle key={i} cx={600 + Math.cos(a) * 260 * g * (i % 2 ? 1 : 0.6)} cy={1330 - Math.sin(a) * 340 * g + 500 * g * g} r={26 - g * 10} fill="#dff6ff" stroke="#fff" strokeWidth={4} />; })}
              <g transform="translate(600,1330)"><Bubbles a={(t - splash) * 1.2} /></g></g>}
          <g filter="url(#celF2)">{draw({ who: "helmy", x: 230, y: 1360, s: 0.95, mood: t >= splash ? "shock" : "wow", hop: t >= splash ? Math.abs(Math.sin(t * 10)) * 30 : 0 })}</g>
        </g> : <g>
          <rect width={1080} height={1920} fill="#1a0a2e" />
          {Array.from({ length: 48 }).map((_, i) => { const a = (i / 48) * Math.PI * 2 + rnd(i + ffr) * 0.05, r0 = 360 + rnd(i * 3 + ffr) * 200; return <path key={i} d={`M${540 + Math.cos(a) * r0} ${1000 + Math.sin(a) * r0} L${540 + Math.cos(a) * 1600} ${1000 + Math.sin(a) * 1600}`} stroke={i % 3 ? "#ff4fd8" : "#3ad7ff"} strokeWidth={4 + rnd(i) * 10} opacity={0.75} />; })}
          <g filter="url(#celF2)">{draw({ who: "zam", x: 540, y: 1000, s: 1.45, mood: t > at("z_rock") + 0.7 ? "smug" : "talk" })}</g>
        </g>}
      </g>;
      over = <g>
        {t < splash + 0.05 && <g transform={`translate(540,440) scale(${pop(sa - 0.1)})`}><rect x={-420} y={-90} width={840} height={180} rx={20} fill="#1a0a2e" stroke="#3ad7ff" strokeWidth={8} /><Big x={0} y={30} text="DOES IT FLOAT?" size={96} fill="#ffd23f" stroke="#ff4fd8" sw={8} /></g>}
        {t >= splash && t < at("z_rock") && <Big x={600} y={1050} text="SPLOOSH!" size={140} fill="#fff" stroke="#2b0f5e" rot={-6} sc={pop(t - splash)} />}
        {close && t > at("z_rock") + 0.05 && <g transform={`translate(540,440) scale(${pop(t - at("z_rock") - 0.05)})`}><rect x={-390} y={-70} width={780} height={130} rx={18} fill="#ffd23f" stroke={INK} strokeWidth={8} /><text y={22} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={54} fill={INK}>IT SANK! · source: NHL.com</text></g>}
        {Array.from({ length: 160 }).map((_, i) => <rect key={i} x={0} y={i * 12} width={1080} height={3} fill="#000" opacity={0.18} />)}
        {(() => { const y = ((t * 520) % 2300) - 200; return <g opacity={0.55}>{Array.from({ length: 10 }).map((_, i) => <rect key={i} x={rnd(i + ffr) * 200 - 100} y={y + i * 9} width={1200} height={4 + rnd(i * 5 + ffr) * 6} fill="#fff" opacity={rnd(i + ffr * 3) * 0.5} />)}</g>; })()}
        {glitch && Array.from({ length: 14 }).map((_, i) => <rect key={i} x={0} y={rnd(i + ffr) * 1920} width={1080} height={10 + rnd(i * 7 + ffr) * 60} fill={i % 2 ? "#3ad7ff" : "#ff4fd8"} opacity={0.45} />)}
        <text x={60} y={300} fontFamily="'Courier New', monospace" fontWeight={700} fontSize={44} fill="#fff" stroke="#000" strokeWidth={3} paintOrder="stroke">▶ PLAY   SP</text>
        <text x={60} y={352} fontFamily="'Courier New', monospace" fontWeight={700} fontSize={36} fill="#fff" stroke="#000" strokeWidth={3} paintOrder="stroke">EARLY '90s · POOL PARTY</text>
      </g>;
    } else {
      const ta = t - 25.0;
      const oops = t >= at("z_oops");
      const angry = t >= at("a_where");
      const octo = t >= at("z_oops") + 0.5;
      const stomp = angry && !oops ? Math.abs(Math.sin((t - at("a_where")) * 9)) : 0;
      scene = <g transform={camAt(t, [[25.0, 540, 1100, 1.0], [at("a_where") - 0.05, 330, 1250, 1.3], [at("z_oops") - 0.1, 760, 1260, 1.35], [at("z_oops") + 0.45, 540, 1100, 1.0]])}>
        <NeonArena t={tq} spot={angry && !oops ? 300 : oops ? 780 : 540 + Math.sin(t * 2) * 120} />
        <rect x={430} y={1240} width={220} height={150} rx={14} fill="#3a2a6e" stroke={INK} strokeWidth={8} />
        {!oops && <g transform={`translate(540,${1240 - Math.sin(t * 3) * 14}) scale(0.5)`}><SpinCup t={tq} spin={t * 5} /></g>}
        {oops && <Big x={540} y={1210} text="?" size={140} fill="#ffd23f" sc={pop(t - at("z_oops"))} />}
        {draw({ who: "helmy", x: 150, y: 1150, s: 0.6, mood: oops ? "shock" : angry ? "scared" : "laugh", hop: !angry ? Math.abs(Math.sin(t * 7)) * 30 : 0 })}
        {draw({ who: "pucky", x: 360, y: 1130, s: 0.6, mood: oops ? "shock" : angry ? "sweat" : "laugh", hop: !angry ? Math.abs(Math.sin(t * 7 + 2)) * 30 : 0 })}
        {draw({ who: "biscuit", x: 940, y: 1150, s: 0.6, mood: oops ? "grumpy" : "laugh", hop: !angry ? Math.abs(Math.sin(t * 7 + 1)) * 30 : 0 })}
        {octo && <g transform={`translate(720,${1060 - pop(t - at("z_oops") - 0.5) * 60})`}><g transform={`translate(-20,-80) rotate(${Math.sin(t * 6) * 10}) scale(0.34)`}><Cup t={tq} /></g><Octo t={tq} s={0.8} /></g>}
        {draw({ who: "agenty", x: 300, y: 1420, s: 0.95, mood: angry ? "angry" : "laugh", hop: stomp * 30 + (!angry ? Math.abs(Math.sin(t * 7 + 4)) * 40 : 0), rot: stomp * 6 })}
        {draw({ who: "zam", x: 780, y: 1420, s: 1.0, mood: oops ? "sweat" : angry ? "scared" : "laugh", hop: !angry ? Math.abs(Math.sin(t * 7 + 3)) * 50 : 0 })}
        <Bokeh t={t} seed={11} c={["#ff3fa4", "#3ad7ff", "#ffd23f", "#7cdc5a"]} />
      </g>;
      const C = ["#e63946", "#f5b700", "#3ad7ff", "#7cdc5a", "#ff7ac8"];
      over = <g>
        {ta < 1.6 && <g opacity={ta < 1.2 ? 1 : 1 - (ta - 1.2) / 0.4}>{Array.from({ length: 16 }).map((_, i) => { const a = i * 0.3927 + ta; return <path key={i} d={`M540 520 L${540 + Math.cos(a) * 1500} ${520 + Math.sin(a) * 1500} L${540 + Math.cos(a + 0.16) * 1500} ${520 + Math.sin(a + 0.16) * 1500} Z`} fill={C[i % 5]} opacity={0.25} />; })}</g>}
        <g transform={`translate(540,${interpolate(ta, [0, 0.25], [-300, 0], { extrapolateRight: "clamp" })}) rotate(${-3 + Math.sin(t * 3) * 1.5})`}>
          <Extrude x={0} y={380} text="ZAM LOST THE" size={90} fill="#fff" side="#7a2d8f" depth={10} />
          <Extrude x={0} y={530} text="STANLEY CUP!" size={136} fill="#ffd23f" side="#c2368f" depth={18} sc={1 + Math.sin(t * 6) * 0.02} />
          {(() => { const swp = ((t - 25.1) * 1.1) % 2.2 - 0.6; return <g opacity={0.9}><ellipse cx={swp * 700} cy={480} rx={60} ry={220} fill="#fff" opacity={0.25} transform={`rotate(20 ${swp * 700} 480)`} /><circle cx={swp * 700} cy={470} r={22} fill="#fff" /><path d={`M${swp * 700 - 140} 470 H${swp * 700 + 140} M${swp * 700} 360 V580`} stroke="#fff" strokeWidth={4} opacity={0.8} /></g>; })()}
        </g>
        {ta < 2.2 && Array.from({ length: 40 }).map((_, i) => { const a = i * 2.4, sp = 300 + rnd(i) * 600, g = Math.min(ta, 2.2); const x = 540 + Math.cos(a) * sp * g, y = 520 + Math.sin(a) * sp * g * 0.7 + 400 * g * g; return <rect key={i} x={x} y={y} width={18} height={30} fill={C[i % 5]} stroke={INK} strokeWidth={3} transform={`rotate(${ta * 400 + i * 30} ${x} ${y})`} />; })}
        {angry && !oops && <Big x={300} y={1120} text="STOMP!" size={90} fill="#ff5f5f" rot={-8} sc={pop(t - at("a_where"))} />}
        {t >= at("z_oops") - 0.05 && t < at("z_oops") + 0.6 && <Big x={540} y={1150} text="ZOING!" size={110} fill="#3ad7ff" rot={-8} sc={pop(t - at("z_oops") + 0.05)} />}
        {t >= 28.8 && <Big x={600} y={1560} text="THE OCTOPUS?!" size={64} fill="#ff7ab6" sw={12} rot={-5} sc={pop(t - 28.8)} />}
        {t >= 28.5 && <g transform={`translate(540,760) scale(${pop(t - 28.5)})`}><rect x={-400} y={-70} width={800} height={180} rx={24} fill="#1a0f3a" stroke="#3ad7ff" strokeWidth={8} />
          <text y={0} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={70} fill="#fff">FOLLOW FOR MORE!</text>
          <text y={70} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={44} fill="#ffd23f">DID YOU FIND THE OCTOPUS?</text></g>}
      </g>;
    }
    return { scene, over };
  };

  // ---------- 2.5D station cameras + 3D transitions ----------
  const TABLE: Partial<Record<St, string>> = { engrave: "#5a3b22", comic: "#3b2a4a", pop: "#e9e2d0" };
  const cam3d = (st: St, a: number): string => {
    switch (st) {
      case "arena": return `rotateX(${5 - a * 1.6}deg) rotateY(${-7 + a * 3.5}deg) translateZ(${a * 40}px) scale(1.14)`;
      case "scratch": return `rotateZ(${(rnd(ffr) - 0.5) * 1.2}deg) translateZ(${a * 120}px) scale(1.06)`;
      case "engrave": return `translateY(30px) rotateX(${14 - a * 3}deg) rotateZ(${-2 + a * 0.5}deg) scale(${0.9 + a * 0.012})`;
      case "news": return `rotateY(${3 - a * 1.5}deg) translateZ(${a * 30}px) scale(1.08)`;
      case "comic": return `translateY(20px) rotateX(${14 - a * 3}deg) rotateZ(${-3 + a * 0.6}deg) scale(0.93)`;
      case "pop": return `rotateY(${Math.sin(a * 1.6) * 12}deg) rotateX(4deg) scale(${0.9 + a * 0.02})`;
      case "anime": return `rotateX(${a * 2}deg) translateZ(${a * 60}px) scale(1.06)`;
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
    else if (tt === "page") { outStyle = { transformOrigin: "0% 50%", transform: `rotateY(${-150 * kk}deg)` }; inStyle = { filter: `brightness(${0.5 + 0.5 * kk})` }; }
    else if (tt === "tunnel") { outStyle = { transform: `translateZ(${kk * 1300}px)`, opacity: 1 - kk }; inStyle = { transform: `translateZ(${-1500 * (1 - kk)}px) rotateZ(${(1 - kk) * 40}deg)` }; }
    else { outStyle = { transform: `scale(${1 + kk * 0.8})`, opacity: 1 - kk }; inStyle = { transform: `scale(${1.3 - 0.3 * kk})` }; }
  }
  const tunnelK = (() => { for (const i of [1, 7]) { const d = t - ST[i].from; if (d > -0.3 && d < 0.5) return d < 0 ? (d + 0.3) / 0.3 : 1 - d / 0.5; } return 0; })();
  const face = (i: number, style: React.CSSProperties) => {
    const St0 = ST[i];
    const a = t - St0.from;
    const { scene, over } = build(St0, a);
    return <div key={`f${i}`} style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", background: TABLE[St0.st] ?? "#000", ...style }}>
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

  const chunk = CHUNKS.find((c, k) => t >= c[0].start - 0.04 && t < (CHUNKS[k + 1]?.[0].start ?? 99) - 0.04 && t <= c[c.length - 1].end + 0.4);
  const capFont = S.st === "engrave" ? { fontFamily: "Georgia, serif", color: "#2b1d12", WebkitTextStroke: "0px" } : {};
  const musicVol = (f: number) => { const x = f / FPS; return x > segEnd("a_where") + 0.05 && x < at("z_oops") + 0.45 ? 0 : spk ? 0.42 : 0.8; };
  const SFX: [string, number, number, number?][] = [
    ["sfx/scrape.wav", 0.5, 0.55], ["sfx/splash.wav", 0.15, 0.45], ["sfx/scrape.wav", 2.4, 0.45],
    ["sfx/scrape.wav", 0.5, 0.3, 90],
    ["sfx/scratch.wav", 3.75, 0.55], ["sfx/film_crackle.wav", 3.75, 0.3],
    ["sfx/scrape.wav", 5.0, 0.3], ["sfx/chime.wav", at("h_fifty") + 0.2, 0.45], ["brand/ding.wav", at("a_million") + 0.4, 0.45],
    ["sfx/horn.wav", 9.0, 0.35], ["sfx/film_crackle.wav", 9.0, 0.3], ["sfx/honk.wav", at("z_ice") + 0.6, 0.35], ["sfx/scrape.wav", at("z_ice") + 0.4, 0.4],
    ["brand/impact.wav", 12.15, 0.7], ["sfx/boing.wav", 12.3, 0.4],
    ["sfx/hiss.wav", 13.1, 0.55], ["brand/rimshot.wav", segEnd("b_tire") + 0.05, 0.35], ["sfx/scrape.wav", at("c_there") + 0.3, 0.3],
    ["pop.wav", 17.5, 0.45], ["brand/impact.wav", 17.75, 0.55], ["brand/ding.wav", 18.4, 0.4], ["sfx/boing.wav", at("c_fancy") - 0.05, 0.4], ["sfx/chime.wav", at("c_fancy") + 0.9, 0.4],
    ["sfx/vhs.wav", 21.0, 0.4], ["sfx/splash.wav", 22.6, 0.6], ["brand/rimshot.wav", segEnd("z_rock") + 0.05, 0.45],
    ["sfx/crowd.wav", 25.0, 0.35], ["brand/impact.wav", at("a_where"), 0.4], ["sfx/boing.wav", at("z_oops") + 0.5, 0.5], ["sfx/crowd.wav", at("z_oops") + 0.75, 0.4],
  ];

  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      {Object.keys(PLACE).map((id) => <Sequence key={id} from={Math.round(PLACE[id] * FPS)}><Audio src={staticFile("ep/pilot_cup_styles2.mp3")} startFrom={Math.max(0, Math.round((SRC[id][0] - 0.03) * FPS))} endAt={Math.round((SRC[id][1] + 0.1) * FPS)} /></Sequence>)}
      <Audio src={staticFile("music_pilot_styles2.mp3")} volume={musicVol} />
      {ST.slice(1).map((s) => <Sequence key={s.from} from={Math.round(s.from * FPS)} durationInFrames={30}><Audio src={staticFile("whoosh.wav")} volume={0.3} /></Sequence>)}
      {SFX.map(([f, s, v, d], i) => <Sequence key={`x${i}`} from={Math.round(s * FPS)} durationInFrames={d ?? 70}><Audio src={staticFile(f)} volume={v} /></Sequence>)}

      <div style={{ position: "absolute", inset: 0, perspective: 1500, perspectiveOrigin: "50% 45%" }}>
        {face(si, inStyle)}
        {inT && face(si - 1, outStyle)}
      </div>
      {tunnelK > 0 && <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><Vortex t={t} k={tunnelK} /></svg>}

      {chunk && <div style={{ position: "absolute", top: 1560, left: 60, right: 170, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, fontSize: 78, lineHeight: 1.1, color: "#fff", WebkitTextStroke: "14px #1a0f1f", paintOrder: "stroke fill", letterSpacing: 1, transform: `scale(${t - chunk[0].start < 0.08 ? 0.9 + (t - chunk[0].start) * 1.25 : 1})`, ...capFont }}>
        {chunk.map((w, k) => <span key={k} style={{ color: w.keyword ? (S.st === "engrave" ? "#9a3b1c" : "#ffd23f") : undefined }}>{(k ? " " : "") + w.display.replace(/^…/, "").toUpperCase()}</span>)}</div>}

      <div style={{ position: "absolute", top: 118, left: 40, display: "flex", gap: 8, fontFamily: KID_FONT, fontWeight: 700 }}>
        {ST.map((s, i) => <div key={i} style={{ width: 84, textAlign: "center", padding: "4px 0", borderRadius: 10, fontSize: i === si ? 30 : 22, background: i === si ? "#ffd23f" : i < si ? "#5a4a6a" : "#1a0f1f88", color: i === si ? "#1a0f1f" : "#fff", border: "3px solid #1a0f1f", transform: i === si ? `scale(${1 + 0.15 * Math.max(0, 1 - sa / 0.2)})` : undefined }}>{s.year}</div>)}
      </div>
      {STYLE_NAME[S.st] && <div style={{ position: "absolute", top: 178, left: 40, padding: "4px 14px", borderRadius: 8, background: "#000000aa", color: "#fff", fontFamily: KID_FONT, fontWeight: 700, fontSize: 26, letterSpacing: 3, opacity: sa < 0.15 ? sa / 0.15 : 1 }}>STYLE: {STYLE_NAME[S.st]}</div>}
      <div style={{ position: "absolute", top: 56, left: 40, padding: "6px 16px", border: "4px solid #fff", borderRadius: 12, fontFamily: KID_FONT, fontWeight: 700, fontSize: 30, color: "#fff", background: "#1a0f1fcc", letterSpacing: 2 }}>ZAM · LOST THE CUP · PILOT</div>
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: interpolate(t, [END - 0.12, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
    </AbsoluteFill>
  );
};
