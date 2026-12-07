// "Clubby Gets Taped!" – ~19.5 s 1930s retro special on a sepia outdoor pond rink. Clubby's bare wooden blade cracks;
// Helmy: early 1900s players fixed sticks with black electrical (friction) tape → tape-wrap spin → Clubby: "finally
// some bounce protection – now I can shoot slap shots even HARDER!" → WHACK → Pucky sticks to the tape → Biscuit:
// "That's called puck control." Facts: tape kept wooden blades from cracking/splintering and gave grip on the puck.
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import WORDS_RAW from "../data/clubby_taped_words.json";
import { KID_FONT, RetroCtx, useKidFont } from "../heads/Heads";
import { DRAW, Mood, mouthOpen } from "../mascots/Gang";
import { W, clamp, ease } from "./heads_cupday";
import { FilmOverlay, RetroDefs } from "./retro_sheet";
import { Octo, Word } from "./retro_puckyday";

const FPS = 60, BEAT = 60 / 130;
const INK = "#1f1810";
const RAW = WORDS_RAW as W[];
const PLACE: Record<string, number> = { c_crack: 0.5, h_tape: 2.4, c_ahh: 7.45, c_harder: 9.9, p_wait: 12.65, p_stuck: 14.6, b_control: 15.75 };
const SRC: Record<string, [number, number]> = {};
RAW.forEach((w) => { const s = SRC[w.segment]; SRC[w.segment] = s ? [s[0], w.end] : [w.start, w.end]; });
const WORDS: W[] = RAW.map((w) => { const d = PLACE[w.segment] - SRC[w.segment][0]; return { ...w, start: w.start + d, end: w.end + d }; });
const S = (id: string) => PLACE[id];
const E = (id: string) => PLACE[id] + SRC[id][1] - SRC[id][0];
const wIn = (id: string, d: string) => WORDS.find((w) => w.segment === id && w.display.toLowerCase().replace(/[^a-z0-9']/g, "").startsWith(d))?.start ?? S(id);
const T = {
  crack: wIn("c_crack", "cracking"), tapeW: wIn("h_tape", "tape"), wrap0: E("h_tape") + 0.15, wrap1: E("h_tape") + 1.55,
  harder: wIn("c_harder", "harder"), windup: S("p_wait") - 0.1, whack: E("p_wait") + 0.35, stuck: S("p_stuck"), control: S("b_control"),
};
const FOLLOW = E("b_control") + 0.45, END = FOLLOW + 2.0;
export const RETRO_CLUBBY_TAPED_FRAMES = Math.round(END * FPS);
type Who = "clubby" | "helmy" | "pucky" | "biscuit";
const CODE: Record<string, Who> = { c: "clubby", h: "helmy", p: "pucky", b: "biscuit" };
const rnd = (k: number) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const SEGWORDS: Record<string, W[]> = {};
WORDS.forEach((w) => { (SEGWORDS[w.segment] ??= []).push(w); });
const CHUNKS: W[][] = (() => {
  const out: W[][] = []; let cur: W[] = [];
  WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (cur.length === 3 || /[.?!,:…]$/.test(w.display) || !n || n.segment !== w.segment) { out.push(cur); cur = []; } });
  return out;
})();
const hopOnBeat = (t: number, h: number) => Math.abs(Math.sin(Math.PI * t / BEAT)) * h;

// ---------------- pond rink set ----------------
const Tree: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <rect x={-14} y={-20} width={28} height={70} fill="#6d6250" stroke={INK} strokeWidth={5} />
  {[0, 1, 2].map((i) => <path key={i} d={`M${-110 + i * 22} ${-10 - i * 90} L0 ${-150 - i * 90} L${110 - i * 22} ${-10 - i * 90} Z`} fill="#8f7f5e" stroke={INK} strokeWidth={6} strokeLinejoin="round" />)}
  {[0, 1, 2].map((i) => <path key={`s${i}`} d={`M${-90 + i * 22} ${-20 - i * 90} q45 -26 90 -8 q45 -14 ${90 - i * 44} 8`} fill="none" stroke="#fbf7ee" strokeWidth={12} strokeLinecap="round" />)}
</g>;
const Pond: React.FC<{ t: number }> = ({ t }) => <g>
  <rect width={1080} height={1920} fill="#d8caa9" />
  {Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={rnd(i) * 1080} cy={(rnd(i + 7) * 900 + t * (40 + rnd(i) * 40)) % 900} r={4 + rnd(i * 3) * 6} fill="#fbf7ee" opacity={0.85} />)}
  <path d="M0 640 Q200 560 420 620 T820 600 T1080 630 V980 H0 Z" fill="#cdbd98" stroke={INK} strokeWidth={6} />
  <Tree x={110} y={760} s={0.9} /><Tree x={300} y={700} s={0.6} /><Tree x={820} y={720} s={0.75} /><Tree x={990} y={780} s={1.0} />
  <rect x={0} y={880} width={1080} height={120} fill="#a89670" stroke={INK} strokeWidth={7} />
  {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M${i * 95} 880 v120`} stroke={INK} strokeWidth={5} />)}
  <rect x={300} y={830} width={480} height={80} rx={10} fill="#efe4cc" stroke={INK} strokeWidth={7} />
  <text x={540} y={886} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={44} fill={INK}>POND HOCKEY · 1900s</text>
  {/* ice */}
  <rect x={0} y={1000} width={1080} height={920} fill="#efe9dc" />
  {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M${rnd(i) * 1000} ${1060 + rnd(i + 2) * 700} q${60 + rnd(i) * 80} ${-10 + rnd(i * 4) * 20} ${140 + rnd(i) * 120} 0`} stroke="#cbbd9c" strokeWidth={5} fill="none" />)}
  <path d="M-40 1560 Q300 1500 540 1530 T1120 1520 V1960 H-40 Z" fill="#fbf7ee" stroke={INK} strokeWidth={6} />
