// AI Bounce "The Pet Rock" in the 1930s rubber-hose look (owner's Pucky face sheet, Dec 2026):
// sepia ink-on-paper, posterized greys, pie-cut eyes, toothy grins + GIANT MOUTH on punch words, animation on twos,
// gate jitter, flicker, film grain, iris-out, "THE END" card. Same approved script + Kokoro voices (radio-EQ'd).
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import WORDS_RAW from "../data/heads_petrock_words.json";
import ENV from "../data/heads_petrock_env.json";
import { Bouncer, HeadP, KID_FONT, Mood, RetroCtx, useKidFont } from "../heads/Heads";
import { IDEA_HEADS, IdeaWho } from "../heads/IdeaHeads";
import { W, clamp, ease } from "./heads_cupday";
import { FilmOverlay, RetroDefs } from "./retro_sheet";

const WORDS = WORDS_RAW as W[];
const ENVS = ENV as Record<string, number[]>;
const FPS = 60;
const INK = "#1f1810", CREAM = "#efe4cc", GOLD = "#f5c542";
const VO_END = WORDS[WORDS.length - 1].end;
const IRIS = VO_END + 0.35, END = IRIS + 0.55, FOLLOW = END + 1.1;
export const HEADS_PETROCK_RETRO_FRAMES = Math.round((FOLLOW + 2.0) * FPS);
const DUR = HEADS_PETROCK_RETRO_FRAMES / FPS;
const seg = (id: string) => WORDS.find((w) => w.segment === id)!.start;
const wIn = (id: string, d: string) => WORDS.find((w) => w.segment === id && w.display.toLowerCase().replace(/[^a-z0-9$.']/g, "").startsWith(d))!.start;
const CODE: Record<string, IdeaWho> = { g: "gary", y: "bouncy", s: "snarky" };
const PRE: Record<string, string> = { gary: "g", bouncy: "y", snarky: "s" };
const rnd = (k: number) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const T = {
  rock: seg("y_rock"), pet: seg("g_pet"), sRock: seg("s_rock"), holes: seg("g_holes"), price: wIn("g_holes", "$3.95"), breath: wIn("g_holes", "breathing"),
  sFor: seg("s_for"), sitLine: seg("g_sit"), sit: wIn("g_sit", "sit"), sat: seg("y_sat"), already: seg("s_already"), stay: seg("g_stay"),
  good: seg("y_good"), deadLine: seg("g_dead"), dead: wIn("g_dead", "dead"), best: seg("y_best"), ever: wIn("y_best", "ever"),
  million: seg("g_million"), sold: wIn("g_million", "sold"), rich: seg("g_rich"), mil: wIn("g_rich", "millionaire"), want: seg("s_want"), wantW: wIn("s_want", "want"),
};
const POS: Record<IdeaWho, { x: number; y: number; s: number }> = {
  gary: { x: 225, y: 1400, s: 1.0 }, rocky: { x: 545, y: 1330, s: 0.6 }, bouncy: { x: 862, y: 1400, s: 0.94 }, snarky: { x: 735, y: 1035, s: 0.66 },
};
type Shot = { from: number; who?: IdeaWho; at?: [number, number]; z: number; rot?: number };
const SHOTS: Shot[] = [
  { from: 0, who: "rocky", z: 1.75, rot: -3 },
  { from: T.pet - 0.05, who: "gary", z: 1.8, rot: 4 },
  { from: T.sRock - 0.05, who: "snarky", z: 2.0, rot: -3 },
  { from: T.holes - 0.05, at: [470, 1250], z: 1.3, rot: 2 },
  { from: T.breath - 0.08, who: "rocky", z: 1.9, rot: -4 },
  { from: T.sFor - 0.05, who: "snarky", z: 2.1 },
  { from: T.sitLine - 0.05, who: "gary", z: 1.7, rot: 5 },
  { from: T.sit + 0.05, who: "rocky", z: 2.0 },
  { from: T.sat - 0.05, who: "bouncy", z: 1.8, rot: -5 },
  { from: T.already - 0.05, who: "snarky", z: 2.1, rot: 3 },
  { from: T.stay - 0.05, who: "rocky", z: 2.15, rot: -6 },
  { from: T.good - 0.05, who: "bouncy", z: 1.85, rot: 5 },
  { from: T.deadLine - 0.05, who: "gary", z: 1.7, rot: -4 },
  { from: T.dead + 0.05, who: "rocky", z: 2.0, rot: 4 },
  { from: T.best - 0.05, at: [560, 1230], z: 1.15 },
  { from: T.million - 0.05, who: "gary", z: 1.45, rot: 3 },
  { from: T.mil - 0.06, who: "gary", z: 1.95, rot: -5 },
  { from: T.want - 0.05, who: "snarky", z: 1.95, rot: 3 },
];
const HOT = [T.rock + 0.6, T.pet + 0.6, T.price, T.breath, T.sat, T.stay, T.dead, T.ever, T.sold, T.mil, T.wantW];
const BOX = { drop: T.breath, lift: T.sitLine - 0.15 };
const fmt = (n: number) => n.toLocaleString("en-US");

// ---------------- set: 1930s vaudeville bar ----------------
const RetroBar: React.FC<{ t: number; cheer: number }> = ({ t, cheer }) => (
  <g>
    <rect width={1080} height={1920} fill="#e8dcc2" />
    {Array.from({ length: 14 }).map((_, i) => <rect key={i} x={i * 80} y={0} width={36} height={1000} fill="#d8caa9" />)}
    {/* marquee sign with chasing bulbs */}
    <rect x={330} y={170} width={620} height={200} rx={26} fill="#2a2119" stroke={INK} strokeWidth={10} />
    {Array.from({ length: 22 }).map((_, i) => { const a = i / 22, x = a < 0.36 ? 350 + a / 0.36 * 580 : a < 0.5 ? 930 : a < 0.86 ? 930 - (a - 0.5) / 0.36 * 580 : 350, y = a < 0.36 ? 190 : a < 0.5 ? 190 + (a - 0.36) / 0.14 * 160 : a < 0.86 ? 350 : 350 - (a - 0.86) / 0.14 * 160;
      return <circle key={i} cx={x} cy={y} r={10} fill={(i + Math.floor(t * 6)) % 3 ? "#f7efd9" : "#6d5839"} stroke={INK} strokeWidth={3} />; })}
    <text x={640} y={300} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={104} fill={CREAM}>PET ROCK</text>
    <text x={640} y={346} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={30} fill={CREAM} letterSpacing={6}>· EST. 1975 ·</text>
    {/* curtains */}
    {[-1, 1].map((s) => <path key={s} d={s < 0 ? "M0 0 H170 Q120 500 190 1000 Q90 1040 0 1020 Z" : "M1080 0 H990 Q1010 500 980 1000 Q1040 1030 1080 1020 Z"} fill="#8c7350" stroke={INK} strokeWidth={8} />)}
    {[0, 1, 2].map((k) => <path key={k} d={`M${36 + k * 45} 0 Q${28 + k * 42} 500 ${52 + k * 45} 1010`} stroke="#6d5839" strokeWidth={6} fill="none" />)}
    <path d="M0 0 H1080 V90 Q540 150 0 90 Z" fill="#8c7350" stroke={INK} strokeWidth={8} />
    {/* back shelves + bottles */}
    {[600, 760].map((y) => <rect key={y} x={180} y={y} width={800} height={16} fill="#6d5839" stroke={INK} strokeWidth={4} />)}
    {Array.from({ length: 15 }).map((_, i) => { const x = 210 + i * 50, y = i % 2 ? 600 : 760, h = 60 + (i % 4) * 14; return <g key={i}><rect x={x} y={y - h} width={30} height={h} rx={8} fill={["#b3a37f", "#9d8d6a", "#c9bb98"][i % 3]} stroke={INK} strokeWidth={4} /><rect x={x + 9} y={y - h - 22} width={12} height={24} fill="#9d8d6a" stroke={INK} strokeWidth={3} /></g>; })}
    {/* rubber-hose crowd at the bar */}
    {Array.from({ length: 10 }).map((_, i) => { const x = 230 + i * 80, y = 905, b = cheer ? Math.abs(Math.sin(t * 8 + i)) * 14 : 0;
      return <g key={i} transform={`translate(${x},${y - b})`}><rect x={-22} y={18} width={44} height={60} rx={18} fill={["#b3a37f", "#9d8d6a", "#c9bb98"][i % 3]} stroke={INK} strokeWidth={4} />
        <circle r={24} fill={CREAM} stroke={INK} strokeWidth={4} /><ellipse cx={-8} cy={-2} rx={4.5} ry={7} fill={INK} /><ellipse cx={8} cy={-2} rx={4.5} ry={7} fill={INK} /><path d="M-9 10 Q0 18 9 10" stroke={INK} strokeWidth={3} fill="none" /></g>; })}
    {/* bar counter */}
    <rect x={0} y={980} width={1080} height={200} fill="#9d8058" stroke={INK} strokeWidth={8} />
    <rect x={0} y={968} width={1080} height={26} rx={10} fill="#c9a877" stroke={INK} strokeWidth={6} />
    {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={40 + i * 180} y={1012} width={140} height={146} rx={10} fill="none" stroke="#6d5839" strokeWidth={6} />)}
    {/* checker floor */}
    {Array.from({ length: 6 }).map((_, r) => Array.from({ length: 8 }).map((__, c) => <rect key={`${r}-${c}`} x={c * 135} y={1180 + r * 135} width={135} height={135} fill={(r + c) % 2 ? "#cdbd98" : "#f2ead8"} stroke={INK} strokeWidth={3} />))}
  </g>
);

const PetBox: React.FC<{ t: number; peek: boolean }> = ({ t, peek }) => {
  const look = Math.sin(t * 2) * 6;
  return (
    <g>
      <path d="M-200 -110 L-200 150 L200 150 L200 -110 Z" fill="#c9a877" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      <path d="M-200 -110 L-90 -200 L90 -200 L200 -110 Z" fill="#e0c899" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      <rect x={-50} y={-232} width={100} height={40} rx={14} fill="none" stroke={INK} strokeWidth={10} />
      {[[-140, -40], [-48, -40], [48, -40], [140, -40], [-120, 30], [0, 30], [120, 30]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={22} fill={INK} />)}
      {peek && [-48, 48].map((x) => <g key={x}><ellipse cx={x} cy={-40} rx={15} ry={19} fill="#fff" /><ellipse cx={x + look} cy={-34} rx={7} ry={11} fill={INK} /></g>)}
      <rect x={-130} y={78} width={260} height={56} rx={8} fill={CREAM} stroke={INK} strokeWidth={6} />
      <text x={0} y={120} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={42} fill={INK}>PET ROCK</text>
    </g>
  );
};
const Cushion: React.FC = () => (
  <g>
    <ellipse cx={0} cy={18} rx={150} ry={30} fill={INK} opacity={0.35} />
    <path d="M-150 0 Q-160 -40 -110 -44 Q0 -60 110 -44 Q160 -40 150 0 Q160 36 110 40 Q0 54 -110 40 Q-160 36 -150 0 Z" fill="#8c7350" stroke={INK} strokeWidth={9} />
    <path d="M-110 -20 Q0 -34 110 -20" stroke="#b39a72" strokeWidth={8} fill="none" strokeLinecap="round" />
    {[-150, 150].map((x) => <circle key={x} cx={x} cy={0} r={14} fill="#d8caa9" stroke={INK} strokeWidth={5} />)}
  </g>
);
const MiniRock: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M-60 24 C-66 -10 -40 -46 -6 -48 C32 -50 62 -26 60 8 C58 38 38 50 0 50 C-36 50 -56 44 -60 24 Z" fill="#9d8d6a" stroke={INK} strokeWidth={7} />
    <ellipse cx={-16} cy={0} rx={10} ry={13} fill="#fff" stroke={INK} strokeWidth={4} /><ellipse cx={-14} cy={4} rx={5} ry={7} fill={INK} />
    <ellipse cx={16} cy={0} rx={10} ry={13} fill="#fff" stroke={INK} strokeWidth={4} /><ellipse cx={18} cy={4} rx={5} ry={7} fill={INK} />
    <path d="M-10 24 Q0 32 10 24" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
  </g>
);
const Bills: React.FC<{ t: number }> = ({ t }) => (
  <g>{Array.from({ length: 26 }).map((_, i) => { const y = ((t - T.mil) * (420 + rnd(i) * 260) - rnd(i + 3) * 700) % 2200 - 120, x = rnd(i + 11) * 1000 + 40 + Math.sin(t * 4 + i) * 40;
    return <g key={i} transform={`translate(${x},${y}) rotate(${Math.sin(t * 5 + i) * 40})`}><rect x={-46} y={-24} width={92} height={48} rx={6} fill="#d8caa9" stroke={INK} strokeWidth={5} />
      <circle r={14} fill={CREAM} stroke={INK} strokeWidth={3} /><text y={8} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={22} fill={INK}>$</text></g>; })}</g>
);

// screen-space retro widgets
const Card: React.FC<{ age: number; big: string; label: string; src?: string }> = ({ age, big, label, src }) => age < 0 ? null : (
  <div style={{ position: "absolute", top: 230, left: 0, right: 0, display: "flex", justifyContent: "center", fontFamily: KID_FONT, fontWeight: 700 }}>
    <div style={{ transform: `scale(${0.85 + 0.15 * ease(age / 0.2, 2.2)}) rotate(-2deg)`, padding: "10px 40px 16px", background: "#1a130b", color: CREAM, border: `8px solid ${CREAM}`, borderRadius: 24, textAlign: "center", boxShadow: `10px 10px 0 ${INK}` }}>
      <div style={{ fontSize: 40, letterSpacing: 4 }}>{label}</div>
      <div style={{ fontSize: 150, lineHeight: 1, color: GOLD, fontVariantNumeric: "tabular-nums" }}>{big}</div>
      {src && <div style={{ fontSize: 26, color: "#bfae8a" }}>{src}</div>}
    </div>
  </div>
);
const Pow: React.FC<{ age: number; text: string; rot?: number }> = ({ age, text, rot = -8 }) => age < 0 || age > 1.1 ? null : (
  <div style={{ position: "absolute", top: 215, left: 0, width: 1080, textAlign: "center", transform: `rotate(${rot}deg) scale(${interpolate(age, [0, 0.08, 0.16], [0.3, 1.2, 1], { extrapolateRight: "clamp" })})`, opacity: clamp((1.1 - age) / 0.25) }}>
    <span style={{ display: "inline-block", padding: "6px 30px", background: CREAM, border: `8px solid ${INK}`, borderRadius: 20, boxShadow: `10px 10px 0 ${INK}`, fontFamily: KID_FONT, fontWeight: 700, fontSize: 104, color: INK, letterSpacing: 3 }}>{text}</span>
  </div>
);
const CHUNKS: W[][] = (() => {
  const out: W[][] = []; let cur: W[] = [];
  WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (cur.length === 3 || /[.?!,:]$/.test(w.display) || !n || n.segment !== w.segment) { out.push(cur); cur = []; } });
  return out;
})();

