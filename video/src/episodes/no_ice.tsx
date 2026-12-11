// "NO ICE! 52 seconds to game time" – 58 s. A real story with a deadline: the on-screen clock IS the runtime.
// New tech: 2.5D rink (CSS-3D perspective plane + JS projection for upright "billboard" heads, contact shadows and
// mirror reflections), orbiting drone camera with eased moves instead of hard cuts, impact frames, smear trails,
// satisfying layer build (blueprint/concrete → water passes → white-paint roller → lines + centre face → flood +
// crystal freeze wave → glossy lit ice). Score + foley from scripts/make_no_ice_audio.py (new D-minor cue that is
// built layer by layer like the ice, silence + heartbeat before the buzzer, D-major fanfare).
// Facts: rink ice goes on in thin layers; the white is paint sealed under ice; over 12,000 gallons of water
// (NHL.com – Lightning "Gearing up for game time"; Predators ice install Q&A; HowStuffWorks).
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import WORDS_RAW from "../data/no_ice_words.json";
import { KID_FONT, useKidFont } from "../heads/Heads";
import { DRAW, Mood, mouthOpen } from "../mascots/Gang";
import { W, clamp, ease } from "./heads_cupday";
import { Octo } from "./retro_puckyday";

const FPS = 60;
const INK = "#1f1810";
const RAW = WORDS_RAW as W[];
const PLACE: Record<string, number> = {
  p_where: 0.25, z_today: 1.35, b_pressure: 2.85,
  h_layers: 11.0, p_frozen: 15.4, z_nope: 16.6,
  h_paint: 21.0, p_boo: 25.6, p_lie: 27.0,
  p_face: 32.5, b_mine: 34.3,
  h_gallons: 41.0, z_almost: 46.0,
  z_perfect: 53.0, b_nice: 54.6, p_play: 56.0,
};
const SRC: Record<string, [number, number]> = {};
RAW.forEach((w) => { const s = SRC[w.segment]; SRC[w.segment] = s ? [s[0], w.end] : [w.start, w.end]; });
const PL_CUT = RAW.find((w) => w.segment === "p_play" && w.word === "pl")!;
SRC.p_play = [SRC.p_play[0], PL_CUT.start + 0.12];
const WORDS: W[] = RAW.map((w) => { const d = PLACE[w.segment] - SRC[w.segment][0]; return { ...w, start: w.start + d, end: Math.min(w.end, SRC[w.segment][1]) + d }; });
const S = (id: string) => PLACE[id];
const E = (id: string) => PLACE[id] + SRC[id][1] - SRC[id][0];

const END = 58.0, BUZZ = 52.0;
export const NO_ICE_FRAMES = Math.round(END * FPS);
const T = { zamGo: 9.0, splat: 18.4, roll: 25.3, reveal: 38.0, flood0: 40.2, flood1: 46.4, frz0: 43.5, frz1: 48.8, hush: 49.0, jump: 57.0 };
const PASS_END = [11.8, 13.6, 15.2, 18.8];
const CODE: Record<string, Who> = { p: "pucky", z: "zam", b: "biscuit", h: "helmy" };
type Who = "pucky" | "zam" | "biscuit" | "helmy";
const rnd = (k: number) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const smooth = (k: number) => { const c = clamp(k); return c * c * (3 - 2 * c); };
const SEGWORDS: Record<string, W[]> = {};
WORDS.forEach((w) => { (SEGWORDS[w.segment] ??= []).push(w); });
const CHUNKS: W[][] = (() => {
  const out: W[][] = []; let cur: W[] = [];
  WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (cur.length === 3 || /[.?!,:…—]$/.test(w.display) || !n || n.segment !== w.segment) { out.push(cur); cur = []; } });
  return out;
})();

// ---------------------------------------------------------------- world (rink plane, units ≈ px at scale 1)
const RW = 400, RL = 940, RR = 250; // half width, half length, corner radius
const rinkPath = (w = RW, l = RL, r = RR) => `M${-w + r} ${-l} H${w - r} Q${w} ${-l} ${w} ${-l + r} V${l - r} Q${w} ${l} ${w - r} ${l} H${-w + r} Q${-w} ${l} ${-w} ${l - r} V${-l + r} Q${-w} ${-l} ${-w + r} ${-l} Z`;
const STRIP_X = [-300, -100, 100, 300];
const stripY = (i: number, t: number) => { const k = clamp((t - (20.4 + i * 2.3)) / 2.2); return i % 2 ? lerp(-900, 900, k) : lerp(900, -900, k); };

const zamPos = (t: number): [number, number, number] => { // x, y, heading(deg)
  if (t < T.zamGo) return [0, 1040, 180];
  if (t < 10.2) { const k = ease(clamp((t - T.zamGo) / 1.2), 0.5); return [0, lerp(1040, 800, k), 180]; }
  if (t < 19.5) {
    const starts = [10.2, ...PASS_END]; let p = 0; while (p < 3 && t >= PASS_END[p]) p++;
    const k = clamp((t - starts[p]) / (PASS_END[p] - starts[p])); const rx = 330 - p * 60, ry = 820 - p * 130; const a = Math.PI / 2 + k * Math.PI * 2;
    return [Math.cos(a) * rx, Math.sin(a) * ry, (a * 180) / Math.PI + 90];
  }
  if (t < 20.4) return [lerp(0, -300, clamp(t - 19.5)), lerp(800, 900, clamp(t - 19.5)), 180];
  if (t < 29.6) { const i = Math.min(3, Math.floor((t - 20.4) / 2.3)); return [STRIP_X[i], stripY(i, t), i % 2 ? 0 : 180]; }
  if (t < 30) return [300, 900, 0];
  if (t < 40) { const q = Math.floor((t - 30) * 4); const k = smooth(((t - 30) * 4) % 1); const P = (j: number): [number, number] => [(rnd(j) - 0.5) * 640, (rnd(j + 50) - 0.5) * 1600]; const a = P(q), b = P(q + 1); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), Math.atan2(b[1] - a[1], b[0] - a[0]) * 57.3 + 90]; }
  if (t < T.flood0) return [0, 880, 180];
  if (t < T.flood1) return [0, lerp(880, -880, (t - T.flood0) / (T.flood1 - T.flood0)), 180];
  if (t < BUZZ + 0.3) return [0, lerp(-880, -1040, clamp((t - T.flood1) / 1.0)), 180];
  if (t < 55.3) { const a = (t - BUZZ - 0.3) * 1.6; return [Math.sin(a) * 280, -600 + (1 - Math.cos(a)) * 300, 0]; }
  const k = smooth((t - 55.3) / 1.4); const a0 = 3.0 * 1.6; return [lerp(Math.sin(a0) * 280, 0, k), lerp(-600 + (1 - Math.cos(a0)) * 300, 1040, k), 180];
};

