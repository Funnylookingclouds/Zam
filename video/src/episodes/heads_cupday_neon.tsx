// ZAM Heads: Night Arena – "Cup Day" re-skin. Same VO/script as heads_cupday.tsx, but:
// neon night arena (spotlights follow the speaker, haze, sign-waving crowd), glam glitter + bursts, lens streaks,
// ~2x faster cutting with dutch angles + shakes, giant rubber mouths, spins/stretch on punchlines,
// facts on glowing LED boards / sepia TV, uppercase captions with cyan keywords.
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Bouncer, HEADS, HeadP, INK, KID_FONT, Mood, NeonRink, useKidFont, Who } from "../heads/Heads";
import { Watermark } from "../zam/Arena2";
import { Bowl, Bubbles, CHUNKS, CODE, CUP, Cup, ENVS, FPS, HEADS_CUPDAY_FRAMES, Milk, Octo, OUTRO, Pool, POS, T, WORDS, Zzz, clamp, ease, wIn } from "./heads_cupday";

export const HEADS_CUPDAY_NEON_FRAMES = HEADS_CUPDAY_FRAMES;
const DUR = HEADS_CUPDAY_FRAMES / FPS;
const W_DAY = wIn("p_day", "day"), W_MILK = wIn("b_milk", "milk"), W_NEVER = wIn("p_where", "never"), W_WAIT = T.wait;
const SIGNS = ["CUP OR BUST!", "FLOATIES\n4 LIFE", "I ♥ CEREAL", "WHERE'S\nTHE CUP?!", "BRING BACK\nOCTOPUS", "SIGN HERE →\nAGENTY", "ZAM NEEDS\nA NAP"];
const SPOTC: Record<Who, string> = { pucky: "#fff1c9", zam: "#bff4ff", helmy: "#c9fff4", biscuit: "#ffe7b8", clubby: "#ffd9b0", agenty: "#ffc9f2" };

type Shot = { from: number; who?: Who; at?: [number, number]; z: number; rot?: number; whip?: boolean };
const SHOTS: Shot[] = [
  { from: 0, at: [620, 1300], z: 1.45, rot: -4 },
  { from: W_DAY - 0.06, who: "pucky", z: 1.95, rot: 5 },
  { from: T.swim - 0.05, who: "zam", z: 1.75, rot: -6, whip: true },
  { from: T.sankLine - 0.05, who: "helmy", z: 1.6, whip: true },
  { from: T.sankLine + 1.15, who: "helmy", z: 2.05, rot: 6 },
  { from: T.sank - 0.08, at: [CUP.x, CUP.y - 60], z: 1.6, rot: -3, whip: true },
  { from: T.floatLine - 0.05, who: "zam", z: 1.85, rot: -8, whip: true },
  { from: T.floaties - 0.05, at: [650, 1110], z: 1.45, rot: 4 },
  { from: T.cereal - 0.05, who: "pucky", z: 1.75, rot: 6, whip: true },
  { from: T.cereal + 0.55, at: [CUP.x - 40, CUP.y - 120], z: 1.7, rot: -5 },
  { from: T.milk - 0.05, who: "biscuit", z: 1.65, whip: true },
  { from: W_MILK - 0.06, who: "biscuit", z: 2.1, rot: -6 },
  { from: T.selfie - 0.05, who: "agenty", z: 1.6, rot: 7, whip: true },
  { from: T.selfie + 0.85, who: "agenty", z: 2.0, rot: -7 },
  { from: T.bowl - 0.05, who: "clubby", z: 1.7, whip: true },
  { from: T.bowl + 1.25, who: "clubby", z: 2.1, rot: 5 },
  { from: T.perfect - 0.05, who: "pucky", z: 1.6, rot: -3, whip: true },
  { from: T.perfect + 0.35, who: "pucky", z: 2.0, rot: -7 },
  { from: T.baby - 0.05, who: "helmy", z: 1.6, rot: -4, whip: true },
  { from: T.baby + 1.1, who: "pucky", z: 1.95, rot: 8, whip: true },
  { from: T.own - 0.05, who: "pucky", z: 1.75, rot: -4 },
  { from: T.lose - 0.05, who: "biscuit", z: 1.65, whip: true },
  { from: T.lose + 1.1, who: "biscuit", z: 2.05, rot: 6 },
  { from: T.where - 0.05, who: "pucky", z: 1.6, rot: 0, whip: true },
  { from: W_WAIT - 0.05, who: "pucky", z: 2.15, rot: -10 },
  { from: T.wheres - 0.05, at: [540, 1180], z: 1.08, rot: 6, whip: true },
  { from: T.nap - 0.1, at: [CUP.x, CUP.y - 200], z: 1.5, whip: true },
  { from: T.nap + 0.55, at: [CUP.x, CUP.y - 300], z: 1.95, rot: 4 },
  { from: OUTRO, at: [540, 1180], z: 1.0 },
];
const HOT = [W_DAY, T.sank, T.floaties, W_MILK, wIn("a_selfie", "selfie"), wIn("c_bowl", "tiny"), wIn("p_perfect", "cereal"), wIn("p_own", "bowl"), wIn("b_lose", "five"), W_NEVER, T.wheres, T.nap];
const SHAKES = [T.sank, T.floaties, W_MILK, T.perfect + 0.35, W_NEVER, T.wheres, T.nap];
const BURSTS = [0.3, W_DAY, T.floaties, T.cereal + 0.5, wIn("a_selfie", "selfie"), T.perfect + 0.4, T.nap, OUTRO];
const SPINS: [Who, number][] = [["zam", T.floaties], ["agenty", T.selfie + 0.05], ["pucky", W_NEVER], ["pucky", T.perfect + 0.35]];

