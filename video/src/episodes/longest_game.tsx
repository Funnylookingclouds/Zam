// "The Game That Never Ended" – ~38 s, Night Arena. Longest NHL game ever: Detroit 1, Montreal Maroons 0,
// March 24–25 1936, decided by Mud Bruneteau at 16:30 of the 6th overtime (176:30 of hockey), ended ~2:25 a.m. (NHL.com).
// Retention design: shock-fact hook at 0.0 s (clock slams 2:25 AM, Zam asleep) · open loop (GUESS THE FINAL SCORE,
// answered at the end) · OT progress meter P1→OT6 · accelerating OT montage then dead silence before the goal ·
// one big running gag (Zam's resurfacing gets sleepier until he drives in circles asleep) · loop ending ("Did I miss
// anything?" = back to the opening image).
import React from "react";
import RAW from "../data/longest_game_words.json";
import { W } from "./heads_cupday";
import { Bokeh, NeonArena } from "./pilot_cup_styles";
import { Big, Cast, ChapterTitle, Ctx, CupPart, INK, Octo, PartDef, Snow, Sparkle, camAt, clamp, ease, pop, remap, rnd } from "./cup/kit";

const SHIFT = { p_morning: 0.3, h_tied: 3.0, z_ice1: 0.6, z_ice2: 0.4, a_score: 0.2, z_ice3: 0.3, h_sixth: 1.6, p_goal: 1.0, h_mud: 0.6, b_one: 0.5, z_miss: 0.8 };
const R = remap(RAW as W[], SHIFT);
const S = (id: string) => R.PLACE[id];
const E = (id: string) => R.PLACE[id] + R.SRC[id][1] - R.SRC[id][0];
const wordT = (seg: string, re: RegExp) => R.words.find((w) => w.segment === seg && re.test(w.word))?.start ?? S(seg);
const FLASH = E("p_morning") + 0.05;         // flash-forward ends → back to 1936
const OT1 = S("h_tied") + 1.3, OT2 = S("h_two"), OT3 = wordT("h_two", /three/), OT4 = S("a_score"), OT5 = wordT("a_score", /five/), OT6 = S("h_sixth");
const GOAL = S("p_goal") - 0.05;
const SLEEP = S("z_ice3") + 0.6;
const WAKE = S("z_miss") - 0.1;
const OUT = E("z_miss") + 0.5;
const END = OUT + 3.0;
export const LONGEST_GAME_FRAMES = Math.round(END * 60);
const otIdx = (t: number) => (t < OT1 ? 2 : t < OT2 ? 3 : t < OT3 ? 4 : t < OT4 ? 5 : t < OT5 ? 6 : t < OT6 ? 7 : 8);

const Confetti: React.FC<{ age: number }> = ({ age }) => age < 0 ? null : <g>
  {Array.from({ length: 70 }).map((_, i) => { const x = rnd(i) * 1080 + Math.sin(age * 3 + i) * 40, y = -40 + ((age * (300 + rnd(i + 4) * 400) + rnd(i + 9) * 900) % 1960); return <rect key={i} x={x} y={y} width={18} height={30} rx={4} fill={["#ff3fa4", "#3ad7ff", "#ffd23f", "#7cdc5a", "#b26bff"][i % 5]} transform={`rotate(${age * 400 + i * 37} ${x + 9} ${y + 15})`} />; })}
</g>;

