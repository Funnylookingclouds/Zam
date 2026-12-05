// "Zam's Night Shift" (Special Edition / behind the scenes) re-made in the 1930s retro look, with the v2 hook recipe
// (cold-open shocking fact, loud SFX, bold top text, arrow, reaction close-up → REWIND intertitle) and Zam's own music:
// he wears over-ear headphones and grooves to "Zam's Jam" (original electro-swing, scripts/make_zam_jam.py).
// Same approved script + voice track as zam_night_toon.tsx (radio-EQ'd copy).
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import WORDS_RAW from "../data/zam_night_words.json";
import { KID_FONT, RetroCtx, useKidFont } from "../heads/Heads";
import { DRAW, Mood, mouthOpen } from "../mascots/Gang";
import { W, clamp, ease } from "./heads_cupday";
import { FilmOverlay, RetroDefs } from "./retro_sheet";
import { Octo, PlainPuck, Set, Word } from "./retro_puckyday";

const FPS = 60, BEAT = 60 / 124;
const TZ = 3.1, REW_END = 3.65;
const RAW = WORDS_RAW as W[];
const SH_A = 0.35 - 7.22, D = 3.75 - 0.07; // teaser snippet ("An inch? That's as thick as me!") + main VO shift
const WORDS = [
  ...RAW.filter((w) => w.segment === "p_inch").map((w) => ({ ...w, segment: "p_teaseA", start: w.start + SH_A, end: w.end + SH_A })),
  ...RAW.map((w) => ({ ...w, start: w.start + D, end: w.end + D })),
];
const seg = (id: string) => WORDS.find((w) => w.segment === id)!.start;
const wIn = (id: string, d: string) => WORDS.find((w) => w.segment === id && w.display.toLowerCase().replace(/[^a-z0-9']/g, "").startsWith(d))!.start;
const VO_END = WORDS[WORDS.length - 1].end;
const IRIS = VO_END + 0.25, END = IRIS + 0.6, FOLLOW = END + 1.1;
export const RETRO_ZAMNIGHT_FRAMES = Math.round((FOLLOW + 2.0) * FPS);
const DUR = RETRO_ZAMNIGHT_FRAMES / FPS;
const INK = "#1f1810";
type Who = "zam" | "pucky" | "helmy" | "clubby" | "biscuit";
const CODE: Record<string, Who> = { z: "zam", p: "pucky", h: "helmy", c: "clubby", b: "biscuit" };
const rnd = (k: number) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const T = {
  teaseMe: wIn("p_teaseA", "me"), empty: wIn("z_intro", "empty"), shift: wIn("z_intro", "shift"),
  hInch: seg("h_inch"), inch: wIn("h_inch", "inch"), pInch: seg("p_inch"), me: wIn("p_inch", "me"),
  paint: seg("z_paint"), white: wIn("z_paint", "white"), painted: wIn("z_paint", "painted"), lines: wIn("z_paint", "lines"), ice: wIn("z_paint", "ice"),
  bPaint: seg("b_paint"), paintW: wIn("b_paint", "paint"), pond: seg("c_pond"), duck: wIn("c_pond", "duck"),
  build: seg("z_build"), two: wIn("z_build", "two"), layer: wIn("z_build", "layer"),
  flood: seg("z_flood"), sixty: wIn("z_flood", "60"), science: seg("h_science"), scienceW: wIn("h_science", "science"),
  y49: seg("z_1949"), w49: wIn("z_1949", "1949"), classic: seg("b_classic"), classicW: wIn("b_classic", "classic"),
  wheee: seg("p_wheee"), end: seg("z_end"), cleaned: wIn("z_end", "cleaned"),
};
const SEGWORDS: Record<string, W[]> = {};
WORDS.forEach((w) => { (SEGWORDS[w.segment] ??= []).push(w); });
const CHUNKS: W[][] = (() => {
  const out: W[][] = []; let cur: W[] = [];
  WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (cur.length === 3 || /[.?!,:]$/.test(w.display) || !n || n.segment !== w.segment) { out.push(cur); cur = []; } });
  return out;
})();
const musicOn = (t: number) => t < TZ || (t >= T.shift && t < T.cleaned + 0.15) || t >= END;

// ---------------- Zam's over-ear headphones ----------------
const Phones: React.FC<{ t: number; on: boolean }> = ({ t, on }) => {
  const pulse = (t / BEAT) % 1;
  return <g>
    <path d="M-150 -4 C-158 -182 158 -182 150 -4" stroke={INK} strokeWidth={24} fill="none" strokeLinecap="round" />
    <path d="M-150 -4 C-158 -182 158 -182 150 -4" stroke="#4a4a4a" strokeWidth={11} fill="none" strokeLinecap="round" />
    <path d="M-120 -120 C-60 -160 60 -160 120 -120" stroke="#9a9a9a" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.8} />
    {[-1, 1].map((s) => <g key={s} transform={`translate(${s * 150},14)`}>
      <rect x={-26} y={-52} width={52} height={104} rx={22} fill="#2e2e2e" stroke={INK} strokeWidth={7} />
      <rect x={s * 8 - 14} y={-40} width={28} height={80} rx={14} fill="#555" stroke={INK} strokeWidth={4} />
      <circle cx={s * 8} cy={0} r={9} fill="#bdbdbd" stroke={INK} strokeWidth={3} />
      {on && [0, 1].map((k) => { const a = (pulse + k * 0.5) % 1; return <path key={k} d={`M${s * (36 + a * 40)} ${-30 - a * 14} Q${s * (52 + a * 46)} 0 ${s * (36 + a * 40)} ${30 + a * 14}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" opacity={1 - a} />; })}
    </g>)}
  </g>;
};
const Notes: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => <g>{[0, 1, 2, 3].map((i) => {
  const a = (t * 0.7 + i / 4) % 1, side = i % 2 ? 1 : -1;
  return <text key={i} x={x + side * (170 + a * 90) * s + Math.sin(t * 4 + i) * 20} y={y - 60 * s - a * 260 * s} textAnchor="middle" fontFamily="serif" fontWeight={700} fontSize={70 * s} fill="#efe4cc" stroke={INK} strokeWidth={6} paintOrder="stroke" opacity={a < 0.15 ? a / 0.15 : 1 - (a - 0.15) / 0.85}>{i % 2 ? "♫" : "♪"}</text>;
})}</g>;

// ---------------- extra sets / props ----------------
const Pond: React.FC<{ t: number; tq: number }> = ({ t }) => <g>
  <rect width={1080} height={1920} fill="#e8dcc2" />
  {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${-40 + i * 170} ${760 - (i % 2) * 70} l90 -300 l90 300 Z`} fill="#8f7f5e" stroke={INK} strokeWidth={7} strokeLinejoin="round" />)}
  <rect x={0} y={740} width={1080} height={1180} fill="#cdbd98" />
  <ellipse cx={540} cy={1330} rx={560} ry={260} fill="#efe9dc" stroke={INK} strokeWidth={8} />
  {[0, 1, 2].map((i) => <path key={i} d={`M${200 + i * 260} ${1260 + (i % 2) * 90} q90 -14 180 0`} stroke="#c9b993" strokeWidth={6} fill="none" />)}
  <text x={760} y={560} fontFamily={KID_FONT} fontWeight={700} fontSize={100} fill={INK} transform="rotate(-6 760 560)">1900s</text>
  <Octo x={70} y={820} t={t} s={0.5} />
</g>;
const Duck: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g transform={`translate(${x},${y}) rotate(${Math.sin(t * 10) * 6})`}>
    <ellipse cx={0} cy={0} rx={90} ry={56} fill="#f4efe2" stroke={INK} strokeWidth={7} />
    <path d="M30 -10 q40 -10 50 30" stroke={INK} strokeWidth={6} fill="none" />
    <circle cx={-60} cy={-70} r={44} fill="#f4efe2" stroke={INK} strokeWidth={7} />
    <circle cx={-72} cy={-80} r={8} fill={INK} />
    <path d="M-100 -66 L-150 -58 L-102 -48 Z" fill="#b59a5a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  </g>
);
const IceSlab: React.FC<{ x: number; y: number; w: number; h: number; label?: string }> = ({ x, y, w, h, label }) => <g>
  <rect x={x} y={y} width={w} height={h} rx={8} fill="#e9eef0" stroke={INK} strokeWidth={8} />
  <path d={`M${x + 20} ${y + 24} l40 -0 M${x + 20} ${y + 44} l22 0`} stroke="#fff" strokeWidth={8} strokeLinecap="round" />
  {label && <text x={x + w / 2} y={y + h / 2 + 22} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={60} fill={INK}>{label}</text>}
</g>;
/** Chalk cross-section of the rink (bottom → top): concrete + pipes, white paint, lines, clear ice. */
const Layers: React.FC<{ show: number; y?: number }> = ({ show, y = 880 }) => {
  const L: [string, string, number][] = [["CONCRETE + PIPES", "#7d7a70", 150], ["WHITE PAINT", "#f4f0e6", 70], ["LINES & LOGOS", "#b9b1a0", 60], ["CLEAR ICE ≈ 1 in.", "#d9e2e4", 130]];
  let top = y;
  return <g>{L.map(([lab, c, h], i) => {
    top -= h; const on = i < show;
    return <g key={lab} opacity={on ? 1 : 0.15}>
      <rect x={130} y={top} width={820} height={h} fill={c} stroke="#efe9dc" strokeWidth={6} />
      {i === 0 && on && [0, 1, 2, 3, 4, 5].map((k) => <circle key={k} cx={190 + k * 130} cy={top + 80} r={26} fill="#5a574f" stroke="#efe9dc" strokeWidth={5} />)}
      {i === 2 && on && [0, 1, 2, 3].map((k) => <rect key={k} x={170 + k * 200} y={top + 6} width={70} height={h - 12} fill="#5f574a" />)}
      {on && <text x={930} y={top + h / 2 + 14} textAnchor="end" fontFamily={KID_FONT} fontWeight={700} fontSize={38} fill={INK} stroke="#efe9dc" strokeWidth={6} paintOrder="stroke">{lab}</text>}
    </g>;
  })}</g>;
};
const Steam: React.FC<{ t: number }> = ({ t }) => <g>{Array.from({ length: 7 }).map((_, i) => {
  const k = (t * 0.9 + i / 7) % 1;
  return <ellipse key={i} cx={120 + i * 140 + Math.sin(k * 6 + i) * 30} cy={1420 - k * 380} rx={70} ry={50} fill="#fbf7ee" stroke={INK} strokeWidth={4} opacity={0.9 * (1 - k)} />;
})}</g>;
const Card: React.FC<{ top: number; age: number; big: string; small: string; src?: string; rot?: number }> = ({ top, age, big, small, src, rot = 3 }) => age < 0 ? null : (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", fontFamily: KID_FONT, fontWeight: 700 }}>
    <div style={{ transform: `scale(${ease(age / 0.22, 2.2)}) rotate(${rot}deg)`, padding: "10px 40px 16px", background: "#1a130b", color: "#efe4cc", border: "8px solid #efe4cc", borderRadius: 24, textAlign: "center", maxWidth: 860 }}>
      <div style={{ fontSize: 120, lineHeight: 1, color: "#f5c542" }}>{big}</div>
      <div style={{ fontSize: 40, letterSpacing: 2 }}>{small}</div>
      {src && <div style={{ fontSize: 26, color: "#bfae8a" }}>source: {src}</div>}</div></div>
);

// ---------------- shots ----------------
type Sc = "tease" | "intro" | "inchH" | "inchP" | "paint" | "bpaint" | "pond" | "build" | "flood" | "science" | "y49" | "classic" | "wheee" | "end";
type Shot = { from: number; sc: Sc; cam: [number, number, number]; chapter?: [string, string] };
const SHOTS: Shot[] = [
  { from: 0, sc: "tease", cam: [540, 1180, 1.0] },
  { from: 1.3, sc: "tease", cam: [700, 1290, 1.3] },
  { from: T.teaseMe - 0.1, sc: "tease", cam: [760, 1300, 1.6] },
  { from: TZ, sc: "intro", cam: [540, 1180, 1.0], chapter: ["11:30 PM", "EMPTY ARENA"] },
  { from: T.shift - 0.05, sc: "intro", cam: [540, 1150, 1.4] },
  { from: T.hInch - 0.15, sc: "inchH", cam: [540, 1000, 1.0] },
  { from: T.pInch - 0.15, sc: "inchP", cam: [600, 1250, 1.25] },
  { from: T.paint - 0.15, sc: "paint", cam: [540, 1000, 1.0] },
  { from: T.lines - 0.1, sc: "paint", cam: [540, 760, 1.35] },
  { from: T.bPaint - 0.15, sc: "bpaint", cam: [540, 1150, 1.3] },
  { from: T.paintW - 0.05, sc: "bpaint", cam: [540, 1100, 1.6] },
  { from: T.pond - 0.2, sc: "pond", cam: [540, 1150, 1.0] },
  { from: T.duck - 0.3, sc: "pond", cam: [620, 1250, 1.3] },
  { from: T.build - 0.2, sc: "build", cam: [540, 1000, 1.0], chapter: ["12:00 AM", "BUILDING ICE"] },
  { from: T.flood - 0.15, sc: "flood", cam: [540, 1200, 1.0] },
  { from: T.sixty - 0.1, sc: "flood", cam: [540, 1250, 1.3] },
  { from: T.science - 0.15, sc: "science", cam: [540, 1000, 1.0] },
  { from: T.scienceW - 0.1, sc: "science", cam: [540, 820, 1.3] },
  { from: T.y49 - 0.2, sc: "y49", cam: [540, 1100, 1.0], chapter: ["1949", "CALIFORNIA"] },
  { from: T.classic - 0.15, sc: "classic", cam: [540, 1200, 1.1], chapter: ["5:30 AM", "ALL CLEAN"] },
  { from: T.wheee - 0.2, sc: "wheee", cam: [540, 1200, 1.0] },
  { from: T.end - 0.12, sc: "end", cam: [540, 1220, 1.2] },
  { from: T.cleaned - 0.05, sc: "end", cam: [540, 1180, 1.55] },
];
type Cast = { who: Who; x: number; y: number; s?: number; mood?: Mood; flip?: boolean; rot?: number; hop?: number; phones?: boolean; phonesY?: number; groove?: boolean };

export const RetroZamNight: React.FC = () => {
  useKidFont();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const tq = Math.floor(t * 12) / 12;
  const ffr = Math.floor(t * 12);
  const cur = WORDS.find((w) => t >= w.start - 0.04 && t <= w.end + 0.12);
  const spk = cur ? CODE[cur.segment[0]] : null;
  const segId = cur?.segment ?? null;
  const mouth = (who: string) => (spk === who && segId ? mouthOpen(SEGWORDS[segId], tq) : 0);
  const playing = musicOn(t);
  const beatPh = (t / BEAT) % 1;

  const si = SHOTS.reduce((k, s, i) => (tq >= s.from ? i : k), 0);
  const S = SHOTS[si];
  const [sx, sy, sz] = S.cam;
  const cz = sz, cx = Math.min(Math.max(sx, 540 / cz), 1080 - 540 / cz), cy = Math.min(Math.max(sy, 960 / cz), 1920 - 960 / cz);
  const jx = (rnd(ffr) - 0.5) * 6, jy = (rnd(ffr + 99) - 0.5) * 8;
  const cam = `translate(${540 - cx * cz + jx}, ${960 - cy * cz + jy}) scale(${cz})`;
  const toScreen = (x: number, y: number) => [540 + (x - cx) * cz, 960 + (y - cy) * cz];
  const chapter = [...SHOTS].reverse().find((s) => s.chapter && tq >= s.from)?.chapter;

  const cast: Cast[] = [];
  let props: React.ReactNode = null;
  let bg: React.ReactNode = <Set bg="rink" t={tq} empty />;
  let night = true;
  const sc = S.sc;
  if (sc === "tease") {
    const same = tq >= T.teaseMe;
    cast.push({ who: "zam", x: 275, y: 1250, s: 0.75, mood: "bliss", phones: true, groove: true });
    cast.push({ who: "pucky", x: 645, y: 1300, s: 0.8, mood: same ? "proud" : tq < 1.3 ? "shock" : "wow", hop: same ? ease((tq - T.teaseMe) / 0.25, 2) * 30 : 0 });
    props = <g>
      <IceSlab x={855} y={1198} w={190} h={206} label="ICE" />
      <path d="M470 1198 H1060" stroke={INK} strokeWidth={7} strokeDasharray="22 16" />
      <Word x={700} y={1060} age={tq - T.teaseMe} text="SAME!" size={130} rot={-6} />
      <Notes x={275} y={1110} t={tq} s={0.7} />
    </g>;
  } else if (sc === "intro") {
    const roll = ease((tq - REW_END) / 0.8, 1.2);
    const dropK = clamp((tq - T.shift + 0.35) / 0.3);
    cast.push({ who: "zam", x: -200 + roll * 740, y: 1250, s: 1.05, mood: tq >= T.shift ? "bliss" : "talk", phones: dropK > 0, phonesY: -(1 - dropK) * 600, groove: tq >= T.shift });
    props = <g>
      <Word x={540} y={850} age={tq - T.shift - 0.05} text="NIGHT SHIFT!" size={110} />
      {tq >= T.shift && <Notes x={540} y={1120} t={tq} />}
      {tq < T.empty + 0.4 && <text x={540} y={1040} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={60} fill={INK} opacity={0.6}>*cricket cricket*</text>}
    </g>;
  } else if (sc === "inchH") {
    bg = <Set bg="board" t={tq} />; night = false;
    cast.push({ who: "helmy", x: 820, y: 1240, s: 0.95, mood: "wow" });
    const on = tq >= T.inch - 0.1;
    props = <g>
      <text x={540} y={390} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={54} fill="#efe9dc">FUN FACT</text>
      <rect x={150} y={600} width={780} height={90} fill="none" stroke="#efe9dc" strokeWidth={7} strokeDasharray="20 12" />
      <path d="M960 600 h30 v90 h-30" stroke="#efe9dc" strokeWidth={7} fill="none" />
      {on && <text x={540} y={820} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={110} fill="#f5c542">≈ 1 INCH</text>}
      {on && <text x={540} y={890} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={46} fill="#efe9dc">(about 2.5 cm of ice)</text>}
    </g>;
  } else if (sc === "inchP") {
    cast.push({ who: "pucky", x: 420, y: 1300, s: 0.95, mood: tq >= T.me ? "proud" : "wow", hop: tq >= T.me ? ease((tq - T.me) / 0.25, 2) * 26 : 0 });
    props = <g>
      <IceSlab x={640} y={1180} w={300} h={240} label='ICE: 1"' />
      <path d="M200 1180 H1000" stroke={INK} strokeWidth={7} strokeDasharray="22 16" />
      <Word x={560} y={1020} age={tq - T.me} text="SAME!" size={130} rot={-6} />
    </g>;
  } else if (sc === "paint") {
    bg = <Set bg="board" t={tq} />; night = false;
    const show = tq < T.white ? 0 : tq < T.painted ? 1 : tq < T.lines ? 2 : tq < T.ice ? 3 : 4;
    cast.push({ who: "zam", x: 820, y: 1300, s: 0.85, mood: "wow", phones: true, groove: true, flip: true });
    props = <g>
      <text x={540} y={390} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={50} fill="#efe9dc">WHAT'S UNDER THE ICE?</text>
      <Layers show={show} />
    </g>;
  } else if (sc === "bpaint") {
    const shake = tq >= T.paintW ? Math.sin(tq * 60) * 4 : 0;
    cast.push({ who: "biscuit", x: 450 + shake, y: 1220, s: 1.1, mood: tq >= T.paintW ? "shock" : "scared" });
    props = <g>
      <g transform="translate(800,1330) rotate(6) scale(0.85)"><path d="M0 0 V160" stroke={INK} strokeWidth={12} /><rect x={-150} y={-90} width={300} height={110} rx={10} fill="#f4efe2" stroke={INK} strokeWidth={7} />
        <text x={0} y={-18} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={46} fill={INK}>WET PAINT</text></g>
      <Word x={540} y={880} age={tq - T.paintW} text="PAINT?!" size={130} />
    </g>;
  } else if (sc === "pond") {
    bg = <Pond t={tq} tq={tq} />; night = false;
    cast.push({ who: "clubby", x: 280, y: 1200, s: 0.95, mood: tq >= T.duck ? "laugh" : "talk", rot: Math.sin(tq * 4) * 4 });
    const dx = interpolate(tq, [T.duck - 0.3, T.duck + 0.9], [1250, 760], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    props = <g>
      {tq >= T.duck - 0.3 && <Duck x={dx} y={1330} t={tq} />}
      <Word x={720} y={1130} age={tq - T.duck} text="QUACK!" size={110} rot={6} />
    </g>;
  } else if (sc === "build") {
    bg = <Set bg="board" t={tq} />; night = false;
    const k = interpolate(tq, [T.build, T.layer + 0.6], [0, 4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    cast.push({ who: "zam", x: 800, y: 1320, s: 0.85, mood: "determined", phones: true, groove: true, flip: true });
    props = <g>
      {tq >= T.two - 0.1 && <text x={540} y={400} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={64} fill="#f5c542">ALMOST 2 DAYS!</text>}
      <Layers show={Math.floor(k) + (k > 0.05 ? 1 : 0)} />
      <g transform="translate(250,1230)"><circle r={110} fill="#efe4cc" stroke={INK} strokeWidth={10} />
        <path d="M0 0 V-80" stroke={INK} strokeWidth={9} strokeLinecap="round" transform={`rotate(${tq * 400})`} />
        <path d="M0 0 V-52" stroke={INK} strokeWidth={11} strokeLinecap="round" transform={`rotate(${tq * 33})`} /></g>
    </g>;
  } else if (sc === "flood") {
    cast.push({ who: "zam", x: 540, y: 1260, s: 1.1, mood: "bliss", phones: true, groove: true });
    props = <g>
      <rect x={0} y={1380} width={1080} height={120} fill="#fbf7ee" opacity={0.85} />
      <Steam t={tq} />
      <Notes x={540} y={1060} t={tq} />
    </g>;
  } else if (sc === "science") {
    bg = <Set bg="board" t={tq} />; night = false;
    cast.push({ who: "helmy", x: 820, y: 1240, s: 0.95, mood: tq >= T.scienceW ? "proud" : "wow" });
    props = <g>
      {[{ x: 170, lab: "COLD", n: 12 }, { x: 600, lab: "HOT", n: 3 }].map((b) => <g key={b.lab}>
        <path d={`M${b.x} 420 V820 Q${b.x} 870 ${b.x + 50} 870 H${b.x + 260} Q${b.x + 310} 870 ${b.x + 310} 820 V420`} fill="#d9e2e4" stroke="#efe9dc" strokeWidth={8} />
        {Array.from({ length: b.n }).map((_, i) => <circle key={i} cx={b.x + 40 + rnd(i + b.n) * 230} cy={840 - ((tq * 120 + rnd(i * 7 + b.n) * 400) % 400)} r={16} fill="none" stroke={INK} strokeWidth={5} />)}
        <text x={b.x + 155} y={930} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={48} fill="#efe9dc">{b.lab}</text></g>)}
      <text x={540} y={385} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={40} fill="#efe9dc">FEWER BUBBLES = SMOOTHER ICE</text>
      <Word x={460} y={1100} age={tq - T.scienceW} text="SCIENCE!" size={120} />
    </g>;
  } else if (sc === "y49") {
    bg = <Set bg="stage" t={tq} />; night = false;
    const Z = DRAW.zam;
    cast.push({ who: "zam", x: 800, y: 1440, s: 0.7, mood: "proud", phones: true, groove: true });
    props = <g>
      <g transform="translate(540,640) rotate(-3)">
        <rect x={-360} y={-300} width={720} height={560} fill="#f4efe2" stroke={INK} strokeWidth={12} />
        <rect x={-320} y={-260} width={640} height={400} fill="#cdbd98" stroke={INK} strokeWidth={6} />
        <g transform="translate(0,-60) scale(1.1)"><Z p={{ open: 0.3, blink: false, look: 0, arm: 10, mood: "laugh", t: tq }} /></g>
        <text x={0} y={220} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={54} fill={INK}>the very first one!</text>
      </g>
    </g>;
  } else if (sc === "classic") {
    cast.push({ who: "biscuit", x: 240, y: 1230, s: 0.9, mood: "smug" });
    cast.push({ who: "zam", x: 770, y: 1260, s: 0.95, mood: tq >= T.classicW ? "proud" : "bliss", phones: true, groove: true });
    props = <g>
      {tq >= T.classicW && [0, 1, 2, 3].map((i) => { const a = (tq * 1.5 + i / 4) % 1; return <text key={i} x={560 + i * 120} y={1000 - a * 120} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={60} fill="#fff" stroke={INK} strokeWidth={4} paintOrder="stroke" opacity={1 - a}>✦</text>; })}
      <Word x={600} y={880} age={tq - T.classicW} text="CLASSIC!" size={120} />
    </g>;
  } else if (sc === "wheee") {
    const k = clamp((tq - T.wheee + 0.1) / 1.1);
    const px = -250 + k * 1550;
    cast.push({ who: "zam", x: 860, y: 1180, s: 0.75, mood: "shock", phones: true });
    cast.push({ who: "pucky", x: px, y: 1360, s: 0.9, mood: "laugh", rot: k * 720 });
    props = <g>
      {[0, 1, 2].map((i) => <path key={i} d={`M-100 ${1430 + i * 34} H${px - 120}`} stroke={INK} strokeWidth={8} strokeLinecap="round" opacity={0.7} />)}
      <Word x={480} y={1080} age={tq - T.wheee} text="WHEEEE!" size={130} />
    </g>;
  } else {
    const stop = tq >= T.cleaned;
    cast.push({ who: "zam", x: 540, y: 1260, s: 1.15, mood: stop ? "grumpy" : "tired", phones: true });
    props = <g>
      {[0, 1, 2].map((i) => <path key={i} d={`M-100 ${1450 + i * 34} H1180`} stroke={INK} strokeWidth={8} strokeLinecap="round" opacity={0.6} />)}
      {stop && <g transform={`translate(540,770) rotate(-4) scale(${ease((tq - T.cleaned) / 0.2, 2)})`}><rect x={-230} y={-70} width={460} height={130} rx={16} fill="#1a130b" stroke="#efe4cc" strokeWidth={8} />
        <text x={0} y={22} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={64} fill="#f5c542">SHIFT: +1 HR</text></g>}
    </g>;
  }

  const draw = (c: Cast) => {
    const Dr = DRAW[c.who];
    const talk = spk === c.who;
    const open = mouth(c.who);
    const groove = c.groove && playing;
    const bob = groove ? Math.abs(Math.sin(Math.PI * t / BEAT)) * 26 : 0;
    const sway = groove ? Math.sin(Math.PI * t / BEAT) * 7 : 0;
    const bounce = groove ? bob + (talk ? open * 8 : 0) : talk ? Math.abs(Math.sin(tq * 14)) * 18 : Math.abs(Math.sin(tq * 5 + c.x)) * 6;
    const sq = talk ? open * 0.08 : groove ? (beatPh < 0.12 ? 0.06 : 0) : 0;
    const arm = groove ? Math.sin(2 * Math.PI * t / BEAT) * 40 : talk ? Math.sin(tq * 16) * 26 : Math.sin(tq * 4 + c.x) * 8;
    const s = (c.s ?? 1) * 1.55;
    return <g key={c.who} transform={`translate(${c.x},${c.y - bounce - (c.hop ?? 0)}) rotate(${(c.rot ?? 0) + sway}) scale(${s * (c.flip ? -1 : 1) * (1 + sq)},${s * (1 - sq)})`}>
      <ellipse cx={0} cy={150} rx={120} ry={14} fill={INK} opacity={0.3} />
      <Dr p={{ open, blink: (ffr + Math.round(c.x)) % 37 === 0, look: spk && spk !== c.who ? 10 : 0, arm, mood: c.mood ?? "talk", t: tq }} />
      {c.phones && <g transform={`translate(0,${c.phonesY ?? 0})`}><Phones t={t} on={playing} /></g>}
    </g>;
  };

  const iris = tq < IRIS ? 1400 : interpolate(tq, [IRIS, IRIS + 0.5], [1400, 0], { extrapolateRight: "clamp" });
  const rewind = tq >= TZ && tq < REW_END;
  const flick = 0.05 + rnd(ffr * 3) * 0.08;
  const chunk = CHUNKS.find((c, k) => t >= c[0].start - 0.04 && t < (CHUNKS[k + 1]?.[0].start ?? 99) - 0.04 && t <= c[c.length - 1].end + 0.4);
  const outro = tq >= END;
  const lightsOff = sc === "intro" ? clamp((tq - REW_END - 0.2) / 0.8) : 1;

  // music: loud cold open → rewind silence → back in on "night shift!" → record-stop on "cleaned" → loud outro
  const musicVol = (f: number) => { const tt = f / FPS; return tt < TZ ? 0.55 : tt < T.shift ? 0 : tt < T.cleaned + 0.15 ? (tt < T.shift + 0.6 ? 0.45 : 0.2) : tt < END ? 0 : 0.6; };
  const [ax, ay] = toScreen(950, 1300);

  return (
    <AbsoluteFill style={{ background: "#0b0805", overflow: "hidden" }}>
      <Sequence from={Math.round(D * FPS)}><Audio src={staticFile("ep/zam_night_retro.mp3")} /></Sequence>
      <Sequence from={Math.round((7.2 + SH_A) * FPS)}><Audio src={staticFile("ep/zam_night_retro.mp3")} startFrom={Math.round(7.2 * FPS)} endAt={Math.round(9.62 * FPS)} /></Sequence>
      <Audio src={staticFile("music_zam_jam.mp3")} volume={musicVol} />
      <Audio src={staticFile("sfx/film_crackle_long.wav")} volume={0.25} />
      <Audio src={staticFile("sfx/scratch.wav")} volume={0.8} />
      <Audio src={staticFile("brand/impact.wav")} volume={0.6} />
      <Sequence from={Math.round(TZ * FPS)} durationInFrames={40}><Audio src={staticFile("sfx/scratch.wav")} volume={0.6} /></Sequence>
      <Sequence from={Math.round(REW_END * FPS)} durationInFrames={Math.round((T.shift - REW_END) * FPS)}><Audio src={staticFile("sfx/crickets.wav")} volume={0.35} /></Sequence>
      {SHOTS.slice(1).map((s) => <Sequence key={s.from} from={Math.round(s.from * FPS)} durationInFrames={30}><Audio src={staticFile(s.chapter ? "whoosh.wav" : "pop.wav")} volume={s.chapter ? 0.35 : 0.2} /></Sequence>)}
      <Sequence from={Math.round(T.teaseMe * FPS)} durationInFrames={40}><Audio src={staticFile("brand/boing.wav")} volume={0.5} /></Sequence>
      <Sequence from={Math.round((T.shift - 0.1) * FPS)} durationInFrames={40}><Audio src={staticFile("brand/impact.wav")} volume={0.5} /></Sequence>
      <Sequence from={Math.round(T.inch * FPS)} durationInFrames={60}><Audio src={staticFile("brand/ding.wav")} volume={0.5} /></Sequence>
      <Sequence from={Math.round(T.me * FPS)} durationInFrames={40}><Audio src={staticFile("brand/boing.wav")} volume={0.45} /></Sequence>
      {[T.white, T.painted, T.lines, T.ice].map((w) => <Sequence key={w} from={Math.round(w * FPS)} durationInFrames={20}><Audio src={staticFile("pop.wav")} volume={0.5} /></Sequence>)}
      <Sequence from={Math.round(T.paintW * FPS)} durationInFrames={40}><Audio src={staticFile("brand/boing.wav")} volume={0.5} /></Sequence>
      <Sequence from={Math.round(T.duck * FPS)} durationInFrames={40}><Audio src={staticFile("sfx/honk.wav")} volume={0.45} /></Sequence>
      <Sequence from={Math.round((T.flood - 0.1) * FPS)} durationInFrames={50}><Audio src={staticFile("sfx/scrape.wav")} volume={0.5} /></Sequence>
      <Sequence from={Math.round(T.sixty * FPS)} durationInFrames={50}><Audio src={staticFile("sfx/chime.wav")} volume={0.45} /></Sequence>
      <Sequence from={Math.round(T.scienceW * FPS)} durationInFrames={50}><Audio src={staticFile("brand/ding.wav")} volume={0.5} /></Sequence>
      <Sequence from={Math.round(T.w49 * FPS)} durationInFrames={50}><Audio src={staticFile("sfx/chime.wav")} volume={0.45} /></Sequence>
      <Sequence from={Math.round(T.classicW * FPS)} durationInFrames={60}><Audio src={staticFile("brand/rimshot.wav")} volume={0.45} /></Sequence>
      <Sequence from={Math.round(T.wheee * FPS)} durationInFrames={40}><Audio src={staticFile("whoosh.wav")} volume={0.6} /></Sequence>
      <Sequence from={Math.round(T.cleaned * FPS)} durationInFrames={40}><Audio src={staticFile("sfx/scratch.wav")} volume={0.7} /></Sequence>
      <Sequence from={Math.round((T.cleaned + 0.5) * FPS)} durationInFrames={60}><Audio src={staticFile("brand/rimshot.wav")} volume={0.5} /></Sequence>
      <Sequence from={Math.round((END + 0.1) * FPS)} durationInFrames={40}><Audio src={staticFile("sfx/honk.wav")} volume={0.35} /></Sequence>

      <RetroCtx.Provider value={true}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <RetroDefs />
          <defs><radialGradient id="nightSpot" cx="0.5" cy="0.66" r="0.6"><stop offset="0.35" stopColor={INK} stopOpacity={0} /><stop offset="1" stopColor={INK} stopOpacity={0.6} /></radialGradient></defs>
          <g transform={cam}>
            <g filter="url(#retroInk)">
              {bg}
              {night && <rect width={1080} height={1920} fill="url(#nightSpot)" opacity={lightsOff} />}
              {props}
              {cast.map(draw)}
            </g>
          </g>
        </svg>
      </RetroCtx.Provider>

      {tq >= REW_END && !outro && chapter && <div style={{ position: "absolute", left: 50, top: 120, display: "flex", gap: 12, alignItems: "center", fontFamily: KID_FONT, fontWeight: 700 }}>
        <div style={{ padding: "6px 16px", background: "#1a130b", color: "#efe4cc", fontSize: 40, borderRadius: 10, border: "4px solid #efe4cc" }}>{chapter[0]}</div>
        <div style={{ padding: "4px 12px", background: "#efe4cc", color: INK, fontSize: 28, border: `4px solid ${INK}` }}>{chapter[1]}</div></div>}
      {!rewind && chunk && tq < IRIS && <div style={{ position: "absolute", top: 1560, left: 60, right: 170, textAlign: "center" }}>
        <span style={{ display: "inline-block", padding: "12px 28px", background: "#1a130b", border: "6px solid #efe4cc", borderRadius: 18, fontFamily: KID_FONT, fontWeight: 700, fontSize: 80, lineHeight: 1.1, color: "#efe4cc", letterSpacing: 2, transform: `scale(${t - chunk[0].start < 0.08 ? 0.9 + (t - chunk[0].start) * 1.25 : 1})` }}>
          {chunk.map((w, k) => <span key={k} style={{ color: w.keyword || /\d/.test(w.display) ? "#f5c542" : undefined }}>{(k ? " " : "") + w.display.replace(/^…/, "").toUpperCase()}</span>)}</span></div>}

      {/* fact cards (screen space, never over faces) */}
      {sc === "flood" && <Card top={420} age={tq - T.sixty + 0.1} big="≈ 60 °C" small="(140 °F) HOT-WATER FLOOD" src="ORFA" rot={-3} />}
      {sc === "y49" && <Card top={960} age={tq - T.w49 + 0.1} big="1949" small="FIRST ICE RESURFACER · CALIFORNIA" />}

      {/* cold-open hook: bold top text + arrow */}
      {tq < TZ && <div style={{ position: "absolute", top: 160, left: 50, right: 50, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700 }}>
        <div style={{ display: "inline-block", padding: "14px 30px", background: "#efe4cc", color: INK, border: `8px solid ${INK}`, borderRadius: 20, fontSize: 80, lineHeight: 1.05, transform: "rotate(-2deg)", boxShadow: `10px 10px 0 ${INK}` }}>NHL ICE IS ONLY<br /><span style={{ color: "#b07d12" }}>1 INCH</span> THICK?!</div></div>}
      {tq < T.teaseMe - 0.1 && <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d={`M760 860 Q${(760 + ax) / 2 + 160} ${(860 + ay) / 2 - 60} ${ax} ${ay - 150}`} stroke={INK} strokeWidth={26} fill="none" strokeLinecap="round" />
        <path d={`M760 860 Q${(760 + ax) / 2 + 160} ${(860 + ay) / 2 - 60} ${ax} ${ay - 150}`} stroke="#f5c542" strokeWidth={12} fill="none" strokeLinecap="round" />
        <g transform={`translate(${ax},${ay - 150}) rotate(${Math.atan2(ay - 150 - (860 + ay) / 2 + 60, ax - (760 + ax) / 2 - 160) * 180 / Math.PI})`}><path d="M10 0 L-50 -36 L-38 0 L-50 36 Z" fill="#f5c542" stroke={INK} strokeWidth={8} strokeLinejoin="round" /></g>
        <text x={700} y={830} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={64} fill="#efe4cc" stroke={INK} strokeWidth={12} paintOrder="stroke" transform="rotate(-6 700 830)">THIS THIN!</text>
      </svg>}

      {rewind && <div style={{ position: "absolute", inset: 0, background: "radial-gradient(#efe4cc, #b9a681)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: KID_FONT, fontWeight: 700, color: INK }}>
        <div style={{ border: `10px double ${INK}`, borderRadius: 40, padding: "40px 40px", margin: "0 60px", textAlign: "center" }}>
          <div style={{ fontSize: 60, letterSpacing: 8 }}>◀◀ REWIND ◀◀</div>
          <div style={{ fontSize: 130, lineHeight: 1.05 }}>11:30 PM</div>
          <div style={{ fontSize: 50, marginTop: 14, letterSpacing: 6 }}>· ZAM'S NIGHT SHIFT ·</div>
        </div></div>}

      <FilmOverlay seed={ffr} />
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: flick }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs><mask id="irisZN"><rect width={1080} height={1920} fill="#fff" /><circle cx={540} cy={960} r={iris} fill="#000" /></mask></defs>
        <rect width={1080} height={1920} fill="#0b0805" mask="url(#irisZN)" />
      </svg>

      {outro && <AbsoluteFill style={{ background: "radial-gradient(#efe4cc, #b9a681)" }}>
        <RetroCtx.Provider value={true}>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
            <RetroDefs />
            <g filter="url(#retroInk)">
              {(["helmy", "zam", "clubby", "biscuit", "pucky"] as const).map((w, i) => {
                const x = [170, 540, 910, 300, 760][i], y = [1080, 1020, 1080, 1430, 1430][i];
                const Dr = DRAW[w];
                const b = Math.abs(Math.sin(Math.PI * t / BEAT + i * 0.6)) * 50;
                return <g key={w} transform={`translate(${x},${y - b}) rotate(${Math.sin(Math.PI * t / BEAT + i) * 6}) scale(1.25)`}>
                  <Dr p={{ open: 0.6, blink: false, look: 0, arm: Math.sin(2 * Math.PI * t / BEAT + i) * 40, mood: "bliss", t: tq }} />
                  {w === "zam" && <Phones t={t} on />}
                </g>;
              })}
              <Notes x={540} y={900} t={tq} />
            </g>
          </svg>
        </RetroCtx.Provider>
        <div style={{ position: "absolute", top: 300, width: 1080, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, color: INK, transform: `scale(${ease(((tq - END) % 1.1) / 0.2, 2)})` }}>
          <div style={{ fontSize: tq < FOLLOW ? 130 : 96, lineHeight: 1.05, padding: "0 60px" }}>{tq < FOLLOW ? "THE END" : "FOLLOW FOR MORE!"}</div>
          {tq >= FOLLOW + 0.7 && <div style={{ fontSize: 56, marginTop: 20 }}>DID YOU FIND THE OCTOPUS?</div>}
        </div>
        <FilmOverlay seed={ffr + 7} />
      </AbsoluteFill>}

      <div style={{ position: "absolute", top: 60, left: 50, padding: "6px 16px", border: "4px solid #efe4cc", borderRadius: 12, fontFamily: KID_FONT, fontWeight: 700, fontSize: 30, color: "#efe4cc", background: "#1a130bcc", letterSpacing: 2 }}>ZAM · NIGHT SHIFT</div>
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: interpolate(t, [DUR - 0.2, DUR], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
    </AbsoluteFill>
  );
};
