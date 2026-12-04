// ZAM Heads: Night Arena – "Cup Day: Walkies". v3 of Cup Day after owner notes:
// harder light + shadows, more saturated colour, strong contrast ON the heads (LitDefs filter: core shadow, rim light,
// drop shadow), clear lead vs. supporting roles (Pucky/Zam/Biscuit = leads, big, lit; Helmy = small, dim, pops in),
// and a long dog-walk section (Zam walks the Cup on a leash, "Sit! Stay! Good Cup!", puppy steals the Cup).
// Facts: day with the Cup (since 1995); 1991 the Cup sank in Mario Lemieux's pool; 1980 Clark Gillies let his
// dog Hombre eat out of the Cup (NHL.com).
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import WORDS_RAW from "../data/heads_cupday_dog_words.json";
import ENV from "../data/heads_cupday_dog_env.json";
import { Bouncer, HEADS, HeadP, INK, KEye, KID_FONT, KMouth, LitDefs, Mood, NeonRink, useKidFont, Who } from "../heads/Heads";
import { Watermark } from "../zam/Arena2";
import { Bubbles, Cup, Milk, Octo, Pool, W, clamp, ease } from "./heads_cupday";
import { COLS, LedBoard, rnd, Spark, Stamp, Streak } from "./heads_cupday_neon";

