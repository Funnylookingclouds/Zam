// Shared kit for the long episode "ZAM LOST THE STANLEY CUP!" (8 parts, one era-style each).
// A part = Kokoro voiceover (words.json timeline) + optional extra action seconds (shift) + a build() that draws the
// era set. The kit handles audio slicing, captions, chapter meter, octopus counter, quiz cards, fact cards, Clubby's
// sepia photo gag, 2.5D station camera + paper-on-table look, ZAP/time-tunnel in/out and the fade.
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { KID_FONT, useKidFont } from "../../heads/Heads";
import { DRAW, Mood, mouthOpen } from "../../mascots/Gang";
import { Octo, W, clamp, ease } from "../heads_cupday";
import { FilmOverlay, RetroDefs } from "../retro_sheet";
import { Big, Vortex, pop } from "../pilot_cup_styles";

export const FPS = 60;
export const INK = "#2a1b2e";
export type Who = "pucky" | "zam" | "biscuit" | "helmy" | "agenty" | "clubby";
export type St = "arena" | "scratch" | "engrave" | "news" | "comic" | "pop" | "anime" | "postcard";
export const CODE: Record<string, Who | "all"> = { p: "pucky", z: "zam", b: "biscuit", h: "helmy", a: "agenty", c: "clubby", x: "all" };
const SKATE_Y: Partial<Record<Who, number>> = { pucky: 88, biscuit: 114, helmy: 112, agenty: 108, clubby: 72 };
export const rnd = (k: number) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const CHAPTERS = ["NOW", "1892", "1905", "1924", "CARVE", "'90s", "1995", "NOW"];
export type Cast = { who: Who; x: number; y: number; s?: number; mood?: Mood; flip?: boolean; rot?: number; hop?: number; skate?: boolean; speed?: number; spray?: number; sx?: number; dim?: boolean; arm?: number };

export const camAt = (t: number, keys: [number, number, number, number][], whip = 0.2) => {
  let k = 0; keys.forEach((kk, i) => { if (t >= kk[0]) k = i; });
  const cur = keys[k], prev = keys[Math.max(0, k - 1)];
  const e = k === 0 ? 1 : ease(clamp((t - cur[0]) / whip), 0);
  const z = prev[3] + (cur[3] - prev[3]) * e, x = prev[1] + (cur[1] - prev[1]) * e, y = prev[2] + (cur[2] - prev[2]) * e;
  const cx = Math.min(Math.max(x, 540 / z), 1080 - 540 / z), cy = Math.min(Math.max(y, 960 / z), 1920 - 960 / z);
  return `translate(${540 - cx * z},${960 - cy * z}) scale(${z})`;
};
export const Snow: React.FC<{ x: number; y: number; age: number; n?: number; c?: string; dir?: number; stroke?: string }> = ({ x, y, age, n = 14, c = "#ffffff", dir = -1, stroke = "#9cc3df" }) => age < 0 || age > 0.9 ? null : <g>
  {Array.from({ length: n }).map((_, i) => { const a = Math.PI * (0.15 + 0.7 * rnd(i)), sp = 260 + rnd(i * 3) * 380; const px = x + dir * Math.cos(a) * sp * age, py = y - Math.sin(a) * sp * age + 700 * age * age; return <circle key={i} cx={px} cy={py} r={(10 + rnd(i * 7) * 14) * (1 - age * 0.6)} fill={c} stroke={stroke} strokeWidth={3} opacity={1 - age} />; })}
</g>;
export const Sparkle: React.FC<{ x: number; y: number; t: number; n?: number; r?: number; c?: string }> = ({ x, y, t, n = 6, r = 160, c = "#fff" }) => <g>
  {Array.from({ length: n }).map((_, i) => { const s = 0.4 + 0.6 * Math.abs(Math.sin(t * 5 + i * 1.7)); const a = i * 2.4; return <path key={i} transform={`translate(${x + Math.cos(a) * r * rnd(i + 1)},${y + Math.sin(a) * r * rnd(i + 2)}) scale(${s})`} d="M0 -26 L7 -7 L26 0 L7 7 L0 26 L-7 7 L-26 0 L-7 -7 Z" fill={c} stroke={INK} strokeWidth={3} />; })}
