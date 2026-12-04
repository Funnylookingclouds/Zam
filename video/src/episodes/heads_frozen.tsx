// ZAM Heads pilot – "Frozen Pucky" (head-only kids style, local Kokoro voices).
// Facts: NHL pucks are frozen before games (less bounce, faster slide); a game uses ~15–20 pucks (NHL.com).
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import WORDS_RAW from "../data/heads_frozen_words.json";
import ENV from "../data/heads_frozen_env.json";
import { Bouncer, CandyRink, HEADS, HeadP, INK, KID_FONT, KidCaption, Mood, PuckyHead, useKidFont, Who } from "../heads/Heads";
import { Watermark } from "../zam/Arena2";

type W = { word: string; display: string; start: number; end: number; segment: string; keyword: boolean };
const WORDS = WORDS_RAW as W[];
const ENVS = ENV as Record<string, number[]>;
const FPS = 60;
const VO_END = WORDS[WORDS.length - 1].end;
const OUTRO = VO_END + 0.45;
export const HEADS_FROZEN_FRAMES = Math.round((OUTRO + 3) * FPS);
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const segStart = (id: string) => WORDS.find((w) => w.segment === id)!.start;
const wordAt = (d: string) => WORDS.find((w) => w.display.toLowerCase().startsWith(d))!.start;
const CODE: Record<string, Who> = { p: "pucky", z: "zam", h: "helmy", b: "biscuit", c: "clubby", a: "agenty" };

const T = {
  freezer: wordAt("freezer"), cream: segStart("z_cream"), bounce: segStart("h_bounce"), cool: segStart("p_cool"), teeth: segStart("b_teeth"),
  ccool: segStart("p_ccool"), twenty: segStart("h_twenty"), sign: segStart("a_sign"), winter: segStart("c_winter"), still: segStart("b_still"),
};
const CHATTER = T.teeth + 0.75; // cut to Pucky's chattering teeth mid-line

// stage ---------------------------------------------------------------------
const POS: Record<Who, { x: number; y: number; s: number }> = {
  helmy: { x: 190, y: 1000, s: 0.86 }, zam: { x: 540, y: 975, s: 0.86 }, clubby: { x: 890, y: 1000, s: 0.86 },
  agenty: { x: 196, y: 1400, s: 0.98 }, pucky: { x: 540, y: 1370, s: 1.1 }, biscuit: { x: 886, y: 1400, s: 0.98 },
};
type Shot = { from: number; who?: Who; at?: [number, number]; z: number; whip?: boolean };
const SHOTS: Shot[] = [
  { from: 0, who: "pucky", z: 1.55 },
  { from: T.cream - 0.05, who: "zam", z: 1.7, whip: true },
  { from: T.bounce - 0.05, who: "helmy", z: 1.6, whip: true },
  { from: T.cool - 0.05, who: "pucky", z: 1.6, whip: true },
  { from: T.teeth - 0.05, who: "biscuit", z: 1.65, whip: true },
  { from: CHATTER, who: "pucky", z: 1.85 },
  { from: T.twenty - 0.05, who: "helmy", z: 1.55, whip: true },
  { from: T.sign - 0.05, who: "agenty", z: 1.6, whip: true },
  { from: T.winter - 0.05, who: "clubby", z: 1.7, whip: true },
  { from: T.still - 0.1, at: [700, 1180], z: 1.18, whip: true },
  { from: OUTRO, at: [540, 1180], z: 1.0 },
];
const PUNCH = [T.freezer, wordAt("cool."), T.twenty + 1.0, T.still];

