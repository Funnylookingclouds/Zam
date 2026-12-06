// Part 7 – back in the neon arena, NOW – the gang drops out of the portal, the Cup falls after them, Zam drifts and
// catches it, polish, recap tiles of all the Cup's misadventures, Pucky's "BEST. TROPHY. EVER!" slap → ZOING → the
// octopus catches it (8/8) → outro with all heads laughing + confetti.
import React from "react";
import RAW from "../../data/cup/ep7_words.json";
import { W } from "../heads_cupday";
import { Bokeh, NeonArena, SpinCup } from "../pilot_cup_styles";
import { Big, Cast, ChapterTitle, Ctx, CupPart, INK, Octo, PartDef, Portal, Snow, Sparkle, Who, camAt, clamp, ease, pop, remap, rnd } from "./kit";

const R = remap(RAW as W[]);
const S = (id: string) => R.PLACE[id];
const E = (id: string) => R.PLACE[id] + R.SRC[id][1] - R.SRC[id][0];
const wordT = (seg: string, re: RegExp, fb: number) => R.words.find((w) => w.segment === seg && re.test(w.word))?.start ?? fb;
const CUPFALL = E("a_where") + 0.3, CATCH = E("z_got") - 0.1;
const PLACE = S("z_dream") + 0.2;
const SLAP = E("p_best") + 0.1, LAND = SLAP + 1.0;
const OUT = E("x_octo") + 0.25;
const END = OUT + 3.3;
export const CUP_EP7_FRAMES = Math.round(END * 60);
const PX = 700, PY = 430;            // portal in the air
const OX = 690, OY = 1480;            // octopus spot
const TILES = [
  { at: wordT("h_kicked", /kick/, S("h_kicked") + 0.4), yr: "1905", label: "KICKED" },
  { at: wordT("h_kicked", /road/, S("h_kicked") + 1.2), yr: "1924", label: "LEFT ON A ROAD" },
  { at: wordT("h_kicked", /spell/, S("h_kicked") + 2.0), yr: "CARVE", label: "MISSPELLED" },
  { at: wordT("b_dunked", /dunk/, S("b_dunked") + 0.4), yr: "'90s", label: "DUNKED" },
];

