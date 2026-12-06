// "Zam Drifts!" – ~16 s 1930s retro special. Zam burns out and drifts like a laughing speed maniac – and the ice comes
// out sparkling clean. Biscuit: the most famous ice driver is Dave Ayres (ice-machine driver who won an NHL game as
// emergency goalie, Feb 22 2020, 8 saves – NHL.com). Zam: "I can be a GOALIE?!" → mask drops on → Pucky BOINKs off
// his windshield → "SAVE!"
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import WORDS_RAW from "../data/zam_drift_words.json";
import { KID_FONT, RetroCtx, useKidFont } from "../heads/Heads";
import { DRAW, Mood, mouthOpen } from "../mascots/Gang";
import { W, clamp, ease } from "./heads_cupday";
import { FilmOverlay, RetroDefs } from "./retro_sheet";
import { Octo, Set, Word } from "./retro_puckyday";

const FPS = 60, BEAT = 60 / 130;
const INK = "#1f1810";
const RAW = WORDS_RAW as W[];
const PLACE: Record<string, number> = { z_vroom: 0.4, b_sparkle: 2.85, b_ayres: 5.1, z_goalie: 10.95, z_save: 12.85 };
const SRC: Record<string, [number, number]> = {};
RAW.forEach((w) => { const s = SRC[w.segment]; SRC[w.segment] = s ? [s[0], w.end] : [w.start, w.end]; });
const WORDS: W[] = RAW.map((w) => { const d = PLACE[w.segment] - SRC[w.segment][0]; return { ...w, start: w.start + d, end: w.end + d }; });
const seg = (id: string) => WORDS.find((w) => w.segment === id)!.start;
const wIn = (id: string, d: string) => WORDS.find((w) => w.segment === id && w.display.toLowerCase().replace(/[^a-z0-9']/g, "").startsWith(d))!.start;
const T = {
  drift: wIn("z_vroom", "drift"), sparkle: seg("b_sparkle"), sparkW: wIn("b_sparkle", "sparkling"), ayres: seg("b_ayres"), dave: wIn("b_ayres", "dave"),
  goalieW: wIn("b_ayres", "goalie"), won: wIn("b_ayres", "won"), goalie: seg("z_goalie"), goalieZ: wIn("z_goalie", "goalie"), boink: 12.45, save: seg("z_save"),
};
const FOLLOW = 14.05, END = 16.2;
export const RETRO_ZAM_DRIFT_FRAMES = Math.round(END * FPS);
type Who = "zam" | "biscuit" | "pucky";
const CODE: Record<string, Who> = { z: "zam", b: "biscuit", p: "pucky" };
const rnd = (k: number) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const SEGWORDS: Record<string, W[]> = {};
WORDS.forEach((w) => { (SEGWORDS[w.segment] ??= []).push(w); });
const CHUNKS: W[][] = (() => {
  const out: W[][] = []; let cur: W[] = [];
  WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (cur.length === 3 || /[.?!,:]$/.test(w.display) || !n || n.segment !== w.segment) { out.push(cur); cur = []; } });
  return out;
})();
const hopOnBeat = (t: number, h: number) => Math.abs(Math.sin(Math.PI * t / BEAT)) * h;
// the drift path: a wide ellipse on the ice
const DC = [540, 1380], DR = [330, 110];
const driftPos = (t: number) => { const a = t * 2.6; return { x: DC[0] + Math.cos(a) * DR[0], y: DC[1] + Math.sin(a) * DR[1], dir: -Math.sin(a) >= 0 ? 1 : -1, a }; };

const Smoke: React.FC<{ t: number; t0: number }> = ({ t, t0 }) => <g>{Array.from({ length: 8 }).map((_, i) => {
  const age = (t * 3 + i / 8) % 1, tt = t - age * 0.6;
  if (tt < t0) return null;
  const p = driftPos(tt);
  return <circle key={i} cx={p.x - p.dir * 160} cy={p.y + 110 - age * 120} r={30 + age * 70} fill="#efe9dc" stroke={INK} strokeWidth={5} opacity={0.85 * (1 - age)} />;
})}</g>;
/** the polished patch: a shiny ellipse that grows with every lap + sparkles. */
const Shine: React.FC<{ k: number; t: number }> = ({ k, t }) => k <= 0 ? null : <g>
  <ellipse cx={DC[0]} cy={DC[1] + 120} rx={(DR[0] + 160) * k} ry={(DR[1] + 70) * k} fill="#fdfbf6" stroke="#bfae8a" strokeWidth={8} />
  {[0, 1, 2, 3].map((i) => <path key={i} d={`M${DC[0] - 300 * k + i * 160 * k} ${DC[1] + 70} l${90 * k} ${-30 * k}`} stroke="#fff" strokeWidth={14} strokeLinecap="round" />)}
  {Array.from({ length: 7 }).map((_, i) => { const a = (t * 1.3 + i / 7) % 1; return <text key={i} x={DC[0] + Math.cos(i * 2.1) * 360 * k} y={DC[1] + 120 + Math.sin(i * 2.1) * 120 * k - a * 50} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={60} fill="#fff" stroke={INK} strokeWidth={4} paintOrder="stroke" opacity={k * (1 - a)}>✦</text>; })}
</g>;
/** retro portrait: an ice machine wearing a goalie mask (no real person shown). */
const Portrait: React.FC<{ x: number; y: number; age: number }> = ({ x, y, age }) => age < 0 ? null : <g transform={`translate(${x},${y}) rotate(4) scale(${ease(age / 0.25, 2)})`}>
  <rect x={-200} y={-210} width={400} height={400} fill="#f4efe2" stroke={INK} strokeWidth={12} />
  <rect x={-170} y={-180} width={340} height={300} fill="#cdbd98" stroke={INK} strokeWidth={5} />
  <rect x={-120} y={-40} width={240} height={110} rx={20} fill="#6d6250" stroke={INK} strokeWidth={6} />
  <rect x={-60} y={-110} width={120} height={72} rx={12} fill="#e6dcc6" stroke={INK} strokeWidth={6} />
  {[-20, 0, 20].map((d) => <path key={d} d={`M${d - 30} -100 V-46`} stroke={INK} strokeWidth={4} />)}
  <path d="M-60 -76 H60" stroke={INK} strokeWidth={4} />
  {[-70, 70].map((xx) => <circle key={xx} cx={xx} cy={78} r={24} fill="#2b2b2b" stroke={INK} strokeWidth={5} />)}
  <path d="M120 0 L170 -110 M150 -30 l40 20" stroke={INK} strokeWidth={10} strokeLinecap="round" />
  <text x={0} y={170} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={44} fill={INK}>THE LEGEND</text>
</g>;
const Mask: React.FC = () => <g>
  <path d="M-96 -30 Q0 -64 96 -30 L90 60 Q0 86 -90 60 Z" fill="#f4efe2" fillOpacity={0.15} stroke={INK} strokeWidth={8} />
  {[-62, 0, 62].map((x) => <path key={x} d={`M${x} -40 V72`} stroke={INK} strokeWidth={4} />)}
  {[-8, 50].map((y) => <path key={y} d={`M-92 ${y} Q0 ${y + 14} 92 ${y}`} stroke={INK} strokeWidth={4} fill="none" />)}
</g>;
const Card: React.FC<{ top: number; age: number; big: string; small: string; src?: string; rot?: number }> = ({ top, age, big, small, src, rot = 3 }) => age < 0 ? null : (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", fontFamily: KID_FONT, fontWeight: 700 }}>
    <div style={{ transform: `scale(${ease(age / 0.22, 2.2)}) rotate(${rot}deg)`, padding: "10px 40px 16px", background: "#1a130b", color: "#efe4cc", border: "8px solid #efe4cc", borderRadius: 24, textAlign: "center", maxWidth: 900 }}>
      <div style={{ fontSize: 80, lineHeight: 1.05, color: "#f5c542" }}>{big}</div>
      <div style={{ fontSize: 38, letterSpacing: 2 }}>{small}</div>
      {src && <div style={{ fontSize: 26, color: "#bfae8a" }}>source: {src}</div>}</div></div>
);

type Sc = "drift" | "sparkle" | "ayres" | "goalie" | "save" | "outro";
type Shot = { from: number; sc: Sc; cam: [number, number, number] };
const SHOTS: Shot[] = [
  { from: 0, sc: "drift", cam: [540, 1200, 1.0] },
  { from: T.drift - 0.05, sc: "drift", cam: [540, 1260, 1.2] },
  { from: T.sparkle - 0.1, sc: "sparkle", cam: [420, 1300, 1.5] },
  { from: T.ayres - 0.1, sc: "ayres", cam: [540, 1200, 1.0] },
  { from: T.won - 0.05, sc: "ayres", cam: [420, 1250, 1.35] },
  { from: T.goalie - 0.1, sc: "goalie", cam: [600, 1300, 1.7] },
  { from: T.boink - 0.35, sc: "save", cam: [560, 1240, 1.15] },
  { from: FOLLOW - 0.05, sc: "outro", cam: [540, 1200, 1.0] },
];
type Cast = { who: Who; x: number; y: number; s?: number; mood?: Mood; flip?: boolean; rot?: number; hop?: number; sq?: number; arm?: number; siren?: boolean; mask?: number };

export const RetroZamDrift: React.FC = () => {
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
  const shake = (tq < 0.4 || (tq >= T.boink && tq < T.boink + 0.25)) ? (rnd(ffr * 5) - 0.5) * 30 : 0;
  const cam = `translate(${540 - cx * cz + jx + shake}, ${960 - cy * cz + jy}) scale(${cz})`;

  const FLOOR = 1430;
  const cast: Cast[] = [];
  let props: React.ReactNode = null;
  let under: React.ReactNode = null;
  const sc = S.sc;
  const shineK = clamp((tq - 0.6) / 2.6);
  if (sc === "drift") {
    const burn = tq < 0.6;
    const p = burn ? { x: 540, y: DC[1], dir: 1, a: 0 } : driftPos(tq - 0.6);
    under = <Shine k={shineK} t={tq} />;
    cast.push({ who: "zam", x: p.x, y: p.y, s: 0.95, mood: "laugh", flip: p.dir < 0, rot: burn ? Math.sin(tq * 60) * 3 : p.dir * -12, siren: true, sq: burn ? 0.05 : 0 });
    props = <g>
      <Smoke t={tq} t0={0} />
      {!burn && [0, 1, 2].map((i) => <path key={i} d={`M${p.x - p.dir * (200 + i * 10)} ${p.y + 60 + i * 30} h${-p.dir * 200}`} stroke={INK} strokeWidth={9} strokeLinecap="round" opacity={0.6} />)}
      <Word x={540} y={950} age={tq - 0.02} text="VROOOM!" size={130} rot={-6} />
      <Word x={540} y={980} age={tq - T.drift} text="DRIFT!" size={130} rot={6} />
      <Octo x={1010} y={1680} t={tq} s={0.42} />
    </g>;
  } else if (sc === "sparkle") {
    under = <Shine k={1} t={tq} />;
    cast.push({ who: "biscuit", x: 380, y: 1300, s: 1.05, mood: tq >= T.sparkW ? "wow" : "tired" });
    props = <g>
      {/* Biscuit's reflection in the polished ice */}
      <g transform="translate(380,1690) scale(1.4,-0.6)" opacity={0.25}><circle r={112} fill="#a16207" /></g>
      <Word x={540} y={980} age={tq - T.sparkW} text="✦ SHINY ✦" size={110} rot={-4} />
    </g>;
  } else if (sc === "ayres") {
    under = <Shine k={1} t={tq} />;
    cast.push({ who: "biscuit", x: 280, y: 1330, s: 1.0, mood: tq >= T.won ? "shock" : "talk" });
    cast.push({ who: "zam", x: 860, y: 1440, s: 0.6, mood: tq >= T.won ? "starry" : "wow", siren: tq >= T.won });
    props = <g>
      <Portrait x={700} y={1000} age={tq - T.dave} />
      <Word x={700} y={760} age={tq - T.won} text="WIN!" size={120} rot={-8} />
    </g>;
  } else if (sc === "goalie") {
    under = <Shine k={1} t={tq} />;
    const mk = clamp((tq - T.goalieZ) / 0.25);
    cast.push({ who: "zam", x: 600, y: 1380, s: 1.05, mood: tq >= T.goalieZ ? "starry" : "wow", mask: mk, siren: true });
    props = <Word x={600} y={1000} age={tq - T.goalieZ - 0.1} text="GOALIE?!" size={110} rot={-5} />;
  } else if (sc === "save") {
    under = <Shine k={1} t={tq} />;
    const k = clamp((tq - T.boink + 0.35) / 0.35);
    const hit = tq >= T.boink;
    const bk = clamp((tq - T.boink) / 0.6);
    const px = hit ? 600 + bk * 260 : interpolate(k, [0, 1], [1250, 640]);
    const py = hit ? 1180 - Math.sin(bk * Math.PI) * 300 : 1240;
    cast.push({ who: "zam", x: 540, y: 1380, s: 1.0, mood: tq >= T.save ? "laugh" : hit ? "shock" : "starry", mask: 1, siren: true, sq: hit && tq < T.boink + 0.15 ? 0.1 : 0, hop: tq >= T.save ? hopOnBeat(t, 40) : 0 });
    cast.push({ who: "pucky", x: px, y: py, s: 0.55, mood: hit ? "dizzy" : "laugh", rot: hit ? bk * 540 : 0 });
    props = <g>
      <Word x={290} y={1080} age={tq - T.boink} text="BOINK!" size={100} rot={-8} />
      <Word x={600} y={990} age={tq - T.save} text="SAVE!!" size={140} rot={-6} />
    </g>;
  } else {
    under = <Shine k={1} t={tq} />;
    const p = driftPos(tq);
    cast.push({ who: "zam", x: p.x, y: p.y, s: 0.85, mood: "laugh", flip: p.dir < 0, rot: p.dir * -10, mask: 1, siren: true });
    cast.push({ who: "pucky", x: p.x, y: p.y - 190 - hopOnBeat(t, 60), s: 0.5, mood: "laugh", rot: tq * 360 });
    props = <g><Smoke t={tq} t0={FOLLOW - 1} /><Octo x={60} y={1010} t={tq} s={0.45} /></g>;
  }

  const draw = (c: Cast, i: number) => {
    const Dr = DRAW[c.who];
    const talk = spk === c.who;
    const open = mouth(c.who);
    const bounce = talk && !c.hop ? Math.abs(Math.sin(tq * 14)) * 10 : 0;
    const sq = c.sq ?? (talk ? open * 0.08 : 0);
    const arm = c.arm !== undefined ? c.arm : talk ? Math.sin(tq * 16) * 26 : Math.sin(tq * 4 + c.x) * 8;
    const s = (c.s ?? 1) * 1.55;
    const air = c.who === "pucky";
    const mk = c.mask ?? 0;
    return <g key={c.who + i}>
      {!air && <ellipse cx={c.x} cy={c.y + 150 * s * 0.85} rx={130 * s * 0.8} ry={16 * s * 0.6} fill={INK} opacity={0.3} />}
      <g transform={`translate(${c.x},${c.y - bounce - (c.hop ?? 0)}) rotate(${c.rot ?? 0}) scale(${s * (c.flip ? -1 : 1) * (1 + sq)},${s * (1 - sq)})`}>
        {c.siren && Math.floor(tq * 8) % 2 === 0 && [0, 1, 2, 3, 4].map((k) => <path key={k} d={`M0 -114 l${Math.cos(-Math.PI * (0.15 + k * 0.175)) * 60} ${Math.sin(-Math.PI * (0.15 + k * 0.175)) * 60}`} stroke={INK} strokeWidth={5} strokeLinecap="round" />)}
        <Dr p={{ open, blink: (ffr + Math.round(c.x)) % 37 === 0, look: spk && spk !== c.who ? 10 : 0, arm, mood: c.mood ?? "talk", t: tq }} />
        {mk > 0 && <g transform={`translate(0,${(1 - mk) * -500 + 20})`}><Mask /></g>}
      </g>
    </g>;
  };

  const chunk = CHUNKS.find((c, k) => t >= c[0].start - 0.04 && t < (CHUNKS[k + 1]?.[0].start ?? 99) - 0.04 && t <= c[c.length - 1].end + 0.4);
  const flick = 0.05 + rnd(ffr * 3) * 0.08;
  const outro = tq >= FOLLOW;
  const iris = interpolate(tq, [END - 0.55, END - 0.1], [1400, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const musicVol = (f: number) => { const tt = f / FPS; return tt < T.sparkle ? 0.55 : tt < T.goalie ? 0.14 : tt < T.boink ? 0.3 : tt < FOLLOW ? 0.45 : 0.7; };

  return (
    <AbsoluteFill style={{ background: "#0b0805", overflow: "hidden" }}>
      {Object.keys(PLACE).map((id) => <Sequence key={id} from={Math.round(PLACE[id] * FPS)}><Audio src={staticFile("ep/zam_drift_retro.mp3")} startFrom={Math.max(0, Math.round((SRC[id][0] - 0.03) * FPS))} endAt={Math.round((SRC[id][1] + 0.08) * FPS)} /></Sequence>)}
      <Audio src={staticFile("music_pucky_bounce_long.mp3")} volume={musicVol} />
      <Audio src={staticFile("sfx/film_crackle_long.wav")} volume={0.22} />
      <Audio src={staticFile("sfx/horn.wav")} volume={0.35} endAt={50} />
      <Sequence from={0} durationInFrames={Math.round(2.6 * FPS)}><Audio src={staticFile("sfx/scrape.wav")} volume={0.45} loop /></Sequence>
      <Sequence from={Math.round(0.2 * FPS)} durationInFrames={Math.round(2 * FPS)}><Audio src={staticFile("sfx/crowd.wav")} volume={0.2} /></Sequence>
      {SHOTS.slice(1).map((s) => <Sequence key={s.from} from={Math.round(s.from * FPS)} durationInFrames={30}><Audio src={staticFile("whoosh.wav")} volume={0.25} /></Sequence>)}
      <Sequence from={Math.round(T.drift * FPS)} durationInFrames={40}><Audio src={staticFile("sfx/scratch.wav")} volume={0.45} /></Sequence>
      <Sequence from={Math.round(T.sparkW * FPS)} durationInFrames={60}><Audio src={staticFile("sfx/chime.wav")} volume={0.5} /></Sequence>
      <Sequence from={Math.round(T.dave * FPS)} durationInFrames={60}><Audio src={staticFile("brand/ding.wav")} volume={0.45} /></Sequence>
      <Sequence from={Math.round(T.won * FPS)} durationInFrames={120}><Audio src={staticFile("sfx/crowd.wav")} volume={0.4} /></Sequence>
      <Sequence from={Math.round((T.goalieZ + 0.2) * FPS)} durationInFrames={40}><Audio src={staticFile("pop.wav")} volume={0.6} /></Sequence>
      <Sequence from={Math.round(T.boink * FPS)} durationInFrames={40}><Audio src={staticFile("sfx/boing.wav")} volume={0.6} /></Sequence>
      <Sequence from={Math.round(T.boink * FPS)} durationInFrames={50}><Audio src={staticFile("brand/impact.wav")} volume={0.5} /></Sequence>
      <Sequence from={Math.round((T.save + 0.3) * FPS)} durationInFrames={100}><Audio src={staticFile("sfx/crowd.wav")} volume={0.35} /></Sequence>
      <Sequence from={Math.round((FOLLOW - 0.1) * FPS)} durationInFrames={50}><Audio src={staticFile("sfx/honk.wav")} volume={0.3} /></Sequence>

      <RetroCtx.Provider value={true}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <RetroDefs />
          <g transform={cam}>
            <g filter="url(#retroInk)">
              <Set bg="rink" t={tq} />
              {under}
              {props}
              {cast.map(draw)}
            </g>
          </g>
        </svg>
      </RetroCtx.Provider>

      {chunk && !outro && <div style={{ position: "absolute", top: 1560, left: 60, right: 170, textAlign: "center" }}>
        <span style={{ display: "inline-block", padding: "12px 28px", background: "#1a130b", border: "6px solid #efe4cc", borderRadius: 18, fontFamily: KID_FONT, fontWeight: 700, fontSize: 80, lineHeight: 1.1, color: "#efe4cc", letterSpacing: 2, transform: `scale(${t - chunk[0].start < 0.08 ? 0.9 + (t - chunk[0].start) * 1.25 : 1})` }}>
          {chunk.map((w, k) => <span key={k} style={{ color: w.keyword ? "#f5c542" : undefined }}>{(k ? " " : "") + w.display.replace(/^…/, "").toUpperCase()}</span>)}</span></div>}

      {sc === "ayres" && <Card top={230} age={tq - T.goalieW} big="DAVE AYRES" small="ICE-MACHINE DRIVER → NHL GOALIE · WON, 8 SAVES · FEB 22, 2020" src="NHL.com" rot={-2} />}

      {tq < T.drift - 0.1 && <div style={{ position: "absolute", top: 170, left: 50, right: 50, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700 }}>
        <div style={{ display: "inline-block", padding: "14px 30px", background: "#efe4cc", color: INK, border: `8px solid ${INK}`, borderRadius: 20, fontSize: 84, lineHeight: 1.05, transform: `rotate(-2deg) scale(${ease(t / 0.2, 2)})`, boxShadow: `10px 10px 0 ${INK}` }}>ZAM DRIVES<br />LIKE A <span style={{ color: "#b07d12" }}>MANIAC?!</span></div></div>}

      {outro && <div style={{ position: "absolute", top: 230, width: 1080, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, color: INK }}>
        <div style={{ display: "inline-block", padding: "14px 34px", background: "#efe4cc", border: `8px solid ${INK}`, borderRadius: 22, boxShadow: `10px 10px 0 ${INK}`, transform: `rotate(-2deg) scale(${ease((tq - FOLLOW) / 0.2, 2)})` }}>
          <div style={{ fontSize: 92, lineHeight: 1.05 }}>FOLLOW FOR MORE!</div>
          {tq >= FOLLOW + 0.8 && <div style={{ fontSize: 52, marginTop: 10, color: "#8a5f0a" }}>DID YOU FIND THE OCTOPUS?</div>}
        </div></div>}

      <FilmOverlay seed={ffr} />
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: flick }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs><mask id="irisZD"><rect width={1080} height={1920} fill="#fff" /><circle cx={540} cy={1100} r={iris} fill="#000" /></mask></defs>
        <rect width={1080} height={1920} fill="#0b0805" mask="url(#irisZD)" />
      </svg>
      <div style={{ position: "absolute", top: 60, left: 50, padding: "6px 16px", border: "4px solid #efe4cc", borderRadius: 12, fontFamily: KID_FONT, fontWeight: 700, fontSize: 30, color: "#efe4cc", background: "#1a130bcc", letterSpacing: 2 }}>ZAM · DRIFT TIME!</div>
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: interpolate(t, [END - 0.1, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
    </AbsoluteFill>
  );
};