// ---------------- glam layer ----------------
export const COLS = ["#ffd23f", "#ff4fd8", "#2fe6ff", "#ffffff", "#ffa94d"];
export const rnd = (k: number) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const Spark: React.FC<{ x: number; y: number; r: number; c: string; rot?: number; o?: number }> = ({ x, y, r, c, rot = 0, o = 1 }) => (
  <path transform={`translate(${x},${y}) rotate(${rot}) scale(${r / 20})`} d="M0 -20 L4 -4 L20 0 L4 4 L0 20 L-4 4 L-20 0 L-4 -4 Z" fill={c} opacity={o} />
);
const Glitter: React.FC<{ t: number; rain: number }> = ({ t, rain }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }}>
    {Array.from({ length: 46 }).map((_, i) => { const tw = Math.max(0, Math.sin(t * (3 + rnd(i) * 4) + i * 2.1)); return tw < 0.15 ? null : <Spark key={i} x={rnd(i + 1) * 1080} y={rnd(i + 7) * 1500 + 80} r={6 + tw * 16 * rnd(i + 3)} c={COLS[i % 5]} rot={t * 90 + i * 20} o={tw} />; })}
    {BURSTS.map((b, bi) => { const a = t - b; if (a < 0 || a > 1.0) return null; return Array.from({ length: 40 }).map((_, i) => {
      const ang = rnd(bi * 50 + i) * Math.PI * 2, sp = 500 + rnd(i + bi) * 900;
      const x = 540 + Math.cos(ang) * sp * a, y = 900 + Math.sin(ang) * sp * a + 900 * a * a;
      return <Spark key={`${bi}-${i}`} x={x} y={y} r={10 + 14 * rnd(i * 3 + bi)} c={COLS[(i + bi) % 5]} rot={a * 400 + i * 30} o={1 - a} />;
    }); })}
    {rain > 0 && Array.from({ length: 70 }).map((_, i) => { const y = ((t * (380 + rnd(i) * 300) + rnd(i + 9) * 2000) % 2100) - 100, x = rnd(i + 5) * 1080 + Math.sin(t * 3 + i) * 30;
      return i % 3 ? <rect key={i} x={x} y={y} width={10} height={18} rx={3} fill={COLS[i % 5]} opacity={rain} transform={`rotate(${t * 300 + i * 40} ${x} ${y})`} /> : <Spark key={i} x={x} y={y} r={12} c={COLS[i % 5]} rot={t * 200} o={rain} />; })}
  </svg>
);
export const Streak: React.FC<{ k: number; dir: number }> = ({ k, dir }) => k <= 0 ? null : (
  <div style={{ position: "absolute", left: 0, right: 0, top: 820 + dir * 200, height: 120, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.9) 45%, rgba(47,230,255,0.8) 55%, transparent)", opacity: k, transform: `skewY(${dir * -8}deg) translateX(${(1 - k) * dir * 400}px)`, filter: "blur(6px)" }} />
);