const WORDS = WORDS_RAW as W[];
const ENVS = ENV as Record<string, number[]>;
const FPS = 60;
const OUTRO = WORDS[WORDS.length - 1].end + 0.5;
export const HEADS_CUPDOG_FRAMES = Math.round((OUTRO + 3) * FPS);
const DUR = HEADS_CUPDOG_FRAMES / FPS;
const seg = (id: string) => WORDS.find((w) => w.segment === id)!.start;
const segEnd = (id: string) => WORDS.filter((w) => w.segment === id).slice(-1)[0].end;
const wIn = (id: string, d: string) => WORDS.find((w) => w.segment === id && w.display.toLowerCase().replace(/[^a-z0-9$']/g, "").startsWith(d))!.start;
const CODE: Record<string, Who> = { p: "pucky", z: "zam", h: "helmy", b: "biscuit" };

const T = {
  day: seg("p_day"), swim: seg("z_swim"), sankLine: seg("h_sank"), sank: wIn("h_sank", "sank"), floatLine: seg("z_floaties"), floaties: wIn("z_floaties", "floaties"),
  cereal: seg("p_cereal"), milk: seg("b_milk"), walk: seg("z_walk"), walkW: wIn("z_walk", "walk"), puppy: seg("b_puppy"), puppyW: wIn("b_puppy", "puppy"), puppyEnd: segEnd("b_puppy"),
  dog: seg("h_dog"), dogEnd: segEnd("h_dog"), wants: seg("z_wants"), sit: seg("p_sit"), stay: wIn("p_sit", "stay"), good: seg("p_good"),
  best: seg("b_best"), moved: wIn("b_best", "moved"), bestW: wIn("b_best", "best"), lose: seg("b_lose"), where: seg("p_where"), wait: wIn("p_where", "wait"), wheres: wIn("p_where", "where'"),
  walkies: seg("z_walkies"),
};

// leads front row (big), supporting Helmy small in the back, only visible around his lines
const POS: Record<string, { x: number; y: number; s: number }> = {
  zam: { x: 215, y: 1370, s: 1.0 }, pucky: { x: 545, y: 1400, s: 1.14 }, biscuit: { x: 868, y: 1380, s: 1.0 }, helmy: { x: 175, y: 1035, s: 0.66 },
};
const LEADS: Who[] = ["pucky", "zam", "biscuit"];
const RIM: Record<string, string> = { pucky: "#ff6a3d", zam: "#2fe6ff", biscuit: "#ffc23d", helmy: "#9dfff0" };
const SPOTC: Record<string, string> = { pucky: "#ffe2c9", zam: "#c4f6ff", biscuit: "#ffe7b0", helmy: "#c9fff4" };
const CUP0 = { x: 735, y: 1140 }, CUPS = 0.72;
const WALK = { t0: T.walk + 0.45, t1: T.puppyEnd + 0.1, zx0: 470, zx1: 150, y: 1170, lag: 290 };
const HELMY_ON: [number, number][] = [[T.sankLine - 0.25, T.floatLine + 0.1], [T.dog - 0.25, T.dogEnd + 0.35]];

const walkU = (t: number) => Easing.inOut(Easing.sin)(clamp((t - WALK.t0) / (WALK.t1 - WALK.t0)));
const cupPos = (t: number) => {
  if (t < WALK.t0) return { x: CUP0.x, y: CUP0.y };
  const u = walkU(t);
  return { x: CUP0.x + (WALK.zx1 + WALK.lag - CUP0.x) * u, y: CUP0.y + (WALK.y - CUP0.y) * u };
};
const zamPos = (t: number) => {
  const home = POS.zam;
  const start = { x: WALK.zx0, y: WALK.y };
  if (t < T.walk + 0.05) return { ...home, walking: false };
  if (t < WALK.t0) { const k = Easing.inOut(Easing.quad)(clamp((t - T.walk - 0.05) / 0.4)); return { x: home.x + (start.x - home.x) * k, y: home.y + (start.y - home.y) * k, s: home.s + (0.84 - home.s) * k, walking: false }; }
  if (t < WALK.t1) { const u = walkU(t); return { x: WALK.zx0 + (WALK.zx1 - WALK.zx0) * u, y: WALK.y, s: 0.84, walking: true }; }
  const k = Easing.inOut(Easing.quad)(clamp((t - WALK.t1 - 0.2) / 0.45));
  return { x: WALK.zx1 + (home.x - WALK.zx1) * k, y: WALK.y + (home.y - WALK.y) * k, s: 0.84 + (home.s - 0.84) * k, walking: false };
};

type Shot = { from: number; who?: string; at?: [number, number]; track?: "walk" | "puppy"; z: number; rot?: number; whip?: boolean };
const SHOTS: Shot[] = [
  { from: 0, at: [620, 1260], z: 1.4, rot: -4 },
  { from: wIn("p_day", "day") - 0.06, who: "pucky", z: 1.9, rot: 5 },
  { from: T.swim - 0.05, who: "zam", z: 1.8, rot: -6, whip: true },
  { from: T.sankLine - 0.05, at: [400, 1100], z: 1.45, whip: true },
  { from: T.sank - 0.08, at: [CUP0.x, CUP0.y - 60], z: 1.6, rot: -3, whip: true },
  { from: T.floatLine - 0.05, who: "zam", z: 1.85, rot: -8, whip: true },
  { from: T.floaties - 0.05, at: [650, 1120], z: 1.4, rot: 4 },
  { from: T.cereal - 0.05, who: "pucky", z: 1.75, rot: 6, whip: true },
  { from: T.cereal + 0.55, at: [CUP0.x - 40, CUP0.y - 120], z: 1.7, rot: -5 },
  { from: T.milk - 0.05, who: "biscuit", z: 1.65, whip: true },
  { from: wIn("b_milk", "milk") - 0.06, who: "biscuit", z: 2.1, rot: -6 },
  // ---- dog walk ----
  { from: T.walk - 0.05, who: "zam", z: 1.8, rot: 7, whip: true },
  { from: T.walkW - 0.05, track: "walk", z: 1.35, rot: -3, whip: true },
  { from: T.puppy - 0.05, who: "biscuit", z: 1.8, whip: true },
  { from: T.puppyW - 0.04, who: "biscuit", z: 2.2, rot: 0 },
  { from: T.puppyEnd + 0.05, track: "walk", z: 1.25, rot: 5, whip: true },
  { from: T.dog - 0.05, who: "helmy", z: 1.55, rot: -4, whip: true },
  { from: T.wants - 0.05, who: "zam", z: 1.85, rot: -7, whip: true },
  { from: T.sit - 0.05, at: [500, 1250], z: 1.5, rot: 3, whip: true },
  { from: T.stay - 0.03, at: [500, 1250], z: 1.75, rot: -5 },
  { from: T.good - 0.2, at: [470, 1220], z: 1.45, rot: 0 },
  { from: T.best - 0.05, who: "biscuit", z: 1.7, whip: true },
  { from: T.bestW - 0.05, who: "biscuit", z: 2.1, rot: 6 },
  { from: T.lose - 0.05, who: "biscuit", z: 1.65, rot: -4, whip: true },
  { from: T.where - 0.05, who: "pucky", z: 1.65, whip: true },
  { from: T.wait - 0.05, who: "pucky", z: 2.15, rot: -10 },
  { from: T.wheres - 0.05, at: [540, 1200], z: 1.1, rot: 6, whip: true },
  { from: T.walkies - 0.35, track: "puppy", z: 1.3, whip: true },
  { from: OUTRO, at: [540, 1200], z: 1.0 },
];
const HOT = [wIn("p_day", "day"), T.sank, T.floaties, wIn("b_milk", "milk"), T.walkW, T.puppyW, wIn("h_dog", "dog"), wIn("z_wants", "dog"), T.sit, T.stay, wIn("p_good", "cup"), T.moved, T.bestW, wIn("b_lose", "five"), T.where, T.wheres, wIn("z_walkies", "walkies")];
const SHAKES = [T.sank, T.floaties, wIn("b_milk", "milk"), T.puppyW, T.sit, T.stay, T.good + 0.3, T.bestW, T.where, T.wheres, T.walkies];
const BURSTS = [0.3, wIn("p_day", "day"), T.floaties, T.cereal + 0.5, T.walkW, wIn("z_wants", "dog"), T.bestW, T.walkies + 0.3, OUTRO];
const SPINS: [string, number][] = [["zam", T.floaties], ["zam", T.walkW], ["pucky", T.where], ["zam", T.wants + 0.1]];
const SIGNS = ["WALKIES!!", "GOOD\nBOY CUP", "I ♥ CEREAL", "WHERE'S\nTHE CUP?!", "FLOATIES\n4 LIFE", "SIT!\nSTAY!", "WOOF!"];

// ---------------- props ----------------
const Puppy: React.FC<{ t: number; talk?: number; mood?: Mood; look?: [number, number]; run?: number }> = ({ t, talk = 0, mood = "happy", look, run = 0 }) => {
  const flap = Math.sin(t * (run ? 26 : 6)) * (run ? 24 : 8);
  return (
    <g>
      <defs><radialGradient id="pupH" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#f0b070" /><stop offset="0.55" stopColor="#c8803e" /><stop offset="1" stopColor="#7a4518" /></radialGradient></defs>
      <path d={`M-120 -110 Q-230 ${-60 + flap} -190 ${80 + flap} Q-150 110 -110 20 Z`} fill="#5a3214" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <path d={`M120 -110 Q230 ${-60 - flap} 190 ${80 - flap} Q150 110 110 20 Z`} fill="#5a3214" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <circle cx={0} cy={0} r={150} fill="url(#pupH)" stroke={INK} strokeWidth={10} />
      <path d="M40 -140 Q110 -120 120 -40 Q70 -70 40 -140 Z" fill="#fff3dc" opacity={0.9} />
      <ellipse cx={-50} cy={-110} rx={40} ry={12} fill="#fff" opacity={0.45} transform="rotate(-15 -50 -110)" />
      <KEye x={-52} y={-24} r={34} mood={mood} look={look} side={-1} t={t} iris="#5a3214" />
      <KEye x={52} y={-24} r={34} mood={mood} look={look} side={1} t={t} iris="#5a3214" />
      <ellipse cx={0} cy={62} rx={86} ry={56} fill="#fff3dc" stroke={INK} strokeWidth={8} />
      <ellipse cx={0} cy={36} rx={28} ry={20} fill={INK} /><ellipse cx={-8} cy={30} rx={9} ry={5} fill="#fff" opacity={0.7} />
      <KMouth x={0} y={84} w={70} mood={mood} talk={talk} t={t} />
      <path d={`M-14 96 Q0 ${150 + Math.sin(t * 14) * 8} 14 96 Z`} fill="#ff6b8a" stroke={INK} strokeWidth={6} />
      <path d="M-110 120 Q0 175 110 120" stroke="#e8364f" strokeWidth={22} fill="none" strokeLinecap="round" />
      <circle cx={0} cy={158} r={18} fill="#ffd23f" stroke={INK} strokeWidth={6} />
    </g>
  );
};
const Bone: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M-50 -8 L50 -8 L50 8 L-50 8 Z" fill="#fff6e0" stroke={INK} strokeWidth={6} />
    {[-1, 1].map((k) => <g key={k}><circle cx={k * 56} cy={-12} r={15} fill="#fff6e0" stroke={INK} strokeWidth={6} /><circle cx={k * 56} cy={12} r={15} fill="#fff6e0" stroke={INK} strokeWidth={6} /></g>)}
    <rect x={-50} y={-6} width={100} height={12} fill="#fff6e0" />
  </g>
);
// collar + wheels on the Cup (in Cup coordinates, before CUPS scale)
const CupGear: React.FC<{ t: number; k: number; roll: number }> = ({ t, k, roll }) => k <= 0 ? null : (
  <g>
    <g transform={`translate(0,-245) scale(${ease(k, 2.4)})`}>
      <rect x={-70} y={-16} width={140} height={32} rx={14} fill="#e8364f" stroke={INK} strokeWidth={7} />
      <circle cx={0} cy={26} r={20} fill="#ffd23f" stroke={INK} strokeWidth={6} />
      {[-40, 40].map((x) => <circle key={x} cx={x} cy={0} r={5} fill="#ffd23f" />)}
    </g>
    {[-95, 95].map((x) => <g key={x} transform={`translate(${x},2) scale(${ease(k, 2.4)}) rotate(${roll})`}>
      <circle r={30} fill="#2a2a3a" stroke={INK} strokeWidth={7} /><circle r={11} fill="#ffd23f" stroke={INK} strokeWidth={5} />
      <path d="M0 -24 L0 24 M-24 0 L24 0" stroke="#ffd23f" strokeWidth={5} />
    </g>)}
  </g>
);
const Glitter: React.FC<{ t: number; rain: number }> = ({ t, rain }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }}>
    {Array.from({ length: 40 }).map((_, i) => { const tw = Math.max(0, Math.sin(t * (3 + rnd(i) * 4) + i * 2.1)); return tw < 0.2 ? null : <Spark key={i} x={rnd(i + 1) * 1080} y={rnd(i + 7) * 1500 + 80} r={6 + tw * 16 * rnd(i + 3)} c={COLS[i % 5]} rot={t * 90 + i * 20} o={tw} />; })}
    {BURSTS.map((b, bi) => { const a = t - b; if (a < 0 || a > 1.0) return null; return Array.from({ length: 40 }).map((_, i) => {
      const ang = rnd(bi * 50 + i) * Math.PI * 2, sp = 500 + rnd(i + bi) * 900;
      return <Spark key={`${bi}-${i}`} x={540 + Math.cos(ang) * sp * a} y={900 + Math.sin(ang) * sp * a + 900 * a * a} r={10 + 14 * rnd(i * 3 + bi)} c={COLS[(i + bi) % 5]} rot={a * 400 + i * 30} o={1 - a} />;
    }); })}
    {rain > 0 && Array.from({ length: 70 }).map((_, i) => { const y = ((t * (380 + rnd(i) * 300) + rnd(i + 9) * 2000) % 2100) - 100, x = rnd(i + 5) * 1080 + Math.sin(t * 3 + i) * 30;
      return i % 3 ? <rect key={i} x={x} y={y} width={10} height={18} rx={3} fill={COLS[i % 5]} opacity={rain} transform={`rotate(${t * 300 + i * 40} ${x} ${y})`} /> : <Spark key={i} x={x} y={y} r={12} c={COLS[i % 5]} rot={t * 200} o={rain} />; })}
  </svg>
);
const DogTV: React.FC<{ age: number; t: number }> = ({ age, t }) => {
  const s = ease(age / 0.25, 2);
  return <div style={{ position: "absolute", top: 200, left: 190, width: 700, height: 520, transform: `scale(${s}) rotate(${Math.sin(t * 3) * 1.5}deg)` }}>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(#9a6235,#4a2c14)", border: `10px solid ${INK}`, borderRadius: 50, boxShadow: "0 24px 0 #000c, 0 0 60px #ffb65a55" }} />
    <div style={{ position: "absolute", left: 40, top: 40, width: 470, height: 400, borderRadius: 60, overflow: "hidden", border: `8px solid ${INK}`, background: "radial-gradient(#fff0cc,#b08850)" }}>
      <svg width={470} height={400} viewBox="-235 -200 470 400" style={{ filter: "sepia(0.65) contrast(1.15)" }}>
        <g transform={`translate(-70,${-10 + Math.abs(Math.sin(t * 10)) * -10}) scale(0.5) rotate(18)`}><Puppy t={t} mood="love" talk={Math.abs(Math.sin(t * 12))} /></g>
        <g transform="translate(80,90) scale(0.42)"><Cup t={t} cereal={0} /></g>
        {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={50 + i * 14} cy={-82 + (i % 2) * 6} r={8} fill="#7a4518" stroke={INK} strokeWidth={3} />)}
        <text x={0} y={150} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={70} fill="#4a2c14">1980</text>
        <text x={0} y={188} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={30} fill="#4a2c14">a dog ate dinner out of the Cup!</text>
      </svg>
      <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.14) 0 3px, transparent 3px 6px)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: `${(t * 60) % 100}%`, height: 30, background: "rgba(255,255,255,0.15)" }} />
    </div>
    {[0, 1].map((i) => <div key={i} style={{ position: "absolute", left: 555, top: 90 + i * 120, width: 70, height: 70, borderRadius: "50%", background: "#d9b27a", border: `7px solid ${INK}` }} />)}
    <div style={{ position: "absolute", left: 532, top: 350, fontFamily: KID_FONT, fontWeight: 700, fontSize: 24, color: "#ffe9c4" }}>source:<br />NHL.com</div>
  </div>;
};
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

