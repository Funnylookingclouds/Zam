// AI Bounce in "ZAM Heads" style – "The Pet Rock" (A/B test vs. the paper-board version).
// Cast: Gary (70s salesman), Bouncy (AI Bounce ball), Snarky (deadpan cat), Rocky (the Pet Rock, silent).
// Set: neon 70s disco bar. Facts: 1975, $3.95, breathing-hole box, ~1.5 million sold in months, Gary Dahl became a
// millionaire (CBC Archives, Mental Floss, CNN Money 2015).
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import WORDS_RAW from "../data/heads_petrock_words.json";
import ENV from "../data/heads_petrock_env.json";
import { Bouncer, HeadP, INK, KID_FONT, LitDefs, Mood, useKidFont } from "../heads/Heads";
import { IDEA_HEADS, IdeaWho } from "../heads/IdeaHeads";
import { W, clamp, ease } from "./heads_cupday";
import { COLS, LedBoard, rnd, Spark, Streak } from "./heads_cupday_neon";

const WORDS = WORDS_RAW as W[];
const ENVS = ENV as Record<string, number[]>;
const FPS = 60;
const OUTRO = WORDS[WORDS.length - 1].end + 0.6;
export const HEADS_PETROCK_FRAMES = Math.round((OUTRO + 3) * FPS);
const DUR = HEADS_PETROCK_FRAMES / FPS;
const seg = (id: string) => WORDS.find((w) => w.segment === id)!.start;
const segEnd = (id: string) => WORDS.filter((w) => w.segment === id).slice(-1)[0].end;
const wIn = (id: string, d: string) => WORDS.find((w) => w.segment === id && w.display.toLowerCase().replace(/[^a-z0-9$.']/g, "").startsWith(d))!.start;
const CODE: Record<string, IdeaWho> = { g: "gary", y: "bouncy", s: "snarky" };
const PRE: Record<string, string> = { gary: "g", bouncy: "y", snarky: "s" };

const T = {
  rock: seg("y_rock"), pet: seg("g_pet"), sRock: seg("s_rock"), holes: seg("g_holes"), price: wIn("g_holes", "$3.95"), breath: wIn("g_holes", "breathing"),
  sFor: seg("s_for"), sitLine: seg("g_sit"), sit: wIn("g_sit", "sit"), sat: seg("y_sat"), already: seg("s_already"), stay: seg("g_stay"),
  good: seg("y_good"), deadLine: seg("g_dead"), dead: wIn("g_dead", "dead"), best: seg("y_best"), ever: wIn("y_best", "ever"),
  million: seg("g_million"), sold: wIn("g_million", "sold"), rich: seg("g_rich"), mil: wIn("g_rich", "millionaire"), want: seg("s_want"), wantW: wIn("s_want", "want"),
};

const POS: Record<IdeaWho, { x: number; y: number; s: number }> = {
  gary: { x: 225, y: 1400, s: 1.0 }, rocky: { x: 545, y: 1330, s: 0.6 }, bouncy: { x: 862, y: 1400, s: 0.94 }, snarky: { x: 735, y: 1035, s: 0.66 },
};
const LEADS: IdeaWho[] = ["gary", "bouncy", "snarky", "rocky"];
const RIM: Record<IdeaWho, string> = { gary: "#ffa94d", bouncy: "#2fe6ff", snarky: "#ff4fd8", rocky: "#fff3c4" };
const SPOTC: Record<IdeaWho, string> = { gary: "#ffe2c9", bouncy: "#c4f6ff", snarky: "#ffd0f4", rocky: "#fff3c4" };

type Shot = { from: number; who?: IdeaWho; at?: [number, number]; z: number; rot?: number; whip?: boolean };
const SHOTS: Shot[] = [
  { from: 0, who: "rocky", z: 1.75, rot: -3 },
  { from: T.pet - 0.05, who: "gary", z: 1.8, rot: 5, whip: true },
  { from: T.sRock - 0.05, who: "snarky", z: 2.0, rot: -4, whip: true },
  { from: T.holes - 0.05, at: [470, 1250], z: 1.3, rot: 3, whip: true },
  { from: T.breath - 0.08, who: "rocky", z: 1.9, rot: -5 },
  { from: T.sFor - 0.05, who: "snarky", z: 2.1, whip: true },
  { from: T.sitLine - 0.05, who: "gary", z: 1.7, rot: 6, whip: true },
  { from: T.sit + 0.05, who: "rocky", z: 2.0 },
  { from: T.sat - 0.05, who: "bouncy", z: 1.8, rot: -6, whip: true },
  { from: T.already - 0.05, who: "snarky", z: 2.1, rot: 3, whip: true },
  { from: T.stay - 0.05, who: "rocky", z: 2.15, rot: -7, whip: true },
  { from: T.good - 0.05, who: "bouncy", z: 1.85, rot: 6, whip: true },
  { from: T.deadLine - 0.05, who: "gary", z: 1.7, rot: -4, whip: true },
  { from: T.dead + 0.05, who: "rocky", z: 2.0, rot: 4 },
  { from: T.best - 0.05, at: [560, 1230], z: 1.15, whip: true },
  { from: T.million - 0.05, who: "gary", z: 1.45, rot: 4, whip: true },
  { from: T.mil - 0.06, who: "gary", z: 1.95, rot: -6 },
  { from: T.want - 0.05, who: "snarky", z: 1.95, rot: 3, whip: true },
  { from: OUTRO, at: [540, 1220], z: 1.0 },
];
const HOT = [T.rock + 0.6, T.pet + 0.6, T.price, T.breath, T.sat, T.stay, T.dead, T.ever, T.sold, T.mil, T.wantW];
const SHAKES = [T.breath + 0.15, T.sat, T.stay + 0.1, T.dead + 0.1, T.ever, T.mil];
const BURSTS = [0.15, T.sat, T.ever, T.mil, OUTRO];
const BOX = { drop: T.breath, lift: T.sitLine - 0.15 };
const Stamp2: React.FC<{ age: number; text: string; color?: string }> = ({ age, text, color = "#ff3355" }) => age < 0 || age > 1.3 ? null : (
  <div style={{ position: "absolute", top: 205, left: 0, width: 1080, textAlign: "center", transform: `rotate(-8deg) scale(${interpolate(age, [0, 0.1], [2.2, 1], { extrapolateRight: "clamp" })})`, opacity: clamp((1.3 - age) / 0.3) }}>
    <span style={{ display: "inline-block", padding: "4px 28px", border: `10px solid ${color}`, borderRadius: 16, color, fontFamily: KID_FONT, fontWeight: 700, fontSize: 96, letterSpacing: 3, background: "rgba(10,6,25,0.45)", textShadow: `0 0 20px ${color}` }}>{text}</span>
  </div>
);
const fmt = (n: number) => n.toLocaleString("en-US");

// ---------------- set: neon 70s disco bar ----------------
const DiscoBar: React.FC<{ t: number; spotX: number; spotColor: string; cheer: number }> = ({ t, spotX, spotColor, cheer }) => {
  const shirts = ["#e85d75", "#4f8ef7", "#f2b33d", "#3fbf7f", "#a66cff", "#ff8a3d", "#2ec4b6"];
  const tile = ["#ff4fd8", "#2fe6ff", "#ffd23f", "#a855f7", "#ff8a3d"];
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="dbWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#07041a" /><stop offset="0.55" stopColor="#25103f" /><stop offset="1" stopColor="#3a1450" /></linearGradient>
        <linearGradient id="dbWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b5713c" /><stop offset="1" stopColor="#5a3016" /></linearGradient>
        <linearGradient id="dbCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={spotColor} stopOpacity={0.5} /><stop offset="1" stopColor={spotColor} stopOpacity={0} /></linearGradient>
        <filter id="dbBlur"><feGaussianBlur stdDeviation={2.4} /></filter>
        <filter id="dbGlow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="10" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>
      <rect width={1080} height={1920} fill="url(#dbWall)" />
      {/* disco-ball light spots on the wall */}
      {Array.from({ length: 30 }).map((_, i) => { const a = t * 0.6 + i * 0.7; return <circle key={i} cx={(540 + Math.cos(a) * (200 + (i % 5) * 90) + 1080) % 1080} cy={120 + ((i * 53 + t * 40) % 700)} r={5 + (i % 3) * 4} fill={tile[i % 5]} opacity={0.5} filter="url(#dbBlur)" />; })}
      {/* neon sign */}
      <g filter="url(#dbGlow)">
        <text x={760} y={300} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontStyle="italic" fontSize={120} fill="none" stroke="#ff4fd8" strokeWidth={6} opacity={0.85 + 0.15 * Math.sin(t * 13)}>PET ROCK</text>
        <text x={640} y={370} fontFamily="'Brush Script MT', cursive" fontSize={70} fill="none" stroke="#2fe6ff" strokeWidth={3.5} opacity={0.85}>est. 1975</text>
      </g>
      {/* disco ball */}
      <line x1={250} y1={0} x2={250} y2={90} stroke="#999" strokeWidth={4} />
      <g transform="translate(250,160)">
        <circle r={75} fill="#c9c9d6" stroke={INK} strokeWidth={6} />
        {Array.from({ length: 6 }).map((_, r) => Array.from({ length: 8 }).map((__, c) => { const x = -66 + c * 19 + ((t * 30) % 19), y = -60 + r * 22; return Math.hypot(x, y) < 68 ? <rect key={`${r}${c}`} x={x - 8} y={y - 9} width={16} height={18} fill={(r + c + Math.floor(t * 6)) % 4 ? "#e6e6f0" : tile[(r + c) % 5]} stroke="#7a7a90" strokeWidth={1.5} /> : null; }))}
        <ellipse cx={-25} cy={-30} rx={22} ry={12} fill="#fff" opacity={0.6} />
      </g>
      {/* back bar shelves with bottles (blurred) */}
      <g filter="url(#dbBlur)">
        {[560, 720].map((y) => <rect key={y} x={0} y={y} width={1080} height={16} fill="#6d3d1c" />)}
        {Array.from({ length: 22 }).map((_, i) => { const x = 30 + i * 48, y = i % 2 ? 560 : 720, h = 70 + (i % 4) * 14; return <g key={i}><rect x={x} y={y - h} width={30} height={h} rx={8} fill={shirts[i % 7]} opacity={0.75} /><rect x={x + 9} y={y - h - 24} width={12} height={26} fill={shirts[i % 7]} opacity={0.75} /></g>; })}
        {/* crowd */}
        {Array.from({ length: 12 }).map((_, i) => { const x = 40 + i * 92, y = 900; const b = cheer ? Math.abs(Math.sin(t * 9 + i)) * 18 : Math.sin(t * 1.5 + i) * 2;
          return <g key={i} transform={`translate(${x},${y - b})`}><rect x={-20} y={0} width={40} height={60} rx={16} fill={shirts[i % 7]} stroke="#1a1020" strokeWidth={3} /><circle cx={0} cy={-14} r={19} fill="#fbf7ee" stroke="#1a1020" strokeWidth={3} />
            <circle cx={-6} cy={-15} r={2.6} fill="#1a1020" /><circle cx={6} cy={-15} r={2.6} fill="#1a1020" /></g>; })}
      </g>
      {/* bar counter */}
      <rect x={0} y={980} width={1080} height={200} fill="url(#dbWood)" stroke="#2a1408" strokeWidth={6} />
      <rect x={0} y={970} width={1080} height={26} rx={10} fill="#d9905a" stroke="#2a1408" strokeWidth={5} />
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={40 + i * 180} y={1010} width={140} height={150} rx={10} fill="none" stroke="#7a4420" strokeWidth={5} />)}
      {/* light-up dance floor */}
      {Array.from({ length: 6 }).map((_, r) => Array.from({ length: 8 }).map((__, c) => {
        const on = (r * 3 + c * 5 + Math.floor(t * 4)) % 5;
        return <rect key={`${r}-${c}`} x={c * 135} y={1180 + r * 135} width={135} height={135} fill={tile[(r + c) % 5]} opacity={on < 2 ? 0.55 : 0.12} stroke="#140824" strokeWidth={6} />;
      }))}
      <ellipse cx={spotX} cy={1460} rx={330} ry={90} fill="#fff8e0" opacity={0.4} />
      <path d={`M${spotX - 50} -20 L${spotX + 50} -20 L${spotX + 310} 1470 L${spotX - 310} 1470 Z`} fill="url(#dbCone)" />
      <rect width={1080} height={1920} fill="#ff4fd8" opacity={0.04} />
    </svg>
  );
};

