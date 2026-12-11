// "Hats Off!" – ~31 s 1930s retro special. Legend (Hockey Hall of Fame credits it): Toronto hatter Sammy Taft gave a
// free hat to players who scored three goals – the "hat trick". Bill Mosienko scored three in 21 seconds (1952), the
// fastest hat trick in NHL history (NHL.com). Sepia world – the ONLY colour is the HATS. Pucky scores three in
// fast-forward, gets showered with hundreds of colour hats, is buried; Zam's siren gets a hat; Biscuit builds a hat
// tower ("I'm keeping ALL of them"); Pucky gets a tiny cap: "Best. Hat. Ever." – then Biscuit's tower topples.
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import WORDS_RAW from "../data/hats_off_words.json";
import { KID_FONT, RetroCtx, useKidFont } from "../heads/Heads";
import { DRAW, Mood, mouthOpen } from "../mascots/Gang";
import { W, clamp, ease } from "./heads_cupday";
import { FilmOverlay, RetroDefs } from "./retro_sheet";
import { Octo, Word } from "./retro_puckyday";

const FPS = 60, BEAT = 60 / 130;
const INK = "#1f1810";
const RAW = WORDS_RAW as W[];
const PLACE: Record<string, number> = { c_free: 0.4, p_shiny: 3.8, h_21: 5.3, b_show: 8.5, p_trick: 12.6, c_here: 13.6, p_lot: 17.7, z_shiny: 19.1, b_keep: 20.9, p_mine: 24.2, p_best: 26.0 };
const SRC: Record<string, [number, number]> = {};
RAW.forEach((w) => { const s = SRC[w.segment]; SRC[w.segment] = s ? [s[0], w.end] : [w.start, w.end]; });
const WORDS: W[] = RAW.map((w) => { const d = PLACE[w.segment] - SRC[w.segment][0]; return { ...w, start: w.start + d, end: w.end + d }; });
const S = (id: string) => PLACE[id];
const E = (id: string) => PLACE[id] + SRC[id][1] - SRC[id][0];
const segW = (id: string) => WORDS.filter((w) => w.segment === id);
const T = {
  window: S("p_shiny") - 0.25, g: [9.45, 10.45, 11.45], toss: E("c_here") - 0.1, rain0: E("c_here") + 0.1, rain1: 17.5,
  zamIn: S("z_shiny") - 0.6, zamHat: E("z_shiny") + 0.05, cap: E("p_mine") + 0.25, topple: E("p_best") + 0.35,
};
const FOLLOW = T.topple + 1.3, END = FOLLOW + 2.1;
export const RETRO_HATS_OFF_FRAMES = Math.round(END * FPS);
type Who = "clubby" | "helmy" | "pucky" | "biscuit" | "zam";
const CODE: Record<string, Who> = { c: "clubby", h: "helmy", p: "pucky", b: "biscuit", z: "zam" };
const rnd = (k: number) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const SEGWORDS: Record<string, W[]> = {};
WORDS.forEach((w) => { (SEGWORDS[w.segment] ??= []).push(w); });
const CHUNKS: W[][] = (() => {
  const out: W[][] = []; let cur: W[] = [];
  WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (cur.length === 3 || /[.?!,:…]$/.test(w.display) || !n || n.segment !== w.segment) { out.push(cur); cur = []; } });
  return out;
})();
const hopOnBeat = (t: number, h: number) => Math.abs(Math.sin(Math.PI * t / BEAT)) * h;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const COLS = ["#e63946", "#f5b700", "#3a86ff", "#2ec27e", "#ff70a6", "#ff8c1a", "#9b5de5", "#00c2c7"];

