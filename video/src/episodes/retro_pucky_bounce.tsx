// "Pucky's Bounce" – ~12 s 1930s retro music special. Pucky raps + bounces on the beat of an original ragtime
// (scripts/make_pucky_bounce_music.py, 130 BPM), Clubby deflates him with the fact (NHL pucks are frozen so they
// don't bounce – NHL.com "Professor of the Puck"), slaps him into an ice block, Pucky: "I'm just cool." → dance outro.
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import WORDS_RAW from "../data/pucky_bounce_words.json";
import { KID_FONT, RetroCtx, useKidFont } from "../heads/Heads";
import { DRAW, Mood, mouthOpen } from "../mascots/Gang";
import { W, clamp, ease } from "./heads_cupday";
import { FilmOverlay, RetroDefs } from "./retro_sheet";
import { Octo, Set, Word } from "./retro_puckyday";

const FPS = 60, BEAT = 60 / 130;
const INK = "#1f1810";
const RAW = WORDS_RAW as W[];
// where each voice line lands on the timeline (seconds) – the Boings sit on beats 1 and 3
const PLACE: Record<string, number> = { p_boing: BEAT, p_boing2: 3 * BEAT, p_watch: 4.5 * BEAT, c_frozen: 3.75, p_frozen: 7.55, p_cool: 8.45 };
const SRC: Record<string, [number, number]> = {};
RAW.forEach((w) => { const s = SRC[w.segment]; SRC[w.segment] = s ? [s[0], w.end] : [w.start, w.end]; });
const WORDS: W[] = RAW.map((w) => { const d = PLACE[w.segment] - SRC[w.segment][0]; return { ...w, start: w.start + d, end: w.end + d }; });
const seg = (id: string) => WORDS.find((w) => w.segment === id)!.start;
const wIn = (id: string, d: string) => WORDS.find((w) => w.segment === id && w.display.toLowerCase().replace(/[^a-z0-9']/g, "").startsWith(d))!.start;
const T = {
  watch: seg("p_watch"), bounceW: wIn("p_watch", "bounce"), clubby: seg("c_frozen"), frozenW: wIn("c_frozen", "frozen"), dont: wIn("c_frozen", "don't"),
  whack: 6.62, frozen: seg("p_frozen"), cool: wIn("p_cool", "cool"), crack: 9.75,
};
const FOLLOW = 10.5, END = 12.75;
export const RETRO_PUCKY_BOUNCE_FRAMES = Math.round(END * FPS);
const DUR = END;
type Who = "pucky" | "clubby";
const CODE: Record<string, Who> = { p: "pucky", c: "clubby" };
const rnd = (k: number) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const SEGWORDS: Record<string, W[]> = {};
WORDS.forEach((w) => { (SEGWORDS[w.segment] ??= []).push(w); });
const CHUNKS: W[][] = (() => {
  const out: W[][] = []; let cur: W[] = [];
  WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (cur.length === 3 || /[.?!,:]$/.test(w.display) || !n || n.segment !== w.segment) { out.push(cur); cur = []; } });
  return out;
})();
/** bounce height on the beat: touches the ice on every beat, highest between beats. */
const hopOnBeat = (t: number, h: number) => Math.abs(Math.sin(Math.PI * t / BEAT)) * h;

const Notes: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => <g>{[0, 1, 2, 3].map((i) => {
  const a = (t * 0.8 + i / 4) % 1, side = i % 2 ? 1 : -1;
  return <text key={i} x={x + side * (170 + a * 90) * s + Math.sin(t * 4 + i) * 20} y={y - 60 * s - a * 260 * s} textAnchor="middle" fontFamily="serif" fontWeight={700} fontSize={74 * s} fill="#efe4cc" stroke={INK} strokeWidth={6} paintOrder="stroke" opacity={a < 0.15 ? a / 0.15 : 1 - (a - 0.15) / 0.85}>{i % 2 ? "♫" : "♪"}</text>;
})}</g>;
const Stars: React.FC<{ x: number; y: number; t: number; r?: number }> = ({ x, y, t, r = 120 }) => <g>{[0, 1, 2, 3].map((i) => {
  const a = t * 5 + i * Math.PI / 2;
  return <text key={i} x={x + Math.cos(a) * r} y={y + Math.sin(a) * r * 0.3} fontSize={60} fontFamily={KID_FONT} fontWeight={700} fill="#efe4cc" stroke={INK} strokeWidth={6} paintOrder="stroke" textAnchor="middle">★</text>;
})}</g>;
/** see-through ice block with frost and a crack that grows (k 0..1), then shatters (sh 0..1). */
const IceBlock: React.FC<{ x: number; y: number; w: number; h: number; crack: number; sh: number }> = ({ x, y, w, h, crack, sh }) => {
  if (sh >= 1) return null;
  const pieces = [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1.3], [0, 1.2]];
  if (sh > 0) return <g>{pieces.map(([dx, dy], i) => <g key={i} transform={`translate(${x + dx * sh * 420},${y + dy * sh * 360 + sh * sh * 500}) rotate(${(i % 2 ? 1 : -1) * sh * 200})`} opacity={1 - sh}>
    <path d="M-70 -60 L60 -70 L80 50 L-50 70 Z" fill="#e3edf0" stroke={INK} strokeWidth={7} opacity={0.9} /></g>)}</g>;
  return <g>
    <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={18} fill="#dfeaee" fillOpacity={0.3} stroke={INK} strokeWidth={9} />
    <path d={`M${x - w / 2 + 30} ${y - h / 2 + 40} l70 0 M${x - w / 2 + 30} ${y - h / 2 + 70} l40 0`} stroke="#fff" strokeWidth={12} strokeLinecap="round" />
    {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${x - w / 2 + 40 + i * (w - 80) / 5} ${y + h / 2 - 8} l-14 -26 l28 0 Z`} fill="#fff" stroke={INK} strokeWidth={4} />)}
    {crack > 0 && <path d={`M${x + 20} ${y - h / 2} l-30 ${h * 0.2} l40 ${h * 0.15} l-50 ${h * 0.25 * crack} l30 ${h * 0.25 * crack}`} stroke={INK} strokeWidth={7} fill="none" strokeLinejoin="round" />}
  </g>;
};
const Card: React.FC<{ top: number; age: number; big: string; small: string; src?: string; rot?: number }> = ({ top, age, big, small, src, rot = 3 }) => age < 0 ? null : (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", fontFamily: KID_FONT, fontWeight: 700 }}>
    <div style={{ transform: `scale(${ease(age / 0.22, 2.2)}) rotate(${rot}deg)`, padding: "10px 40px 16px", background: "#1a130b", color: "#efe4cc", border: "8px solid #efe4cc", borderRadius: 24, textAlign: "center", maxWidth: 860 }}>
      <div style={{ fontSize: 88, lineHeight: 1.05, color: "#f5c542" }}>{big}</div>
      <div style={{ fontSize: 40, letterSpacing: 2 }}>{small}</div>
      {src && <div style={{ fontSize: 26, color: "#bfae8a" }}>source: {src}</div>}</div></div>
);

type Sc = "bounce" | "clubby" | "whack" | "frozen" | "dance";
type Shot = { from: number; sc: Sc; cam: [number, number, number] };
const SHOTS: Shot[] = [
  { from: 0, sc: "bounce", cam: [540, 1200, 1.0] },
  { from: T.watch - 0.05, sc: "bounce", cam: [600, 1250, 1.3] },
  { from: T.clubby - 0.12, sc: "clubby", cam: [330, 1260, 1.45] },
  { from: T.dont - 0.05, sc: "clubby", cam: [300, 1230, 1.8] },
  { from: T.whack - 0.35, sc: "whack", cam: [540, 1250, 1.0] },
  { from: T.frozen - 0.25, sc: "frozen", cam: [600, 1290, 1.3] },
  { from: T.cool - 0.05, sc: "frozen", cam: [620, 1270, 1.65] },
  { from: T.crack - 0.05, sc: "dance", cam: [540, 1200, 1.0] },
];
type Cast = { who: Who; x: number; y: number; s?: number; mood?: Mood; flip?: boolean; rot?: number; hop?: number; sq?: number; arm?: number; shiver?: boolean };

export const RetroPuckyBounce: React.FC = () => {
  useKidFont();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const tq = Math.floor(t * 12) / 12;
  const ffr = Math.floor(t * 12);
  const cur = WORDS.find((w) => t >= w.start - 0.04 && t <= w.end + 0.12);
  const spk = cur ? CODE[cur.segment[0]] : null;
  const segId = cur?.segment ?? null;
  const mouth = (who: string) => (spk === who && segId ? mouthOpen(SEGWORDS[segId], tq) : 0);

  const si = SHOTS.reduce((k, s, i) => (tq >= s.from ? i : k), 0);
  const S = SHOTS[si];
  const [sx, sy, sz] = S.cam;
  const cz = sz, cx = Math.min(Math.max(sx, 540 / cz), 1080 - 540 / cz), cy = Math.min(Math.max(sy, 960 / cz), 1920 - 960 / cz);
  const jx = (rnd(ffr) - 0.5) * 6, jy = (rnd(ffr + 99) - 0.5) * 8;
  const shake = S.sc === "whack" && tq >= T.whack && tq < T.whack + 0.25 ? (rnd(ffr * 5) - 0.5) * 40 : 0;
  const cam = `translate(${540 - cx * cz + jx + shake}, ${960 - cy * cz + jy}) scale(${cz})`;

  const FLOOR = 1430; // y of Pucky's origin when touching the ice
  const cast: Cast[] = [];
  let props: React.ReactNode = null;
  const sc = S.sc;
  // the bounce: hop height on every beat, squash when touching down
  const ph = (t / BEAT) % 1;
  const contact = ph < 0.1 || ph > 0.92;
  if (sc === "bounce") {
    const landK = clamp(t / 0.25);
    const h = t < 0.25 ? (1 - landK) * 900 : hopOnBeat(t, 300);
    cast.push({ who: "pucky", x: 620, y: FLOOR, s: 1.05, mood: tq >= T.bounceW ? "proud" : "laugh", hop: h, sq: contact ? 0.16 : -0.05, arm: Math.sin(2 * Math.PI * t / BEAT) * 50, rot: Math.sin(Math.PI * t / BEAT) * 8 });
    cast.push({ who: "clubby", x: 170, y: 1360, s: 0.9, mood: "grumpy", arm: -30 });
    props = <g>
      <Notes x={620} y={1080 - h * 0.5} t={tq} s={0.8} />
      {[BEAT, 3 * BEAT].map((b) => <Word key={b} x={b < 1 ? 400 : 800} y={820} age={tq - b} text="BOING!" size={120} rot={b < 1 ? -10 : 8} />)}
      <Word x={600} y={800} age={tq - T.bounceW} text="BOUNCE!" size={120} rot={-4} />
      {contact && t > 0.3 && <path d="M480 1580 l-50 -20 M760 1580 l50 -20 M620 1592 v30" stroke={INK} strokeWidth={8} strokeLinecap="round" />}
    </g>;
  } else if (sc === "clubby") {
    cast.push({ who: "pucky", x: 780, y: FLOOR, s: 0.9, mood: "laugh", hop: hopOnBeat(t, 260), sq: contact ? 0.14 : 0, arm: Math.sin(2 * Math.PI * t / BEAT) * 50 });
    cast.push({ who: "clubby", x: 300, y: 1340, s: 1.05, mood: tq >= T.dont ? "angry" : "grumpy" });
    props = <g>
      <Octo x={120} y={1640} t={tq} s={0.45} />
      {tq >= T.dont && <path d="M190 1040 l-30 -40 M300 1015 v-50 M410 1040 l30 -40" stroke={INK} strokeWidth={10} strokeLinecap="round" />}
    </g>;
  } else if (sc === "whack") {
    // wind-up then Clubby swings his whole stick-body; Pucky rockets off with speed lines
    const wind = tq < T.whack ? -clamp((tq - T.whack + 0.35) / 0.3) * 35 : 0;
    const swing = tq >= T.whack ? interpolate(tq, [T.whack, T.whack + 0.12, T.whack + 0.6], [-35, 55, 20], { extrapolateRight: "clamp" }) : wind;
    const fly = clamp((tq - T.whack) / 0.55);
    const px = 470 + fly * 900, py = FLOOR - Math.sin(fly * Math.PI * 0.8) * 420;
    cast.push({ who: "clubby", x: 260, y: 1340, s: 1.05, mood: tq >= T.whack ? "determined" : "angry", rot: swing, arm: 40 });
    cast.push({ who: "pucky", x: px, y: py, s: 0.95, mood: tq >= T.whack ? "shock" : "laugh", rot: fly * 900, hop: tq < T.whack ? hopOnBeat(t, 120) : 0 });
    props = <g>
      {tq >= T.whack && fly < 1 && [0, 1, 2].map((i) => <path key={i} d={`M${px - 520} ${py - 40 + i * 50} H${px - 170}`} stroke={INK} strokeWidth={10} strokeLinecap="round" opacity={0.7} />)}
      <Word x={560} y={1020} age={tq - T.whack} text="WHACK!" size={150} rot={-8} />
      {tq >= T.whack && tq < T.whack + 0.4 && <circle cx={420} cy={1420} r={60 + (tq - T.whack) * 600} fill="none" stroke={INK} strokeWidth={10} opacity={1 - (tq - T.whack) / 0.4} />}
    </g>;
  } else if (sc === "frozen") {
    const coolOn = tq >= T.cool;
    cast.push({ who: "clubby", x: 170, y: 1370, s: 0.8, mood: coolOn ? "grumpy" : "laugh" });
    cast.push({ who: "pucky", x: 640, y: 1400, s: 0.9, mood: coolOn ? "wink" : "scared", shiver: !coolOn, arm: -20 });
    props = <g>
      <Stars x={640} y={1120} t={tq} r={150} />
      <Word x={640} y={1050} age={tq - T.cool - 0.4} text="BA-DUM-TSS!" size={74} rot={-5} />
      {coolOn && [0, 1, 2].map((i) => { const a = (tq * 1.5 + i / 3) % 1; return <text key={i} x={790 + i * 50} y={1180 - a * 120} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={56} fill="#fff" stroke={INK} strokeWidth={4} paintOrder="stroke" opacity={1 - a}>✦</text>; })}
      <Octo x={330} y={1640} t={tq} s={0.42} />
    </g>;
  } else {
    const k = (tq - T.crack);
    cast.push({ who: "pucky", x: 660, y: FLOOR, s: 1.0, mood: "laugh", hop: hopOnBeat(t, 280), sq: contact ? 0.16 : -0.04, arm: Math.sin(2 * Math.PI * t / BEAT) * 60, rot: Math.sin(Math.PI * t / BEAT) * 10 });
    cast.push({ who: "clubby", x: 270, y: 1350, s: 0.95, mood: "laugh", hop: hopOnBeat(t + BEAT / 2, 120), rot: Math.sin(2 * Math.PI * t / BEAT) * 14, arm: Math.sin(2 * Math.PI * t / BEAT) * 50 });
    props = <g>
      <IceBlock x={660} y={1390} w={440} h={420} crack={1} sh={clamp(k / 0.5)} />
      <Notes x={540} y={1100} t={tq} />
      <Octo x={980} y={880} t={tq} s={0.5} />
    </g>;
  }

  const draw = (c: Cast) => {
    const Dr = DRAW[c.who];
    const talk = spk === c.who;
    const open = mouth(c.who);
    const sh = c.shiver ? Math.sin(t * 90) * 5 : 0;
    const bounce = talk && c.hop === undefined ? Math.abs(Math.sin(tq * 14)) * 14 : 0;
    const sq = c.sq ?? (talk ? open * 0.08 : 0);
    const arm = c.arm !== undefined ? c.arm + (talk ? Math.sin(tq * 16) * 20 : 0) : talk ? Math.sin(tq * 16) * 26 : Math.sin(tq * 4 + c.x) * 8;
    const s = (c.s ?? 1) * 1.55;
    const shadowK = 1 - Math.min(1, (c.hop ?? 0) / 600);
    return <g key={c.who}>
      {c.hop !== undefined && <ellipse cx={c.x} cy={c.y + 150 * s * 0.85} rx={130 * s * 0.8 * (0.5 + shadowK * 0.5)} ry={16 * s * 0.6} fill={INK} opacity={0.3 * shadowK} />}
      <g transform={`translate(${c.x + sh},${c.y - bounce - (c.hop ?? 0)}) rotate(${c.rot ?? 0}) scale(${s * (c.flip ? -1 : 1) * (1 + sq)},${s * (1 - sq)})`}>
        {c.hop === undefined && <ellipse cx={0} cy={150} rx={120} ry={14} fill={INK} opacity={0.3} />}
        <Dr p={{ open, blink: (ffr + Math.round(c.x)) % 37 === 0, look: spk && spk !== c.who ? 10 : 0, arm, mood: c.mood ?? "talk", t: tq }} />
      </g>
    </g>;
  };

  const chunk = CHUNKS.find((c, k) => t >= c[0].start - 0.04 && t < (CHUNKS[k + 1]?.[0].start ?? 99) - 0.04 && t <= c[c.length - 1].end + 0.4);
  const flick = 0.05 + rnd(ffr * 3) * 0.08;
  const outro = tq >= FOLLOW;
  const iris = interpolate(tq, [END - 0.55, END - 0.1], [1400, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // music: loud on the bounce, ducked under Clubby, record-stop on WHACK, back in for the dance (same clock → beats stay locked)
  const musicVol = (f: number) => { const tt = f / FPS; return tt < T.watch ? 0.6 : tt < T.clubby ? 0.4 : tt < T.whack ? 0.14 : tt < T.crack ? 0 : 0.7; };

  return (
    <AbsoluteFill style={{ background: "#0b0805", overflow: "hidden" }}>
      {Object.keys(PLACE).map((id) => <Sequence key={id} from={Math.round(PLACE[id] * FPS)}><Audio src={staticFile("ep/pucky_bounce_retro.mp3")} startFrom={Math.max(0, Math.round((SRC[id][0] - 0.03) * FPS))} endAt={Math.round((SRC[id][1] + 0.08) * FPS)} /></Sequence>)}
      <Audio src={staticFile("music_pucky_bounce.mp3")} volume={musicVol} />
      <Audio src={staticFile("sfx/film_crackle_long.wav")} volume={0.22} />
      <Audio src={staticFile("brand/boing.wav")} volume={0.6} />
      {Array.from({ length: Math.floor(T.whack / BEAT) }).map((_, i) => i >= 1 && i % 2 === 0 && <Sequence key={i} from={Math.round(i * BEAT * FPS)} durationInFrames={30}><Audio src={staticFile("sfx/boing.wav")} volume={0.18} /></Sequence>)}
      <Sequence from={Math.round(0.4 * FPS)} durationInFrames={Math.round(3 * FPS)}><Audio src={staticFile("sfx/crowd.wav")} volume={0.15} /></Sequence>
      {SHOTS.slice(1).map((s) => <Sequence key={s.from} from={Math.round(s.from * FPS)} durationInFrames={30}><Audio src={staticFile("whoosh.wav")} volume={0.25} /></Sequence>)}
      <Sequence from={Math.round((T.frozenW + 0.05) * FPS)} durationInFrames={60}><Audio src={staticFile("sfx/chime.wav")} volume={0.45} /></Sequence>
      <Sequence from={Math.round(T.whack * FPS)} durationInFrames={40}><Audio src={staticFile("sfx/scratch.wav")} volume={0.55} /></Sequence>
      <Sequence from={Math.round(T.whack * FPS)} durationInFrames={60}><Audio src={staticFile("brand/impact.wav")} volume={0.7} /></Sequence>
      <Sequence from={Math.round((T.whack + 0.05) * FPS)} durationInFrames={50}><Audio src={staticFile("whoosh.wav")} volume={0.6} /></Sequence>
      <Sequence from={Math.round((T.frozen - 0.3) * FPS)} durationInFrames={40}><Audio src={staticFile("pop.wav")} volume={0.5} /></Sequence>
      <Sequence from={Math.round((T.cool + 0.4) * FPS)} durationInFrames={70}><Audio src={staticFile("brand/rimshot.wav")} volume={0.6} /></Sequence>
      <Sequence from={Math.round((T.cool + 0.6) * FPS)} durationInFrames={90}><Audio src={staticFile("sfx/crowd.wav")} volume={0.3} /></Sequence>
      <Sequence from={Math.round(T.crack * FPS)} durationInFrames={50}><Audio src={staticFile("sfx/shutter.mp3")} volume={0.5} /></Sequence>
      <Sequence from={Math.round(T.crack * FPS)} durationInFrames={50}><Audio src={staticFile("brand/impact.wav")} volume={0.4} /></Sequence>

      <RetroCtx.Provider value={true}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <RetroDefs />
          <g transform={cam}>
            <g filter="url(#retroInk)">
              <Set bg="rink" t={tq} />
              {sc === "frozen" && <rect x={0} y={880} width={1080} height={1040} fill="#dfeaee" opacity={0.35} />}
              {props}
              {cast.map(draw)}
              {sc === "frozen" && <IceBlock x={640} y={1390} w={440} h={420} crack={tq >= T.cool + 0.6 ? clamp((tq - T.cool - 0.6) / 0.5) : 0} sh={0} />}
            </g>
          </g>
        </svg>
      </RetroCtx.Provider>

      {chunk && !outro && <div style={{ position: "absolute", top: 1560, left: 60, right: 170, textAlign: "center" }}>
        <span style={{ display: "inline-block", padding: "12px 28px", background: "#1a130b", border: "6px solid #efe4cc", borderRadius: 18, fontFamily: KID_FONT, fontWeight: 700, fontSize: 80, lineHeight: 1.1, color: "#efe4cc", letterSpacing: 2, transform: `scale(${t - chunk[0].start < 0.08 ? 0.9 + (t - chunk[0].start) * 1.25 : 1})` }}>
          {chunk.map((w, k) => <span key={k} style={{ color: w.keyword ? "#f5c542" : undefined }}>{(k ? " " : "") + w.display.replace(/^…/, "").toUpperCase()}</span>)}</span></div>}

      {sc === "clubby" && <Card top={250} age={tq - T.frozenW} big="NHL PUCKS ARE FROZEN" small="BEFORE GAMES · LESS BOUNCE" src="NHL.com" rot={-2} />}

      {/* hook text */}
      {tq < T.clubby - 0.1 && <div style={{ position: "absolute", top: 170, left: 50, right: 50, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700 }}>
        <div style={{ display: "inline-block", padding: "14px 30px", background: "#efe4cc", color: INK, border: `8px solid ${INK}`, borderRadius: 20, fontSize: 84, lineHeight: 1.05, transform: `rotate(-2deg) scale(${ease(t / 0.2, 2)})`, boxShadow: `10px 10px 0 ${INK}` }}>PUCKY CAN'T<br />STOP <span style={{ color: "#b07d12" }}>BOUNCING!</span></div></div>}

      {outro && <div style={{ position: "absolute", top: 230, width: 1080, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, color: INK }}>
        <div style={{ display: "inline-block", padding: "14px 34px", background: "#efe4cc", border: `8px solid ${INK}`, borderRadius: 22, boxShadow: `10px 10px 0 ${INK}`, transform: `rotate(-2deg) scale(${ease((tq - FOLLOW) / 0.2, 2)})` }}>
          <div style={{ fontSize: 92, lineHeight: 1.05 }}>FOLLOW FOR MORE!</div>
          {tq >= FOLLOW + 0.8 && <div style={{ fontSize: 52, marginTop: 10, color: "#8a5f0a" }}>DID YOU FIND THE OCTOPUS?</div>}
        </div></div>}

      <FilmOverlay seed={ffr} />
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: flick }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs><mask id="irisPB"><rect width={1080} height={1920} fill="#fff" /><circle cx={540} cy={1100} r={iris} fill="#000" /></mask></defs>
        <rect width={1080} height={1920} fill="#0b0805" mask="url(#irisPB)" />
      </svg>
      <div style={{ position: "absolute", top: 60, left: 50, padding: "6px 16px", border: "4px solid #efe4cc", borderRadius: 12, fontFamily: KID_FONT, fontWeight: 700, fontSize: 30, color: "#efe4cc", background: "#1a130bcc", letterSpacing: 2 }}>ZAM · PUCKY'S BOUNCE</div>
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: interpolate(t, [DUR - 0.1, DUR], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
    </AbsoluteFill>
  );
};
