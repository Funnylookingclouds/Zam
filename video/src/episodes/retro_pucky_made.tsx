// "How Pucky Is Made" – ~17 s 1930s retro special in a sepia puck factory. Clubby (foreman) walks through the steps:
// rubber + carbon black ("black coal dust") → pressed in a hot mold → logo printed on (Encyclopedia.com / MadeHow).
// Everything is sepia until the logo stamp lands: the ZAM logo is the ONLY thing in full colour (animated shine,
// colour rays, confetti) and Pucky swells with pride. Ends on a callback: "Now you get slap-shot." "BEST. DAY. EVER!"
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import WORDS_RAW from "../data/pucky_made_words.json";
import { KID_FONT, RetroCtx, useKidFont } from "../heads/Heads";
import { DRAW, Mood, mouthOpen } from "../mascots/Gang";
import { W, clamp, ease } from "./heads_cupday";
import { FilmOverlay, RetroDefs } from "./retro_sheet";
import { Octo, Word } from "./retro_puckyday";

const FPS = 60, BEAT = 60 / 130;
const INK = "#1f1810";
const RAW = WORDS_RAW as W[];
const PLACE: Record<string, number> = { c_step1: 0.5, c_step2: 3.5, p_done: 6.3, c_step3: 7.3, p_official: 10.35, c_great: 11.4, p_best: 13.55 };
const SRC: Record<string, [number, number]> = {};
RAW.forEach((w) => { const s = SRC[w.segment]; SRC[w.segment] = s ? [s[0], w.end] : [w.start, w.end]; });
const WORDS: W[] = RAW.map((w) => { const d = PLACE[w.segment] - SRC[w.segment][0]; return { ...w, start: w.start + d, end: w.end + d }; });
const seg = (id: string) => WORDS.find((w) => w.segment === id)!.start;
const wIn = (id: string, d: string) => WORDS.find((w) => w.segment === id && w.display.toLowerCase().replace(/[^a-z0-9']/g, "").startsWith(d))!.start;
const T = {
  rubber: wIn("c_step1", "rubber"), coal: wIn("c_step1", "coal"), step2: seg("c_step2"), mold: wIn("c_step2", "mold"), open: 5.95,
  done: seg("p_done"), step3: seg("c_step3"), logoW: wIn("c_step3", "logo"), stamp: 9.75, official: seg("p_official"), great: seg("c_great"), best: seg("p_best"),
};
const FOLLOW = 14.75, END = 16.8;
export const RETRO_PUCKY_MADE_FRAMES = Math.round(END * FPS);
type Who = "pucky" | "clubby";
const CODE: Record<string, Who> = { p: "pucky", c: "clubby" };
const rnd = (k: number) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const SEGWORDS: Record<string, W[]> = {};
WORDS.forEach((w) => { (SEGWORDS[w.segment] ??= []).push(w); });
const CHUNKS: W[][] = (() => {
  const out: W[][] = []; let cur: W[] = [];
  WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (cur.length === 3 || /[.?!,:]$/.test(w.display) || !n || n.segment !== w.segment) { out.push(cur); cur = []; } });
  return out;
})();
const hopOnBeat = (t: number, h: number) => Math.abs(Math.sin(Math.PI * t / BEAT)) * h;

// ---------------- factory set ----------------
export const Gear: React.FC<{ x: number; y: number; r: number; a: number }> = ({ x, y, r, a }) => <g transform={`translate(${x},${y}) rotate(${a})`}>
  {Array.from({ length: 10 }).map((_, i) => <rect key={i} x={-r * 0.14} y={-r - r * 0.22} width={r * 0.28} height={r * 0.4} fill="#8f7f5e" stroke={INK} strokeWidth={5} transform={`rotate(${i * 36})`} />)}
  <circle r={r} fill="#8f7f5e" stroke={INK} strokeWidth={6} /><circle r={r * 0.32} fill="#cdbd98" stroke={INK} strokeWidth={5} />
</g>;
export const Factory: React.FC<{ t: number; belt: number }> = ({ t, belt }) => <g>
  <rect width={1080} height={1920} fill="#d8caa9" />
  {Array.from({ length: 24 }).map((_, r) => <path key={r} d={`M0 ${r * 60} H1080`} stroke="#c4b48f" strokeWidth={4} />)}
  {Array.from({ length: 24 }).map((_, r) => Array.from({ length: 8 }).map((__, c) => <path key={`${r}-${c}`} d={`M${c * 150 + (r % 2) * 75} ${r * 60} v60`} stroke="#c4b48f" strokeWidth={4} />))}
  {/* windows + pipes + gears */}
  {[160, 920].map((x) => <g key={x}><rect x={x - 90} y={260} width={180} height={240} rx={90} fill="#efe4cc" stroke={INK} strokeWidth={8} /><path d={`M${x} 260 V500 M${x - 90} 380 H${x + 90}`} stroke={INK} strokeWidth={6} /></g>)}
  <path d="M0 640 H380 Q420 640 420 600 V140" stroke={INK} strokeWidth={34} fill="none" /><path d="M0 640 H380 Q420 640 420 600 V140" stroke="#a89670" strokeWidth={20} fill="none" />
  <path d="M1080 700 H700 Q660 700 660 660 V140" stroke={INK} strokeWidth={34} fill="none" /><path d="M1080 700 H700 Q660 700 660 660 V140" stroke="#a89670" strokeWidth={20} fill="none" />
  <Gear x={540} y={330} r={90} a={t * 90} /><Gear x={680} y={420} r={55} a={-t * 150 + 10} /><Gear x={410} y={440} r={50} a={-t * 160} />
  {Array.from({ length: 3 }).map((_, i) => { const a = (t * 0.6 + i / 3) % 1; return <circle key={i} cx={420 + Math.sin(a * 6 + i) * 20} cy={140 - a * 160} r={30 + a * 50} fill="#efe9dc" stroke={INK} strokeWidth={5} opacity={1 - a} />; })}
  <rect x={0} y={780} width={1080} height={70} fill="#efe4cc" stroke={INK} strokeWidth={7} />
  <text x={540} y={832} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={46} fill={INK}>ZAM PUCK WORKS · EST. 1892</text>
  {/* floor + conveyor belt */}
  <rect x={0} y={850} width={1080} height={1070} fill="#cdbd98" />
  <rect x={-20} y={1500} width={1120} height={60} rx={30} fill="#5f574a" stroke={INK} strokeWidth={8} />
  {Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={((i * 90 + belt) % 1260) - 90} cy={1530} r={18} fill="#8f7f5e" stroke={INK} strokeWidth={5} />)}
  <path d="M0 1500 H1080" stroke="#8f7f5e" strokeWidth={6} />