// ---------------- diegetic graphics ----------------
export const LedBoard: React.FC<{ age: number; title: string; value: string; sub?: string; color?: string; top?: number; left?: number }> = ({ age, title, value, sub, color = "#2fe6ff", top = 230, left = 150 }) => {
  const s = age < 0.16 ? interpolate(age, [0, 0.16], [0.2, 1.08]) : interpolate(age, [0.16, 0.28], [1.08, 1], { extrapolateRight: "clamp" });
  const flick = age < 0.35 && Math.sin(age * 90) > 0.3 ? 0.35 : 1;
  return <div style={{ position: "absolute", top, left, width: 780, padding: "18px 24px", transform: `scale(${s}) rotate(-2deg)`, background: "linear-gradient(#0e1a2c,#04070d)", border: "8px solid #2b3b55", borderRadius: 22,
    boxShadow: `0 0 50px ${color}88, inset 0 0 40px #000, 0 16px 0 #000a`, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, opacity: flick }}>
    <div style={{ color: "#9fb3c8", fontSize: 34, letterSpacing: 5 }}>{title}</div>
    <div style={{ color, fontSize: 150, lineHeight: 1, textShadow: `0 0 24px ${color}, 0 0 60px ${color}` }}>{value}</div>
    {sub && <div style={{ color: "#c9d6e3", fontSize: 34 }}>{sub}</div>}
    <div style={{ position: "absolute", inset: 0, borderRadius: 14, background: "repeating-linear-gradient(0deg, rgba(255,255,255,0.05) 0 3px, transparent 3px 7px)" }} />
  </div>;
};
const RetroTV: React.FC<{ age: number; t: number }> = ({ age, t }) => {
  const s = ease(age / 0.25, 2);
  return <div style={{ position: "absolute", top: 210, left: 190, width: 700, height: 520, transform: `scale(${s}) rotate(${Math.sin(t * 3) * 1.5}deg)` }}>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(#8a5a35,#5a3820)", border: `10px solid ${INK}`, borderRadius: 50, boxShadow: "0 18px 0 #000a" }} />
    <div style={{ position: "absolute", left: 40, top: 40, width: 470, height: 400, borderRadius: 60, overflow: "hidden", border: `8px solid ${INK}`, background: "radial-gradient(#f3e2c0,#b99a6a)" }}>
      <svg width={470} height={400} viewBox="-235 -200 470 400"><g transform="translate(0,-40) scale(1.25)"><Bowl k={1} silver /></g>
        <text x={0} y={120} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={78} fill="#5a3b1c">1892</text>
        <text x={0} y={170} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={38} fill="#5a3b1c">only ~7 in. tall!</text></svg>
      <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.12) 0 3px, transparent 3px 6px)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: `${(t * 60) % 100}%`, height: 30, background: "rgba(255,255,255,0.15)" }} />
    </div>
    {[0, 1].map((i) => <div key={i} style={{ position: "absolute", left: 555, top: 90 + i * 120, width: 70, height: 70, borderRadius: "50%", background: "#d9b27a", border: `7px solid ${INK}` }} />)}
    <div style={{ position: "absolute", left: 535, top: 360, fontFamily: KID_FONT, fontWeight: 700, fontSize: 22, color: "#f1dfbf" }}>source: Hockey<br />Hall of Fame</div>
  </div>;
};
export const Stamp: React.FC<{ age: number; text: string; color?: string; top?: number }> = ({ age, text, color = "#ff3355", top = 420 }) => age < 0 || age > 1.4 ? null : (
  <div style={{ position: "absolute", top, left: 0, width: 1080, textAlign: "center", transform: `rotate(-12deg) scale(${interpolate(age, [0, 0.1], [2.4, 1], { extrapolateRight: "clamp" })})`, opacity: clamp((1.4 - age) / 0.3) }}>
    <span style={{ display: "inline-block", padding: "8px 34px", border: `12px solid ${color}`, borderRadius: 18, color, fontFamily: KID_FONT, fontWeight: 700, fontSize: 130, letterSpacing: 4, background: "rgba(10,6,25,0.35)", textShadow: `0 0 20px ${color}` }}>{text}</span>
  </div>
);
const NeonCaption: React.FC<{ t: number }> = ({ t }) => {
  const c = CHUNKS.find((cc, k) => t >= cc[0].start - 0.04 && t < (CHUNKS[k + 1]?.[0].start ?? 99) - 0.04 && t <= cc[cc.length - 1].end + 0.45);
  if (!c) return null;
  const age = t - c[0].start;
  return <div style={{ position: "absolute", top: 1540, left: 50, right: 170, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, fontSize: 104, lineHeight: 1.02, textTransform: "uppercase", transform: `scale(${age < 0.1 ? interpolate(age, [0, 0.1], [0.6, 1.12]) : interpolate(age, [0.1, 0.2], [1.12, 1], { extrapolateRight: "clamp" })})` }}>
    {c.map((w, k) => { const on = t >= w.start && t <= w.end + 0.05; return <span key={k} style={{ display: "inline-block", margin: "0 12px", color: on ? "#fde047" : w.keyword ? "#2fe6ff" : "#fff", WebkitTextStroke: "14px #0b0716", paintOrder: "stroke fill", textShadow: `0 8px 0 #0b0716${w.keyword ? ", 0 0 30px #2fe6ff" : ""}`, transform: on ? `scale(1.15) rotate(${k % 2 ? 3 : -3}deg) translateY(-6px)` : undefined }}>{w.display.replace(/^…/, "")}</span>; })}
  </div>;
};

