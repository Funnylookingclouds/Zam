// "LIFE OF A PUCK #1: Five Seconds" – ~12 s seamless-loop retro Short (new retention rules: frame-0 action, gag in the
// first 30 %, no title card, no outro, loop). Fact: the fastest goal from the start of an NHL game is 5 seconds, shared by
// four players (Phillips 1926, Smail 1981, Trottier 1984, Mogilny 1991 – Guinness / NHL records). Sepia world, ONE colour
// accent: the red stopwatch. Ref Clubby drops Pucky → pinball → GOAL at 0:05 → "I blinked." → "Again!" → rewind → drop.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import WORDS_RAW from "../data/five_seconds_words.json";
import { KID_FONT, RetroCtx, useKidFont } from "../heads/Heads";
import { DRAW, Mood, mouthOpen } from "../mascots/Gang";
import { W, clamp, ease } from "./heads_cupday";
import { FilmOverlay, RetroDefs } from "./retro_sheet";
import { Octo, Word } from "./retro_puckyday";
import { Rink } from "./retro_oops_fell";

const FPS = 60;
const INK = "#1f1810", RED = "#ff3b30";
const RAW = WORDS_RAW as W[];
const PLACE: Record<string, number> = { c_face: 0.05, p_wait: 0.62, p_five: 4.55, h_fast: 5.7, b_blink: 8.55, c_again: 9.7, p_no: 11.0 };
const SRC: Record<string, [number, number]> = {};
RAW.forEach((w) => { const s = SRC[w.segment]; SRC[w.segment] = s ? [s[0], w.end] : [w.start, w.end]; });
const WORDS: W[] = RAW.map((w) => { const d = PLACE[w.segment] - SRC[w.segment][0]; return { ...w, start: w.start + d, end: w.end + d }; });
const S = (id: string) => PLACE[id];
const E = (id: string) => PLACE[id] + SRC[id][1] - SRC[id][0];
const CUT = E("p_wait") - 0.08;           // "rea—" gets cut off by the slap
const T = { drop: 0.15, land: 0.55, whack: CUT, goal: 4.0, rew0: E("c_again") + 0.05, rew1: E("c_again") + 0.75, hold: 11.5 };
const END = 12.0;
export const RETRO_FIVE_SECONDS_FRAMES = Math.round(END * FPS);
type Who = "clubby" | "helmy" | "pucky" | "biscuit";
const CODE: Record<string, Who> = { c: "clubby", h: "helmy", p: "pucky", b: "biscuit" };
const rnd = (k: number) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const SEGWORDS: Record<string, W[]> = {};
WORDS.forEach((w) => { (SEGWORDS[w.segment] ??= []).push(w); });
const CHUNKS: W[][] = (() => {
  const out: W[][] = []; let cur: W[] = [];
  WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (cur.length === 3 || /[.?!,:…—]$/.test(w.display) || !n || n.segment !== w.segment) { out.push(cur); cur = []; } });
  return out;
})();
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// geometry
const FX = 400, FY = 1330;           // faceoff dot
const HOLD: [number, number] = [FX + 60, 1110]; // Pucky held by the ref (loop frame)
const GX = 860, GY = 1340;           // goal
const PB: [number, number, string][] = [[FX, FY, ""], [130, 1140, "WHACK!"], [660, 1040, "BONK!"], [260, 1470, "CLACK!"], [740, 1430, "PING!"], [520, 1190, "THWACK!"], [GX - 120, GY - 55, ""]];
const HIT_DT = (T.goal - T.whack) / (PB.length - 1);
const clock = (t: number) => t < T.whack ? 0 : t < T.goal ? 5 * (t - T.whack) / (T.goal - T.whack) : t < T.rew0 ? 5 : t < T.rew1 ? 5 * (1 - (t - T.rew0) / (T.rew1 - T.rew0)) : 0;

