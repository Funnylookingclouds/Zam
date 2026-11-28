/** ZAM 2.5D Arena 2.0 – shared engine for episodes without the intro card.
 *  - Starts in the action at 0.0 s (brand = animated watermark chip), outro unchanged (Outro2).
 *  - Three depth layers: blurred foreground props (FG), characters, arena.
 *  - Living camera: every shot gets a continuous push-in, whip-pan (motion blur) on chosen cuts, punch-ins on punchlines.
 *  - Diegetic data: LED boards placed inside the scene (LED), small source chip instead of the big sticker.
 *  - Lower-third captions in 2–3 word chunks, keywords cyan, current word yellow.
 *  - Speaker spotlight cone, glow, VFX helpers: Trail (motion trail cyan → red), Confetti, Sweat, Dust, Shake. */
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { HAND, clamp } from "../presenter/kit";
import { FONT } from "../theme";
import { Mascot, mouthOpen, type Mood, type Who } from "../mascots/Gang";
import { Cut, dlerp, type DCam } from "../hl3d/Diorama";
import { FPS } from "./Episode";
import { Outro2 } from "../episodes/cup_pilot_25d";

export type Wd = { word: string; display: string; start: number; end: number; segment: string; keyword?: boolean };
export const back = { ...clamp, easing: Easing.out(Easing.back(1.8)) };
export const soft = { ...clamp, easing: Easing.inOut(Easing.sin) };
export const camAt = (t: number, t0: number, t1: number, a: DCam, b: DCam) => dlerp(a, b, interpolate(t, [t0, t1], [0, 1], soft));
const WHO: Record<string, Who> = { p: "pucky", h: "helmy", z: "zam", b: "biscuit", c: "clubby", a: "agenty" };

/** Per-episode helpers bound to the words JSON. */
export const makeKit = (WORDS: Wd[]) => {
  const seg = (id: string) => { const ws = WORDS.filter((w) => w.segment === id); return { a: ws[0].start, b: ws[ws.length - 1].end }; };
  const wordAt = (id: string, k: number) => WORDS.filter((w) => w.segment === id)[k].start;
  const talk = (who: Who, t: number) => { const ws = WORDS.filter((w) => WHO[w.segment[0]] === who); return ws.some((w) => t >= w.start - 0.05 && t <= w.end + 0.05) ? mouthOpen(ws, t) : 0; };
  const bump = (who: Who, t: number) => { const w = WORDS.find((x) => t >= x.start && t <= x.end && WHO[x.segment[0]] === who); return w ? Math.max(0, 1 - (t - w.start) * 5) : 0; };
  const speaker = (t: number): Who | undefined => { const w = WORDS.find((x) => t >= x.start - 0.1 && t <= x.end + 0.25); return w ? WHO[w.segment[0]] : undefined; };
  /** Mascot in the diorama with anticipation (small crouch before each line) and a hop on words. */
  const G: React.FC<{ who: Who; t: number; cam: DCam; x: number; z: number; size: number; mood: Mood; y?: number; flip?: boolean; lookAt?: number; tilt?: number; baby?: boolean; shades?: boolean; shake?: number; children?: React.ReactNode }> = (p) => {
    const o = talk(p.who, p.t); const b = bump(p.who, p.t);
    const next = WORDS.find((w) => WHO[w.segment[0]] === p.who && w.start > p.t && w.start - p.t < 0.18 && (WORDS[WORDS.indexOf(w) - 1]?.segment !== w.segment));
    const crouch = next ? 1 - (next.start - p.t) / 0.18 : 0;
    const sh = p.shake ? Math.sin(p.t * 95) * p.shake : 0;
    return <Cut x={p.x + sh} z={p.z} y={(p.y ?? 0) - b * 26 + crouch * 10} cam={p.cam} size={p.size} toon tilt={p.tilt}><div style={{ position: "relative", transform: `scale(${1 + crouch * 0.05}, ${1 - crouch * 0.06})`, transformOrigin: "50% 100%" }}><Mascot who={p.who} size={p.size} mood={p.mood} open={o} talking={o > 0} noSticker flip={p.flip} lookAt={p.lookAt} baby={p.baby} shades={p.shades} seed={`a2${p.who}`} />{p.children}</div></Cut>;
  };
  return { seg, wordAt, talk, bump, speaker, G };
};