/** jumbotron: analog clock + scoreboard */
const Jumbo: React.FC<{ t: number; tq: number; clockH: number; score: string; final: boolean }> = ({ t, tq, clockH, score, final }) => {
  const mA = (clockH % 1) * 360, hA = (clockH / 12) * 360;
  return <g transform={`translate(540,${430 + Math.sin(t * 1.2) * 6})`}>
    <path d="M-300 -260 V-150 M300 -260 V-150" stroke="#2a2a3a" strokeWidth={10} />
    <rect x={-420} y={-150} width={840} height={300} rx={26} fill="#120a2e" stroke="#3ad7ff" strokeWidth={8} />
    {Array.from({ length: 22 }).map((_, i) => <circle key={i} cx={-400 + i * 38} cy={-134} r={6} fill={(i + Math.floor(t * 6)) % 3 ? "#3ad7ff" : "#ff3fa4"} />)}
    {/* clock */}
    <g transform="translate(-250,10)">
      <circle r={105} fill="#fff" stroke={INK} strokeWidth={8} />
      {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M${Math.sin(i * 0.5236) * 84} ${-Math.cos(i * 0.5236) * 84} L${Math.sin(i * 0.5236) * 96} ${-Math.cos(i * 0.5236) * 96}`} stroke={INK} strokeWidth={6} />)}
      <path d={`M0 0 L${Math.sin((hA * Math.PI) / 180) * 55} ${-Math.cos((hA * Math.PI) / 180) * 55}`} stroke={INK} strokeWidth={12} strokeLinecap="round" />
      <path d={`M0 0 L${Math.sin((mA * Math.PI) / 180) * 82} ${-Math.cos((mA * Math.PI) / 180) * 82}`} stroke="#e63946" strokeWidth={7} strokeLinecap="round" />
      <circle r={9} fill={INK} />
    </g>
    {/* score */}
    <text x={110} y={-40} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={44} fill="#9fdcff" letterSpacing={4}>{final ? "FINAL" : "DET  ·  MTL"}</text>
    <text x={110} y={90} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={final ? 150 : 130} fill={final ? "#ffd23f" : "#fff"} stroke={INK} strokeWidth={8} paintOrder="stroke" transform={final ? `translate(110,40) scale(${1 + 0.06 * Math.sin(t * 10)}) translate(-110,-40)` : undefined}>{score}</text>
    <g transform="translate(395,128)"><Octo t={tq} s={0.22} /></g>
  </g>;
};
/** net + red goal lamp */
const Net: React.FC<{ x: number; y: number; lamp: boolean; t: number }> = ({ x, y, lamp, t }) => <g transform={`translate(${x},${y})`}>
  <path d="M-110 0 V-130 H110 V0" fill="none" stroke="#e63946" strokeWidth={12} />
  {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M${-100 + i * 25} -125 L${-80 + i * 20} -10`} stroke="#fff" strokeWidth={3} opacity={0.6} />)}
  {Array.from({ length: 5 }).map((_, i) => <path key={`h${i}`} d={`M-104 ${-110 + i * 24} H104`} stroke="#fff" strokeWidth={3} opacity={0.5} />)}
  <g transform="translate(0,-170)"><rect x={-22} y={-10} width={44} height={30} fill="#333" stroke={INK} strokeWidth={4} /><ellipse cy={-14} rx={30} ry={26} fill={lamp && Math.floor(t * 8) % 2 === 0 ? "#ff2a2a" : "#6a1a1a"} stroke={INK} strokeWidth={5} />
    {lamp && <circle cy={-14} r={90} fill="#ff2a2a" opacity={0.25} />}</g>
</g>;