// ---------------------------------------------------------------- camera
type Key = { t: number; d: number; th: number; ph: number; s: number; c: [number, number] | "zam" };
const K = (t: number, d: number, th: number, ph: number, s: number, c: [number, number] | "zam"): Key => ({ t, d, th, ph, s, c });
const KEYS: Key[] = [
  K(0, 0, 20, 40, 3.2, [0, 0]),
  K(1.25, 0.3, -10, 50, 1.9, [0, 960]),
  K(2.7, 0.3, 160, 50, 2.0, [0, -720]),
  K(4.6, 1.8, -20, 55, 0.62, [0, 0]),
  K(7.0, 2.0, 25, 58, 0.66, [0, 120]),
  K(9.0, 0.5, 10, 60, 1.4, [0, 900]),
  K(10.1, 0.8, 0, 35, 0.6, [0, 0]),
  K(10.9, 0.4, 70, 55, 1.6, [470, -90]),
  K(13.4, 0.6, 20, 40, 0.62, [0, 0]),
  K(15.2, 0.4, -30, 55, 1.8, [-150, 250]),
  K(17.1, 0.3, -10, 45, 0.9, [0, 0]),
  K(18.4, 0.15, -10, 45, 1.1, [150, -280]),
  K(19.2, 0.6, 0, 40, 0.62, [0, 0]),
  K(20.1, 0.5, 30, 62, 1.0, "zam"),
  K(24.6, 0.4, 15, 55, 1.3, [100, 560]),
  K(26.9, 0.3, -20, 45, 2.0, [100, 655]),
  K(28.6, 0.8, 0, 50, 0.62, [0, 0]),
  K(30.0, 0.4, 0, 12, 0.6, [0, 0]),
  K(32.3, 0.4, 0, 45, 1.7, [0, 0]),
  K(37.8, 0.3, 0, 8, 1.15, [0, 0]),
  K(39.4, 0.5, 0, 30, 0.65, [0, 0]),
  K(40.1, 0.5, -25, 65, 1.0, "zam"),
  K(44.8, 1.0, 30, 50, 0.6, [0, -100]),
  K(45.9, 0.4, 10, 55, 1.5, "zam"),
  K(47.6, 1.2, 0, 30, 0.55, [0, 0]),
  K(BUZZ, 0.25, 0, 20, 0.6, [0, 0]),
  K(52.3, 1.2, 35, 58, 0.75, [0, 0]),
  K(54.4, 0.6, 10, 50, 1.6, [0, 60]),
  K(T.jump, 0.9, 20, 40, 3.2, [0, 0]),
];
const camAt = (t: number) => {
  const cOf = (k: Key): [number, number] => (k.c === "zam" ? (() => { const z = zamPos(t); return [z[0], z[1]] as [number, number]; })() : k.c);
  let i = 0; while (i + 1 < KEYS.length && t >= KEYS[i + 1].t) i++;
  const k1 = KEYS[i], k0 = KEYS[Math.max(0, i - 1)];
  const a = i === 0 ? 1 : smooth((t - k1.t) / Math.max(0.001, k1.d));
  const c0 = cOf(k0), c1 = cOf(k1);
  return { th: lerp(k0.th, k1.th, a), ph: lerp(k0.ph, k1.ph, a), s: lerp(k0.s, k1.s, a), cx: lerp(c0[0], c1[0], a), cy: lerp(c0[1], c1[1], a), moving: a < 1 && k1.d > 0 && k1.d < 0.45 };
};
const PERSP = 1700, OX = 540, OY = 1000;
type Cam = ReturnType<typeof camAt>;
const proj = (c: Cam, X: number, Y: number) => {
  const px = (X - c.cx) * c.s, py = (Y - c.cy) * c.s; const th = (c.th * Math.PI) / 180, ph = (c.ph * Math.PI) / 180;
  const x1 = px * Math.cos(th) - py * Math.sin(th), y1 = px * Math.sin(th) + py * Math.cos(th);
  const y2 = y1 * Math.cos(ph), z2 = y1 * Math.sin(ph); const f = PERSP / (PERSP - z2);
  return { x: OX + x1 * f, y: OY + y2 * f, f };
};

// ---------------------------------------------------------------- the episode
type Cast = { who: Who; X: number; Y: number; s?: number; mood: Mood; hop?: number; sq?: number; rot?: number; ghost?: boolean; flip?: boolean; smear?: number };