</g>;
/** roll of black friction tape */
const Roll: React.FC<{ x: number; y: number; r?: number; t: number; octo?: boolean }> = ({ x, y, r = 46, t, octo }) => <g transform={`translate(${x},${y}) rotate(${t * 200})`}>
  <circle r={r} fill="#1a1612" stroke={INK} strokeWidth={6} /><circle r={r * 0.82} fill="none" stroke="#4a4238" strokeWidth={3} />
  <circle r={r * 0.46} fill="#efe4cc" stroke={INK} strokeWidth={5} />
  {octo && <g transform={`rotate(${-t * 200})`}><Octo x={0} y={-2} t={t} s={0.42 * (r / 46)} /></g>}
</g>;
const Card: React.FC<{ top: number; age: number; big: string; small: string; src?: string; rot?: number }> = ({ top, age, big, small, src, rot = 3 }) => age < 0 ? null : (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", fontFamily: KID_FONT, fontWeight: 700 }}>
    <div style={{ transform: `scale(${ease(age / 0.22, 2.2)}) rotate(${rot}deg)`, padding: "10px 40px 16px", background: "#1a130b", color: "#efe4cc", border: "8px solid #efe4cc", borderRadius: 24, textAlign: "center", maxWidth: 920 }}>
      <div style={{ fontSize: 66, lineHeight: 1.05, color: "#f5c542" }}>{big}</div>
      <div style={{ fontSize: 36, letterSpacing: 1 }}>{small}</div>
      {src && <div style={{ fontSize: 26, color: "#bfae8a" }}>source: {src}</div>}</div></div>
);

type Shot = { from: number; cam: [number, number, number] };
const SHOTS: Shot[] = [
  { from: 0, cam: [560, 1180, 1.22] },
  { from: T.crack - 0.15, cam: [520, 1380, 1.6] },
  { from: S("h_tape") - 0.1, cam: [430, 1200, 1.15] },
  { from: T.wrap0 - 0.05, cam: [560, 1330, 1.4] },
  { from: S("c_ahh") - 0.1, cam: [600, 1150, 1.35] },
  { from: S("c_harder") - 0.1, cam: [580, 1200, 1.28] },
  { from: S("p_wait") - 0.1, cam: [380, 1420, 1.6] },
  { from: T.whack - 0.05, cam: [540, 1180, 1.2] },
  { from: T.stuck - 0.1, cam: [460, 1250, 1.3] },
  { from: T.control - 0.1, cam: [800, 1260, 1.45] },
  { from: FOLLOW - 0.05, cam: [540, 1180, 1.18] },
];
type Cast = { who: Who; x: number; y: number; s?: number; mood?: Mood; flip?: boolean; rot?: number; hop?: number; sq?: number; arm?: number };