// little props --------------------------------------------------------------
const Frost: React.FC<{ t: number; k: number }> = ({ t, k }) => (
  <g opacity={k}>
    <path d="M-175 -95 L-175 95 Q-175 160 0 160 Q175 160 175 95 L175 -95 Z" fill="#bfe9ff" opacity={0.35} />
    <path d="M-175 -60 Q-120 -40 -80 -70 Q-30 -30 20 -66 Q80 -36 120 -70 Q150 -44 175 -60" fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" opacity={0.85} />
    {[-140, -90, -40, 20, 70, 130].map((x, i) => <path key={x} d={`M${x - 12} 152 L${x} ${190 + (i % 3) * 22 + Math.sin(t * 2 + i) * 3} L${x + 12} 152 Z`} fill="#dff6ff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />)}
    {[[-210, -60], [210, 10], [-200, 120], [220, -140]].map(([x, y], i) => (
      <g key={i} transform={`translate(${x},${y + Math.sin(t * 3 + i) * 10}) rotate(${t * 60 + i * 30})`} stroke="#fff" strokeWidth={6} strokeLinecap="round">
        <path d="M-18 0 L18 0 M-9 -15 L9 15 M-9 15 L9 -15" /></g>))}
  </g>
);
const IceCream: React.FC<{ k: number; t: number }> = ({ k, t }) => (
  <g transform={`scale(${k}) rotate(${Math.sin(t * 6) * 8})`}>
    <path d="M-50 0 L0 150 L50 0 Z" fill="#e7a964" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M-35 20 L25 90 M-10 0 L35 60 M30 15 L-20 80" stroke="#b8793e" strokeWidth={5} />
    <circle cx={-26} cy={-20} r={42} fill="#ff9ec4" stroke={INK} strokeWidth={8} />
    <circle cx={28} cy={-24} r={40} fill="#c6f1ff" stroke={INK} strokeWidth={8} />
    <circle cx={0} cy={-68} r={40} fill="#fff3b0" stroke={INK} strokeWidth={8} />
    <circle cx={4} cy={-118} r={14} fill="#ff3d5a" stroke={INK} strokeWidth={6} />
  </g>
);
const Octo: React.FC<{ t: number; s?: number }> = ({ t, s = 1 }) => (
  <g transform={`scale(${s}) translate(0,${Math.sin(t * 4) * 6})`}>
    {[-36, -18, 0, 18, 36].map((x, i) => <path key={x} d={`M${x} 20 q${8 + Math.sin(t * 6 + i) * 8} 24 0 44`} stroke="#ff5fa2" strokeWidth={12} fill="none" strokeLinecap="round" />)}
    <ellipse cx={0} cy={0} rx={46} ry={40} fill="#ff7ab6" stroke={INK} strokeWidth={6} />
    <circle cx={-15} cy={-4} r={8} fill={INK} /><circle cx={15} cy={-4} r={8} fill={INK} />
    <path d="M-10 14 Q0 22 10 14" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
);
const IceBlock: React.FC<{ k: number }> = ({ k }) => (
  <g opacity={clamp(k * 1.5)} transform={`scale(${0.7 + 0.3 * Easing.out(Easing.back(2))(clamp(k))})`}>
    <rect x={-220} y={-240} width={440} height={460} rx={40} fill="#bfe9ff" fillOpacity={0.55} stroke="#ffffff" strokeWidth={12} />
    <rect x={-220} y={-240} width={440} height={460} rx={40} fill="none" stroke={INK} strokeWidth={8} />
    <path d="M-170 -190 L-80 -190 M-180 -150 L-150 -150" stroke="#fff" strokeWidth={18} strokeLinecap="round" opacity={0.9} />
    <path d="M150 120 L190 60 L170 30" stroke="#fff" strokeWidth={8} fill="none" opacity={0.8} />
  </g>
);
const Card: React.FC<{ age: number; children: React.ReactNode; top?: number }> = ({ age, children, top = 250 }) => {
  const s = age < 0.18 ? interpolate(age, [0, 0.18], [0.3, 1.1]) : interpolate(age, [0.18, 0.3], [1.1, 1], { extrapolateRight: "clamp" });
  return <div style={{ position: "absolute", top, left: 70, width: 840, padding: "26px 30px", background: "#fffdf4", border: `10px solid ${INK}`, borderRadius: 44,
    boxShadow: `0 14px 0 ${INK}`, transform: `scale(${s}) rotate(${Math.sin(age * 3) * 1.5}deg)`, fontFamily: KID_FONT, fontWeight: 700, color: INK, textAlign: "center" }}>{children}</div>;
};

// captions: 1–3 word chunks -------------------------------------------------------
const CHUNKS: W[][] = (() => {
  const out: W[][] = []; let cur: W[] = [];
  WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (cur.length === 3 || /[.?!,]$/.test(w.display) || !n || n.segment !== w.segment) { out.push(cur); cur = []; } });
  return out;
})();

