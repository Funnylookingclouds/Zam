// Part 1 – London, 1892 – copperplate-engraving style (burin reveal, hatching, hand-laid wash, paper on a table).
// Fact: the original bowl was ~7 in. tall and Lord Stanley bought it for 10 guineas ≈ $50 (NHL.com).
import React from "react";
import RAW from "../../data/cup/ep1_words.json";
import { Bowl, W } from "../heads_cupday";
import { Cast, ChapterTitle, ClubbyPhoto, Ctx, CupPart, PartDef, Portal, Zap, Big, camAt, clamp, remap } from "./kit";

const R = remap(RAW as W[]);
const S = (id: string) => R.PLACE[id];
const E = (id: string) => R.PLACE[id] + R.SRC[id][1] - R.SRC[id][0];
const ZAPT = E("z_got") + 0.15;
const TOUT = E("h_jump") + 0.35;
const END = TOUT + 0.6;
export const CUP_EP1_FRAMES = Math.round(END * 60);
const PAPER = "#efe4cc", SEP = "#2b1d12";

const build = ({ t, tq, draw }: Ctx) => {
  const cut = clamp((t - 0.2) / 1.0);
  const wash = clamp((t - 1.4) / 0.6);
  const zapped = t >= ZAPT;
  const L = (c: Omit<Cast, "x" | "y">): Cast => ({ x: 250, y: 1150, s: 0.95, ...c });
  const Rr = (c: Omit<Cast, "x" | "y">): Cast => ({ x: 830, y: 1150, s: 0.95, flip: true, ...c });
  const cast: Cast[] = [];
  if (t < S("a_deal") - 0.3) { cast.push(L({ who: "helmy", mood: t > S("h_bowl") ? "talk" : "wow" })); cast.push(Rr({ who: "pucky", mood: t >= S("p_tiny") + 0.7 ? "shock" : t >= S("p_tiny") ? "wow" : "talk", hop: t >= S("p_tiny") && t < S("p_tiny") + 0.6 ? 40 : 0 })); }
  else if (t < S("b_own") - 0.3) { cast.push(L({ who: "helmy", mood: t >= S("a_million") ? "shock" : t > S("h_fifty") + 0.8 ? "starry" : "talk" })); cast.push(Rr({ who: "agenty", mood: t >= S("a_million") ? "starry" : t >= S("h_fifty") + 0.8 ? "shock" : "smug", hop: t >= S("a_million") ? Math.abs(Math.sin(t * 9)) * 40 : 0 })); }
  else if (t < S("c_photo") - 0.3) { cast.push(L({ who: "biscuit", mood: "tired" })); cast.push(Rr({ who: "agenty", mood: "sad" })); }
  else if (t < S("z_got") - 0.4) { cast.push(L({ who: "clubby", s: 0.8, mood: "proud" })); cast.push(Rr({ who: "biscuit", mood: "grumpy" })); }
  else { cast.push(L({ who: "helmy", mood: zapped ? "shock" : "wow" })); cast.push({ who: "zam", x: zapped ? 800 : 700, y: 1170, s: 0.9, mood: zapped ? "dizzy" : "laugh", rot: zapped ? 0 : -8 }); }
  const subject = (k: string) => <g key={k}>
    {!zapped && <g transform={`translate(540,${1290}) scale(${t >= S("p_tiny") && t < S("p_tiny") + 1.2 ? 1.25 : 1.0})`}><Bowl k={1} silver /></g>}
    {cast.map((c, i) => draw(c, `${k}${i}`))}
  </g>;
  const money = t >= S("a_million") && t < S("b_own");
  return {
    scene: <g>
      <defs>
        <pattern id="hatchE1" width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(-50)"><rect width={14} height={4} fill={SEP} /></pattern>
        <filter id="engE1" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 1 0" />
          <feComponentTransfer><feFuncR type="discrete" tableValues="0.17 0.94 0.94 0.94" /><feFuncG type="discrete" tableValues="0.11 0.89 0.89 0.89" /><feFuncB type="discrete" tableValues="0.07 0.8 0.8 0.8" /></feComponentTransfer>
        </filter>
        <filter id="engME1" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="-0.3 -0.59 -0.11 0 1  -0.3 -0.59 -0.11 0 1  -0.3 -0.59 -0.11 0 1  0 0 0 1 0" />
          <feComponentTransfer><feFuncR type="discrete" tableValues="0 0 1 1" /><feFuncG type="discrete" tableValues="0 0 1 1" /><feFuncB type="discrete" tableValues="0 0 1 1" /></feComponentTransfer>
        </filter>
        <mask id="engMaskE1"><g filter="url(#engME1)">{subject("m")}</g></mask>
        <clipPath id="engCutE1"><rect x={0} y={0} width={1080} height={300 + cut * 1300} /></clipPath>
      </defs>
      <rect width={1080} height={1920} fill={PAPER} />
      <rect width={1080} height={1920} fill="url(#hatchE1)" opacity={0.05} />
      <rect x={70} y={420} width={940} height={1080} fill="none" stroke={SEP} strokeWidth={4} />
      <rect x={84} y={434} width={912} height={1052} fill="none" stroke={SEP} strokeWidth={1.5} />
      <g clipPath="url(#engCutE1)">
        <g transform={camAt(t, [[0, 540, 1000, 1.0], [S("h_london") + 0.2, 540, 1000, 1.0], [S("p_tiny") - 0.05, 700, 1150, 1.3], [S("h_bowl") - 0.05, 380, 1100, 1.2], [S("a_deal") - 0.05, 720, 1100, 1.25], [S("a_deal") + 1.3, 540, 1000, 1.0], [S("h_fifty") - 0.05, 380, 1100, 1.2], [S("a_million") - 0.05, 720, 1100, 1.25], [S("b_own") - 0.05, 360, 1100, 1.25], [S("c_photo") - 0.05, 540, 1000, 1.0], [S("z_got") - 0.05, 640, 1150, 1.2], [ZAPT + 0.3, 540, 1000, 1.0]])}>
          {/* shop: shelves with silverware, gas lamp, counter */}
          <path d="M110 700 H970 M110 712 H970 M110 900 H970 M110 912 H970" stroke={SEP} strokeWidth={4} />
          {[180, 300, 430, 650, 780, 900].map((x, i) => <g key={i}>{i % 2 ? <path d={`M${x - 36} 700 q36 -100 72 0 Z`} fill="none" stroke={SEP} strokeWidth={4} /> : <path d={`M${x - 20} 700 v-70 h40 v70 M${x - 30} 630 h60`} fill="none" stroke={SEP} strokeWidth={4} />}<path d={`M${x - 30} 900 q30 -60 60 0 Z`} fill="none" stroke={SEP} strokeWidth={4} /></g>)}
          <path d="M540 440 V560 M510 560 h60 l-12 60 h-36 Z" fill="none" stroke={SEP} strokeWidth={4} />
          {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M540 590 l${Math.cos(i) * 60} ${Math.sin(i) * 30 + 30}`} stroke={SEP} strokeWidth={2} />)}
          <rect x={150} y={1380} width={780} height={60} fill="none" stroke={SEP} strokeWidth={5} />
          {Array.from({ length: 20 }).map((_, i) => <path key={i} d={`M${160 + i * 39} 1385 l20 50`} stroke={SEP} strokeWidth={2} />)}
          <text x={540} y={830} textAnchor="middle" fontFamily="Georgia, serif" fontSize={34} letterSpacing={6} fill={SEP}>SILVERSMITH · EST. 1867</text>
          <g filter="url(#engE1)">{subject("a")}</g>
          <g mask="url(#engMaskE1)"><rect width={1080} height={1920} fill="url(#hatchE1)" /></g>
          <g opacity={wash * 0.38} style={{ mixBlendMode: "multiply" }}>{subject("w")}</g>
          {money && Array.from({ length: 8 }).map((_, i) => { const a = ((t - S("a_million")) * 1.2 + i / 8) % 1; return <text key={i} x={830 + Math.sin(i * 2 + a * 6) * 150} y={1000 - a * 420} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={70} fill="#2f7d32" stroke={SEP} strokeWidth={3} opacity={1 - a}>$</text>; })}
          <Portal x={540} y={1300} t={t} w={160} k={t >= ZAPT - 0.1 && t < TOUT ? clamp((t - ZAPT + 0.1) / 0.3) : 0} />
        </g>
      </g>
      {cut < 1 && <g transform={`translate(${540 + Math.sin(t * 30) * 380},${300 + cut * 1300})`}><path d="M0 0 L60 -90 L80 -78 L14 6 Z" fill="#b08a4a" stroke={SEP} strokeWidth={4} /></g>}
    </g>,
    over: <g>
      <text x={540} y={290} textAnchor="middle" fontFamily="Georgia, serif" fontSize={60} letterSpacing={8} fill={SEP}>PLATE I. — LONDON, 1892.</text>
      <text x={540} y={355} textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize={42} fill={SEP}>The Original Bowl.</text>
      <text x={110} y={1478} fontFamily="Georgia, serif" fontStyle="italic" fontSize={24} fill={SEP}>ZAM del.</text>
      <g transform="translate(965,1470)"><g transform="scale(0.32)"><path d="M0 -40 q30 0 30 30 q0 30 -30 30 q-30 0 -30 -30 q0 -30 30 -30" fill="none" stroke={SEP} strokeWidth={6} />{[-24, -12, 0, 12, 24].map((x, i) => <path key={i} d={`M${x} 18 q6 18 0 34`} stroke={SEP} strokeWidth={6} fill="none" />)}</g></g>
      <ChapterTitle age={t - 0.3} dur={1.3} big="1892" small="LONDON" st="engrave" />
      <ClubbyPhoto age={t >= S("c_photo") + 0.3 && t < S("z_got") ? t - S("c_photo") - 0.3 : -1} x={790} y={700} t={t} cap="C. Clubby, 1892" prop="hat" s={0.9} />
      <Zap age={t - ZAPT} x={540} y={1200} />
      {t > E("z_got") - 0.4 && t < ZAPT && <Big x={600} y={1000} text="GOT IT!" size={90} fill="#efe4cc" stroke={SEP} sw={10} />}
    </g>,
  };
};

export const DEF1: PartDef = {
  id: "ep1", words: RAW as W[], audio: "ep/cup_ep1.mp3", music: "music_cup_ep1.mp3", end: END, chapter: 1, octoBefore: 1, octoAt: 2.0,
  style: "engrave", build, tunnelIn: true, tunnelOut: TOUT, title: "LOST THE CUP · 2",
  quiz: { at: E("a_deal") + 0.3, q: "HOW MUCH DID LORD STANLEY PAY?", dur: S("h_fifty") - E("a_deal") - 0.35 },
  cards: [
    { from: S("h_bowl") + 0.3, to: S("a_deal") - 0.1, big: "THE FIRST CUP: A BOWL", small: "only about 7 inches tall · 1892", src: "NHL.com", top: 440 },
    { from: S("h_fifty") + 0.3, to: S("c_photo") - 0.2, big: "10 GUINEAS ≈ $50", small: "Lord Stanley's price · 1892", src: "NHL.com", top: 440 },
  ],
  sfx: [["sfx/scrape.wav", 0.2, 0.3, 60], ["sfx/chime.wav", S("h_fifty") + 0.3, 0.45], ["brand/ding.wav", S("a_million") + 0.4, 0.45], ["sfx/boing.wav", S("p_tiny") + 0.7, 0.35],
    ["brand/rimshot.wav", E("b_own") + 0.05, 0.35], ["sfx/shutter.mp3", S("c_photo") + 0.3, 0.45], ["brand/impact.wav", ZAPT, 0.6], ["brand/riser.wav", ZAPT + 0.2, 0.3]],
};
export const CupEp1: React.FC = () => <CupPart def={DEF1} />;
