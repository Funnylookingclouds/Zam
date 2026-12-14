// "WHY…? Football #2 – Why Do Goalkeepers Wear Different Colours?" – 57.5 s, six 10-second blocks:
// 1 night pitch (highlighter Glovey + colour-change gag) · 2 rule book parchment · 3 game-show countdown (8-second hug) ·
// 4 fashion runway (trousers on his head) · 5 museum photo album (Pyjama Man) · 6 night pitch (grey → "Change!") → loops to frame 0.
// Facts: Law 4 – keeper colours must differ from other players and match officials (IFAB / The FA); only the keeper may handle
// the ball (in own penalty area); 2025/26: keeper holding the ball > 8 s → corner kick (IFAB, FIFA); keepers may wear tracksuit
// bottoms (IFAB 2024/25); Gábor Király (Hungary) always wore grey jogging bottoms for luck, "Pyjama Man" (UEFA.com).
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import WORDS_RAW from "../data/football_keeper_words.json";
import { KID_FONT, useKidFont, LitDefs, Bouncer, PuckyHead, Mood } from "../heads/Heads";
import { BolleyHead, KickyHead, GloveyHead, ReffyHead, CrazieHead } from "../heads/FootballHeads";
import { mouthOpen } from "../mascots/Gang";
import { W, clamp, ease } from "./heads_cupday";
import { FilmOverlay } from "./retro_sheet";
import { Octo } from "./retro_puckyday";
import { Stadium, Burst, Word } from "./football_bw";