</g>;
const Vat: React.FC<{ x: number; y: number; t: number; dust: boolean }> = ({ x, y, t, dust }) => <g transform={`translate(${x},${y})`}>
  <path d="M-200 -120 L-170 120 Q0 160 170 120 L200 -120 Z" fill="#8f7f5e" stroke={INK} strokeWidth={9} />
  <ellipse cx={0} cy={-120} rx={200} ry={44} fill={dust ? "#1a1612" : "#5a5248"} stroke={INK} strokeWidth={9} />
  {[0, 1, 2].map((i) => <path key={i} d={`M${-120 + i * 100 + Math.sin(t * 6 + i) * 20} -128 q30 -16 60 0`} stroke="#3a342b" strokeWidth={8} fill="none" />)}
  <g transform={`rotate(${Math.sin(t * 5) * 22} 0 -120)`}><path d="M0 -120 V-380" stroke={INK} strokeWidth={22} strokeLinecap="round" /><path d="M0 -120 V-380" stroke="#a89670" strokeWidth={10} strokeLinecap="round" /></g>
  <text x={0} y={30} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={44} fill="#efe4cc">RUBBER</text>
</g>;
const Dust: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => <g>{Array.from({ length: 14 }).map((_, i) => {
  const a = (t * 1.4 + i / 14) % 1;
  return <circle key={i} cx={x + (rnd(i) - 0.5) * 120} cy={y + a * 300} r={6 + rnd(i * 3) * 8} fill="#1a1612" opacity={1 - a * 0.5} />;
})}<rect x={x - 70} y={y - 90} width={140} height={90} rx={10} fill="#5a5248" stroke={INK} strokeWidth={7} /><text x={x} y={y - 32} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={28} fill="#efe4cc">COAL DUST</text></g>;
/** hydraulic mold press; k = 0 open .. 1 closed. */
const Press: React.FC<{ x: number; y: number; k: number; steam: number; t: number; label: string }> = ({ x, y, k, steam, t, label }) => <g transform={`translate(${x},${y})`}>
  <rect x={-300} y={-620} width={60} height={680} fill="#6d6250" stroke={INK} strokeWidth={8} /><rect x={240} y={-620} width={60} height={680} fill="#6d6250" stroke={INK} strokeWidth={8} />
  <rect x={-320} y={-680} width={640} height={80} rx={12} fill="#6d6250" stroke={INK} strokeWidth={8} />
  <rect x={-40} y={-600} width={80} height={140 + k * 230} fill="#a89670" stroke={INK} strokeWidth={7} />
  <rect x={-220} y={-460 + k * 230} width={440} height={130} rx={14} fill="#3a342b" stroke={INK} strokeWidth={8} />
  <text x={0} y={-378 + k * 230} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={40} fill="#efe4cc">{label}</text>
  <rect x={-240} y={-10} width={480} height={70} rx={12} fill="#3a342b" stroke={INK} strokeWidth={8} />
  {steam > 0 && Array.from({ length: 6 }).map((_, i) => { const a = (t * 1.2 + i / 6) % 1; return <ellipse key={i} cx={(i % 2 ? 1 : -1) * (250 + a * 120)} cy={-120 - a * 300} rx={60} ry={42} fill="#fbf7ee" stroke={INK} strokeWidth={4} opacity={steam * (1 - a)} />; })}