// ---------------- hats (the only colour) ----------------
type HatKind = 0 | 1 | 2 | 3 | 4;
const Hat: React.FC<{ kind: HatKind; col: string; x: number; y: number; s?: number; rot?: number }> = ({ kind, col, x, y, s = 1, rot = 0 }) => <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
  {kind === 0 && <g>{/* top hat */}<rect x={-30} y={-78} width={60} height={70} rx={6} fill={col} stroke={INK} strokeWidth={5} /><rect x={-30} y={-30} width={60} height={12} fill="#1f1810" opacity={0.55} /><ellipse cx={0} cy={-6} rx={50} ry={11} fill={col} stroke={INK} strokeWidth={5} /></g>}
  {kind === 1 && <g>{/* bowler */}<path d="M-34 -8 Q-34 -62 0 -62 Q34 -62 34 -8 Z" fill={col} stroke={INK} strokeWidth={5} /><ellipse cx={0} cy={-6} rx={50} ry={10} fill={col} stroke={INK} strokeWidth={5} /><path d="M-33 -20 H33" stroke={INK} strokeWidth={6} opacity={0.5} /></g>}
  {kind === 2 && <g>{/* flat cap */}<path d="M-40 -6 Q-40 -44 4 -46 Q40 -44 40 -16 L62 -6 Z" fill={col} stroke={INK} strokeWidth={5} strokeLinejoin="round" /><circle cx={2} cy={-46} r={5} fill={INK} /></g>}
  {kind === 3 && <g>{/* fedora */}<path d="M-30 -10 L-24 -54 Q0 -44 24 -54 L30 -10 Z" fill={col} stroke={INK} strokeWidth={5} strokeLinejoin="round" /><rect x={-28} y={-26} width={56} height={10} fill={INK} opacity={0.5} /><ellipse cx={0} cy={-8} rx={56} ry={10} fill={col} stroke={INK} strokeWidth={5} /></g>}
  {kind === 4 && <g>{/* bobble beanie */}<path d="M-36 -6 Q-36 -58 0 -58 Q36 -58 36 -6 Z" fill={col} stroke={INK} strokeWidth={5} /><rect x={-38} y={-18} width={76} height={16} rx={6} fill="#fbf7ee" stroke={INK} strokeWidth={4} /><circle cx={0} cy={-62} r={13} fill="#fbf7ee" stroke={INK} strokeWidth={4} /></g>}
</g>;

