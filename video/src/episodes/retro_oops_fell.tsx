// "Oops, I Fell!" – ~32 s 1930s retro special in a sepia 1910s rink. Old rule: goalies must stay standing. Biscuit keeps
// "accidentally" falling on the puck in ever sillier ways (plank → ballerina spin → slow-mo movie fall), referee Clubby
// whistles, then slips himself. Fact: Clint Benedict kept "accidentally" falling; in 1918 the NHL changed the rule so
// goalies could drop to the ice (NHL.com / The Hockey News). Callback: Biscuit naps in the crease and STILL makes the save.
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import WORDS_RAW from "../data/oops_fell_words.json";
import { KID_FONT, RetroCtx, useKidFont } from "../heads/Heads";
import { DRAW, Mood, mouthOpen } from "../mascots/Gang";
import { W, clamp, ease } from "./heads_cupday";
import { FilmOverlay, RetroDefs } from "./retro_sheet";
import { Octo, Word } from "./retro_puckyday";

const FPS = 60, BEAT = 60 / 130;
const INK = "#1f1810";
const RAW = WORDS_RAW as W[];
const PLACE: Record<string, number> = { c_rule: 0.4, p_shoot: 3.0, b_oops1: 4.75, c_pen: 5.6, p_again: 7.6, b_oops2: 9.65, h_real: 11.0, b_slip: 16.45, z_shiny: 18.2, c_oops: 20.85, h_1918: 21.75, b_nap: 24.95, p_awake: 27.45, b_save: 28.95 };
const SRC: Record<string, [number, number]> = {};
RAW.forEach((w) => { const s = SRC[w.segment]; SRC[w.segment] = s ? [s[0], w.end] : [w.start, w.end]; });
const WORDS: W[] = RAW.map((w) => { const d = PLACE[w.segment] - SRC[w.segment][0]; return { ...w, start: w.start + d, end: w.end + d }; });
const S = (id: string) => PLACE[id];
const E = (id: string) => PLACE[id] + SRC[id][1] - SRC[id][0];
const T = {
  tweet1: 0.3, shot1: E("p_shoot") + 0.05, fall1: E("p_shoot") + 0.4, tweet2: S("c_pen") - 0.05, up1: E("c_pen") - 0.2,
  shot2: E("p_again") + 0.05, spin0: E("p_again") + 0.3, spin1: E("p_again") + 1.45,
  slow0: E("h_real") + 0.2, slow1: S("b_slip") + 0.1, up2: E("b_slip") + 0.15,
  zam0: S("z_shiny") - 0.5, slip: E("z_shiny") + 0.1, land: E("z_shiny") + 0.75,
  nap: S("b_nap") + 0.2, shot3: E("b_nap") + 0.1, bounce: E("b_nap") + 0.5,
};
const FOLLOW = E("b_save") + 0.55, END = FOLLOW + 2.0;
export const RETRO_OOPS_FELL_FRAMES = Math.round(END * FPS);
type Who = "clubby" | "helmy" | "pucky" | "biscuit" | "zam";
const CODE: Record<string, Who> = { c: "clubby", h: "helmy", p: "pucky", b: "biscuit", z: "zam" };
const rnd = (k: number) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const SEGWORDS: Record<string, W[]> = {};
WORDS.forEach((w) => { (SEGWORDS[w.segment] ??= []).push(w); });
const CHUNKS: W[][] = (() => {
  const out: W[][] = []; let cur: W[] = [];
  WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (cur.length === 3 || /[.?!,:…"]$/.test(w.display) || !n || n.segment !== w.segment) { out.push(cur); cur = []; } });
  return out;
})();
const hopOnBeat = (t: number, h: number) => Math.abs(Math.sin(Math.PI * t / BEAT)) * h;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ---------------- 1910s rink ----------------
export const Rink: React.FC<{ t: number; shine: number; sign?: string }> = ({ t, shine, sign = "ZAM RINK · 1910s" }) => <g>
  <rect width={1080} height={1920} fill="#cdbd98" />
  {/* roof beams + bulbs */}
  {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M${i * 216 - 40} 200 L${i * 216 + 108} 120 L${i * 216 + 256} 200`} stroke="#8f7f5e" strokeWidth={14} fill="none" />)}
  <rect x={0} y={190} width={1080} height={22} fill="#8f7f5e" stroke={INK} strokeWidth={5} />
  {[180, 540, 900].map((x, i) => <g key={x}><path d={`M${x} 212 V290`} stroke={INK} strokeWidth={4} /><circle cx={x} cy={305} r={20} fill="#fbf7ee" stroke={INK} strokeWidth={5} opacity={0.7 + 0.3 * Math.sin(t * 9 + i)} /></g>)}
  {/* crowd of bowler hats */}
  <rect x={0} y={560} width={1080} height={360} fill="#a89670" />
  {Array.from({ length: 3 }).map((_, r) => Array.from({ length: 10 }).map((__, c) => { const x = c * 112 + (r % 2) * 56 + 20, y = 640 + r * 100 + Math.abs(Math.sin(t * 4 + c + r)) * 6; return <g key={`${r}-${c}`}>
    <rect x={x - 26} y={y - 10} width={52} height={70} rx={20} fill="#5f574a" /><circle cx={x} cy={y - 26} r={22} fill="#efe4cc" stroke={INK} strokeWidth={4} />
    <path d={`M${x - 30} ${y - 36} H${x + 30} M${x - 18} ${y - 36} Q${x} ${y - 70} ${x + 18} ${y - 36}`} fill="#2b2420" stroke="#2b2420" strokeWidth={8} />
  </g>; }))}
  <rect x={0} y={900} width={1080} height={110} fill="#8f7f5e" stroke={INK} strokeWidth={7} />
  {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M${i * 95} 900 v110`} stroke={INK} strokeWidth={5} />)}
  <rect x={280} y={850} width={520} height={80} rx={10} fill="#efe4cc" stroke={INK} strokeWidth={7} />
  <text x={540} y={906} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={44} fill={INK}>{sign}</text>
  {/* ice */}
  <rect x={0} y={1010} width={1080} height={910} fill="#efe9dc" />
  {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M${rnd(i) * 1000} ${1070 + rnd(i + 2) * 600} q${60 + rnd(i) * 80} ${-10 + rnd(i * 4) * 20} ${140 + rnd(i) * 120} 0`} stroke="#cbbd9c" strokeWidth={5} fill="none" />)}
  {shine > 0 && Array.from({ length: 10 }).map((_, i) => <path key={`s${i}`} transform={`translate(${60 + i * 105},${1300 + (i % 3) * 90}) scale(${shine * (0.6 + 0.4 * Math.abs(Math.sin(t * 6 + i)))})`} d="M0 -26 L7 -7 L26 0 L7 7 L0 26 L-7 7 L-26 0 L-7 -7 Z" fill="#fff" stroke={INK} strokeWidth={3} />)}
  <path d="M0 1360 H1080" stroke="#b4a37e" strokeWidth={8} />
</g>;
const Net: React.FC<{ t: number }> = ({ t }) => <g transform="translate(830,1330)">
  <path d="M-150 0 V-210 H150 V0" fill="#efe4cc" fillOpacity={0.3} stroke={INK} strokeWidth={14} />
  {Array.from({ length: 11 }).map((_, i) => <path key={i} d={`M${-140 + i * 28} -205 L${-120 + i * 24} -6`} stroke={INK} strokeWidth={3} opacity={0.5} />)}
  {Array.from({ length: 7 }).map((_, i) => <path key={`h${i}`} d={`M-146 ${-185 + i * 28} H146`} stroke={INK} strokeWidth={3} opacity={0.45} />)}
  <Octo x={110} y={-40} t={t} s={0.3} />
</g>;
const Card: React.FC<{ top: number; age: number; big: string; small: string; src?: string; rot?: number }> = ({ top, age, big, small, src, rot = 3 }) => age < 0 ? null : (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", fontFamily: KID_FONT, fontWeight: 700 }}>
    <div style={{ transform: `scale(${ease(age / 0.22, 2.2)}) rotate(${rot}deg)`, padding: "10px 40px 16px", background: "#1a130b", color: "#efe4cc", border: "8px solid #efe4cc", borderRadius: 24, textAlign: "center", maxWidth: 920 }}>
      <div style={{ fontSize: 64, lineHeight: 1.05, color: "#f5c542" }}>{big}</div>
      <div style={{ fontSize: 36, letterSpacing: 1 }}>{small}</div>
      {src && <div style={{ fontSize: 26, color: "#bfae8a" }}>source: {src}</div>}</div></div>
);

type Shot = { from: number; cam: [number, number, number] };
const SHOTS: Shot[] = [
  { from: 0, cam: [500, 1180, 1.25] },
  { from: S("c_rule") + 0.9, cam: [480, 1150, 1.55] },
  { from: S("p_shoot") - 0.1, cam: [560, 1250, 1.2] },
  { from: T.fall1 + 0.25, cam: [720, 1330, 1.6] },
  { from: S("c_pen") - 0.1, cam: [480, 1150, 1.5] },
  { from: S("p_again") - 0.1, cam: [560, 1250, 1.2] },
  { from: S("b_oops2") - 0.1, cam: [740, 1320, 1.6] },
  { from: S("h_real") - 0.1, cam: [500, 1220, 1.2] },
  { from: T.slow0, cam: [760, 1200, 1.4] },
  { from: S("b_slip") - 0.1, cam: [740, 1320, 1.6] },
  { from: T.zam0, cam: [540, 1250, 1.15] },
  { from: S("c_oops") - 0.1, cam: [480, 1300, 1.55] },
  { from: S("h_1918") - 0.1, cam: [420, 1220, 1.25] },
  { from: S("b_nap") - 0.1, cam: [760, 1300, 1.45] },
  { from: T.shot3, cam: [600, 1250, 1.2] },
  { from: S("b_save") - 0.1, cam: [780, 1300, 1.7] },
  { from: FOLLOW - 0.05, cam: [540, 1180, 1.2] },
];
type Cast = { who: Who; x: number; y: number; s?: number; mood?: Mood; flip?: boolean; rot?: number; hop?: number; sq?: number; arm?: number; sx?: number };

export const RetroOopsFell: React.FC = () => {
  useKidFont();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const slowmo = t >= T.slow0 && t < T.slow1;
  const tq = slowmo ? Math.floor(t * 6) / 6 : Math.floor(t * 12) / 12;   // slow-mo = choppier stop-motion
  const ffr = Math.floor(t * 12);
  const cur = WORDS.find((w) => t >= w.start - 0.04 && t <= w.end + 0.12);
  const spk = cur ? CODE[cur.segment[0]] : null;
  const segId = cur?.segment ?? null;
  const mouth = (who: string) => (spk === who && segId ? mouthOpen(SEGWORDS[segId], tq) : 0);

  const si = SHOTS.reduce((k, s, i) => (tq >= s.from ? i : k), 0);
  const [sx, sy, sz] = SHOTS[si].cam;
  const cz = sz, cx = Math.min(Math.max(sx, 540 / cz), 1080 - 540 / cz), cy = Math.min(Math.max(sy, 960 / cz), 1920 - 960 / cz);
  const jx = (rnd(ffr) - 0.5) * 6, jy = (rnd(ffr + 99) - 0.5) * 8;
  const slam = (at: number) => tq >= at && tq < at + 0.3;
  const shake = slam(T.fall1 + 0.3) || slam(T.spin1) || slam(T.slow1) || slam(T.land) ? (rnd(ffr * 5) - 0.5) * 40 : 0;
  const cam = `translate(${540 - cx * cz + jx + shake}, ${960 - cy * cz + jy}) scale(${cz})`;

  // ---------------- Biscuit (goalie) ----------------
  const BX = 790, BY = 1210;
  let b: Cast = { who: "biscuit", x: BX, y: BY, s: 0.95, mood: "tired", arm: 0 };
  const lying = (k: number, extra = 0): Partial<Cast> => ({ rot: -90 * k + extra, y: BY + 95 * k, x: BX - 60 * k });
  if (tq >= T.fall1 && tq < T.up1) { const k = ease(clamp((tq - T.fall1) / 0.3), 0); b = { ...b, ...lying(k), mood: tq >= S("c_pen") ? "smug" : "tired" }; }
  else if (tq >= T.up1 && tq < T.spin0) { const k = clamp((tq - T.up1) / 0.25); b = { ...b, ...lying(1 - ease(k, 1.8)), mood: "smug", hop: k < 1 ? Math.sin(k * Math.PI) * 60 : 0 }; }
  else if (tq >= T.spin0 && tq < T.spin1) { const k = (tq - T.spin0) / (T.spin1 - T.spin0); b = { ...b, sx: Math.cos(k * Math.PI * 6), hop: Math.sin(k * Math.PI) * 120, mood: "bliss", arm: 70 }; }
  else if (tq >= T.spin1 && tq < T.slow0) { const k = ease(clamp((tq - T.spin1) / 0.25), 0); b = { ...b, ...lying(k), mood: "smug" }; }
  else if (tq >= T.slow0 && tq < T.slow1) {
    const k = (tq - T.slow0) / (T.slow1 - T.slow0);
    b = { ...b, x: BX - 80 * k, y: BY - Math.sin(Math.min(1, k * 1.1) * Math.PI) * 260 + 95 * ease(clamp((k - 0.7) / 0.3), 0), rot: -100 * k, mood: k < 0.8 ? "shock" : "proud", arm: 80 };
  } else if (tq >= T.slow1 && tq < T.up2) b = { ...b, ...lying(1), mood: "proud", arm: 80 };
  else if (tq >= T.up2 && tq < T.nap) { const k = clamp((tq - T.up2) / 0.25); b = { ...b, ...lying(1 - ease(k, 1.8)), mood: tq >= T.slip ? "laugh" : "tired" }; }
  else if (tq >= T.nap) { const k = ease(clamp((tq - T.nap) / 0.4), 0); b = { ...b, ...lying(k), x: BX - 40 * k, mood: tq >= FOLLOW ? "laugh" : tq >= E("b_save") - 0.2 ? "wink" : "sleep", sq: tq >= T.bounce && tq < T.bounce + 0.2 ? 0.25 : Math.sin(tq * 3) * 0.03 }; }

  // ---------------- Pucky ----------------
  const PX = 230, PY = 1300;
  let p: Cast = { who: "pucky", x: PX, y: PY, s: 0.75, mood: "determined" };
  const shotPath = (t0: number, tgtX: number, tgtY: number) => { const k = clamp((tq - t0) / 0.38); return { x: lerp(PX, tgtX, ease(k, 0)), y: lerp(PY, tgtY, k) - Math.sin(k * Math.PI) * 80, rot: k * 540 }; };
  const under = { x: BX - 150, y: BY + 150, s: 0.6, mood: "dizzy" as Mood };
  if (tq >= T.shot1 && tq < T.fall1 + 0.3) p = { ...p, ...shotPath(T.shot1, BX - 150, BY + 150), mood: "laugh" };
  else if (tq >= T.fall1 + 0.3 && tq < E("c_pen")) p = { ...p, ...under };
  else if (tq >= E("c_pen") && tq < T.shot2) { const k = clamp((tq - E("c_pen")) / 0.4); p = { ...p, x: lerp(BX - 150, PX, ease(k, 0)), y: lerp(BY + 150, PY, k), mood: "angry", rot: k < 1 ? -10 : 0 }; }
  else if (tq >= T.shot2 && tq < T.spin1) p = { ...p, ...shotPath(T.shot2, BX - 150, BY + 150), mood: "laugh" };
  else if (tq >= T.spin1 && tq < S("h_real") + 0.4) p = { ...p, ...under };
  else if (tq >= S("h_real") + 0.4 && tq < T.shot3) { const k = clamp((tq - S("h_real") - 0.4) / 0.4); p = { ...p, x: lerp(BX - 150, PX, ease(k, 0)), y: lerp(BY + 150, PY, k), mood: tq >= T.slow1 ? "shock" : "grumpy" }; }
  else if (tq >= T.shot3 && tq < T.bounce) p = { ...p, ...shotPath(T.shot3, BX - 80, BY + 20), mood: "laugh" };
  else if (tq >= T.bounce && tq < FOLLOW) { const k = clamp((tq - T.bounce) / 0.8); p = { ...p, x: lerp(BX - 80, 360, k), y: BY + 20 - Math.sin(k * Math.PI) * 420 + (PY - BY - 20) * k, rot: -k * 720, mood: k < 1 ? "dizzy" : "shock" }; }
  if (tq >= FOLLOW) p = { ...p, x: 330, y: PY, rot: 0, mood: "laugh", hop: hopOnBeat(t, 90) };

  // ---------------- Clubby (referee) ----------------
  const CX = 470, CY = 1150;
  let c: Cast = { who: "clubby", x: CX, y: CY, s: 0.8, mood: "angry", arm: 60 };
  if (tq >= T.slip && tq < T.land) { const k = (tq - T.slip) / (T.land - T.slip); c = { ...c, y: CY - Math.sin(k * Math.PI) * 340 + 90 * k, rot: -450 * k, mood: "shock" }; }
  else if (tq >= T.land && tq < FOLLOW) c = { ...c, rot: -90, y: CY + 90, x: CX - 30, mood: tq >= S("h_1918") ? "dizzy" : "sad" };
  else if (tq >= FOLLOW) c = { ...c, mood: "laugh", hop: hopOnBeat(t + BEAT / 2, 60), rot: Math.sin(2 * Math.PI * t / BEAT) * 10 };
  else c = { ...c, mood: tq >= S("c_pen") && tq < E("c_pen") + 0.3 ? "angry" : tq >= S("b_oops2") ? "grumpy" : tq >= S("c_rule") ? "proud" : "talk" };
  const whistle = (tq >= T.tweet1 && tq < T.tweet1 + 0.5) || (tq >= T.tweet2 && tq < T.tweet2 + 0.5) || (tq >= T.spin1 + 0.2 && tq < T.spin1 + 0.6);
  const capOff = tq >= T.tweet2 + 0.1 && tq < T.tweet2 + 1.6 ? tq - T.tweet2 - 0.1 : -1;

  // ---------------- Helmy + Zam ----------------
  const hOn = (a: number, b2: number) => tq >= a - 0.35 && tq < b2 + 0.35;
  const hIn = hOn(S("h_real"), E("h_real")) || hOn(S("h_1918"), E("h_1918"));
  const hx = (() => { const a = tq < S("h_1918") - 0.35 ? S("h_real") : S("h_1918"); const e2 = tq < S("h_1918") - 0.35 ? E("h_real") : E("h_1918"); const kin = clamp((tq - a + 0.35) / 0.3), kout = clamp((tq - e2) / 0.3); return -150 + 330 * ease(kin, 1.4) - 330 * kout; })();
  const zk = clamp((tq - T.zam0) / (T.slip + 0.4 - T.zam0));
  const zOn = tq >= T.zam0 && tq < T.slip + 0.5;
  const shine = tq >= T.zam0 + 0.4 && tq < S("h_1918") + 1.5 ? 1 : 0;

  const cast: Cast[] = [];
  cast.push(c);
  if (hIn) cast.push({ who: "helmy", x: hx, y: 1250, s: 0.72, mood: tq >= S("h_1918") ? "starry" : "talk" });
  if (tq >= FOLLOW) cast.push({ who: "helmy", x: 150, y: 1250, s: 0.72, mood: "laugh", hop: hopOnBeat(t + 0.2, 60) });
  cast.push(b);
  cast.push(p);
  if (zOn) cast.push({ who: "zam", x: lerp(-200, 1300, zk), y: 1420, s: 0.8, mood: "laugh", rot: -6 });
  if (tq >= FOLLOW) cast.push({ who: "zam", x: 980, y: 1420, s: 0.75, mood: "laugh", flip: true, hop: hopOnBeat(t + 0.3, 50) });

  const tf = (q: Cast) => {
    const talk = spk === q.who, open = mouth(q.who);
    const bounce = talk && !q.hop ? Math.abs(Math.sin(tq * 14)) * 10 : 0;
    const sq = q.sq ?? (talk ? open * 0.08 : 0);
    const s = (q.s ?? 1) * 1.55;
    return { open, talk, s, str: `translate(${q.x},${q.y - bounce - (q.hop ?? 0)}) rotate(${q.rot ?? 0}) scale(${s * (q.flip ? -1 : 1) * (q.sx ?? 1) * (1 + sq)},${s * (1 - sq)})` };
  };
  const draw = (q: Cast) => {
    const Dr = DRAW[q.who];
    const { open, talk, s, str } = tf(q);
    const arm = q.arm !== undefined ? q.arm + (talk ? Math.sin(tq * 16) * 14 : 0) : talk ? Math.sin(tq * 16) * 26 : Math.sin(tq * 4 + q.x) * 8;
    return <g key={q.who}>
      <ellipse cx={q.x} cy={Math.max(q.y, 1150) + 140 * s * 0.8} rx={110 * s * 0.8} ry={14 * s * 0.6} fill={INK} opacity={0.28} />
      <g transform={str}>
        <Dr p={{ open, blink: (ffr + Math.round(q.x)) % 37 === 0, look: spk && spk !== q.who ? 10 : 0, arm, mood: q.mood ?? "talk", t: tq }} />
        {q.who === "clubby" && <g>
          {/* referee stripes + cap + whistle */}
          {[-100, -60, -20, 20].map((y) => <rect key={y} x={-33} y={y + 50} width={66} height={14} fill="#2b2420" opacity={0.55} />)}
          {capOff < 0 && <g transform="translate(0,-146)"><path d="M-42 0 Q-42 -40 0 -40 Q42 -40 42 0 Z" fill="#2b2420" stroke={INK} strokeWidth={5} /><path d="M-42 0 H66 Q72 8 60 10 H-42 Z" fill="#1a1612" stroke={INK} strokeWidth={5} /></g>}
          {whistle && <g transform="translate(26,14)"><rect x={0} y={-8} width={40} height={18} rx={8} fill="#cbbd9c" stroke={INK} strokeWidth={4} /><circle cx={44} cy={8} r={13} fill="#cbbd9c" stroke={INK} strokeWidth={4} /></g>}
        </g>}
        {q.who === "biscuit" && tq >= T.nap && tq < FOLLOW && <g transform="translate(-70,40) rotate(90)"><path d="M0 0 q20 -20 40 0" stroke={INK} strokeWidth={6} fill="none" /></g>}
      </g>
    </g>;
  };
  const zzz = tq >= T.nap + 0.3 && tq < FOLLOW && Array.from({ length: 3 }).map((_, i) => { const a = (t * 0.6 + i / 3) % 1; return <text key={i} x={BX - 40 + a * 90} y={BY - 40 - a * 180} fontFamily={KID_FONT} fontWeight={700} fontSize={44 + a * 30} fill="#efe4cc" stroke={INK} strokeWidth={8} paintOrder="stroke" opacity={1 - a}>Z</text>; });
  const spinLines = tq >= T.spin0 && tq < T.spin1 && Array.from({ length: 4 }).map((_, i) => <ellipse key={i} cx={BX} cy={BY - 20 + i * 40} rx={170 - i * 10} ry={26} fill="none" stroke={INK} strokeWidth={5} strokeDasharray="40 30" transform={`rotate(${-6 + i * 4} ${BX} ${BY})`} />);
  const cap = capOff >= 0 && <g transform={`translate(${CX + 60 * capOff},${CY - 220 - 700 * capOff + 900 * capOff * capOff}) rotate(${capOff * 720})`}><path d="M-42 0 Q-42 -40 0 -40 Q42 -40 42 0 Z" fill="#2b2420" stroke={INK} strokeWidth={5} /><path d="M-42 0 H66 Q72 8 60 10 H-42 Z" fill="#1a1612" stroke={INK} strokeWidth={5} /></g>;

  const chunk = CHUNKS.find((q, k) => t >= q[0].start - 0.04 && t < (CHUNKS[k + 1]?.[0].start ?? 99) - 0.04 && t <= q[q.length - 1].end + 0.4);
  const flick = 0.05 + rnd(ffr * 3) * 0.08;
  const outro = tq >= FOLLOW;
  const iris = interpolate(tq, [END - 0.55, END - 0.1], [1400, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const musicVol = (f: number) => { const tt = f / FPS; return tt < 0.4 ? 0.6 : tt >= T.slow0 && tt < T.slow1 ? 0.08 : tt >= T.bounce && tt < T.bounce + 0.3 ? 0 : tt < FOLLOW ? 0.24 : 0.7; };
  const sfx: [string, number, number, number?][] = [
    ["sfx/peep.mp3", T.tweet1, 0.6], ["whoosh.wav", T.shot1, 0.35], ["brand/impact.wav", T.fall1 + 0.3, 0.6], ["sfx/boing.wav", T.fall1 + 0.32, 0.35],
    ["sfx/peep.mp3", T.tweet2, 0.7], ["sfx/peep.mp3", T.tweet2 + 0.25, 0.6], ["pop.wav", T.tweet2 + 0.15, 0.4],
    ["whoosh.wav", T.shot2, 0.35], ["sfx/musicbox_intro.wav", T.spin0, 0.35, 70], ["brand/impact.wav", T.spin1, 0.6], ["sfx/peep.mp3", T.spin1 + 0.2, 0.5],
    ["sfx/chime.wav", S("h_real") + 0.9, 0.45], ["brand/riser.wav", T.slow0, 0.25, 110], ["brand/impact.wav", T.slow1, 0.7],
    ["brand/rimshot.wav", E("b_slip") + 0.05, 0.4], ["sfx/scrape.wav", T.zam0, 0.45], ["sfx/boing.wav", T.slip, 0.5], ["brand/impact.wav", T.land, 0.65], ["sfx/crowd.wav", T.land + 0.1, 0.35, 120],
    ["sfx/chime.wav", S("h_1918") + 0.9, 0.45], ["sfx/snore.wav", T.nap + 0.4, 0.4, 150], ["whoosh.wav", T.shot3, 0.35], ["sfx/boing.wav", T.bounce, 0.6],
    ["brand/rimshot.wav", E("b_save") + 0.05, 0.55], ["sfx/crowd.wav", E("b_save") + 0.15, 0.4, 150],
  ];

  return (
    <AbsoluteFill style={{ background: "#0b0805", overflow: "hidden" }}>
      {Object.keys(PLACE).map((id) => <Sequence key={id} from={Math.round(PLACE[id] * FPS)}><Audio src={staticFile("ep/oops_fell.mp3")} startFrom={Math.max(0, Math.round((SRC[id][0] - 0.03) * FPS))} endAt={Math.round((SRC[id][1] + 0.08) * FPS)} /></Sequence>)}
      <Audio src={staticFile("music_pucky_bounce_long.mp3")} volume={musicVol} />
      <Audio src={staticFile("sfx/film_crackle_long.wav")} volume={0.22} />
      {SHOTS.slice(1).map((s) => <Sequence key={s.from} from={Math.round(s.from * FPS)} durationInFrames={30}><Audio src={staticFile("whoosh.wav")} volume={0.18} /></Sequence>)}
      {sfx.map(([f, at, v, d], i) => <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={d ?? 90}><Audio src={staticFile(f)} volume={v} /></Sequence>)}

      <RetroCtx.Provider value={true}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <RetroDefs />
          <g transform={cam}>
            <g filter="url(#retroInk)">
              <Rink t={tq} shine={shine} />
              <Net t={tq} />
              {outro && <Octo x={190} y={1520} t={tq} s={0.5} />}
              {spinLines}
              {cast.map(draw)}
              {cap}
              {zzz}
              <Word x={480} y={900} age={tq - T.tweet1} text="TWEET!" size={110} rot={-8} />
              <Word x={720} y={1060} age={tq - T.fall1 - 0.3} text="PLOP!" size={120} rot={6} />
              <Word x={520} y={900} age={tq - T.tweet2} text="TWEET-TWEET!" size={80} rot={-6} />
              <Word x={760} y={980} age={tq - T.spin0 - 0.3} text="TWIRL!" size={110} rot={-8} />
              <Word x={720} y={1060} age={tq - T.spin1} text="PLOP!" size={120} rot={-6} />
              <Word x={720} y={1060} age={tq - T.slow1} text="KA-THUD!" size={110} rot={6} />
              <Word x={560} y={1120} age={tq - T.zam0 - 0.4} text="SHINY!" size={100} rot={-6} />
              <Word x={480} y={920} age={tq - T.slip} text="WHOOPS!" size={110} rot={8} />
              <Word x={680} y={1060} age={tq - T.bounce} text="BOING!" size={120} rot={-8} />
            </g>
          </g>
        </svg>
      </RetroCtx.Provider>

      {slowmo && <div style={{ position: "absolute", top: 300, left: 0, right: 0, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, fontSize: 70, color: "#efe4cc", letterSpacing: 10, WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill" }}>S L O W - M O</div>}

      {chunk && !outro && <div style={{ position: "absolute", top: 1560, left: 60, right: 170, textAlign: "center" }}>
        <span style={{ display: "inline-block", padding: "12px 28px", background: "#1a130b", border: "6px solid #efe4cc", borderRadius: 18, fontFamily: KID_FONT, fontWeight: 700, fontSize: 76, lineHeight: 1.1, color: "#efe4cc", letterSpacing: 2, transform: `scale(${t - chunk[0].start < 0.08 ? 0.9 + (t - chunk[0].start) * 1.25 : 1})` }}>
          {chunk.map((w, k) => <span key={k} style={{ color: w.keyword ? "#f5c542" : undefined }}>{(k ? " " : "") + w.display.replace(/^…/, "").toUpperCase()}</span>)}</span></div>}

      {tq >= S("h_real") + 0.9 && tq < T.slow0 && <Card top={250} age={tq - S("h_real") - 0.9} big="CLINT BENEDICT · 1910s" small={'kept falling on the puck "by accident"'} src="NHL.com" rot={-2} />}
      {tq >= S("h_1918") + 0.9 && tq < S("b_nap") + 0.3 && <Card top={250} age={tq - S("h_1918") - 0.9} big="1918: NEW RULE!" small="goalies may drop to the ice" src="NHL.com / The Hockey News" rot={2} />}

      {tq < S("p_shoot") - 0.1 && <div style={{ position: "absolute", top: 200, left: 50, right: 50, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700 }}>
        <div style={{ display: "inline-block", padding: "14px 30px", background: "#efe4cc", color: INK, border: `8px solid ${INK}`, borderRadius: 20, fontSize: 76, lineHeight: 1.05, transform: `rotate(-2deg) scale(${ease(t / 0.2, 2)})`, boxShadow: `10px 10px 0 ${INK}` }}>OLD RULE:<br /><span style={{ color: "#b07d12" }}>GOALIES CAN'T FALL!</span></div></div>}

      {outro && <div style={{ position: "absolute", top: 520, width: 1080, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, color: INK }}>
        <div style={{ display: "inline-block", padding: "14px 34px", background: "#efe4cc", border: `8px solid ${INK}`, borderRadius: 22, boxShadow: `10px 10px 0 ${INK}`, transform: `rotate(-2deg) scale(${ease((tq - FOLLOW) / 0.2, 2)})` }}>
          <div style={{ fontSize: 88, lineHeight: 1.05 }}>FOLLOW FOR MORE!</div>
          {tq >= FOLLOW + 0.8 && <div style={{ fontSize: 50, marginTop: 10, color: "#8a5f0a" }}>DID YOU FIND THE OCTOPUS?</div>}
        </div></div>}

      <FilmOverlay seed={ffr} />
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: flick }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs><mask id="irisOF"><rect width={1080} height={1920} fill="#fff" /><circle cx={540} cy={1180} r={iris} fill="#000" /></mask></defs>
        <rect width={1080} height={1920} fill="#0b0805" mask="url(#irisOF)" />
      </svg>
      <div style={{ position: "absolute", top: 60, left: 50, padding: "6px 16px", border: "4px solid #efe4cc", borderRadius: 12, fontFamily: KID_FONT, fontWeight: 700, fontSize: 30, color: "#efe4cc", background: "#1a130bcc", letterSpacing: 2 }}>ZAM · OOPS, I FELL!</div>
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: interpolate(t, [END - 0.1, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
    </AbsoluteFill>
  );
};
