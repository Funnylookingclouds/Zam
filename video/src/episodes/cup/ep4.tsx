// Part 4 – the engraving room – pop-art style (Ben-Day dots, speed rays, punchy colour flips, big onomatopoeia).
// Facts: names hand-engraved; BQSTQN BRUINS (1971–72), TORONTO MAPLE LEAES (1962–63), NEW YORK ILANDERS (1980–81);
// Jacques Plante's name spelled five different ways (Hockey Hall of Fame).
import React from "react";
import RAW from "../../data/cup/ep4_words.json";
import { Cup, W } from "../heads_cupday";
import { Burst } from "../pilot_cup_styles";
import { Big, Cast, ChapterTitle, ClubbyPhoto, Ctx, CupPart, INK, Octo, PartDef, Portal, Zap, camAt, clamp, pop, remap, rnd } from "./kit";

const R = remap(RAW as W[]);
const S = (id: string) => R.PLACE[id];
const E = (id: string) => R.PLACE[id] + R.SRC[id][1] - R.SRC[id][0];
const ZAPT = E("p_grab") + 0.15;
const TOUT = E("h_splash") + 0.35;
const END = TOUT + 0.6;
export const CUP_EP4_FRAMES = Math.round(END * 60);
const MID_LEAES = S("h_leaes") + (E("h_leaes") - S("h_leaes")) * 0.5;
const HAND = (i: number) => S("h_hand") + 0.1 + i * ((E("h_hand") - S("h_hand") - 0.2) / 7);

type Line = { text: string; a: number; b: number; circ?: number[]; serif?: boolean };
const lineAt = (t: number): Line => {
  if (t < S("h_hand")) return { text: "MONTREAL CANADIENS", a: 0.3, b: E("h_carve") };
  if (t < E("b_wrong") + 0.1) return { text: "STANLEY", a: HAND(0), b: HAND(7) };
  if (t < S("h_leaes")) return { text: "BQSTQN BRUINS", a: E("b_wrong") + 0.1, b: E("b_wrong") + 0.12, circ: t >= S("p_q") ? [1, 4] : undefined };
  if (t < MID_LEAES) return { text: "TORONTO MAPLE LEAES", a: S("h_leaes"), b: S("h_leaes") + 0.01, circ: t >= S("h_leaes") + 0.9 ? [17] : undefined };
  if (t < S("h_plante")) return { text: "NEW YORK ILANDERS", a: MID_LEAES, b: MID_LEAES + 0.01, circ: t >= MID_LEAES + 0.6 ? [9] : undefined };
  if (t < S("c_carved")) return { text: "PLANTE ×5", a: S("h_plante"), b: S("h_plante") + 0.01 };
  return { text: "CLUBBYY", a: S("c_carved") + 0.5, b: E("c_carved"), circ: t >= S("a_twoy") ? [5, 6] : undefined };
};
const BG = ["#ffd23f", "#ff9ec7", "#7cc8ff", "#ff6b4a", "#b8f25a"];