</g>;
/** small glowing portal on the floor (ellipse vortex) */
export const Portal: React.FC<{ x: number; y: number; t: number; k: number; w?: number }> = ({ x, y, t, k, w = 260 }) => k <= 0 ? null : <g transform={`translate(${x},${y}) scale(${ease(k, 1.6)})`}>
  {Array.from({ length: 6 }).map((_, i) => <ellipse key={i} rx={w * (1 - i * 0.14)} ry={w * 0.32 * (1 - i * 0.14)} fill="none" stroke={["#ff3fa4", "#3ad7ff", "#ffd23f", "#7cdc5a", "#b26bff", "#fff"][i]} strokeWidth={14 - i} strokeDasharray={`${60 - i * 6} ${24}`} transform={`rotate(${t * (i % 2 ? 200 : -240)} 0 0) scale(1,1)`} opacity={0.95} />)}
  <ellipse rx={w * 0.22} ry={w * 0.08} fill="#fff" opacity={0.9} />
</g>;
/** a big ZAP lightning flash */
export const Zap: React.FC<{ age: number; x?: number; y?: number }> = ({ age, x = 540, y = 1000 }) => age < 0 || age > 0.6 ? null : <g opacity={1 - age / 0.6}>
  <rect width={1080} height={1920} fill="#fff" opacity={Math.max(0, 0.7 - age * 3)} />
  {[0, 1, 2, 3, 4, 5].map((i) => { const a = i * 1.047 + age * 2; return <path key={i} d={`M${x} ${y} l${Math.cos(a) * 120} ${Math.sin(a) * 120 - 40} l${Math.cos(a + 0.3) * 60} ${Math.sin(a + 0.3) * 60 + 50} l${Math.cos(a) * 200} ${Math.sin(a) * 200}`} stroke="#ffe14a" strokeWidth={22} fill="none" strokeLinejoin="round" />; })}
  <Big x={x} y={y - 160} text="ZAP!" size={150} fill="#ffe14a" rot={-8} sc={pop(age, 2.6)} />
</g>;

// -------- the part runner --------
export type Ctx = {
  t: number; tq: number; ffr: number; seg: (id: string) => number; end: (id: string) => number; spk: Who | "all" | null;
  draw: (c: Cast, key?: string) => React.ReactNode; talking: (who: Who) => boolean;
};
export type CardSpec = { from: number; to: number; big: string; small: string; src?: string; top?: number };
export type PartDef = {
  id: string; words: W[]; audio: string; music: string; shift?: Record<string, number>; end: number;
  chapter: number; octoBefore: number; octoAt: number; style: St | ((t: number) => St);
  sfx?: [string, number, number, number?][]; build: (c: Ctx) => { scene: React.ReactNode; over?: React.ReactNode };
  musicVol?: (t: number, speaking: boolean) => number; tunnelIn?: boolean; tunnelOut?: number; title: string;
  quiz?: { at: number; q: string; dur?: number }; cards?: CardSpec[]; noCaption?: (t: number) => boolean;
  /** custom progress meter labels + current index over time (defaults: the Cup chapters); octoTotal 0 hides the counter */
  meter?: string[]; meterAt?: (t: number) => number; octoTotal?: number;
};
export const remap = (raw: W[], shift: Record<string, number> = {}) => {
  const SRC: Record<string, [number, number]> = {};
  const order: string[] = [];
  raw.forEach((w) => { const s = SRC[w.segment]; if (!s) order.push(w.segment); SRC[w.segment] = s ? [s[0], w.end] : [w.start, w.end]; });
  const PLACE: Record<string, number> = {}; let acc = 0;
  order.forEach((id) => { acc += shift[id] ?? 0; PLACE[id] = SRC[id][0] + acc; });
  const words = raw.map((w) => ({ ...w, start: w.start + PLACE[w.segment] - SRC[w.segment][0], end: w.end + PLACE[w.segment] - SRC[w.segment][0] }));
  return { SRC, PLACE, words, order };
};

