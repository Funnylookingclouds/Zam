// Part 6 – 1995 → today – postcard + game-show style (airmail frame, stamps, light-bulb marquee, podiums, buzzer).
// Facts: since 1995 every player on the winning team gets a day with the Cup (NHL.com); the Keeper of the Cup from the
// Hockey Hall of Fame travels with it and handles it with white gloves (Hockey Hall of Fame).
import React from "react";
import RAW from "../../data/cup/ep6_words.json";
import { Cup, W } from "../heads_cupday";
import { Burst } from "../pilot_cup_styles";
import { Big, Cast, ChapterTitle, ClubbyPhoto, Ctx, CupPart, INK, Octo, PartDef, Sparkle, Who, camAt, clamp, ease, pop, remap, rnd } from "./kit";
import { Mood } from "../../mascots/Gang";

const R = remap(RAW as W[]);
const S = (id: string) => R.PLACE[id];
const E = (id: string) => R.PLACE[id] + R.SRC[id][1] - R.SRC[id][0];
const CARD0 = E("p_whole") + 0.1;                 // postcard montage start
const CARDS = ["THE LAKE", "THE MOUNTAINS", "GRANDMA'S", "THE BEACH"];
const CDUR = (S("a_safe") - 0.2 - CARD0) / CARDS.length;
const PULL = E("p_home") - 0.1;
const TOUT = PULL + 0.7;
const END = TOUT + 0.6;
export const CUP_EP6_FRAMES = Math.round(END * 60);

const Postcard: React.FC<{ i: number; age: number; t: number; tq: number }> = ({ i, age, t, tq }) => {
  if (age < 0) return null;
  const fly = ease(clamp(age / 0.25), 1.6);
  const scene = [
    <g key="l"><rect x={-300} y={-40} width={600} height={170} fill="#3a8fd8" /><path d="M-300 -40 L-150 -150 L0 -60 L150 -170 L300 -40 Z" fill="#6bbf59" stroke={INK} strokeWidth={5} /><path d={`M-120 60 h240 l-40 50 h-160 Z`} fill="#fff" stroke={INK} strokeWidth={6} transform={`translate(0,${Math.sin(t * 3) * 6})`} /><g transform={`translate(0,${-10 + Math.sin(t * 3) * 6}) scale(0.26)`}><Cup t={tq} /></g></g>,
    <g key="m"><rect x={-300} y={-170} width={600} height={300} fill="#bfe6ff" /><path d="M-300 130 L-100 -120 L0 0 L120 -160 L300 130 Z" fill="#8a96a8" stroke={INK} strokeWidth={6} /><path d="M80 -110 L120 -160 L160 -110 Z" fill="#fff" /><g transform="translate(120,-200) scale(0.22)"><Cup t={tq} /></g></g>,
    <g key="g"><rect x={-300} y={-170} width={600} height={300} fill="#ffd9e6" /><rect x={-170} y={20} width={340} height={110} rx={14} fill="#fff6e0" stroke={INK} strokeWidth={6} /><path d="M-170 50 q42 30 85 0 t85 0 t85 0 t85 0" stroke="#ff3fa4" strokeWidth={10} fill="none" />{[-110, 0, 110].map((x) => <g key={x}><rect x={x - 6} y={-20} width={12} height={40} fill="#3ad7ff" /><path d={`M${x} -40 q8 10 0 20 q-8 -10 0 -20`} fill="#ffd23f" /></g>)}<g transform="translate(0,-60) scale(0.24)"><Cup t={tq} /></g></g>,
    <g key="b"><rect x={-300} y={-170} width={600} height={170} fill="#ffd23f" /><circle cx={160} cy={-90} r={50} fill="#ff6b4a" /><rect x={-300} y={0} width={600} height={130} fill="#f5deb3" /><path d="M-300 0 q75 -20 150 0 t150 0 t150 0 t150 0" stroke="#3a8fd8" strokeWidth={14} fill="none" /><path d="M-160 60 l120 -120" stroke={INK} strokeWidth={8} /><path d="M-40 -60 q-60 -40 -130 20 Z" fill="#ff3fa4" stroke={INK} strokeWidth={5} /><g transform="translate(60,30) scale(0.24)"><Cup t={tq} /></g></g>,
  ][i];
  return <g transform={`translate(${540 + (1 - fly) * (i % 2 ? 900 : -900)},${660}) rotate(${(i % 2 ? 4 : -4) + (1 - fly) * 40})`}>
    <rect x={-330} y={-200} width={660} height={400} rx={10} fill="#fffdf5" stroke={INK} strokeWidth={8} />
    <clipPath id={`pc6${i}`}><rect x={-300} y={-170} width={600} height={300} /></clipPath>
    <g clipPath={`url(#pc6${i})`}>{scene}</g>
    <text x={-300} y={180} fontFamily="Georgia, serif" fontStyle="italic" fontSize={40} fill={INK}>{`Greetings from ${CARDS[i]}!`}</text>
    {age > 0.35 && <g transform={`translate(230,-130) rotate(-14) scale(${ease(clamp((age - 0.35) / 0.15), 2.4)})`}><circle r={62} fill="none" stroke="#c2185b" strokeWidth={7} /><text y={-6} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={22} fill="#c2185b">WISH YOU</text><text y={20} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={22} fill="#c2185b">WERE HERE</text></g>}
  </g>;
};