const Net: React.FC = () => <g transform={`translate(${GX},${GY})`}>
  <path d="M-150 0 V-210 H150 V0" fill="#efe4cc" fillOpacity={0.3} stroke={INK} strokeWidth={14} />
  {Array.from({ length: 11 }).map((_, i) => <path key={i} d={`M${-140 + i * 28} -205 L${-120 + i * 24} -6`} stroke={INK} strokeWidth={3} opacity={0.5} />)}
  {Array.from({ length: 7 }).map((_, i) => <path key={`h${i}`} d={`M-146 ${-185 + i * 28} H146`} stroke={INK} strokeWidth={3} opacity={0.45} />)}
</g>;
const Stick: React.FC<{ x: number; y: number; a: number; side: number }> = ({ x, y, a, side }) => <g transform={`translate(${x},${y}) rotate(${a}) scale(${side},1)`}>
  <path d="M0 0 L-20 -260" stroke={INK} strokeWidth={30} strokeLinecap="round" /><path d="M0 0 L-20 -260" stroke="#b8a47c" strokeWidth={18} strokeLinecap="round" />
  <path d="M-14 -10 L90 6 Q104 10 96 26 L-10 22 Z" fill="#8f7f5e" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
  <path d="M10 2 L40 8 M30 4 L60 12" stroke={INK} strokeWidth={4} opacity={0.6} />
</g>;

type CamShot = { from: number; cam: [number, number, number] };
const CAMS: CamShot[] = [
  { from: 0, cam: [430, 1230, 1.3] },
  { from: T.whack, cam: [500, 1280, 1.02] },
  { from: T.goal, cam: [820, 1250, 1.55] },
  { from: S("h_fast") - 0.1, cam: [430, 1300, 1.2] },
  { from: S("b_blink") - 0.1, cam: [860, 1240, 1.6] },
  { from: S("c_again") - 0.1, cam: [430, 1230, 1.3] },
];
type Cast = { key: string; who: Who; x: number; y: number; s?: number; mood?: Mood; flip?: boolean; rot?: number; hop?: number; sq?: number; arm?: number; ref?: boolean; blinkShut?: boolean };