export const HeadsFrozen: React.FC = () => {
  useKidFont();
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const t = frame / fps;
  const si = SHOTS.reduce((k, s, i) => (t >= s.from ? i : k), 0);
  const S = SHOTS[si], nextFrom = SHOTS[si + 1]?.from ?? HEADS_FROZEN_FRAMES / FPS;
  const p = clamp((t - S.from) / (nextFrom - S.from));
  const [tx, ty] = S.who ? [POS[S.who].x, POS[S.who].y - 40] : S.at!;
  const punch = PUNCH.reduce((m, s) => Math.max(m, t > s && t < s + 0.22 ? Math.sin(((t - s) / 0.22) * Math.PI) * 0.07 : 0), 0);
  const z = S.z * (1 + p * 0.05) + punch;
  const whip = SHOTS.reduce((m, s) => (s.whip ? Math.max(m, clamp(1 - Math.abs(t - s.from) / 0.07)) : m), 0);
  const whipDir = si % 2 ? 1 : -1;
  const cx = Math.min(Math.max(tx, 540 / z), 1080 - 540 / z), cy = Math.min(Math.max(ty, 1060 / z), 1920 - 860 / z);
  void whipDir;
  const camT = `translate(${540 - cx * z}px, ${1060 - cy * z}px) scale(${z})`;

  const cur = WORDS.find((w) => t >= w.start - 0.04 && t <= w.end + 0.15);
  const speaker = cur ? CODE[cur.segment[0]] : null;
  const env = (who: string) => ENVS[who]?.[frame] ?? 0;
  const icy = clamp((t - T.freezer) / 0.3);
  const chatter = (t > CHATTER && t < T.ccool + 1.0);
  const frozenC = clamp((t - (T.still + 0.15)) / 0.25);
  const outro = t >= OUTRO;
  const cheer = outro || (t > T.still + 0.3);

  const moodOf = (w: Who): Mood => {
    if (outro) return "laugh";
    if (w === "pucky") return t < T.freezer ? "happy" : t < T.cream ? "shock" : t < T.cool ? "sad" : t < T.teeth ? "smug" : t < T.twenty ? "sad" : t < T.sign ? "shock" : t < T.winter ? "star" : t < T.still ? "happy" : "laugh";
    if (w === "zam") return t >= T.cream && t < T.bounce ? "love" : t > T.still + 0.3 ? "laugh" : "happy";
    if (w === "helmy") return t >= T.bounce && t < T.cool ? "star" : t >= T.twenty && t < T.sign ? "star" : t > T.still + 0.3 ? "laugh" : "happy";
    if (w === "biscuit") return t >= T.still ? "smug" : "bored";
    if (w === "clubby") return frozenC > 0 ? "shock" : t >= T.winter ? "angry" : "angry";
    return t >= T.sign && t < T.winter ? "wink" : t > T.still + 0.3 ? "laugh" : "smug";
  };
  const order: Who[] = ["helmy", "zam", "clubby", "agenty", "pucky", "biscuit"];
  const hopOn = (w: Who) => { // hop at line starts
    const starts = WORDS.filter((x, i) => CODE[x.segment[0]] === w && (i === 0 || WORDS[i - 1].segment !== x.segment)).map((x) => x.start);
    return starts.reduce((m, s) => Math.max(m, t > s && t < s + 0.35 ? Math.sin(((t - s) / 0.35) * Math.PI) * 70 : 0), 0);
  };

  const chunk = CHUNKS.find((c, k) => t >= c[0].start - 0.04 && t < (CHUNKS[k + 1]?.[0].start ?? 99) - 0.04 && t <= c[c.length - 1].end + 0.5);
  const card1 = t >= T.bounce + 0.3 && t < T.cool - 0.1, card2 = t >= T.twenty + 0.9 && t < T.sign - 0.1, grid = t >= T.sign + 0.25 && t < T.winter - 0.05;

  return (
    <AbsoluteFill style={{ background: "#5b6cff", overflow: "hidden" }}>
      <Audio src={staticFile("ep/heads_frozen.mp3")} />
      <Audio src={staticFile("music_happy.mp3")} volume={(f) => (f / FPS < OUTRO ? 0.2 : 0.4)} />
      {SHOTS.filter((s) => s.whip).map((s) => <Sequence key={s.from} from={Math.max(0, Math.round((s.from - 0.05) * FPS))} durationInFrames={40}><Audio src={staticFile("whoosh.wav")} volume={0.35} /></Sequence>)}
      {[T.freezer, T.cream + 0.2, T.still + 0.15].map((s) => <Sequence key={s} from={Math.round(s * FPS)} durationInFrames={30}><Audio src={staticFile("pop.wav")} volume={0.55} /></Sequence>)}
      {[T.bounce + 0.3, T.twenty + 0.9].map((s) => <Sequence key={s} from={Math.round(s * FPS)} durationInFrames={60}><Audio src={staticFile("sfx/chime.wav")} volume={0.35} /></Sequence>)}
      <Sequence from={Math.round((T.sign + 1.0) * FPS)} durationInFrames={40}><Audio src={staticFile("sfx/shutter.mp3")} volume={0.6} /></Sequence>
      <Sequence from={Math.round((T.still + 0.15) * FPS)} durationInFrames={60}><Audio src={staticFile("sfx/scrape.wav")} volume={0.5} /></Sequence>
      <Sequence from={Math.round((T.still + 0.4) * FPS)}><Audio src={staticFile("sfx/crowd.wav")} volume={0.45} /></Sequence>

      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: camT, filter: whip ? `blur(${whip * 10}px)` : undefined }}>
        <CandyRink t={t} cheer={cheer ? 1 : 0} confetti={outro ? 1 : 0} />
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {/* hidden octopus #1 in the crowd, #2 peeking over the boards later */}
          <g transform="translate(700,560)"><Octo t={t} s={0.8} /></g>
          {t > T.twenty && <g transform={`translate(1000,${770 - clamp((t - T.twenty) / 0.4) * 40})`}><Octo t={t} s={0.6} /></g>}
          {order.map((w) => {
            const P = POS[w]; const H = HEADS[w] as React.FC<HeadP & { visor?: number; shades?: number }>;
            const talking = speaker === w;
            const talkV = w === "pucky" && chatter && !talking ? (Math.sin(t * 60) > 0 ? 0.7 : 0) : talking ? env(w[0]) : 0;
            const look: [number, number] = speaker && speaker !== w ? [clamp((POS[speaker].x - P.x) / 500, -1, 1) * 0.8, clamp((POS[speaker].y - P.y) / 500, -1, 1) * 0.6] : [0, 0];
            const shiver = w === "pucky" && (chatter || (icy > 0 && t < T.cool)) ? Math.sin(t * 70) * 4 : 0;
            const tilt = shiver + (w === "clubby" && t >= T.winter && frozenC === 0 ? Math.sin(t * 30) * 3 : 0) + (talking ? Math.sin(t * 5) * 3 : 0);
            const blink = (t * 0.8 + P.x * 0.003) % 3 < 0.08 ? 1 : 0;
            const hop = (outro ? Math.abs(Math.sin(t * 9 + P.x)) * 55 : 0) + hopOn(w) + (talking ? env(w[0]) * 10 : 0);
            const sq = talking ? env(w[0]) * 0.5 : 0;
            return (
              <Bouncer key={w} x={P.x + shiver} y={P.y} s={P.s} hop={frozenC > 0 && w === "clubby" ? 0 : hop} squash={sq} tilt={frozenC > 0 && w === "clubby" ? 0 : tilt} t={t} float={frozenC > 0 && w === "clubby" ? 0 : 1}>
                <H t={frozenC > 0 && w === "clubby" ? T.still : t} mood={moodOf(w)} talk={talkV} look={look} blink={blink}
                  visor={w === "helmy" && ((t >= T.bounce && t < T.cool) || (t >= T.twenty && t < T.sign)) ? 1 : 0}
                  shades={w === "agenty" && t >= T.sign + 0.4 && t < T.winter ? clamp((t - T.sign - 0.4) / 0.2) : 0} />
                {w === "pucky" && icy > 0 && <Frost t={t} k={outro ? 0.5 : icy} />}
                {w === "zam" && t >= T.cream + 0.2 && t < T.bounce + 0.4 && <g transform="translate(230,-20)"><IceCream k={Easing.out(Easing.back(2))(clamp((t - T.cream - 0.2) / 0.25))} t={t} /></g>}
                {w === "clubby" && frozenC > 0 && <IceBlock k={frozenC} />}
              </Bouncer>
            );
          })}
        </svg>
      </div>

      {/* diegetic-style pop cards (screen space, kept above the heads) */}
      {card1 && <Card age={t - T.bounce - 0.3}>
        <div style={{ display: "flex", justifyContent: "space-around", alignItems: "center", fontSize: 64 }}>
          <div><svg width={150} height={150} viewBox="-75 -75 150 150"><ellipse cx={0} cy={20} rx={60} ry={22} fill="#30334a" stroke={INK} strokeWidth={7} /><path d="M0 -70 L0 -20 M-20 -38 L0 -16 L20 -38" stroke="#ff4d6d" strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg><div style={{ color: "#ff4d6d" }}>LESS<br />BOUNCE</div></div>
          <div><svg width={150} height={150} viewBox="-75 -75 150 150"><ellipse cx={-10} cy={20} rx={52} ry={20} fill="#30334a" stroke={INK} strokeWidth={7} /><path d={`M30 -30 L${70} -30 M52 -48 L72 -30 L52 -12`} stroke="#2bb673" strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d="M-70 -30 L10 -30" stroke="#2bb673" strokeWidth={8} strokeDasharray="12 12" /></svg><div style={{ color: "#2bb673" }}>MORE<br />SLIDE</div></div>
        </div>
      </Card>}
      {card2 && <Card age={t - T.twenty - 0.9}>
        <div style={{ fontSize: 170, lineHeight: 1, color: "#5b6cff", WebkitTextStroke: `8px ${INK}`, paintOrder: "stroke fill" }}>15–20</div>
        <div style={{ fontSize: 60 }}>PUCKS PER GAME</div>
        <div style={{ fontSize: 30, opacity: 0.6, marginTop: 6 }}>source: NHL.com</div>
      </Card>}
      {card2 && <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{Array.from({ length: 14 }).map((_, i) => {
        const a = t - T.twenty - 0.9 - i * 0.08; if (a < 0) return null; const x = 80 + ((i * 157) % 800), y = -60 + a * 900;
        return <ellipse key={i} cx={x} cy={y} rx={34} ry={13} fill="#30334a" stroke={INK} strokeWidth={5} transform={`rotate(${a * 200 + i * 30} ${x} ${y})`} />;
      })}</svg>}
      {grid && <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 20 }).map((_, i) => {
          const a = t - T.sign - 0.25 - i * 0.035; if (a < 0) return null;
          const c = i % 5, r = Math.floor(i / 5); const k = Easing.out(Easing.back(2.2))(clamp(a / 0.22));
          return <g key={i} transform={`translate(${150 + c * 175},${190 + r * 160}) scale(${0.36 * k}) rotate(${Math.sin(t * 8 + i) * 8})`}><PuckyHead t={t + i} mood={i % 3 === 0 ? "star" : i % 3 === 1 ? "laugh" : "happy"} /></g>;
        })}
        {t > T.sign + 1.0 && <g transform={`translate(540,520) rotate(-12) scale(${interpolate(t - T.sign - 1.0, [0, 0.12], [2.2, 1], { extrapolateRight: "clamp" })})`}>
          <rect x={-250} y={-80} width={500} height={160} rx={20} fill="none" stroke="#e8364f" strokeWidth={16} />
          <text x={0} y={42} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={120} fill="#e8364f">SIGNED!</text></g>}
      </svg>}

      {!outro && chunk && <KidCaption text={chunk.map((w) => w.display).join(" ")} age={t - chunk[0].start} color={chunk.some((w) => w.keyword) ? "#ffd23f" : "#fff"} y={1560} />}
      {outro && <KidCaption text={t < OUTRO + 1.4 ? "FOLLOW FOR MORE!" : "DID YOU FIND THE OCTOPUS?"} age={t < OUTRO + 1.4 ? t - OUTRO : t - OUTRO - 1.4} color="#ffd23f" y={250} />}
      <Watermark t={t} tag="FROZEN PUCKY" />
      {whip > 0 && <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: whip * 0.2 }} />}
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: interpolate(t, [HEADS_FROZEN_FRAMES / FPS - 0.3, HEADS_FROZEN_FRAMES / FPS], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
    </AbsoluteFill>
  );
};