const TABLE: Partial<Record<St, string>> = { engrave: "#5a3b22", comic: "#3b2a4a", pop: "#e9e2d0", postcard: "#2d5a7a" };
const cam3d = (st: St, a: number, ffr: number): string => {
  const sw = Math.sin(a * 0.35);
  switch (st) {
    case "arena": return `rotateX(${3 + sw * 3}deg) rotateY(${Math.sin(a * 0.27) * 6}deg) scale(1.14)`;
    case "scratch": return `rotateZ(${(rnd(ffr) - 0.5) * 1.2}deg) scale(1.06)`;
    case "engrave": return `translateY(30px) rotateX(${10 + sw * 4}deg) rotateZ(${Math.sin(a * 0.2) * 2}deg) scale(0.93)`;
    case "news": return `rotateY(${Math.sin(a * 0.3) * 3}deg) scale(1.08)`;
    case "comic": return `translateY(20px) rotateX(${10 + sw * 4}deg) rotateZ(${Math.sin(a * 0.22) * 2.5}deg) scale(0.95)`;
    case "pop": return `rotateY(${Math.sin(a * 0.9) * 10}deg) rotateX(3deg) scale(0.94)`;
    case "anime": return `rotateX(${sw * 2}deg) scale(1.06)`;
    case "postcard": return `translateY(20px) rotateX(${8 + sw * 3}deg) rotateZ(${Math.sin(a * 0.25) * 3}deg) scale(0.95)`;
  }
};
const CAP: Partial<Record<St, React.CSSProperties>> = { engrave: { fontFamily: "Georgia, serif", color: "#2b1d12", WebkitTextStroke: "0px" } };