export const RetroFiveSeconds: React.FC = () => {
  useKidFont();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const tq = Math.floor(t * 12) / 12;
  const ffr = Math.floor(t * 12);
  const cur = WORDS.find((w) => t >= w.start - 0.04 && t <= Math.min(w.end, w.segment === "p_wait" ? CUT : 99) + 0.1);
  const spk = cur ? CODE[cur.segment[0]] : null;
  const segId = cur?.segment ?? null;
  const mouth = (who: string) => (spk === who && segId ? mouthOpen(SEGWORDS[segId], tq) : 0);

  const ci = CAMS.reduce((k, s, i) => (tq >= s.from ? i : k), 0);
  const [sx, sy, sz] = CAMS[ci].cam;
  const cz = sz, cx = Math.min(Math.max(sx, 540 / cz), 1080 - 540 / cz), cy = Math.min(Math.max(sy, 960 / cz), 1920 - 960 / cz);
  const jx = (rnd(ffr) - 0.5) * 6, jy = (rnd(ffr + 99) - 0.5) * 8;
  const hitN = tq < T.whack ? -1 : Math.min(PB.length - 1, Math.floor((tq - T.whack) / HIT_DT));
  const hitAge = hitN < 0 ? 99 : tq - T.whack - hitN * HIT_DT;
  const rewinding = tq >= T.rew0 && tq < T.rew1;
  const shake = (tq >= T.whack && tq < T.goal && hitAge < 0.12) || (tq >= T.goal && tq < T.goal + 0.3) ? (rnd(ffr * 5) - 0.5) * 34 : 0;
  const cam = `translate(${540 - cx * cz + jx + shake}, ${960 - cy * cz + jy}) scale(${cz})`;

  // ---------------- Pucky ----------------
  let p: Cast = { key: "p", who: "pucky", x: HOLD[0], y: HOLD[1], s: 0.55, mood: "scared" };
  if (tq < T.drop) p = { ...p };
  else if (tq < T.whack) { const k = clamp((tq - T.drop) / (T.land - T.drop)); p = { ...p, x: lerp(HOLD[0], FX, k), y: lerp(HOLD[1], FY, k * k), sq: tq >= T.land && tq < T.land + 0.12 ? 0.18 : 0, mood: tq >= S("p_wait") ? "shock" : "scared", arm: tq >= S("p_wait") ? 90 + Math.sin(tq * 30) * 20 : 30 }; }
  else if (tq < T.goal) { const i = Math.min(PB.length - 2, Math.floor((tq - T.whack) / HIT_DT)), k = clamp((tq - T.whack - i * HIT_DT) / HIT_DT); p = { ...p, x: lerp(PB[i][0], PB[i + 1][0], k), y: lerp(PB[i][1], PB[i + 1][1], k), rot: (tq - T.whack) * 1100, sq: k < 0.15 ? 0.2 : 0, mood: i % 2 ? "dizzy" : "shock" }; }
  else if (tq < T.rew0) p = { ...p, x: GX - 120, y: GY - 55, s: 0.5, mood: tq >= S("b_blink") ? "angry" : tq >= S("p_five") ? "shock" : "dizzy", rot: tq < T.goal + 0.4 ? (tq - T.goal) * 400 : 0, sq: tq < T.goal + 0.12 ? 0.25 : 0 };
  else if (tq < T.rew1) { const k = ease(clamp((tq - T.rew0) / (T.rew1 - T.rew0)), 0); p = { ...p, x: lerp(GX - 120, HOLD[0], k), y: lerp(GY - 55, HOLD[1], k) - Math.sin(k * Math.PI) * 200, rot: -k * 720, mood: "dizzy" }; }
  else p = { ...p, mood: tq >= S("p_no") ? "scared" : "sad", x: HOLD[0] + (tq >= S("p_no") && tq < E("p_no") + 0.1 ? (rnd(ffr * 7) - 0.5) * 14 : 0), arm: tq >= S("p_no") ? 90 + Math.sin(tq * 30) * 20 : 30 };

  // ---------------- Clubby (ref) ----------------
  const c: Cast = { key: "c", who: "clubby", x: FX - 150, y: 1150, s: 0.85, ref: true, arm: tq < T.drop || tq >= T.rew1 - 0.1 ? 90 : 20,
    mood: tq < T.whack ? "determined" : tq < T.goal ? "shock" : tq < S("c_again") ? "wow" : "smug", rot: tq >= T.whack && tq < T.whack + 0.4 ? -18 : 0 };
  // ---------------- Biscuit (goalie) ----------------
  const blink = tq >= T.goal - 0.45 && tq < T.goal + 0.1;
  const b: Cast = { key: "b", who: "biscuit", x: GX + 70, y: 1230, s: 0.85, mood: blink ? "sleep" : tq >= S("b_blink") ? "smug" : tq >= T.goal ? "shock" : "determined", sq: blink ? 0.04 : 0 };
  // ---------------- Helmy ----------------
  const hk = clamp((tq - S("h_fast") + 0.35) / 0.3) * (1 - clamp((tq - E("h_fast")) / 0.3));
  const cast: Cast[] = [c, b, ...(hk > 0 ? [{ key: "h", who: "helmy" as Who, x: 190, y: 1420 + 450 * (1 - ease(hk, 1.5)), s: 0.62, mood: "starry" as Mood }] : []), p];

  const tf = (q: Cast) => {
    const talk = spk === q.who, open = mouth(q.who);
    const bounce = talk && !q.hop ? Math.abs(Math.sin(tq * 14)) * 10 : 0;
    const sq = q.sq ?? (talk ? open * 0.08 : 0);
    const s = (q.s ?? 1) * 1.55;
    return { open, talk, s, str: `translate(${q.x},${q.y - bounce - (q.hop ?? 0)}) rotate(${q.rot ?? 0}) scale(${s * (q.flip ? -1 : 1) * (1 + sq)},${s * (1 - sq)})` };
  };
  const draw = (q: Cast) => {
    const Dr = DRAW[q.who];
    const { open, talk, s, str } = tf(q);
    const arm = q.arm !== undefined ? q.arm + (talk ? Math.sin(tq * 16) * 14 : 0) : talk ? Math.sin(tq * 16) * 26 : Math.sin(tq * 4 + q.x) * 8;
    return <g key={q.key}>
      {q.y > 1150 && <ellipse cx={q.x} cy={Math.max(q.y, 1250) + 140 * s * 0.8} rx={110 * s * 0.8} ry={14 * s * 0.6} fill={INK} opacity={0.28} />}
      <g transform={str}>
        <Dr p={{ open, blink: q.key !== "b" && (ffr + Math.round(q.x)) % 37 === 0, look: spk && spk !== q.who ? 10 : 0, arm, mood: q.mood ?? "talk", t: tq }} />
        {q.ref && <g>
          {[-100, -60, -20, 20].map((y) => <rect key={y} x={-33} y={y + 50} width={66} height={14} fill="#2b2420" opacity={0.55} />)}
          <g transform="translate(0,-146)"><path d="M-42 0 Q-42 -40 0 -40 Q42 -40 42 0 Z" fill="#2b2420" stroke={INK} strokeWidth={5} /><path d="M-42 0 H66 Q72 8 60 10 H-42 Z" fill="#1a1612" stroke={INK} strokeWidth={5} /></g>
          {(tq < 0.6 || (tq >= S("c_again") && tq < E("c_again") + 0.2)) && <g transform="translate(26,14)"><rect x={0} y={-8} width={40} height={18} rx={8} fill="#cbbd9c" stroke={INK} strokeWidth={4} /><circle cx={44} cy={8} r={13} fill="#cbbd9c" stroke={INK} strokeWidth={4} /></g>}
        </g>}
      </g>
    </g>;
  };
  // sticks: two at the faceoff, one swinging in at every pinball hit
  const faceSticks = (tq < T.whack + 0.3 || tq >= T.rew1) && <g transform={`translate(0,${tq >= T.rew1 ? 300 * (1 - ease(clamp((tq - T.rew1) / 0.35), 1.2)) : 0})`}>
    <Stick x={FX - 120} y={FY + 30} a={tq >= T.whack && tq < T.rew1 ? -35 * clamp((tq - T.whack) / 0.1) : -8} side={1} />
    <Stick x={FX + 120} y={FY + 30} a={8} side={-1} /></g>;
  const hitSticks = tq >= T.whack && tq < T.goal + 0.2 && PB.slice(1, -1).map(([x, y], i) => { const a = tq - T.whack - (i + 1) * HIT_DT + 0.12; if (a < 0 || a > 0.35) return null; return <Stick key={i} x={x + (i % 2 ? 60 : -60)} y={y + 40} a={(i % 2 ? 1 : -1) * (20 - 60 * clamp(a / 0.12))} side={i % 2 ? -1 : 1} />; });
  const trail = tq >= T.whack && tq < T.goal && [1, 2, 3].map((i) => { const tt = tq - i * 0.05; const j = Math.min(PB.length - 2, Math.max(0, Math.floor((tt - T.whack) / HIT_DT))); const k = clamp((tt - T.whack - j * HIT_DT) / HIT_DT); return <circle key={i} cx={lerp(PB[j][0], PB[j + 1][0], k)} cy={lerp(PB[j][1], PB[j + 1][1], k)} r={60 - i * 12} fill="#efe9dc" stroke={INK} strokeWidth={4} opacity={0.55 - i * 0.12} />; });

  const chunk = CHUNKS.find((q, k) => t >= q[0].start - 0.04 && t < (CHUNKS[k + 1]?.[0].start ?? 99) - 0.04 && t <= q[q.length - 1].end + 0.4);
  const flick = 0.05 + rnd(ffr * 3) * 0.08;
  const sec = clock(tq);
  const musicVol = (f: number) => { const tt = f / FPS; return tt >= T.whack && tt < T.goal ? 0.42 : tt >= T.goal && tt < T.goal + 0.5 ? 0.1 : 0.24; };
  const sfx: [string, number, number, number?][] = [
    ["sfx/peep.mp3", 0, 0.55], ["pop.wav", T.land, 0.4], ["brand/impact.wav", T.whack, 0.65],
    ...PB.slice(1, -1).map((_, i) => [i % 2 ? "sfx/boing.wav" : "brand/impact.wav", T.whack + (i + 1) * HIT_DT, 0.45] as [string, number, number]),
    ...[1, 2, 3, 4, 5].map((n) => ["sfx/tick.wav", T.whack + (T.goal - T.whack) * n / 5, 0.35] as [string, number, number]),
    ["sfx/horn.wav", T.goal, 0.5, 120], ["sfx/crowd.wav", T.goal + 0.1, 0.4, 140], ["sfx/chime.wav", S("h_fast") + 0.4, 0.45],
    ["brand/rimshot.wav", E("b_blink") + 0.05, 0.45], ["sfx/peep.mp3", S("c_again") - 0.05, 0.5], ["sfx/vhs.wav", T.rew0, 0.35, 45], ["whoosh.wav", T.rew0, 0.35],
  ];

  return (
    <AbsoluteFill style={{ background: "#0b0805", overflow: "hidden" }}>
      {Object.keys(PLACE).map((id) => <Sequence key={id} from={Math.round(PLACE[id] * FPS)}><Audio src={staticFile("ep/five_seconds.mp3")} startFrom={Math.max(0, Math.round((SRC[id][0] - 0.02) * FPS))} endAt={Math.round((id === "p_wait" ? SRC[id][1] - 0.08 : SRC[id][1] + 0.08) * FPS)} /></Sequence>)}
      <Audio src={staticFile("music_pucky_bounce_long.mp3")} volume={musicVol} />
      <Audio src={staticFile("sfx/film_crackle_long.wav")} volume={0.2} />
      {CAMS.slice(1).map((s) => <Sequence key={s.from} from={Math.round(s.from * FPS)} durationInFrames={30}><Audio src={staticFile("whoosh.wav")} volume={0.15} /></Sequence>)}
      {sfx.map(([f, at, v, d], i) => <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={d ?? 60}><Audio src={staticFile(f)} volume={v} /></Sequence>)}

      <RetroCtx.Provider value={true}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <RetroDefs />
          <g transform={cam}>
            <g filter="url(#retroInk)">
              <Rink t={tq} shine={0} sign="LIFE OF A PUCK · #1" />
              <Octo x={960} y={760} t={tq} s={0.3} />
              {/* faceoff circle + dot */}
              <ellipse cx={FX} cy={FY + 40} rx={300} ry={90} fill="none" stroke="#b4a37e" strokeWidth={8} />
              <ellipse cx={FX} cy={FY + 40} rx={22} ry={8} fill="#8f7f5e" />
              <Net />
              <Octo x={GX + 110} y={GY - 30} t={tq} s={0.24} />
              {trail}
              {faceSticks}
              {cast.map(draw)}
              {hitSticks}
              <Word x={FX} y={1030} age={tq - T.whack} text="WHACK!" size={120} rot={-8} />
              {PB.slice(2, -1).map(([x, y, w], i) => <Word key={i} x={Math.min(Math.max(x, 200), 820)} y={y - 110} age={tq - T.whack - (i + 2) * HIT_DT} text={w} size={95} rot={i % 2 ? 7 : -7} />)}
              <Word x={GX - 40} y={1010} age={tq - T.goal} text="GOAL!" size={140} rot={6} />
              <Word x={GX - 20} y={1010} age={tq - S("b_blink") - 0.3} text="*blink*" size={90} rot={-4} />
              <Word x={HOLD[0]} y={950} age={tq - T.rew0} text="◀◀ REWIND" size={90} rot={-4} />
            </g>
          </g>
        </svg>
      </RetroCtx.Provider>

      {/* the ONE colour accent: red stopwatch */}
      <div style={{ position: "absolute", top: 190, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ position: "relative", width: 300, height: 300, transform: `scale(${tq >= T.goal && tq < T.goal + 0.3 ? 1.15 : 1}) rotate(${rewinding ? Math.sin(tq * 40) * 4 : 0}deg)` }}>
          <div style={{ position: "absolute", left: 125, top: -8, width: 50, height: 40, background: RED, border: `6px solid ${INK}`, borderRadius: 8 }} />
          <div style={{ position: "absolute", inset: 20, borderRadius: "50%", background: "#efe4cc", border: `14px solid ${RED}`, boxShadow: `0 0 30px ${RED}88, 8px 8px 0 #000` }} />
          <svg width={300} height={300} style={{ position: "absolute", inset: 0 }}>
            {Array.from({ length: 12 }).map((_, i) => { const a = i * Math.PI / 6; return <path key={i} d={`M${150 + Math.cos(a) * 100} ${150 + Math.sin(a) * 100} L${150 + Math.cos(a) * 112} ${150 + Math.sin(a) * 112}`} stroke={INK} strokeWidth={5} />; })}
            <path d={`M150 150 L${150 + Math.sin(sec / 5 * 2 * Math.PI) * 90} ${150 - Math.cos(sec / 5 * 2 * Math.PI) * 90}`} stroke={RED} strokeWidth={9} strokeLinecap="round" />
            <circle cx={150} cy={150} r={10} fill={RED} stroke={INK} strokeWidth={4} />
          </svg>
          <div style={{ position: "absolute", top: 178, left: 0, right: 0, textAlign: "center", fontFamily: "Liberation Mono, monospace", fontWeight: 700, fontSize: 52, color: RED }}>0:0{Math.floor(sec + 1e-6)}</div>
        </div>
      </div>

      {chunk && <div style={{ position: "absolute", top: 1560, left: 60, right: 170, textAlign: "center" }}>
        <span style={{ display: "inline-block", padding: "12px 28px", background: "#1a130b", border: "6px solid #efe4cc", borderRadius: 18, fontFamily: KID_FONT, fontWeight: 700, fontSize: 80, lineHeight: 1.1, color: "#efe4cc", letterSpacing: 2, transform: `scale(${t - chunk[0].start < 0.08 ? 0.9 + (t - chunk[0].start) * 1.25 : 1})` }}>
          {chunk.map((w, k) => <span key={k} style={{ color: w.keyword ? "#f5c542" : undefined }}>{(k ? " " : "") + w.display.replace(/^…/, "").toUpperCase()}</span>)}</span></div>}

      {tq >= S("h_fast") + 0.5 && tq < S("b_blink") + 0.2 && <div style={{ position: "absolute", top: 510, left: 0, right: 0, display: "flex", justifyContent: "center", fontFamily: KID_FONT, fontWeight: 700 }}>
        <div style={{ transform: `scale(${ease((tq - S("h_fast") - 0.5) / 0.22, 2.2)}) rotate(-2deg)`, padding: "10px 36px 14px", background: "#1a130b", color: "#efe4cc", border: "8px solid #efe4cc", borderRadius: 24, textAlign: "center", maxWidth: 900 }}>
          <div style={{ fontSize: 64, lineHeight: 1.05, color: "#f5c542" }}>FASTEST GOAL FROM THE START</div>
          <div style={{ fontSize: 36 }}>5 seconds · NHL record · shared by 4 players</div>
          <div style={{ fontSize: 26, color: "#bfae8a" }}>source: Guinness World Records / NHL records</div></div></div>}

      {/* small mid-video follow chip (no outro) */}
      {tq >= S("b_blink") && tq < S("c_again") + 0.3 && <div style={{ position: "absolute", top: 520, left: 60, fontFamily: KID_FONT, fontWeight: 700, fontSize: 38, padding: "8px 20px", background: "#efe4cc", color: INK, border: `6px solid ${INK}`, borderRadius: 16, transform: `rotate(-3deg) scale(${ease((tq - S("b_blink")) / 0.2, 2)})`, boxShadow: `6px 6px 0 ${INK}` }}>FOLLOW FOR #2 🐙</div>}

      <FilmOverlay seed={ffr} />
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: flick }} />
      {rewinding && <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, rgba(255,255,255,0.08) 0 6px, transparent 6px 18px)" }} />}
      <div style={{ position: "absolute", top: 60, left: 50, padding: "6px 16px", border: "4px solid #efe4cc", borderRadius: 12, fontFamily: KID_FONT, fontWeight: 700, fontSize: 30, color: "#efe4cc", background: "#1a130bcc", letterSpacing: 2 }}>ZAM · LIFE OF A PUCK #1</div>
    </AbsoluteFill>
  );
};