const build = ({ t, tq, draw }: Ctx) => {
  const beat = ["h_carve", "h_hand", "b_wrong", "p_q", "h_leaes", "h_plante", "z_five", "c_carved", "a_twoy", "p_grab", "h_splash"].reduce((k, id, i) => (t >= S(id) - 0.3 ? i : k), 0);
  const zapped = t >= ZAPT;
  const L = (c: Omit<Cast, "x" | "y">): Cast => ({ x: 220, y: 1270, s: 0.9, ...c });
  const Rr = (c: Omit<Cast, "x" | "y">): Cast => ({ x: 860, y: 1270, s: 0.9, flip: true, ...c });
  const cast: Cast[] = [];
  if (t < S("p_q") - 0.3) { cast.push(L({ who: "helmy", mood: t >= S("h_hand") ? "determined" : "talk" })); cast.push(Rr({ who: "biscuit", mood: t >= S("b_wrong") - 0.1 ? "smug" : "tired" })); }
  else if (t < S("h_plante") - 0.3) { cast.push(L({ who: "pucky", mood: t >= S("h_leaes") ? "laugh" : "shock", hop: t >= S("p_q") && t < S("p_q") + 0.5 ? 50 : t >= S("h_leaes") ? Math.abs(Math.sin(t * 8)) * 26 : 0 })); cast.push(Rr({ who: "helmy", mood: t >= S("h_leaes") ? "talk" : "sweat" })); }
  else if (t < S("c_carved") - 0.3) { cast.push(L({ who: "helmy", mood: "starry" })); cast.push(Rr({ who: "zam", mood: t >= S("z_five") ? "dizzy" : "wow", rot: t >= S("z_five") ? Math.sin(t * 9) * 12 : 0 })); }
  else if (t < S("p_grab") - 0.3) { cast.push(L({ who: "clubby", s: 0.78, mood: t >= S("a_twoy") ? "sad" : "proud" })); cast.push(Rr({ who: "agenty", mood: t >= S("a_twoy") ? "smug" : "shock" })); }
  else {
    const g = clamp((t - S("p_grab")) / 0.5);
    if (!zapped) cast.push({ who: "pucky", x: 220 + 230 * g, y: 1270 - Math.sin(g * Math.PI) * 160, s: 0.9, mood: "determined", rot: g * 20 });
    cast.push(Rr({ who: "helmy", mood: zapped ? "shock" : "wow" }));
  }
  const ln = lineAt(t);
  const k = clamp((t - ln.a) / Math.max(0.01, ln.b - ln.a));
  const shown = ln.text.slice(0, Math.round(ln.text.length * k));
  const fs = ln.text.length > 14 ? 76 : 100;
  const cw = fs * 0.6;
  const x0 = 540 - (ln.text.length * cw) / 2;
  const carving = k > 0 && k < 1;
  const tap = Math.abs(Math.sin(t * 26));
  const jumble = t >= S("h_plante") && t < S("c_carved") - 0.3;
  const keys: [number, number, number, number][] = [[0, 540, 960, 1.0], [0.25, 540, 960, 1.12], [S("h_hand") - 0.05, 540, 960, 1.4], [S("b_wrong") - 0.05, 780, 1150, 1.45], [E("b_wrong") + 0.05, 540, 960, 1.12],
    [S("p_q") - 0.05, 420, 1060, 1.2], [S("h_leaes") - 0.05, 540, 960, 1.12], [S("h_plante") - 0.05, 540, 1050, 1.15], [S("z_five") - 0.05, 780, 1150, 1.5],
    [S("c_carved") - 0.05, 540, 960, 1.3], [S("a_twoy") - 0.05, 700, 1060, 1.25], [S("p_grab") - 0.05, 540, 1100, 1.2], [ZAPT + 0.3, 540, 960, 1.0]];
  return {
    scene: <g transform={camAt(t, keys, 0.2)}>
      <defs>
        <pattern id="dot4" width={22} height={22} patternUnits="userSpaceOnUse"><circle cx={11} cy={11} r={6} fill="#000" opacity={0.12} /></pattern>
        <linearGradient id="silver4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4f7fb" /><stop offset="0.45" stopColor="#b9c3cf" /><stop offset="0.55" stopColor="#e6ebf1" /><stop offset="1" stopColor="#8b97a6" /></linearGradient>
      </defs>
      <rect width={1080} height={1920} fill={BG[beat % BG.length]} />
      <rect width={1080} height={1920} fill="url(#dot4)" />
      {Array.from({ length: 24 }).map((_, i) => { const a = (i / 24) * Math.PI * 2 + t * 0.15; return <path key={i} d={`M${540 + Math.cos(a) * 260} ${940 + Math.sin(a) * 260} L${540 + Math.cos(a) * 1500} ${940 + Math.sin(a) * 1500}`} stroke="#fff" strokeWidth={14} opacity={0.35} />; })}
      {/* workbench */}
      <rect x={-50} y={1340} width={1180} height={600} fill="#c9773b" stroke={INK} strokeWidth={10} />
      {Array.from({ length: 7 }).map((_, i) => <path key={i} d={`M-50 ${1390 + i * 70} H1130`} stroke="#a65e2b" strokeWidth={6} />)}
      <g transform="translate(960,1395)"><Octo t={tq} s={0.32} /></g>
      {/* the Cup band (close-up) */}
      <g transform={`translate(0,${Math.sin(t * 1.4) * 6})`}>
        <rect x={70} y={700} width={940} height={500} rx={60} fill="url(#silver4)" stroke={INK} strokeWidth={12} />
        <rect x={100} y={730} width={880} height={440} rx={40} fill="none" stroke="#7d8896" strokeWidth={4} />
        {[0, 1, 2, 3].map((r) => <g key={r}>{[0, 1, 2].map((c) => <rect key={c} x={140 + c * 280} y={r < 2 ? 760 + r * 50 : 1080 + (r - 2) * 50} width={220 - rnd(r * 3 + c) * 60} height={14} rx={7} fill="#7d8896" opacity={0.55} />)}</g>)}
        <path d="M110 735 Q300 715 520 760" stroke="#fff" strokeWidth={10} opacity={0.7} fill="none" />
        {Array.from(ln.text).map((ch, i) => { if (i >= shown.length) return null; const cx = x0 + i * cw + cw / 2; const j = jumble ? Math.sin(t * 14 + i) * 10 : 0; const isC = ln.circ?.includes(i);
          return <g key={i}>
            <text x={cx} y={985 + j} textAnchor="middle" fontFamily="Liberation Mono, Courier New, monospace" fontWeight={700} fontSize={fs} fill="#ffffff" opacity={0.8}>{ch}</text>
            <text x={cx} y={980 + j} textAnchor="middle" fontFamily="Liberation Mono, Courier New, monospace" fontWeight={700} fontSize={fs} fill={isC ? "#e63946" : "#3b4350"}>{ch}</text>
            {isC && <ellipse cx={cx} cy={950} rx={cw * 0.75} ry={fs * 0.7} fill="none" stroke="#e63946" strokeWidth={9} transform={`rotate(-8 ${cx} 950)`} />}
          </g>; })}
        {carving && <g transform={`translate(${x0 + shown.length * cw},${900 - tap * 26}) rotate(${-30 + tap * 10})`}>
          <rect x={-10} y={-150} width={20} height={130} fill="#8a5a2b" stroke={INK} strokeWidth={5} /><path d="M-12 -20 L12 -20 L4 30 L-4 30 Z" fill="#c9ced6" stroke={INK} strokeWidth={5} />
          <g transform={`translate(30,${-170 - tap * 40}) rotate(${-20 + tap * 30})`}><rect x={-40} y={-24} width={80} height={48} rx={8} fill="#555" stroke={INK} strokeWidth={5} /><rect x={-6} y={20} width={12} height={90} fill="#8a5a2b" stroke={INK} strokeWidth={4} /></g>
        </g>}
        {carving && Array.from({ length: 6 }).map((_, i) => <circle key={i} cx={x0 + shown.length * cw + Math.cos(i + t * 30) * 40 * tap} cy={930 - Math.abs(Math.sin(i + t * 30)) * 50 * tap} r={5} fill="#fff" stroke={INK} strokeWidth={2} />)}
      </g>
      {/* the trophy on the bench */}
      {!zapped && <g transform={`translate(540,${1200}) scale(0.36) rotate(${t >= S("p_grab") ? Math.sin(t * 30) * 6 : 0})`}><Cup t={tq} /></g>}
      {cast.map((c, i) => draw(c, `c${i}`))}
      <Portal x={540} y={1330} t={t} w={170} k={t >= ZAPT - 0.1 && t < TOUT ? clamp((t - ZAPT + 0.1) / 0.3) : 0} />
      {/* splash teaser: drips from above */}
      {t >= S("h_splash") + 1.0 && Array.from({ length: 14 }).map((_, i) => { const a = ((t - S("h_splash") - 1.0) * 1.3 + rnd(i)) % 1; return <path key={i} d="M0 -26 Q16 0 0 14 Q-16 0 0 -26 Z" transform={`translate(${80 + rnd(i + 9) * 920},${300 + a * 1200})`} fill="#3ad7ff" stroke={INK} strokeWidth={4} />; })}
    </g>,
    over: <g>
      <ChapterTitle age={t - 0.25} dur={1.2} big="CARVE" small="THE ENGRAVING ROOM" st="pop" />
      {t >= S("h_hand") && t < E("h_hand") && <Big x={540} y={620} text="TAP! TAP! TAP!" size={84} fill="#fff" rot={-4} sc={1 + tap * 0.06} />}
      {t >= S("p_q") && t < E("p_q") + 0.6 && <g transform={`translate(560,500) scale(${pop(t - S("p_q")) * 0.8})`}><Burst x={0} y={0} r={230} fill="#fff" rot={-6} /><Big x={0} y={28} text="Q?!" size={130} fill="#e63946" rot={-6} /></g>}
      {t >= S("h_leaes") + 0.8 && t < MID_LEAES + 0.2 && <g transform={`translate(260,610) scale(${pop(t - S("h_leaes") - 0.8)})`}><Burst x={0} y={0} r={190} fill="#ffd23f" rot={8} /><Big x={0} y={24} text="BOING!" size={84} fill="#e63946" rot={8} /></g>}
      {t >= MID_LEAES + 0.6 && t < E("h_leaes") + 0.4 && <g transform={`translate(820,610) scale(${pop(t - MID_LEAES - 0.6)})`}><Burst x={0} y={0} r={190} fill="#7cc8ff" rot={-8} /><Big x={0} y={24} text="BOING!" size={84} fill="#ffd23f" rot={-8} /></g>}
      {t >= S("z_five") && t < E("z_five") + 0.3 && [0, 1, 2, 3, 4].map((i) => <Big key={i} x={860 + Math.cos(t * 5 + i * 1.256) * 150} y={980 + Math.sin(t * 5 + i * 1.256) * 60} text={"?"} size={70} fill="#fff" />)}
      {t >= S("a_twoy") + 0.2 && t < S("p_grab") && <Big x={540} y={540} text="TWO Y'S!" size={100} fill="#ff3fa4" rot={-5} sc={pop(t - S("a_twoy") - 0.2)} />}
      <ClubbyPhoto age={t >= S("c_carved") + 0.2 && t < S("a_twoy") ? t - S("c_carved") - 0.2 : -1} x={800} y={560} t={t} cap="C. Clubby, engraver" prop="chisel" s={0.8} />
      <Zap age={t - ZAPT} x={540} y={1200} />
      {t >= S("h_splash") + 1.3 && t < TOUT && <Big x={540} y={600} text="SPLISH…?" size={110} fill="#3ad7ff" rot={-4} sc={pop(t - S("h_splash") - 1.3)} />}
    </g>,
  };
};