export const QuizCard: React.FC<{ age: number; q: string; dur: number }> = ({ age, q, dur }) => {
  if (age < 0 || age > dur) return null;
  const n = Math.max(1, 3 - Math.floor((age - 0.35) / ((dur - 0.5) / 3)));
  return <div style={{ position: "absolute", top: 300, left: 60, right: 60, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, transform: `scale(${pop(age)}) rotate(-2deg)` }}>
    <div style={{ display: "inline-block", padding: "18px 34px 22px", background: "#1a0f3a", border: "10px solid #ffd23f", borderRadius: 30, boxShadow: "12px 12px 0 #000" }}>
      <div style={{ fontSize: 46, color: "#3ad7ff", letterSpacing: 4 }}>GUESS FIRST! 🤔</div>
      <div style={{ fontSize: 66, lineHeight: 1.05, color: "#fff", maxWidth: 860 }}>{q}</div>
      <div style={{ marginTop: 10, display: "flex", justifyContent: "center", gap: 24 }}>{[3, 2, 1].map((k) => <div key={k} style={{ width: 90, height: 90, borderRadius: 45, lineHeight: "84px", fontSize: 64, background: k === n && age > 0.35 ? "#ffd23f" : "#3a2a6e", color: k === n && age > 0.35 ? "#1a0f3a" : "#9a8ac0", transform: k === n && age > 0.35 ? `scale(${1.25 - ((age * 3) % 1) * 0.25})` : undefined }}>{k}</div>)}</div>
    </div></div>;
};
export const FactCard: React.FC<{ age: number; big: string; small: string; src?: string; top?: number; st: St }> = ({ age, big, small, src, top = 260, st }) => {
  if (age < 0) return null;
  const paper = st === "engrave" || st === "news";
  const bg = paper ? "#f1ead8" : st === "comic" ? "#fff8e7" : st === "pop" ? "#ffffff" : st === "anime" ? "#ffd23f" : st === "postcard" ? "#fffdf5" : "#1a0f3a";
  const fg = paper || st === "comic" || st === "pop" || st === "anime" || st === "postcard" ? "#1f1810" : "#fff";
  const font = paper ? "Georgia, serif" : KID_FONT;
  return <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", fontFamily: font, fontWeight: 700 }}>
    <div style={{ transform: `scale(${ease(age / 0.22, 2.2)}) rotate(-2deg)`, padding: "10px 36px 14px", background: bg, color: fg, border: `8px solid ${st === "arena" ? "#3ad7ff" : "#1f1810"}`, borderRadius: paper ? 4 : 24, textAlign: "center", maxWidth: 920, boxShadow: "10px 10px 0 #00000088" }}>
      <div style={{ fontSize: 66, lineHeight: 1.05, color: paper ? "#9a3b1c" : st === "arena" ? "#ffd23f" : "#c2185b" }}>{big}</div>
      <div style={{ fontSize: 36, letterSpacing: 1 }}>{small}</div>
      {src && <div style={{ fontSize: 26, opacity: 0.75 }}>source: {src}</div>}</div></div>;
};
/** Clubby's running gag: sepia photo of him "back then" */
export const ClubbyPhoto: React.FC<{ age: number; x: number; y: number; t: number; cap: string; prop?: "hat" | "jack" | "ring" | "gloves" | "chisel" | "boot"; s?: number }> = ({ age, x, y, t, cap, prop, s = 1 }) => {
  if (age < 0) return null;
  const Dr = DRAW.clubby;
  return <g transform={`translate(${x},${y}) rotate(${-5 + Math.sin(t * 2) * 1.5}) scale(${s * ease(age / 0.25, 2.2)})`}>
    <rect x={-170} y={-210} width={340} height={420} rx={8} fill="#6b4a2b" stroke={INK} strokeWidth={8} />
    <rect x={-145} y={-185} width={290} height={320} fill="#d8c7a0" />
    <g filter="url(#retroInk)"><g transform="translate(0,-20) scale(0.95)"><Dr p={{ open: 0.4, blink: false, look: 0, arm: 40, mood: "proud", t }} /></g>
      {prop === "hat" && <g transform="translate(0,-160)"><rect x={-40} y={-80} width={80} height={80} fill="#222" /><rect x={-62} y={-6} width={124} height={14} fill="#222" /></g>}
      {prop === "jack" && <g transform="translate(90,90)"><path d="M-40 0 L0 -50 L40 0 M-40 -50 L0 0 L40 -50" stroke="#555" strokeWidth={10} fill="none" /></g>}
      {prop === "ring" && <g transform="translate(0,70)"><ellipse rx={90} ry={34} fill="none" stroke="#777" strokeWidth={26} /></g>}
      {prop === "gloves" && [-100, 100].map((gx) => <ellipse key={gx} cx={gx} cy={-40} rx={34} ry={44} fill="#fff" stroke={INK} strokeWidth={5} />)}
      {prop === "chisel" && <path d="M80 -20 L140 -110" stroke="#444" strokeWidth={14} strokeLinecap="round" />}
      {prop === "boot" && <path d="M60 90 h70 v-40 h-30 v-40 h-40 Z" fill="#333" />}
    </g>
    <text y={180} textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize={30} fill="#f1ead8">{cap}</text>
    <Big x={150} y={-200} text="THAT'S ME!" size={44} fill="#ffd23f" rot={12} sw={8} />
  </g>;
};