export const HeadsPetRockRetro: React.FC = () => {
  useKidFont();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const ffr = Math.floor(t * 12), tq = ffr / 12; // animate on twos
  const fq = Math.round(tq * FPS);

  const si = SHOTS.reduce((k, s, i) => (tq >= s.from ? i : k), 0);
  const S = SHOTS[si], nextFrom = SHOTS[si + 1]?.from ?? IRIS;
  const p = clamp((tq - S.from) / (nextFrom - S.from));
  const [tx, ty] = S.who ? [POS[S.who].x, POS[S.who].y - 40] : S.at!;
  const hot = HOT.reduce((m, s) => Math.max(m, tq > s && tq < s + 0.25 ? Math.sin(((tq - s) / 0.25) * Math.PI) : 0), 0);
  const z = S.z * (1 + p * 0.05) + hot * 0.08;
  const cx = Math.min(Math.max(tx, 540 / z + 30), 1080 - 540 / z - 30), cy = Math.min(Math.max(ty, 1060 / z + 30), 1920 - 860 / z - 30);
  const jx = (rnd(ffr) - 0.5) * 6, jy = (rnd(ffr + 99) - 0.5) * 8;
  const rot = (S.rot ?? 0) * (0.6 + 0.4 * p);
  const cam = `translate(${540 - cx * z + jx} ${1060 - cy * z + jy}) translate(${cx * z} ${cy * z}) rotate(${rot}) translate(${-cx * z} ${-cy * z}) scale(${z})`;

  const cur = WORDS.find((w) => t >= w.start - 0.04 && t <= w.end + 0.15);
  const speaker: IdeaWho | null = cur ? CODE[cur.segment[0]] : null;
  const env = (who: IdeaWho) => ENVS[PRE[who]]?.[fq] ?? 0;

  const moodOf = (w: IdeaWho): Mood => {
    if (w === "gary") return tq < T.pet ? "smug" : tq < T.sRock ? "wink" : tq < T.holes ? "smug" : tq < T.sitLine ? "happy" : tq < T.sat ? "smug" : tq < T.good ? "star" : tq < T.best ? "smug" : tq < T.million ? "laugh" : tq < T.want ? "star" : "smug";
    if (w === "bouncy") return tq < T.pet ? "shock" : tq < T.sat ? "happy" : tq < T.already ? "star" : tq < T.good ? "shock" : tq < T.deadLine ? "love" : tq < T.best ? "shock" : tq < T.million ? "star" : tq < T.mil ? "shock" : "star";
    if (w === "snarky") return tq >= T.ever && tq < T.million ? "bored" : tq >= T.mil && tq < T.want ? "shock" : tq >= T.wantW ? "love" : tq >= T.sat && tq < T.already ? "smug" : "bored";
    return tq >= T.ever && tq < T.million ? "star" : "happy";
  };
  const hopOn = (w: IdeaWho) => {
    const starts = WORDS.filter((x, i) => CODE[x.segment[0]] === w && (i === 0 || WORDS[i - 1].segment !== x.segment)).map((x) => x.start);
    return starts.reduce((m, s) => Math.max(m, tq > s && tq < s + 0.3 ? Math.sin(((tq - s) / 0.3) * Math.PI) * 110 : 0), 0);
  };
  const deadK = tq < T.dead + 0.15 ? 0 : tq < T.best + 0.6 ? Easing.out(Easing.back(2))(clamp((tq - T.dead - 0.15) / 0.35)) : clamp(1 - (tq - T.best - 0.6) / 0.3);
  const boxOn = tq >= BOX.drop && tq < BOX.lift;
  const boxY = interpolate(tq, [BOX.drop, BOX.drop + 0.18], [-700, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
  const chain = tq >= T.mil ? ease((tq - T.mil) / 0.3, 2.5) : 0;
  const thinking = (tq >= T.sit + 0.1 && tq < T.sat) || (tq >= T.stay + 0.35 && tq < T.good);
  const iris = tq < IRIS ? 1500 : interpolate(tq, [IRIS, IRIS + 0.5], [1500, 0], { extrapolateRight: "clamp" });
  const outro = tq >= END;
  const flick = 0.05 + rnd(ffr * 3) * 0.08;
  const chunk = CHUNKS.find((c, k) => t >= c[0].start - 0.04 && t < (CHUNKS[k + 1]?.[0].start ?? 99) - 0.04 && t <= c[c.length - 1].end + 0.4);

  const order: IdeaWho[] = ["snarky", "gary", "rocky", "bouncy"];
  const head = (w: IdeaWho, P: { x: number; y: number; s: number }, o: { outro?: boolean } = {}) => {
    const H = IDEA_HEADS[w] as React.FC<HeadP & { chain?: number }>;
    const talking = !o.outro && speaker === w;
    const e = talking ? env(w) : o.outro ? Math.abs(Math.sin(tq * 9 + P.x)) * 0.6 : 0;
    const target = !o.outro && speaker && speaker !== w ? POS[speaker] : null;
    const look: [number, number] = w === "rocky" ? [Math.sin(tq * 0.9) * 0.4, 0.1] : target ? [clamp((target.x - P.x) / 400, -1, 1) * 0.85, clamp((target.y - P.y) / 500, -1, 1) * 0.6] : [0, 0];
    const blink = w === "rocky" && deadK > 0.3 && !o.outro ? 1 : (ffr + Math.round(P.x)) % 37 === 0 ? 1 : 0;
    const hop = o.outro ? Math.abs(Math.sin(tq * 9 + P.x)) * 60 : (w === "rocky" ? 0 : hopOn(w)) + e * 22 + (w === "bouncy" && tq > T.ever && tq < T.million ? Math.abs(Math.sin(tq * 12)) * 60 : 0);
    const big = talking ? 1.6 + hot * 1.1 : o.outro ? 1.5 : 1; // punch words → giant toothy mouth
    const tilt = w === "rocky" && !o.outro ? deadK * 95 : talking ? Math.sin(tq * 9) * 6 : Math.sin(tq * 2.2 + P.x) * 3;
    return (
      <Bouncer key={w} x={P.x} y={P.y} s={P.s * (talking ? 1.06 : 1)} hop={hop} squash={talking ? e * 1.1 - hot * 0.9 : 0} tilt={tilt} t={tq} float={w === "rocky" ? 0.2 : 1.4} shadowO={w === "rocky" ? 0 : 0.35} shadowC={INK}>
        <H t={tq} mood={o.outro ? (w === "rocky" ? "happy" : "laugh") : moodOf(w)} talk={e} look={look} blink={blink} big={big} chain={w === "gary" ? (o.outro ? 1 : chain) : 0} />
        {!o.outro && w === "snarky" && tq >= T.wantW && <g transform={`translate(${-210},${80}) scale(${ease((tq - T.wantW) / 0.25, 2.5) * 1.5}) rotate(-10)`}>
          <MiniRock /><path transform="translate(40,-70) scale(1.1)" d="M0 12 C-30 -10 -18 -34 0 -20 C18 -34 30 -10 0 12 Z" fill="#8c7350" stroke={INK} strokeWidth={4} /></g>}
      </Bouncer>
    );
  };

  return (
    <AbsoluteFill style={{ background: "#0b0805", overflow: "hidden" }}>
      <Audio src={staticFile("ep/heads_petrock_retro.mp3")} />
      <Audio src={staticFile("brand/impact.wav")} volume={0.8} />
      <Audio src={staticFile("music_retro_long.mp3")} volume={(f) => (f / FPS < END ? 0.15 : 0.35)} />
      <Audio src={staticFile("sfx/film_crackle_long.wav")} volume={0.3} />
      {SHOTS.slice(1).map((s) => <Sequence key={s.from} from={Math.round(s.from * FPS)} durationInFrames={30}><Audio src={staticFile("whoosh.wav")} volume={0.25} /></Sequence>)}
      {HOT.map((s) => <Sequence key={`h${s}`} from={Math.round(s * FPS)} durationInFrames={30}><Audio src={staticFile("pop.wav")} volume={0.35} /></Sequence>)}
      <Sequence from={Math.round(T.price * FPS)} durationInFrames={60}><Audio src={staticFile("brand/ding.wav")} volume={0.45} /></Sequence>
      <Sequence from={Math.round((T.breath + 0.15) * FPS)} durationInFrames={40}><Audio src={staticFile("sfx/boing.wav")} volume={0.4} /></Sequence>
      <Sequence from={Math.round((T.sit + 0.2) * FPS)} durationInFrames={60}><Audio src={staticFile("sfx/crickets.wav")} volume={0.35} /></Sequence>
      <Sequence from={Math.round((T.sat - 0.05) * FPS)} durationInFrames={50}><Audio src={staticFile("brand/ding.wav")} volume={0.45} /></Sequence>
      <Sequence from={Math.round((T.stay + 0.35) * FPS)} durationInFrames={60}><Audio src={staticFile("sfx/crickets.wav")} volume={0.3} /></Sequence>
      <Sequence from={Math.round((T.dead + 0.15) * FPS)} durationInFrames={40}><Audio src={staticFile("brand/rimshot.wav")} volume={0.55} /></Sequence>
      <Sequence from={Math.round((T.dead + 0.3) * FPS)} durationInFrames={120}><Audio src={staticFile("sfx/crowd.wav")} volume={0.35} /></Sequence>
      <Sequence from={Math.round(T.mil * FPS)} durationInFrames={60}><Audio src={staticFile("brand/ding.wav")} volume={0.5} /></Sequence>
      <Sequence from={Math.round((T.wantW + 0.1) * FPS)} durationInFrames={40}><Audio src={staticFile("sfx/honk.wav")} volume={0.3} /></Sequence>
      <Sequence from={Math.round((END + 0.1) * FPS)}><Audio src={staticFile("sfx/crowd.wav")} volume={0.45} /></Sequence>

      <RetroCtx.Provider value={true}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <RetroDefs />
          <g transform={cam}>
            <g filter="url(#retroInk)">
              <RetroBar t={tq} cheer={tq > T.dead + 0.2 && tq < T.million ? 1 : 0} />
              <g transform="translate(330,955) rotate(-8)"><MiniRock s={0.55} /></g>
              <g transform="translate(985,750)"><MiniRock s={0.6} /></g>
              {order.map((w) => (
                <g key={w}>
                  {w === "rocky" && <g transform={`translate(${POS.rocky.x},${POS.rocky.y + 120})`}><Cushion /></g>}
                  {w === "rocky" && boxOn ? <g transform={`translate(${POS.rocky.x},${POS.rocky.y - 20 + boxY}) scale(0.62)`}><PetBox t={tq} peek={tq > BOX.drop + 0.25} /></g> : head(w, POS[w])}
                  {w === "rocky" && thinking && <text x={POS.rocky.x + 70} y={POS.rocky.y - 120} fontFamily={KID_FONT} fontWeight={700} fontSize={90} fill={CREAM} stroke={INK} strokeWidth={12} paintOrder="stroke">…</text>}
                  {w === "rocky" && deadK > 0.5 && tq < T.best + 0.6 && <text x={POS.rocky.x - 40} y={POS.rocky.y - 110} fontFamily={KID_FONT} fontWeight={700} fontSize={70} fill={CREAM} stroke={INK} strokeWidth={10} paintOrder="stroke">zZ</text>}
                </g>
              ))}
              {tq >= T.mil && tq < T.want + 0.3 && <g transform={`translate(${cx - 540 / z},${cy - 1060 / z}) scale(${1 / z})`}><Bills t={tq} /></g>}
            </g>
          </g>
        </svg>
      </RetroCtx.Provider>

      {/* hook: bold top box + arrow at Rocky */}
      {tq < T.sRock - 0.05 && <div style={{ position: "absolute", top: 230, left: 50, right: 50, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700 }}>
        <div style={{ display: "inline-block", padding: "14px 34px", background: CREAM, color: INK, border: `8px solid ${INK}`, borderRadius: 20, fontSize: 104, lineHeight: 1.0, transform: `rotate(-2deg) scale(${ease(tq / 0.25, 2.2)})`, boxShadow: `12px 12px 0 ${INK}` }}>
          <span style={{ color: "#8a5a10" }}>$3.95…</span><br />FOR A ROCK?!</div></div>}
      {tq < T.pet - 0.05 && <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d="M250 560 C180 720 260 840 420 890" stroke={INK} strokeWidth={28} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp(tq / 0.25)} />
        <path d="M250 560 C180 720 260 840 420 890" stroke={GOLD} strokeWidth={13} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp(tq / 0.25)} />
        {tq >= 0.25 && <path d="M0 0 L-60 -36 L-48 0 L-60 36 Z" transform="translate(440,896) rotate(18)" fill={GOLD} stroke={INK} strokeWidth={8} strokeLinejoin="round" />}
      </svg>}

      {tq >= T.holes + 0.15 && tq < T.breath - 0.05 && <Card age={tq - T.holes - 0.15} label="THE PET ROCK · 1975" big="$3.95" src="a rock in a box" />}
      {tq >= T.million + 0.1 && tq < T.mil - 0.08 && <Card age={tq - T.million - 0.1} label="PET ROCKS SOLD" big={fmt(Math.round(interpolate(tq, [T.million + 0.2, T.sold + 0.2], [0, 1500000], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) })))} src="in months · source: CBC, CNN Money" />}
      <Pow age={tq - T.breath - 0.25} text="BREATHING HOLES!" />
      <Pow age={tq - T.sat + 0.05} text="OBEYS!" rot={6} />
      <Pow age={tq - T.stay - 0.15} text="PERFECT!" />
      <Pow age={tq - T.dead - 0.2} text="TOO GOOD!" rot={7} />
      <Pow age={tq - T.mil} text="MILLIONAIRE!" />

      {chunk && tq < IRIS && <div style={{ position: "absolute", top: 1560, left: 60, right: 170, textAlign: "center" }}>
        <span style={{ display: "inline-block", padding: "12px 28px", background: "#1a130b", border: `6px solid ${CREAM}`, borderRadius: 18, fontFamily: KID_FONT, fontWeight: 700, fontSize: 80, lineHeight: 1.1, color: CREAM, letterSpacing: 2, transform: `scale(${t - chunk[0].start < 0.08 ? 0.9 + (t - chunk[0].start) * 1.25 : 1})` }}>
          {chunk.map((w, k) => <span key={k} style={{ color: w.keyword || /\d/.test(w.display) ? GOLD : undefined }}>{(k ? " " : "") + w.display.replace(/^…/, "").toUpperCase()}</span>)}</span></div>}

      <FilmOverlay seed={ffr} />
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: flick }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs><mask id="irisPR"><rect width={1080} height={1920} fill="#fff" /><circle cx={540} cy={1060} r={iris} fill="#000" /></mask></defs>
        <rect width={1080} height={1920} fill="#0b0805" mask="url(#irisPR)" />
      </svg>

      {/* outro: THE END → follow + mini rocks, everybody laughing */}
      {outro && <AbsoluteFill style={{ background: "radial-gradient(#efe4cc, #b9a681)" }}>
        <RetroCtx.Provider value={true}>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
            <RetroDefs />
            <g filter="url(#retroInk)">
              {head("snarky", { x: 790, y: 800, s: 0.85 }, { outro: true })}
              {head("gary", { x: 270, y: 1130, s: 1.05 }, { outro: true })}
              {head("rocky", { x: 565, y: 1260, s: 0.66 }, { outro: true })}
              {head("bouncy", { x: 850, y: 1160, s: 0.95 }, { outro: true })}
              <g transform="translate(230,760) rotate(-10)"><MiniRock s={0.8} /></g>
            </g>
          </svg>
        </RetroCtx.Provider>
        <div style={{ position: "absolute", top: 300, width: 1080, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, color: INK, transform: `scale(${ease(((tq - END) % 1.1) / 0.2, 2)})` }}>
          <div style={{ fontSize: tq < FOLLOW ? 130 : 96, lineHeight: 1.05, padding: "0 60px" }}>{tq < FOLLOW ? "THE END" : "FOLLOW FOR MORE!"}</div>
          {tq >= FOLLOW + 0.6 && <div style={{ fontSize: 56, marginTop: 20 }}>DID YOU FIND THE MINI ROCKS?</div>}
        </div>
        <FilmOverlay seed={ffr + 7} />
      </AbsoluteFill>}

      <div style={{ position: "absolute", top: 60, left: 50, padding: "6px 16px", border: `4px solid ${CREAM}`, borderRadius: 12, fontFamily: KID_FONT, fontWeight: 700, fontSize: 30, color: CREAM, background: "#1a130bcc", letterSpacing: 2 }}>AI BOUNCE · THE PET ROCK</div>
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: interpolate(t, [DUR - 0.2, DUR], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
    </AbsoluteFill>
  );
};
