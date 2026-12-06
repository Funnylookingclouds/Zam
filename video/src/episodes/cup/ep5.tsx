// Part 5 – Pittsburgh, early 1990s – 80s cel-anime on VHS (sunset gradient, lanterns, speed lines, sparkle glints,
// split above/under-water view, VHS OSD). Fact: at a team pool party the Cup ended up at the bottom of the pool (NHL.com).
import React from "react";
import RAW from "../../data/cup/ep5_words.json";
import { Cup, W } from "../heads_cupday";
import { Big, Cast, ChapterTitle, ClubbyPhoto, Ctx, CupPart, INK, Octo, PartDef, Portal, Sparkle, Zap, camAt, clamp, ease, pop, remap, rnd } from "./kit";

const R = remap(RAW as W[]);
const S = (id: string) => R.PLACE[id];
const E = (id: string) => R.PLACE[id] + R.SRC[id][1] - R.SRC[id][0];
const DROP = S("h_sank") - 0.1;          // Cup falls in
const DIVE_P = E("p_get") + 0.05;        // Pucky jumps
const DIVE_B = E("b_goalie") + 0.05;     // Biscuit dives
const ZAPT = DIVE_B + 1.25;
const TOUT = E("h_new") + 0.35;
const END = TOUT + 0.6;
export const CUP_EP5_FRAMES = Math.round(END * 60);
const WATER = 1010, FLOOR = 1450;

const Fig: React.FC<{ x: number; y: number; arm: number; t: number }> = ({ x, y, arm, t }) => <g transform={`translate(${x},${y - Math.abs(Math.sin(t * 5)) * 8})`}>
  <rect x={-42} y={-150} width={84} height={150} rx={34} fill="#2a0f3a" />
  <circle cy={-185} r={36} fill="#2a0f3a" /><path d="M-40 -195 Q0 -240 42 -198 L50 -186 Z" fill="#14061c" />
  <path d={`M-30 -120 L${-60 - arm * 10} ${-200 - arm * 60} M30 -120 L${60 + arm * 10} ${-200 - arm * 60}`} stroke="#2a0f3a" strokeWidth={22} strokeLinecap="round" />
</g>;
const Splash: React.FC<{ x: number; age: number; big?: number }> = ({ x, age, big = 1 }) => age < 0 || age > 1.0 ? null : <g>
  {Array.from({ length: 16 }).map((_, i) => { const a = Math.PI * (0.1 + 0.8 * rnd(i)), sp = (300 + rnd(i * 3) * 500) * big; return <circle key={i} cx={x + Math.cos(a) * sp * age * (i % 2 ? 1 : -1)} cy={WATER - Math.sin(a) * sp * age + 900 * age * age} r={(12 + rnd(i) * 16) * big} fill="#bff1ff" stroke={INK} strokeWidth={4} opacity={1 - age} />; })}
  <path d={`M${x - 140 * big} ${WATER} Q${x - 60} ${WATER - 220 * big * Math.sin(Math.min(1, age * 2) * Math.PI)} ${x} ${WATER - 300 * big * Math.sin(Math.min(1, age * 2) * Math.PI)} Q${x + 60} ${WATER - 220 * big * Math.sin(Math.min(1, age * 2) * Math.PI)} ${x + 140 * big} ${WATER} Z`} fill="#bff1ff" stroke={INK} strokeWidth={6} opacity={age < 0.5 ? 1 : 2 - age * 2} />
</g>;
const Bubbles: React.FC<{ x: number; y: number; t: number; n?: number }> = ({ x, y, t, n = 6 }) => <g>{Array.from({ length: n }).map((_, i) => { const a = (t * 0.9 + rnd(i)) % 1; return <circle key={i} cx={x + Math.sin(t * 4 + i) * 20} cy={y - a * (y - WATER)} r={6 + rnd(i) * 10} fill="none" stroke="#fff" strokeWidth={4} opacity={1 - a * 0.7} />; })}</g>;

