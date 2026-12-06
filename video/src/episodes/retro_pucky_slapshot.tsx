// "Pucky's Slap Shot" – ~11 s 1930s retro special. Clubby ("Sticky") gushes about real slap shots, Pucky begs
// "Do it!", a huge wind-up → SLAP → Pucky rockets into the net screaming with joy: "Again! AGAIN!"
// Fact card: hardest NHL skills-competition shot 108.8 mph (Zdeno Chara, 2012) – NHL.com.
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import WORDS_RAW from "../data/pucky_slapshot_words.json";
import { KID_FONT, RetroCtx, useKidFont } from "../heads/Heads";
import { DRAW, Mood, mouthOpen } from "../mascots/Gang";
import { W, clamp, ease } from "./heads_cupday";
import { FilmOverlay, RetroDefs } from "./retro_sheet";
import { Octo, Set, Word } from "./retro_puckyday";

const FPS = 60, BEAT = 60 / 130;
const INK = "#1f1810";
const RAW = WORDS_RAW as W[];
const PLACE: Record<string, number> = { c_real: 0.45, c_love: 2.95, p_do: 4.4, p_whee: 6.05, p_again: 8.0 };
const SRC: Record<string, [number, number]> = {};
RAW.forEach((w) => { const s = SRC[w.segment]; SRC[w.segment] = s ? [s[0], w.end] : [w.start, w.end]; });
const WHEE_LEN = 1.45; // the whee is a stretched, echoed copy (pucky_slapshot_whee.mp3)
const WORDS: W[] = RAW.map((w) => {
  const d = PLACE[w.segment] - SRC[w.segment][0];
  return w.segment === "p_whee" ? { ...w, start: PLACE.p_whee, end: PLACE.p_whee + WHEE_LEN - 0.15 } : { ...w, start: w.start + d, end: w.end + d };
});
const seg = (id: string) => WORDS.find((w) => w.segment === id)!.start;
const wIn = (id: string, d: string) => WORDS.find((w) => w.segment === id && w.display.toLowerCase().replace(/[^a-z0-9']/g, "").startsWith(d))!.start;
const T = { real: wIn("c_real", "real"), love: seg("c_love"), loveW: wIn("c_love", "love"), doIt: seg("p_do"), wind: 5.2, slap: 6.0, goal: 6.3, again: seg("p_again") };
const FOLLOW = 9.0, END = 11.2;
export const RETRO_PUCKY_SLAPSHOT_FRAMES = Math.round(END * FPS);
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
const hopOnBeat = (t: number, h: number) => Math.abs(Math.sin(Math.PI * t / BEAT)) * h;

const NX = 880, NY = 1400; // net mouth centre on the ice
const Net: React.FC<{ bulge: number; light: boolean }> = ({ bulge, light }) => {
  const b = bulge * 70;
  return <g>
    {/* goal light */}
    <rect x={NX + 40} y={NY - 420} width={70} height={60} rx={10} fill={light ? "#efe4cc" : "#6d5f48"} stroke={INK} strokeWidth={7} />
    {light && [0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${NX + 75} ${NY - 390} l${Math.cos(i * 1.05) * 90} ${Math.sin(i * 1.05) * 60 - 30}`} stroke={INK} strokeWidth={6} strokeLinecap="round" />)}
    <path d={`M${NX + 75} ${NY - 360} V${NY - 300}`} stroke={INK} strokeWidth={6} />
    {/* back mesh */}
    <path d={`M${NX - 120} ${NY - 300} Q${NX + 120 + b} ${NY - 260} ${NX + 160 + b} ${NY - 120} Q${NX + 170 + b} ${NY - 20} ${NX + 120} ${NY + 40} L${NX - 120} ${NY + 40} Z`} fill="#e6dcc6" stroke={INK} strokeWidth={6} />
    {Array.from({ length: 7 }).map((_, i) => <path key={`v${i}`} d={`M${NX - 100 + i * 34} ${NY - 290 + i * 4} Q${NX - 60 + i * 40 + b * (i / 6)} ${NY - 120} ${NX - 100 + i * 36} ${NY + 36}`} stroke="#9a8b6c" strokeWidth={4} fill="none" />)}
    {Array.from({ length: 6 }).map((_, i) => <path key={`h${i}`} d={`M${NX - 120} ${NY - 250 + i * 50} Q${NX + 40 + b} ${NY - 240 + i * 50} ${NX + 140 + b * 0.9} ${NY - 210 + i * 45}`} stroke="#9a8b6c" strokeWidth={4} fill="none" />)}
    {/* frame (front posts + crossbar) */}
    <path d={`M${NX - 130} ${NY + 40} V${NY - 300} H${NX + 60} V${NY + 40}`} stroke={INK} strokeWidth={30} fill="none" strokeLinejoin="round" />
    <path d={`M${NX - 130} ${NY + 40} V${NY - 300} H${NX + 60} V${NY + 40}`} stroke="#8a3b2c" strokeWidth={16} fill="none" strokeLinejoin="round" />
    <path d={`M${NX - 160} ${NY + 46} H${NX + 180}`} stroke="#8a3b2c" strokeWidth={8} opacity={0.6} />
  </g>;
};
const Stars: React.FC<{ x: number; y: number; t: number; r?: number }> = ({ x, y, t, r = 120 }) => <g>{[0, 1, 2, 3].map((i) => {
  const a = t * 5 + i * Math.PI / 2;
  return <text key={i} x={x + Math.cos(a) * r} y={y + Math.sin(a) * r * 0.3} fontSize={60} fontFamily={KID_FONT} fontWeight={700} fill="#efe4cc" stroke={INK} strokeWidth={6} paintOrder="stroke" textAnchor="middle">★</text>;
})}</g>;
const Hearts: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => <g>{[0, 1, 2, 3].map((i) => {
  const a = (t * 0.9 + i / 4) % 1;
  return <text key={i} x={x + (i % 2 ? 1 : -1) * (90 + a * 60)} y={y - a * 220} textAnchor="middle" fontSize={70} fontFamily="serif" fill="#efe4cc" stroke={INK} strokeWidth={6} paintOrder="stroke" opacity={1 - a}>♥</text>;
})}</g>;
const Card: React.FC<{ top: number; age: number; big: string; small: string; src?: string; rot?: number }> = ({ top, age, big, small, src, rot = 3 }) => age < 0 ? null : (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", fontFamily: KID_FONT, fontWeight: 700 }}>
    <div style={{ transform: `scale(${ease(age / 0.22, 2.2)}) rotate(${rot}deg)`, padding: "10px 40px 16px", background: "#1a130b", color: "#efe4cc", border: "8px solid #efe4cc", borderRadius: 24, textAlign: "center", maxWidth: 860 }}>
      <div style={{ fontSize: 88, lineHeight: 1.05, color: "#f5c542" }}>{big}</div>
      <div style={{ fontSize: 40, letterSpacing: 2 }}>{small}</div>
      {src && <div style={{ fontSize: 26, color: "#bfae8a" }}>source: {src}</div>}</div></div>
);

type Sc = "talk" | "love" | "do" | "shot" | "again" | "outro";
type Shot = { from: number; sc: Sc; cam: [number, number, number] };
const SHOTS: Shot[] = [
  { from: 0, sc: "talk", cam: [540, 1200, 1.0] },
  { from: T.real - 0.05, sc: "talk", cam: [330, 1250, 1.45] },
  { from: T.love - 0.1, sc: "love", cam: [320, 1230, 1.75] },
  { from: T.doIt - 0.1, sc: "do", cam: [560, 1300, 1.6] },
  { from: T.wind - 0.05, sc: "shot", cam: [540, 1200, 1.0] },
  { from: T.again - 0.15, sc: "again", cam: [850, 1260, 1.6] },
  { from: FOLLOW - 0.05, sc: "outro", cam: [540, 1200, 1.0] },
];
type Cast = { who: Who; x: number; y: number; s?: number; mood?: Mood; flip?: boolean; rot?: number; hop?: number; sq?: number; arm?: number; pivot?: number };

export const RetroPuckySlapShot: React.FC = () => {
  useKidFont();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const tq = Math.floor(t * 12) / 12;
  const ffr = Math.floor(t * 12);
  const cur = WORDS.find((w) => t >= w.start - 0.04 && t <= w.end + 0.12);
  const spk = cur ? CODE[cur.segment[0]] : null;
  const segId = cur?.segment ?? null;
  const mouth = (who: string) => (spk === who && segId ? (segId === "p_whee" ? 0.9 + Math.sin(tq * 30) * 0.1 : mouthOpen(SEGWORDS[segId], tq)) : 0);

  const si = SHOTS.reduce((k, s, i) => (tq >= s.from ? i : k), 0);
  const S = SHOTS[si];
  const [sx, sy, sz] = S.cam;
  const cz = sz, cx = Math.min(Math.max(sx, 540 / cz), 1080 - 540 / cz), cy = Math.min(Math.max(sy, 960 / cz), 1920 - 960 / cz);
  const jx = (rnd(ffr) - 0.5) * 6, jy = (rnd(ffr + 99) - 0.5) * 8;
  const shake = tq >= T.goal && tq < T.goal + 0.35 ? (rnd(ffr * 5) - 0.5) * 44 : 0;
  const cam = `translate(${540 - cx * cz + jx + shake}, ${960 - cy * cz + jy}) scale(${cz})`;

  const FLOOR = 1430;
  const cast: Cast[] = [];
  let props: React.ReactNode = null;
  const sc = S.sc;
  const ph = (t / BEAT) % 1;
  const contact = ph < 0.1 || ph > 0.92;
  const inNet = tq >= T.goal;
  let netBulge = 0, light = false;
  if (sc === "talk") {
    cast.push({ who: "clubby", x: 300, y: 1340, s: 1.05, mood: tq >= T.real ? "proud" : "talk", arm: tq >= T.real ? 30 : 0 });
    cast.push({ who: "pucky", x: 640, y: FLOOR, s: 0.9, mood: "smug", hop: hopOnBeat(t, 40) });
    props = <g><Word x={330} y={980} age={tq - T.real - 0.3} text="SLAP SHOT!" size={96} rot={-6} /><Octo x={110} y={1660} t={tq} s={0.45} /></g>;
  } else if (sc === "love") {
    cast.push({ who: "clubby", x: 300, y: 1340, s: 1.05, mood: "love", arm: -50, rot: Math.sin(tq * 6) * 6 });
    cast.push({ who: "pucky", x: 680, y: FLOOR, s: 0.9, mood: "wow" });
    props = <g><Hearts x={300} y={1060} t={tq} /><Word x={330} y={960} age={tq - T.loveW} text="LOVE!" size={110} rot={6} /></g>;
  } else if (sc === "do") {
    cast.push({ who: "clubby", x: 230, y: 1340, s: 1.0, mood: "smug" });
    cast.push({ who: "pucky", x: 600, y: FLOOR, s: 1.0, mood: "starry", hop: hopOnBeat(t * 1.6, 160), sq: contact ? 0.15 : -0.05, arm: Math.sin(tq * 20) * 50 });
    props = <Word x={620} y={1000} age={tq - T.doIt - 0.4} text="DO IT!" size={110} rot={-6} />;
  } else if (sc === "shot") {
    // slow dramatic wind-up, then the swing; Pucky rockets into the net
    const wind = tq < T.slap ? -ease(clamp((tq - T.wind) / 0.75), 1.5) * 32 : 0;
    const swing = tq >= T.slap ? interpolate(tq, [T.slap, T.slap + 0.1, T.slap + 0.7], [-32, 38, 14], { extrapolateRight: "clamp" }) : wind;
    const fly = clamp((tq - T.slap) / (T.goal - T.slap));
    const px = interpolate(fly, [0, 1], [560, NX - 10]), py = FLOOR - Math.sin(fly * Math.PI) * 120 - fly * 60;
    netBulge = inNet ? Math.max(0, 1 - (tq - T.goal) / 0.6) * Math.abs(Math.cos((tq - T.goal) * 18)) + 0.15 : 0;
    light = inNet && Math.floor(tq * 6) % 2 === 0;
    cast.push({ who: "clubby", x: 230, y: 1340, s: 1.0, mood: tq >= T.slap ? "determined" : "angry", rot: swing, arm: 40, flip: true });
    cast.push({ who: "pucky", x: inNet ? NX - 20 + Math.sin(tq * 30) * 6 : px, y: inNet ? FLOOR - 60 : py, s: inNet ? 0.7 : 0.85, mood: tq < T.slap ? "starry" : inNet ? "laugh" : "shock", rot: inNet ? 15 : fly * 1080, sq: inNet ? 0.1 : 0 });
    props = <g>
      {tq < T.slap && <text x={540} y={1000} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={70} fill={INK} opacity={0.65}>*w i n d . . . u p*</text>}
      {tq >= T.slap && !inNet && [0, 1, 2].map((i) => <path key={i} d={`M${px - 520} ${py - 40 + i * 50} H${px - 150}`} stroke={INK} strokeWidth={10} strokeLinecap="round" opacity={0.7} />)}
      <Word x={420} y={1050} age={tq - T.slap} text="SLAP!" size={160} rot={-8} />
      <Word x={760} y={900} age={tq - T.goal} text="GOAL!!" size={130} rot={6} />
      {inNet && <Stars x={NX - 20} y={FLOOR - 230} t={tq} r={120} />}
      {tq >= T.slap && tq < T.slap + 0.35 && <circle cx={520} cy={1440} r={50 + (tq - T.slap) * 600} fill="none" stroke={INK} strokeWidth={10} opacity={1 - (tq - T.slap) / 0.35} />}
    </g>;
  } else if (sc === "again") {
    light = Math.floor(tq * 6) % 2 === 0; netBulge = 0.15;
    cast.push({ who: "clubby", x: 230, y: 1340, s: 1.0, mood: "shock" });
    cast.push({ who: "pucky", x: NX - 20, y: FLOOR - 60 - hopOnBeat(t * 2, 30), s: 0.75, mood: "starry", rot: Math.sin(tq * 12) * 10, arm: 60 + Math.sin(tq * 24) * 30 });
    props = <g><Stars x={NX - 20} y={FLOOR - 240} t={tq} r={110} /><Octo x={1030} y={1640} t={tq} s={0.4} /></g>;
  } else {
    light = Math.floor(tq * 6) % 2 === 0;
    cast.push({ who: "clubby", x: 260, y: 1340, s: 0.95, mood: "laugh", hop: hopOnBeat(t + BEAT / 2, 110), rot: Math.sin(2 * Math.PI * t / BEAT) * 14, arm: Math.sin(2 * Math.PI * t / BEAT) * 50 });
    cast.push({ who: "pucky", x: 640, y: FLOOR, s: 0.95, mood: "laugh", hop: hopOnBeat(t, 260), sq: contact ? 0.16 : -0.04, arm: Math.sin(2 * Math.PI * t / BEAT) * 60, rot: Math.sin(Math.PI * t / BEAT) * 10 });
    props = <Octo x={60} y={1010} t={tq} s={0.45} />;
  }

  const draw = (c: Cast) => {
    const Dr = DRAW[c.who];
    const talk = spk === c.who;
    const open = mouth(c.who);
    const bounce = talk && c.hop === undefined ? Math.abs(Math.sin(tq * 14)) * 14 : 0;
    const sq = c.sq ?? (talk ? open * 0.08 : 0);
    const arm = c.arm !== undefined ? c.arm + (talk ? Math.sin(tq * 16) * 20 : 0) : talk ? Math.sin(tq * 16) * 26 : Math.sin(tq * 4 + c.x) * 8;
    const s = (c.s ?? 1) * 1.55;
    const shadowK = 1 - Math.min(1, (c.hop ?? 0) / 600);
    // Clubby rotates around his blade (bottom) so the swing reads as a slap shot
    const rotO = c.who === "clubby" ? `rotate(${c.rot ?? 0} 0 ${110 * s})` : `rotate(${c.rot ?? 0})`;
    return <g key={c.who}>
      <ellipse cx={c.x} cy={c.y + 150 * s * 0.85} rx={130 * s * 0.8 * (0.5 + shadowK * 0.5)} ry={16 * s * 0.6} fill={INK} opacity={0.3 * shadowK} />
      <g transform={`translate(${c.x},${c.y - bounce - (c.hop ?? 0)}) ${rotO} scale(${s * (c.flip ? -1 : 1) * (1 + sq)},${s * (1 - sq)})`}>
        <Dr p={{ open, blink: (ffr + Math.round(c.x)) % 37 === 0, look: spk && spk !== c.who ? 10 : 0, arm, mood: c.mood ?? "talk", t: tq }} />
      </g>
    </g>;
  };

  const chunk = CHUNKS.find((c, k) => t >= c[0].start - 0.04 && t < (CHUNKS[k + 1]?.[0].start ?? 99) - 0.04 && t <= c[c.length - 1].end + 0.4);
  const flick = 0.05 + rnd(ffr * 3) * 0.08;
  const outro = tq >= FOLLOW;
  const iris = interpolate(tq, [END - 0.55, END - 0.1], [1400, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const musicVol = (f: number) => { const tt = f / FPS; return tt < 0.45 ? 0.6 : tt < T.wind ? 0.2 : tt < T.slap ? 0 : tt < T.again ? 0.55 : tt < FOLLOW ? 0.3 : 0.7; };

  return (
    <AbsoluteFill style={{ background: "#0b0805", overflow: "hidden" }}>
      {Object.keys(PLACE).filter((id) => id !== "p_whee").map((id) => <Sequence key={id} from={Math.round(PLACE[id] * FPS)}><Audio src={staticFile("ep/pucky_slapshot_retro.mp3")} startFrom={Math.max(0, Math.round((SRC[id][0] - 0.03) * FPS))} endAt={Math.round((SRC[id][1] + 0.08) * FPS)} /></Sequence>)}
      <Sequence from={Math.round(PLACE.p_whee * FPS)}><Audio src={staticFile("ep/pucky_slapshot_whee.mp3")} /></Sequence>
      <Audio src={staticFile("music_pucky_bounce.mp3")} volume={musicVol} />
      <Audio src={staticFile("sfx/film_crackle_long.wav")} volume={0.22} />
      <Sequence from={0} durationInFrames={Math.round(2 * FPS)}><Audio src={staticFile("sfx/crowd.wav")} volume={0.2} /></Sequence>
      {SHOTS.slice(1).map((s) => <Sequence key={s.from} from={Math.round(s.from * FPS)} durationInFrames={30}><Audio src={staticFile("whoosh.wav")} volume={0.25} /></Sequence>)}
      <Sequence from={Math.round(T.loveW * FPS)} durationInFrames={50}><Audio src={staticFile("sfx/chime.wav")} volume={0.4} /></Sequence>
      <Sequence from={Math.round(T.doIt * FPS)} durationInFrames={40}><Audio src={staticFile("sfx/boing.wav")} volume={0.3} /></Sequence>
      <Sequence from={Math.round(T.wind * FPS)} durationInFrames={50}><Audio src={staticFile("brand/riser.wav")} volume={0.45} /></Sequence>
      <Sequence from={Math.round(T.slap * FPS)} durationInFrames={60}><Audio src={staticFile("brand/impact.wav")} volume={0.8} /></Sequence>
      <Sequence from={Math.round((T.slap + 0.02) * FPS)} durationInFrames={50}><Audio src={staticFile("whoosh.wav")} volume={0.7} /></Sequence>
      <Sequence from={Math.round(T.goal * FPS)} durationInFrames={120}><Audio src={staticFile("sfx/horn.wav")} volume={0.45} /></Sequence>
      <Sequence from={Math.round((T.goal + 0.1) * FPS)} durationInFrames={150}><Audio src={staticFile("sfx/crowd.wav")} volume={0.4} /></Sequence>
      <Sequence from={Math.round((T.again + 0.8) * FPS)} durationInFrames={70}><Audio src={staticFile("brand/rimshot.wav")} volume={0.5} /></Sequence>

      <RetroCtx.Provider value={true}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <RetroDefs />
          <g transform={cam}>
            <g filter="url(#retroInk)">
              <Set bg="rink" t={tq} />
              {sc !== "outro" && sc !== "love" && sc !== "talk" ? <Net bulge={netBulge} light={light} /> : sc === "outro" ? <g transform="translate(130,0)"><Net bulge={0} light={light} /></g> : null}
              {props}
              {cast.map(draw)}
            </g>
          </g>
        </svg>
      </RetroCtx.Provider>

      {chunk && !outro && <div style={{ position: "absolute", top: 1560, left: 60, right: 170, textAlign: "center" }}>
        <span style={{ display: "inline-block", padding: "12px 28px", background: "#1a130b", border: "6px solid #efe4cc", borderRadius: 18, fontFamily: KID_FONT, fontWeight: 700, fontSize: 80, lineHeight: 1.1, color: "#efe4cc", letterSpacing: 2, transform: `scale(${t - chunk[0].start < 0.08 ? 0.9 + (t - chunk[0].start) * 1.25 : 1})` }}>
          {chunk.map((w, k) => <span key={k} style={{ color: w.keyword ? "#f5c542" : undefined }}>{(k ? " " : "") + w.display.replace(/^…/, "").toUpperCase()}</span>)}</span></div>}

      {(sc === "shot" || sc === "again") && <Card top={250} age={tq - T.goal - 0.25} big="SLAP SHOTS: 100+ MPH" small="RECORD 108.8 MPH · CHARA, 2012" src="NHL.com" rot={-2} />}

      {tq < T.real - 0.1 && <div style={{ position: "absolute", top: 170, left: 50, right: 50, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700 }}>
        <div style={{ display: "inline-block", padding: "14px 30px", background: "#efe4cc", color: INK, border: `8px solid ${INK}`, borderRadius: 20, fontSize: 84, lineHeight: 1.05, transform: `rotate(-2deg) scale(${ease(t / 0.2, 2)})`, boxShadow: `10px 10px 0 ${INK}` }}>PUCKY WANTS<br />TO BE <span style={{ color: "#b07d12" }}>SHOT?!</span></div></div>}

      {outro && <div style={{ position: "absolute", top: 230, width: 1080, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, color: INK }}>
        <div style={{ display: "inline-block", padding: "14px 34px", background: "#efe4cc", border: `8px solid ${INK}`, borderRadius: 22, boxShadow: `10px 10px 0 ${INK}`, transform: `rotate(-2deg) scale(${ease((tq - FOLLOW) / 0.2, 2)})` }}>
          <div style={{ fontSize: 92, lineHeight: 1.05 }}>FOLLOW FOR MORE!</div>
          {tq >= FOLLOW + 0.8 && <div style={{ fontSize: 52, marginTop: 10, color: "#8a5f0a" }}>DID YOU FIND THE OCTOPUS?</div>}
        </div></div>}

      <FilmOverlay seed={ffr} />
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: flick }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs><mask id="irisPS"><rect width={1080} height={1920} fill="#fff" /><circle cx={540} cy={1100} r={iris} fill="#000" /></mask></defs>
        <rect width={1080} height={1920} fill="#0b0805" mask="url(#irisPS)" />
      </svg>
      <div style={{ position: "absolute", top: 60, left: 50, padding: "6px 16px", border: "4px solid #efe4cc", borderRadius: 12, fontFamily: KID_FONT, fontWeight: 700, fontSize: 30, color: "#efe4cc", background: "#1a130bcc", letterSpacing: 2 }}>ZAM · SLAP SHOT!</div>
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: interpolate(t, [END - 0.1, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
    </AbsoluteFill>
  );
};