export const HeadsCupDayNeon: React.FC = () => {
  useKidFont();
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const t = frame / fps;
  const si = SHOTS.reduce((k, s, i) => (t >= s.from ? i : k), 0);
  const S = SHOTS[si], nextFrom = SHOTS[si + 1]?.from ?? DUR;
  const p = clamp((t - S.from) / (nextFrom - S.from));
  const [tx, ty] = S.who ? [POS[S.who].x, POS[S.who].y - 40] : S.at!;
  const hot = HOT.reduce((m, s) => Math.max(m, t > s && t < s + 0.25 ? Math.sin(((t - s) / 0.25) * Math.PI) : 0), 0);
  const z = S.z * (1 + p * 0.06) + hot * 0.09;
  const cx = Math.min(Math.max(tx, 540 / z + 40), 1080 - 540 / z - 40), cy = Math.min(Math.max(ty, 1060 / z + 40), 1920 - 860 / z - 40);
  const whip = SHOTS.reduce((m, s) => (s.whip ? Math.max(m, clamp(1 - Math.abs(t - s.from) / 0.08)) : m), 0);
  const shake = SHAKES.reduce((m, s) => Math.max(m, t > s && t < s + 0.35 ? (1 - (t - s) / 0.35) : 0), 0);
  const shx = shake * 22 * Math.sin(t * 95), shy = shake * 16 * Math.cos(t * 83);
  const rot = (S.rot ?? 0) * (0.6 + 0.4 * p) + whip * (si % 2 ? 10 : -10);
  const camT = `translate(${540 - cx * z + shx}px, ${1060 - cy * z + shy}px) scale(${z})`;

  const cur = WORDS.find((w) => t >= w.start - 0.04 && t <= w.end + 0.15);
  const speaker = cur ? CODE[cur.segment[0]] : null;
  const env = (who: string) => ENVS[who]?.[frame] ?? 0;
  const outro = t >= OUTRO;
  const napping = t >= T.nap - 0.1;
  const cupGone = t >= T.wait + 0.1 && t < T.nap - 0.1;
  const cupIn = ease((t - 0.25) / 0.35, 2.2);
  const poolK = t < T.sank - 0.25 ? 0 : t < T.cereal ? clamp((t - (T.sank - 0.25)) / 0.2) : clamp(1 - (t - T.cereal) / 0.3);
  const sink = t < T.sank ? 0 : t < T.floaties - 0.15 ? clamp((t - T.sank) / 0.45) : clamp(1 - (t - T.floaties + 0.15) / 0.2);
  const bob = t > T.floaties && t < T.cereal ? Math.sin(t * 7) * 12 : 0;
  const cupY = CUP.y + sink * 470 + bob;
  const cupS = napping ? 1.0 + ease((t - T.nap + 0.1) / 0.3) * 0.25 : 0.8;

  const moodOf = (w: Who): Mood => {
    if (outro) return w === "zam" ? "happy" : "laugh";
    if (w === "pucky") return t < T.swim ? "star" : t < T.sank ? "happy" : t < T.cereal ? "shock" : t < T.milk ? "star" : t < T.perfect ? "laugh" : t < T.baby ? "love" : t < T.lose ? "shock" : t < T.where ? "angry" : t < T.wait ? "smug" : t < T.nap ? "shock" : "dizzy";
    if (w === "zam") return t >= T.swim && t < T.sank ? "love" : t >= T.sank && t < T.floaties ? "sad" : t >= T.floaties && t < T.cereal ? "star" : "happy";
    if (w === "helmy") return t >= T.sankLine && t < T.floatLine ? "smug" : t >= T.baby && t < T.own ? "star" : t >= T.milk && t < T.selfie ? "laugh" : "happy";
    if (w === "biscuit") return t >= T.milk && t < T.selfie ? "bored" : t >= T.lose && t < T.where ? "smug" : t >= T.nap ? "laugh" : t >= T.cereal && t < T.milk ? "shock" : "bored";
    if (w === "clubby") return t >= T.bowl && t < T.perfect ? "angry" : t >= T.nap ? "laugh" : t >= T.perfect && t < T.baby ? "laugh" : "bored";
    return t >= T.selfie && t < T.bowl ? "wink" : t >= T.milk && t < T.selfie ? "laugh" : "smug";
  };
  const order: Who[] = ["helmy", "zam", "clubby", "agenty", "pucky", "biscuit"];
  const hopOn = (w: Who) => {
    const starts = WORDS.filter((x, i) => CODE[x.segment[0]] === w && (i === 0 || WORDS[i - 1].segment !== x.segment)).map((x) => x.start);
    return starts.reduce((m, s) => Math.max(m, t > s && t < s + 0.3 ? Math.sin(((t - s) / 0.3) * Math.PI) * 110 : 0), 0);
  };
  const spin = (w: Who) => SPINS.reduce((m, [ww, s]) => (ww === w && t > s && t < s + 0.45 ? 360 * Easing.inOut(Easing.cubic)((t - s) / 0.45) : m), 0);
  const shrink = t >= T.perfect + 0.35 && t < T.baby ? ease((t - T.perfect - 0.35) / 0.25, 2.5) : t >= T.baby && t < T.baby + 0.3 ? 1 - clamp((t - T.baby) / 0.3) : 0;
  const flash = t >= T.selfie + 0.4 && t < T.bowl ? (Math.sin((t - T.selfie) * 22) > 0.85 ? 0.75 : 0) : 0;
  const spotWho = speaker ?? (napping ? "zam" : "pucky");
  const spotX = napping && spotWho === "zam" ? CUP.x : POS[spotWho].x;

  const CupProp = (
    <g>
      <clipPath id="poolClipN"><rect x={CUP.x - 400} y={CUP.y - 900} width={800} height={900 + (poolK > 0 ? 0 : 400)} /></clipPath>
      {poolK > 0 && <g transform={`translate(${CUP.x},${CUP.y})`}><Pool k={poolK} t={t} /></g>}
      <g clipPath="url(#poolClipN)">
        <g transform={`translate(${CUP.x},${cupY}) scale(${cupS * cupIn}) rotate(${sink > 0 && sink < 1 ? Math.sin(t * 30) * 5 : Math.sin(t * 2) * 2})`}>
          <ellipse cx={0} cy={-200} rx={260} ry={300} fill="#ffe9a8" opacity={0.18 + 0.08 * Math.sin(t * 5)} />
          <Cup t={t} floaties={t >= T.floaties - 0.1 ? clamp((t - T.floaties + 0.1) / 0.25) : 0} cereal={t >= T.cereal + 0.4 && !napping ? clamp((t - T.cereal - 0.4) / 0.5) : 0} />
          {napping && (() => { const Z = HEADS.zam as React.FC<HeadP>; return <g transform="translate(0,-470) scale(0.5)"><Z t={t} mood="happy" blink={1} talk={speaker === "zam" ? env("z") : 0} big={speaker === "zam" ? 1.8 : 1} /></g>; })()}
          {napping && <Zzz t={t} />}
        </g>
      </g>
      {poolK > 0 && t > T.sank && <g transform={`translate(${CUP.x},${CUP.y})`}><Bubbles a={(t - T.sank) / 1.2} />
        {t < T.sank + 0.9 && <text x={0} y={-180 - (t - T.sank) * 80} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={100} fill="#2fe6ff" stroke="#0b0716" strokeWidth={12} paintOrder="stroke" transform="rotate(-8)">BLOOP!</text>}
        <g transform={`translate(190,${-10 - clamp((t - T.sank - 0.6) / 0.3) * 40})`} opacity={clamp((t - T.sank - 0.6) / 0.3)}><Octo t={t} s={0.55} /></g></g>}
    </g>
  );

  return (
    <AbsoluteFill style={{ background: "#070617", overflow: "hidden" }}>
      <Audio src={staticFile("ep/heads_cupday.mp3")} />
      <Audio src={staticFile("music_happy.mp3")} volume={(f) => (f / FPS < OUTRO ? 0.2 : 0.4)} />
      {SHOTS.filter((s) => s.whip).map((s) => <Sequence key={s.from} from={Math.max(0, Math.round((s.from - 0.05) * FPS))} durationInFrames={40}><Audio src={staticFile("whoosh.wav")} volume={0.32} /></Sequence>)}
      {[0.25, ...HOT].map((s) => <Sequence key={s} from={Math.round(s * FPS)} durationInFrames={30}><Audio src={staticFile("pop.wav")} volume={0.45} /></Sequence>)}
      {BURSTS.map((s) => <Sequence key={`c${s}`} from={Math.round(s * FPS)} durationInFrames={60}><Audio src={staticFile("sfx/chime.wav")} volume={0.22} /></Sequence>)}
      {[0.4, 0.75, 1.1, 1.45].map((d) => <Sequence key={d} from={Math.round((T.selfie + d) * FPS)} durationInFrames={30}><Audio src={staticFile("sfx/shutter.mp3")} volume={0.5} /></Sequence>)}
      <Sequence from={Math.round(T.sank * FPS)} durationInFrames={50}><Audio src={staticFile("sfx/beep.mp3")} volume={0.25} /></Sequence>
      <Sequence from={Math.round((T.nap + 0.6) * FPS)}><Audio src={staticFile("sfx/crowd.wav")} volume={0.5} /></Sequence>

      <div style={{ position: "absolute", inset: 0, transformOrigin: "540px 1060px", transform: `rotate(${rot}deg) scale(${1 + Math.abs(rot) * 0.012})` }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: camT, filter: whip ? `blur(${whip * 12}px)` : undefined }}>
          <NeonRink t={t} cheer={outro || t > T.nap + 0.5 || (t > T.selfie && t < T.bowl) || (t > T.floaties && t < T.cereal) ? 1 : 0} spotX={spotX} spotColor={SPOTC[spotWho]} signs={SIGNS} blur={2.2} />
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <g transform="translate(980,600)"><Octo t={t} s={0.6} /></g>
            {order.map((w) => {
              if (w === "zam" && napping) return null;
              const P = POS[w]; const H = HEADS[w] as React.FC<HeadP & { visor?: number; shades?: number }>;
              const talking = speaker === w;
              const e = talking ? env(w[0]) : 0;
              const look: [number, number] = cupGone && w === "pucky" ? [Math.sin(t * 12) > 0 ? 1 : -1, 0] : speaker && speaker !== w ? [clamp((POS[speaker].x - P.x) / 500, -1, 1) * 0.8, clamp((POS[speaker].y - P.y) / 500, -1, 1) * 0.6] : [Math.sin(t * 1.3 + P.x) * 0.3, 0];
              const wobble = talking ? Math.sin(t * 9) * 6 : Math.sin(t * 2.2 + P.x) * 3;
              const tilt = wobble + spin(w) + (w === "pucky" && cupGone ? Math.sin(t * 14) * 12 : 0);
              const blink = (t * 0.8 + P.x * 0.003) % 3 < 0.08 ? 1 : 0;
              const hop = (outro ? Math.abs(Math.sin(t * 11 + P.x)) * 70 : 0) + hopOn(w) + e * 22;
              const big = talking ? 1.55 + hot * 0.7 : outro ? 1.4 : 1;
              const s = P.s * (w === "pucky" ? 1 - shrink * 0.55 : 1) * (talking ? 1.06 : 1);
              const puffed = w === "pucky" && t > T.cereal + 0.9 && t < T.milk;
              return (
                <g key={w}>
                  {w === "agenty" && !cupGone && CupProp}
                  {w === "pucky" && shrink > 0 && <g transform={`translate(${P.x},${P.y + 150})`}><Bowl k={shrink} silver /></g>}
                  <Bouncer x={P.x} y={P.y + shrink * 95} s={s} hop={hop} squash={talking ? e * 1.1 - hot * 0.9 : puffed ? -0.7 : 0} tilt={tilt} t={t} float={1.6}>
                    <H t={t} mood={moodOf(w)} talk={e} look={look} blink={blink} big={big}
                      visor={w === "helmy" && ((t >= T.sankLine && t < T.floatLine) || (t >= T.baby && t < T.own)) ? 1 : 0}
                      shades={w === "agenty" && t >= T.selfie + 0.3 && t < T.bowl ? clamp((t - T.selfie - 0.3) / 0.15) : 0} />
                    {w === "biscuit" && t >= T.milk + 0.1 && t < T.lose && <Milk a={(t - T.milk - 0.1) * 2} />}
                    {w === "agenty" && t >= T.selfie + 0.2 && t < T.bowl && <g transform={`translate(10,-330) rotate(${-6 + Math.sin(t * 9) * 6}) scale(${ease((t - T.selfie - 0.2) / 0.2, 2.4)})`}>
                      <rect x={-10} y={40} width={20} height={150} fill="#c98b4a" stroke={INK} strokeWidth={6} />
                      <rect x={-130} y={-70} width={260} height={130} rx={18} fill="#0e1a2c" stroke="#ff4fd8" strokeWidth={8} />
                      <text x={0} y={-8} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={66} fill="#ffd23f" style={{ filter: "drop-shadow(0 0 8px #ffd23f)" }}>$5</text>
                      <text x={0} y={40} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={40} fill="#ff4fd8">SELFIE</text></g>}
                  </Bouncer>
                  {w === "pucky" && t >= T.own + 0.2 && t < T.where && <g transform={`translate(${P.x + 210},${P.y + 120}) rotate(${Math.sin(t * 8) * 8})`}><Bowl k={(t - T.own - 0.2) / 0.2} /></g>}
                </g>
              );
            })}
            {cupGone && <text x={CUP.x} y={CUP.y - 120} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={190} fill="#ffd23f" stroke="#0b0716" strokeWidth={14} paintOrder="stroke" transform={`rotate(${Math.sin(t * 10) * 10} ${CUP.x} ${CUP.y - 160}) scale(1)`}>?!</text>}
          </svg>
        </div>
      </div>

      {/* foreground depth: blurred pucks drifting with parallax */}
      <div style={{ position: "absolute", left: -80 - (cx - 540) * 0.5, top: 1690, width: 320, height: 120, background: "#0b0b12", borderRadius: "50%", filter: "blur(16px)", opacity: 0.9 }} />
      <div style={{ position: "absolute", left: 800 - (cx - 540) * 0.6, top: 1770, width: 280, height: 100, background: "#0b0b12", borderRadius: "50%", filter: "blur(18px)", opacity: 0.85 }} />

      {/* diegetic info */}
      {t >= T.sankLine + 0.25 && t < T.sank - 0.1 && <LedBoard age={t - T.sankLine - 0.25} title="PENGUINS PARTY · DOES IT FLOAT?" value="1991" sub="source: The Hockey Writers" />}
      {t >= T.day + 0.6 && t < T.swim - 0.1 && <LedBoard age={t - T.day - 0.6} title="DAY WITH THE CUP" value="24 H" sub="every champ · since 1995" color="#ffd23f" />}
      {t >= T.bowl + 0.3 && t < T.perfect - 0.05 && <RetroTV age={t - T.bowl - 0.3} t={t} />}
      {t >= T.baby + 0.3 && t < T.baby + 1.1 && <LedBoard age={t - T.baby - 0.3} title="BABY BATH IN THE CUP" value="1996" sub="source: NHL.com" color="#ff4fd8" />}
      <Stamp age={t - T.sank - 0.15} text="IT SANK!" />
      <Stamp age={t - T.wheres} text="CUP MISSING!" color="#ffd23f" top={360} />

      <Glitter t={t} rain={outro || (t > T.selfie + 0.3 && t < T.bowl) || t > T.nap + 0.4 ? 1 : 0} />
      <Streak k={whip} dir={si % 2 ? 1 : -1} />
      {flash > 0 && <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: flash }} />}
      {/* vignette + neon grade */}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 760px 1150px at 50% 52%, transparent 58%, rgba(5,3,18,0.7))" }} />

      {!outro && <NeonCaption t={t} />}
      {outro && <div style={{ position: "absolute", top: 250, left: 40, right: 140, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, fontSize: 110, lineHeight: 1.02, color: "#ffd23f", WebkitTextStroke: "14px #0b0716", paintOrder: "stroke fill", textShadow: "0 0 30px #ff4fd8",
        transform: `scale(${interpolate((t - OUTRO) % 1.4, [0, 0.1, 0.2], [0.5, 1.15, 1], { extrapolateRight: "clamp" })})` }}>{t < OUTRO + 1.4 ? "FOLLOW FOR MORE!" : "DID YOU FIND THE OCTOPUS?"}</div>}
      <Watermark t={t} tag="CUP DAY" />
      {whip > 0 && <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: whip * 0.18 }} />}
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: interpolate(t, [DUR - 0.3, DUR], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
    </AbsoluteFill>
  );
};