const Tile: React.FC<{ i: number; age: number; t: number }> = ({ i, age, t }) => {
  if (age < 0) return null;
  const x = 160 + i * 240, T = TILES[i];
  const icon = [
    <path key="b" d="M-40 30 h70 v-30 h-25 v-50 h-45 Z" fill="#6b4a2b" stroke={INK} strokeWidth={5} />,
    <g key="r"><circle r={42} fill="#1d1d26" stroke={INK} strokeWidth={5} /><circle r={16} fill="#c9ced6" /><text x={30} y={-30} fontFamily="Fredoka" fontWeight={700} fontSize={28} fill="#e63946">PSST</text></g>,
    <text key="s" y={14} textAnchor="middle" fontFamily="Liberation Mono, monospace" fontWeight={700} fontSize={40} fill="#3b4350">BQSTQN</text>,
    <g key="p"><path d="M-60 0 q15 -12 30 0 t30 0 t30 0 t30 0" stroke="#3ad7ff" strokeWidth={10} fill="none" /><path d="M-60 26 q15 -12 30 0 t30 0 t30 0 t30 0" stroke="#3ad7ff" strokeWidth={10} fill="none" /><text y={-26} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={30} fill="#fff">GLUB</text></g>,
  ][i];
  return <g transform={`translate(${x},450) rotate(${(i % 2 ? 4 : -4) + Math.sin(t * 3 + i) * 1.5}) scale(${pop(age, 2.6)})`}>
    <rect x={-110} y={-120} width={220} height={240} rx={18} fill="#1a0f3a" stroke="#3ad7ff" strokeWidth={7} />
    <text y={-78} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={34} fill="#ffd23f">{T.yr}</text>
    <g transform="translate(0,0)">{icon}</g>
    <text y={92} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={T.label.length > 9 ? 24 : 30} fill="#fff">{T.label}</text>
    {age > 0.25 && <g transform={`translate(70,-90) rotate(14) scale(${ease(clamp((age - 0.25) / 0.15), 2.4)})`}><circle r={30} fill="#e63946" stroke="#fff" strokeWidth={4} /><path d="M-13 0 l9 10 l17 -20" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" /></g>}
  </g>;
};

const Confetti: React.FC<{ age: number }> = ({ age }) => age < 0 ? null : <g>
  {Array.from({ length: 70 }).map((_, i) => { const x = rnd(i) * 1080 + Math.sin(age * 3 + i) * 40, y = -40 + ((age * (300 + rnd(i + 4) * 400) + rnd(i + 9) * 900) % 1960); return <rect key={i} x={x} y={y} width={18} height={30} rx={4} fill={["#ff3fa4", "#3ad7ff", "#ffd23f", "#7cdc5a", "#b26bff"][i % 5]} transform={`rotate(${age * 400 + i * 37} ${x + 9} ${y + 15})`} />; })}
</g>;

const build = ({ t, tq, draw }: Ctx) => {
  const outro = t >= OUT;
  // gang drops out of the portal
  const drop = (i: number) => ease(clamp((t - 0.25 - i * 0.14) / 0.4), 1.4);
  const at = (i: number, x: number, y: number) => ({ x: PX + (x - PX) * drop(i), y: PY + (y - PY) * drop(i), rot: (1 - drop(i)) * 360 });
  // Zam drift under the falling Cup
  const zk = clamp((t - CUPFALL) / (CATCH - CUPFALL));
  const zaway = clamp((t - PLACE - 0.45) / 0.5);
  const zx = (t < CUPFALL ? 960 : 960 - 260 * ease(zk, 0) + Math.sin(zk * Math.PI * 2) * 80) + 240 * ease(zaway, 0);
  // Cup
  let cupX = PX, cupY = -200, cupR = 0, cupS = 0.42, holder: "air" | "zam" | "ped" | "fly" | "octo" = "air";
  if (t >= CUPFALL && t < CATCH) { const k = clamp((t - CUPFALL) / (CATCH - CUPFALL)); cupX = PX + Math.sin(k * 8) * 30; cupY = PY + (1170 - PY) * k * k; cupR = k * 540; }
  else if (t >= CATCH && t < PLACE) { holder = "zam"; cupX = zx; cupY = 1180 + Math.sin(t * 9) * 4; cupR = Math.sin(t * 6) * 6; }
  else if (t >= PLACE && t < SLAP) { holder = "ped"; const k = clamp((t - PLACE) / 0.4); cupX = 700 + (540 - 700) * ease(k, 0); cupY = 1180 + (1245 - 1180) * k - Math.sin(k * Math.PI) * 80; }
  else if (t >= SLAP && t < LAND) { holder = "fly"; const k = (t - SLAP) / (LAND - SLAP); cupX = 540 + (OX - 540) * k; cupY = 1245 + (OY - 105 - 1245) * k - Math.sin(k * Math.PI) * 520; cupR = k * 900; }
  else if (t >= LAND) { holder = "octo"; cupX = OX; cupY = OY - 105 - Math.abs(Math.sin(t * 5)) * 20; cupR = Math.sin(t * 4) * 8; cupS = 0.34; }
  const shocked = t >= LAND && !outro;
  const ol = (i: number) => (outro ? Math.abs(Math.sin(t * 9 + i)) * 50 : 0);
  const pk = clamp((t - S("p_best") + 0.5) / 0.5);
  const cast: Cast[] = [
    { who: "helmy", ...at(0, 150, 1150), s: 0.62, mood: outro ? "laugh" : shocked ? "shock" : t >= S("h_kicked") - 0.3 && t < S("b_dunked") ? "talk" : "wow", hop: ol(0) },
    { who: "clubby", ...at(1, 940, 1150), s: 0.62, mood: outro ? "laugh" : shocked ? "shock" : "proud", flip: true, hop: ol(1) },
    { who: "biscuit", ...at(2, 360, 1190), s: 0.72, mood: outro ? "laugh" : shocked ? "shock" : t >= S("b_dunked") ? "smug" : "tired", hop: ol(2) },
    { who: "agenty", ...at(3, 230, 1420), s: 0.88, mood: outro ? "laugh" : shocked ? "shock" : t >= S("a_perfect") ? "smug" : t >= CATCH ? "sweat" : "angry", hop: ol(3) },
    { who: "pucky", ...(t < S("p_best") - 0.5 ? at(4, 760, 1170) : { x: 760 - 120 * ease(pk, 0), y: 1170 + 20 * ease(pk, 0), rot: pk < 1 ? 12 : 0 }), s: 0.8, mood: outro ? "laugh" : shocked ? "shock" : t >= S("p_best") ? "starry" : "wow", skate: pk > 0 && pk < 1, speed: pk > 0 && pk < 1 ? 1 : 0, hop: ol(4) + (t >= S("p_best") && t < SLAP ? Math.abs(Math.sin(t * 10)) * 25 : 0) },
  ];
  const zamMood = outro ? "laugh" : shocked ? "shock" : t >= S("z_dream") ? "proud" : t >= S("z_polish") ? "bliss" : t >= CATCH ? "laugh" : t >= CUPFALL ? "determined" : "dizzy";
  const keys: [number, number, number, number][] = [[0, 640, 1000, 1.0], [S("a_where") - 0.05, 260, 1300, 1.4], [CUPFALL, 700, 1000, 1.0], [CATCH - 0.05, 720, 1250, 1.3],
    [S("a_perfect") - 0.05, 260, 1300, 1.4], [S("z_dream") - 0.05, 640, 1250, 1.2], [S("h_kicked") - 0.1, 540, 960, 1.0], [S("p_best") - 0.05, 640, 1350, 1.3],
    [SLAP, 640, 1150, 1.0], [S("x_octo") - 0.05, 780, 1360, 1.4], [OUT, 540, 1150, 1.0]];
  return {
    scene: <g transform={camAt(t, keys, 0.2)}>
      <NeonArena t={tq} spot={t < CATCH ? zx : t >= LAND ? OX : t >= S("p_best") - 0.3 ? 640 : t >= S("a_perfect") - 0.2 && t < S("z_dream") ? 230 : zx} />
      <rect width={1080} height={920} fill="#05020f" opacity={0.3} />
      <rect x={430} y={1240} width={220} height={150} rx={14} fill="#3a2a6e" stroke={INK} strokeWidth={8} />
      <text x={540} y={1330} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={34} fill="#ffd23f">FINAL TONIGHT</text>
      <Portal x={PX} y={PY} t={t} w={200} k={t < CUPFALL + 0.6 ? 1 : clamp(1 - (t - CUPFALL - 0.6) / 0.3)} />
      {cast.map((c) => draw(c, c.who))}
      {draw({ who: "zam", x: zx, y: 1400, s: 1.0, mood: zamMood, rot: t >= CUPFALL && t < CATCH ? -14 + Math.sin(t * 8) * 8 : t >= S("z_polish") && t < S("a_perfect") ? Math.sin(t * 7) * 5 : 0, speed: t >= CUPFALL && t < CATCH ? 1 : 0, spray: t - CUPFALL - 0.3, hop: ol(5) }, "zam")}
      {/* octopus spot (in front) */}
      <g transform={`translate(${OX},${OY}) scale(${t >= LAND ? 0.8 + 1.4 * pop(t - LAND) : 0.8})`}><Octo t={tq} s={0.7} /></g>
      <g transform={`translate(${cupX},${cupY}) rotate(${cupR}) scale(${cupS})`}><SpinCup t={tq} spin={t * 5} /></g>
      {t >= S("z_polish") && t < S("a_perfect") + 0.6 && <Sparkle x={zx} y={1080} t={t} n={8} r={150} />}
      {holder === "octo" && <Sparkle x={OX} y={OY - 200} t={t} n={6} r={140} c="#ffd23f" />}
      <Snow x={zx + 80} y={1560} age={t - CUPFALL - 0.3} n={18} dir={1} />
      <Snow x={zx + 80} y={1560} age={t - CATCH} n={14} dir={1} />
      <Bokeh t={t} seed={5} c={["#ff3fa4", "#3ad7ff", "#ffd23f"]} />
    </g>,
    over: <g>
      <ChapterTitle age={t - 0.25} dur={1.1} big="NOW" small="FINAL NIGHT" st="arena" />
      {t >= CUPFALL && t < CATCH && <Big x={540} y={820} text="WHOOOA!" size={96} fill="#fff" rot={-6} sc={pop(t - CUPFALL)} />}
      {t >= CATCH && t < CATCH + 0.9 && <Big x={540} y={900} text="SKRRRT! GOT IT!" size={88} fill="#ffd23f" rot={4} sc={pop(t - CATCH)} />}
      {!outro && TILES.map((_, i) => <Tile key={i} i={i} age={t - TILES[i].at} t={t} />)}
      {t >= SLAP && t < SLAP + 0.9 && <Big x={540} y={880} text="ZOING!" size={150} fill="#3ad7ff" rot={-8} sc={pop(t - SLAP)} />}
      {t >= LAND && t < OUT && <Big x={540} y={700} text="8 / 8 🐙" size={110} fill="#ff3fa4" rot={-4} sc={pop(t - LAND)} />}
      {outro && <g>
        <Confetti age={t - OUT} />
        <rect width={1080} height={1920} fill="#05020f" opacity={0.25 * clamp((t - OUT) / 0.3)} />
        <g transform={`translate(540,600) rotate(-3) scale(${pop(t - OUT)})`}><rect x={-440} y={-110} width={880} height={200} rx={36} fill="#ff3fa4" stroke="#fff" strokeWidth={10} /><Big x={0} y={30} text="FOLLOW FOR MORE!" size={92} fill="#fff" sw={10} /></g>
        {t >= OUT + 1.4 && <g transform={`translate(540,860) rotate(2) scale(${pop(t - OUT - 1.4)})`}><rect x={-440} y={-100} width={880} height={190} rx={30} fill="#ffd23f" stroke={INK} strokeWidth={10} /><Big x={0} y={-10} text="DID YOU FIND" size={64} fill="#fff" sw={9} /><Big x={0} y={62} text="ALL 8 OCTOPUSES?" size={64} fill="#fff" sw={9} /></g>}
      </g>}
    </g>,
  };
};

export const DEF7: PartDef = {
  id: "ep7", words: RAW as W[], audio: "ep/cup_ep7.mp3", music: "music_cup_ep7.mp3", end: END, chapter: 7, octoBefore: 7, octoAt: LAND,
  style: "arena", build, tunnelIn: true, title: "LOST THE CUP · 8",
  noCaption: (t) => t >= OUT,
  musicVol: (t, sp) => (t >= OUT ? 0.85 : sp ? 0.4 : 0.75),
  sfx: [["brand/riser.wav", 0.0, 0.3], ["sfx/boing.wav", 0.5, 0.3], ["sfx/boing.wav", 0.8, 0.3], ["sfx/scrape.wav", CUPFALL + 0.2, 0.45], ["sfx/scrape.wav", CATCH - 0.1, 0.5],
    ["brand/ding.wav", CATCH, 0.45], ["sfx/chime.wav", S("z_polish") + 0.3, 0.4], ["brand/rimshot.wav", E("z_dream") + 0.05, 0.3],
    ...TILES.map((x) => ["brand/boing.wav", x.at, 0.35] as [string, number, number]), ["brand/rimshot.wav", E("b_dunked") + 0.05, 0.35],
    ["brand/boing.wav", SLAP, 0.55], ["brand/impact.wav", LAND, 0.45], ["sfx/crowd.wav", OUT, 0.5, 180]],
};
export const CupEp7: React.FC = () => <CupPart def={DEF7} />;