export const Jumbo: React.FC<{ text: string; small?: string }> = ({ text, small }) => (
  <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, color: "#fde047", textShadow: "0 0 18px #facc15", background: "repeating-linear-gradient(0deg,#0000 0 4px,#0003 4px 6px)", textAlign: "center", lineHeight: 1 }}>
    <div style={{ fontSize: text.length > 12 ? 50 : 66 }}>{text}</div>{small && <div style={{ fontSize: 34, color: "#67e8f9", marginTop: 8 }}>{small}</div>}
  </div>
);

/** Diegetic LED board (place it in the scene with <Cut>): glowing numbers that live in the arena. */
export const LED: React.FC<{ w?: number; title?: string; value: string; sub?: string; color?: string; flick?: number }> = ({ w = 520, title, value, sub, color = "#22e3ff", flick = 0 }) => (
  <div style={{ width: w, padding: "14px 18px", background: "#05070f", border: "10px solid #1f2937", borderRadius: 14, boxShadow: `0 0 50px ${color}88, inset 0 0 30px #000`, textAlign: "center", fontFamily: FONT, fontWeight: 900, position: "relative", overflow: "hidden" }}>
    {title && <div style={{ fontSize: w * 0.055, color: "#fde047", letterSpacing: 3, textShadow: "0 0 12px #facc15" }}>{title}</div>}
    <div style={{ fontSize: w * 0.2, lineHeight: 1, color: "#fff", WebkitTextStroke: `${w * 0.012}px ${color}`, textShadow: `0 0 10px ${color}, 0 0 26px ${color}`, opacity: 0.92 + 0.08 * Math.sin(flick * 40) }}>{value}</div>
    {sub && <div style={{ fontSize: w * 0.05, color: "#e2e8f0", marginTop: 6 }}>{sub}</div>}
    <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg,#0000 0 3px,#0003 3px 5px)" }} />
  </div>
);

/** Foreground layer: big out-of-focus props close to the lens (bottom corners, behind captions). */
export const FG: React.FC<{ t: number; kind?: "pucks" | "bottle" | "stick" | "mix"; side?: 1 | -1 }> = ({ t, kind = "mix", side = 1 }) => {
  const dx = Math.sin(t * 0.6) * 18 * side;
  const pucks = <div style={{ position: "absolute", left: side > 0 ? -70 + dx : undefined, right: side < 0 ? -70 - dx : undefined, top: 1500 }}>{[0, 1, 2].map((i) => <div key={i} style={{ width: 300, height: 110, borderRadius: "50%", background: "radial-gradient(ellipse at 40% 30%,#3f3f46,#09090b 70%)", border: "8px solid #000", marginTop: -70 }} />)}</div>;
  const bottle = <div style={{ position: "absolute", right: side > 0 ? -40 - dx : undefined, left: side < 0 ? -40 + dx : undefined, top: 1380, width: 180, height: 520, borderRadius: "60px 60px 30px 30px", background: "linear-gradient(90deg,#1d4ed8,#60a5fa 40%,#1e3a8a)", border: "8px solid #0b1020" }}><div style={{ position: "absolute", left: 50, top: -60, width: 80, height: 70, background: "#e5e7eb", borderRadius: 10, border: "6px solid #0b1020" }} /></div>;
  const stick = <div style={{ position: "absolute", left: -120 + dx, top: 1650, width: 900, height: 70, background: "repeating-linear-gradient(90deg,#f8fafc 0 40px,#e2e8f0 40px 44px)", border: "8px solid #111", borderRadius: 20, transform: "rotate(-14deg)" }} />;
  return (
    <AbsoluteFill style={{ filter: "blur(14px)", opacity: 0.9, pointerEvents: "none", zIndex: 3 }}>
      {(kind === "pucks" || kind === "mix") && pucks}
      {(kind === "bottle" || kind === "mix") && bottle}
      {kind === "stick" && stick}
    </AbsoluteFill>
  );
};