const build = ({ t, tq, draw }: Ctx) => {
  const zapped = t >= ZAPT;
  // Cup: held up by the figure, drops at DROP, sinks to the floor
  const sinkK = clamp((t - DROP - 0.25) / 1.6);
  const cupX = 760, cupY = t < DROP ? 560 : t < DROP + 0.25 ? 560 + (WATER - 560) * ease((t - DROP) / 0.25, 0) : WATER + (FLOOR - 70 - WATER) * ease(sinkK, 1);
  const rescued = t >= DIVE_B + 0.6;
  const bK = clamp((t - DIVE_B) / 0.6), bUp = clamp((t - DIVE_B - 0.6) / 0.6);
  // Pucky: deck → dive arc → sinks next to the Cup
  const pJ = clamp((t - DIVE_P) / 0.45), pS = clamp((t - DIVE_P - 0.45) / 1.2);
  const cast: Cast[] = [];
  const deckY = 815;
  if (t < DIVE_P) cast.push({ who: "pucky", x: 230, y: deckY, s: 0.85, mood: t >= S("p_get") ? "determined" : t >= S("z_rock") ? "shock" : "laugh", hop: t < E("p_poolparty") ? Math.abs(Math.sin(t * 8)) * 30 : 0 });
  else if (!rescued) cast.push({ who: "pucky", x: 230 + 420 * pJ, y: t < DIVE_P + 0.45 ? deckY - Math.sin(pJ * Math.PI) * 260 + pJ * 130 : WATER + 30 + (FLOOR - 120 - WATER) * ease(pS, 1), s: 0.8, mood: t >= S("p_sink") ? "shock" : "determined", rot: t < DIVE_P + 0.45 ? pJ * 160 : 0 });
  else if (!zapped) cast.push({ who: "pucky", x: 650, y: FLOOR - 120 - (FLOOR - 120 - (WATER - 60)) * ease(bUp, 1), s: 0.8, mood: "dizzy" });
  if (t < S("c_snacks") - 0.4 && t < DIVE_B) cast.push({ who: t >= S("b_here") - 0.4 ? "biscuit" : t >= S("z_rock") - 0.3 && t < S("h_sank") - 0.3 ? "zam" : "helmy", x: 480, y: deckY, s: 0.85, mood: t >= S("b_here") - 0.4 ? "tired" : t >= S("z_rock") - 0.3 && t < S("h_sank") - 0.3 ? "smug" : t >= DROP ? "shock" : "talk", flip: true });
  if (t >= S("c_snacks") - 0.4 && t < S("b_goalie") - 0.3) cast.push({ who: "clubby", x: 470, y: deckY + 40, s: 0.72, mood: "proud", flip: true });
  if (t >= S("b_goalie") - 0.3) {
    if (t < DIVE_B) cast.push({ who: "biscuit", x: 470, y: deckY, s: 0.85, mood: "determined", flip: true });
    else if (!zapped) cast.push({ who: "biscuit", x: 470 + 220 * bK, y: t < DIVE_B + 0.6 ? deckY + (FLOOR - 140 - deckY) * ease(bK, 0) : FLOOR - 140 - (FLOOR - 140 - (WATER - 40)) * ease(bUp, 1), s: 0.85, mood: bUp > 0 ? "proud" : "determined", rot: t < DIVE_B + 0.6 ? 180 * bK : 0 });
  }
  if (t >= S("h_new") - 0.5) cast.push({ who: "helmy", x: 300, y: deckY, s: 0.9, mood: "starry" });
  const keys: [number, number, number, number][] = [[0, 540, 960, 1.0], [S("p_poolparty") - 0.1, 330, 790, 1.45], [S("h_float") - 0.05, 650, 700, 1.3], [E("h_float") + 0.1, 540, 960, 1.0],
    [S("z_rock") - 0.05, 480, 790, 1.5], [DROP - 0.05, 640, 1000, 1.05], [S("b_here") - 0.05, 480, 790, 1.55], [S("p_get") - 0.05, 300, 820, 1.4], [DIVE_P, 540, 1100, 1.0],
    [S("p_sink") - 0.05, 680, 1300, 1.5], [S("c_snacks") - 0.05, 480, 790, 1.45], [S("b_goalie") - 0.05, 470, 790, 1.5], [DIVE_B, 540, 1100, 1.0], [S("h_new") - 0.05, 400, 830, 1.25]];
  return {
    scene: <g transform={camAt(t, keys, 0.2)}>
      <defs>
        <linearGradient id="sky5" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a0a4a" /><stop offset="0.5" stopColor="#c2185b" /><stop offset="1" stopColor="#ff9a3c" /></linearGradient>
        <linearGradient id="wat5" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2fd0ff" /><stop offset="1" stopColor="#0a4fa8" /></linearGradient>
      </defs>
      <rect width={1080} height={WATER} fill="url(#sky5)" />
      <circle cx={540} cy={620} r={190} fill="#ffd23f" opacity={0.9} />
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={340} y={560 + i * 34} width={400} height={10 + i * 3} fill="#c2185b" opacity={0.9} />)}
      {Array.from({ length: 30 }).map((_, i) => <circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 3) * 420 + 30} r={2 + rnd(i + 7) * 3} fill="#fff" opacity={0.4 + 0.6 * Math.abs(Math.sin(t * 3 + i))} />)}
      {/* lantern string */}
      <path d="M-20 360 Q540 470 1100 360" stroke="#1a0a2e" strokeWidth={5} fill="none" />
      {Array.from({ length: 9 }).map((_, i) => { const x = 40 + i * 125, y = 360 + Math.sin((x / 1080) * Math.PI) * 110 * 0.95; return <g key={i} transform={`translate(${x},${y + 30}) rotate(${Math.sin(t * 2 + i) * 6})`}><ellipse rx={32} ry={42} fill={["#ff3fa4", "#ffd23f", "#3ad7ff"][i % 3]} stroke={INK} strokeWidth={5} /><ellipse rx={14} ry={30} fill="#fff" opacity={0.4} /></g>; })}
      {/* deck */}
      <rect x={0} y={WATER - 70} width={1080} height={70} fill="#f2e6d0" stroke={INK} strokeWidth={8} />
      {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M${i * 95} ${WATER - 70} v70`} stroke="#c9b894" strokeWidth={4} />)}
      {/* water body */}
      <rect x={0} y={WATER} width={1080} height={1920 - WATER} fill="url(#wat5)" />
      {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M${-100 + ((i * 160 + t * 60) % 1300)} ${WATER + 80 + (i % 3) * 120} q60 -26 120 0 t120 0`} stroke="#bff1ff" strokeWidth={5} fill="none" opacity={0.5} />)}
      <rect x={0} y={FLOOR} width={1080} height={1920 - FLOOR} fill="#7fd6e8" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M${i * 80} ${FLOOR} v500`} stroke="#5fb8cc" strokeWidth={4} />)}
      <path d={`M0 ${WATER} ${Array.from({ length: 28 }).map((_, i) => `Q${i * 40 + 20} ${WATER + Math.sin(t * 6 + i) * 10} ${(i + 1) * 40} ${WATER}`).join(" ")}`} stroke="#fff" strokeWidth={8} fill="none" />
      <g transform={`translate(120,${FLOOR + 50})`}><Octo t={tq} s={0.34} /></g>
      {/* party figure holding the Cup up */}
      {t < DROP + 0.4 && <Fig x={760} y={WATER - 70} arm={t < DROP ? 1 : -0.6} t={t} />}
      {!zapped && !rescued && <g transform={`translate(${cupX},${cupY}) scale(0.34) rotate(${t >= DROP ? Math.sin(t * 3) * 10 + sinkK * 18 : 0})`}><Cup t={tq} /></g>}
      {rescued && !zapped && <g transform={`translate(${690 + 0 * bUp},${FLOOR - 160 - (FLOOR - 160 - (WATER - 150)) * ease(bUp, 1)}) scale(0.32)`}><Cup t={tq} /></g>}
      {t < DROP && <Sparkle x={cupX} y={cupY - 40} t={t} n={5} r={110} c="#fff" />}
      {t >= DROP + 0.2 && !rescued && <Bubbles x={cupX} y={cupY - 60} t={t} />}
      {t >= DIVE_P + 0.45 && !rescued && <Bubbles x={650} y={1250} t={t + 3} n={5} />}
      {cast.map((c, i) => draw(c, `c${i}`))}
      {t >= DIVE_P + 0.6 && t < S("b_goalie") && <g transform={`translate(${650 + 60},${WATER + 30 + (FLOOR - 120 - WATER) * ease(pS, 1) - 130})`}><path d="M0 0 v-90" stroke="#ffd23f" strokeWidth={14} strokeLinecap="round" /><path d="M-8 -90 h22" stroke="#ffd23f" strokeWidth={14} strokeLinecap="round" /></g>}
      <Splash x={cupX} age={t - DROP - 0.25} />
      <Splash x={600} age={t - DIVE_P - 0.4} big={0.8} />
      <Splash x={650} age={t - DIVE_B - 0.2} big={1.3} />
      <Splash x={660} age={t - DIVE_B - 1.15} big={0.9} />
      <Portal x={560} y={WATER - 40} t={t} w={170} k={t >= ZAPT - 0.1 && t < TOUT ? clamp((t - ZAPT + 0.1) / 0.3) : 0} />
    </g>,
    over: <g>
      <ChapterTitle age={t - 0.25} dur={1.2} big="'90s" small="PITTSBURGH" st="anime" />
      {/* VHS OSD */}
      {!(t >= E("h_float") + 0.2 && t < S("z_rock")) && <g>
      <text x={70} y={300} fontFamily="monospace" fontWeight={700} fontSize={44} fill="#fff" stroke="#000" strokeWidth={3} paintOrder="stroke">{t >= S("h_new") ? "▶▶ FF" : "PLAY ▶"}</text>
      <text x={70} y={352} fontFamily="monospace" fontWeight={700} fontSize={36} fill="#fff" stroke="#000" strokeWidth={3} paintOrder="stroke">{`SP 0:${String(Math.floor(t / 60)).padStart(2, "0")}:${String(Math.floor(t % 60)).padStart(2, "0")}`}</text></g>}
      {/* anime speed lines on the drop */}
      {t >= DROP && t < DROP + 0.9 && Array.from({ length: 30 }).map((_, i) => { const a = (i / 30) * Math.PI * 2; return <path key={i} d={`M${540 + Math.cos(a) * 380} ${1000 + Math.sin(a) * 380} L${540 + Math.cos(a) * 1300} ${1000 + Math.sin(a) * 1300}`} stroke="#fff" strokeWidth={6 + rnd(i) * 8} opacity={0.7} />; })}
      {t >= DROP + 0.25 && t < DROP + 1.3 && <Big x={760} y={760} text="SPLOOSH!" size={110} fill="#3ad7ff" rot={-6} sc={pop(t - DROP - 0.25)} />}
      {t >= S("p_sink") && t < E("p_sink") + 0.5 && <Big x={760} y={1180} text="GLUB!" size={100} fill="#fff" rot={6} sc={pop(t - S("p_sink"))} />}
      {t >= DIVE_B + 0.2 && t < DIVE_B + 1.1 && <Big x={600} y={760} text="KA-SPLASH!" size={110} fill="#ffd23f" rot={-5} sc={pop(t - DIVE_B - 0.2)} />}
      <ClubbyPhoto age={t >= S("c_snacks") + 0.3 && t < S("b_goalie") ? t - S("c_snacks") - 0.3 : -1} x={790} y={640} t={t} cap="C. Clubby, pool party" prop="ring" s={0.8} />
      <Zap age={t - ZAPT} x={560} y={900} />
    </g>,
  };
};

export const DEF5: PartDef = {
  id: "ep5", words: RAW as W[], audio: "ep/cup_ep5.mp3", music: "music_cup_ep5.mp3", end: END, chapter: 5, octoBefore: 5, octoAt: E("h_sank") + 0.3,
  style: "anime", build, tunnelIn: true, tunnelOut: TOUT, title: "LOST THE CUP · 6",
  quiz: { at: E("h_float") + 0.3, q: "DOES THE STANLEY CUP FLOAT?", dur: S("z_rock") - E("h_float") - 0.4 },
  cards: [{ from: E("h_sank") + 0.1, to: S("p_get") - 0.1, big: "IT SANK!", small: "team pool party · Pittsburgh · early '90s", src: "NHL.com", top: 400 }],
  sfx: [["sfx/vhs.wav", 0.1, 0.35], ["brand/rimshot.wav", E("z_rock") + 0.05, 0.35], ["sfx/splash.wav", DROP + 0.25, 0.6], ["sfx/chime.wav", E("h_sank") + 0.1, 0.4],
    ["brand/rimshot.wav", E("b_here") + 0.05, 0.35], ["sfx/splash.wav", DIVE_P + 0.4, 0.5], ["sfx/boing.wav", S("p_sink"), 0.35], ["sfx/shutter.mp3", S("c_snacks") + 0.3, 0.45],
    ["sfx/splash.wav", DIVE_B + 0.2, 0.7], ["sfx/splash.wav", DIVE_B + 1.15, 0.4], ["brand/impact.wav", ZAPT, 0.6], ["sfx/vhs.wav", S("h_new"), 0.3]],
};
export const CupEp5: React.FC = () => <CupPart def={DEF5} />;