</g>;

// ---------------- the colour logo (drawn OUTSIDE the sepia filter) ----------------
const Logo: React.FC<{ t: number; s?: number }> = ({ t, s = 1 }) => {
  const sh = ((t * 0.8) % 1.6) - 0.3; // shine sweep
  return <g transform={`scale(${s})`}>
    <defs>
      <linearGradient id="lgGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe36e" /><stop offset="0.55" stopColor="#f5b700" /><stop offset="1" stopColor="#c47d00" /></linearGradient>
      <linearGradient id="lgShine" x1="0" y1="0" x2="1" y2="0"><stop offset={Math.max(0, sh - 0.12)} stopColor="#fff" stopOpacity={0} /><stop offset={Math.min(1, Math.max(0, sh))} stopColor="#fff" stopOpacity={0.85} /><stop offset={Math.min(1, sh + 0.12)} stopColor="#fff" stopOpacity={0} /></linearGradient>
      <clipPath id="lgClip"><path d="M-150 -170 H150 V20 Q150 130 0 190 Q-150 130 -150 20 Z" /></clipPath>
    </defs>
    <path d="M-150 -170 H150 V20 Q150 130 0 190 Q-150 130 -150 20 Z" fill="url(#lgGold)" stroke="#1a0f05" strokeWidth={14} />
    <path d="M-120 -140 H120 V16 Q120 108 0 156 Q-120 108 -120 16 Z" fill="#e63946" stroke="#1a0f05" strokeWidth={8} />
    <path d={`M0 -128 L${14} -92 L52 -92 L22 -70 L34 -32 L0 -54 L-34 -32 L-22 -70 L-52 -92 L-14 -92 Z`} fill="#3ad7ff" stroke="#1a0f05" strokeWidth={6} strokeLinejoin="round" transform={`rotate(${Math.sin(t * 4) * 10} 0 -78)`} />
    <text x={0} y={70} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={118} fill="#fff" stroke="#1a0f05" strokeWidth={12} paintOrder="stroke" letterSpacing={2}>ZAM</text>
    <rect x={-200} y={-200} width={400} height={420} fill="url(#lgShine)" clipPath="url(#lgClip)" />
  </g>;
};
const ColorBurst: React.FC<{ age: number; x: number; y: number }> = ({ age, x, y }) => {
  if (age < 0) return null;
  const C = ["#e63946", "#f5b700", "#3ad7ff", "#7cdc5a", "#ff7ac8"];
  const fade = age < 1.2 ? 1 : Math.max(0, 1 - (age - 1.2) / 0.8);
  return <g opacity={fade}>
    {Array.from({ length: 16 }).map((_, i) => <path key={i} d={`M${x} ${y} L${x + Math.cos(i * 0.3927 + age) * 1400} ${y + Math.sin(i * 0.3927 + age) * 1400} L${x + Math.cos(i * 0.3927 + 0.16 + age) * 1400} ${y + Math.sin(i * 0.3927 + 0.16 + age) * 1400} Z`} fill={C[i % 5]} opacity={0.22 * Math.min(1, age / 0.2)} />)}
    {Array.from({ length: 40 }).map((_, i) => { const a = i * 2.4, sp = 300 + rnd(i) * 600, g = Math.min(age, 2); return <rect key={`c${i}`} x={x + Math.cos(a) * sp * g} y={y + Math.sin(a) * sp * g * 0.7 + 400 * g * g} width={18} height={30} fill={C[i % 5]} stroke="#1a0f05" strokeWidth={3} transform={`rotate(${age * 400 + i * 30} ${x + Math.cos(a) * sp * g} ${y + Math.sin(a) * sp * g * 0.7 + 400 * g * g})`} />; })}
  </g>;
};
const Card: React.FC<{ top: number; age: number; big: string; small: string; src?: string; rot?: number }> = ({ top, age, big, small, src, rot = 3 }) => age < 0 ? null : (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", fontFamily: KID_FONT, fontWeight: 700 }}>
    <div style={{ transform: `scale(${ease(age / 0.22, 2.2)}) rotate(${rot}deg)`, padding: "10px 40px 16px", background: "#1a130b", color: "#efe4cc", border: "8px solid #efe4cc", borderRadius: 24, textAlign: "center", maxWidth: 900 }}>
      <div style={{ fontSize: 70, lineHeight: 1.05, color: "#f5c542" }}>{big}</div>
      <div style={{ fontSize: 38, letterSpacing: 2 }}>{small}</div>
      {src && <div style={{ fontSize: 26, color: "#bfae8a" }}>source: {src}</div>}</div></div>
);