export const DEF4: PartDef = {
  id: "ep4", words: RAW as W[], audio: "ep/cup_ep4.mp3", music: "music_cup_ep4.mp3", end: END, chapter: 4, octoBefore: 4, octoAt: S("h_plante") + 0.4,
  style: "pop", build, tunnelIn: true, tunnelOut: TOUT, title: "LOST THE CUP · 5",
  quiz: { at: E("b_wrong") + 0.3, q: "SPOT THE MISTAKE!", dur: S("p_q") - E("b_wrong") - 0.4 },
  cards: [
    { from: S("p_q") + 0.6, to: S("h_plante") - 0.1, big: "REAL CUP TYPOS!", small: "BQSTQN '72 · LEAES '63 · ILANDERS '81", src: "Hockey Hall of Fame", top: 270 },
    { from: S("h_plante") + 0.4, to: S("c_carved") - 0.2, big: "JACQUES PLANTE", small: "his name is on the Cup 5 different ways", src: "Hockey Hall of Fame", top: 270 },
  ],
  sfx: [
    ...Array.from({ length: 10 }).map((_, i) => ["sfx/tick.wav", 0.35 + i * ((E("h_carve") - 0.35) / 10), 0.25] as [string, number, number]),
    ...Array.from({ length: 7 }).map((_, i) => ["sfx/tick.wav", HAND(i), 0.45] as [string, number, number]),
    ["brand/rimshot.wav", E("b_wrong") + 0.05, 0.35], ["sfx/boing.wav", S("p_q"), 0.4], ["sfx/chime.wav", S("p_q") + 0.6, 0.4],
    ["brand/boing.wav", S("h_leaes") + 0.8, 0.45], ["brand/boing.wav", MID_LEAES + 0.6, 0.45], ["sfx/chime.wav", S("h_plante") + 0.4, 0.4],
    ...Array.from({ length: 7 }).map((_, i) => ["sfx/tick.wav", S("c_carved") + 0.5 + i * ((E("c_carved") - S("c_carved") - 0.5) / 7), 0.4] as [string, number, number]),
    ["sfx/shutter.mp3", S("c_carved") + 0.2, 0.45], ["brand/rimshot.wav", E("a_twoy") + 0.05, 0.4],
    ["brand/impact.wav", ZAPT, 0.6], ["sfx/splash.wav", S("h_splash") + 1.2, 0.35],
  ],
};
export const CupEp4: React.FC = () => <CupPart def={DEF4} />;