type Pod = [Who, Mood];
const build = ({ t, tq, draw }: Ctx) => {
  const pods: Pod[] = t < S("a_safe") - 0.3 ? [["helmy", t >= S("p_whole") ? "wow" : "talk"], ["pucky", t >= S("p_whole") ? "shock" : "laugh"], ["biscuit", "tired"]]
    : t < S("b_mess") - 0.3 ? [["agenty", t >= S("h_keeper") ? "smug" : "angry"], ["helmy", t >= S("h_keeper") ? "starry" : "sweat"], ["zam", t >= S("z_gloves") ? "laugh" : "wow"]]
    : t < S("h_hour") - 0.3 ? [["biscuit", t >= S("x_no") ? "laugh" : "grumpy"], ["clubby", t >= S("x_no") ? "sad" : "proud"], ["pucky", t >= S("x_no") ? "laugh" : "smug"]]
    : [["helmy", "shock"], ["pucky", "determined"], ["zam", t >= PULL ? "dizzy" : "wow"]];
  const allIn = t >= S("x_no") - 0.1 && t < S("h_hour") - 0.3;
  const pulled = clamp((t - PULL) / 0.2);
  const screen = t < CARD0 ? "day" : t < S("a_safe") - 0.2 ? "cards" : t < S("z_gloves") - 0.1 ? "keeper" : t < S("b_mess") - 0.2 ? "gloves" : t < S("x_no") - 0.1 ? "photo" : t < S("h_hour") - 0.3 ? "no" : "clock";
  const keys: [number, number, number, number][] = [[0, 540, 960, 1.0], [S("h_day") + 1.8, 540, 700, 1.3], [S("p_whole") - 0.05, 540, 1150, 1.45], [CARD0, 540, 760, 1.15],
    [S("a_safe") - 0.05, 220, 1150, 1.5], [S("h_keeper") - 0.05, 540, 760, 1.15], [S("z_gloves") - 0.05, 860, 1150, 1.45], [S("z_gloves") + 1.1, 540, 760, 1.15],
    [S("b_mess") - 0.05, 220, 1150, 1.5], [S("c_invent") - 0.05, 540, 1150, 1.4], [S("x_no") - 0.1, 540, 960, 1.0], [S("h_hour") - 0.05, 540, 760, 1.2], [S("p_home") - 0.05, 540, 1150, 1.4], [PULL + 0.15, 540, 1000, 1.0]];
  const bulbs = (x: number, y: number, w: number, h: number) => { const out: React.ReactNode[] = []; const n = Math.floor((w + h) * 2 / 46); for (let i = 0; i < n; i++) { let d = i * 46, px = x, py = y; if (d < w) px = x + d; else if ((d -= w) < h) { px = x + w; py = y + d; } else if ((d -= h) < w) { px = x + w - d; py = y + h; } else { d -= w; py = y + h - d; } out.push(<circle key={i} cx={px} cy={py} r={10} fill={(i + Math.floor(t * 8)) % 3 === 0 ? "#fff6a8" : "#ffb300"} stroke={INK} strokeWidth={3} />); } return out; };
  return {
    scene: <g transform={camAt(t, keys, 0.2)}>
      {/* stage */}
      <rect width={1080} height={1920} fill="#2a1260" />
      {Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M${i * 80 - 20} 240 L${i * 80 + 20} 1100`} stroke="#3a1c80" strokeWidth={40} />)}
      {[0, 1].map((i) => <path key={i} d={`M${i ? 1080 : 0} 240 L${i ? 760 + Math.sin(t * 2) * 120 : 320 + Math.sin(t * 2) * 120} 1500 L${i ? 960 + Math.sin(t * 2) * 120 : 120 + Math.sin(t * 2) * 120} 1500 Z`} fill="#fff6a8" opacity={0.12} />)}
      {/* big screen */}
      <rect x={130} y={400} width={820} height={540} rx={30} fill="#120838" stroke={INK} strokeWidth={10} />
      {bulbs(130, 400, 820, 540)}
      <clipPath id="scr6"><rect x={150} y={420} width={780} height={500} rx={20} /></clipPath>
      <g clipPath="url(#scr6)">
        <rect x={150} y={420} width={780} height={500} fill={screen === "no" ? (Math.floor(t * 6) % 2 ? "#e63946" : "#ff3fa4") : "#1d4fa8"} />
        {screen === "day" && <g><rect x={330} y={460} width={420} height={420} rx={20} fill="#fff" stroke={INK} strokeWidth={8} /><rect x={330} y={460} width={420} height={100} rx={20} fill="#e63946" /><text x={540} y={535} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={60} fill="#fff">YOUR DAY</text><text x={460} y={800} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={220} fill={INK}>1</text><g transform="translate(640,800) scale(0.34)"><Cup t={tq} /></g></g>}
        {screen === "cards" && <g><rect x={150} y={420} width={780} height={500} fill="#2d8fd5" />{Array.from({ length: 20 }).map((_, i) => <path key={i} d={`M${150 + i * 60} 420 l-60 500`} stroke="#fff" strokeWidth={12} opacity={0.15} />)}
          {CARDS.map((_, i) => <Postcard key={i} i={i} age={t - CARD0 - i * CDUR} t={t} tq={tq} />)}</g>}
        {screen === "keeper" && <g>
          <rect x={150} y={420} width={780} height={500} fill="#3d2a6e" />
          <g transform={`translate(540,${930 - Math.abs(Math.sin(t * 4)) * 6})`}>
            <rect x={-70} y={-330} width={140} height={330} rx={50} fill="#14102a" /><circle cy={-380} r={56} fill="#14102a" /><path d="M-60 -400 Q0 -450 60 -400 v10 h-120 Z" fill="#000" />
            <g transform="translate(0,-260) scale(0.36)"><Cup t={tq} /></g>
            {[-120, 120].map((gx) => <ellipse key={gx} cx={gx * 0.8} cy={-230} rx={40} ry={48} fill="#fff" stroke={INK} strokeWidth={6} />)}
          </g>
          <Sparkle x={540} y={690} t={t} n={6} r={180} />
        </g>}
        {screen === "gloves" && <g><rect x={150} y={420} width={780} height={500} fill="#3d2a6e" /><g transform="translate(540,800) scale(0.38)"><Cup t={tq} /></g>
          {[-130, 130].map((gx, i) => { const k = clamp((t - S("z_gloves") - 0.9 - i * 0.15) / 0.3); return <g key={gx} transform={`translate(${540 + gx * 0.7},${520 + k * 150}) rotate(${gx > 0 ? 15 : -15})`}><ellipse rx={70} ry={86} fill="#6b4a2b" stroke={INK} strokeWidth={8} />{[-40, -14, 12, 38].map((fx) => <rect key={fx} x={fx - 12} y={-150} width={24} height={80} rx={12} fill="#6b4a2b" stroke={INK} strokeWidth={6} />)}{[0, 1, 2].map((d) => <circle key={d} cx={-30 + d * 30} cy={100 + ((t * 120 + d * 40) % 120)} r={10} fill="#4a3018" />)}</g>; })}
          {t >= S("z_gloves") + 1.3 && Array.from({ length: 12 }).map((_, i) => <circle key={i} cx={540 + Math.cos(i * 0.52) * 160 * clamp((t - S("z_gloves") - 1.3) * 3)} cy={720 + Math.sin(i * 0.52) * 100 * clamp((t - S("z_gloves") - 1.3) * 3)} r={18} fill="#4a3018" />)}</g>}
        {screen === "photo" && <g><rect x={150} y={420} width={780} height={500} fill="#1d4fa8" /><text x={540} y={760} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={260} fill="#ffd23f" stroke={INK} strokeWidth={12} paintOrder="stroke" transform={`rotate(${Math.sin(t * 4) * 6} 540 670)`}>?</text></g>}
        {screen === "no" && <g><path d="M380 520 L700 840 M700 520 L380 840" stroke="#fff" strokeWidth={70} strokeLinecap="round" /></g>}
        {screen === "clock" && <g><circle cx={540} cy={670} r={210} fill="#fff" stroke={INK} strokeWidth={12} />{Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M${540 + Math.cos(i * 0.5236) * 180} ${670 + Math.sin(i * 0.5236) * 180} L${540 + Math.cos(i * 0.5236) * 200} ${670 + Math.sin(i * 0.5236) * 200}`} stroke={INK} strokeWidth={8} />)}
          <path d={`M540 670 L${540 + Math.sin(t * 6) * 170} ${670 - Math.cos(t * 6) * 170}`} stroke="#e63946" strokeWidth={10} strokeLinecap="round" /><path d={`M540 670 L${540 + Math.sin(t * 0.5) * 110} ${670 - Math.cos(t * 0.5) * 110}`} stroke={INK} strokeWidth={16} strokeLinecap="round" />
          <text x={540} y={600} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={50} fill="#e63946">1 HOUR!</text></g>}
      </g>
      {/* back row for the group "NO YOU DIDN'T!" */}
      {allIn && (["zam", "helmy", "agenty"] as Who[]).map((w, i) => draw({ who: w, x: 260 + i * 280, y: 1010, s: 0.55, mood: "laugh", hop: Math.abs(Math.sin(t * 9 + i)) * 30 }, `b${i}`))}
      {/* podiums */}
      {pods.map(([w, m], i) => draw({ who: w, x: 220 + i * 320, y: 1150, s: w === "clubby" ? 0.72 : 0.82, mood: m, flip: i === 2, hop: allIn ? Math.abs(Math.sin(t * 9 + i)) * 40 : 0 }, `p${i}`))}
      {pods.map(([w], i) => <g key={i} transform={`translate(${220 + i * 320},1250)`}>
        <path d="M-130 0 H130 L110 260 H-110 Z" fill={["#e63946", "#3ad7ff", "#ffd23f"][i]} stroke={INK} strokeWidth={8} />
        <rect x={-100} y={30} width={200} height={70} rx={12} fill="#120838" stroke={INK} strokeWidth={5} />
        <text y={80} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={42} fill="#fff6a8">{w.toUpperCase()}</text>
        {i === 1 && t >= S("p_home") - 0.3 && <g transform="translate(150,10)"><rect x={-20} y={-10} width={40} height={30} fill="#555" stroke={INK} strokeWidth={5} /><g transform={`rotate(${-35 + pulled * 70})`}><rect x={-8} y={-150} width={16} height={150} fill="#999" stroke={INK} strokeWidth={4} /><circle cy={-160} r={26} fill="#e63946" stroke={INK} strokeWidth={5} /></g></g>}
      </g>)}
      <rect x={0} y={1505} width={1080} height={420} fill="#1a0a40" />
      <g transform="translate(985,1290)"><Octo t={tq} s={0.3} /></g>
    </g>,
    over: <g>
      {/* airmail postcard frame */}
      <rect x={18} y={18} width={1044} height={1884} fill="none" stroke="#fffdf5" strokeWidth={24} />
      <rect x={18} y={18} width={1044} height={1884} fill="none" stroke="url(#air6)" strokeWidth={16} />
      <defs><pattern id="air6" width={80} height={80} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width={40} height={80} fill="#e63946" /><rect x={40} width={40} height={80} fill="#2d5ad8" /></pattern></defs>
      <ChapterTitle age={t - 0.25} dur={1.2} big="1995" small="A DAY WITH THE CUP" st="postcard" />
      {t >= CARD0 && t < S("a_safe") - 0.2 && <Big x={540} y={330} text="WHAT DO THEY DO?!" size={76} fill="#ffd23f" rot={-3} />}
      {t >= S("z_gloves") + 1.3 && t < S("b_mess") - 0.1 && <g transform={`translate(800,560) scale(${pop(t - S("z_gloves") - 1.3)})`}><Burst x={0} y={0} r={170} fill="#8a5a2b" rot={8} /><Big x={0} y={22} text="SPLOSH!" size={70} fill="#fff" rot={8} /></g>}
      <ClubbyPhoto age={t >= S("c_invent") + 0.3 && t < S("x_no") - 0.1 ? t - S("c_invent") - 0.3 : -1} x={540} y={640} t={t} cap="C. Clubby, inventor" prop="gloves" s={0.85} />
      {allIn && t < S("x_no") + 1.4 && <Big x={540} y={460} text="BZZZT!" size={110} fill="#fff" rot={-4} sc={pop(t - S("x_no") + 0.1)} />}
      {t >= PULL && t < TOUT + 0.2 && <Big x={540} y={820} text="VROOOM!" size={130} fill="#3ad7ff" rot={-6} sc={pop(t - PULL)} />}
    </g>,
  };
};

