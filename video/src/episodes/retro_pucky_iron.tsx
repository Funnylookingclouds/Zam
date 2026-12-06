// "Pucky Pumps Iron" – ~12 s 1930s retro special. Pucky flexes with a "1 TON" barbell ("I'm a HEAVYWEIGHT!"),
// Biscuit deflates him ("You weigh six ounces." – NHL Rule 13: 5.5–6 oz), the scale barely moves,
// "…Six HEAVY ounces.", then Biscuit sneezes and Pucky blows away – WHEEEE! – and lands on Biscuit's head.
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import WORDS_RAW from "../data/pucky_iron_words.json";
import { KID_FONT, RetroCtx, useKidFont } from "../heads/Heads";
import { DRAW, Mood, mouthOpen } from "../mascots/Gang";
import { W, clamp, ease } from "./heads_cupday";
import { FilmOverlay, RetroDefs } from "./retro_sheet";
import { Octo, Set, Word } from "./retro_puckyday";

const FPS = 60, BEAT = 60 / 130;
const INK = "#1f1810";
const RAW = WORDS_RAW as W[];
const PLACE: Record<string, number> = { p_muscles: 0.5, b_six: 2.75, p_heavy: 5.1, b_achoo: 6.55, p_whee: 8.05 };
const SRC: Record<string, [number, number]> = {};
RAW.forEach((w) => { const s = SRC[w.segment]; SRC[w.segment] = s ? [s[0], w.end] : [w.start, w.end]; });
const WHEE_LEN = 1.45;
const WORDS: W[] = RAW.map((w) => {
  const d = PLACE[w.segment] - SRC[w.segment][0];
  return w.segment === "p_whee" ? { ...w, start: PLACE.p_whee, end: PLACE.p_whee + WHEE_LEN - 0.15 } : { ...w, start: w.start + d, end: w.end + d };
});
const seg = (id: string) => WORDS.find((w) => w.segment === id)!.start;
const wIn = (id: string, d: string) => WORDS.find((w) => w.segment === id && w.display.toLowerCase().replace(/[^a-z0-9']/g, "").startsWith(d))!.start;
const T = {
  heavyW: wIn("p_muscles", "heavyweight"), six: seg("b_six"), sixW: wIn("b_six", "six"), scale: 4.15, heavy: seg("p_heavy"), heavyHeavy: wIn("p_heavy", "heavy"),
  ah: seg("b_achoo"), achoo: wIn("b_achoo", "achoo"), land: 9.55,
};
const FOLLOW = 10.0, END = 12.2;
export const RETRO_PUCKY_IRON_FRAMES = Math.round(END * FPS);
type Who = "pucky" | "biscuit";
const CODE: Record<string, Who> = { p: "pucky", b: "biscuit" };
const rnd = (k: number) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const SEGWORDS: Record<string, W[]> = {};
WORDS.forEach((w) => { (SEGWORDS[w.segment] ??= []).push(w); });
const CHUNKS: W[][] = (() => {
  const out: W[][] = []; let cur: W[] = [];
  WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (cur.length === 3 || /[.?!,:]$/.test(w.display) || !n || n.segment !== w.segment) { out.push(cur); cur = []; } });
  return out;
})();
const hopOnBeat = (t: number, h: number) => Math.abs(Math.sin(Math.PI * t / BEAT)) * h;

/** giant cardboard barbell held over the head (screen coords: centre x, bar y). */
const Barbell: React.FC<{ x: number; y: number; tilt?: number }> = ({ x, y, tilt = 0 }) => <g transform={`translate(${x},${y}) rotate(${tilt})`}>
  <rect x={-330} y={-12} width={660} height={24} rx={10} fill="#8a8170" stroke={INK} strokeWidth={7} />
  {[-1, 1].map((s) => <g key={s}>
    <rect x={s * 250 - 40} y={-120} width={80} height={240} rx={18} fill="#3a342b" stroke={INK} strokeWidth={8} />
    <rect x={s * 320 - 26} y={-90} width={52} height={180} rx={14} fill="#3a342b" stroke={INK} strokeWidth={8} />
    <text x={s * 250} y={14} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={34} fill="#efe4cc" transform={`rotate(-90 ${s * 250} 0)`}>1 TON</text>
  </g>)}
</g>;
/** bathroom scale with a dial; needle angle k 0..1 of the way to "1 TON". */
const Scale: React.FC<{ x: number; y: number; k: number; label: boolean }> = ({ x, y, k, label }) => <g transform={`translate(${x},${y})`}>
  <rect x={-210} y={-40} width={420} height={90} rx={26} fill="#e6dcc6" stroke={INK} strokeWidth={8} />
  <path d="M200 0 H300 V-170" stroke={INK} strokeWidth={14} fill="none" strokeLinejoin="round" />
  <g transform="translate(300,-260)">
    <circle r={95} fill="#efe4cc" stroke={INK} strokeWidth={8} />
    {Array.from({ length: 9 }).map((_, i) => { const a = -120 + i * 30; return <path key={i} d="M0 -78 V-62" stroke={INK} strokeWidth={5} transform={`rotate(${a})`} />; })}
    <text x={-60} y={52} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={24} fill={INK}>0</text>
    <text x={58} y={52} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={22} fill={INK}>1 TON</text>
    <path d="M0 0 V-70" stroke="#8a3b2c" strokeWidth={8} strokeLinecap="round" transform={`rotate(${-120 + k * 240})`} />
    <circle r={10} fill={INK} />
    {label && <text x={0} y={-12} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={40} fill={INK} transform="translate(0,-110)">6 oz</text>}
  </g>
  <path d="M-120 -40 V-60 M120 -40 V-60" stroke={INK} strokeWidth={8} />
</g>;
const Sparks: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => <g>{[0, 1, 2, 3, 4].map((i) => {
  const a = (t * 1.6 + i / 5) % 1;
  return <text key={i} x={x + Math.cos(i * 1.3) * (120 + a * 120)} y={y + Math.sin(i * 1.3) * (60 + a * 60) - a * 60} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={56} fill="#fff" stroke={INK} strokeWidth={4} paintOrder="stroke" opacity={1 - a}>✦</text>;
})}</g>;
const Card: React.FC<{ top: number; age: number; big: string; small: string; src?: string; rot?: number }> = ({ top, age, big, small, src, rot = 3 }) => age < 0 ? null : (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", fontFamily: KID_FONT, fontWeight: 700 }}>
    <div style={{ transform: `scale(${ease(age / 0.22, 2.2)}) rotate(${rot}deg)`, padding: "10px 40px 16px", background: "#1a130b", color: "#efe4cc", border: "8px solid #efe4cc", borderRadius: 24, textAlign: "center", maxWidth: 860 }}>
      <div style={{ fontSize: 88, lineHeight: 1.05, color: "#f5c542" }}>{big}</div>
      <div style={{ fontSize: 40, letterSpacing: 2 }}>{small}</div>
      {src && <div style={{ fontSize: 26, color: "#bfae8a" }}>source: {src}</div>}</div></div>
);

type Sc = "flex" | "six" | "scale" | "heavy" | "achoo" | "fly" | "outro";
type Shot = { from: number; sc: Sc; cam: [number, number, number] };
const SHOTS: Shot[] = [
  { from: 0, sc: "flex", cam: [540, 1200, 1.0] },
  { from: T.heavyW - 0.05, sc: "flex", cam: [640, 1220, 1.35] },
  { from: T.six - 0.12, sc: "six", cam: [300, 1260, 1.6] },
  { from: T.scale - 0.05, sc: "scale", cam: [640, 1250, 1.25] },
  { from: T.heavy - 0.1, sc: "heavy", cam: [660, 1230, 1.45] },
  { from: T.ah - 0.1, sc: "achoo", cam: [380, 1260, 1.45] },
  { from: T.achoo + 0.05, sc: "fly", cam: [540, 1200, 1.0] },
  { from: FOLLOW - 0.05, sc: "outro", cam: [540, 1200, 1.0] },
];
type Cast = { who: Who; x: number; y: number; s?: number; mood?: Mood; flip?: boolean; rot?: number; hop?: number; sq?: number; arm?: number };

export const RetroPuckyIron: React.FC = () => {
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
  const shake = tq >= T.achoo && tq < T.achoo + 0.3 ? (rnd(ffr * 5) - 0.5) * 40 : 0;
  const cam = `translate(${540 - cx * cz + jx + shake}, ${960 - cy * cz + jy}) scale(${cz})`;

  const FLOOR = 1430;
  const BX = 280, BY = 1330; // Biscuit
  const cast: Cast[] = [];
  let props: React.ReactNode = null;
  let front: React.ReactNode = null;
  const sc = S.sc;
  const ph = (t / BEAT) % 1;
  const contact = ph < 0.1 || ph > 0.92;
  const pumpY = (k: number) => -Math.abs(Math.sin(Math.PI * t / BEAT)) * k; // barbell press on the beat
  if (sc === "flex") {
    const p = pumpY(60);
    cast.push({ who: "biscuit", x: BX - 60, y: BY, s: 0.85, mood: "tired" });
    const arm = 70 - p * 0.6;
    cast.push({ who: "pucky", x: 640, y: FLOOR, s: 1.0, mood: tq >= T.heavyW ? "proud" : "determined", arm, sq: contact ? 0.08 : 0 });
    front = <Barbell x={640 - 140 * 1.55} y={FLOOR - (72 + arm) * 1.55} tilt={Math.sin(tq * 3) * 4} />;
    props = <g><Sparks x={640} y={FLOOR - 120} t={tq} /><Word x={640} y={880} age={tq - T.heavyW} text="HEAVYWEIGHT!" size={100} rot={-5} /><Octo x={1000} y={1650} t={tq} s={0.42} /></g>;
  } else if (sc === "six") {
    cast.push({ who: "biscuit", x: BX, y: BY, s: 1.05, mood: "tired" });
    cast.push({ who: "pucky", x: 720, y: FLOOR, s: 1.0, mood: "shock", arm: 60 });
    props = <Word x={300} y={1000} age={tq - T.sixW - 0.2} text="6 OZ." size={110} rot={6} />;
  } else if (sc === "scale") {
    const k = interpolate(tq, [T.scale + 0.2, T.scale + 0.45, T.scale + 0.7], [0, 0.06, 0.02], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const drop = clamp((tq - T.scale) / 0.25);
    cast.push({ who: "pucky", x: 560, y: FLOOR - 90 - (1 - drop) * 260, s: 0.9, mood: tq < T.scale + 0.5 ? "determined" : "sweat", sq: drop >= 1 && tq < T.scale + 0.35 ? 0.12 : 0 });
    props = <Scale x={560} y={FLOOR + 40} k={k + Math.sin(tq * 30) * 0.004} label={tq >= T.scale + 0.5} />;
  } else if (sc === "heavy") {
    cast.push({ who: "pucky", x: 560, y: FLOOR - 90, s: 0.95, mood: tq >= T.heavyHeavy + 0.3 ? "wink" : "determined", arm: 70 + Math.sin(tq * 20) * 10, sq: tq >= T.heavyHeavy ? 0.06 : 0 });
    props = <g><Scale x={560} y={FLOOR + 40} k={0.02} label /><Sparks x={560} y={FLOOR - 250} t={tq} /><Word x={600} y={980} age={tq - T.heavyHeavy - 0.6} text="BA-DUM-TSS!" size={74} rot={-5} /></g>;
  } else if (sc === "achoo") {
    const build = clamp((tq - T.ah) / (T.achoo - T.ah));
    cast.push({ who: "biscuit", x: BX, y: BY, s: 1.05, mood: tq >= T.achoo ? "shock" : "sweat", rot: -build * 14, sq: -build * 0.08 });
    cast.push({ who: "pucky", x: 700, y: FLOOR, s: 0.9, mood: "smug" });
    props = <Word x={420} y={980} age={tq - T.achoo} text="ACHOO!!" size={130} rot={-6} />;
  } else if (sc === "fly") {
    // blown away: off to the right, loop over the arena, then plop onto Biscuit's head
    const k = clamp((tq - T.achoo - 0.05) / (T.land - T.achoo - 0.05));
    const landed = tq >= T.land;
    const px = landed ? BX : interpolate(k, [0, 0.35, 0.6, 1], [700, 1250, -200, BX]);
    const py = landed ? BY - 240 : interpolate(k, [0, 0.35, 0.6, 1], [FLOOR, 900, 700, BY - 240]);
    cast.push({ who: "biscuit", x: BX, y: BY, s: 1.0, mood: landed ? "tired" : "shock" });
    cast.push({ who: "pucky", x: px, y: py, s: 0.75, mood: landed ? "laugh" : "laugh", rot: landed ? 0 : k * 1440, sq: landed && tq < T.land + 0.2 ? 0.15 : 0 });
    props = <g>
      {tq < T.achoo + 0.5 && [0, 1, 2, 3].map((i) => <path key={i} d={`M${BX + 180} ${BY - 60 + i * 30} q${200 + (tq - T.achoo) * 600} ${-20 + i * 10} ${400 + (tq - T.achoo) * 1000} 0`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.6} />)}
      <Word x={760} y={900} age={tq - T.land} text="PLOP!" size={110} rot={8} />
    </g>;
  } else {
    cast.push({ who: "biscuit", x: 300, y: BY, s: 0.95, mood: "laugh", hop: hopOnBeat(t + BEAT / 2, 80), rot: Math.sin(2 * Math.PI * t / BEAT) * 8 });
    cast.push({ who: "pucky", x: 680, y: FLOOR, s: 0.95, mood: "laugh", hop: hopOnBeat(t, 240), sq: contact ? 0.16 : -0.04, arm: Math.sin(2 * Math.PI * t / BEAT) * 60, rot: Math.sin(Math.PI * t / BEAT) * 10 });
    props = <Octo x={60} y={1010} t={tq} s={0.45} />;
  }

  const draw = (c: Cast) => {
    const Dr = DRAW[c.who];
    const talk = spk === c.who;
    const open = mouth(c.who);
    const bounce = talk && c.hop === undefined ? Math.abs(Math.sin(tq * 14)) * 10 : 0;
    const sq = c.sq ?? (talk ? open * 0.08 : 0);
    const arm = c.arm !== undefined ? c.arm : talk ? Math.sin(tq * 16) * 26 : Math.sin(tq * 4 + c.x) * 8;
    const s = (c.s ?? 1) * 1.55;
    const shadowK = 1 - Math.min(1, (c.hop ?? 0) / 600);
    const air = c.who === "pucky" && (sc === "fly" || sc === "scale" || sc === "heavy");
    return <g key={c.who}>
      {!air && <ellipse cx={c.x} cy={c.y + 150 * s * 0.85} rx={130 * s * 0.8 * (0.5 + shadowK * 0.5)} ry={16 * s * 0.6} fill={INK} opacity={0.3 * shadowK} />}
      <g transform={`translate(${c.x},${c.y - bounce - (c.hop ?? 0)}) rotate(${c.rot ?? 0}) scale(${s * (c.flip ? -1 : 1) * (1 + sq)},${s * (1 - sq)})`}>
        <Dr p={{ open, blink: (ffr + Math.round(c.x)) % 37 === 0, look: spk && spk !== c.who ? 10 : 0, arm, mood: c.mood ?? "talk", t: tq }} />
      </g>
    </g>;
  };

  const chunk = CHUNKS.find((c, k) => t >= c[0].start - 0.04 && t < (CHUNKS[k + 1]?.[0].start ?? 99) - 0.04 && t <= c[c.length - 1].end + 0.4);
  const flick = 0.05 + rnd(ffr * 3) * 0.08;
  const outro = tq >= FOLLOW;
  const iris = interpolate(tq, [END - 0.55, END - 0.1], [1400, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const musicVol = (f: number) => { const tt = f / FPS; return tt < T.six - 0.1 ? 0.55 : tt < T.achoo ? 0 : tt < FOLLOW ? 0.4 : 0.7; };

  return (
    <AbsoluteFill style={{ background: "#0b0805", overflow: "hidden" }}>
      {Object.keys(PLACE).filter((id) => id !== "p_whee").map((id) => <Sequence key={id} from={Math.round(PLACE[id] * FPS)}><Audio src={staticFile("ep/pucky_iron_retro.mp3")} startFrom={Math.max(0, Math.round((SRC[id][0] - 0.03) * FPS))} endAt={Math.round((SRC[id][1] + 0.08) * FPS)} /></Sequence>)}
      <Sequence from={Math.round(PLACE.p_whee * FPS)}><Audio src={staticFile("ep/pucky_iron_whee.mp3")} /></Sequence>
      <Audio src={staticFile("music_pucky_bounce.mp3")} volume={musicVol} />
      <Audio src={staticFile("sfx/film_crackle_long.wav")} volume={0.22} />
      <Sequence from={Math.round(0.3 * FPS)} durationInFrames={Math.round(2 * FPS)}><Audio src={staticFile("sfx/crowd.wav")} volume={0.2} /></Sequence>
      {SHOTS.slice(1).map((s) => <Sequence key={s.from} from={Math.round(s.from * FPS)} durationInFrames={30}><Audio src={staticFile("whoosh.wav")} volume={0.25} /></Sequence>)}
      <Sequence from={Math.round((T.six - 0.12) * FPS)} durationInFrames={40}><Audio src={staticFile("sfx/scratch.wav")} volume={0.6} /></Sequence>
      <Sequence from={Math.round((T.sixW + 0.1) * FPS)} durationInFrames={60}><Audio src={staticFile("sfx/chime.wav")} volume={0.4} /></Sequence>
      <Sequence from={Math.round((T.scale + 0.22) * FPS)} durationInFrames={40}><Audio src={staticFile("sfx/boing.wav")} volume={0.3} /></Sequence>
      <Sequence from={Math.round((T.scale + 0.5) * FPS)} durationInFrames={40}><Audio src={staticFile("sfx/beep.mp3")} volume={0.5} /></Sequence>
      <Sequence from={Math.round((T.heavyHeavy + 0.6) * FPS)} durationInFrames={70}><Audio src={staticFile("brand/rimshot.wav")} volume={0.55} /></Sequence>
      <Sequence from={Math.round(T.achoo * FPS)} durationInFrames={60}><Audio src={staticFile("brand/impact.wav")} volume={0.6} /></Sequence>
      <Sequence from={Math.round((T.achoo + 0.05) * FPS)} durationInFrames={60}><Audio src={staticFile("whoosh.wav")} volume={0.7} /></Sequence>
      <Sequence from={Math.round(T.land * FPS)} durationInFrames={40}><Audio src={staticFile("pop.wav")} volume={0.6} /></Sequence>
      <Sequence from={Math.round((T.land + 0.1) * FPS)} durationInFrames={120}><Audio src={staticFile("sfx/crowd.wav")} volume={0.35} /></Sequence>

      <RetroCtx.Provider value={true}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <RetroDefs />
          <g transform={cam}>
            <g filter="url(#retroInk)">
              <Set bg="rink" t={tq} />
              {props}
              {cast.map(draw)}
              {front}
            </g>
          </g>
        </svg>
      </RetroCtx.Provider>

      {chunk && !outro && <div style={{ position: "absolute", top: 1560, left: 60, right: 170, textAlign: "center" }}>
        <span style={{ display: "inline-block", padding: "12px 28px", background: "#1a130b", border: "6px solid #efe4cc", borderRadius: 18, fontFamily: KID_FONT, fontWeight: 700, fontSize: 80, lineHeight: 1.1, color: "#efe4cc", letterSpacing: 2, transform: `scale(${t - chunk[0].start < 0.08 ? 0.9 + (t - chunk[0].start) * 1.25 : 1})` }}>
          {chunk.map((w, k) => <span key={k} style={{ color: w.keyword ? "#f5c542" : undefined }}>{(k ? " " : "") + w.display.replace(/^…/, "").toUpperCase()}</span>)}</span></div>}

      {(sc === "six" || sc === "scale") && <Card top={250} age={tq - T.sixW - 0.1} big="NHL PUCK ≈ 6 OZ" small="5.5–6 OZ (156–170 g) · 1 IN × 3 IN" src="NHL Rulebook" rot={-2} />}

      {tq < T.heavyW - 0.1 && <div style={{ position: "absolute", top: 170, left: 50, right: 50, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700 }}>
        <div style={{ display: "inline-block", padding: "14px 30px", background: "#efe4cc", color: INK, border: `8px solid ${INK}`, borderRadius: 20, fontSize: 84, lineHeight: 1.05, transform: `rotate(-2deg) scale(${ease(t / 0.2, 2)})`, boxShadow: `10px 10px 0 ${INK}` }}>HOW HEAVY<br />IS <span style={{ color: "#b07d12" }}>PUCKY?!</span></div></div>}

      {outro && <div style={{ position: "absolute", top: 230, width: 1080, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, color: INK }}>
        <div style={{ display: "inline-block", padding: "14px 34px", background: "#efe4cc", border: `8px solid ${INK}`, borderRadius: 22, boxShadow: `10px 10px 0 ${INK}`, transform: `rotate(-2deg) scale(${ease((tq - FOLLOW) / 0.2, 2)})` }}>
          <div style={{ fontSize: 92, lineHeight: 1.05 }}>FOLLOW FOR MORE!</div>
          {tq >= FOLLOW + 0.8 && <div style={{ fontSize: 52, marginTop: 10, color: "#8a5f0a" }}>DID YOU FIND THE OCTOPUS?</div>}
        </div></div>}

      <FilmOverlay seed={ffr} />
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: flick }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs><mask id="irisPI"><rect width={1080} height={1920} fill="#fff" /><circle cx={540} cy={1100} r={iris} fill="#000" /></mask></defs>
        <rect width={1080} height={1920} fill="#0b0805" mask="url(#irisPI)" />
      </svg>
      <div style={{ position: "absolute", top: 60, left: 50, padding: "6px 16px", border: "4px solid #efe4cc", borderRadius: 12, fontFamily: KID_FONT, fontWeight: 700, fontSize: 30, color: "#efe4cc", background: "#1a130bcc", letterSpacing: 2 }}>ZAM · PUCKY PUMPS IRON</div>
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: interpolate(t, [END - 0.1, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
    </AbsoluteFill>
  );
};