const build = ({ t, tq, draw }: Ctx) => {
  const flash = t < FLASH;
  const outro = t >= OUT;
  // wall clock: 2:25 in the flash-forward; in 1936 it starts at 8:30 and spins faster each OT, landing on 2:25 at the goal
  const prog = clamp((t - FLASH) / (GOAL - FLASH));
  const clockH = flash || t >= GOAL ? 2 + 25 / 60 : 8.5 + (12 + 2 + 25 / 60 - 8.5) * Math.pow(prog, 1.6);
  const lamp = t >= GOAL && t < GOAL + 2.6;
  const final = t >= S("b_one") + 0.3;
  // ---- Zam: the running gag ----
  let zx = 640, zy = 1470, zRot = 0, zMood: Cast["mood"] = "sleep", zSpeed = 0, zFlip = false, zSpray = -1;
  if (!flash) {
    zMood = "talk"; zx = 150; zy = 1470;
    if (t >= S("z_ice1") - 0.4 && t < S("h_two")) { const k = clamp((t - S("z_ice1") + 0.4) / 1.3); zx = -150 + 1250 * ease(k, 0); zMood = "laugh"; zSpeed = k < 1 ? 1 : 0; zRot = k < 1 ? -10 : 0; zSpray = t - S("z_ice1") + 0.1; }
    else if (t >= S("h_two") && t < S("z_ice2") - 0.3) { zx = 1250; }
    else if (t >= S("z_ice2") - 0.3 && t < S("a_score")) { const k = clamp((t - S("z_ice2") + 0.3) / 2.2); zx = 1200 - 1300 * k; zFlip = true; zMood = "tired"; zRot = Math.sin(t * 3) * 4; }
    else if (t >= S("a_score") && t < S("z_ice3") - 0.3) { zx = -150; }
    else if (t >= S("z_ice3") - 0.3) {
      const k = clamp((t - S("z_ice3") + 0.3) / 0.8);
      const a = (t - SLEEP) * 1.6;
      if (t < SLEEP) { zx = -150 + 690 * ease(k, 0) ; zy = 1470; zMood = "tired"; }
      else { zx = 540 + Math.sin(a) * 330; zy = 1440 + Math.cos(a) * 60; zFlip = Math.cos(a) < 0; zMood = t >= WAKE && t < OUT ? "shock" : outro ? "laugh" : "sleep"; zRot = Math.cos(a) * 6; }
    }
  }
  const zzz = (flash || (t >= SLEEP && t < WAKE)) && Array.from({ length: 3 }).map((_, i) => { const a = (t * 0.7 + i / 3) % 1; return <text key={i} x={zx + 60 + a * 90} y={zy - 220 - a * 160} fontFamily="Fredoka" fontWeight={700} fontSize={40 + a * 30} fill="#fff" stroke={INK} strokeWidth={6} paintOrder="stroke" opacity={1 - a}>Z</text>; });
  const shine = !flash && t >= S("z_ice1") - 0.2 && t < S("z_ice2");
  // ---- cast ----
  const cast: Cast[] = [];
  const pMood = outro ? "laugh" : t >= GOAL ? "starry" : t >= OT6 ? "scared" : t >= OT4 ? "tired" : flash ? "shock" : "wow";
  cast.push({ who: "pucky", x: 250, y: 1250, s: 0.85, mood: pMood, hop: t >= GOAL && t < GOAL + 1.2 ? Math.abs(Math.sin(t * 10)) * 80 : outro ? Math.abs(Math.sin(t * 9)) * 60 : 0 });
  if (!flash) {
    cast.push({ who: "helmy", x: 120, y: 1060, s: 0.6, mood: outro ? "laugh" : t >= S("h_mud") ? "laugh" : t >= OT6 ? "sweat" : "talk", hop: outro ? Math.abs(Math.sin(t * 9 + 1)) * 50 : 0 });
    cast.push({ who: "agenty", x: 960, y: 1060, s: 0.6, mood: outro ? "laugh" : t >= GOAL ? "starry" : t >= OT4 ? "angry" : "smug", flip: true, hop: (t >= S("a_score") && t < E("a_score") ? Math.abs(Math.sin(t * 12)) * 40 : 0) + (outro ? Math.abs(Math.sin(t * 9 + 2)) * 50 : 0) });
    cast.push({ who: "biscuit", x: 560, y: 1060, s: 0.6, mood: outro ? "laugh" : t >= S("b_one") ? "smug" : t >= OT5 ? "sleep" : "tired", hop: outro ? Math.abs(Math.sin(t * 9 + 3)) * 50 : 0 });
  }
  // goal puck streak
  const gk = clamp((t - GOAL + 0.35) / 0.35);
  const keys: [number, number, number, number][] = [[0, 540, 1150, 1.0], [0.9, 600, 1350, 1.35], [FLASH, 540, 1000, 1.0], [S("h_tied") - 0.05, 540, 1150, 1.0],
    [S("z_ice1") - 0.4, 540, 1300, 1.15], [S("h_two") - 0.05, 540, 800, 1.2], [S("z_ice2") - 0.3, 600, 1350, 1.3], [S("a_score") - 0.05, 900, 1150, 1.5],
    [S("z_ice3") - 0.3, 540, 1350, 1.15], [S("h_sixth") - 0.05, 300, 1250, 1.3], [GOAL - 0.4, 820, 1300, 1.25], [S("h_mud") - 0.05, 540, 1150, 1.0],
    [S("b_one") - 0.05, 540, 800, 1.15], [WAKE, 540, 1350, 1.2], [OUT, 540, 1150, 1.0]];
  let cam = camAt(t, keys, 0.2);
  // slow push-in during the silence before the goal
  if (t >= S("h_sixth") && t < GOAL - 0.4) { const k = (t - S("h_sixth")) / (GOAL - 0.4 - S("h_sixth")); const z = 1.3 + 0.35 * k; const cx = Math.min(Math.max(300, 540 / z), 1080 - 540 / z), cy = Math.min(Math.max(1250, 960 / z), 1920 - 960 / z); cam = `translate(${540 - cx * z},${960 - cy * z}) scale(${z})`; }
  return {
    scene: <g transform={cam}>
      <NeonArena t={tq} spot={t >= GOAL - 0.4 && t < S("h_mud") ? 820 : t >= S("a_score") - 0.1 && t < E("a_score") ? 960 : flash || t >= SLEEP ? zx : 250} />
      <rect width={1080} height={1920} fill="#05020f" opacity={t >= S("h_sixth") && t < GOAL ? 0.45 : flash ? 0.25 : 0} />
      <Jumbo t={t} tq={tq} clockH={clockH} score={t >= S("b_one") + 0.3 ? "1 – 0" : "0 – 0"} final={final} />
      <Net x={850} y={1360} lamp={lamp} t={t} />
      {shine && <path d={`M-100 1560 H${zx - 80}`} stroke="#bff1ff" strokeWidth={60} opacity={0.35} strokeLinecap="round" />}
      {cast.map((c) => draw(c, c.who))}
      {gk > 0 && gk < 1 && <g><ellipse cx={300 + 560 * gk} cy={1300 + 30 * gk} rx={26} ry={12} fill="#111" /><path d={`M${300 + 560 * gk - 30} ${1300 + 30 * gk} h-200`} stroke="#fff" strokeWidth={10} opacity={0.8} /></g>}
      {t >= GOAL && t < S("h_mud") && <ellipse cx={880} cy={1310} rx={26} ry={12} fill="#111" />}
      {draw({ who: "zam", x: zx, y: zy, s: 0.95, mood: zMood, flip: zFlip, rot: zRot, speed: zSpeed }, "zam")}
      {zSpray >= 0 && <Snow x={zx - 120} y={1580} age={zSpray % 0.9} n={16} dir={-1} />}
      {zzz}
      <g transform="translate(100,1720)"><Octo t={tq} s={0.3} /></g>
      {lamp && <Sparkle x={850} y={1150} t={t} n={8} r={200} c="#ffd23f" />}
      <Bokeh t={t} seed={7} c={["#ff3fa4", "#3ad7ff", "#ffd23f"]} />
    </g>,
    over: <g>
      {t < 1.0 && <Big x={540} y={760} text="2:25 AM?!" size={130} fill="#ffd23f" rot={-5} sc={pop(t - 0.05)} />}
      <ChapterTitle age={t - FLASH} dur={1.1} big="1936" small="PLAYOFFS" st="arena" />
      {t >= OT1 && t < OT1 + 0.9 && <Big x={540} y={820} text="OVERTIME!" size={120} fill="#ff3fa4" rot={-5} sc={pop(t - OT1)} />}
      {[OT2, OT3, OT4, OT5].map((o, i) => t >= o && t < o + 0.7 ? <Big key={i} x={540} y={820} text={`OT ${i + 2}!`} size={130 + i * 14} fill={["#3ad7ff", "#7cdc5a", "#ff9a3c", "#ff3fa4"][i]} rot={i % 2 ? 6 : -6} sc={pop(t - o)} /> : null)}
      {t >= OT6 + 0.2 && t < GOAL && <text x={540} y={820} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={64} fill="#fff" opacity={0.85} letterSpacing={8}>OT 6 …</text>}
      {t >= GOAL && t < GOAL + 1.3 && <Big x={540} y={860} text="GOAL!!!" size={190} fill="#ffd23f" rot={-6} sc={pop(t - GOAL, 3)} />}
      {/* MUD splat on the lens */}
      {t >= wordT("h_mud", /mud/) && t < S("b_one") - 0.1 && <g opacity={clamp(1 - (t - S("b_one") + 0.6) / 0.5)} transform={`translate(540,1000) scale(${pop(t - wordT("h_mud", /mud/), 2.6)})`}>
        <path d="M-260 -40 Q-300 -170 -150 -190 Q-60 -300 60 -210 Q220 -260 250 -110 Q360 -20 240 80 Q260 230 90 200 Q-20 300 -130 200 Q-300 220 -270 80 Q-360 20 -260 -40 Z" fill="#6b4a2b" stroke={INK} strokeWidth={10} />
        {[[-320, -200], [330, -180], [-300, 260], [320, 230]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={30 - i * 4} fill="#6b4a2b" stroke={INK} strokeWidth={6} />)}
        <Big x={0} y={40} text="MUD!" size={150} fill="#ffd23f" rot={-6} />
      </g>}
      {outro && <g>
        <Confetti age={t - OUT} />
        <rect width={1080} height={1920} fill="#05020f" opacity={0.25 * clamp((t - OUT) / 0.3)} />
        <g transform={`translate(540,640) rotate(-3) scale(${pop(t - OUT)})`}><rect x={-440} y={-110} width={880} height={200} rx={36} fill="#ff3fa4" stroke="#fff" strokeWidth={10} /><Big x={0} y={30} text="FOLLOW FOR MORE!" size={92} fill="#fff" sw={10} /></g>
        {t >= OUT + 1.3 && <g transform={`translate(540,880) rotate(2) scale(${pop(t - OUT - 1.3)})`}><rect x={-440} y={-80} width={880} height={150} rx={30} fill="#ffd23f" stroke={INK} strokeWidth={10} /><Big x={0} y={22} text="DID YOU FIND THE 🐙?" size={70} fill="#fff" sw={9} /></g>}
      </g>}
    </g>,
  };
};