export const DEF6: PartDef = {
  id: "ep6", words: RAW as W[], audio: "ep/cup_ep6.mp3", music: "music_cup_ep6.mp3", end: END, chapter: 6, octoBefore: 6, octoAt: S("h_day") + 1.0,
  style: "postcard", build, tunnelIn: true, tunnelOut: TOUT, title: "LOST THE CUP · 7",
  cards: [
    { from: S("h_day") + 0.4, to: S("p_whole") - 0.1, big: "A DAY WITH THE CUP", small: "every player on the winning team · since 1995", src: "NHL.com", top: 270 },
    { from: S("h_keeper") + 0.4, to: S("z_gloves") - 0.1, big: "THE KEEPER OF THE CUP", small: "travels with it · white gloves on", src: "Hockey Hall of Fame", top: 270 },
  ],
  sfx: [
    ["sfx/chime.wav", S("h_day") + 0.4, 0.4],
    ...CARDS.map((_, i) => ["brand/boing.wav", CARD0 + i * CDUR + 0.35, 0.35] as [string, number, number]),
    ["sfx/horn.wav", S("a_safe"), 0.3], ["sfx/chime.wav", S("h_keeper") + 0.4, 0.4], ["sfx/splash.wav", S("z_gloves") + 1.3, 0.4],
    ["brand/rimshot.wav", E("b_mess") + 0.05, 0.35], ["sfx/shutter.mp3", S("c_invent") + 0.3, 0.45], ["sfx/beep.mp3", S("x_no") - 0.1, 0.5], ["sfx/crowd.wav", E("x_no"), 0.35, 90],
    ["brand/impact.wav", PULL, 0.5], ["brand/riser.wav", PULL + 0.1, 0.4],
  ],
};
export const CupEp6: React.FC = () => <CupPart def={DEF6} />;