// ---------------- set: Toronto street + hat shop + outdoor rink ----------------
const Street: React.FC<{ t: number }> = ({ t }) => <g>
  <rect width={1080} height={1920} fill="#d8caa9" />
  {/* neighbouring brick buildings */}
  {[0, 840].map((x) => <g key={x}><rect x={x} y={260} width={240} height={660} fill="#b8a47c" stroke={INK} strokeWidth={8} />
    {Array.from({ length: 10 }).map((_, r) => <path key={r} d={`M${x} ${300 + r * 60} h240`} stroke="#9c8a63" strokeWidth={4} />)}
    {[0, 1].map((i) => <rect key={i} x={x + 40 + i * 100} y={360} width={60} height={90} fill="#efe4cc" stroke={INK} strokeWidth={6} />)}</g>)}
  {/* hat shop */}
  <rect x={230} y={300} width={620} height={620} fill="#cdbd98" stroke={INK} strokeWidth={9} />
  <path d="M210 300 L540 200 L870 300 Z" fill="#a89670" stroke={INK} strokeWidth={9} />
  <rect x={290} y={330} width={500} height={90} rx={14} fill="#efe4cc" stroke={INK} strokeWidth={8} />
  <text x={540} y={393} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={58} fill={INK}>HAT SHOP</text>
  <text x={540} y={455} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={30} fill="#5f574a">TORONTO · 1940s</text>
  {/* awning */}
  <path d="M250 480 H830 L800 540 H280 Z" fill="#efe4cc" stroke={INK} strokeWidth={7} />
  {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M${282 + i * 62} 480 l-6 60`} stroke={INK} strokeWidth={14} opacity={0.35} />)}
  {/* window (hats in it are drawn in the colour layer) */}
  <rect x={290} y={560} width={360} height={300} rx={10} fill="#efe9dc" stroke={INK} strokeWidth={9} />
  {[690, 790].map((y) => <path key={y} d={`M300 ${y} H640`} stroke={INK} strokeWidth={7} />)}
  <Octo x={330} y={820} t={t} s={0.3} />
  {/* door */}
  <rect x={680} y={580} width={130} height={340} rx={10} fill="#8f7f5e" stroke={INK} strokeWidth={8} /><circle cx={790} cy={760} r={9} fill={INK} />
  {/* falling snow */}
  {Array.from({ length: 22 }).map((_, i) => <circle key={i} cx={(rnd(i) * 1080 + Math.sin(t + i) * 20) % 1080} cy={(rnd(i * 3) * 900 + t * 60) % 900} r={4 + rnd(i * 5) * 4} fill="#fbf7ee" opacity={0.8} />)}
  {/* boards + ice */}
  <rect x={0} y={910} width={1080} height={100} fill="#8f7f5e" stroke={INK} strokeWidth={8} />
  {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M${i * 95} 910 v100`} stroke={INK} strokeWidth={5} />)}
  <rect x={0} y={1010} width={1080} height={910} fill="#efe9dc" />
  {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M${rnd(i) * 1000} ${1070 + rnd(i + 2) * 600} q${60 + rnd(i) * 80} ${-10 + rnd(i * 4) * 20} ${140 + rnd(i) * 120} 0`} stroke="#cbbd9c" strokeWidth={5} fill="none" />)}
</g>;
const GX = 860, GY = 1340;
const Net: React.FC = () => <g transform={`translate(${GX},${GY})`}>
  <path d="M-150 0 V-210 H150 V0" fill="#efe4cc" fillOpacity={0.3} stroke={INK} strokeWidth={14} />
  {Array.from({ length: 11 }).map((_, i) => <path key={i} d={`M${-140 + i * 28} -205 L${-120 + i * 24} -6`} stroke={INK} strokeWidth={3} opacity={0.5} />)}
  {Array.from({ length: 7 }).map((_, i) => <path key={`h${i}`} d={`M-146 ${-185 + i * 28} H146`} stroke={INK} strokeWidth={3} opacity={0.45} />)}
</g>;
const Card: React.FC<{ top: number; age: number; big: string; small: string; src?: string; rot?: number }> = ({ top, age, big, small, src, rot = 3 }) => age < 0 ? null : (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", fontFamily: KID_FONT, fontWeight: 700 }}>
    <div style={{ transform: `scale(${ease(age / 0.22, 2.2)}) rotate(${rot}deg)`, padding: "10px 40px 16px", background: "#1a130b", color: "#efe4cc", border: "8px solid #efe4cc", borderRadius: 24, textAlign: "center", maxWidth: 920 }}>
      <div style={{ fontSize: 80, lineHeight: 1.05, color: "#f5c542" }}>{big}</div>
      <div style={{ fontSize: 36, letterSpacing: 1 }}>{small}</div>
      {src && <div style={{ fontSize: 26, color: "#bfae8a" }}>source: {src}</div>}</div></div>
);

// rain of hats + pile surface
const RAIN = Array.from({ length: 170 }).map((_, i) => ({ i, ts: lerp(T.rain0, T.rain1, Math.pow(rnd(i * 2.3), 0.8)), x: 50 + rnd(i * 5.1) * 980, kind: Math.floor(rnd(i * 7.7) * 5) as HatKind, col: COLS[i % COLS.length], s: 0.8 + rnd(i * 3.3) * 0.5, spin: (rnd(i * 9.1) - 0.5) * 900 }));
const PILE_H = (t: number) => 190 * clamp((t - T.rain0) / (T.rain1 + 0.6 - T.rain0));
const surf = (x: number, t: number) => 1500 - PILE_H(t) * Math.exp(-Math.pow((x - 540) / 360, 2)) - 30 * (PILE_H(t) / 190);
const FALL = 0.75;

type CamShot = { from: number; cam: [number, number, number] };
const CAMS: CamShot[] = [
  { from: 0, cam: [540, 1020, 1.05] },
  { from: T.window - 0.05, cam: [480, 760, 1.5] },
  { from: S("h_21") - 0.1, cam: [420, 1260, 1.25] },
  { from: S("b_show") - 0.1, cam: [840, 1250, 1.6] },
  { from: T.g[0] - 0.15, cam: [600, 1250, 1.1] },
  { from: S("p_trick") - 0.1, cam: [520, 1300, 1.55] },
  { from: S("c_here") - 0.1, cam: [330, 1220, 1.4] },
  { from: T.rain0 + 0.1, cam: [540, 1100, 1.0] },
  { from: S("p_lot") - 0.1, cam: [520, 1290, 1.75] },
  { from: T.zamIn, cam: [700, 1250, 1.25] },
  { from: S("b_keep") - 0.1, cam: [800, 1000, 1.05] },
  { from: S("p_mine") - 0.1, cam: [520, 1250, 1.5] },
  { from: T.topple - 0.05, cam: [600, 1080, 1.0] },
  { from: FOLLOW - 0.05, cam: [540, 1150, 1.05] },
];
type Cast = { key: string; who: Who; x: number; y: number; s?: number; mood?: Mood; flip?: boolean; rot?: number; hop?: number; sq?: number; arm?: number };

export const RetroHatsOff: React.FC = () => {
  useKidFont();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const ffwd = t >= T.g[0] - 0.3 && t < S("p_trick") - 0.1;
  const tq = Math.floor(t * 12) / 12;
  const ffr = Math.floor(t * 12);
  const cur = WORDS.find((w) => t >= w.start - 0.04 && t <= w.end + 0.12);
  const spk = cur ? CODE[cur.segment[0]] : null;
  const segId = cur?.segment ?? null;
  const mouth = (who: string) => (spk === who && segId ? mouthOpen(SEGWORDS[segId], tq) : 0);
  const outro = tq >= FOLLOW;

  const ci = CAMS.reduce((k, s, i) => (tq >= s.from ? i : k), 0);
  const [sx, sy, sz] = CAMS[ci].cam;
  const cz = sz, cx = Math.min(Math.max(sx, 540 / cz), 1080 - 540 / cz), cy = Math.min(Math.max(sy, 960 / cz), 1920 - 960 / cz);
  const jx = (rnd(ffr) - 0.5) * 6, jy = (rnd(ffr + 99) - 0.5) * 8;
  const slam = (at: number) => tq >= at && tq < at + 0.25;
  const shake = T.g.some((g) => slam(g + 0.3)) || slam(T.topple + 0.45) || slam(T.cap) ? (rnd(ffr * 5) - 0.5) * 36 : 0;
  const cam = `translate(${540 - cx * cz + jx + shake}, ${960 - cy * cz + jy}) scale(${cz})`;

  // ---------------- Pucky ----------------
  const PX = 520, PY = 1340;
  let p: Cast = { key: "p", who: "pucky", x: PX, y: PY, s: 0.8, mood: "talk" };
  if (tq < T.window) p = { ...p, mood: tq > 1.6 ? "love" : "wow" };
  else if (tq < S("h_21") - 0.2) { const k = clamp((tq - T.window) / 0.25); p = { ...p, x: lerp(PX, 470, k), y: lerp(PY, 800, ease(k, 0)) - Math.sin(k * Math.PI) * 120, s: lerp(0.8, 0.5, k), sq: k >= 1 ? 0.14 : 0, mood: "love" }; }
  else if (tq < T.g[0]) { const k = clamp((tq - S("h_21") + 0.2) / 0.3); p = { ...p, x: lerp(470, 300, k), y: lerp(800, 1380, ease(k, 0)) - Math.sin(k * Math.PI) * 100, s: 0.75, mood: tq >= S("b_show") ? "smug" : "wow" }; }
  else if (tq < S("p_trick") - 0.2) {
    const gi = T.g.reduce((k, g, i) => (tq >= g ? i : k), 0), a = tq - T.g[gi];
    const k = clamp(a / 0.3), back = clamp((a - 0.55) / 0.35);
    p = { ...p, x: lerp(lerp(300, GX - 20, ease(k, 0)), 300, back), y: lerp(1380, GY - 70, k * (1 - back)) - Math.sin(k * Math.PI) * 60, s: 0.75, rot: k * 360 * (1 - back), mood: "laugh" };
  } else if (tq < T.rain0 + 0.4) p = { ...p, x: PX, y: PY - 20, mood: tq >= S("c_here") ? "starry" : "proud", arm: 80, hop: tq >= S("p_trick") && tq < E("p_trick") + 0.2 ? 80 : 0 };
  else if (tq < S("p_mine") - 0.1) p = { ...p, x: PX, y: 1300, mood: tq >= S("p_lot") ? "dizzy" : "shock" };
  else if (tq < FOLLOW) { const k = clamp((tq - S("p_mine") + 0.1) / 0.3); p = { ...p, x: PX, y: lerp(1300, 1170, ease(k, 1.5)), mood: tq >= S("p_best") ? "starry" : tq >= T.cap ? "wow" : "angry", sq: slam(T.cap) ? 0.15 : 0 }; }
  else p = { ...p, x: 470, y: 1180, mood: "laugh", hop: hopOnBeat(t, 110) };

  // ---------------- Biscuit (goalie) ----------------
  let b: Cast = { key: "b", who: "biscuit", x: GX, y: 1240, s: 0.9, mood: "grumpy" };
  if (ffwd) { const gi = T.g.reduce((k, g, i) => (tq >= g ? i : k), 0), a = tq - T.g[gi]; const dive = clamp(a / 0.25) * (1 - clamp((a - 0.6) / 0.3)); b = { ...b, x: GX + (gi % 2 ? 120 : -120) * dive, rot: (gi % 2 ? 70 : -70) * dive, mood: gi === 2 ? "dizzy" : "shock" }; }
  else if (tq >= S("b_keep") - 0.4 && tq < FOLLOW) b = { ...b, mood: tq >= T.topple ? "shock" : tq >= E("b_keep") ? "smug" : "proud" };
  if (outro) b = { ...b, mood: "laugh", hop: hopOnBeat(t + 0.2, 70) };
  // hat tower on Biscuit's head
  const towerN = (() => {
    if (tq < S("b_keep")) return 0;
    const ws = segW("b_keep"); if (tq < ws[2].start) return 1; if (tq < ws[4].start) return 2;
    return Math.min(16, 2 + Math.floor((tq - ws[4].start) * 9));
  })();
  const toppleK = ease(clamp((tq - T.topple) / 0.5), 0);

  // ---------------- Clubby (hatter) ----------------
  let c: Cast = { key: "c", who: "clubby", x: 190, y: 1230, s: 0.85, mood: "talk" };
  if (tq >= T.toss - 0.2 && tq < T.rain1) c = { ...c, mood: "laugh", arm: 80 + Math.sin(tq * 20) * 30, rot: Math.sin(tq * 12) * 6 };
  else if (tq >= T.rain1 && tq < FOLLOW) c = { ...c, mood: tq >= T.topple ? "shock" : "proud" };
  if (outro) c = { ...c, mood: "laugh", hop: hopOnBeat(t + BEAT / 2, 70) };

  // ---------------- Helmy + Zam ----------------
  const hk = clamp((tq - S("h_21") + 0.35) / 0.3) * (1 - clamp((tq - E("h_21")) / 0.3));
  const helmy: Cast | null = hk > 0 ? { key: "h", who: "helmy", x: 640, y: 1380 + 460 * (1 - ease(hk, 1.5)), s: 0.7, mood: "starry" } : outro ? { key: "h", who: "helmy", x: 670, y: 1430, s: 0.6, mood: "laugh", hop: hopOnBeat(t + 0.3, 60) } : null;
  const zk = clamp((tq - T.zamIn) / 0.6);
  const zam: Cast | null = tq >= T.zamIn ? { key: "z", who: "zam", x: lerp(1350, 720, ease(zk, 1.2)), y: 1150, s: 0.7, mood: "laugh", flip: true, hop: outro ? hopOnBeat(t + 0.1, 50) : 0 } : null;

  const cast: Cast[] = [c, b, ...(helmy ? [helmy] : []), p, ...(zam ? [zam] : [])];
  const tf = (q: Cast) => {
    const talk = spk === q.who, open = mouth(q.who);
    const bounce = talk && !q.hop ? Math.abs(Math.sin(tq * 14)) * 10 : 0;
    const sq = q.sq ?? (talk ? open * 0.08 : 0);
    const s = (q.s ?? 1) * 1.55;
    return { open, talk, s, ty: q.y - bounce - (q.hop ?? 0), str: `translate(${q.x},${q.y - bounce - (q.hop ?? 0)}) rotate(${q.rot ?? 0}) scale(${s * (q.flip ? -1 : 1) * (1 + sq)},${s * (1 - sq)})` };
  };
  const draw = (q: Cast) => {
    const Dr = DRAW[q.who];
    const { open, talk, s, str } = tf(q);
    const arm = q.arm !== undefined ? q.arm + (talk ? Math.sin(tq * 16) * 14 : 0) : talk ? Math.sin(tq * 16) * 26 : Math.sin(tq * 4 + q.x) * 8;
    return <g key={q.key}>
      {q.y > 1150 && <ellipse cx={q.x} cy={q.y + 140 * s * 0.8} rx={110 * s * 0.8} ry={14 * s * 0.6} fill={INK} opacity={0.28} />}
      <g transform={str}><Dr p={{ open, blink: (ffr + Math.round(q.x)) % 37 === 0, look: spk && spk !== q.who ? 10 : 0, arm, mood: q.mood ?? "talk", t: tq }} /></g>
    </g>;
  };

  // colour hats in the window
  const windowHats = [[360, 680, 0], [460, 680, 1], [560, 680, 3], [400, 780, 2], [520, 780, 4], [610, 780, 0]] as [number, number, HatKind][];
  const windowGlow = 0.6 + 0.4 * Math.sin(tq * 5);
  // personal hats: Clubby's top hat, Zam's siren hat, Pucky's tiny cap, Biscuit's tower
  const head = (q: Cast, dy: number) => { const { ty, s } = tf(q); return { x: q.x, y: ty - dy * s }; };
  const cH = head(c, 128);
  const zH = zam ? head(zam, 95) : null;
  const zHatK = zam ? clamp((tq - T.zamHat + 0.35) / 0.35) : 0;
  const pH = head(p, 70);
  const capK = clamp((tq - T.cap + 0.3) / 0.3);
  const bH = head(b, 60);

  const chunk = CHUNKS.find((q, k) => t >= q[0].start - 0.04 && t < (CHUNKS[k + 1]?.[0].start ?? 99) - 0.04 && t <= q[q.length - 1].end + 0.4);
  const flick = 0.05 + rnd(ffr * 3) * 0.08;
  const iris = interpolate(tq, [END - 0.55, END - 0.1], [1400, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const musicVol = (f: number) => { const tt = f / FPS; return tt < 0.4 ? 0.6 : tt >= T.rain0 && tt < T.rain1 ? 0.5 : tt < FOLLOW ? 0.24 : 0.7; };
  const secs = Math.min(21, Math.max(0, Math.floor((tq - S("h_21") - 0.6) * 12)));
  const sfx: [string, number, number, number?][] = [
    ["sfx/chime.wav", 1.0, 0.4], ["sfx/boing.wav", T.window + 0.25, 0.4], ["sfx/scratch.wav", S("h_21") + 0.4, 0.25, 40],
    ["sfx/tick.wav", S("h_21") + 0.7, 0.3], ["sfx/tick.wav", S("h_21") + 1.0, 0.3], ["sfx/tick.wav", S("h_21") + 1.3, 0.3], ["sfx/tick.wav", S("h_21") + 1.6, 0.3], ["sfx/chime.wav", S("h_21") + 2.4, 0.5],
    ["sfx/vhs.wav", T.g[0] - 0.3, 0.25, 50],
    ...T.g.flatMap((g) => [["whoosh.wav", g, 0.35], ["brand/impact.wav", g + 0.3, 0.5], ["sfx/horn.wav", g + 0.32, 0.2, 40]] as [string, number, number, number?][]),
    ["sfx/crowd.wav", S("p_trick"), 0.4, 120], ["pop.wav", T.toss, 0.5], ["brand/riser.wav", T.rain0 - 0.2, 0.25, 40],
    ...Array.from({ length: 16 }).map((_, i) => ["pop.wav", T.rain0 + 0.4 + i * 0.18, 0.18] as [string, number, number]),
    ["sfx/crowd.wav", T.rain0 + 0.5, 0.35, 160], ["sfx/scrape.wav", T.zamIn, 0.4], ["pop.wav", T.zamHat, 0.5], ["sfx/honk.wav", T.zamHat + 0.15, 0.35],
    ...segW("b_keep").slice(0, 5).map((w) => ["pop.wav", w.start, 0.3] as [string, number, number]),
    ["sfx/boing.wav", T.cap, 0.55], ["brand/rimshot.wav", E("p_best") + 0.05, 0.4], ["whoosh.wav", T.topple, 0.4], ["brand/impact.wav", T.topple + 0.45, 0.6], ["sfx/crowd.wav", T.topple + 0.5, 0.4, 120],
  ];

  return (
    <AbsoluteFill style={{ background: "#0b0805", overflow: "hidden" }}>
      {Object.keys(PLACE).map((id) => <Sequence key={id} from={Math.round(PLACE[id] * FPS)}><Audio src={staticFile("ep/hats_off.mp3")} startFrom={Math.max(0, Math.round((SRC[id][0] - 0.03) * FPS))} endAt={Math.round((SRC[id][1] + 0.08) * FPS)} /></Sequence>)}
      <Audio src={staticFile("music_pucky_bounce_long.mp3")} volume={musicVol} />
      <Audio src={staticFile("sfx/film_crackle_long.wav")} volume={0.22} />
      {CAMS.slice(1).map((s) => <Sequence key={s.from} from={Math.round(s.from * FPS)} durationInFrames={30}><Audio src={staticFile("whoosh.wav")} volume={0.16} /></Sequence>)}
      {sfx.map(([f, at, v, d], i) => <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={d ?? 60}><Audio src={staticFile(f)} volume={v} /></Sequence>)}

      <RetroCtx.Provider value={true}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <RetroDefs />
          <defs><radialGradient id="hatGlow"><stop offset="0" stopColor="#ffe36e" stopOpacity={0.55} /><stop offset="1" stopColor="#ffe36e" stopOpacity={0} /></radialGradient></defs>
          <g transform={cam}>
            <g filter="url(#retroInk)">
              <Street t={tq} />
              <Net />
            </g>
            {/* window hats sit BEHIND the cast (Pucky presses his face against the glass) */}
            <ellipse cx={470} cy={730} rx={260} ry={190} fill="url(#hatGlow)" opacity={windowGlow} />
            {windowHats.map(([x, y, k], i) => <Hat key={i} kind={k} col={COLS[i]} x={x} y={y} s={0.95} rot={Math.sin(tq * 3 + i) * 4} />)}
            <g filter="url(#retroInk)">{cast.map(draw)}</g>
            {/* ---- colour layer: hats ---- */}
            {/* Clubby's hatter top hat */}
            <Hat kind={0} col="#e63946" x={cH.x} y={cH.y + 10} s={1.05} rot={(c.rot ?? 0) + Math.sin(tq * 4) * 3} />
            {/* rain + pile */}
            {RAIN.filter((h) => tq >= h.ts).map((h) => {
              const a = tq - h.ts, k = clamp(a / FALL), land = surf(h.x, h.ts + FALL) + 46;
              const y = k < 1 ? lerp(-100, land, k * k) : land; const rot = k < 1 ? h.spin * a : (rnd(h.i) - 0.5) * 40;
              return <Hat key={h.i} kind={h.kind} col={h.col} x={h.x + (k < 1 ? Math.sin(a * 8 + h.i) * 30 : 0)} y={y} s={h.s} rot={rot} />;
            })}
            {tq >= T.rain1 && <g filter="url(#retroInk)"><Octo x={790} y={surf(790, T.rain1) - 10} t={tq} s={0.32} /></g>}
            {/* Zam's siren hat */}
            {zH && zHatK > 0 && <Hat kind={3} col="#2ec27e" x={zH.x} y={lerp(zH.y - 500, zH.y, zHatK * zHatK)} s={0.9} rot={zHatK < 1 ? zHatK * 360 : Math.sin(tq * 6) * 6} />}
            {/* Biscuit's tower */}
            {towerN > 0 && <g transform={`rotate(${Math.sin(tq * 3) * (2 + towerN * 0.5) - toppleK * 100} ${bH.x} ${bH.y})`}>
              {Array.from({ length: towerN }).map((_, i) => <Hat key={i} kind={(i % 5) as HatKind} col={COLS[(i + 3) % COLS.length]} x={bH.x + Math.sin(tq * 3 + i * 0.6) * i * 1.5 + toppleK * rnd(i) * 200 * (i / towerN)} y={bH.y - i * 44 + toppleK * i * 10} s={1} rot={(rnd(i) - 0.5) * 12 + toppleK * rnd(i * 3) * 90} />)}
            </g>}
            {/* Pucky's tiny cap */}
            {capK > 0 && <Hat kind={2} col="#e63946" x={pH.x} y={lerp(pH.y - 600, pH.y, capK * capK)} s={0.45} rot={capK < 1 ? capK * 540 : -8} />}
            {outro && <g filter="url(#retroInk)"><Octo x={150} y={1500} t={tq} s={0.45} /></g>}
            <g filter="url(#retroInk)">
              <Word x={470} y={560} age={tq - T.window - 0.25} text="SMOOSH!" size={100} rot={-6} />
              {T.g.map((g, i) => <Word key={i} x={GX - 60} y={1000} age={tq - g - 0.3} text={`${i + 1}!`} size={160} rot={i % 2 ? 8 : -8} />)}
              <Word x={540} y={1060} age={tq - S("p_trick")} text="HAT TRICK!" size={120} rot={-6} />
              <Word x={540} y={700} age={tq - T.rain0 - 0.3} text="HATS!!!" size={140} rot={6} />
              <Word x={720} y={1060} age={tq - T.zamHat} text="HONK!" size={100} rot={6} />
              <Word x={520} y={1010} age={tq - T.cap} text="BOINK!" size={110} rot={-6} />
              <Word x={680} y={860} age={tq - T.topple - 0.45} text="TIMBER!" size={130} rot={-8} />
            </g>
          </g>
        </svg>
      </RetroCtx.Provider>

      {ffwd && <div style={{ position: "absolute", top: 1440, left: 70, fontFamily: KID_FONT, fontWeight: 700, fontSize: 70, color: "#efe4cc", WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill", opacity: ffr % 2 ? 1 : 0.6 }}>▶▶ FAST</div>}

      {chunk && !outro && <div style={{ position: "absolute", top: 1560, left: 60, right: 170, textAlign: "center" }}>
        <span style={{ display: "inline-block", padding: "12px 28px", background: "#1a130b", border: "6px solid #efe4cc", borderRadius: 18, fontFamily: KID_FONT, fontWeight: 700, fontSize: 76, lineHeight: 1.1, color: "#efe4cc", letterSpacing: 2, transform: `scale(${t - chunk[0].start < 0.08 ? 0.9 + (t - chunk[0].start) * 1.25 : 1})` }}>
          {chunk.map((w, k) => <span key={k} style={{ color: w.keyword ? "#f5c542" : undefined }}>{(k ? " " : "") + w.display.replace(/^…/, "").toUpperCase()}</span>)}</span></div>}

      {tq >= S("c_free") + 1.3 && tq < S("p_shiny") - 0.3 && <Card top={230} age={tq - S("c_free") - 1.3} big="THE HAT TRICK" small="legend: a Toronto hatter gave free hats for 3 goals" src="Hockey Hall of Fame / NHL.com" rot={-2} />}
      {tq >= S("h_21") + 0.6 && tq < S("b_show") + 0.7 && <Card top={230} age={tq - S("h_21") - 0.6} big={`0:${String(secs).padStart(2, "0")}`} small="Bill Mosienko · 3 goals in 21 seconds · 1952 · NHL record" src="NHL.com" rot={2} />}

      {outro && <div style={{ position: "absolute", top: 560, width: 1080, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, color: INK }}>
        <div style={{ display: "inline-block", padding: "14px 34px", background: "#efe4cc", border: `8px solid ${INK}`, borderRadius: 22, boxShadow: `10px 10px 0 ${INK}`, transform: `rotate(-2deg) scale(${ease((tq - FOLLOW) / 0.2, 2)})` }}>
          <div style={{ fontSize: 88, lineHeight: 1.05 }}>FOLLOW FOR MORE!</div>
          {tq >= FOLLOW + 0.8 && <div style={{ fontSize: 50, marginTop: 10, color: "#8a5f0a" }}>DID YOU FIND THE OCTOPUS?</div>}
        </div></div>}

      <FilmOverlay seed={ffr} />
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: flick }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs><mask id="irisHO"><rect width={1080} height={1920} fill="#fff" /><circle cx={540} cy={1200} r={iris} fill="#000" /></mask></defs>
        <rect width={1080} height={1920} fill="#0b0805" mask="url(#irisHO)" />
      </svg>
      <div style={{ position: "absolute", top: 60, left: 50, padding: "6px 16px", border: "4px solid #efe4cc", borderRadius: 12, fontFamily: KID_FONT, fontWeight: 700, fontSize: 30, color: "#efe4cc", background: "#1a130bcc", letterSpacing: 2 }}>ZAM · HATS OFF!</div>
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: interpolate(t, [END - 0.1, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
    </AbsoluteFill>
  );
};