const FPS = 60;
const INK = "#2a1b2e";
const RAW = WORDS_RAW as W[];
const PLACE: Record<string, number> = {
  p_high: 0.15, g_must: 2.5, r_four: 4.8,
  r_match: 10.3, c_why: 13.4, r_hands: 14.4, o_hand: 17.3,
  r_eight: 20.3, g_corner: 23.1, o_letgo: 25.8,
  r_trousers: 30.3, c_legs: 33.3, g_head: 35.0,
  r_grey: 40.3, p_why: 44.6, r_lucky: 45.4,
  g_grey: 50.6, r_mine: 52.8,
};
const SRC: Record<string, [number, number]> = {};
RAW.forEach((w) => { const s = SRC[w.segment]; SRC[w.segment] = s ? [s[0], w.end] : [w.start, w.end]; });
const WORDS: W[] = RAW.map((w) => { const d = PLACE[w.segment] - SRC[w.segment][0]; return { ...w, start: w.start + d, end: w.end + d }; });
const S = (id: string) => PLACE[id];
const E = (id: string) => PLACE[id] + SRC[id][1] - SRC[id][0];
const wIn = (id: string, d: string) => (WORDS.find((w) => w.segment === id && w.display.toLowerCase().replace(/[^a-z0-9']/g, "").startsWith(d)) ?? WORDS.find((w) => w.segment === id)!).start;
const SEGW: Record<string, W[]> = {};
WORDS.forEach((w) => { (SEGW[w.segment] ??= []).push(w); });

const END = 57.5;
export const FOOTBALL_KEEPER_FRAMES = Math.round(END * FPS);
const BL = [0, 10, 20, 30, 40, 50];
const blockAt = (t: number) => BL.reduce((k, b, i) => (t >= b ? i : k), 0);

type Who = "pucky" | "bolley" | "kicky" | "glovey" | "reffy" | "crazie";
const CODE: Record<string, Who> = { p: "pucky", o: "bolley", k: "kicky", g: "glovey", r: "reffy", c: "crazie" };
const RIM: Record<Who, string> = { pucky: "#ff5a5f", bolley: "#4ade80", kicky: "#ffb347", glovey: "#ff8ae8", reffy: "#ffd23f", crazie: "#2ee6d6" };
const HEAD: Record<Who, React.FC<any>> = { pucky: PuckyHead, bolley: BolleyHead, kicky: KickyHead, glovey: GloveyHead, reffy: ReffyHead, crazie: CrazieHead };

const PINK = "#ff4fd8", GREY = "#9aa0ab";
const CYCLE = ["#ffef3a", "#3affd8", "#ff8a1f", "#b45cff", "#4d7cff", PINK];
const T = {
  cycle: 6.9, hands: wIn("r_hands", "hands"), wave: E("r_hands") + 0.05,
  hug: 22.6, count0: 22.9, buzz: 27.0, popOut: 27.15,
  pants: E("g_head") + 0.1, pyjama: wIn("r_lucky", "pyjama"), grey: wIn("g_grey", "grey"),
  change: wIn("r_mine", "change"), flash: E("r_mine") + 0.15,
};
const gloveCol = (t: number) => {
  if (t >= T.cycle && t < T.cycle + 2.7) return CYCLE[Math.min(CYCLE.length - 1, Math.floor((t - T.cycle) / 0.45))];
  if (t >= T.grey && t < T.flash) return GREY;
  return PINK;
};

const rnd = (k: number) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const seg = (t: number) => Object.keys(PLACE).find((s) => t >= S(s) - 0.02 && t <= E(s) + 0.05);
const talkOf = (who: Who, t: number) => { const id = seg(t); return id && CODE[id[0]] === who ? mouthOpen(SEGW[id], t) : 0; };
const hopOf = (who: Who, t: number) => { const id = Object.keys(PLACE).find((s) => CODE[s[0]] === who && t >= S(s) && t < S(s) + 0.3); return id ? Math.sin(((t - S(id)) / 0.3) * Math.PI) * 46 : 0; };
const popIn = (t: number, a: number, b: number) => (t < a || t > b + 0.25 ? 0 : t < a + 0.25 ? ease((t - a) / 0.25, 2) : t > b ? 1 - (t - b) / 0.25 : 1);

type Cast = { who: Who; x: number; y: number; s?: number; mood?: Mood; tilt?: number; op?: number; extra?: Record<string, unknown>; hop?: number; sq?: number };

const SHOTS: [number, number, number, number][] = [
  [0, 540, 1170, 1.3], [2.4, 760, 1120, 1.6], [4.7, 860, 1300, 1.6], [6.7, 540, 1100, 1.0], [8.5, 700, 1150, 1.25],
  [10, 540, 1060, 1.0], [10.4, 260, 1200, 1.55], [13.3, 860, 1220, 1.7], [14.3, 540, 1100, 1.0], [17.2, 860, 1220, 1.6], [18.9, 540, 1100, 1.0],
  [20, 540, 1060, 1.0], [20.2, 640, 1200, 1.15], [23.0, 540, 1100, 1.15], [25.7, 540, 1200, 1.6], [27.0, 540, 1000, 1.0],
  [30, 540, 1060, 1.0], [30.2, 230, 1300, 1.55], [33.2, 860, 1300, 1.6], [34.9, 540, 1100, 1.4], [36.6, 540, 1060, 1.0],
  [40, 540, 1060, 1.0], [40.2, 280, 1230, 1.5], [44.5, 820, 1250, 1.7], [45.3, 540, 1060, 1.0],
  [50, 760, 1120, 1.55], [52.7, 860, 1300, 1.6], [T.flash - 0.05, 540, 1170, 1.3],
];
const CUTS = SHOTS.map((s) => s[0]).filter((x) => x > 0 && !BL.includes(x));
const camAt = (t: number) => {
  let s = SHOTS[0]; SHOTS.forEach((q) => { if (t >= q[0]) s = q; });
  const z = s[3] * (1 + (t - s[0]) * 0.012);
  const x = clamp(s[1], 540 / z, 1080 - 540 / z), y = clamp(s[2], 960 / z, 1920 - 960 / z);
  return `translate(540,960) scale(${z}) translate(${-x},${-y})`;
};

// ------------------------------------------------------------------ sets
const RuleBook: React.FC<{ t: number }> = ({ t }) => <g>
  <rect width={1080} height={1920} fill="#6b3f22" />
  {Array.from({ length: 14 }).map((_, i) => <rect key={i} x={0} y={i * 140} width={1080} height={6} fill="#5a3219" />)}
  <path d="M60 300 Q300 250 540 310 Q780 250 1020 300 L1020 1500 Q780 1450 540 1510 Q300 1450 60 1500 Z" fill="#f3e6c4" stroke={INK} strokeWidth={10} />
  <path d="M540 310 V1510" stroke="#c9b48a" strokeWidth={8} />
  {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M110 ${560 + i * 50} H${480 - (i % 3) * 40} M600 ${560 + i * 50} H${970 - (i % 2) * 60}`} stroke="#b8a37a" strokeWidth={8} strokeLinecap="round" />)}
  <text x={300} y={430} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={64} fill="#7a1f1f">RULE 4</text>
  <text x={300} y={500} textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize={36} fill={INK}>Equipment</text>
  <text x={780} y={430} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={56} fill="#7a1f1f">KEEPER</text>
  <text x={780} y={500} textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize={36} fill={INK}>different colours!</text>
  <g transform={`translate(900,${340 + Math.sin(t * 2) * 6}) rotate(20)`}><rect x={-14} y={-90} width={28} height={180} fill="#e9d29a" stroke={INK} strokeWidth={5} /><path d="M-14 90 L0 130 L14 90 Z" fill="#333" stroke={INK} strokeWidth={5} /></g>
</g>;

const GameShow: React.FC<{ t: number; n: number | null; buzz: boolean }> = ({ t, n, buzz }) => <g>
  <defs><radialGradient id="gsBg" cx="0.5" cy="0.4" r="0.8"><stop offset="0" stopColor="#7b2ff7" /><stop offset="1" stopColor="#1b0638" /></radialGradient></defs>
  <rect width={1080} height={1920} fill="url(#gsBg)" />
  {Array.from({ length: 16 }).map((_, i) => <path key={i} d={`M540 820 L${540 + Math.cos(i * 0.4 + t * 0.6) * 1600} ${820 + Math.sin(i * 0.4 + t * 0.6) * 1600}`} stroke="#ffffff" strokeOpacity={0.06} strokeWidth={60} />)}
  <rect x={190} y={560} width={700} height={400} rx={40} fill="#12052a" stroke="#ffd23f" strokeWidth={14} />
  {Array.from({ length: 22 }).map((_, i) => { const a = (i / 22) * Math.PI * 2; return <circle key={i} cx={540 + Math.cos(a) * 380} cy={760 + Math.sin(a) * 230} r={14} fill={(Math.floor(t * 8) + i) % 2 ? "#ffd23f" : "#fff6c8"} />; })}
  {n !== null && !buzz && <text x={540} y={880} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={300} fill={n <= 3 ? "#ff4d4d" : "#ffffff"} stroke={INK} strokeWidth={12} paintOrder="stroke">{n}</text>}
  {buzz && <text x={540} y={830} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={150} fill="#ffd23f" stroke={INK} strokeWidth={12} paintOrder="stroke">CORNER!</text>}
  {n === null && !buzz && <text x={540} y={800} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={110} fill="#ffd23f">HOLD IT!</text>}
  <rect x={0} y={1420} width={1080} height={500} fill="#2a0f55" />
  <path d="M0 1420 H1080" stroke="#ffd23f" strokeWidth={10} />
</g>;

const Runway: React.FC<{ t: number; flashes: boolean }> = ({ t, flashes }) => <g>
  <rect width={1080} height={1920} fill="#1a0b24" />
  {[180, 540, 900].map((x, i) => <path key={x} d={`M${x} 0 L${x - 200} 1700 L${x + 200} 1700 Z`} fill="#ff8ae8" opacity={0.08 + 0.04 * Math.sin(t * 3 + i)} />)}
  <path d="M400 640 L680 640 L980 1920 L100 1920 Z" fill="#ff5fc8" stroke={INK} strokeWidth={8} />
  {Array.from({ length: 12 }).map((_, i) => <circle key={i} cx={lerp(410, 110, i / 11) + 10} cy={lerp(660, 1900, i / 11)} r={8} fill="#fff6c8" />)}
  {Array.from({ length: 12 }).map((_, i) => <circle key={i} cx={lerp(670, 970, i / 11) - 10} cy={lerp(660, 1900, i / 11)} r={8} fill="#fff6c8" />)}
  {Array.from({ length: 2 }).map((_, side) => Array.from({ length: 5 }).map((__, r) => <g key={`${side}${r}`}>{Array.from({ length: 2 }).map((___, c) => {
    const x = side ? 900 + c * 90 - r * 30 : 180 - c * 90 + r * 30, y = 760 + r * 210;
    return <g key={c} transform={`translate(${x},${y})`}><circle r={40} fill="#3a2450" /><rect x={-50} y={30} width={100} height={80} rx={30} fill="#3a2450" />
      {flashes && rnd(Math.floor(t * 10) + r * 7 + c * 3 + side * 13) > 0.7 && <circle r={70} fill="#fff" opacity={0.9} />}</g>;
  })}</g>))}
  <text x={540} y={330} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={90} fill="#fff" stroke="#ff4fd8" strokeWidth={6} paintOrder="stroke">KEEPER FASHION WEEK</text>
</g>;

const Museum: React.FC<{ t: number; stamp: number }> = ({ t, stamp }) => <g>
  <rect width={1080} height={1920} fill="#e9dcc0" />
  {Array.from({ length: 20 }).map((_, i) => <rect key={i} x={i * 60} y={0} width={30} height={1500} fill="#e2d3b4" />)}
  <rect y={1500} width={1080} height={420} fill="#8a5a36" />
  {/* main frame: grey jogging bottoms on a hanger (no person) */}
  <rect x={240} y={330} width={600} height={720} fill="#c9a24a" stroke={INK} strokeWidth={10} />
  <rect x={280} y={370} width={520} height={640} fill="#f7f0de" stroke={INK} strokeWidth={6} />
  <path d="M540 420 l0 30 M440 480 Q540 430 640 480" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
  <path d="M430 480 L650 480 L690 960 L570 960 L540 620 L510 960 L390 960 Z" fill="#a3a8b4" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
  <path d="M430 500 H650" stroke="#8a8f9c" strokeWidth={8} strokeDasharray="12 10" />
  <path d="M390 930 H510 M570 930 H690" stroke="#8a8f9c" strokeWidth={10} />
  <rect x={360} y={1070} width={360} height={70} rx={8} fill="#c9a24a" stroke={INK} strokeWidth={6} />
  <text x={540} y={1117} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={34} fill={INK}>THE LUCKY PANTS</text>
  {/* small frames */}
  <g transform="translate(130,380)"><rect x={-70} y={-90} width={140} height={180} fill="#c9a24a" stroke={INK} strokeWidth={6} /><rect x={-55} y={-75} width={110} height={150} fill="#bcd9f2" /><Octo x={0} y={10} t={t} s={0.6} /></g>
  <g transform="translate(950,380)"><rect x={-70} y={-90} width={140} height={180} fill="#c9a24a" stroke={INK} strokeWidth={6} /><rect x={-55} y={-75} width={110} height={150} fill="#f2d0bc" /><circle cx={0} cy={0} r={40} fill="#fff" stroke={INK} strokeWidth={5} /><polygon points="0,-18 17,-6 11,14 -11,14 -17,-6" fill={INK} /></g>
  {stamp > 0 && <g transform={`translate(560,700) rotate(-12) scale(${stamp})`}><rect x={-260} y={-70} width={520} height={140} rx={14} fill="none" stroke="#d62a4a" strokeWidth={14} />
    <text x={0} y={30} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={92} fill="#d62a4a">PYJAMA MAN</text></g>}
</g>;

export const FootballKeeper: React.FC = () => {
  useKidFont();
  const f = useCurrentFrame(); const t = f / FPS; const b = blockAt(t);
  const col = gloveCol(t);

  const draw = (c: Cast) => {
    const H = HEAD[c.who];
    const tk = talkOf(c.who, t);
    return <g key={c.who} opacity={c.op ?? 1}>
      <Bouncer x={c.x} y={c.y} s={c.s ?? 1} hop={(c.hop ?? 0) + hopOf(c.who, t)} squash={(c.sq ?? 0) + tk * 0.5} tilt={c.tilt ?? 0} t={t} shadowO={0.6} shadowC="#05020f">
        <g filter={`url(#lit-${c.who})`}><H t={t} talk={tk} mood={c.mood} big={tk > 0 ? 1.15 : 1} {...(c.extra ?? {})} /></g>
      </Bouncer></g>;
  };
  const gl = (extra: Record<string, unknown> = {}) => ({ col, ...extra });

  let scene: React.ReactNode = null;
  let tone = "";
  if (b === 0) {
    const cyc = t >= T.cycle && t < T.cycle + 2.7;
    const cast: Cast[] = [
      { who: "pucky", x: 300, y: 1250, s: 1.0, mood: t < 2.4 ? "shock" : cyc ? "dizzy" : "happy" },
      { who: "glovey", x: 760, y: 1180, s: 1.0, mood: t < 2.4 ? "happy" : t < 4.7 ? "smug" : cyc ? "star" : "happy", extra: gl(), hop: cyc ? Math.abs(Math.sin((t - T.cycle) * 7)) * 50 : 0 },
      { who: "reffy", x: 860, y: 1400, s: 0.72 * popIn(t, 4.5, 9.9), mood: "smug", extra: { card: t >= 4.8 && t < 6.6 ? "yellow" : "none" } },
    ];
    scene = <g><Stadium t={t} cheer={cyc ? 0.8 : 0.3} octo />
      {cyc && Array.from({ length: 12 }).map((_, i) => { const a = i * 0.52 + t * 3; return <path key={i} transform={`translate(${760 + Math.cos(a) * 260},${1120 + Math.sin(a) * 220}) scale(${0.6 + 0.4 * Math.sin(t * 9 + i)})`} d="M0 -26 L7 -7 L26 0 L7 7 L0 26 L-7 7 L-26 0 L-7 -7 Z" fill={CYCLE[i % 6]} stroke={INK} strokeWidth={3} />; })}
      {cast.map(draw)}
      <Word t={t} at={T.cycle} x={660} y={820} text="COSTUME CHANGE!" size={72} fill="#ffef3a" rot={-6} dur={2.6} />
    </g>;
  } else if (b === 1) {
    const wave = t >= T.wave && t < T.wave + 1.6 ? Math.sin((t - T.wave) * 16) * 18 : 0;
    const cast: Cast[] = [
      { who: "reffy", x: 260, y: 1290, s: 0.85, mood: t < 14.4 ? "smug" : "happy", extra: { card: t >= T.hands && t < T.hands + 1 ? "yellow" : "none" } },
      { who: "glovey", x: 560, y: 1190, s: 0.9, mood: t < T.wave ? "happy" : "laugh", tilt: wave, extra: gl() },
      { who: "crazie", x: 860, y: 1310, s: 0.75 * popIn(t, 13.1, 14.5), mood: "angry" },
      { who: "bolley", x: 860, y: 1310, s: 0.75 * popIn(t, 17.0, 19.9), mood: "bored" },
    ];
    scene = <g><RuleBook t={t} />{cast.map(draw)}
      <Word t={t} at={T.wave} x={560} y={930} text="HI-FIVE!" size={100} fill="#ff4fd8" rot={-6} dur={1.3} />
    </g>;
  } else if (b === 2) {
    const n = t >= T.count0 && t < T.buzz ? Math.max(0, 8 - Math.floor((t - T.count0) / 0.5)) : null;
    const buzz = t >= T.buzz;
    const hug = t >= T.hug && t < T.popOut;
    const sq = hug ? clamp((t - T.hug) / 4) * 1.6 : 0;
    const out = clamp((t - T.popOut) / 0.8);
    const cast: Cast[] = [
      { who: "reffy", x: 880, y: 1360, s: 0.7, mood: buzz ? "angry" : "smug", extra: { card: buzz ? "red" : "none" } },
      { who: "glovey", x: 540, y: 1190, s: 1.0, mood: t < 23.1 ? "happy" : buzz ? "shock" : "love", extra: gl() },
      { who: "bolley", x: lerp(540, -160, out), y: t < T.popOut ? 1300 : 1300 - Math.sin(out * Math.PI) * 200 - out * 100, s: 0.78, mood: t < 25.8 ? (hug ? "shock" : "happy") : t < T.popOut ? "angry" : "dizzy", sq: -sq * 0.3 + (hug ? Math.sin(t * 20) * 0.1 : 0), tilt: out * 540 },
    ];
    scene = <g><GameShow t={t} n={n} buzz={buzz} />{cast.map(draw)}
      <Word t={t} at={T.hug} x={540} y={1460} text="SQUEEZE!" size={90} fill="#ff4fd8" rot={-4} dur={1.2} />
    </g>;
  } else if (b === 3) {
    const pants = t >= T.pants ? ease((t - T.pants) / 0.3, 2) : 0;
    const strut = t >= T.pants ? Math.sin((t - T.pants) * 5) : 0;
    const cast: Cast[] = [
      { who: "reffy", x: 230, y: 1400, s: 0.75, mood: t < 33.3 ? "smug" : "bored" },
      { who: "crazie", x: 860, y: 1400, s: 0.75, mood: t < 33.3 ? "laugh" : t < T.pants ? "shock" : "love" },
      { who: "glovey", x: 540 + strut * 60, y: 1150 - (t >= T.pants ? (t - T.pants) * 60 : 0), s: 1.0, mood: t < 35.0 ? "happy" : "smug", tilt: strut * 10, extra: gl({ pants: clamp(pants) }) },
    ];
    scene = <g><Runway t={t} flashes={t >= T.pants} />{cast.map(draw)}
      <Word t={t} at={T.pants} x={540} y={700} text="FASHUN!" size={130} fill="#fff" rot={-6} dur={2.2} />
    </g>;
  } else if (b === 4) {
    const stamp = t >= T.pyjama ? ease((t - T.pyjama) / 0.25, 2.5) : 0;
    const cast: Cast[] = [
      { who: "reffy", x: 280, y: 1320, s: 0.85, mood: t < 45.4 ? "smug" : "laugh" },
      { who: "pucky", x: 820, y: 1340, s: 0.8, mood: t < 44.5 ? "happy" : t < T.pyjama ? "shock" : "laugh" },
    ];
    scene = <g><Museum t={t} stamp={stamp} />{cast.map(draw)}</g>;
    tone = "url(#warm)";
  } else {
    const isGrey = t >= T.grey && t < T.flash;
    const cast: Cast[] = [
      { who: "pucky", x: 300, y: 1250, s: 1.0, mood: t < T.flash ? "bored" : "shock" },
      { who: "glovey", x: 760, y: 1180, s: 1.0, mood: t < T.grey ? "happy" : isGrey ? "smug" : t < T.flash + 0.6 ? "star" : "happy", extra: gl({ pants: isGrey ? 1 : 0 }), hop: t >= T.flash && t < T.flash + 0.4 ? Math.sin(((t - T.flash) / 0.4) * Math.PI) * 80 : 0 },
      { who: "reffy", x: 860, y: 1400, s: 0.72 * popIn(t, 52.5, T.flash), mood: t < T.change ? "shock" : "angry", extra: { card: t >= T.change ? "red" : "none" } },
    ];
    scene = <g><Stadium t={t} cheer={0.4} octo />{cast.map(draw)}
      {t >= T.flash && t < T.flash + 0.6 && <Burst x={760} y={1120} r={300 * ease((t - T.flash) / 0.25, 1.5)} fill="#ff4fd8" rot={t * 90} n={14} />}
    </g>;
  }

  // ---------------- transitions
  const tr = [10, 20, 30, 40, 50].map((at, i) => ({ i, a: t - at + 0.15 })).find((x) => x.a >= 0 && x.a < 0.35);
  const trans = tr && (() => {
    const k = tr.a / 0.35, cover = 1 - Math.abs(k - 0.43) / 0.57;
    if (tr.i === 0) return <div style={{ position: "absolute", inset: 0, background: "#f3e6c4", opacity: cover, transform: `rotateY(${(1 - k) * 90}deg)` }} />;
    if (tr.i === 1) return <div style={{ position: "absolute", inset: 0, background: "#7b2ff7", opacity: cover, clipPath: `circle(${cover * 120}% at 50% 40%)` }} />;
    if (tr.i === 2) return <div style={{ position: "absolute", inset: 0, background: "#ff4fd8", opacity: cover, transform: `skewX(-12deg) translateX(${(k - 0.5) * 400}px)` }} />;
    if (tr.i === 3) return <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: cover }} />;
    return <div style={{ position: "absolute", inset: 0, background: "#0b0d1a", opacity: cover, clipPath: `inset(${(1 - cover) * 50}% 0)` }} />;
  })();

  // ---------------- captions
  const CHUNKS: W[][] = React.useMemo(() => {
    const out: W[][] = []; let cur: W[] = [];
    WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (cur.length === 3 || /[.?!,:…]$/.test(w.display) || !n || n.segment !== w.segment) { out.push(cur); cur = []; } });
    return out;
  }, []);
  const chunk = CHUNKS.find((q, k) => t >= q[0].start - 0.04 && t < (CHUNKS[k + 1]?.[0].start ?? 99) - 0.04 && t <= q[q.length - 1].end + 0.4);
  const CAP = [
    { bg: "#0b0d1aee", bd: "#ff4fd8", fg: "#fff", kw: "#ffd23f", font: KID_FONT, r: 18 },
    { bg: "#f3e6c4", bd: "#7a1f1f", fg: INK, kw: "#7a1f1f", font: "Georgia, serif", r: 6 },
    { bg: "#12052a", bd: "#ffd23f", fg: "#fff", kw: "#ffd23f", font: KID_FONT, r: 30 },
    { bg: "#1a0b24ee", bd: "#ff8ae8", fg: "#fff", kw: "#ff8ae8", font: KID_FONT, r: 0 },
    { bg: "#f7f0de", bd: "#c9a24a", fg: INK, kw: "#d62a4a", font: "Georgia, serif", r: 8 },
    { bg: "#0b0d1aee", bd: "#ffd23f", fg: "#fff", kw: "#ff4fd8", font: KID_FONT, r: 18 },
  ][b];

  const card = (show: boolean, at: number, big: string, small: string, src: string, top = 230) => show && t >= at ? <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", fontWeight: 700 }}>
    <div style={{ transform: `scale(${ease((t - at) / 0.22, 2.2)}) rotate(-2deg)`, padding: "10px 40px 16px", background: CAP.bg, color: CAP.fg, border: `8px solid ${CAP.bd}`, borderRadius: 24, textAlign: "center", maxWidth: 900, fontFamily: CAP.font }}>
      <div style={{ fontSize: 66, lineHeight: 1.05, color: CAP.kw }}>{big}</div><div style={{ fontSize: 34 }}>{small}</div><div style={{ fontSize: 26, opacity: 0.75 }}>source: {src}</div></div></div> : null;

  const musicVol = (fr: number) => { const tt = fr / FPS; const talking = WORDS.some((w) => tt >= w.start - 0.1 && tt <= w.end + 0.15); return talking ? 0.22 : 0.4; };
  const ticks = Array.from({ length: 8 }, (_, i) => ["sfx/tick.wav", T.count0 + i * 0.5, 0.45] as [string, number, number]);
  const sfx: [string, number, number, number?][] = [
    ["sfx/crowd.wav", 0.0, 0.18, 300], ["brand/boing.wav", 2.5, 0.3], ["sfx/whistle.wav", 4.8, 0.3],
    ...[0, 1, 2, 3, 4, 5].map((i) => ["pop.wav", T.cycle + i * 0.45, 0.4] as [string, number, number]), ["brand/ding.wav", T.cycle + 2.6, 0.45],
    ["sfx/chime.wav", 11.0, 0.45], ["sfx/tape_rip.wav", 13.3, 0.3], ["sfx/chime.wav", T.hands, 0.4], ["sfx/squeak.wav", T.wave, 0.4], ["brand/rimshot.wav", E("o_hand") + 0.1, 0.5],
    ["sfx/chime.wav", 21.0, 0.45], ["sfx/squeak.wav", T.hug, 0.45], ...ticks, ["sfx/honk.wav", T.buzz, 0.5], ["brand/boing.wav", T.popOut, 0.5], ["sfx/crowd.wav", T.buzz, 0.35, 120],
    ["sfx/chime.wav", 31.0, 0.45], ["sfx/shutter.mp3", T.pants, 0.5], ["sfx/shutter.mp3", T.pants + 0.6, 0.4], ["sfx/shutter.mp3", T.pants + 1.3, 0.4], ["sfx/crowd.wav", T.pants + 0.2, 0.3, 120],
    ["sfx/chime.wav", 41.0, 0.45], ["brand/impact.wav", T.pyjama, 0.55], ["brand/rimshot.wav", E("r_lucky") + 0.1, 0.45],
    ["sfx/hiss.wav", T.grey, 0.35, 40], ["sfx/whistle.wav", T.change, 0.45], ["pop.wav", T.flash, 0.6], ["brand/ding.wav", T.flash + 0.05, 0.5],
    ["sfx/tape_rip.wav", 9.85, 0.4], ["brand/ding.wav", 19.9, 0.45], ["sfx/shutter.mp3", 29.9, 0.45], ["sfx/film_crackle.wav", 39.85, 0.4], ["sfx/whistle.wav", 49.85, 0.35],
  ];

  return (
    <AbsoluteFill style={{ background: "#060a24", overflow: "hidden" }}>
      {Object.keys(PLACE).map((id) => <Sequence key={id} from={Math.round(PLACE[id] * FPS)}><Audio src={staticFile("ep/football-keeper.mp3")} startFrom={Math.max(0, Math.round((SRC[id][0] - 0.03) * FPS))} endAt={Math.round((SRC[id][1] + 0.08) * FPS)} /></Sequence>)}
      <Audio src={staticFile("music_football_keeper.mp3")} volume={musicVol} />
      {CUTS.map((at) => <Sequence key={at} from={Math.round(at * FPS)} durationInFrames={30}><Audio src={staticFile("whoosh.wav")} volume={0.16} /></Sequence>)}
      {sfx.map(([file, at, v, d], i) => <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={d ?? 90}><Audio src={staticFile(file)} volume={v} /></Sequence>)}

      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <defs>
          {(Object.keys(RIM) as Who[]).map((w) => <LitDefs key={w} id={`lit-${w}`} rim={RIM[w]} />)}
          <filter id="warm" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="1.05 0.05 0 0 0.02  0 1 0 0 0.01  0 0 0.85 0 0  0 0 0 1 0" /></filter>
        </defs>
        <g transform={camAt(t)}><g filter={tone || undefined}>{scene}</g></g>
      </svg>

      {b === 4 && <FilmOverlay seed={f} />}
      {(b === 0 || b === 5) && <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 240px #000" }} />}
      {b === 3 && <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 200px #000" }} />}

      {card(b === 1 && t < T.hands, 11.0, "RULE 4", "the keeper's colours must differ from players + referee", "IFAB Laws of the Game")}
      {card(b === 1 && t >= T.hands, T.hands, "ONLY THE KEEPER", "may handle the ball · in their own box", "IFAB Laws of the Game")}
      {card(b === 2, 21.0, "MORE THAN 8 SECONDS", "keeper holding the ball → corner kick · new in 2025/26", "IFAB · FIFA", 200)}
      {card(b === 3 && t < T.pants, 31.0, "TROUSERS ALLOWED", "keepers may wear tracksuit bottoms", "IFAB Laws of the Game")}
      {card(b === 4 && t < T.pyjama, 41.0, "GÁBOR KIRÁLY · HUNGARY", "always wore grey jogging bottoms – for luck", "UEFA.com")}

      {chunk && <div style={{ position: "absolute", top: 1560, left: 60, right: 170, textAlign: "center" }}>
        <span style={{ display: "inline-block", padding: "12px 28px", background: CAP.bg, border: `6px solid ${CAP.bd}`, borderRadius: CAP.r, fontFamily: CAP.font, fontWeight: 700, fontSize: 74, lineHeight: 1.1, color: CAP.fg, letterSpacing: 2, transform: `scale(${t - chunk[0].start < 0.08 ? 0.9 + (t - chunk[0].start) * 1.25 : 1})` }}>
          {chunk.map((w, k) => <span key={k} style={{ color: w.keyword ? CAP.kw : undefined }}>{(k ? " " : "") + w.display.replace(/^…/, "").toUpperCase()}</span>)}</span></div>}

      {trans}
      <div style={{ position: "absolute", top: 60, left: 50, padding: "6px 16px", border: "4px solid #fff", borderRadius: 12, fontFamily: KID_FONT, fontWeight: 700, fontSize: 30, color: "#fff", background: "#0b0d1acc", letterSpacing: 2 }}>ZAM · WHY…? FOOTBALL #2</div>
    </AbsoluteFill>
  );
};