type Sc = "mix" | "press" | "done" | "stamp" | "proud" | "outro";
type Shot = { from: number; sc: Sc; cam: [number, number, number] };
const SHOTS: Shot[] = [
  { from: 0, sc: "mix", cam: [540, 1150, 1.0] },
  { from: T.coal - 0.1, sc: "mix", cam: [640, 1150, 1.3] },
  { from: T.step2 - 0.1, sc: "press", cam: [540, 1150, 1.0] },
  { from: T.open - 0.05, sc: "done", cam: [620, 1250, 1.5] },
  { from: T.step3 - 0.1, sc: "stamp", cam: [540, 1150, 1.0] },
  { from: T.official - 0.1, sc: "proud", cam: [580, 1150, 1.25] },
  { from: T.great - 0.1, sc: "proud", cam: [540, 1150, 1.0] },
  { from: FOLLOW - 0.05, sc: "outro", cam: [540, 1150, 1.0] },
];
type Cast = { who: Who; x: number; y: number; s?: number; mood?: Mood; flip?: boolean; rot?: number; hop?: number; sq?: number; arm?: number; logo?: boolean; cap?: boolean; tear?: boolean };

export const RetroPuckyMade: React.FC = () => {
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
  const slam = (at: number) => tq >= at && tq < at + 0.3;
  const shake = slam(T.mold) || slam(T.stamp) ? (rnd(ffr * 5) - 0.5) * 44 : 0;
  const camT = { tx: 540 - cx * cz + jx + shake, ty: 960 - cy * cz + jy, z: cz };
  const cam = `translate(${camT.tx}, ${camT.ty}) scale(${camT.z})`;

  const BELT = 1500; // conveyor top
  const PY = BELT - 140; // Pucky origin on the belt
  const cast: Cast[] = [];
  let props: React.ReactNode = null;
  let front: React.ReactNode = null;
  const sc = S.sc;
  const stamped = tq >= T.stamp;
  const belt = sc === "mix" ? tq * 60 : sc === "press" ? 0 : tq * 120;
  if (sc === "mix") {
    cast.push({ who: "clubby", x: 250, y: 1330, s: 0.95, mood: "talk", cap: true, arm: 30 });
    props = <g><Vat x={700} y={1330} t={tq} dust={tq >= T.coal} />{tq >= T.coal - 0.3 && <Dust x={700} y={900} t={tq} />}
      <Word x={720} y={880} age={tq - T.rubber - 0.2} text="SPLORT!" size={100} rot={6} /><Octo x={1010} y={1680} t={tq} s={0.42} /></g>;
  } else if (sc === "press") {
    const k = tq < T.mold - 0.2 ? 0 : clamp((tq - T.mold + 0.2) / 0.2);
    cast.push({ who: "clubby", x: 170, y: 1330, s: 0.85, mood: tq >= T.mold ? "determined" : "talk", cap: true, arm: 50 });
    front = <Press x={640} y={BELT - 60} k={k} steam={tq >= T.mold ? 1 : 0} t={tq} label="HOT MOLD" />;
    props = <g><path d={`M440 ${BELT - 70} H840`} stroke={INK} strokeWidth={0} /><g transform={`translate(640,${BELT - 110})`}><ellipse rx={120} ry={30} fill="#1a1612" stroke={INK} strokeWidth={6} /></g>
      <Word x={640} y={760} age={tq - T.mold} text="KA-CHUNK!" size={120} rot={-6} /></g>;
  } else if (sc === "done") {
    cast.push({ who: "pucky", x: 620, y: PY, s: 0.85, mood: tq >= T.done ? "dizzy" : "shock", sq: tq < T.open + 0.2 ? 0.12 : 0 });
    props = <g>{Array.from({ length: 4 }).map((_, i) => { const a = (tq * 1.2 + i / 4) % 1; return <ellipse key={i} cx={620 + (i % 2 ? 1 : -1) * (150 + a * 80)} cy={PY - 80 - a * 260} rx={50} ry={34} fill="#fbf7ee" stroke={INK} strokeWidth={4} opacity={1 - a} />; })}
      <Word x={620} y={1010} age={tq - T.open} text="POP!" size={110} rot={6} /></g>;
  } else if (sc === "stamp") {
    const down = stamped ? Math.max(0, 1 - (tq - T.stamp - 0.15) / 0.3) : clamp((tq - T.stamp + 0.25) / 0.25);
    cast.push({ who: "clubby", x: 170, y: 1330, s: 0.85, mood: stamped ? "wow" : "talk", cap: true, arm: 40 });
    cast.push({ who: "pucky", x: 640, y: PY, s: 0.85, mood: stamped ? "starry" : tq >= T.logoW ? "scared" : "wow", sq: slam(T.stamp) ? 0.18 : 0, logo: stamped });
    front = <g transform={`translate(640,${BELT - 60})`}>
      <rect x={-30} y={-1100} width={60} height={560 + down * 330} fill="#a89670" stroke={INK} strokeWidth={7} />
      <rect x={-170} y={-560 + down * 330} width={340} height={110} rx={14} fill="#3a342b" stroke={INK} strokeWidth={8} />
      <text x={0} y={-490 + down * 330} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={40} fill="#efe4cc">LOGO</text>
    </g>;
    props = <Word x={640} y={800} age={tq - T.stamp} text="KA-CHUNK!" size={120} rot={6} />;
  } else if (sc === "proud") {
    const grow = 1 + 0.2 * ease(clamp((tq - T.official) / 0.4), 2);
    const callback = tq >= T.great;
    cast.push({ who: "clubby", x: 200, y: 1330, s: 0.9, mood: callback ? "smug" : "wow", cap: true, arm: callback ? 60 : 20 });
    cast.push({ who: "pucky", x: 640, y: PY, s: 0.85 * grow, mood: tq >= T.best ? "laugh" : callback ? "starry" : "proud", logo: true, tear: !callback, hop: tq >= T.best ? hopOnBeat(t, 160) : hopOnBeat(t, 20), arm: 70 });
    props = <Word x={640} y={860} age={tq - T.best} text="BEST DAY EVER!" size={96} rot={-5} />;
  } else {
    cast.push({ who: "clubby", x: 230, y: 1330, s: 0.85, mood: "laugh", cap: true, hop: hopOnBeat(t + BEAT / 2, 80), rot: Math.sin(2 * Math.PI * t / BEAT) * 10 });
    cast.push({ who: "pucky", x: 660, y: PY, s: 1.0, mood: "laugh", logo: true, hop: hopOnBeat(t, 220), arm: Math.sin(2 * Math.PI * t / BEAT) * 60, rot: Math.sin(Math.PI * t / BEAT) * 10 });
    props = <Octo x={60} y={1000} t={tq} s={0.45} />;
  }

  // per-character transforms (needed twice: sepia body + colour logo layer)
  const tf = (c: Cast) => {
    const talk = spk === c.who, open = mouth(c.who);
    const bounce = talk && !c.hop ? Math.abs(Math.sin(tq * 14)) * 10 : 0;
    const sq = c.sq ?? (talk ? open * 0.08 : 0);
    const s = (c.s ?? 1) * 1.55;
    return { open, talk, sq, s, str: `translate(${c.x},${c.y - bounce - (c.hop ?? 0)}) rotate(${c.rot ?? 0}) scale(${s * (c.flip ? -1 : 1) * (1 + sq)},${s * (1 - sq)})` };
  };
  const draw = (c: Cast) => {
    const Dr = DRAW[c.who];
    const { open, talk, s, str } = tf(c);
    const arm = c.arm !== undefined ? c.arm + (talk ? Math.sin(tq * 16) * 14 : 0) : talk ? Math.sin(tq * 16) * 26 : Math.sin(tq * 4 + c.x) * 8;
    return <g key={c.who}>
      <ellipse cx={c.x} cy={c.y + 150 * s * 0.85} rx={130 * s * 0.8} ry={16 * s * 0.6} fill={INK} opacity={0.3} />
      <g transform={str}>
        <Dr p={{ open, blink: (ffr + Math.round(c.x)) % 37 === 0, look: spk && spk !== c.who ? 10 : 0, arm, mood: c.mood ?? "talk", t: tq }} />
        {c.cap && <g transform="translate(0,-142)"><path d="M-44 0 Q-44 -46 0 -46 Q44 -46 44 0 Z" fill="#5f574a" stroke={INK} strokeWidth={5} /><path d="M-44 0 H70 Q76 8 64 10 H-44 Z" fill="#3a342b" stroke={INK} strokeWidth={5} /></g>}
        {c.tear && <path d={`M-30 6 q-8 ${20 + (tq * 40) % 30} 0 ${40 + (tq * 40) % 30} q8 -20 0 -${40 + (tq * 40) % 30}`} fill="#fff" stroke={INK} strokeWidth={3} />}
      </g>
    </g>;
  };
  const colourLayer = cast.filter((c) => c.logo).map((c) => <g key={`l${c.who}`} transform={tf(c).str}><g transform="translate(0,-41) scale(0.36,0.135)"><Logo t={tq} /></g></g>);
  const pk = cast.find((c) => c.who === "pucky");

  const chunk = CHUNKS.find((c, k) => t >= c[0].start - 0.04 && t < (CHUNKS[k + 1]?.[0].start ?? 99) - 0.04 && t <= c[c.length - 1].end + 0.4);
  const flick = 0.05 + rnd(ffr * 3) * 0.08;
  const outro = tq >= FOLLOW;
  const iris = interpolate(tq, [END - 0.55, END - 0.1], [1400, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const musicVol = (f: number) => { const tt = f / FPS; return tt < 0.5 ? 0.6 : tt < T.stamp ? 0.22 : tt < T.stamp + 0.15 ? 0 : tt < T.great ? 0.6 : tt < FOLLOW ? 0.3 : 0.7; };
  const logoAge = tq - T.stamp;
  // big logo: flies out of the stamp, hangs above Pucky (screen space, never over faces/captions)
  const bigLogo = logoAge >= 0 && (sc === "stamp" || sc === "proud" || sc === "outro");

  return (
    <AbsoluteFill style={{ background: "#0b0805", overflow: "hidden" }}>
      {Object.keys(PLACE).map((id) => <Sequence key={id} from={Math.round(PLACE[id] * FPS)}><Audio src={staticFile("ep/pucky_made_retro.mp3")} startFrom={Math.max(0, Math.round((SRC[id][0] - 0.03) * FPS))} endAt={Math.round((SRC[id][1] + 0.08) * FPS)} /></Sequence>)}
      <Audio src={staticFile("music_pucky_bounce_long.mp3")} volume={musicVol} />
      <Audio src={staticFile("sfx/film_crackle_long.wav")} volume={0.22} />
      <Audio src={staticFile("sfx/horn.wav")} volume={0.3} endAt={45} />
      {SHOTS.slice(1).map((s) => <Sequence key={s.from} from={Math.round(s.from * FPS)} durationInFrames={30}><Audio src={staticFile("whoosh.wav")} volume={0.22} /></Sequence>)}
      <Sequence from={Math.round((T.rubber + 0.2) * FPS)} durationInFrames={40}><Audio src={staticFile("pop.wav")} volume={0.5} /></Sequence>
      <Sequence from={Math.round(T.coal * FPS)} durationInFrames={60}><Audio src={staticFile("sfx/scrape.wav")} volume={0.35} /></Sequence>
      <Sequence from={Math.round(T.mold * FPS)} durationInFrames={60}><Audio src={staticFile("brand/impact.wav")} volume={0.75} /></Sequence>
      <Sequence from={Math.round((T.mold + 0.1) * FPS)} durationInFrames={60}><Audio src={staticFile("sfx/scrape.wav")} volume={0.4} /></Sequence>
      <Sequence from={Math.round(T.open * FPS)} durationInFrames={40}><Audio src={staticFile("sfx/boing.wav")} volume={0.45} /></Sequence>
      <Sequence from={Math.round((T.stamp - 0.25) * FPS)} durationInFrames={30}><Audio src={staticFile("brand/riser.wav")} volume={0.35} /></Sequence>
      <Sequence from={Math.round(T.stamp * FPS)} durationInFrames={60}><Audio src={staticFile("brand/impact.wav")} volume={0.8} /></Sequence>
      <Sequence from={Math.round((T.stamp + 0.1) * FPS)} durationInFrames={90}><Audio src={staticFile("sfx/chime.wav")} volume={0.55} /></Sequence>
      <Sequence from={Math.round((T.stamp + 0.15) * FPS)} durationInFrames={150}><Audio src={staticFile("sfx/crowd.wav")} volume={0.35} /></Sequence>
      <Sequence from={Math.round((T.best + 0.5) * FPS)} durationInFrames={70}><Audio src={staticFile("brand/rimshot.wav")} volume={0.5} /></Sequence>

      <RetroCtx.Provider value={true}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <RetroDefs />
          <g transform={cam}>
            <g filter="url(#retroInk)">
              <Factory t={tq} belt={belt} />
              {props}
              {cast.map(draw)}
              {front}
            </g>
            {/* ---- colour layer (unfiltered) ---- */}
            {pk && <ColorBurst age={logoAge} x={pk.x} y={pk.y - 40} />}
            {colourLayer}
          </g>
          {bigLogo && <g transform={`translate(540,${interpolate(logoAge, [0, 0.35], [1250, 470], { extrapolateRight: "clamp" })}) scale(${ease(clamp(logoAge / 0.35), 2.2) * (1 + Math.sin(tq * 6) * 0.03)}) rotate(${Math.sin(tq * 3) * 4})`}><Logo t={tq} s={1.05} /></g>}
        </svg>
      </RetroCtx.Provider>

      {chunk && !outro && <div style={{ position: "absolute", top: 1560, left: 60, right: 170, textAlign: "center" }}>
        <span style={{ display: "inline-block", padding: "12px 28px", background: "#1a130b", border: "6px solid #efe4cc", borderRadius: 18, fontFamily: KID_FONT, fontWeight: 700, fontSize: 80, lineHeight: 1.1, color: "#efe4cc", letterSpacing: 2, transform: `scale(${t - chunk[0].start < 0.08 ? 0.9 + (t - chunk[0].start) * 1.25 : 1})` }}>
          {chunk.map((w, k) => <span key={k} style={{ color: w.keyword ? "#f5c542" : undefined }}>{(k ? " " : "") + w.display.replace(/^…/, "").toUpperCase()}</span>)}</span></div>}

      {(sc === "press" || sc === "done") && <Card top={250} age={tq - T.mold - 0.15} big="RUBBER + CARBON BLACK" small="PRESSED IN A HOT MOLD · LOGO PRINTED AFTER" src="How Products Are Made" rot={-2} />}

      {tq < T.coal - 0.15 && <div style={{ position: "absolute", top: 170, left: 50, right: 50, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700 }}>
        <div style={{ display: "inline-block", padding: "14px 30px", background: "#efe4cc", color: INK, border: `8px solid ${INK}`, borderRadius: 20, fontSize: 84, lineHeight: 1.05, transform: `rotate(-2deg) scale(${ease(t / 0.2, 2)})`, boxShadow: `10px 10px 0 ${INK}` }}>HOW IS<br /><span style={{ color: "#b07d12" }}>PUCKY</span> MADE?!</div></div>}

      {outro && <div style={{ position: "absolute", top: 820, width: 1080, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, color: INK }}>
        <div style={{ display: "inline-block", padding: "14px 34px", background: "#efe4cc", border: `8px solid ${INK}`, borderRadius: 22, boxShadow: `10px 10px 0 ${INK}`, transform: `rotate(-2deg) scale(${ease((tq - FOLLOW) / 0.2, 2)})` }}>
          <div style={{ fontSize: 88, lineHeight: 1.05 }}>FOLLOW FOR MORE!</div>
          {tq >= FOLLOW + 0.8 && <div style={{ fontSize: 50, marginTop: 10, color: "#8a5f0a" }}>DID YOU FIND THE OCTOPUS?</div>}
        </div></div>}

      <FilmOverlay seed={ffr} />
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: flick }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs><mask id="irisPM"><rect width={1080} height={1920} fill="#fff" /><circle cx={540} cy={1100} r={iris} fill="#000" /></mask></defs>
        <rect width={1080} height={1920} fill="#0b0805" mask="url(#irisPM)" />
      </svg>
      <div style={{ position: "absolute", top: 60, left: 50, padding: "6px 16px", border: "4px solid #efe4cc", borderRadius: 12, fontFamily: KID_FONT, fontWeight: 700, fontSize: 30, color: "#efe4cc", background: "#1a130bcc", letterSpacing: 2 }}>ZAM · HOW PUCKY IS MADE</div>
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: interpolate(t, [END - 0.1, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
    </AbsoluteFill>
  );
};