// cardboard carrier box with breathing holes; two holes show Rocky's peeking eyes
const PetBox: React.FC<{ t: number; peek: boolean }> = ({ t, peek }) => {
  const look = Math.sin(t * 2) * 6;
  return (
    <g>
      <path d="M-200 -110 L-200 150 L200 150 L200 -110 Z" fill="#d9a866" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      <path d="M-200 -110 L-90 -200 L90 -200 L200 -110 Z" fill="#ecc386" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      <rect x={-50} y={-232} width={100} height={40} rx={14} fill="none" stroke={INK} strokeWidth={10} />
      {[[-140, -40], [-48, -40], [48, -40], [140, -40], [-120, 30], [0, 30], [120, 30]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={22} fill="#2a1408" />)}
      {peek && [-48, 48].map((x) => <g key={x}><circle cx={x} cy={-40} r={19} fill="#fff" /><circle cx={x + look} cy={-37} r={9} fill={INK} /></g>)}
      <rect x={-130} y={78} width={260} height={56} rx={8} fill="#fffdf4" stroke={INK} strokeWidth={6} />
      <text x={0} y={120} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={42} fill="#e8364f">PET ROCK</text>
    </g>
  );
};
const Cushion: React.FC = () => (
  <g>
    <ellipse cx={0} cy={18} rx={150} ry={36} fill="#05020f" opacity={0.6} />
    <path d="M-150 0 Q-160 -40 -110 -44 Q0 -60 110 -44 Q160 -40 150 0 Q160 36 110 40 Q0 54 -110 40 Q-160 36 -150 0 Z" fill="#c81d5a" stroke={INK} strokeWidth={9} />
    <path d="M-110 -20 Q0 -34 110 -20" stroke="#ff7aa8" strokeWidth={8} fill="none" strokeLinecap="round" />
    {[-150, 150].map((x) => <circle key={x} cx={x} cy={0} r={14} fill="#ffd23f" stroke={INK} strokeWidth={5} />)}
  </g>
);
const MiniRock: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M-60 24 C-66 -10 -40 -46 -6 -48 C32 -50 62 -26 60 8 C58 38 38 50 0 50 C-36 50 -56 44 -60 24 Z" fill="#9b958c" stroke={INK} strokeWidth={7} />
    <circle cx={-16} cy={0} r={11} fill="#fff" stroke={INK} strokeWidth={4} /><circle cx={-13} cy={2} r={5} fill={INK} />
    <circle cx={16} cy={0} r={11} fill="#fff" stroke={INK} strokeWidth={4} /><circle cx={19} cy={2} r={5} fill={INK} />
    <path d="M-10 22 Q0 30 10 22" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
  </g>
);