export const HeadsCupDayDog: React.FC = () => {
  useKidFont();
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const t = frame / fps;

  const zp = zamPos(t), cp = cupPos(t);
  const pupX = t < T.walkies - 0.3 ? 1400 : t < OUTRO ? interpolate(t, [T.walkies - 0.3, OUTRO], [1250, 330]) : interpolate(t, [OUTRO, OUTRO + 0.6], [330, 560], { extrapolateRight: "clamp" });
  const pupY = 1010;
  const pos = (w: string) => (w === "zam" ? zp : POS[w]);

  const si = SHOTS.reduce((k, s, i) => (t >= s.from ? i : k), 0);
  const S = SHOTS[si], nextFrom = SHOTS[si + 1]?.from ?? DUR;
  const p = clamp((t - S.from) / (nextFrom - S.from));
  const [tx, ty] = S.track === "walk" ? [(zp.x + cp.x) / 2, 1080] : S.track === "puppy" ? [Math.min(900, Math.max(250, pupX)), 1150] : S.who ? [pos(S.who).x, pos(S.who).y - 40] : S.at!;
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
  const cupGone = t >= T.wait + 0.1 && t < T.walkies - 0.3;
  const stolen = t >= T.walkies - 0.3;
  const cupIn = ease((t - 0.25) / 0.35, 2.2);
  const poolK = t < T.sank - 0.25 ? 0 : t < T.cereal ? clamp((t - (T.sank - 0.25)) / 0.2) : clamp(1 - (t - T.cereal) / 0.3);
  const sink = t < T.sank ? 0 : t < T.floaties - 0.15 ? clamp((t - T.sank) / 0.45) : clamp(1 - (t - T.floaties + 0.15) / 0.2);
  const bob = t > T.floaties && t < T.cereal ? Math.sin(t * 7) * 12 : 0;
  const gearK = t >= T.walkW ? clamp((t - T.walkW) / 0.25) : 0;
  const walking = t > WALK.t0 && t < WALK.t1;
  const roll = (cp.x - CUP0.x) * 1.1;
  const wag = walking ? Math.sin(t * 16) * 7 : t > T.wants && t < T.sit ? Math.sin(t * 22) * 9 : 0;
  const leashHolder: Who | null = gearK <= 0 ? null : t < WALK.t1 + 0.15 ? "zam" : t < T.sit - 0.15 ? null : t < T.walkies ? "pucky" : null;
  const leashLying = gearK > 0 && !leashHolder && t < T.walkies - 0.3;
  const helmyK = HELMY_ON.reduce((m, [a, b]) => Math.max(m, t < a || t > b ? 0 : Math.min(ease((t - a) / 0.3, 2), clamp((b - t) / 0.25))), 0);

  const moodOf = (w: Who): Mood => {
    if (outro) return w === "zam" ? "love" : "laugh";
    if (w === "pucky") return t < T.swim ? "star" : t < T.sank ? "happy" : t < T.cereal ? "shock" : t < T.milk ? "star" : t < T.walk ? "laugh" : t < T.dog ? "happy" : t < T.sit ? "shock" : t < T.good ? "angry" : t < T.best ? "love" : t < T.lose ? "sad" : t < T.where ? "angry" : t < T.wait ? "smug" : t < T.walkies ? "shock" : "dizzy";
    if (w === "zam") return t >= T.swim && t < T.sank ? "love" : t >= T.sank && t < T.floaties ? "sad" : t >= T.floaties && t < T.cereal ? "star" : t >= T.walk && t < T.puppy ? "love" : t >= T.puppy && t < T.dog ? "happy" : t >= T.dog && t < T.sit ? "love" : t >= T.walkies ? "star" : "happy";
    if (w === "helmy") return t >= T.sankLine && t < T.floatLine ? "smug" : t >= T.dog ? "star" : "happy";
    return t >= T.milk && t < T.walk ? "bored" : t >= T.puppy && t < T.dog ? "bored" : t >= T.sit && t < T.best ? "smug" : t >= T.best && t < T.lose ? "bored" : t >= T.lose && t < T.where ? "smug" : t >= T.walkies ? "shock" : t >= T.cereal && t < T.milk ? "shock" : "bored";
  };
  const hopOn = (w: Who) => {
    const starts = WORDS.filter((x, i) => CODE[x.segment[0]] === w && (i === 0 || WORDS[i - 1].segment !== x.segment)).map((x) => x.start);
    return starts.reduce((m, s) => Math.max(m, t > s && t < s + 0.3 ? Math.sin(((t - s) / 0.3) * Math.PI) * 110 : 0), 0);
  };
  const spin = (w: string) => SPINS.reduce((m, [ww, s]) => (ww === w && t > s && t < s + 0.45 ? 360 * Easing.inOut(Easing.cubic)((t - s) / 0.45) : m), 0);
  const spotWho = speaker ?? "pucky";
  const spotX = pos(spotWho).x;
  // bone toss on "Good Cup!"
  const boneA = t - (T.good + 0.05);
  const cupScale = CUPS * cupIn * (t >= T.wait && t < T.wait + 0.12 ? 1 - (t - T.wait) / 0.12 : 1);
  const collar = { x: cp.x + Math.sin((wag * Math.PI) / 180) * 170 * CUPS, y: cp.y + sink * 470 + bob - 245 * CUPS };
  const holderMouth = (w: Who) => { const P = pos(w); return w === "zam" ? { x: P.x + 120 * P.s, y: P.y + 70 * P.s } : { x: P.x - 172 * P.s, y: P.y - 70 * P.s }; };
  const outroFrom = OUTRO;

  const CupProp = !cupGone && !stolen && (
    <g>
      <clipPath id="poolClipD"><rect x={CUP0.x - 400} y={CUP0.y - 900} width={800} height={900 + (poolK > 0 ? 0 : 400)} /></clipPath>
      {poolK > 0 && <g transform={`translate(${CUP0.x},${CUP0.y})`}><Pool k={poolK} t={t} /></g>}
      {/* hard contact shadow */}
      {poolK <= 0 && <ellipse cx={cp.x + 30} cy={cp.y + 12} rx={120 * CUPS * 1.2} ry={20} fill="#05020f" opacity={0.6} />}
      <g clipPath="url(#poolClipD)">
        <g transform={`translate(${cp.x},${cp.y + sink * 470 + bob}) scale(${cupScale}) rotate(${sink > 0 && sink < 1 ? Math.sin(t * 30) * 5 : wag + Math.sin(t * 2) * 1.5})`} filter="url(#litCup)">
          <ellipse cx={0} cy={-200} rx={250} ry={290} fill="#ffe9a8" opacity={0.16 + 0.08 * Math.sin(t * 5)} />
          <Cup t={t} floaties={t >= T.floaties - 0.1 && t < T.walk ? clamp((t - T.floaties + 0.1) / 0.25) : 0} cereal={t >= T.cereal + 0.4 && t < T.walk ? clamp((t - T.cereal - 0.4) / 0.5) : 0} />
          <CupGear t={t} k={gearK} roll={roll} />
        </g>
      </g>
      {poolK > 0 && t > T.sank && <g transform={`translate(${CUP0.x},${CUP0.y})`}><Bubbles a={(t - T.sank) / 1.2} />
        {t < T.sank + 0.9 && <text x={0} y={-180 - (t - T.sank) * 80} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={100} fill="#2fe6ff" stroke="#05020f" strokeWidth={12} paintOrder="stroke" transform="rotate(-8)">BLOOP!</text>}
        <g transform={`translate(190,${-10 - clamp((t - T.sank - 0.6) / 0.3) * 40})`} opacity={clamp((t - T.sank - 0.6) / 0.3)}><Octo t={t} s={0.55} /></g></g>}
      {/* walk FX: dust puffs + music notes + "?" thoughts when commanded */}
      {walking && [0, 1, 2, 3].map((i) => { const a = ((t * 2.2 + i / 4) % 1); return <circle key={i} cx={cp.x + 110 + a * 120} cy={cp.y - 10 - a * 30} r={14 + a * 26} fill="#dfe8f5" opacity={0.55 * (1 - a)} />; })}
      {(t >= T.sit + 0.15 && t < T.good) && <text x={cp.x + 70} y={cp.y - 330} fontFamily={KID_FONT} fontWeight={700} fontSize={110} fill="#fff" stroke="#05020f" strokeWidth={12} paintOrder="stroke">{t < T.stay + 0.1 ? "…" : "…?"}</text>}
    </g>
  );

  const order: Who[] = ["helmy", "zam", "pucky", "biscuit"];
  return (
    <AbsoluteFill style={{ background: "#05020f", overflow: "hidden" }}>
      <Audio src={staticFile("ep/heads_cupday_dog.mp3")} />
      <Audio src={staticFile("music_happy.mp3")} volume={(f) => (f / FPS < OUTRO ? 0.18 : 0.4)} />
      {SHOTS.filter((s) => s.whip).map((s) => <Sequence key={s.from} from={Math.max(0, Math.round((s.from - 0.05) * FPS))} durationInFrames={40}><Audio src={staticFile("whoosh.wav")} volume={0.3} /></Sequence>)}
      {[0.25, ...HOT].map((s) => <Sequence key={s} from={Math.round(s * FPS)} durationInFrames={30}><Audio src={staticFile("pop.wav")} volume={0.4} /></Sequence>)}
      {BURSTS.map((s) => <Sequence key={`c${s}`} from={Math.round(s * FPS)} durationInFrames={60}><Audio src={staticFile("sfx/chime.wav")} volume={0.2} /></Sequence>)}
      <Sequence from={Math.round(T.sank * FPS)} durationInFrames={50}><Audio src={staticFile("sfx/beep.mp3")} volume={0.25} /></Sequence>
      <Sequence from={Math.round((T.puppyEnd + 0.05) * FPS)} durationInFrames={100}><Audio src={staticFile("sfx/crickets.wav")} volume={0.35} /></Sequence>
      <Sequence from={Math.round((T.stay + 0.45) * FPS)} durationInFrames={60}><Audio src={staticFile("sfx/crickets.wav")} volume={0.3} /></Sequence>
      <Sequence from={Math.round((wIn("h_dog", "dog") + 0.2) * FPS)} durationInFrames={40}><Audio src={staticFile("sfx/bark.wav")} volume={0.35} /></Sequence>
      <Sequence from={Math.round((T.good + 0.3) * FPS)} durationInFrames={30}><Audio src={staticFile("sfx/beep.mp3")} volume={0.3} /></Sequence>
      <Sequence from={Math.round((T.bestW + 0.1) * FPS)} durationInFrames={120}><Audio src={staticFile("sfx/crowd.wav")} volume={0.35} /></Sequence>
      <Sequence from={Math.round((T.walkies - 0.3) * FPS)} durationInFrames={40}><Audio src={staticFile("sfx/bark.wav")} volume={0.55} /></Sequence>
      <Sequence from={Math.round((T.walkies + 0.7) * FPS)} durationInFrames={40}><Audio src={staticFile("sfx/bark.wav")} volume={0.45} /></Sequence>
      <Sequence from={Math.round((OUTRO + 0.1) * FPS)}><Audio src={staticFile("sfx/crowd.wav")} volume={0.5} /></Sequence>

      <div style={{ position: "absolute", inset: 0, transformOrigin: "540px 1060px", transform: `rotate(${rot}deg) scale(${1 + Math.abs(rot) * 0.012})` }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: camT, filter: whip ? `blur(${whip * 12}px)` : undefined }}>
          <NeonRink t={t} cheer={outro || (t > T.bestW && t < T.lose) || (t > T.walkW && t < T.puppy) || (t > T.floaties && t < T.cereal) ? 1 : 0} spotX={spotX} spotColor={SPOTC[spotWho]} signs={SIGNS} blur={2.2} />
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <defs>
              {order.map((w) => <LitDefs key={w} id={`lit-${w}`} rim={RIM[w]} lead={LEADS.includes(w) || speaker === w} />)}
              <LitDefs id="litCup" rim="#fff3c4" k={1.3} />
              <LitDefs id="litPup" rim="#ffb65a" />
              <radialGradient id="dkPool" cx={spotX / 1080} cy={0.7} r={0.75} gradientTransform={`translate(${spotX / 1080} 0.7) scale(1 0.6) translate(${-spotX / 1080} -0.7)`}>
                <stop offset="0.28" stopColor="#05020f" stopOpacity={0} /><stop offset="0.75" stopColor="#05020f" stopOpacity={0.55} /><stop offset="1" stopColor="#05020f" stopOpacity={0.8} />
              </radialGradient>
            </defs>
            {/* darken everything outside the spotlight pool → hard light */}
            <rect x={-200} y={0} width={1480} height={1920} fill="url(#dkPool)" />
            <g transform="translate(985,600)"><Octo t={t} s={0.6} /></g>
            {order.map((w) => {
              const P = pos(w); const H = HEADS[w] as React.FC<HeadP & { visor?: number }>;
              if (w === "helmy" && helmyK <= 0.01) return null;
              const talking = speaker === w;
              const e = talking ? env(w[0]) : 0;
              const target = stolen ? { x: pupX, y: pupY } : speaker && speaker !== w ? pos(speaker) : null;
              const look: [number, number] = cupGone && w === "pucky" ? [Math.sin(t * 12) > 0 ? 1 : -1, 0] : target ? [clamp((target.x - P.x) / 400, -1, 1) * 0.85, clamp((target.y - P.y) / 500, -1, 1) * 0.6] : [Math.sin(t * 1.3 + P.x) * 0.3, 0];
              const wobble = talking ? Math.sin(t * 9) * 6 : Math.sin(t * 2.2 + P.x) * 3;
              const walkHop = w === "zam" && zp.walking ? Math.abs(Math.sin(t * 9)) * 60 : 0;
              const tilt = wobble + spin(w) + (w === "pucky" && cupGone ? Math.sin(t * 14) * 12 : 0) + (w === "zam" && zp.walking ? Math.sin(t * 9) * 10 : 0);
              const blink = (t * 0.8 + P.x * 0.003) % 3 < 0.08 ? 1 : 0;
              const hop = (outro ? Math.abs(Math.sin(t * 11 + P.x)) * 70 : 0) + hopOn(w) + e * 22 + walkHop;
              const big = talking ? 1.55 + hot * 0.7 : outro ? 1.4 : 1;
              const s = P.s * (talking ? 1.06 : 1) * (w === "helmy" ? helmyK : 1);
              return (
                <g key={w}>
                  {w === "pucky" && CupProp}
                  <Bouncer x={P.x} y={P.y} s={s} hop={hop} squash={talking ? e * 1.1 - hot * 0.9 : 0} tilt={tilt} t={t} float={1.6} shadowO={0.7} shadowC="#05020f">
                    <g filter={`url(#lit-${w})`}>
                      <H t={t} mood={moodOf(w)} talk={e} look={look} blink={blink} big={big} visor={w === "helmy" && t >= T.dog ? 1 : 0} />
                    </g>
                    {w === "biscuit" && t >= T.milk + 0.1 && t < T.walk && <Milk a={(t - T.milk - 0.1) * 2} />}
                    {w === "zam" && zp.walking && [0, 1].map((i) => { const a = (t * 1.3 + i / 2) % 1; return <text key={i} x={140 + a * 60} y={-190 - a * 120} fontFamily={KID_FONT} fontWeight={700} fontSize={70} fill="#2fe6ff" stroke="#05020f" strokeWidth={8} paintOrder="stroke" opacity={1 - a}>♪</text>; })}
                    {w === "zam" && t >= T.wants && t < T.sit && [0, 1, 2].map((i) => { const a = (t * 1.6 + i / 3) % 1; return <path key={i} transform={`translate(${-120 + i * 120},${-200 - a * 140}) scale(${1.4 - a * 0.6})`} d="M0 12 C-30 -10 -18 -34 0 -20 C18 -34 30 -10 0 12 Z" fill="#ff3d7f" stroke="#05020f" strokeWidth={4} opacity={1 - a} />; })}
                  </Bouncer>
                </g>
              );
            })}
            {/* leash */}
            {leashHolder && !stolen && (() => {
              const m = holderMouth(leashHolder);
              const zz = leashHolder === "zam" ? zp : POS[leashHolder];
              const hopNow = leashHolder === "zam" && zp.walking ? Math.abs(Math.sin(t * 9)) * 60 * zz.s : 0;
              const end = cupGone ? { x: m.x - 160, y: m.y + 120 } : collar;
              const sag = cupGone ? 40 : walking ? 30 + Math.sin(t * 9) * 20 : 40;
              const mx = (m.x + end.x) / 2, my = Math.max(m.y - hopNow, end.y) + sag;
              return <g>
                <path d={`M${m.x} ${m.y - hopNow} Q${mx} ${my} ${end.x} ${end.y}`} stroke="#05020f" strokeWidth={16} fill="none" strokeLinecap="round" />
                <path d={`M${m.x} ${m.y - hopNow} Q${mx} ${my} ${end.x} ${end.y}`} stroke="#ff4fd8" strokeWidth={9} fill="none" strokeLinecap="round" />
                {cupGone && <g transform={`translate(${end.x},${end.y}) rotate(${Math.sin(t * 6) * 20})`}><ellipse rx={50} ry={16} fill="none" stroke="#e8364f" strokeWidth={12} /><circle cy={22} r={13} fill="#ffd23f" stroke={INK} strokeWidth={5} /></g>}
              </g>;
            })()}
            {leashLying && !cupGone && <g>
              <path d={`M${collar.x} ${collar.y} Q${cp.x + 150} ${cp.y - 60} ${cp.x + 120} ${cp.y + 14}`} stroke="#05020f" strokeWidth={16} fill="none" strokeLinecap="round" />
              <path d={`M${collar.x} ${collar.y} Q${cp.x + 150} ${cp.y - 60} ${cp.x + 120} ${cp.y + 14}`} stroke="#ff4fd8" strokeWidth={9} fill="none" strokeLinecap="round" /></g>}
            {/* bone toss */}
            {boneA > 0 && boneA < 1.1 && (() => {
              const from = holderMouth("pucky"), to = { x: collar.x, y: collar.y - 40 };
              const k = clamp(boneA / 0.3);
              const x = boneA < 0.3 ? from.x + (to.x - from.x) * k : to.x + (boneA - 0.3) * 260, y = boneA < 0.3 ? from.y + (to.y - from.y) * k - Math.sin(k * Math.PI) * 220 : to.y - 160 * (boneA - 0.3) * 3 + 900 * (boneA - 0.3) ** 2;
              return <g><g transform={`translate(${x},${y}) rotate(${boneA * 900})`}><Bone s={0.9} /></g>
                {boneA > 0.28 && boneA < 0.7 && <text x={to.x - 20} y={to.y - 70} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={100} fill="#ffd23f" stroke="#05020f" strokeWidth={12} paintOrder="stroke" transform={`rotate(-10 ${to.x} ${to.y})`}>TONK!</text>}</g>;
            })()}
            {cupGone && <text x={CUP0.x - 280} y={WALK.y - 150} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={190} fill="#ffd23f" stroke="#05020f" strokeWidth={14} paintOrder="stroke" transform={`rotate(${Math.sin(t * 10) * 10} ${CUP0.x - 280} ${WALK.y - 190})`}>?!</text>}
            {/* the puppy steals the Cup */}
            {stolen && (() => {
              const run = t < OUTRO ? 1 : 0;
              const hopP = run ? Math.abs(Math.sin(t * 16)) * 70 : Math.abs(Math.sin(t * 10)) * 60;
              return <g>
                {run > 0 && [0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${pupX + 170 + i * 40} ${pupY - 140 + i * 45} l${120 + i * 30} 0`} stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.7 - i * 0.1} />)}
                <ellipse cx={pupX + 20} cy={pupY + 180} rx={150} ry={24} fill="#05020f" opacity={0.65} />
                <g transform={`translate(${pupX + 150},${pupY + 40 - hopP * 0.5}) scale(${CUPS * 0.9}) rotate(${-15 + Math.sin(t * 20) * 8})`} filter="url(#litCup)"><Cup t={t} /><CupGear t={t} k={1} roll={t * 900} /></g>
                <g transform={`translate(${pupX},${pupY - hopP}) scale(0.82) rotate(${run ? -8 + Math.sin(t * 16) * 6 : Math.sin(t * 8) * 8})`} filter="url(#litPup)"><Puppy t={t} mood={outro ? "laugh" : "happy"} run={run} talk={Math.abs(Math.sin(t * 12)) * 0.8} look={[-1, 0]} /></g>
              </g>;
            })()}
          </svg>
        </div>
      </div>

      {/* foreground depth: blurred dark pucks with parallax */}
      <div style={{ position: "absolute", left: -80 - (cx - 540) * 0.5, top: 1690, width: 320, height: 120, background: "#000", borderRadius: "50%", filter: "blur(16px)", opacity: 0.95 }} />
      <div style={{ position: "absolute", left: 800 - (cx - 540) * 0.6, top: 1770, width: 280, height: 100, background: "#000", borderRadius: "50%", filter: "blur(18px)", opacity: 0.9 }} />

      {/* diegetic info */}
      {t >= T.day + 0.6 && t < T.swim - 0.1 && <LedBoard age={t - T.day - 0.6} title="DAY WITH THE CUP" value="24 H" sub="every champ · since 1995" color="#ffd23f" />}
      {t >= T.sankLine + 0.25 && t < T.sank - 0.1 && <LedBoard age={t - T.sankLine - 0.25} title="PENGUINS PARTY · DOES IT FLOAT?" value="1991" sub="source: The Hockey Writers" />}
      {t >= T.dog + 0.3 && t < T.dogEnd + 0.3 && <DogTV age={t - T.dog - 0.3} t={t} />}
      {t >= T.moved - 0.05 && t < T.lose - 0.05 && <LedBoard age={t - T.moved + 0.05} title="CUP WALK TRACKER" value="0 STEPS" sub="best dog ever?" color="#ff4fd8" />}
      <Stamp age={t - T.sank - 0.15} text="IT SANK!" />
      <Stamp age={t - T.puppyW - 0.25} text="NOT A PUPPY" color="#2fe6ff" top={300} />
      <Stamp age={t - T.wheres} text="CUP MISSING!" color="#ffd23f" top={330} />
      <Stamp age={t - wIn("z_walkies", "walkies")} text="WALKIES!" color="#ff4fd8" top={330} />

      <Glitter t={t} rain={outro || (t > T.bestW && t < T.lose) ? 1 : 0} />
      <Streak k={whip} dir={si % 2 ? 1 : -1} />
      {/* hard vignette */}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 720px 1100px at 50% 50%, transparent 52%, rgba(3,1,10,0.85))" }} />

      {!outro && <NeonCaption t={t} />}
      {outro && <div style={{ position: "absolute", top: 250, left: 40, right: 140, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, fontSize: 110, lineHeight: 1.02, color: "#ffd23f", WebkitTextStroke: "16px #05020f", paintOrder: "stroke fill", textShadow: "0 0 30px #ff4fd8",
        transform: `scale(${interpolate((t - outroFrom) % 1.4, [0, 0.1, 0.2], [0.5, 1.15, 1], { extrapolateRight: "clamp" })})` }}>{t < OUTRO + 1.4 ? "FOLLOW FOR MORE!" : "DID YOU FIND THE OCTOPUS?"}</div>}
      <Watermark t={t} tag="WALKIES" />
      {whip > 0 && <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: whip * 0.16 }} />}
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: interpolate(t, [DUR - 0.3, DUR], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
    </AbsoluteFill>
  );
};