export const NoIce: React.FC = () => {
  useKidFont();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const tq = Math.floor(t * 30) / 30; // smooth camera, characters on 2s-ish
  const tc = Math.floor(t * 12) / 12;
  const ffr = Math.floor(t * 12);
  const cam = camAt(t);
  const cur = WORDS.find((w) => t >= w.start - 0.04 && t <= w.end + 0.12);
  const spk = cur ? CODE[cur.segment[0]] : null;
  const segId = cur?.segment ?? null;
  const mouth = (who: string) => (spk === who && segId ? mouthOpen(SEGWORDS[segId], tc) : 0);
  const hush = t >= T.hush && t < BUZZ;
  const lit = t >= BUZZ;

  // ---------------- state of the ice ----------------
  const passDone = PASS_END.filter((p) => t >= p).length;
  const curPass = t >= 10.2 && t < 19.5 ? Math.min(3, passDone) : -1;
  const z = zamPos(tq);
  const floodY = t < T.flood0 ? 99999 : lerp(880, -880, clamp((t - T.flood0) / (T.flood1 - T.flood0)));
  const frzY = t < T.frz0 ? 99999 : lerp(960, -960, clamp((t - T.frz0) / (T.frz1 - T.frz0)));
  const linesK = clamp((t - 30.2) / 3.6);
  const faceP = t >= 33.0, faceB = t >= 34.6;
  const puddle = t < 3.2 ? 1 : t >= 56.4 ? clamp((t - 56.4) / 0.5) : 0;

  // ---------------- cast ----------------
  const cast: Cast[] = [];
  // Pucky
  {
    let P: Cast = { who: "pucky", X: 0, Y: 0, mood: "shock" };
    if (t < 3.0) { P = { ...P, X: lerp(0, -150, smooth((t - 1.6) / 1.2)), Y: lerp(0, 250, smooth((t - 1.6) / 1.2)), mood: t < 1.3 ? "shock" : "scared", sq: t < 0.25 ? 0.3 * (1 - t / 0.25) : 0 }; }
    else if (t < 17.1) P = { ...P, X: -150, Y: 250, mood: t < 10 ? "sweat" : t < S("p_frozen") ? "determined" : t < S("z_nope") ? "wow" : "shock" };
    else if (t < T.splat) { const k = (t - 17.1) / (T.splat - 17.1); P = { ...P, X: lerp(-150, 150, k), Y: lerp(250, -280, k), rot: k * 720, mood: "dizzy", smear: 1 }; }
    else if (t < 19.6) P = { ...P, X: 150, Y: -280, mood: "dizzy", sq: t - T.splat < 0.3 ? 0.45 : 0.25 };
    else if (t < 30) { const k = smooth((t - 19.6) / 0.6); P = { ...P, X: lerp(150, 100, k), Y: lerp(-280, 655, k), mood: t < T.roll ? "proud" : t < S("p_lie") ? "wink" : "sad", ghost: t >= T.roll, sq: t >= T.roll && t < T.roll + 0.35 ? 0.6 * (1 - (t - T.roll) / 0.35) : 0, flip: true }; }
    else if (t < 32.2) P = { ...P, X: -999, Y: 0, mood: "talk" };
    else if (t < 38.0) { const tug = t >= 35 && t < 37.6 ? Math.sin((t - 35) * 9) * 60 : 0; P = { ...P, X: -90 + tug, Y: 20, mood: t < S("b_mine") ? "proud" : t < 35 ? "angry" : "determined", ghost: true }; }
    else if (t < 40) P = { ...P, X: lerp(-90, -260, smooth((t - 38) / 0.5)), Y: 20, mood: "shock", ghost: true };
    else if (t < BUZZ) P = { ...P, X: 520, Y: -170, mood: hush ? "scared" : "sweat", ghost: true };
    else if (t < T.jump) { const k = smooth((t - 55.2) / 0.6); P = { ...P, X: lerp(140, 0, k), Y: lerp(160, 30, k), mood: t < 55.2 ? "laugh" : "starry", ghost: true, hop: Math.abs(Math.sin((t - BUZZ) * 6)) * 40 }; }
    else { const a = t - T.jump; const hop = a < 0.45 ? Math.sin((a / 0.45) * Math.PI / 2) * 900 : 900 * (1 - ((a - 0.45) / 0.55) ** 2); P = { ...P, X: 0, Y: 0, hop: Math.max(0, hop), mood: a < 0.45 ? "laugh" : "shock", ghost: false, sq: a < 0.06 ? 0.3 : -0.15 }; }
    if (P.X > -900) cast.push(P);
  }
  // Zam
  {
    const crouch = t >= 8.6 && t < T.zamGo ? 0.25 : 0;
    cast.push({ who: "zam", X: z[0], Y: z[1], s: 1.15, mood: t < 2.6 ? "shock" : t < 9 ? "sweat" : t < 20 ? "determined" : t < 30 ? "laugh" : t < 40 ? "starry" : t < T.hush ? "determined" : hush ? "sweat" : "laugh", sq: crouch, smear: t >= 30 && t < 40 ? 1 : 0 });
  }
  // Biscuit
  {
    let B: Cast = { who: "biscuit", X: 0, Y: -720, mood: t < S("b_pressure") ? "tired" : "smug" };
    if (t >= 5) B = { ...B, X: -480, Y: 300, mood: t < 20 ? "smug" : t < 30 ? "laugh" : "tired" };
    if (t >= 33.8 && t < 38) { const tug = t >= 35 && t < 37.6 ? Math.sin((t - 35) * 9) * 60 : 0; B = { ...B, X: 90 + tug, Y: 20, mood: t < 35 ? "smug" : "determined" }; }
    if (t >= 38 && t < 40) B = { ...B, X: lerp(90, 260, smooth((t - 38) / 0.5)), Y: 20, mood: "proud" };
    if (t >= 40 && t < BUZZ) B = { ...B, X: 520, Y: 170, mood: hush ? "scared" : "tired" };
    if (t >= BUZZ) B = { ...B, X: lerp(-200, 0, smooth((t - 56) / 1.5)), Y: lerp(120, -720, smooth((t - 56) / 1.5)), mood: t >= S("b_nice") && t < E("b_nice") + 0.3 ? "smug" : "laugh", hop: Math.abs(Math.sin((t - BUZZ) * 5 + 1)) * 30 };
    cast.push(B);
  }
  // Helmy
  {
    let H: Cast = { who: "helmy", X: 480, Y: -90, s: 0.9, mood: t < 10 ? "shock" : t < 20 ? "proud" : t < 30 ? "wow" : "starry" };
    if (t >= 40 && t < BUZZ) H = { ...H, X: 520, Y: 0, mood: hush ? "scared" : "wow" };
    if (t >= BUZZ) H = { ...H, X: lerp(200, 480, smooth((t - 56) / 1.5)), Y: lerp(120, -90, smooth((t - 56) / 1.5)), mood: "laugh", hop: Math.abs(Math.sin((t - BUZZ) * 5 + 2)) * 30 };
    cast.push(H);
  }

  // ---------------- plane content (world coords) ----------------
  const ovalPath = (p: number, upto: number) => { const rx = 330 - p * 60, ry = 820 - p * 130; const n = 48; let d = ""; for (let i = 0; i <= n * upto; i++) { const a = Math.PI / 2 + (i / n) * Math.PI * 2; d += `${i ? "L" : "M"}${(Math.cos(a) * rx).toFixed(0)} ${(Math.sin(a) * ry).toFixed(0)} `; } return d; };
  const passK = curPass >= 0 ? clamp((t - [10.2, ...PASS_END][curPass]) / (PASS_END[curPass] - [10.2, ...PASS_END][curPass])) : 0;
  const reveal = (x: number, y: number, w: number, k: number, id: string, children: React.ReactNode) => <g><defs><clipPath id={id}><rect x={x - w / 2} y={y - 200} width={w * k} height={400} /></clipPath></defs><g clipPath={`url(#${id})`}>{children}</g></g>;
  const lineDash = (len: number, k: number) => ({ strokeDasharray: len, strokeDashoffset: len * (1 - k) });
  const crystals = Array.from({ length: 70 }).map((_, i) => { const x = (rnd(i) - 0.5) * 2 * RW, y = (rnd(i + 99) - 0.5) * 2 * RL; return { x, y, r: 40 + rnd(i + 7) * 60, n: 5 + Math.floor(rnd(i + 3) * 3), a: rnd(i + 11) * 6 }; });
  const plane = <svg width={4} height={4} viewBox="0 0 4 4" style={{ overflow: "visible", position: "absolute", left: 0, top: 0 }}>
    <defs><clipPath id="rinkClip"><path d={rinkPath()} /></clipPath>
      <radialGradient id="glossG" cx="0.5" cy="0.5" r="0.6"><stop offset="0" stopColor="#ffffff" stopOpacity="0.9" /><stop offset="1" stopColor="#ffffff" stopOpacity="0" /></radialGradient></defs>
    {/* arena floor around the rink */}
    <rect x={-1800} y={-2200} width={3600} height={4400} fill={lit ? "#1e293b" : "#111827"} />
    {Array.from({ length: 16 }).map((_, i) => <path key={i} d={`M${-1800} ${-2200 + i * 300} H1800`} stroke="#1f2937" strokeWidth={8} />)}
    {/* boards shadow + boards */}
    <path d={rinkPath(RW + 40, RL + 40, RR + 30)} fill="#000" opacity={0.5} transform="translate(14,18)" />
    <path d={rinkPath(RW + 34, RL + 34, RR + 30)} fill="#f8fafc" stroke="#facc15" strokeWidth={14} />
    {/* garage + benches */}
    <rect x={-120} y={RL + 30} width={240} height={160} fill="#334155" stroke={INK} strokeWidth={8} /><text x={0} y={RL + 130} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={48} fill="#facc15">ICE GARAGE</text>
    <rect x={RW + 40} y={-300} width={160} height={600} fill="#475569" stroke={INK} strokeWidth={6} /><rect x={-RW - 200} y={-300} width={160} height={700} fill="#475569" stroke={INK} strokeWidth={6} />
    <g transform="translate(560,420) rotate(90)"><Octo x={0} y={0} t={tc} s={0.55} /></g>
    {/* rink surface */}
    <g clipPath="url(#rinkClip)">
      <rect x={-RW} y={-RL} width={2 * RW} height={2 * RL} fill="#9ca3af" />
      {Array.from({ length: 120 }).map((_, i) => <circle key={i} cx={(rnd(i) - 0.5) * 2 * RW} cy={(rnd(i + 5) - 0.5) * 2 * RL} r={3 + rnd(i + 9) * 5} fill="#6b7280" opacity={0.6} />)}
      {/* blueprint chalk grid */}
      <g opacity={1 - clamp((t - 10) / 6)}>
        {Array.from({ length: 9 }).map((_, i) => <path key={`v${i}`} d={`M${-RW + i * 100} ${-RL} V${RL}`} stroke="#60a5fa" strokeWidth={4} strokeDasharray="20 16" opacity={0.7} />)}
        {Array.from({ length: 19 }).map((_, i) => <path key={`h${i}`} d={`M${-RW} ${-RL + i * 104} H${RW}`} stroke="#60a5fa" strokeWidth={4} strokeDasharray="20 16" opacity={0.7} />)}
        <text x={-RW + 40} y={-RL + 100} fontFamily={KID_FONT} fontWeight={700} fontSize={70} fill="#93c5fd">PLAN: ICE ??</text>
      </g>
      {/* water passes (thin layers) */}
      {passDone > 0 && <rect x={-RW} y={-RL} width={2 * RW} height={2 * RL} fill="#7dd3fc" opacity={Math.min(0.75, passDone * 0.17)} />}
      {curPass >= 0 && <path d={ovalPath(curPass, passK)} stroke="#bae6fd" strokeWidth={170} fill="none" strokeLinecap="round" opacity={0.55} />}
      {t >= 11.4 && t < 20 && reveal(0, 520, 640, clamp((t - 11.4) / 0.8), "rvl1", <text x={0} y={560} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={110} fill="#0369a1" opacity={0.8}>THIN LAYERS</text>)}
      {/* white paint strips */}
      {STRIP_X.map((x, i) => { if (t < 20.4 + i * 2.3) return null; const y = stripY(i, t); const y0 = i % 2 ? -900 : 900; return <rect key={i} x={x - 102} y={Math.min(y, y0) - 60} width={204} height={Math.abs(y - y0) + 120} fill="#f8fafc" />; })}
      {t >= 29.4 && <rect x={-RW} y={-RL} width={2 * RW} height={2 * RL} fill="#f8fafc" />}
      {t >= 23.4 && t < 30 && reveal(0, -380, 700, clamp((t - 23.4) / 0.8), "rvl2", <text x={0} y={-340} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={110} fill="#2563eb">WHITE = PAINT</text>)}
      {/* lines */}
      {t >= 30.2 && <g>
        <path d={`M${-RW} 0 H${RW}`} stroke="#dc2626" strokeWidth={26} style={lineDash(800, linesK)} />
        {[-250, 250].map((y) => <path key={y} d={`M${-RW} ${y} H${RW}`} stroke="#2563eb" strokeWidth={34} style={lineDash(800, clamp(linesK * 1.3 - 0.1))} />)}
        {[-760, 760].map((y) => <path key={`g${y}`} d={`M${-RW} ${y} H${RW}`} stroke="#dc2626" strokeWidth={8} style={lineDash(800, clamp(linesK * 1.5 - 0.3))} />)}
        <circle cx={0} cy={0} r={150} fill="none" stroke="#2563eb" strokeWidth={10} style={lineDash(943, clamp(linesK * 1.2))} />
        {[[-210, -560], [210, -560], [-210, 560], [210, 560]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={120} fill="none" stroke="#dc2626" strokeWidth={8} style={lineDash(754, clamp(linesK * 1.4 - 0.2 - i * 0.05))} />)}
        {[-760, 760].map((y) => <path key={`n${y}`} d={`M-60 ${y} h120 v${y > 0 ? 70 : -70} h-120 z`} fill="none" stroke="#dc2626" strokeWidth={10} opacity={linesK} />)}
        <g transform="translate(-300,-430) scale(0.5)" opacity={clamp(linesK * 2 - 1)}><Octo x={0} y={0} t={0} s={1} /></g>
      </g>}
      {/* centre face: half Pucky (left) / half Biscuit (right) */}
      <defs><clipPath id="faceL"><rect x={-140} y={-140} width={140} height={280} /></clipPath><clipPath id="faceR"><rect x={0} y={-140} width={140} height={280} /></clipPath><clipPath id="faceC"><circle r={138} /></clipPath></defs>
      {(faceP || faceB) && <g clipPath="url(#faceC)">
        {faceP && <g clipPath={faceB ? "url(#faceL)" : undefined} opacity={clamp((t - 33.0) / 0.5)}><g transform="scale(0.75)"><DRAW.pucky p={{ open: 0.4, blink: false, look: 0, arm: 0, mood: "proud", t: 0 }} /></g></g>}
        {faceB && <g clipPath="url(#faceR)" opacity={clamp((t - 34.6) / 0.5)}><g transform="scale(0.75)"><DRAW.biscuit p={{ open: 0, blink: false, look: 0, arm: 0, mood: "smug", t: 0 }} /></g></g>}
        {t >= 35 && t < 37.6 && Array.from({ length: 10 }).map((_, i) => <circle key={i} cx={(rnd(i + Math.floor(t * 8)) - 0.5) * 260} cy={(rnd(i + 30 + Math.floor(t * 8)) - 0.5) * 260} r={14 + rnd(i) * 18} fill={i % 2 ? "#111" : "#a16207"} />)}
      </g>}
      {/* flood water + freeze */}
      {t >= T.flood0 && <rect x={-RW} y={floodY} width={2 * RW} height={RL - floodY + 10} fill="#38bdf8" opacity={0.42} />}
      {t >= T.flood0 && t < T.flood1 && Array.from({ length: 8 }).map((_, i) => { const a = (t * 1.5 + i / 8) % 1; return <ellipse key={i} cx={(rnd(i) - 0.5) * 700} cy={floodY + 40 + a * 300} rx={60 + a * 90} ry={20 + a * 30} fill="none" stroke="#e0f2fe" strokeWidth={6} opacity={1 - a} />; })}
      {t >= T.frz0 && <g>
        <rect x={-RW} y={frzY} width={2 * RW} height={RL - frzY + 10} fill="#e0f2fe" opacity={0.55} />
        {crystals.filter((c) => c.y > frzY - 30 && c.y < frzY + 260).map((c, i) => { const g = clamp((c.y - frzY + 30) / 200); return <path key={i} transform={`translate(${c.x},${c.y}) rotate(${c.a * 57})`} d={Array.from({ length: c.n }).map((_, k) => `${k ? "L" : "M"}${(Math.cos((k / c.n) * 6.28) * c.r * g).toFixed(0)} ${(Math.sin((k / c.n) * 6.28) * c.r * g).toFixed(0)}`).join(" ") + "Z"} fill="#ffffff" opacity={0.5 * (1 - g * 0.6)} stroke="#bae6fd" strokeWidth={4} />; })}
        <path d={`M${-RW} ${frzY} H${RW}`} stroke="#fff" strokeWidth={14} opacity={t < T.frz1 ? 0.9 : 0} />
      </g>}
      {t >= T.flood0 && t < 50 && reveal(0, 380, 760, clamp((t - 41.6) / 0.8), "rvl3", <text x={0} y={420} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={96} fill="#075985" transform={`translate(0,${Math.sin(t * 3) * 6})`}>12,000+ GALLONS</text>)}
      {/* glossy lit ice */}
      {lit && <g>{[[-200, -500], [180, -120], [-120, 380], [220, 700]].map(([x, y], i) => <ellipse key={i} cx={x + Math.sin(t * 0.7 + i) * 40} cy={y} rx={180} ry={70} fill="url(#glossG)" opacity={0.55} />)}
        <rect x={-RW} y={-RL} width={2 * RW} height={2 * RL} fill="#e0f2fe" opacity={0.15} /></g>}
      {/* puddle */}
      {puddle > 0 && <g opacity={puddle}><ellipse cx={0} cy={0} rx={120} ry={110} fill="#1e3a8a" /><ellipse cx={0} cy={0} rx={120} ry={110} fill="none" stroke="#93c5fd" strokeWidth={8} />
        {[0, 1, 2].map((i) => { const a = ((t + 0.0) * 1.2 + i / 3) % 1; return <ellipse key={i} cx={0} cy={0} rx={20 + a * 100} ry={18 + a * 90} fill="none" stroke="#bfdbfe" strokeWidth={5} opacity={1 - a} />; })}</g>}
      {/* spray behind Zam */}
      {((t >= 10.2 && t < 19.5) || (t >= T.flood0 && t < T.flood1)) && Array.from({ length: 14 }).map((_, i) => { const a = (t * 2.5 + i / 14) % 1; const h = (z[2] * Math.PI) / 180; return <circle key={`sp${i}`} cx={z[0] - Math.sin(h) * 120 * a + (rnd(i) - 0.5) * 160 * a} cy={z[1] + Math.cos(h) * 120 * a + (rnd(i + 3) - 0.5) * 160 * a} r={14 + a * 26} fill="#e0f2fe" opacity={(1 - a) * 0.7} />; })}
      {/* paint roller */}
      {t >= 20.4 && t < 29.4 && <g transform={`translate(${z[0]},${z[1] + (Math.floor((t - 20.4) / 2.3) % 2 ? 110 : -110)})`}><rect x={-110} y={-26} width={220} height={52} rx={26} fill="#fff" stroke={INK} strokeWidth={8} />{[-80, -40, 0, 40, 80].map((x) => <path key={x} d={`M${x + ((t * 200) % 40) - 20} -24 v48`} stroke="#cbd5e1" strokeWidth={4} />)}</g>}
    </g>
    {/* a few crowd heads on the far side (parallax comes from the plane tilt) */}
  </svg>;

  // ---------------- projected cast (billboards) ----------------
  const placed = cast.map((q) => { const p = proj(cam, q.X, q.Y); return { q, p }; }).filter(({ p }) => p.f > 0).sort((a, b) => a.p.y - b.p.y);
  const charScale = (q: Cast, f: number) => 0.42 * (q.s ?? 1) * cam.s * f;
  const drawChar = ({ q, p }: { q: Cast; p: { x: number; y: number; f: number } }, reflect = false) => {
    const cs = charScale(q, p.f); const S2 = cs * 1.55;
    const talk = spk === q.who; const open = mouth(q.who); const bounce = talk && !q.hop ? Math.abs(Math.sin(tc * 14)) * 8 * cs : 0;
    const sq = q.sq ?? (talk ? open * 0.08 : 0);
    const sink = q.who === "pucky" && puddle > 0.5 && Math.abs(q.X) < 60 && Math.abs(q.Y) < 60 && !(q.hop && q.hop > 1) ? 70 * S2 : 0;
    const headY = p.y - 140 * S2 - (q.hop ?? 0) * cs * 0.6 - bounce + sink;
    const Dr = DRAW[q.who];
    const body = <Dr p={{ open, blink: (ffr + Math.round(q.X)) % 37 === 0, look: spk && spk !== q.who ? 10 : 0, arm: talk ? Math.sin(tc * 16) * 26 : Math.sin(tc * 4 + q.X) * 8, mood: q.mood, t: tc }} />;
    const tr = `translate(${p.x},${reflect ? 2 * p.y - headY : headY}) rotate(${q.rot ?? 0}) scale(${S2 * (q.flip ? -1 : 1) * (1 + sq) * (q.smear ? 1.0 : 1)},${S2 * (1 - sq) * (reflect ? -1 : 1)})`;
    if (reflect) return <g key={`r${q.who}`} transform={tr} opacity={0.22}>{body}</g>;
    return <g key={q.who}>
      <ellipse cx={p.x} cy={p.y} rx={120 * S2 * (1 - Math.min(0.6, (q.hop ?? 0) / 1500))} ry={22 * S2} fill="#000" opacity={0.45} />
      {q.smear ? [1, 2, 3].map((k) => <ellipse key={k} cx={p.x - k * 30 * cs} cy={headY + k * 6} rx={120 * S2} ry={95 * S2} fill={q.who === "zam" ? "#60a5fa" : "#374151"} opacity={0.18 / k} />) : null}
      <g transform={tr}>{q.ghost ? <g filter="url(#ghostW)">{body}</g> : body}</g>
    </g>;
  };

  // ---------------- HUD ----------------
  const remain = Math.max(0, Math.ceil(BUZZ - t - 1e-6));
  const clockBig = t >= 47.5 && t < BUZZ + 0.6 ? smooth((t - 47.5) / 1.2) * (t >= BUZZ ? 1 - smooth((t - BUZZ) / 0.6) : 1) : 0;
  const urgent = remain <= 10;
  const chunk = CHUNKS.find((q, k) => t >= q[0].start - 0.04 && t < (CHUNKS[k + 1]?.[0].start ?? 99) - 0.04 && t <= q[q.length - 1].end + 0.4);
  const impact = [T.splat, T.roll, T.reveal, BUZZ].some((a) => t >= a && t < a + 2 / FPS);
  const layerN = t < 10.2 ? 0 : t < 20 ? Math.min(4, passDone + 1) : t < 30 ? 5 : t < 40 ? 6 : 7;
  const layerName = ["", "WATER", "WATER", "WATER", "WATER", "WHITE PAINT", "LINES", "SEAL + FREEZE"][layerN];
  const srcChip = (t >= 11.4 && t < 15.2) || (t >= 21.2 && t < 26) || (t >= 41.4 && t < 45.5);

  // ---------------- audio ----------------
  const musicVol = (f: number) => { const tt = f / FPS; const talking = WORDS.some((w) => tt >= w.start - 0.1 && tt <= w.end + 0.15); return tt >= 52 ? 0.62 : talking ? 0.24 : 0.46; };
  const sfx: [string, number, number, number?][] = [
    ["sfx/splash.wav", 0.0, 0.6], ["sfx/crowd.wav", 0.3, 0.18, 120], ["whoosh.wav", 1.25, 0.35], ["whoosh.wav", 2.7, 0.35], ["sfx/honk.wav", 8.7, 0.35], ["sfx/horn.wav", T.zamGo, 0.3],
    ["whoosh.wav", 10.9, 0.3], ["sfx/chime.wav", 11.5, 0.4], ["sfx/scrape.wav", 17.1, 0.45, 80], ["brand/impact.wav", T.splat, 0.7], ["sfx/boing.wav", T.splat + 0.05, 0.3],
    ["sfx/chime.wav", 21.6, 0.4], ["brand/impact.wav", T.roll, 0.55], ["sfx/splash.wav", T.roll, 0.3], ["brand/rimshot.wav", E("p_lie") + 0.1, 0.45],
    ["sfx/tape_rip.wav", 30.0, 0.3], ["pop.wav", 33.0, 0.4], ["pop.wav", 34.6, 0.4], ["sfx/scratch.wav", 35.0, 0.4], ["brand/ding.wav", T.reveal, 0.55], ["sfx/crowd.wav", T.reveal + 0.1, 0.25, 90],
    ["sfx/chime.wav", 41.8, 0.4], ["brand/riser.wav", 46.8, 0.25, 130],
    ["sfx/crowd.wav", BUZZ + 0.05, 0.7, 300], ["brand/impact.wav", BUZZ, 0.6], ["sfx/crowd.wav", 53.5, 0.4, 200],
    ["whoosh.wav", T.jump, 0.4],
  ];
  const vignette = hush ? 0.75 : lit ? 0.15 : 0.45;

  return (
    <AbsoluteFill style={{ background: "#05060d", overflow: "hidden" }}>
      {Object.keys(PLACE).map((id) => <Sequence key={id} from={Math.round(PLACE[id] * FPS)}><Audio src={staticFile("ep/no-ice.mp3")} startFrom={Math.max(0, Math.round((SRC[id][0] - 0.03) * FPS))} endAt={Math.round((SRC[id][1] + (id === "p_play" ? 0 : 0.08)) * FPS)} /></Sequence>)}
      <Audio src={staticFile("music_no_ice.mp3")} volume={musicVol} />
      <Audio src={staticFile("sfx/no_ice_foley.wav")} volume={0.75} />
      {sfx.map(([f, at, v, d], i) => <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={d ?? 90}><Audio src={staticFile(f)} volume={v} /></Sequence>)}

      {/* arena backdrop with parallax crowd */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs><radialGradient id="arenaG" cx="0.5" cy="0.3" r="0.8"><stop offset="0" stopColor={lit ? "#334155" : "#111827"} /><stop offset="1" stopColor="#020617" /></radialGradient></defs>
        <rect width={1080} height={1920} fill="url(#arenaG)" />
        {Array.from({ length: 5 }).map((_, r) => Array.from({ length: 16 }).map((__, c) => { const x = ((c * 90 + r * 45 - cam.th * 6) % 1440 + 1440) % 1440 - 180; const y = 120 + r * 70 + Math.abs(Math.sin(t * 5 + c + r)) * (lit ? -14 : -3);
          return (r === 3 && c === 7) ? <g key={`o${r}-${c}`} transform={`translate(${x},${y})`}><Octo x={0} y={0} t={tc} s={0.35} /></g> : <circle key={`${r}-${c}`} cx={x} cy={y} r={22} fill={lit ? ["#ef4444", "#3b82f6", "#facc15", "#22c55e", "#e5e7eb"][(r * 3 + c) % 5] : "#1f2937"} />; }))}
        {lit && Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M${100 + i * 180} 0 L${40 + i * 180 + Math.sin(t + i) * 60} 1920 L${160 + i * 180 + Math.sin(t + i) * 60} 1920 Z`} fill="#fff" opacity={0.035} />)}
      </svg>

      {/* the 3D rink plane */}
      <div style={{ position: "absolute", inset: 0, perspective: `${PERSP}px`, perspectiveOrigin: `${OX}px ${OY}px` }}>
        <div style={{ position: "absolute", left: OX, top: OY, width: 0, height: 0, transformOrigin: "0 0", transform: `rotateX(${cam.ph}deg) rotateZ(${cam.th}deg) scale(${cam.s}) translate(${-cam.cx}px, ${-cam.cy}px)` }}>{plane}</div>
      </div>

      {/* billboards */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs><filter id="ghostW"><feColorMatrix type="matrix" values="0.25 0.25 0.25 0 0.68  0.25 0.25 0.25 0 0.7  0.25 0.25 0.25 0 0.74  0 0 0 1 0" /></filter></defs>
        {lit && placed.map((pp) => drawChar(pp, true))}
        {placed.map((pp) => drawChar(pp))}
        {/* splash crown at frame 0 */}
        {t < 0.6 && (() => { const p = proj(cam, 0, 0); const a = t / 0.6; return <g>{Array.from({ length: 12 }).map((_, i) => { const ang = (i / 12) * Math.PI * 2; return <circle key={i} cx={p.x + Math.cos(ang) * 260 * a} cy={p.y - 300 * a + 500 * a * a + Math.sin(ang) * 60 * a} r={26 * (1 - a) + 6} fill="#bfdbfe" stroke="#1e3a8a" strokeWidth={4} />; })}</g>; })()}
        {t >= T.splat && t < T.splat + 0.7 && (() => { const p = proj(cam, 150, -280); return <text x={p.x} y={p.y - 220} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={140} fill="#fff" stroke={INK} strokeWidth={14} paintOrder="stroke" transform={`rotate(-8 ${p.x} ${p.y - 220})`}>SPLAT!</text>; })()}
        {t >= S("p_boo") && t < S("p_boo") + 0.8 && (() => { const p = proj(cam, 100, 655); return <text x={p.x} y={p.y - 360} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={150} fill="#fff" stroke={INK} strokeWidth={14} paintOrder="stroke">BOO!</text>; })()}
        {t >= T.reveal && t < T.reveal + 1.2 && (() => { const p = proj(cam, 0, -260); return <text x={p.x} y={p.y} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={120} fill="#fde047" stroke={INK} strokeWidth={12} paintOrder="stroke" transform={`scale(1) rotate(-6 ${p.x} ${p.y})`}>TA-DA?!</text>; })()}
      </svg>

      {/* mood light: dark before the buzzer, spotlight vignette */}
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 55%, transparent 35%, rgba(0,0,0,${vignette}) 100%)` }} />
      {hush && <div style={{ position: "absolute", inset: 0, background: "#000", opacity: 0.45 }} />}
      {t >= BUZZ && t < BUZZ + 0.5 && <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: 0.9 * (1 - (t - BUZZ) / 0.5) }} />}

      {/* clock */}
      <div style={{ position: "absolute", left: 0, right: 0, top: lerp(150, 760, clockBig), textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, transform: `scale(${1 + clockBig * 1.4 + (urgent && t < BUZZ ? 0.06 * Math.abs(Math.sin(t * Math.PI)) : 0)})` }}>
        <div style={{ display: "inline-block", padding: "6px 26px 10px", background: "#0b0b0bdd", border: `6px solid ${urgent ? "#ef4444" : "#facc15"}`, borderRadius: 18, boxShadow: urgent ? "0 0 30px #ef4444" : "6px 6px 0 #000" }}>
          <div style={{ fontSize: 30, color: "#facc15", letterSpacing: 4 }}>{t < BUZZ ? "GAME STARTS IN" : "GAME TIME!"}</div>
          <div style={{ fontFamily: "monospace", fontSize: 96, lineHeight: 1, color: urgent ? "#ef4444" : "#fde047", textShadow: `0 0 14px ${urgent ? "#ef4444" : "#facc15"}` }}>0:{String(remain).padStart(2, "0")}</div></div></div>
      {/* layer chip */}
      {layerN > 0 && t < 49 && <div style={{ position: "absolute", top: 330, right: 50, padding: "6px 16px", borderRadius: 14, background: "#0c4a6eee", border: "4px solid #7dd3fc", color: "#e0f2fe", fontFamily: KID_FONT, fontWeight: 700, fontSize: 32 }}>LAYER {layerN} · {layerName}</div>}
      {t >= 30 && t < 38 && <div style={{ position: "absolute", top: 130, left: 50, marginTop: 60, padding: "6px 18px", borderRadius: 14, background: "#facc15", color: "#000", fontFamily: "monospace", fontWeight: 900, fontSize: 48, transform: `rotate(-4deg)` }}>⏩ ×20</div>}
      {srcChip && <div style={{ position: "absolute", top: 1490, left: 60, padding: "4px 14px", borderRadius: 12, background: "#0008", color: "#e0f2fe", fontFamily: KID_FONT, fontWeight: 700, fontSize: 26 }}>source: NHL.com</div>}

      {/* captions: big white outlined words, icy keywords */}
      {chunk && <div style={{ position: "absolute", top: 1560, left: 60, right: 170, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, fontSize: 84, lineHeight: 1.08, color: "#fff", WebkitTextStroke: "10px #0b1020", paintOrder: "stroke fill", letterSpacing: 2, transform: `scale(${t - chunk[0].start < 0.08 ? 0.9 + (t - chunk[0].start) * 1.25 : 1})` }}>
        {chunk.map((w, k) => <span key={k} style={{ color: w.keyword ? "#67e8f9" : undefined }}>{(k ? " " : "") + w.display.replace(/^…/, "").toUpperCase()}</span>)}</div>}

      <div style={{ position: "absolute", top: 60, left: 50, padding: "6px 16px", border: "4px solid #67e8f9", borderRadius: 12, fontFamily: KID_FONT, fontWeight: 700, fontSize: 30, color: "#e0f2fe", background: "#0b1020cc", letterSpacing: 2 }}>ZAM · NO ICE!</div>
      {impact && <div style={{ position: "absolute", inset: 0, background: "#fff", mixBlendMode: "difference" }} />}
    </AbsoluteFill>
  );
};