const Glitter: React.FC<{ t: number; rain: number; money: number }> = ({ t, rain, money }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {Array.from({ length: 34 }).map((_, i) => { const tw = Math.max(0, Math.sin(t * (3 + rnd(i) * 4) + i * 2.1)); return tw < 0.25 ? null : <Spark key={i} x={rnd(i + 1) * 1080} y={rnd(i + 7) * 1500 + 80} r={6 + tw * 14 * rnd(i + 3)} c={COLS[i % 5]} rot={t * 90 + i * 20} o={tw * 0.8} />; })}
    {BURSTS.map((b, bi) => { const a = t - b; if (a < 0 || a > 1.0) return null; return Array.from({ length: 36 }).map((_, i) => {
      const ang = rnd(bi * 50 + i) * Math.PI * 2, sp = 500 + rnd(i + bi) * 900;
      return <Spark key={`${bi}-${i}`} x={540 + Math.cos(ang) * sp * a} y={900 + Math.sin(ang) * sp * a + 900 * a * a} r={10 + 14 * rnd(i * 3 + bi)} c={COLS[(i + bi) % 5]} rot={a * 400 + i * 30} o={1 - a} />;
    }); })}
    {rain > 0 && Array.from({ length: 60 }).map((_, i) => { const y = ((t * (380 + rnd(i) * 300) + rnd(i + 9) * 2000) % 2100) - 100, x = rnd(i + 5) * 1080 + Math.sin(t * 3 + i) * 30;
      return <rect key={i} x={x} y={y} width={10} height={18} rx={3} fill={COLS[i % 5]} opacity={rain} transform={`rotate(${t * 300 + i * 40} ${x} ${y})`} />; })}
    {money > 0 && Array.from({ length: 34 }).map((_, i) => { const y = ((t - T.mil) * (420 + rnd(i) * 260) - rnd(i + 3) * 700) % 2200 - 120, x = rnd(i + 11) * 1000 + 40 + Math.sin(t * 4 + i) * 40;
      return <g key={`m${i}`} transform={`translate(${x},${y}) rotate(${Math.sin(t * 5 + i) * 40})`} opacity={money}><rect x={-46} y={-24} width={92} height={48} rx={6} fill="#8fd16a" stroke="#05020f" strokeWidth={5} />
        <circle r={14} fill="#c9f0a8" stroke="#2f6b1c" strokeWidth={3} /><text y={8} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={22} fill="#2f6b1c">$</text></g>; })}
  </svg>
);

