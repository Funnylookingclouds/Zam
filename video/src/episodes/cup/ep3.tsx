// Part 3 – Montreal, 1924 – comic-page style (panels, Ben-Day dots, paper on a table; camera travels between panels).
// Fact: Canadiens players fixing a flat tire left the Cup by the road and drove off; it was still there (NHL.com).
import React from "react";
import RAW from "../../data/cup/ep3_words.json";
import { Cup, W } from "../heads_cupday";
import { Mood } from "../../mascots/Gang";
import { Big, ChapterTitle, ClubbyPhoto, Ctx, CupPart, INK, Octo, PartDef, Portal, Who, Zap, camAt, clamp, ease, pop, remap, rnd } from "./kit";
import { Burst } from "../pilot_cup_styles";

const R = remap(RAW as W[]);
const S = (id: string) => R.PLACE[id];
const E = (id: string) => R.PLACE[id] + R.SRC[id][1] - R.SRC[id][0];
const FLAT = S("b_flat") - 1.0, OUT = S("h_spare") + 0.6, LEAVE = E("z_nope") + 0.05, BACK = S("h_back") + 0.2;
const ZAPT = E("z_slow") + 0.15;
const TOUT = E("p_nooo") + 0.35;
const END = TOUT + 0.6;
export const CUP_EP3_FRAMES = Math.round(END * 60);

// who talks in panel B / who reacts in panel C
const BEATS: [string, Who, Mood, Who, Mood][] = [
  ["p_car", "pucky", "laugh", "biscuit", "smug"], ["b_flat", "biscuit", "tired", "pucky", "shock"], ["h_spare", "helmy", "talk", "zam", "wow"],
  ["z_nope", "zam", "laugh", "helmy", "shock"], ["h_left", "helmy", "shock", "agenty", "shock"], ["a_zero", "agenty", "angry", "helmy", "sweat"],
  ["c_tire", "clubby", "proud", "biscuit", "grumpy"], ["b_stick", "biscuit", "smug", "clubby", "sad"], ["h_back", "helmy", "starry", "zam", "love"],
  ["z_slow", "zam", "determined", "pucky", "wow"], ["p_nooo", "pucky", "shock", "zam", "dizzy"],
];
const PA: [number, number, number] = [540, 520, 1.45];
const PB: [number, number, number] = [320, 1130, 1.6];
const PC: [number, number, number] = [790, 1130, 1.6];
const PALL: [number, number, number] = [540, 900, 1.0];

