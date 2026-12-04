// ZAM Heads – "Cup Day" (jokes first). Facts: every champion gets a day with the Cup (since 1995 Devils);
// 1991 the Cup sank in Mario Lemieux's pool; 1996 Sylvain Lefebvre baptized his daughter in it; the original 1892 bowl was ~7 in tall.
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import WORDS_RAW from "../data/heads_cupday_words.json";
import ENV from "../data/heads_cupday_env.json";
import { Bouncer, CandyRink, HEADS, HeadP, INK, KID_FONT, KidCaption, Mood, useKidFont, Who } from "../heads/Heads";
import { Watermark } from "../zam/Arena2";

export type W = { word: string; display: string; start: number; end: number; segment: string; keyword: boolean };
export const WORDS = WORDS_RAW as W[];
export const ENVS = ENV as Record<string, number[]>;
export const FPS = 60;
export const VO_END = WORDS[WORDS.length - 1].end;
export const OUTRO = VO_END + 0.5;
export const HEADS_CUPDAY_FRAMES = Math.round((OUTRO + 3) * FPS);
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const seg = (id: string) => WORDS.find((w) => w.segment === id)!.start;
export const wIn = (id: string, d: string) => WORDS.find((w) => w.segment === id && w.display.toLowerCase().replace(/[^a-z0-9$']/g, "").startsWith(d))!.start;
export const CODE: Record<string, Who> = { p: "pucky", z: "zam", h: "helmy", b: "biscuit", c: "clubby", a: "agenty" };
export const ease = (k: number, b = 1.8) => Easing.out(Easing.back(b))(clamp(k));

export const T = {
  day: seg("p_day"), swim: seg("z_swim"), sankLine: seg("h_sank"), sank: wIn("h_sank", "sank"), floatLine: seg("z_floaties"), floaties: wIn("z_floaties", "floaties"),
  cereal: seg("p_cereal"), milk: seg("b_milk"), selfie: seg("a_selfie"), bowl: seg("c_bowl"), perfect: seg("p_perfect"), baby: seg("h_baby"),
  own: seg("p_own"), lose: seg("b_lose"), where: seg("p_where"), wait: wIn("p_where", "wait"), wheres: wIn("p_where", "where'"), nap: seg("z_nap"),
};

export const POS: Record<Who, { x: number; y: number; s: number }> = {
  helmy: { x: 190, y: 1000, s: 0.86 }, zam: { x: 540, y: 975, s: 0.86 }, clubby: { x: 890, y: 1000, s: 0.86 },
  agenty: { x: 196, y: 1400, s: 0.98 }, pucky: { x: 540, y: 1370, s: 1.1 }, biscuit: { x: 886, y: 1400, s: 0.98 },
};
export const CUP = { x: 712, y: 1215 };
type Shot = { from: number; who?: Who; at?: [number, number]; z: number; whip?: boolean };
const SHOTS: Shot[] = [
  { from: 0, at: [620, 1300], z: 1.45 },
  { from: T.swim - 0.05, who: "zam", z: 1.7, whip: true },
  { from: T.sankLine - 0.05, who: "helmy", z: 1.6, whip: true },
  { from: T.sank - 0.08, at: [CUP.x, CUP.y - 60], z: 1.55, whip: true },
  { from: T.floatLine - 0.05, at: [640, 1100], z: 1.4 },
  { from: T.cereal - 0.05, at: [620, 1300], z: 1.5, whip: true },
  { from: T.milk - 0.05, who: "biscuit", z: 1.65, whip: true },
  { from: T.selfie - 0.05, who: "agenty", z: 1.6, whip: true },
  { from: T.bowl - 0.05, who: "clubby", z: 1.7, whip: true },
  { from: T.perfect - 0.05, who: "pucky", z: 1.6, whip: true },
  { from: T.baby - 0.05, who: "helmy", z: 1.6, whip: true },
  { from: T.own - 0.05, who: "pucky", z: 1.75, whip: true },
  { from: T.lose - 0.05, who: "biscuit", z: 1.65, whip: true },
  { from: T.where - 0.05, who: "pucky", z: 1.6, whip: true },
  { from: T.wheres - 0.05, at: [540, 1180], z: 1.08, whip: true },
  { from: T.nap - 0.1, at: [CUP.x, CUP.y - 170], z: 1.5, whip: true },
  { from: OUTRO, at: [540, 1180], z: 1.0 },
];
const PUNCH = [T.sank, T.floaties, wIn("b_milk", "milk"), wIn("p_own", "bowl"), T.wheres, T.nap];

// ---------------- props ----------------
export const Cup: React.FC<{ t: number; floaties?: number; cereal?: number }> = ({ t, floaties = 0, cereal = 0 }) => (
  <g>
    <defs>
      <linearGradient id="cupS" x1="0" x2="1"><stop offset="0" stopColor="#9aa4b4" /><stop offset="0.22" stopColor="#ffffff" /><stop offset="0.45" stopColor="#d6dde7" /><stop offset="0.8" stopColor="#8d97a8" /><stop offset="1" stopColor="#6c7686" /></linearGradient>
      <radialGradient id="cupIn" cx="0.5" cy="0.4" r="0.6"><stop offset="0" stopColor="#c9d2de" /><stop offset="1" stopColor="#6c7686" /></radialGradient>
    </defs>
    {/* tiers */}
    {[0, 1, 2, 3].map((i) => <rect key={i} x={-120 + i * 8} y={-70 - i * 46} width={240 - i * 16} height={50} rx={10} fill="url(#cupS)" stroke={INK} strokeWidth={7} />)}
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M${-100 + i * 8} ${-46 - i * 46} L${100 - i * 8} ${-46 - i * 46}`} stroke="#7a8496" strokeWidth={3} strokeDasharray="10 8" />)}
    <rect x={-60} y={-290} width={120} height={90} rx={20} fill="url(#cupS)" stroke={INK} strokeWidth={7} />
    <path d="M-40 -300 L40 -300 L28 -330 L-28 -330 Z" fill="url(#cupS)" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {/* bowl */}
    <path d="M-120 -400 Q-118 -330 -30 -326 L30 -326 Q118 -330 120 -400 Z" fill="url(#cupS)" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <ellipse cx={0} cy={-400} rx={120} ry={26} fill="url(#cupIn)" stroke={INK} strokeWidth={8} />
    {cereal > 0 && <g>{Array.from({ length: 12 }).map((_, i) => <circle key={i} cx={-90 + (i * 47) % 180} cy={-404 - (i % 3) * 7 - cereal * 10} r={11} fill={["#ffd23f", "#ff7aa2", "#7cc8ff", "#9be15d"][i % 4]} stroke={INK} strokeWidth={4} />)}</g>}
    <path d="M-90 -385 Q-80 -350 -40 -340" stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.8} />
    {[[-150, -380], [150, -250], [-140, -150]].map(([x, y], i) => { const s = 0.5 + 0.5 * Math.sin(t * 6 + i * 2); return <path key={i} transform={`translate(${x},${y}) scale(${s})`} d="M0 -22 L6 -6 L22 0 L6 6 L0 22 L-6 6 L-22 0 L-6 -6 Z" fill="#fff" stroke={INK} strokeWidth={3} />; })}
    {floaties > 0 && [-1, 1].map((s) => (
      <g key={s} transform={`translate(${s * 150},-370) scale(${ease(floaties, 2.5)}) rotate(${s * 12 + Math.sin(t * 5) * 6})`}>
        <ellipse cx={0} cy={0} rx={48} ry={40} fill="#ff8c2b" stroke={INK} strokeWidth={7} />
        <ellipse cx={0} cy={0} rx={18} ry={14} fill="#5b6cff" stroke={INK} strokeWidth={5} />
        <path d="M-30 -18 Q-20 -30 -4 -32" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" />
      </g>))}
  </g>
);
export const Pool: React.FC<{ k: number; t: number }> = ({ k, t }) => (
  <g opacity={k} transform={`scale(${0.6 + 0.4 * k},${0.6 + 0.4 * k})`}>
    <ellipse cx={0} cy={0} rx={250} ry={70} fill="#3fa9ff" stroke={INK} strokeWidth={8} />
    <ellipse cx={0} cy={-6} rx={225} ry={56} fill="#7fd0ff" />
    {[0, 1, 2].map((i) => { const r = ((t * 0.8 + i / 3) % 1); return <ellipse key={i} cx={0} cy={-6} rx={60 + r * 170} ry={14 + r * 40} fill="none" stroke="#fff" strokeWidth={5} opacity={1 - r} />; })}
  </g>
);
export const Bubbles: React.FC<{ a: number }> = ({ a }) => (
  <g>{Array.from({ length: 8 }).map((_, i) => { const p = a - i * 0.08; if (p < 0 || p > 1.2) return null; return <circle key={i} cx={-60 + (i * 37) % 120 + Math.sin(p * 10 + i) * 10} cy={-20 - p * 260} r={10 + (i % 3) * 6} fill="#dff6ff" stroke={INK} strokeWidth={4} opacity={1 - p / 1.2} />; })}</g>
);
export const Octo: React.FC<{ t: number; s?: number }> = ({ t, s = 1 }) => (
  <g transform={`scale(${s}) translate(0,${Math.sin(t * 4) * 6})`}>
    {[-36, -18, 0, 18, 36].map((x, i) => <path key={x} d={`M${x} 20 q${8 + Math.sin(t * 6 + i) * 8} 24 0 44`} stroke="#ff5fa2" strokeWidth={12} fill="none" strokeLinecap="round" />)}
    <ellipse cx={0} cy={0} rx={46} ry={40} fill="#ff7ab6" stroke={INK} strokeWidth={6} />
    <circle cx={-15} cy={-4} r={8} fill={INK} /><circle cx={15} cy={-4} r={8} fill={INK} />
    <path d="M-10 14 Q0 22 10 14" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
);
export const Bowl: React.FC<{ k: number; silver?: boolean }> = ({ k, silver }) => (
  <g transform={`scale(${ease(k, 2)})`}>
    <path d="M-110 -10 Q-100 80 0 84 Q100 80 110 -10 Z" fill={silver ? "#d6dde7" : "#ff7aa2"} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <ellipse cx={0} cy={-10} rx={110} ry={24} fill={silver ? "#a3adbd" : "#ffd6e5"} stroke={INK} strokeWidth={8} />
    <path d="M-70 20 Q-60 50 -30 60" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.8} />
  </g>
);
export const Milk: React.FC<{ a: number }> = ({ a }) => (
  <g opacity={clamp(1.6 - a * 0.25)}>
    <path d={`M-150 -150 Q-120 ${-210 + a * 10} -40 -180 Q0 -230 60 -185 Q120 -215 150 -150 Q130 -120 110 ${-100 + clamp(a) * 60} Q95 -120 70 -130 Q40 ${-110 + clamp(a) * 90} 20 -135 Q-30 -120 -60 ${-120 + clamp(a) * 50} Q-80 -130 -110 -125 Q-130 ${-100 + clamp(a) * 30} -150 -150 Z`} fill="#ffffff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-100 -175 Q-70 -195 -40 -185" stroke="#dbe9f5" strokeWidth={8} fill="none" strokeLinecap="round" />
  </g>
);
export const Zzz: React.FC<{ t: number }> = ({ t }) => (
  <g>{[0, 1, 2].map((i) => { const p = (t * 0.7 + i / 3) % 1; return <text key={i} x={70 + p * 90} y={-520 - p * 160} fontFamily={KID_FONT} fontWeight={700} fontSize={50 + p * 40} fill="#fff" stroke={INK} strokeWidth={6} paintOrder="stroke" opacity={1 - p * 0.8}>Z</text>; })}</g>
);
const Card: React.FC<{ age: number; children: React.ReactNode; top?: number; sepia?: boolean }> = ({ age, children, top = 250, sepia }) => {
  const s = age < 0.18 ? interpolate(age, [0, 0.18], [0.3, 1.1]) : interpolate(age, [0.18, 0.3], [1.1, 1], { extrapolateRight: "clamp" });
  return <div style={{ position: "absolute", top, left: 70, width: 840, padding: "24px 30px", background: sepia ? "#f1dfbf" : "#fffdf4", border: `10px solid ${INK}`, borderRadius: 44,
    boxShadow: `0 14px 0 ${INK}`, transform: `scale(${s}) rotate(${Math.sin(age * 3) * 1.5}deg)`, fontFamily: KID_FONT, fontWeight: 700, color: sepia ? "#5a3b1c" : INK, textAlign: "center" }}>{children}</div>;
};

export const CHUNKS: W[][] = (() => {
  const out: W[][] = []; let cur: W[] = [];
  WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (cur.length === 3 || /[.?!,]$/.test(w.display) || !n || n.segment !== w.segment) { out.push(cur); cur = []; } });
  return out;
})();

export const HeadsCupDay: React.FC = () => {
  useKidFont();
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const t = frame / fps;
  const si = SHOTS.reduce((k, s, i) => (t >= s.from ? i : k), 0);
  const S = SHOTS[si], nextFrom = SHOTS[si + 1]?.from ?? HEADS_CUPDAY_FRAMES / FPS;
  const p = clamp((t - S.from) / (nextFrom - S.from));
  const [tx, ty] = S.who ? [POS[S.who].x, POS[S.who].y - 40] : S.at!;
  const punch = PUNCH.reduce((m, s) => Math.max(m, t > s && t < s + 0.22 ? Math.sin(((t - s) / 0.22) * Math.PI) * 0.07 : 0), 0);
  const z = S.z * (1 + p * 0.05) + punch;
  const cx = Math.min(Math.max(tx, 540 / z), 1080 - 540 / z), cy = Math.min(Math.max(ty, 1060 / z), 1920 - 860 / z);
  const whip = SHOTS.reduce((m, s) => (s.whip ? Math.max(m, clamp(1 - Math.abs(t - s.from) / 0.07)) : m), 0);
  const camT = `translate(${540 - cx * z}px, ${1060 - cy * z}px) scale(${z})`;

  const cur = WORDS.find((w) => t >= w.start - 0.04 && t <= w.end + 0.15);
  const speaker = cur ? CODE[cur.segment[0]] : null;
  const env = (who: string) => ENVS[who]?.[frame] ?? 0;
  const outro = t >= OUTRO;
  const napping = t >= T.nap - 0.1;
  const cupGone = t >= T.wait + 0.1 && t < T.nap - 0.1;

  // cup motion: pops in → sinks into pool → bobs up with floaties → stands on ice
  const cupIn = ease((t - 0.25) / 0.35, 2.2);
  const poolK = t < T.sank - 0.25 ? 0 : t < T.cereal ? clamp((t - (T.sank - 0.25)) / 0.2) : clamp(1 - (t - T.cereal) / 0.3);
  const sink = t < T.sank ? 0 : t < T.floaties ? clamp((t - T.sank) / 0.5) : clamp(1 - (t - T.floaties) / 0.35);
  const bob = t > T.floaties && t < T.cereal ? Math.sin(t * 6) * 10 : 0;
  const cupY = CUP.y + sink * 470 + bob;
  const cupS = napping ? 1.0 + ease((t - T.nap + 0.1) / 0.3) * 0.25 : 0.8;

  const moodOf = (w: Who): Mood => {
    if (outro) return w === "zam" ? "happy" : "laugh";
    if (w === "pucky") return t < T.swim ? "star" : t < T.sank ? "happy" : t < T.cereal ? "shock" : t < T.milk ? "star" : t < T.perfect ? "happy" : t < T.baby ? "love" : t < T.lose ? "shock" : t < T.where ? "angry" : t < T.wait ? "smug" : t < T.nap ? "shock" : "dizzy";
    if (w === "zam") return t >= T.swim && t < T.sank ? "love" : t >= T.sank && t < T.floaties ? "sad" : t >= T.floaties && t < T.cereal ? "happy" : "happy";
    if (w === "helmy") return t >= T.sankLine && t < T.floatLine ? "smug" : t >= T.baby && t < T.own ? "star" : "happy";
    if (w === "biscuit") return t >= T.milk && t < T.selfie ? "bored" : t >= T.lose && t < T.where ? "smug" : t >= T.nap ? "laugh" : "bored";
    if (w === "clubby") return t >= T.bowl && t < T.perfect ? "angry" : t >= T.nap ? "laugh" : "bored";
    return t >= T.selfie && t < T.bowl ? "wink" : "smug";
  };
  const order: Who[] = ["helmy", "zam", "clubby", "agenty", "pucky", "biscuit"];
  const hopOn = (w: Who) => {
    const starts = WORDS.filter((x, i) => CODE[x.segment[0]] === w && (i === 0 || WORDS[i - 1].segment !== x.segment)).map((x) => x.start);
    return starts.reduce((m, s) => Math.max(m, t > s && t < s + 0.35 ? Math.sin(((t - s) / 0.35) * Math.PI) * 70 : 0), 0);
  };
  const shrink = t >= T.perfect + 0.35 && t < T.baby ? ease((t - T.perfect - 0.35) / 0.25, 2.5) : t >= T.baby && t < T.baby + 0.3 ? 1 - clamp((t - T.baby) / 0.3) : 0;
  const chunk = CHUNKS.find((c, k) => t >= c[0].start - 0.04 && t < (CHUNKS[k + 1]?.[0].start ?? 99) - 0.04 && t <= c[c.length - 1].end + 0.5);
  const flash = t >= T.selfie + 0.4 && t < T.bowl ? (Math.sin((t - T.selfie) * 22) > 0.85 ? 0.7 : 0) : 0;

  const CupProp = (
    <g>
      <clipPath id="poolClip"><rect x={CUP.x - 400} y={CUP.y - 900} width={800} height={900 + (poolK > 0 ? 0 : 400)} /></clipPath>
      {poolK > 0 && <g transform={`translate(${CUP.x},${CUP.y})`}><Pool k={poolK} t={t} /></g>}
      <g clipPath="url(#poolClip)">
        <g transform={`translate(${CUP.x},${cupY}) scale(${cupS * cupIn}) rotate(${sink > 0 && sink < 1 ? Math.sin(t * 30) * 4 : 0})`}>
          <Cup t={t} floaties={t >= T.floaties ? clamp((t - T.floaties) / 0.3) : 0} cereal={t >= T.cereal + 0.4 && !napping ? clamp((t - T.cereal - 0.4) / 0.5) : 0} />
          {napping && (() => { const Z = HEADS.zam as React.FC<HeadP>; return <g transform="translate(0,-470) scale(0.5)"><Z t={t} mood="happy" blink={1} talk={speaker === "zam" ? env("z") : 0} /></g>; })()}
          {napping && <Zzz t={t} />}
        </g>
      </g>
      {poolK > 0 && t > T.sank && <g transform={`translate(${CUP.x},${CUP.y})`}><Bubbles a={(t - T.sank) / 1.2} />
        {t < T.sank + 0.9 && <text x={0} y={-180 - (t - T.sank) * 80} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={90} fill="#7cc8ff" stroke={INK} strokeWidth={10} paintOrder="stroke" transform={`rotate(-8)`}>BLOOP!</text>}
        <g transform={`translate(190,${-10 - clamp((t - T.sank - 0.6) / 0.3) * 40})`} opacity={clamp((t - T.sank - 0.6) / 0.3)}><Octo t={t} s={0.55} /></g></g>}
    </g>
  );

  return (
    <AbsoluteFill style={{ background: "#5b6cff", overflow: "hidden" }}>
      <Audio src={staticFile("ep/heads_cupday.mp3")} />
      <Audio src={staticFile("music_happy.mp3")} volume={(f) => (f / FPS < OUTRO ? 0.2 : 0.4)} />
      {SHOTS.filter((s) => s.whip).map((s) => <Sequence key={s.from} from={Math.max(0, Math.round((s.from - 0.05) * FPS))} durationInFrames={40}><Audio src={staticFile("whoosh.wav")} volume={0.32} /></Sequence>)}
      {[0.25, T.sank, T.floaties, T.cereal + 0.4, T.milk + 0.1, T.perfect + 0.35, T.own + 0.2, T.nap].map((s) => <Sequence key={s} from={Math.round(s * FPS)} durationInFrames={30}><Audio src={staticFile("pop.wav")} volume={0.5} /></Sequence>)}
      {[T.sankLine + 0.25, T.bowl + 0.3, T.baby + 0.3].map((s) => <Sequence key={s} from={Math.round(s * FPS)} durationInFrames={60}><Audio src={staticFile("sfx/chime.wav")} volume={0.3} /></Sequence>)}
      {[0.4, 0.9, 1.4].map((d) => <Sequence key={d} from={Math.round((T.selfie + d) * FPS)} durationInFrames={30}><Audio src={staticFile("sfx/shutter.mp3")} volume={0.5} /></Sequence>)}
      <Sequence from={Math.round((T.nap + 0.6) * FPS)}><Audio src={staticFile("sfx/crowd.wav")} volume={0.45} /></Sequence>

      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: camT, filter: whip ? `blur(${whip * 10}px)` : undefined }}>
        <CandyRink t={t} cheer={outro || t > T.nap + 0.5 ? 1 : 0} confetti={outro ? 1 : 0} />
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <g transform="translate(330,560)"><Octo t={t} s={0.8} /></g>
          {order.map((w) => {
            if (w === "zam" && napping) return w === "zam" ? null : null;
            const P = POS[w]; const H = HEADS[w] as React.FC<HeadP & { visor?: number; shades?: number }>;
            const talking = speaker === w;
            const look: [number, number] = cupGone && w === "pucky" ? [Math.sin(t * 9) > 0 ? 1 : -1, 0] : speaker && speaker !== w ? [clamp((POS[speaker].x - P.x) / 500, -1, 1) * 0.8, clamp((POS[speaker].y - P.y) / 500, -1, 1) * 0.6] : [0, 0];
            const tilt = (talking ? Math.sin(t * 5) * 3 : 0) + (w === "pucky" && cupGone ? Math.sin(t * 9) * 8 : 0);
            const blink = (t * 0.8 + P.x * 0.003) % 3 < 0.08 ? 1 : 0;
            const hop = (outro ? Math.abs(Math.sin(t * 9 + P.x)) * 55 : 0) + hopOn(w) + (talking ? env(w[0]) * 10 : 0);
            const s = P.s * (w === "pucky" ? 1 - shrink * 0.55 : 1);
            const puffed = w === "pucky" && t > T.cereal + 0.9 && t < T.milk;
            return (
              <g key={w}>
                {w === "agenty" && !cupGone && CupProp}
                {w === "pucky" && shrink > 0 && <g transform={`translate(${P.x},${P.y + 150})`}><Bowl k={shrink} silver /></g>}
                <Bouncer x={P.x} y={P.y + shrink * 95} s={s} hop={hop} squash={talking ? env(w[0]) * 0.5 : puffed ? -0.6 : 0} tilt={tilt} t={t}>
                  <H t={t} mood={moodOf(w)} talk={talking ? env(w[0]) : 0} look={look} blink={blink}
                    visor={w === "helmy" && ((t >= T.sankLine && t < T.floatLine) || (t >= T.baby && t < T.own)) ? 1 : 0}
                    shades={w === "agenty" && t >= T.selfie + 0.3 && t < T.bowl ? clamp((t - T.selfie - 0.3) / 0.2) : 0} />
                  {w === "biscuit" && t >= T.milk + 0.1 && t < T.lose && <Milk a={(t - T.milk - 0.1) * 2} />}
                  {w === "agenty" && t >= T.selfie + 0.2 && t < T.bowl && <g transform={`translate(10,-330) rotate(${-6 + Math.sin(t * 6) * 4}) scale(${ease((t - T.selfie - 0.2) / 0.25, 2)})`}>
                    <rect x={-10} y={40} width={20} height={150} fill="#c98b4a" stroke={INK} strokeWidth={6} />
                    <rect x={-130} y={-70} width={260} height={130} rx={18} fill="#fffdf4" stroke={INK} strokeWidth={8} />
                    <text x={0} y={-10} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={64} fill="#2bb673" stroke={INK} strokeWidth={3}>$5</text>
                    <text x={0} y={40} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={40} fill={INK}>SELFIE</text></g>}
                </Bouncer>
                {w === "pucky" && t >= T.own + 0.2 && t < T.where && <g transform={`translate(${P.x + 210},${P.y + 120})`}><Bowl k={(t - T.own - 0.2) / 0.25} /></g>}
              </g>
            );
          })}
          {cupGone && <text x={CUP.x} y={CUP.y - 120} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={160} fill="#ffd23f" stroke={INK} strokeWidth={12} paintOrder="stroke" transform={`rotate(${Math.sin(t * 8) * 6} ${CUP.x} ${CUP.y - 160})`}>?!</text>}
        </svg>
      </div>

      {t >= T.sankLine + 0.25 && t < T.sank - 0.1 && <Card age={t - T.sankLine - 0.25}>
        <div style={{ fontSize: 120, lineHeight: 1, color: "#3fa9ff", WebkitTextStroke: `7px ${INK}`, paintOrder: "stroke fill" }}>1991</div>
        <div style={{ fontSize: 50 }}>"DOES THE CUP FLOAT?"</div>
        <div style={{ fontSize: 30, opacity: 0.7 }}>Penguins party at Mario Lemieux's pool</div>
        <div style={{ fontSize: 28, opacity: 0.6, marginTop: 6 }}>source: The Hockey Writers</div>
      </Card>}
      {t >= T.bowl + 0.3 && t < T.perfect - 0.05 && <Card age={t - T.bowl - 0.3} sepia>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 30 }}>
          <svg width={220} height={150} viewBox="-120 -60 240 150"><Bowl k={1} silver /></svg>
          <div style={{ textAlign: "left" }}><div style={{ fontSize: 96, lineHeight: 1 }}>1892</div><div style={{ fontSize: 46 }}>only ~7 in. tall!</div></div>
        </div>
        <div style={{ fontSize: 28, opacity: 0.7, marginTop: 6 }}>source: Hockey Hall of Fame</div>
      </Card>}
      {t >= T.baby + 0.3 && t < T.own - 0.05 && <Card age={t - T.baby - 0.3}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 30 }}>
          <svg width={170} height={170} viewBox="-85 -85 170 170"><circle r={70} fill="#ffe0c2" stroke={INK} strokeWidth={7} /><path d="M-20 -72 Q0 -95 10 -70" stroke={INK} strokeWidth={6} fill="none" />
            <path d="M-35 -5 Q-25 -15 -15 -5 M15 -5 Q25 -15 35 -5" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" /><circle cx={0} cy={30} r={16} fill="#7cc8ff" stroke={INK} strokeWidth={5} /><ellipse cx={-45} cy={18} rx={13} ry={8} fill="#ff7aa2" opacity={0.6} /><ellipse cx={45} cy={18} rx={13} ry={8} fill="#ff7aa2" opacity={0.6} /></svg>
          <div style={{ textAlign: "left" }}><div style={{ fontSize: 96, lineHeight: 1, color: "#ff7aa2", WebkitTextStroke: `6px ${INK}`, paintOrder: "stroke fill" }}>1996</div><div style={{ fontSize: 46 }}>baby splash!</div></div>
        </div>
        <div style={{ fontSize: 28, opacity: 0.6, marginTop: 6 }}>source: NHL.com</div>
      </Card>}
      {/* cereal rain into the cup */}
      {t >= T.cereal + 0.3 && t < T.milk && <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{Array.from({ length: 22 }).map((_, i) => {
        const a = t - T.cereal - 0.3 - i * 0.04; if (a < 0) return null; const x = 640 + ((i * 53) % 260), y = -40 + a * 1500; if (y > 1000) return null;
        return <circle key={i} cx={x} cy={y} r={20} fill={["#ffd23f", "#ff7aa2", "#7cc8ff", "#9be15d"][i % 4]} stroke={INK} strokeWidth={5} />;
      })}</svg>}
      {flash > 0 && <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: flash }} />}

      {!outro && chunk && <KidCaption text={chunk.map((w) => w.display).join(" ")} age={t - chunk[0].start} color={chunk.some((w) => w.keyword) ? "#ffd23f" : "#fff"} y={1560} />}
      {outro && <KidCaption text={t < OUTRO + 1.4 ? "FOLLOW FOR MORE!" : "DID YOU FIND THE OCTOPUS?"} age={t < OUTRO + 1.4 ? t - OUTRO : t - OUTRO - 1.4} color="#ffd23f" y={250} />}
      <Watermark t={t} tag="CUP DAY" />
      {whip > 0 && <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: whip * 0.2 }} />}
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: interpolate(t, [HEADS_CUPDAY_FRAMES / FPS - 0.3, HEADS_CUPDAY_FRAMES / FPS], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
    </AbsoluteFill>
  );
};