const CHUNKS: W[][] = (() => {
  const out: W[][] = []; let cur: W[] = [];
  WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (cur.length === 3 || /[.?!,]$/.test(w.display) || !n || n.segment !== w.segment) { out.push(cur); cur = []; } });
  return out;
})();
const NeonCaption: React.FC<{ t: number }> = ({ t }) => {
  const c = CHUNKS.find((cc, k) => t >= cc[0].start - 0.04 && t < (CHUNKS[k + 1]?.[0].start ?? 99) - 0.04 && t <= cc[cc.length - 1].end + 0.45);
  if (!c) return null;
  const age = t - c[0].start;
  return <div style={{ position: "absolute", top: 1545, left: 50, right: 170, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, fontSize: 104, lineHeight: 1.02, textTransform: "uppercase", transform: `scale(${age < 0.1 ? interpolate(age, [0, 0.1], [0.6, 1.12]) : interpolate(age, [0.1, 0.2], [1.12, 1], { extrapolateRight: "clamp" })})` }}>
    {c.map((w, k) => { const on = t >= w.start && t <= w.end + 0.05; return <span key={k} style={{ display: "inline-block", margin: "0 20px", color: on ? "#fde047" : w.keyword ? "#2fe6ff" : "#fff", WebkitTextStroke: "16px #05020f", paintOrder: "stroke fill", textShadow: `0 10px 0 #05020f${w.keyword ? ", 0 0 30px #2fe6ff" : ""}`, transform: on ? `scale(1.15) rotate(${k % 2 ? 3 : -3}deg) translateY(-6px)` : undefined }}>{w.display.replace(/^…/, "")}</span>; })}
  </div>;
};
const BounceMark: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "absolute", left: 52, top: 132, display: "flex", alignItems: "center", gap: 10, zIndex: 9 }}>
    <div style={{ fontFamily: KID_FONT, fontWeight: 700, fontStyle: "italic", fontSize: 40, lineHeight: 1 }}>
      <span style={{ background: "linear-gradient(90deg,#2fe6ff,#a855f7,#ff4fd8)", WebkitBackgroundClip: "text", color: "transparent" }}>AI</span><span style={{ color: "#fff" }}> BOUNCE</span></div>
    <div style={{ width: 18, height: 18, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #7df3ff, #a855f7 55%, #ff4fa8)", transform: `translateY(${-Math.abs(Math.sin(t * 5)) * 14}px)`, boxShadow: "0 0 12px #2fe6ff" }} />
    <div style={{ padding: "4px 12px", background: "#ff4fd8", color: "#fff", fontFamily: KID_FONT, fontWeight: 700, fontSize: 22, letterSpacing: 2 }}>PET ROCK</div>
  </div>
);

export const HeadsPetRock: React.FC = () => {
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
  const speaker: IdeaWho | null = cur ? CODE[cur.segment[0]] : null;
  const env = (who: IdeaWho) => ENVS[PRE[who]]?.[frame] ?? 0;
  const outro = t >= OUTRO;

  const moodOf = (w: IdeaWho): Mood => {
    if (outro) return w === "rocky" ? "happy" : "laugh";
    if (w === "gary") return t < T.pet ? "smug" : t < T.sRock ? "wink" : t < T.holes ? "smug" : t < T.sitLine ? "happy" : t < T.sat ? "smug" : t < T.good ? "star" : t < T.best ? "smug" : t < T.million ? "laugh" : t < T.want ? "star" : "smug";
    if (w === "bouncy") return t < T.pet ? "shock" : t < T.sat ? "happy" : t < T.already ? "star" : t < T.good ? "shock" : t < T.deadLine ? "love" : t < T.best ? "shock" : t < T.million ? "star" : t < T.mil ? "shock" : "star";
    if (w === "snarky") return t >= T.ever && t < T.million ? "bored" : t >= T.mil && t < T.want ? "shock" : t >= T.wantW ? "love" : t >= T.sat && t < T.already ? "smug" : "bored";
    return t >= T.dead + 0.1 && t < T.best + 0.3 ? "happy" : t >= T.ever && t < T.million ? "star" : "happy";
  };
  const hopOn = (w: IdeaWho) => {
    const starts = WORDS.filter((x, i) => CODE[x.segment[0]] === w && (i === 0 || WORDS[i - 1].segment !== x.segment)).map((x) => x.start);
    return starts.reduce((m, s) => Math.max(m, t > s && t < s + 0.3 ? Math.sin(((t - s) / 0.3) * Math.PI) * 110 : 0), 0);
  };
  const spotWho: IdeaWho = S.who === "rocky" ? "rocky" : speaker ?? "rocky";
  const spotX = POS[spotWho].x;
  // Rocky: "sit" = nothing happens; "stay" = nothing; "play dead" = tips over with closed eyes
  const deadK = t < T.dead + 0.15 ? 0 : t < T.best + 0.6 ? Easing.out(Easing.back(2))(clamp((t - T.dead - 0.15) / 0.35)) : clamp(1 - (t - T.best - 0.6) / 0.3);
  const boxK = t < BOX.drop ? 0 : t < BOX.lift ? 1 : 0;
  const boxY = t < BOX.drop ? -900 : interpolate(t, [BOX.drop, BOX.drop + 0.18], [-700, 0], { extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
  const chain = t >= T.mil ? ease((t - T.mil) / 0.3, 2.5) : 0;
  const thinking = (t >= T.sit + 0.1 && t < T.sat) || (t >= T.stay + 0.35 && t < T.good);

  const order: IdeaWho[] = ["snarky", "gary", "rocky", "bouncy"];
  const lineOf = (w: IdeaWho) => (speaker === w);
  return (
    <AbsoluteFill style={{ background: "#05020f", overflow: "hidden" }}>
      <Audio src={staticFile("ep/heads_petrock.mp3")} />
      <Audio src={staticFile("music_zam_jam.mp3")} volume={(f) => (f / FPS < OUTRO ? 0.16 : 0.4)} />
      {SHOTS.filter((s) => s.whip).map((s) => <Sequence key={s.from} from={Math.max(0, Math.round((s.from - 0.05) * FPS))} durationInFrames={40}><Audio src={staticFile("whoosh.wav")} volume={0.3} /></Sequence>)}
      {HOT.map((s) => <Sequence key={s} from={Math.round(s * FPS)} durationInFrames={30}><Audio src={staticFile("pop.wav")} volume={0.4} /></Sequence>)}
      <Sequence from={0} durationInFrames={40}><Audio src={staticFile("sfx/horn.wav")} volume={0.35} /></Sequence>
      <Sequence from={Math.round(T.price * FPS)} durationInFrames={60}><Audio src={staticFile("sfx/chime.wav")} volume={0.3} /></Sequence>
      <Sequence from={Math.round((T.breath + 0.15) * FPS)} durationInFrames={40}><Audio src={staticFile("sfx/boing.wav")} volume={0.35} /></Sequence>
      <Sequence from={Math.round((T.sit + 0.2) * FPS)} durationInFrames={60}><Audio src={staticFile("sfx/crickets.wav")} volume={0.35} /></Sequence>
      <Sequence from={Math.round((T.sat - 0.05) * FPS)} durationInFrames={50}><Audio src={staticFile("sfx/chime.wav")} volume={0.35} /></Sequence>
      <Sequence from={Math.round((T.stay + 0.35) * FPS)} durationInFrames={60}><Audio src={staticFile("sfx/crickets.wav")} volume={0.3} /></Sequence>
      <Sequence from={Math.round((T.dead + 0.15) * FPS)} durationInFrames={120}><Audio src={staticFile("sfx/crowd.wav")} volume={0.4} /></Sequence>
      <Sequence from={Math.round(T.ever * FPS)} durationInFrames={60}><Audio src={staticFile("sfx/chime.wav")} volume={0.3} /></Sequence>
      <Sequence from={Math.round(T.mil * FPS)} durationInFrames={60}><Audio src={staticFile("sfx/chime.wav")} volume={0.35} /></Sequence>
      <Sequence from={Math.round((OUTRO + 0.1) * FPS)}><Audio src={staticFile("sfx/crowd.wav")} volume={0.5} /></Sequence>

      <div style={{ position: "absolute", inset: 0, transformOrigin: "540px 1060px", transform: `rotate(${rot}deg) scale(${1 + Math.abs(rot) * 0.012})` }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: camT, filter: whip ? `blur(${whip * 12}px)` : undefined }}>
          <DiscoBar t={t} spotX={spotX} spotColor={SPOTC[spotWho]} cheer={outro || (t > T.dead + 0.2 && t < T.million) ? 1 : 0} />
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <defs>
              {order.map((w) => <LitDefs key={w} id={`lit-${w}`} rim={RIM[w]} lead={LEADS.includes(w)} />)}
              <LitDefs id="litBox" rim="#fff3c4" k={1.2} />
              <radialGradient id="dkPool" cx={spotX / 1080} cy={0.7} r={0.75} gradientTransform={`translate(${spotX / 1080} 0.7) scale(1 0.6) translate(${-spotX / 1080} -0.7)`}>
                <stop offset="0.3" stopColor="#05020f" stopOpacity={0} /><stop offset="0.75" stopColor="#05020f" stopOpacity={0.5} /><stop offset="1" stopColor="#05020f" stopOpacity={0.78} />
              </radialGradient>
            </defs>
            <rect x={-200} y={0} width={1480} height={1920} fill="url(#dkPool)" />
            {/* hidden mini rocks (find them!) */}
            <g transform="translate(330,955) rotate(-8)"><MiniRock s={0.55} /></g>
            <g transform="translate(985,700)"><MiniRock s={0.6} /></g>
            {order.map((w) => {
              const P = POS[w]; const H = IDEA_HEADS[w] as React.FC<HeadP & { chain?: number }>;
              const talking = lineOf(w);
              const e = talking ? env(w) : 0;
              const target = speaker && speaker !== w ? POS[speaker] : w !== "rocky" && !speaker ? POS.rocky : null;
              const look: [number, number] = w === "rocky" ? [Math.sin(t * 0.9) * 0.4, 0.1] : target ? [clamp((target.x - P.x) / 400, -1, 1) * 0.85, clamp((target.y - P.y) / 500, -1, 1) * 0.6] : [Math.sin(t * 1.3 + P.x) * 0.3, 0];
              const wobble = talking ? Math.sin(t * 9) * 6 : Math.sin(t * 2.2 + P.x) * 3;
              const blink = w === "rocky" && deadK > 0.3 ? 1 : (t * 0.8 + P.x * 0.003) % 3 < 0.08 ? 1 : 0;
              const hop = (outro ? Math.abs(Math.sin(t * 11 + P.x)) * 70 : 0) + (w === "rocky" ? 0 : hopOn(w)) + e * 22 + (w === "bouncy" && t > T.ever && t < T.million ? Math.abs(Math.sin(t * 12)) * 60 : 0);
              const big = talking ? 1.55 + hot * 0.7 : outro ? 1.4 : 1;
              const s = P.s * (talking ? 1.06 : 1);
              const tilt = w === "rocky" ? deadK * 95 : wobble;
              return (
                <g key={w}>
                  {w === "rocky" && <g transform={`translate(${P.x},${P.y + 120})`}><Cushion /></g>}
                  {w === "rocky" && boxK > 0 ? null : (
                    <Bouncer x={P.x} y={P.y} s={s} hop={hop} squash={talking ? e * 1.1 - hot * 0.9 : 0} tilt={tilt} t={t} float={w === "rocky" ? 0.2 : 1.6} shadowO={w === "rocky" ? 0 : 0.7} shadowC="#05020f">
                      <g filter={`url(#lit-${w})`}><H t={t} mood={moodOf(w)} talk={e} look={look} blink={blink} big={big} chain={w === "gary" ? chain : 0} /></g>
                      {w === "snarky" && t >= T.wantW && <g transform={`translate(${-210},${80}) scale(${ease((t - T.wantW) / 0.25, 2.5) * 1.5}) rotate(-10)`}>
                        <MiniRock /><path transform="translate(40,-70) scale(1.1)" d="M0 12 C-30 -10 -18 -34 0 -20 C18 -34 30 -10 0 12 Z" fill="#ff3d7f" stroke="#05020f" strokeWidth={4} /></g>}
                    </Bouncer>
                  )}
                  {w === "rocky" && boxK > 0 && <g transform={`translate(${P.x},${P.y - 20 + boxY}) scale(0.62)`} filter="url(#litBox)"><PetBox t={t} peek={t > BOX.drop + 0.25} /></g>}
                  {w === "rocky" && thinking && <text x={P.x + 70} y={P.y - 120} fontFamily={KID_FONT} fontWeight={700} fontSize={90} fill="#fff" stroke="#05020f" strokeWidth={12} paintOrder="stroke">…</text>}
                  {w === "rocky" && deadK > 0.5 && t < T.best + 0.6 && <text x={P.x - 40} y={P.y - 110} fontFamily={KID_FONT} fontWeight={700} fontSize={70} fill="#fff" stroke="#05020f" strokeWidth={10} paintOrder="stroke" opacity={0.85}>zZ</text>}
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* hook: big text + arrow at Rocky (screen space) */}
      {t < T.sRock - 0.05 && (() => {
        const a = clamp(t / 0.25), k = ease(t / 0.3, 2.2);
        return <>
          <div style={{ position: "absolute", top: 250, left: 40, right: 40, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, fontSize: 132, lineHeight: 0.98, color: "#fff", WebkitTextStroke: "18px #05020f", paintOrder: "stroke fill", textShadow: "0 12px 0 #05020f", transform: `scale(${k}) rotate(-3deg)` }}>
            <span style={{ color: "#ffd23f" }}>$3.95…</span><br />FOR A ROCK?!</div>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {t < T.pet - 0.05 && <><path d="M300 640 C230 760 300 860 440 900" stroke="#05020f" strokeWidth={30} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - a} />
            <path d="M300 640 C230 760 300 860 440 900" stroke="#ff4fd8" strokeWidth={18} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - a} /></>}
            {a >= 1 && t < T.pet - 0.05 && <path d="M0 0 L-60 -36 L-48 0 L-60 36 Z" transform="translate(458,906) rotate(18)" fill="#ff4fd8" stroke="#05020f" strokeWidth={7} strokeLinejoin="round" />}
          </svg>
        </>;
      })()}

      {/* diegetic info */}
      {t >= T.holes + 0.15 && t < T.breath - 0.05 && <LedBoard age={t - T.holes - 0.15} title="THE PET ROCK · 1975" value="$3.95" sub="a rock in a box" color="#ffd23f" />}
      {t >= T.million + 0.1 && t < T.mil - 0.08 && <LedBoard age={t - T.million - 0.1} title="PET ROCKS SOLD" value={fmt(Math.round(interpolate(t, [T.million + 0.2, T.sold + 0.2], [0, 1500000], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) })))} sub="in months · source: CBC, CNN Money" color="#2fe6ff" />}
      <Stamp2 age={t - T.breath - 0.25} text="BREATHING HOLES" color="#ffd23f" />
      <Stamp2 age={t - T.sat + 0.05} text="OBEYS!" color="#3fe08f" />
      <Stamp2 age={t - T.stay - 0.15} text="PERFECT!" color="#2fe6ff" />
      <Stamp2 age={t - T.dead - 0.2} text="TOO GOOD!" color="#ff4fd8" />
      <Stamp2 age={t - T.mil} text="MILLIONAIRE!" color="#ffd23f" />

      <Glitter t={t} rain={outro || (t > T.ever && t < T.million) ? 1 : 0} money={t >= T.mil && t < T.want + 0.3 ? 1 : 0} />
      <Streak k={whip} dir={si % 2 ? 1 : -1} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 720px 1100px at 50% 50%, transparent 52%, rgba(3,1,10,0.85))" }} />

      {!outro && <NeonCaption t={t} />}
      {outro && <div style={{ position: "absolute", top: 250, left: 40, right: 140, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, fontSize: 110, lineHeight: 1.02, color: "#ffd23f", WebkitTextStroke: "16px #05020f", paintOrder: "stroke fill", textShadow: "0 0 30px #ff4fd8",
        transform: `scale(${interpolate((t - OUTRO) % 1.4, [0, 0.1, 0.2], [0.5, 1.15, 1], { extrapolateRight: "clamp" })})` }}>{t < OUTRO + 1.4 ? "FOLLOW FOR MORE!" : "DID YOU FIND THE MINI ROCKS?"}</div>}
      <BounceMark t={t} />
      {whip > 0 && <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: whip * 0.16 }} />}
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: interpolate(t, [DUR - 0.3, DUR], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
    </AbsoluteFill>
  );
};