const build = ({ t, tq, ffr, draw }: Ctx) => {
  const bi = BEATS.reduce((k, b, i) => (t >= S(b[0]) - 0.35 ? i : k), 0);
  const [, sp, spm, re, rem] = BEATS[bi];
  // car x
  let carX = -500 + 1040 * ease(clamp(t / 1.6), 0);
  if (t >= LEAVE) carX = 540 + 1100 * ease(clamp((t - LEAVE) / 1.2), 0);
  if (t >= BACK) carX = 1640 - 1100 * ease(clamp((t - BACK) / 1.0), 0);
  const moving = t < 1.6 || (t >= LEAVE && t < LEAVE + 1.2) || (t >= BACK && t < BACK + 1.0);
  const flat = t >= FLAT && !(t >= BACK);
  const cupOnCurb = t >= OUT;
  const zapped = t >= ZAPT;
  const tip = clamp((t - S("z_slow")) / (ZAPT - S("z_slow")));
  // camera: action beats → panel A, dialogue → B (speaker) with C reaction peeks
  const keys: [number, number, number, number][] = [[0, ...PALL], [0.9, ...PA], [S("p_car") + 0.4, ...PB], [FLAT - 0.05, ...PA], [S("b_flat") + 0.05, ...PB], [S("h_spare") - 0.05, ...PA], [S("h_spare") + 1.4, ...PB],
    [E("h_spare") + 0.25, ...PALL], [S("z_nope") - 0.05, ...PB], [LEAVE, ...PA], [S("h_left") + 0.4, ...PB], [S("a_zero") - 0.05, ...PB], [E("a_zero") - 0.4, ...PC],
    [S("c_tire") - 0.05, ...PB], [S("b_stick") - 0.05, ...PB], [E("b_stick") - 0.3, ...PC], [S("h_back") - 0.05, ...PA], [S("h_back") + 1.4, ...PB], [S("z_slow") - 0.05, ...PA], [ZAPT + 0.3, ...PALL], [S("p_nooo") - 0.05, ...PB]];
  return {
    scene: <g transform={camAt(t, keys, 0.22)}>
      <defs>
        <pattern id="bdB3" width={16} height={16} patternUnits="userSpaceOnUse"><circle cx={8} cy={8} r={4} fill="#1f4fbf" opacity={0.35} /></pattern>
        <pattern id="bdR3" width={18} height={18} patternUnits="userSpaceOnUse"><circle cx={9} cy={9} r={5} fill="#e63946" opacity={0.4} /></pattern>
        <pattern id="bdY3" width={18} height={18} patternUnits="userSpaceOnUse"><circle cx={9} cy={9} r={5} fill="#f5b700" opacity={0.4} /></pattern>
        <clipPath id="pA3"><rect x={60} y={240} width={960} height={540} /></clipPath>
        <clipPath id="pB3"><rect x={60} y={810} width={500} height={660} /></clipPath>
        <clipPath id="pC3"><rect x={590} y={810} width={430} height={660} /></clipPath>
      </defs>
      <rect width={1080} height={1920} fill="#fff8e7" />
      {/* ---- panel A: the street ---- */}
      <g clipPath="url(#pA3)">
        <rect x={60} y={240} width={960} height={540} fill="#24326b" />
        {Array.from({ length: 26 }).map((_, i) => <circle key={i} cx={70 + rnd(i) * 940} cy={250 + ((rnd(i + 5) * 380 + tq * 80) % 380)} r={4 + rnd(i) * 4} fill="#fff" />)}
        {[[90, 380, 160, 300], [270, 330, 140, 350], [430, 400, 200, 280], [660, 350, 150, 330], [830, 390, 170, 290]].map(([x, y, w, h], i) => <g key={i}><rect x={x} y={y} width={w} height={h} fill="#3a4a8a" stroke={INK} strokeWidth={6} />{[0, 1, 2, 3].map((k) => <rect key={k} x={x + 20 + (k % 2) * (w / 2)} y={y + 30 + Math.floor(k / 2) * 80} width={30} height={44} fill="#ffd23f" stroke={INK} strokeWidth={4} />)}</g>)}
        <rect x={60} y={640} width={960} height={140} fill="#e9eef5" />
        <rect x={60} y={640} width={960} height={14} fill="#9fb0c8" />
        {moving && Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M${carX - 360 - i * 30} ${560 + i * 16} h-140`} stroke="#fff" strokeWidth={8} strokeLinecap="round" />)}
        <g transform={`translate(${carX},640) rotate(${flat ? -4 : moving ? Math.sin(t * 30) * 1 : 0})`}>
          <rect x={-300} y={-150} width={600} height={130} rx={30} fill="#2f6bd8" stroke={INK} strokeWidth={10} />
          <path d="M-200 -150 L-150 -260 H120 L170 -150 Z" fill="#2f6bd8" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
          <rect x={-140} y={-245} width={120} height={85} fill="#cfe9ff" stroke={INK} strokeWidth={7} /><rect x={0} y={-245} width={120} height={85} fill="#cfe9ff" stroke={INK} strokeWidth={7} />
          {(!cupOnCurb || t >= LEAVE) && [-90, 50].map((x, i) => <g key={i}><circle cx={x + 10} cy={-205} r={30} fill="#1d1d26" /><path d={`M${x - 20} -225 Q${x + 10} -250 ${x + 40} -225`} fill="#111" /></g>)}
          {!cupOnCurb && <g transform="translate(-30,-300) scale(0.32)"><Cup t={tq} /></g>}
          {[-190, 200].map((wx, i) => <g key={i} transform={`translate(${wx},${i === 1 && flat ? 20 : 0})`}><ellipse rx={i === 1 && flat ? 92 : 72} ry={i === 1 && flat ? 40 : 72} fill="#1d1d26" stroke={INK} strokeWidth={8} /><g transform={`rotate(${moving ? t * 900 : 0})`}><ellipse rx={28} ry={i === 1 && flat ? 14 : 28} fill="#c9ced6" /><path d="M-24 0 H24" stroke={INK} strokeWidth={5} /></g></g>)}
        </g>
        {/* tire-changing silhouettes */}
        {t >= OUT - 0.3 && t < LEAVE && [0, 1].map((i) => <g key={i} transform={`translate(${carX + 180 + i * 110},${600 - Math.abs(Math.sin(t * 7 + i)) * 10})`}><rect x={-26} y={-90} width={52} height={90} rx={20} fill="#1d1d26" /><circle cy={-110} r={24} fill="#1d1d26" /><path d="M-28 -118 Q0 -146 30 -120 L42 -116 Z" fill="#111" /></g>)}
        {cupOnCurb && !zapped && <g transform={`translate(${t >= S("z_slow") ? 240 : 240},700) scale(0.34)`}><Cup t={tq} /></g>}
        {t >= LEAVE + 1.2 && t < BACK && <text x={540} y={430} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={44} fill="#fff">chirp… chirp…</text>}
        {t >= S("z_slow") - 0.3 && <g>{draw({ who: "zam", x: 1100 - 760 * tip, y: 600, s: 0.55, mood: zapped ? "dizzy" : "determined", rot: Math.sin(t * 10) * 5, flip: true })}</g>}
        <Portal x={240} y={720} t={t} w={110} k={t >= ZAPT - 0.1 ? clamp((t - ZAPT + 0.1) / 0.3) : 0} />
      </g>
      <rect x={60} y={240} width={960} height={540} fill="none" stroke={INK} strokeWidth={10} />
      <rect x={80} y={258} width={430} height={70} fill="#fff8e7" stroke={INK} strokeWidth={6} />
      <text x={295} y={308} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={40} fill={INK}>MONTREAL, 1924…</text>
      {flat && t < FLAT + 1.4 && <g transform={`translate(800,380) scale(${pop(t - FLAT)})`}><Burst x={0} y={0} r={170} fill="#fff" rot={-6} /><Big x={0} y={22} text="PSSSHHH!" size={66} fill="#e63946" sw={8} rot={-6} /></g>}
      {t >= LEAVE && t < LEAVE + 1.4 && <Big x={760} y={420} text="PUTT-PUTT!" size={70} fill="#ffd23f" rot={-6} sc={pop(t - LEAVE)} />}
      {/* ---- panel B: speaker ---- */}
      <g clipPath="url(#pB3)">
        <rect x={60} y={810} width={500} height={660} fill={["#7cc8ff", "#ffd23f", "#ff9ec7"][bi % 3]} /><rect x={60} y={810} width={500} height={660} fill={`url(#${["bdB3", "bdR3", "bdY3"][bi % 3]})`} />
        {Array.from({ length: 18 }).map((_, i) => { const a = (i / 18) * Math.PI * 2; return <path key={i} d={`M${310 + Math.cos(a) * 200} ${1140 + Math.sin(a) * 200} L${310 + Math.cos(a) * 600} ${1140 + Math.sin(a) * 600}`} stroke="#fff" strokeWidth={6} opacity={0.5} />; })}
        {draw({ who: sp, x: 310, y: 1170, s: sp === "clubby" ? 0.9 : 1.0, mood: spm, hop: pop(t - S(BEATS[bi][0]) + 0.35) < 1 ? 30 : 0 }, "B")}
      </g>
      <rect x={60} y={810} width={500} height={660} fill="none" stroke={INK} strokeWidth={10} />
      {/* ---- panel C: reaction ---- */}
      <g clipPath="url(#pC3)">
        <rect x={590} y={810} width={430} height={660} fill="#1c2a5a" />
        {Array.from({ length: 16 }).map((_, i) => <circle key={i} cx={600 + rnd(i) * 410} cy={820 + ((rnd(i + 5) * 640 + tq * 90) % 640)} r={4 + rnd(i) * 4} fill="#fff" />)}
        <path d="M590 1360 Q805 1320 1020 1360 V1470 H590 Z" fill="#fff" stroke={INK} strokeWidth={6} />
        <g transform="translate(990,1340)"><Octo t={tq} s={0.3} /></g>
        {draw({ who: re, x: 805, y: 1170, s: re === "clubby" ? 0.75 : 0.85, mood: rem, flip: true }, "C")}
      </g>
      <rect x={590} y={810} width={430} height={660} fill="none" stroke={INK} strokeWidth={10} />
    </g>,
    over: <g>
      <ChapterTitle age={t - 0.25} dur={1.3} big="1924" small="MONTREAL" st="comic" />
      <ClubbyPhoto age={t >= S("c_tire") + 0.3 && t < S("b_stick") ? t - S("c_tire") - 0.3 : -1} x={790} y={1000} t={t} cap="C. Clubby, 1924" prop="jack" s={0.85} />
      <Zap age={t - ZAPT} x={300} y={800} />
    </g>,
  };
};

export const DEF3: PartDef = {
  id: "ep3", words: RAW as W[], audio: "ep/cup_ep3.mp3", music: "music_cup_ep3.mp3", end: END, chapter: 3, octoBefore: 3, octoAt: S("h_spare") + 0.5,
  style: "comic", build, tunnelIn: true, tunnelOut: TOUT, title: "LOST THE CUP · 4",
  quiz: { at: E("h_spare") + 0.3, q: "DID THEY REMEMBER THE CUP?", dur: S("z_nope") - E("h_spare") - 0.4 },
  cards: [{ from: S("h_left") + 0.3, to: S("c_tire") - 0.2, big: "LEFT BY THE ROAD!", small: "Montreal Canadiens · 1924 · flat tire", src: "NHL.com", top: 270 }],
  sfx: [["sfx/honk.wav", 0.4, 0.4], ["sfx/hiss.wav", FLAT, 0.6], ["brand/rimshot.wav", E("b_flat") + 0.05, 0.35], ["sfx/honk.wav", LEAVE, 0.4], ["sfx/crickets.wav", LEAVE + 1.2, 0.4, 120],
    ["sfx/shutter.mp3", S("c_tire") + 0.3, 0.45], ["brand/rimshot.wav", E("b_stick") + 0.05, 0.4], ["sfx/honk.wav", BACK, 0.35], ["sfx/chime.wav", E("h_back") - 0.3, 0.4],
    ["brand/impact.wav", ZAPT, 0.6], ["sfx/boing.wav", S("p_nooo"), 0.35]],
};
export const CupEp3: React.FC = () => <CupPart def={DEF3} />;