export const RetroClubbyTaped: React.FC = () => {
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
  const [sx, sy, sz] = SHOTS[si].cam;
  const cz = sz, cx = Math.min(Math.max(sx, 540 / cz), 1080 - 540 / cz), cy = Math.min(Math.max(sy, 960 / cz), 1920 - 960 / cz);
  const jx = (rnd(ffr) - 0.5) * 6, jy = (rnd(ffr + 99) - 0.5) * 8;
  const slam = (at: number) => tq >= at && tq < at + 0.3;
  const shake = slam(T.crack) || slam(T.whack) ? (rnd(ffr * 5) - 0.5) * 44 : 0;
  const cam = `translate(${540 - cx * cz + jx + shake}, ${960 - cy * cz + jy}) scale(${cz})`;

  // ---- Clubby state ----
  const CX = 600, CY = 1250, CS = 1.1, K = CS * 1.55;
  const wrapK = clamp((tq - T.wrap0) / (T.wrap1 - T.wrap0));
  const taped = tq >= T.wrap0;
  const spin = tq >= T.wrap0 && tq < T.wrap1 ? Math.sin((tq - T.wrap0) * 22) * 18 : 0;
  // swing: windup (lean back) → whack (fast sweep) → follow-through with Pucky stuck on the blade
  let crot = spin;
  if (tq >= T.windup && tq < T.whack) crot = 22 * ease(clamp((tq - T.windup) / 0.35), 0);
  else if (tq >= T.whack && tq < T.whack + 0.15) crot = 22 - 62 * ((tq - T.whack) / 0.15);
  else if (tq >= T.whack + 0.15) crot = -40 + 40 * ease(clamp((tq - T.whack - 0.15) / 0.5), 1.6) + (tq >= T.stuck ? Math.sin(tq * 6) * 6 : 0);
  // blade tip in world coords (local ≈ (-70, 100))
  const rad = (crot * Math.PI) / 180;
  const tipX = CX + K * (-70 * Math.cos(rad) - 100 * Math.sin(rad)), tipY = CY + K * (-70 * Math.sin(rad) + 100 * Math.cos(rad));
  const stuck = tq >= T.whack;
  const cast: Cast[] = [];
  const cMood: Mood = tq >= FOLLOW ? "laugh" : tq >= T.control ? "smug" : tq >= T.stuck ? "shock" : tq >= T.windup ? "determined" : tq >= T.harder ? "angry" : tq >= S("c_ahh") ? "bliss" : taped ? "dizzy" : tq >= S("h_tape") ? "sad" : tq >= T.crack ? "shock" : "talk";
  cast.push({ who: "clubby", x: CX, y: CY, s: CS, mood: cMood, rot: crot, arm: tq >= T.harder && tq < T.whack ? 60 : 20, hop: tq >= FOLLOW ? hopOnBeat(t, 70) : tq >= S("c_ahh") && tq < S("c_harder") ? hopOnBeat(t, 18) : 0 });
  const hIn = clamp((tq - S("h_tape") + 0.4) / 0.3), hOut = clamp((tq - T.wrap1 - 0.2) / 0.3);
  if (hIn > 0 && (hOut < 1 || tq >= FOLLOW)) cast.push({ who: "helmy", x: tq >= FOLLOW ? 170 : -150 + 330 * ease(hIn, 1.4) - 330 * hOut, y: 1270, s: 0.8, mood: tq >= FOLLOW ? "laugh" : tq >= T.wrap0 ? "laugh" : "talk", hop: tq >= FOLLOW ? hopOnBeat(t + 0.2, 60) : 0 });
  const pIn = tq >= S("p_wait") - 0.5;
  if (pIn && !stuck) cast.push({ who: "pucky", x: tipX - 70, y: tipY - 30, s: 0.6, mood: tq >= E("p_wait") - 0.3 ? "scared" : "wow" });
  if (stuck) cast.push({ who: "pucky", x: tipX - 50, y: tipY - 40, s: 0.6, mood: tq >= FOLLOW ? "laugh" : tq >= T.control ? "grumpy" : "dizzy", rot: crot * 1.2 + Math.sin(tq * 9) * 8 });
  const bIn = clamp((tq - T.control + 0.4) / 0.3);
  if (bIn > 0) cast.push({ who: "biscuit", x: 1240 - 380 * ease(bIn, 1.4), y: 1290, s: 0.82, mood: tq >= FOLLOW ? "laugh" : "smug", flip: true, hop: tq >= FOLLOW ? hopOnBeat(t + 0.4, 60) : 0 });

  const tf = (c: Cast) => {
    const talk = spk === c.who, open = mouth(c.who);
    const bounce = talk && !c.hop ? Math.abs(Math.sin(tq * 14)) * 10 : 0;
    const sq = c.sq ?? (talk ? open * 0.08 : 0);
    const s = (c.s ?? 1) * 1.55;
    return { open, talk, s, str: `translate(${c.x},${c.y - bounce - (c.hop ?? 0)}) rotate(${c.rot ?? 0}) scale(${s * (c.flip ? -1 : 1) * (1 + sq)},${s * (1 - sq)})` };
  };
  const draw = (c: Cast) => {
    const Dr = DRAW[c.who];
    const { open, talk, s, str } = tf(c);
    const arm = c.arm !== undefined ? c.arm + (talk ? Math.sin(tq * 16) * 14 : 0) : talk ? Math.sin(tq * 16) * 26 : Math.sin(tq * 4 + c.x) * 8;
    return <g key={c.who}>
      {c.who !== "pucky" || !stuck ? <ellipse cx={c.x} cy={c.y + 150 * s * 0.8} rx={120 * s * 0.8} ry={16 * s * 0.6} fill={INK} opacity={0.3} /> : null}
      <g transform={str}>
        <Dr p={{ open, blink: (ffr + Math.round(c.x)) % 37 === 0, look: spk && spk !== c.who ? 10 : 0, arm, mood: c.mood ?? "talk", t: tq }} />
        {c.who === "clubby" && <g>
          {/* bare wood blade + knob before the tape; the black tape is revealed left→right during the wrap */}
          <clipPath id="bareClip"><rect x={-130 + 175 * wrapK} y={60} width={200} height={70} /></clipPath>
          <clipPath id="knobClip"><rect x={-40 + 80 * wrapK} y={-145} width={90} height={40} /></clipPath>
          <g clipPath="url(#bareClip)">
            <path d="M-30 70 L30 70 L38 96 Q40 112 20 114 L-110 114 Q-122 112 -118 98 L-102 90 L-30 88 Z" fill="#d9a55f" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <path d="M-100 100 H10" stroke="#a8733a" strokeWidth={3} />
            {tq >= T.crack && <path d={`M-20 92 l-14 8 l-12 -6 l-16 10 l-14 -4 l${-14 * clamp((tq - T.crack) / 0.4)} 8`} stroke={INK} strokeWidth={5} fill="none" strokeLinejoin="round" />}
            {tq >= T.crack + 0.2 && <path d="M-70 104 l-10 8 M-48 92 l6 -8" stroke={INK} strokeWidth={4} />}
          </g>
          <g clipPath="url(#knobClip)"><rect x={-37} y={-140} width={74} height={30} rx={6} fill="#d9a55f" stroke={INK} strokeWidth={4} /></g>
        </g>}
      </g>
    </g>;
  };
  // splinters on the crack
  const splinters = tq >= T.crack && tq < T.crack + 0.9 ? Array.from({ length: 8 }).map((_, i) => { const a = tq - T.crack; const bx = CX - 50 * K, by = CY + 100 * K; return <path key={i} d="M0 0 l26 6" stroke={INK} strokeWidth={7} strokeLinecap="round" transform={`translate(${bx + Math.cos(i * 0.8) * 300 * a},${by - Math.sin(i * 0.6 + 0.4) * 340 * a + 500 * a * a}) rotate(${a * 700 + i * 40})`} />; }) : null;
  // tape roll: Helmy holds it, then it orbits the blade during the wrap
  let roll: React.ReactNode = null;
  if (hIn > 0 && tq < T.wrap0) { const h = cast.find((c) => c.who === "helmy"); if (h) roll = <Roll x={h.x + 150} y={h.y - 20} t={tq * 0.2} octo />; }
  else if (tq >= T.wrap0 && tq < T.wrap1) { const a = (tq - T.wrap0) * 16; const bx = CX - (130 - 175 * wrapK) * K * 0.6 - 20, by = CY + 95 * K; roll = <g><Roll x={bx + Math.cos(a) * 30} y={by + Math.sin(a) * 90} r={38} t={tq} />
    {Array.from({ length: 5 }).map((_, i) => <path key={i} d={`M${bx - 60 + i * 30} ${by - 60} q20 60 0 120`} stroke="#1a1612" strokeWidth={8} fill="none" opacity={0.5} />)}</g>; }

  const chunk = CHUNKS.find((c, k) => t >= c[0].start - 0.04 && t < (CHUNKS[k + 1]?.[0].start ?? 99) - 0.04 && t <= c[c.length - 1].end + 0.4);
  const flick = 0.05 + rnd(ffr * 3) * 0.08;
  const outro = tq >= FOLLOW;
  const iris = interpolate(tq, [END - 0.55, END - 0.1], [1400, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const musicVol = (f: number) => { const tt = f / FPS; return tt < 0.5 ? 0.6 : tt < T.whack ? 0.22 : tt < T.whack + 0.2 ? 0 : tt < FOLLOW ? 0.25 : 0.7; };
  const sfx: [string, number, number, number?][] = [
    ["sfx/horn.wav", 0, 0.3, 45], ["sfx/crack.wav", T.crack, 0.7], ["sfx/scrape.wav", T.crack + 0.1, 0.3],
    ["sfx/tape_rip.wav", T.wrap0, 0.6], ["sfx/tape_rip.wav", T.wrap0 + 0.6, 0.5], ["brand/ding.wav", T.wrap1, 0.45],
    ["sfx/chime.wav", S("h_tape") + 0.8, 0.45], ["brand/riser.wav", T.windup, 0.3], ["brand/impact.wav", T.whack, 0.8], ["sfx/boing.wav", T.whack + 0.15, 0.45],
    ["brand/rimshot.wav", E("b_control") + 0.05, 0.5], ["sfx/crowd.wav", E("b_control") + 0.1, 0.35, 150],
  ];

  return (
    <AbsoluteFill style={{ background: "#0b0805", overflow: "hidden" }}>
      {Object.keys(PLACE).map((id) => <Sequence key={id} from={Math.round(PLACE[id] * FPS)}><Audio src={staticFile("ep/clubby_taped.mp3")} startFrom={Math.max(0, Math.round((SRC[id][0] - 0.03) * FPS))} endAt={Math.round((SRC[id][1] + 0.08) * FPS)} /></Sequence>)}
      <Audio src={staticFile("music_pucky_bounce_long.mp3")} volume={musicVol} />
      <Audio src={staticFile("sfx/film_crackle_long.wav")} volume={0.22} />
      {SHOTS.slice(1).map((s) => <Sequence key={s.from} from={Math.round(s.from * FPS)} durationInFrames={30}><Audio src={staticFile("whoosh.wav")} volume={0.22} /></Sequence>)}
      {sfx.map(([f, at, v, d], i) => <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={d ?? 90}><Audio src={staticFile(f)} volume={v} /></Sequence>)}

      <RetroCtx.Provider value={true}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <RetroDefs />
          <g transform={cam}>
            <g filter="url(#retroInk)">
              <Pond t={tq} />
              {outro && <Octo x={850} y={1470} t={tq} s={0.55} />}
              {cast.map(draw)}
              {roll}
              {splinters}
              <Word x={420} y={1150} age={tq - T.crack} text="CRACK!" size={110} rot={-8} />
              <Word x={560} y={1060} age={tq - T.wrap0} text="RRRIP!" size={110} rot={6} />
              <Word x={560} y={1060} age={tq - T.wrap0 - 0.7} text="RRRIP!" size={110} rot={-6} />
              <Word x={540} y={1080} age={tq - T.whack} text="WHACK!" size={130} rot={-6} />
              <Word x={420} y={1130} age={tq - T.stuck - 0.1} text="STICK!" size={90} rot={8} />
            </g>
          </g>
        </svg>
      </RetroCtx.Provider>

      {chunk && !outro && <div style={{ position: "absolute", top: 1560, left: 60, right: 170, textAlign: "center" }}>
        <span style={{ display: "inline-block", padding: "12px 28px", background: "#1a130b", border: "6px solid #efe4cc", borderRadius: 18, fontFamily: KID_FONT, fontWeight: 700, fontSize: 76, lineHeight: 1.1, color: "#efe4cc", letterSpacing: 2, transform: `scale(${t - chunk[0].start < 0.08 ? 0.9 + (t - chunk[0].start) * 1.25 : 1})` }}>
          {chunk.map((w, k) => <span key={k} style={{ color: w.keyword ? "#f5c542" : undefined }}>{(k ? " " : "") + w.display.replace(/^…/, "").toUpperCase()}</span>)}</span></div>}

      {tq >= S("h_tape") + 0.8 && tq < S("c_ahh") && <Card top={250} age={tq - S("h_tape") - 0.8} big="EARLY 1900s: FIRST STICK TAPE" small="black electrical tape · stopped cracks + gripped the puck" src="hockey tape history (Wikipedia)" rot={-2} />}

      {tq < T.crack - 0.15 && <div style={{ position: "absolute", top: 170, left: 50, right: 50, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700 }}>
        <div style={{ display: "inline-block", padding: "14px 30px", background: "#efe4cc", color: INK, border: `8px solid ${INK}`, borderRadius: 20, fontSize: 80, lineHeight: 1.05, transform: `rotate(-2deg) scale(${ease(t / 0.2, 2)})`, boxShadow: `10px 10px 0 ${INK}` }}>WHEN WERE STICKS<br /><span style={{ color: "#b07d12" }}>FIRST TAPED?!</span></div></div>}

      {outro && <div style={{ position: "absolute", top: 520, width: 1080, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, color: INK }}>
        <div style={{ display: "inline-block", padding: "14px 34px", background: "#efe4cc", border: `8px solid ${INK}`, borderRadius: 22, boxShadow: `10px 10px 0 ${INK}`, transform: `rotate(-2deg) scale(${ease((tq - FOLLOW) / 0.2, 2)})` }}>
          <div style={{ fontSize: 88, lineHeight: 1.05 }}>FOLLOW FOR MORE!</div>
          {tq >= FOLLOW + 0.8 && <div style={{ fontSize: 50, marginTop: 10, color: "#8a5f0a" }}>DID YOU FIND THE OCTOPUS?</div>}
        </div></div>}

      <FilmOverlay seed={ffr} />
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: flick }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs><mask id="irisCT"><rect width={1080} height={1920} fill="#fff" /><circle cx={540} cy={1150} r={iris} fill="#000" /></mask></defs>
        <rect width={1080} height={1920} fill="#0b0805" mask="url(#irisCT)" />
      </svg>
      <div style={{ position: "absolute", top: 60, left: 50, padding: "6px 16px", border: "4px solid #efe4cc", borderRadius: 12, fontFamily: KID_FONT, fontWeight: 700, fontSize: 30, color: "#efe4cc", background: "#1a130bcc", letterSpacing: 2 }}>ZAM · CLUBBY GETS TAPED</div>
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: interpolate(t, [END - 0.1, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
    </AbsoluteFill>
  );
};