export const DEF_LONGEST: PartDef = {
  id: "longest", words: RAW as W[], shift: SHIFT, audio: "ep/longest_game.mp3", music: "music_longest_game.mp3", end: END, chapter: 2, octoBefore: 0, octoAt: 999,
  style: "arena", build, title: "LONGEST GAME EVER", octoTotal: 0,
  meter: ["P1", "P2", "P3", "OT1", "OT2", "OT3", "OT4", "OT5", "OT6"], meterAt: (t) => (t < FLASH ? 8 : otIdx(t)),
  quiz: { at: E("h_when") + 0.25, q: "GUESS THE FINAL SCORE!", dur: S("h_tied") - E("h_when") - 0.35 },
  cards: [
    { from: S("h_when") + 0.4, to: E("h_when") + 0.15, big: "PLAYOFFS · MARCH 24, 1936", small: "Detroit Red Wings vs Montreal Maroons", src: "NHL.com", top: 560 },
    { from: E("h_mud") + 0.1, to: S("b_one") + 1.0, big: "MUD BRUNETEAU", small: "goal at 16:30 of the 6th overtime", src: "NHL.com", top: 640 },
    { from: S("b_one") + 1.1, to: OUT - 0.05, big: "176:30 OF HOCKEY", small: "longest NHL game ever · ended 2:25 a.m.", src: "NHL.com", top: 600 },
  ],
  noCaption: (t) => t >= OUT,
  musicVol: (t, sp) => (t >= S("h_sixth") - 0.2 && t < GOAL ? 0 : t >= OUT ? 0.85 : t >= GOAL && t < GOAL + 1.5 ? 0.9 : sp ? 0.35 : 0.7),
  sfx: [
    ["brand/impact.wav", 0.05, 0.6], ["sfx/beep.mp3", 0.1, 0.2],
    ["sfx/scratch.wav", FLASH - 0.05, 0.4], ["sfx/horn.wav", OT1, 0.45],
    ["sfx/scrape.wav", S("z_ice1") - 0.3, 0.5], ["brand/boing.wav", OT2, 0.3], ["brand/boing.wav", OT3, 0.3], ["brand/boing.wav", OT4, 0.35], ["brand/boing.wav", OT5, 0.4],
    ["sfx/scrape.wav", S("z_ice2") - 0.2, 0.25], ["brand/rimshot.wav", E("z_ice3") + 0.1, 0.35],
    ["sfx/horn.wav", GOAL, 0.7], ["brand/impact.wav", GOAL, 0.7], ["sfx/crowd.wav", GOAL + 0.1, 0.6, 180],
    ["sfx/splash.wav", wordT("h_mud", /mud/), 0.5], ["sfx/chime.wav", S("b_one") + 0.3, 0.45], ["brand/rimshot.wav", E("z_miss") + 0.05, 0.45], ["sfx/crowd.wav", OUT, 0.45, 160],
  ],
};
export const LongestGame: React.FC = () => <CupPart def={DEF_LONGEST} />;