/** Spotlight cone onto a screen x (the speaker), warm, with a floor pool. */
export const Spot: React.FC<{ x: number; on: number; color?: string }> = ({ x, on, color = "#fff1c1" }) => on <= 0 ? null : (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, mixBlendMode: "screen", opacity: 0.5 * on, pointerEvents: "none", zIndex: 2 }}>
    <defs><linearGradient id={`sp${Math.round(x)}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color} stopOpacity={0.9} /><stop offset="1" stopColor={color} stopOpacity={0} /></linearGradient></defs>
    <path d={`M${x - 40} -40 L${x + 40} -40 L${x + 300} 1300 L${x - 300} 1300 Z`} fill={`url(#sp${Math.round(x)})`} />
    <ellipse cx={x} cy={1160} rx={300} ry={60} fill={color} opacity={0.35} />
  </svg>
);

/** Motion trail: list of screen points (oldest first). Colour runs cyan (fast) → red (struggling) via `heat` 0..1. */
export const Trail: React.FC<{ pts: [number, number][]; heat?: number; size?: number }> = ({ pts, heat = 0, size = 60 }) => {
  const c = heat < 0.5 ? `rgb(${Math.round(34 + heat * 2 * 221)},${Math.round(227 - heat * 2 * 80)},${Math.round(255 - heat * 2 * 200)})` : `rgb(255,${Math.round(147 - (heat - 0.5) * 2 * 110)},${Math.round(55 - (heat - 0.5) * 2 * 30)})`;
  return <>{pts.map(([x, y], i) => { const k = (i + 1) / pts.length; return <div key={i} style={{ position: "absolute", left: x - size * k / 2, top: y - size * k * 0.4, width: size * k, height: size * k * 0.8, borderRadius: "50%", background: c, opacity: k * 0.7, boxShadow: `0 0 ${30 * k}px ${c}`, pointerEvents: "none" }} />; })}</>;
};

export const Confetti: React.FC<{ t: number; at: number; n?: number }> = ({ t, at, n = 46 }) => {
  if (t < at || t > at + 2.4) return null; const e = t - at;
  return <>{[...Array(n)].map((_, i) => { const x = random(`cf${i}`) * 1080 + Math.sin(e * 3 + i) * 40; const y = -60 + e * (500 + random(`cv${i}`) * 500) - (1 - Math.min(1, e * 3)) * 100; return <div key={i} style={{ position: "absolute", left: x, top: y, width: 18, height: 30, background: ["#fde047", "#22e3ff", "#ff2bd6", "#22c55e", "#f97316"][i % 5], transform: `rotate(${e * 400 + i * 40}deg)`, zIndex: 8 }} />; })}</>;
};
export const Sweat: React.FC<{ t: number; x: number; y: number; on: boolean }> = ({ t, x, y, on }) => !on ? null : (
  <>{[0, 1, 2].map((i) => { const ph = (t * 1.8 + i / 3) % 1; return <div key={i} style={{ position: "absolute", left: x + (i - 1) * 90 + (i - 1) * ph * 80, top: y + ph * 160 - Math.sin(ph * Math.PI) * 60, width: 26, height: 36, borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%", background: "#7dd3fc", border: "4px solid #0c4a6e", opacity: 1 - ph, zIndex: 8 }} />; })}</>
);
export const Dust: React.FC<{ t: number; x: number; y: number; at: number; color?: string }> = ({ t, x, y, at, color = "#e2e8f0" }) => {
  if (t < at || t > at + 1.2) return null; const e = (t - at) / 1.2;
  return <>{[...Array(14)].map((_, i) => { const a = (i / 14) * Math.PI * 2; const r = 40 + e * (180 + random(`du${i}`) * 120); return <div key={i} style={{ position: "absolute", left: x + Math.cos(a) * r - 30, top: y + Math.sin(a) * r * 0.5 - 30, width: 60 + e * 50, height: 60 + e * 50, borderRadius: "50%", background: color, opacity: (1 - e) * 0.7, zIndex: 8 }} />; })}</>;
};
export const Pop: React.FC<{ text: string; x: number; y: number; size?: number; rot?: number; color?: string; t: number; at: number; dur?: number }> = ({ text, x, y, size = 130, rot = -6, color = "#111", t, at, dur = 0.9 }) => {
  if (t < at || t > at + dur) return null; const k = interpolate(t, [at, at + 0.18], [0, 1], back);
  return <div style={{ position: "absolute", left: x, top: y, zIndex: 8, transform: `rotate(${rot}deg) scale(${k})`, fontFamily: FONT, fontWeight: 900, fontSize: size, color: "#fff", WebkitTextStroke: `${size * 0.09}px ${color}`, paintOrder: "stroke fill", textShadow: `0 ${size * 0.06}px 0 ${color}`, whiteSpace: "nowrap" }}>{text}</div>;
};

/** Lower-third captions: 2–3 word chunks, keywords cyan, current word yellow. */
const chunks = (WORDS: Wd[]) => { const out: Wd[][] = []; let cur: Wd[] = []; WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (!n || n.segment !== w.segment || cur.length >= 3 || /[.?!,:]$/.test(w.word)) { out.push(cur); cur = []; } }); return out; };
export const Captions2: React.FC<{ t: number; WORDS: Wd[] }> = ({ t, WORDS }) => {
  const C = React.useMemo(() => chunks(WORDS), [WORDS]);
  const i = C.findIndex((c, k) => t >= c[0].start - 0.05 && t < (C[k + 1]?.[0].start ?? 999) - 0.05);
  if (i < 0) return null; const c = C[i]; if (t > c[c.length - 1].end + 0.5) return null;
  return (
    <div style={{ position: "absolute", left: 60, right: 170, top: 1430, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 100, lineHeight: 1.04, textTransform: "uppercase", transform: `scale(${interpolate(t, [c[0].start - 0.05, c[0].start + 0.07], [0.82, 1], back)})`, zIndex: 9 }}>
      {c.map((w, k) => { const on = t >= w.start && t <= w.end + 0.05; return <span key={k} style={{ display: "inline-block", margin: "0 14px", color: on ? "#fde047" : w.keyword ? "#22e3ff" : "#fff", WebkitTextStroke: "12px #111", paintOrder: "stroke fill", textShadow: "0 8px 0 #111, 0 0 30px #000a", transform: on ? "scale(1.12) rotate(-2deg)" : undefined }}>{w.display.replace(/^\.\.\./, "…")}</span>; })}
    </div>
  );
};

/** Small source chip (diegetic data carries the number; this just credits it). */
export const SourceChip: React.FC<{ t: number; items: [number, number, string][] }> = ({ t, items }) => {
  const f = items.find(([a, b]) => t >= a && t <= b); if (!f) return null;
  const k = interpolate(t, [f[0], f[0] + 0.2], [0, 1], back);
  return <div style={{ position: "absolute", left: 52, top: 1325, zIndex: 9, transform: `scale(${k})`, transformOrigin: "0 50%", background: "#fbf6ea", border: "4px solid #2b2622", borderRadius: 6, padding: "4px 14px", fontFamily: HAND, fontSize: 30, color: "#2b2622", boxShadow: "0 6px 0 #0006", maxWidth: 820 }}>{f[2]}</div>;
};

/** Animated brand watermark chip (replaces the intro card). */
export const Watermark: React.FC<{ t: number; tag: string }> = ({ t, tag }) => (
  <div style={{ position: "absolute", left: 52, top: 132, display: "flex", alignItems: "center", gap: 10, zIndex: 9 }}>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontStyle: "italic", fontSize: 40, color: "#ff2bd6", textShadow: `0 0 ${14 + 6 * Math.sin(t * 6)}px #ff2bd6`, lineHeight: 1 }}>ZAM</div>
    <div style={{ width: 26, height: 12, borderRadius: "50%", background: "#111", border: "3px solid #fff", transform: `translateY(${-Math.abs(Math.sin(t * 5)) * 14}px)` }} />
    <div style={{ padding: "4px 12px", background: "#ff2bd6", color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 22, letterSpacing: 2 }}>{tag}</div>
  </div>
);

export type Shot2 = { from: number; whip?: 1 | -1; Comp: React.FC<{ t: number }> };
/** Episode shell: no intro, living camera, whip-pans, punch-ins, captions, watermark, outro. */
export const makeArena2 = (cfg: { WORDS: Wd[]; vo: string; shots: Shot2[]; tag: string; punches?: number[]; sources?: [number, number, string][]; sfx?: [number, string, number?][]; Overlay?: React.FC<{ t: number }> }) => {
  const LAST = cfg.WORDS[cfg.WORDS.length - 1].end; const END = LAST + 0.7;
  const F = (s: number) => Math.round(s * FPS);
  const frames = F(END + 3.0);
  const R = cfg.shots.map((s, i) => ({ ...s, to: cfg.shots[i + 1]?.from ?? END }));
  const Comp: React.FC = () => {
    const f = useCurrentFrame(); const t = f / FPS;
    const punch = (cfg.punches ?? []).reduce((m, p) => Math.max(m, t >= p ? Math.max(0, 1 - (t - p) * 2.2) : 0), 0);
    return (
      <AbsoluteFill style={{ fontFamily: FONT, background: "#0b0716", overflow: "hidden" }}>
        <Audio src={staticFile(cfg.vo)} />
        <Audio src={staticFile("music_happy.mp3")} volume={(fr) => (fr < F(END) ? 0.22 : 0.4)} />
        <Sequence from={0} durationInFrames={F(1)}><Audio src={staticFile("brand/impact.wav")} volume={0.35} /></Sequence>
        {R.map((s) => { const C = s.Comp; const e = t - s.from; const w = s.whip && e < 0.16 ? 1 - e / 0.16 : 0;
          const push = 1 + Math.min(1, Math.max(0, (t - s.from) / Math.max(0.5, s.to - s.from))) * 0.045;
          return <Sequence key={s.from} from={F(s.from)} durationInFrames={Math.max(1, F(s.to) - F(s.from))}><AbsoluteFill style={{ overflow: "hidden", transform: `scale(${push * (1 + punch * 0.07)}) translateX(${(s.whip ?? 0) * w * 420}px)`, filter: w > 0.05 ? `blur(${w * 18}px)` : undefined }}><C t={t} /></AbsoluteFill></Sequence>; })}
        {R.filter((s) => s.whip).map((s) => <Sequence key={`w${s.from}`} from={F(s.from)} durationInFrames={F(0.16)}><AbsoluteFill style={{ background: `linear-gradient(${s.whip! > 0 ? 90 : 270}deg,#ffffff00,#ffffff55,#ffffff00)`, zIndex: 7 }} /></Sequence>)}
        {R.slice(1).map((s) => <Sequence key={`p${s.from}`} from={F(s.from)} durationInFrames={20}><Audio src={staticFile(s.whip ? "whoosh.wav" : "pop.wav")} volume={0.22} /></Sequence>)}
        {(cfg.sfx ?? []).map(([at, src, vol], i) => <Sequence key={`s${i}`} from={F(at)} durationInFrames={F(1.5)}><Audio src={staticFile(src)} volume={vol ?? 0.3} /></Sequence>)}
        {cfg.Overlay && t < END && <cfg.Overlay t={t} />}
        {t < END && cfg.sources && <SourceChip t={t} items={cfg.sources} />}
        {t < END && <Captions2 t={t} WORDS={cfg.WORDS} />}
        {t < END && <Watermark t={t} tag={cfg.tag} />}
        <Sequence from={F(END)}><Outro2 /></Sequence>
      </AbsoluteFill>
    );
  };
  return { Comp, frames, END };
};