export const CupPart: React.FC<{ def: PartDef }> = ({ def }) => {
  useKidFont();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const tq = Math.floor(t * 12) / 12;
  const ffr = Math.floor(t * 12);
  const { SRC, PLACE, words } = React.useMemo(() => remap(def.words, def.shift), [def]);
  const SEGW = React.useMemo(() => { const m: Record<string, W[]> = {}; words.forEach((w) => { (m[w.segment] ??= []).push(w); }); return m; }, [words]);
  const CHUNKS = React.useMemo(() => {
    const out: W[][] = []; let cur: W[] = [];
    words.forEach((w, i) => { cur.push(w); const n = words[i + 1]; if (cur.length === 3 || /[.?!,:]$/.test(w.display) || !n || n.segment !== w.segment) { out.push(cur); cur = []; } });
    return out;
  }, [words]);
  const cur = words.find((w) => t >= w.start - 0.04 && t <= w.end + 0.12);
  const spk = cur ? CODE[cur.segment[0]] : null;
  const segId = cur?.segment ?? null;
  const seg = (id: string) => PLACE[id];
  const end = (id: string) => PLACE[id] + SRC[id][1] - SRC[id][0];
  const talking = (who: Who) => spk === who || spk === "all";
  const mouth = (who: Who) => (talking(who) && segId ? mouthOpen(SEGW[segId], t) : 0);

  const draw = (c: Cast, key?: string) => {
    const Dr = DRAW[c.who];
    const talk = talking(c.who), open = mouth(c.who);
    const bounce = talk && !c.hop ? Math.abs(Math.sin(t * 14)) * 12 : 0;
    const sq = talk ? open * 0.08 : 0;
    const s = (c.s ?? 1) * 1.55;
    const arm = c.arm ?? (talk ? Math.sin(t * 16) * 26 : c.speed ? -30 + Math.sin(t * 10) * 20 : Math.sin(t * 4 + c.x) * 8);
    const sy = SKATE_Y[c.who] ?? 100;
    const dirX = c.flip ? -1 : 1;
    return <g key={key ?? c.who} opacity={c.dim ? 0.85 : 1}>
      {(c.speed ?? 0) > 0 && Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M${c.x - dirX * (140 * s * 0.5 + 30 + rnd(i + ffr) * 30)} ${c.y - 100 * s * 0.5 + i * 36 * s * 0.5} h${-dirX * (120 + rnd(i * 3 + ffr) * 160) * (c.speed ?? 0)}`} stroke="#ffffff" strokeWidth={8} strokeLinecap="round" opacity={0.75} />)}
      <ellipse cx={c.x} cy={c.y + 150 * s * 0.85} rx={130 * s * 0.8} ry={16 * s * 0.6} fill="#05020f" opacity={0.45} />
      <g transform={`translate(${c.x},${c.y - bounce - (c.hop ?? 0)}) rotate(${c.rot ?? 0}) scale(${s * (c.flip ? -1 : 1) * (1 + sq) * (c.sx ?? 1)},${s * (1 - sq)})`}>
        {c.skate && [-46, 46].map((x) => <g key={x} transform={`translate(${x},${sy})`}>
          <path d="M-22 -14 Q-24 14 -20 18 H28 Q34 10 22 2 L10 -14 Z" fill="#f8fafc" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M-30 26 H40 Q48 26 46 18" stroke="#c0c8d4" strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d="M-14 18 V26 M26 18 V26" stroke={INK} strokeWidth={4} />
        </g>)}
        <Dr p={{ open, blink: (ffr + Math.round(c.x)) % 37 === 0, look: spk && !talk ? 10 : 0, arm, mood: c.mood ?? "talk", t }} />
      </g>
      {(c.spray ?? -1) >= 0 && <Snow x={c.x + dirX * 60} y={c.y + 150 * s * 0.8} age={c.spray!} dir={dirX} />}
    </g>;
  };
  const ctx: Ctx = { t, tq, ffr, seg, end, spk, draw, talking };
  const st: St = typeof def.style === "function" ? def.style(t) : def.style;
  const { scene, over } = def.build(ctx);

  // tunnels
  const tin = def.tunnelIn ? clamp(1 - t / 0.55) : 0;
  const tout = def.tunnelOut !== undefined && t >= def.tunnelOut ? clamp((t - def.tunnelOut) / 0.5) : 0;
  const tunnelK = Math.max(tin, tout);
  const faceTf = tin > 0 ? `translateZ(${-1400 * tin}px) rotateZ(${tin * 40}deg)` : tout > 0 ? `translateZ(${tout * 1100}px)` : "";

  const chunk = CHUNKS.find((c, k) => t >= c[0].start - 0.04 && t < (CHUNKS[k + 1]?.[0].start ?? 999) - 0.04 && t <= c[c.length - 1].end + 0.4);
  const showCap = chunk && !(def.noCaption?.(t));
  const speaking = !!cur;
  const mv = (f: number) => (def.musicVol ? def.musicVol(f / FPS, !!words.find((w) => f / FPS >= w.start - 0.04 && f / FPS <= w.end + 0.12)) : (words.find((w) => f / FPS >= w.start - 0.04 && f / FPS <= w.end + 0.12) ? 0.4 : 0.75));
  void speaking;
  const octoN = def.octoBefore + (t >= def.octoAt ? 1 : 0);
  const octoPing = t >= def.octoAt && t < def.octoAt + 0.6;

  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      {Object.keys(PLACE).map((id) => <Sequence key={id} from={Math.round(PLACE[id] * FPS)}><Audio src={staticFile(def.audio)} startFrom={Math.max(0, Math.round((SRC[id][0] - 0.03) * FPS))} endAt={Math.round((SRC[id][1] + 0.1) * FPS)} /></Sequence>)}
      <Audio src={staticFile(def.music)} volume={mv} />
      {(def.sfx ?? []).map(([f, s, v, d], i) => <Sequence key={`x${i}`} from={Math.max(0, Math.round(s * FPS))} durationInFrames={d ?? 70}><Audio src={staticFile(f)} volume={v} /></Sequence>)}
      {def.tunnelIn && <Sequence from={0} durationInFrames={40}><Audio src={staticFile("whoosh.wav")} volume={0.4} /></Sequence>}
      {def.tunnelOut !== undefined && <Sequence from={Math.round(def.tunnelOut * FPS)} durationInFrames={40}><Audio src={staticFile("whoosh.wav")} volume={0.4} /></Sequence>}
      {def.quiz && <Sequence from={Math.round(def.quiz.at * FPS)} durationInFrames={Math.round((def.quiz.dur ?? 2.6) * FPS)}><Audio src={staticFile("sfx/beep.mp3")} volume={0.25} /></Sequence>}
      <Sequence from={Math.round(def.octoAt * FPS)} durationInFrames={50}><Audio src={staticFile("brand/ding.wav")} volume={0.35} /></Sequence>

      <div style={{ position: "absolute", inset: 0, perspective: 1500, perspectiveOrigin: "50% 45%" }}>
        <div style={{ position: "absolute", inset: 0, transform: faceTf, background: TABLE[st] ?? "#000" }}>
          {TABLE[st] && <div style={{ position: "absolute", inset: 0, background: st === "pop" ? "repeating-linear-gradient(90deg,#e9e2d0 0 60px,#ded6c2 60px 62px)" : `repeating-linear-gradient(${st === "comic" ? 0 : 90}deg, ${TABLE[st]} 0 38px, #00000022 38px 42px)` }} />}
          <div style={{ position: "absolute", inset: 0, transform: `perspective(1400px) ${cam3d(st, t, ffr)}`, boxShadow: TABLE[st] ? "0 40px 60px #000000aa" : undefined }}>
            <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
              <RetroDefs />
              {scene}
              {over}
            </svg>
            {st === "news" && <FilmOverlay seed={ffr} />}
            {st === "anime" && <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{Array.from({ length: 160 }).map((_, i) => <rect key={i} x={0} y={i * 12} width={1080} height={3} fill="#000" opacity={0.16} />)}</svg>}
          </div>
        </div>
      </div>
      {tunnelK > 0 && <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><Vortex t={t} k={tunnelK} /></svg>}

      {def.cards?.map((c, i) => t >= c.from && t < c.to ? <FactCard key={i} age={t - c.from} big={c.big} small={c.small} src={c.src} top={c.top} st={st} /> : null)}
      {def.quiz && <QuizCard age={t - def.quiz.at} q={def.quiz.q} dur={def.quiz.dur ?? 2.6} />}

      {showCap && <div style={{ position: "absolute", top: 1560, left: 60, right: 170, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, fontSize: 76, lineHeight: 1.1, color: "#fff", WebkitTextStroke: "14px #1a0f1f", paintOrder: "stroke fill", letterSpacing: 1, transform: `scale(${t - chunk![0].start < 0.08 ? 0.9 + (t - chunk![0].start) * 1.25 : 1})`, ...(CAP[st] ?? {}) }}>
        {chunk!.map((w, k) => <span key={k} style={{ color: w.keyword ? (st === "engrave" ? "#9a3b1c" : "#ffd23f") : undefined }}>{(k ? " " : "") + w.display.replace(/^…/, "").toUpperCase()}</span>)}</div>}

      {/* chapter meter */}
      <div style={{ position: "absolute", top: 118, left: 40, display: "flex", gap: 6, fontFamily: KID_FONT, fontWeight: 700 }}>
        {(def.meter ?? CHAPTERS).map((y, i) => { const ch = def.meterAt ? def.meterAt(t) : def.chapter; return <div key={i} style={{ minWidth: 76, textAlign: "center", padding: "4px 6px", borderRadius: 10, fontSize: i === ch ? 28 : 20, background: i === ch ? "#ffd23f" : i < ch ? "#5a4a6a" : "#1a0f1f88", color: i === ch ? "#1a0f1f" : "#fff", border: "3px solid #1a0f1f", transform: i === ch ? `scale(${1 + 0.15 * Math.max(0, 1 - (t - 0.5) / 0.3) * (t > 0.5 ? 1 : 0)})` : undefined }}>{y}</div>; })}
      </div>
      {/* octopus counter */}
      {(def.octoTotal ?? 8) > 0 && <div style={{ position: "absolute", top: 56, right: 190, padding: "4px 14px", borderRadius: 12, background: octoPing ? "#ff7ab6" : "#1a0f1fcc", border: "4px solid #fff", fontFamily: KID_FONT, fontWeight: 700, fontSize: 32, color: "#fff", transform: `scale(${octoPing ? 1.25 - (t - def.octoAt) * 0.4 : 1})` }}>🐙 {octoN}/{def.octoTotal ?? 8}</div>}
      <div style={{ position: "absolute", top: 56, left: 40, padding: "6px 16px", border: "4px solid #fff", borderRadius: 12, fontFamily: KID_FONT, fontWeight: 700, fontSize: 30, color: "#fff", background: "#1a0f1fcc", letterSpacing: 2 }}>ZAM · {def.title}</div>
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: interpolate(t, [def.end - 0.1, def.end], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
    </AbsoluteFill>
  );
};
/** chapter title card drawn in-scene (svg) */
export const ChapterTitle: React.FC<{ age: number; dur?: number; big: string; small: string; st: St }> = ({ age, dur = 1.6, big, small, st }) => {
  if (age < 0 || age > dur) return null;
  const out = age > dur - 0.25 ? 1 - (age - dur + 0.25) / 0.25 : 1;
  const serif = st === "engrave" || st === "news";
  const fill = st === "engrave" ? "#2b1d12" : st === "news" ? "#1f1810" : "#fff";
  return <g opacity={out} transform={`translate(540,880) scale(${pop(age, 2)})`}>
    <rect x={-470} y={-170} width={940} height={300} rx={serif ? 6 : 34} fill={serif ? "#f1ead8" : st === "comic" ? "#ffd23f" : st === "pop" ? "#ff3fa4" : st === "anime" ? "#1a0a2e" : st === "postcard" ? "#2d8fd5" : "#1a0f3a"} stroke={serif ? "#1f1810" : "#fff"} strokeWidth={10} />
    <text y={-30} textAnchor="middle" fontFamily={serif ? "Georgia, serif" : KID_FONT} fontWeight={700} fontSize={120} letterSpacing={6} fill={st === "anime" ? "#ffd23f" : fill} stroke={serif ? "none" : INK} strokeWidth={serif ? 0 : 10} paintOrder="stroke">{big}</text>
    <text y={70} textAnchor="middle" fontFamily={serif ? "Georgia, serif" : KID_FONT} fontStyle={serif ? "italic" : undefined} fontWeight={700} fontSize={58} letterSpacing={8} fill={st === "anime" ? "#ff4fd8" : fill}>{small}</text>
  </g>;
};
export { Octo, clamp, ease, Big, pop };
