// "ZAM Heads" – head-only kids style. Big shiny eyes, squishy heads, candy colours, lots of expression.
// Every head: <XHead t talk mood look blink /> drawn around (0,0), radius ≈ 160. Wrap in <Bouncer> for hop/squash/tilt.
import React from "react";
import { AbsoluteFill, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";

export const INK = "#2a1b2e";
const SW = 10;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.round(k < 1 ? c * k : c + (255 - c) * (k - 1));
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
};

// font ------------------------------------------------------------------
export const KID_FONT = "Fredoka, 'Arial Rounded MT Bold', sans-serif";
let fontLoaded = false;
export const useKidFont = () => {
  const [h] = React.useState(() => (fontLoaded ? null : delayRender("font")));
  React.useEffect(() => {
    if (!h) return;
    const f = new FontFace("Fredoka", `url(${staticFile("fonts/fredoka-latin-700-normal.woff2")})`, { weight: "700" });
    f.load().then((ff) => { document.fonts.add(ff); fontLoaded = true; continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
};

// gradients ---------------------------------------------------------------
export const BallG: React.FC<{ id: string; c: string }> = ({ id, c }) => (
  <radialGradient id={id} cx="0.35" cy="0.3" r="0.8">
    <stop offset="0" stopColor={shade(c, 1.28)} />
    <stop offset="0.5" stopColor={c} />
    <stop offset="1" stopColor={shade(c, 0.7)} />
  </radialGradient>
);

// moods -------------------------------------------------------------------
export type Mood = "happy" | "laugh" | "shock" | "smug" | "angry" | "sad" | "dizzy" | "love" | "star" | "bored" | "wink";
export type HeadP = { t?: number; talk?: number; mood?: Mood; look?: [number, number]; blink?: number; big?: number };

// retro "1930s cartoon" variant: pie-cut eyes, toothy grins, kiss mouths, no blush/shine (toggle with <RetroCtx.Provider value>)
export const RetroCtx = React.createContext(false);

// eyes --------------------------------------------------------------------
const Heart: React.FC<{ x: number; y: number; s: number; c?: string }> = ({ x, y, s, c = "#ff3d7f" }) => (
  <path transform={`translate(${x},${y}) scale(${s})`} d="M0 12 C-30 -10 -18 -34 0 -20 C18 -34 30 -10 0 12 Z" fill={c} stroke={INK} strokeWidth={4 / s} strokeLinejoin="round" />
);
const Star: React.FC<{ x: number; y: number; r: number; rot?: number }> = ({ x, y, r, rot = 0 }) => {
  const pts = Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 - Math.PI / 2 + rot; const rr = i % 2 ? r * 0.45 : r; return `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`; }).join(" ");
  return <polygon points={pts} fill="#ffd23f" stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
};

export const KEye: React.FC<{ x: number; y: number; r?: number; mood?: Mood; look?: [number, number]; blink?: number; side?: 1 | -1; t?: number; iris?: string }> =
  ({ x, y, r = 34, mood = "happy", look = [0, 0], blink = 0, side = 1, t = 0, iris = "#3b2a1a" }) => {
    const retro = React.useContext(RetroCtx);
    if (retro && !["laugh", "love", "star", "dizzy"].includes(mood) && !(mood === "wink" && side === 1)) {
      const shock = mood === "shock";
      const ry = r * (shock ? 1.25 : 1.15), rx = r * (shock ? 0.95 : 0.82);
      const pw = rx * (shock ? 0.42 : 0.6), ph = ry * (shock ? 0.5 : 0.78);
      const px = x + look[0] * rx * 0.28, py = y + ry * 0.12 + look[1] * ry * 0.2 + (mood === "sad" ? 6 : 0);
      let lid = clamp(blink);
      if (mood === "smug" || mood === "bored") lid = Math.max(lid, mood === "bored" ? 0.5 : 0.4);
      const lidY = y - ry + lid * 2 * ry;
      const cid = `rec${Math.round(x)}${Math.round(y)}`;
      return (
        <g>
          <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#fff" />
          <clipPath id={cid}><ellipse cx={x} cy={y} rx={rx} ry={ry} /></clipPath>
          <g clipPath={`url(#${cid})`}>
            <ellipse cx={px} cy={py} rx={pw} ry={ph} fill="#111" />
            <path d={`M${px} ${py - ph * 0.15} L${px + pw * 1.1} ${py - ph * 0.75} L${px + pw * 1.1} ${py - ph * 0.15} Z`} fill="#fff" />
            {lid > 0.01 && <rect x={x - rx - 4} y={y - ry - 4} width={rx * 2 + 8} height={lidY - (y - ry) + 4} fill="#d9d2c4" />}
            {mood === "angry" && <path d={`M${x - rx - 4} ${y - ry * 0.7 + (side === 1 ? 30 : 0)} L${x + rx + 4} ${y - ry * 0.7 + (side === 1 ? 0 : 30)} L${x + rx + 4} ${y - ry - 10} L${x - rx - 4} ${y - ry - 10} Z`} fill="#d9d2c4" />}
          </g>
          <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={SW * 0.9} />
          {lid > 0.01 && lid < 0.98 && <path d={`M${x - rx * 0.98} ${lidY} L${x + rx * 0.98} ${lidY}`} stroke={INK} strokeWidth={SW * 0.8} strokeLinecap="round" />}
          {mood === "angry" && <path d={`M${x - rx} ${y - ry * 0.7 + (side === 1 ? 30 : 0)} L${x + rx} ${y - ry * 0.7 + (side === 1 ? 0 : 30)}`} stroke={INK} strokeWidth={SW * 0.8} strokeLinecap="round" />}
          {mood === "sad" && <path d={`M${x + side * rx * 0.55} ${y + ry * 0.95} q14 24 0 36 q-14 -12 0 -36`} fill="#fff" stroke={INK} strokeWidth={5} />}
          {mood !== "bored" && <path d={`M${x - side * rx * 0.5} ${y - ry * 1.05} l${-side * 10} -16`} stroke={INK} strokeWidth={5} strokeLinecap="round" />}
        </g>
      );
    }
    if (mood === "laugh" || (mood === "wink" && side === 1))
      return <path d={`M${x - r * 0.8} ${y + 6} Q${x} ${y - r * 1.05} ${x + r * 0.8} ${y + 6}`} fill="none" stroke={INK} strokeWidth={SW * 1.1} strokeLinecap="round" />;
    if (mood === "love") return <Heart x={x} y={y + 4} s={r / 22 * (1 + Math.sin(t * 12) * 0.08)} />;
    if (mood === "star") return <Star x={x} y={y} r={r * 1.05} rot={t * 2} />;
    if (mood === "dizzy") {
      const a = t * 9 * side;
      const sp = Array.from({ length: 28 }, (_, i) => { const k = i / 27, aa = a + k * 12; return `${x + Math.cos(aa) * r * k},${y + Math.sin(aa) * r * k}`; }).join(" L");
      return <g><circle cx={x} cy={y} r={r} fill="#fff" stroke={INK} strokeWidth={SW * 0.7} /><path d={`M${sp}`} fill="none" stroke={INK} strokeWidth={5} /></g>;
    }
    const shock = mood === "shock";
    const ry = r * 1.12, rx = r * (shock ? 1.05 : 0.92);
    const pr = r * (shock ? 0.32 : 0.6);
    const px = x + look[0] * rx * 0.3, py = y + look[1] * ry * 0.28 + (mood === "sad" ? 6 : 0);
    let lid = clamp(blink);
    if (mood === "smug" || mood === "bored") lid = Math.max(lid, mood === "bored" ? 0.55 : 0.42);
    const lidY = y - ry + lid * 2 * ry;
    return (
      <g>
        <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#fff" />
        <clipPath id={`ec${Math.round(x)}${Math.round(y)}`}><ellipse cx={x} cy={y} rx={rx} ry={ry} /></clipPath>
        <g clipPath={`url(#ec${Math.round(x)}${Math.round(y)})`}>
          <circle cx={px} cy={py} r={pr} fill={iris} />
          <circle cx={px} cy={py} r={pr * 0.55} fill="#120a10" />
          <circle cx={px - pr * 0.35} cy={py - pr * 0.38} r={pr * 0.32} fill="#fff" />
          <circle cx={px + pr * 0.32} cy={py + pr * 0.3} r={pr * 0.14} fill="#fff" />
          <ellipse cx={x} cy={y + ry * 0.9} rx={rx} ry={ry * 0.35} fill="#000" opacity={0.07} />
          {lid > 0.01 && <rect x={x - rx - 4} y={y - ry - 4} width={rx * 2 + 8} height={lidY - (y - ry) + 4} fill="#f6e3d6" />}
          {mood === "angry" && <path d={`M${x - rx - 4} ${y - ry * 0.95 + (side === 1 ? 26 : 0)} L${x + rx + 4} ${y - ry * 0.95 + (side === 1 ? 0 : 26)} L${x + rx + 4} ${y - ry - 10} L${x - rx - 4} ${y - ry - 10} Z`} fill="#f6e3d6" />}
        </g>
        <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={SW * 0.75} />
        {lid > 0.01 && lid < 0.98 && <path d={`M${x - rx * 0.98} ${lidY} L${x + rx * 0.98} ${lidY}`} stroke={INK} strokeWidth={SW * 0.7} strokeLinecap="round" />}
        {lid >= 0.98 && <path d={`M${x - rx * 0.9} ${y + 4} Q${x} ${y + 18} ${x + rx * 0.9} ${y + 4}`} fill="none" stroke={INK} strokeWidth={SW} strokeLinecap="round" />}
        {mood === "sad" && <path d={`M${x + side * rx * 0.6} ${y + ry * 0.9 + ((t * 120) % 60)} q12 22 0 32 q-12 -10 0 -32`} fill="#7cc8ff" stroke={INK} strokeWidth={4} />}
      </g>
    );
  };

// brows -------------------------------------------------------------------
export const Brows: React.FC<{ x: number; y: number; gap: number; mood?: Mood; c?: string; w?: number; t?: number; bushy?: boolean }> =
  ({ x, y, gap, mood = "happy", c = INK, w = 46, t = 0, bushy }) => {
    const tilt = mood === "angry" ? 16 : mood === "sad" ? -14 : mood === "shock" ? 0 : mood === "smug" ? 6 : 0;
    const lift = mood === "shock" ? -22 : mood === "happy" || mood === "laugh" ? -8 : mood === "star" || mood === "love" ? -14 : 0;
    const wig = mood === "smug" ? Math.sin(t * 10) * 6 : 0;
    const one = (s: 1 | -1) => {
      const cx = x + s * gap, cy = y + lift - (s === 1 ? wig : 0);
      const x1 = cx - w / 2, x2 = cx + w / 2;
      const y1 = cy + (s === -1 ? -tilt : tilt) * -0.5 * -1, y2 = cy - (s === -1 ? -tilt : tilt) * -0.5 * -1;
      // inner end lower when angry
      const yi = cy + tilt * 0.6, yo = cy - tilt * 0.4;
      const [ax, ay, bx, by] = s === -1 ? [x1, yo, x2, yi] : [x1, yi, x2, yo];
      void y1; void y2;
      return bushy
        ? <path key={s} d={`M${ax} ${ay} Q${(ax + bx) / 2} ${Math.min(ay, by) - 22} ${bx} ${by} Q${(ax + bx) / 2} ${Math.min(ay, by) + 8} ${ax} ${ay} Z`} fill={c} stroke={INK} strokeWidth={4} />
        : <path key={s} d={`M${ax} ${ay} Q${(ax + bx) / 2} ${Math.min(ay, by) - 10} ${bx} ${by}`} fill="none" stroke={c} strokeWidth={12} strokeLinecap="round" />;
    };
    return <g>{one(-1)}{one(1)}</g>;
  };

// mouth ---------------------------------------------------------------------
export const KMouth: React.FC<{ x: number; y: number; w?: number; mood?: Mood; talk?: number; t?: number; gap?: boolean; tusk?: boolean }> =
  ({ x, y, w = 80, mood = "happy", talk = 0, t = 0, gap }) => {
    const retro = React.useContext(RetroCtx);
    if (retro) {
      const op = clamp(talk + (mood === "laugh" ? 0.75 : 0));
      if (op < 0.08) {
        if (mood === "love" || mood === "dizzy") return <text x={x} y={y + 26} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={w * 0.62} fill={INK}>3</text>;
        if (mood === "angry") { const ww = w * 0.8, hh = w * 0.34; return <g><rect x={x - ww / 2} y={y - hh / 2} width={ww} height={hh} rx={hh * 0.45} fill="#fff" stroke={INK} strokeWidth={SW * 0.8} />
          <path d={`M${x - ww / 2} ${y} L${x + ww / 2} ${y} ${[-0.25, 0, 0.25].map((k) => `M${x + ww * k} ${y - hh / 2} L${x + ww * k} ${y + hh / 2}`).join(" ")}`} stroke={INK} strokeWidth={5} /></g>; }
        if (mood === "happy") { const ww = w * 0.95, hh = w * 0.42;
          const d = `M${x - ww / 2} ${y - 6} Q${x} ${y + 4} ${x + ww / 2} ${y - 6} Q${x + ww * 0.42} ${y + hh} ${x} ${y + hh} Q${x - ww * 0.42} ${y + hh} ${x - ww / 2} ${y - 6} Z`;
          return <g><path d={d} fill="#fff" stroke={INK} strokeWidth={SW * 0.85} strokeLinejoin="round" />
            <path d={`M${x - ww * 0.46} ${y + hh * 0.38} Q${x} ${y + hh * 0.5} ${x + ww * 0.46} ${y + hh * 0.38} ${[-0.3, -0.1, 0.1, 0.3].map((k) => `M${x + ww * k} ${y - 2} L${x + ww * k} ${y + hh * 0.92}`).join(" ")}`} fill="none" stroke={INK} strokeWidth={4.5} /></g>; }
        if (mood === "shock") return <g><ellipse cx={x} cy={y + 12} rx={w * 0.17} ry={w * 0.24} fill={INK} /><ellipse cx={x} cy={y + 20} rx={w * 0.09} ry={w * 0.08} fill="#bbb" /></g>;
      } else {
        const h = Math.min(w * (0.15 + op * 0.4), 70);
        const shape = `M${x - w / 2} ${y} Q${x} ${y + 10} ${x + w / 2} ${y} Q${x + w * 0.48} ${y + h * 1.9} ${x} ${y + h * 1.9} Q${x - w * 0.48} ${y + h * 1.9} ${x - w / 2} ${y} Z`;
        const id = `rkm${Math.round(x)}${Math.round(y)}`;
        const big = w > 150;
        return <g>
          <path d={shape} fill="#1a1414" />
          <clipPath id={id}><path d={shape} /></clipPath>
          <g clipPath={`url(#${id})`}>
            <ellipse cx={x} cy={y + h * 1.75} rx={w * 0.3} ry={h * 0.45} fill="#9a8f86" stroke={INK} strokeWidth={4} />
            <rect x={x - w / 2} y={y - 10} width={w} height={10 + h * 0.36} fill="#fff" />
            {big && <rect x={x - w / 2} y={y + h * 1.45} width={w} height={h * 0.6} fill="#fff" />}
            <path d={Array.from({ length: big ? 7 : 4 }, (_, i) => { const k = (i + 1) / ((big ? 7 : 4) + 1) - 0.5; return `M${x + w * k} ${y - 10} L${x + w * k} ${y + h * 0.36}` + (big ? ` M${x + w * k} ${y + h * 1.45} L${x + w * k} ${y + h * 2}` : ""); }).join(" ")} stroke={INK} strokeWidth={4.5} />
            <path d={`M${x - w / 2} ${y + h * 0.36} L${x + w / 2} ${y + h * 0.36}` + (big ? ` M${x - w / 2} ${y + h * 1.45} L${x + w / 2} ${y + h * 1.45}` : "")} stroke={INK} strokeWidth={4.5} />
          </g>
          <path d={shape} fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        </g>;
      }
    }
    const open = clamp(talk + (mood === "laugh" ? 0.75 + Math.abs(Math.sin(t * 18)) * 0.25 : mood === "shock" ? 0.8 : 0));
    if (open < 0.08) {
      if (mood === "sad" || mood === "angry") return <path d={`M${x - w * 0.35} ${y + 10} Q${x} ${y - 14} ${x + w * 0.35} ${y + 10}`} fill="none" stroke={INK} strokeWidth={SW} strokeLinecap="round" />;
      if (mood === "smug" || mood === "wink") return <path d={`M${x - w * 0.4} ${y} Q${x + w * 0.05} ${y + 18} ${x + w * 0.42} ${y - 14}`} fill="none" stroke={INK} strokeWidth={SW} strokeLinecap="round" />;
      if (mood === "bored") return <path d={`M${x - w * 0.3} ${y + 4} L${x + w * 0.3} ${y + 2}`} stroke={INK} strokeWidth={SW} strokeLinecap="round" />;
      if (mood === "dizzy") return <path d={`M${x - w * 0.4} ${y} q${w * 0.13} -12 ${w * 0.26} 0 t${w * 0.26} 0 t${w * 0.26} 0`} fill="none" stroke={INK} strokeWidth={SW * 0.8} strokeLinecap="round" />;
      // happy closed smile + cheeks dimples
      return <path d={`M${x - w * 0.42} ${y - 4} Q${x} ${y + w * 0.42} ${x + w * 0.42} ${y - 4}`} fill="none" stroke={INK} strokeWidth={SW} strokeLinecap="round" />;
    }
    if (mood === "shock" && talk < 0.1) return <g><ellipse cx={x} cy={y + 14} rx={w * 0.24} ry={w * 0.32} fill="#5a1630" stroke={INK} strokeWidth={SW * 0.8} /><ellipse cx={x} cy={y + 30} rx={w * 0.14} ry={w * 0.1} fill="#ff6b8a" /></g>;
    const h = w * (0.18 + open * 0.55);
    const sad = mood === "sad" || mood === "angry";
    const top = sad ? `M${x - w / 2} ${y + h * 0.5} Q${x} ${y - h * 0.3} ${x + w / 2} ${y + h * 0.5}` : `M${x - w / 2} ${y} Q${x} ${y + 8} ${x + w / 2} ${y}`;
    const shape = sad ? `${top} Q${x} ${y + h * 1.6} ${x - w / 2} ${y + h * 0.5} Z` : `${top} Q${x} ${y + h * 2} ${x - w / 2} ${y} Z`;
    const id = `km${Math.round(x)}${Math.round(y)}`;
    return (
      <g>
        <path d={shape} fill="#5a1630" />
        <clipPath id={id}><path d={shape} /></clipPath>
        <g clipPath={`url(#${id})`}>
          <ellipse cx={x} cy={y + h * 1.45} rx={w * 0.32} ry={h * 0.55} fill="#ff6b8a" />
          <rect x={x - w / 2} y={y - 10} width={w} height={10 + h * 0.28} fill="#fff" />
          {gap && <rect x={x - 6} y={y - 10} width={12} height={10 + h * 0.28} fill="#5a1630" />}
        </g>
        <path d={shape} fill="none" stroke={INK} strokeWidth={SW * 0.85} strokeLinejoin="round" />
      </g>
    );
  };

export const Cheeks: React.FC<{ x: number; y: number; gap: number; o?: number }> = ({ x, y, gap, o = 0.45 }) => React.useContext(RetroCtx) ? null : (
  <g opacity={o}><ellipse cx={x - gap} cy={y} rx={28} ry={16} fill="#ff7aa2" /><ellipse cx={x + gap} cy={y} rx={28} ry={16} fill="#ff7aa2" /></g>
);
export const Shine: React.FC<{ x: number; y: number; rx: number; ry: number; rot?: number }> = ({ x, y, rx, ry, rot = -25 }) => React.useContext(RetroCtx) ? null : (
  <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#fff" opacity={0.35} transform={`rotate(${rot} ${x} ${y})`} />
);

// ============================ THE HEADS =====================================
// PUCKY – chunky puck, red headband with flapping tails, gap tooth. Cocky hype kid.
export const PuckyHead: React.FC<HeadP> = ({ t = 0, talk = 0, mood = "happy", look, blink, big = 1 }) => {
  const fl = Math.sin(t * 13) * 12, fl2 = Math.sin(t * 13 + 1.4) * 14;
  return (
    <g>
      <defs><linearGradient id="phS" x1="0" x2="1"><stop offset="0" stopColor="#262836" /><stop offset="0.25" stopColor="#4a4e66" /><stop offset="0.6" stopColor="#30334a" /><stop offset="1" stopColor="#1a1b26" /></linearGradient>
        <radialGradient id="phT" cx="0.35" cy="0.35" r="0.8"><stop offset="0" stopColor="#6a6f90" /><stop offset="1" stopColor="#2c2e40" /></radialGradient>
        <linearGradient id="phB" x1="0" x2="1"><stop offset="0" stopColor="#c62a3a" /><stop offset="0.3" stopColor="#ff5a5f" /><stop offset="1" stopColor="#a01c2c" /></linearGradient></defs>
      <path d={`M150 -78 Q${200 + fl * 0.4} ${-110 + fl} ${236 + fl} ${-70 + fl}`} stroke="#d63447" strokeWidth={22} fill="none" strokeLinecap="round" />
      <path d={`M150 -70 Q${206 + fl2 * 0.3} ${-50 + fl2} ${226 + fl2} ${-12 + fl2}`} stroke="#ff5a5f" strokeWidth={20} fill="none" strokeLinecap="round" />
      <path d="M-175 -95 L-175 95 Q-175 160 0 160 Q175 160 175 95 L175 -95 Z" fill="url(#phS)" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <ellipse cx={0} cy={-95} rx={175} ry={62} fill="url(#phT)" stroke={INK} strokeWidth={SW} />
      <Shine x={-60} y={-112} rx={70} ry={14} rot={-4} />
      <path d="M-175 -88 Q0 -20 175 -88 L175 -52 Q0 18 -175 -52 Z" fill="url(#phB)" stroke={INK} strokeWidth={SW * 0.8} strokeLinejoin="round" />
      <path d="M-150 -60 Q-80 -32 -20 -30" stroke="#fff" strokeOpacity={0.4} strokeWidth={6} fill="none" strokeLinecap="round" />
      {Array.from({ length: 11 }).map((_, i) => <path key={i} d={`M${-150 + i * 30} 128 L${-150 + i * 30} 148`} stroke="#000" strokeOpacity={0.3} strokeWidth={5} strokeLinecap="round" />)}
      <Cheeks x={0} y={70} gap={112} o={0.35} />
      <KEye x={-62} y={24} r={40} mood={mood} look={look} blink={blink} side={-1} t={t} iris="#2b6cff" />
      <KEye x={62} y={24} r={40} mood={mood} look={look} blink={blink} side={1} t={t} iris="#2b6cff" />
      <Brows x={0} y={-30} gap={64} mood={mood} c="#fff" t={t} />
      <KMouth x={0} y={86 - (big - 1) * 26} w={104 * big} mood={mood} talk={talk} t={t} gap />
    </g>
  );
};

// BISCUIT – walrus goalie: round brown head, white mask w/ cage, whisker muzzle, tusks. Sarcastic.
export const BiscuitHead: React.FC<HeadP> = ({ t = 0, talk = 0, mood = "bored", look, blink, big = 1 }) => (
  <g>
    <defs><BallG id="bhH" c="#b07a52" /><linearGradient id="bhM" x1="0" x2="1"><stop offset="0" stopColor="#d9d3c4" /><stop offset="0.3" stopColor="#ffffff" /><stop offset="1" stopColor="#cfc7b6" /></linearGradient><BallG id="bhZ" c="#e0b48c" /></defs>
    <circle cx={0} cy={10} r={170} fill="url(#bhH)" stroke={INK} strokeWidth={SW} />
    <path d="M-130 -60 Q0 -175 130 -60 L118 30 Q0 70 -118 30 Z" fill="url(#bhM)" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    {[-70, 0, 70].map((x) => <path key={x} d={`M${x} ${-128 + Math.abs(x) * 0.25} L${x} -78`} stroke="#c9c1ae" strokeWidth={8} strokeLinecap="round" />)}
    <path d="M88 -52 l10 12 l-10 10 l10 12" stroke="#e23c3c" strokeWidth={5} fill="none" strokeLinecap="round" />
    <Shine x={-60} y={-110} rx={40} ry={12} />
    <KEye x={-50} y={-12} r={30} mood={mood} look={look} blink={blink} side={-1} t={t} iris="#6b4423" />
    <KEye x={50} y={-12} r={30} mood={mood} look={look} blink={blink} side={1} t={t} iris="#6b4423" />
    <Brows x={0} y={-58} gap={52} mood={mood} t={t} />
    <ellipse cx={0} cy={78} rx={108} ry={60} fill="url(#bhZ)" stroke={INK} strokeWidth={SW * 0.85} />
    {[-62, -40, -18, 18, 40, 62].map((x) => <circle key={x} cx={x} cy={84 + Math.abs(x) * 0.12} r={4.5} fill={INK} opacity={0.55} />)}
    <path d={`M-38 ${118} L${-30} ${196 + Math.sin(t * 3) * 3} L-12 ${118} Z M38 118 L30 ${196 + Math.sin(t * 3 + 1) * 3} L12 118 Z`} fill="#fffdf4" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <ellipse cx={0} cy={56} rx={24} ry={17} fill={INK} /><ellipse cx={-7} cy={50} rx={8} ry={4} fill="#fff" opacity={0.6} />
    <KMouth x={0} y={98 - (big - 1) * 26} w={62 * big} mood={mood} talk={talk} t={t} />
  </g>
);

// ZAM – rounded ice-machine head: windshield face, odd googly eyes, spinning siren, brush bumper grin.
export const ZamHead: React.FC<HeadP> = ({ t = 0, talk = 0, mood = "happy", look, blink, big = 1 }) => {
  const lk: [number, number] = look ?? [Math.sin(t * 2.3) * 0.6, Math.cos(t * 1.7) * 0.5];
  const siren = Math.sin(t * 12) > 0;
  return (
    <g>
      <defs><linearGradient id="zhB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7fb4ff" /><stop offset="0.45" stopColor="#3b82f6" /><stop offset="1" stopColor="#1e4fb8" /></linearGradient>
        <linearGradient id="zhW" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f4fdff" /><stop offset="1" stopColor="#a8dcf7" /></linearGradient></defs>
      <rect x={-22} y={-205} width={44} height={36} rx={10} fill={siren ? "#ffb020" : "#ff7a00"} stroke={INK} strokeWidth={7} />
      {siren && <path d="M-60 -200 L-30 -190 M60 -200 L30 -190 M0 -240 L0 -214" stroke="#ffb020" strokeWidth={8} strokeLinecap="round" />}
      <rect x={-180} y={-175} width={360} height={320} rx={90} fill="url(#zhB)" stroke={INK} strokeWidth={SW} />
      <rect x={-140} y={-140} width={280} height={170} rx={50} fill="url(#zhW)" stroke={INK} strokeWidth={SW * 0.85} />
      <path d="M-110 -118 L-60 -118" stroke="#fff" strokeWidth={10} strokeLinecap="round" />
      <path d="M90 -120 L120 -60" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.7} />
      <KEye x={-52} y={-56} r={44} mood={mood} look={lk} blink={blink} side={-1} t={t} iris="#1b9e6b" />
      <KEye x={60} y={-62} r={32} mood={mood} look={[-lk[0], lk[1] * -1]} blink={blink} side={1} t={t} iris="#1b9e6b" />
      <Cheeks x={0} y={66} gap={128} o={0.4} />
      <KMouth x={0} y={70 - (big - 1) * 26} w={130 * big} mood={mood} talk={talk} t={t} />
      <rect x={-160} y={118} width={320} height={34} rx={17} fill="#ffd23f" stroke={INK} strokeWidth={7} />
      {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M${-140 + i * 25.5} 126 L${-140 + i * 25.5} 146`} stroke="#c9961a" strokeWidth={5} />)}
    </g>
  );
};

// HELMY – teal helmet dome, flip-up visor, round glasses. Stats nerd.
export const HelmyHead: React.FC<HeadP & { visor?: number }> = ({ t = 0, talk = 0, mood = "happy", look, blink, big = 1, visor = 0 }) => (
  <g>
    <defs><BallG id="hhH" c="#2ec4b6" /><BallG id="hhF" c="#ffe0c2" /><linearGradient id="hhV" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#e9fbff" stopOpacity={0.75} /><stop offset="1" stopColor="#7fd3f0" stopOpacity={0.55} /></linearGradient></defs>
    <path d="M-170 70 Q-185 -185 0 -185 Q185 -185 170 70 Q170 150 100 150 L-100 150 Q-170 150 -170 70 Z" fill="url(#hhH)" stroke={INK} strokeWidth={SW} />
    {[-40, 40].map((x) => <path key={x} d={`M${x} -182 L${x} -120`} stroke={shade("#2ec4b6", 0.65)} strokeWidth={10} strokeLinecap="round" />)}
    <Shine x={-80} y={-130} rx={46} ry={16} />
    <path d="M-128 -60 Q-130 130 0 130 Q130 130 128 -60 Q0 -80 -128 -60 Z" fill="url(#hhF)" stroke={INK} strokeWidth={SW * 0.85} />
    <Cheeks x={0} y={58} gap={88} o={0.5} />
    <KEye x={-48} y={0} r={30} mood={mood} look={look} blink={blink} side={-1} t={t} iris="#7a3cff" />
    <KEye x={48} y={0} r={30} mood={mood} look={look} blink={blink} side={1} t={t} iris="#7a3cff" />
    <g fill="none" stroke={INK} strokeWidth={8}><circle cx={-48} cy={0} r={46} /><circle cx={48} cy={0} r={46} /><path d="M-2 -4 Q0 -14 2 -4" /></g>
    <path d="M-80 -30 L-60 -40" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.7} />
    <Brows x={0} y={-58} gap={48} mood={mood} t={t} w={40} />
    <KMouth x={0} y={78 - (big - 1) * 26} w={66 * big} mood={mood} talk={talk} t={t} />
    {/* visor: rotates up when excited */}
    <g transform={`rotate(${-visor * 70} 0 -70)`}>
      <path d="M-150 -70 Q0 -110 150 -70 L140 40 Q0 70 -140 40 Z" fill="url(#hhV)" stroke={INK} strokeWidth={SW * 0.7} opacity={0.55} />
      <path d="M-110 -60 L-40 -72" stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.8} />
    </g>
    <path d="M-150 90 Q0 190 150 90" stroke={INK} strokeWidth={8} fill="none" />
  </g>
);

// CLUBBY – grumpy old stick blade: wood head, white tape band, huge bushy brows + moustache.
export const ClubbyHead: React.FC<HeadP> = ({ t = 0, talk = 0, mood = "angry", look, blink, big = 1 }) => (
  <g>
    <defs><linearGradient id="chW" x1="0" x2="1"><stop offset="0" stopColor="#b8793e" /><stop offset="0.3" stopColor="#e7a964" /><stop offset="1" stopColor="#9b5f2c" /></linearGradient></defs>
    <path d="M-150 -170 Q0 -200 150 -170 L165 110 Q170 160 110 165 L-110 165 Q-170 160 -165 110 Z" fill="url(#chW)" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    {[-90, -20, 60].map((x, i) => <path key={i} d={`M${x} -160 Q${x + 10} 0 ${x - 6} 150`} stroke="#8a5428" strokeOpacity={0.45} strokeWidth={5} fill="none" />)}
    <path d="M-156 -120 Q0 -140 156 -120 L158 -78 Q0 -98 -158 -78 Z" fill="#f4f4f4" stroke={INK} strokeWidth={7} />
    <path d={`M150 -110 Q${190 + Math.sin(t * 11) * 8} ${-120 + Math.sin(t * 11) * 10} ${206 + Math.sin(t * 11) * 10} ${-84 + Math.sin(t * 11) * 12}`} stroke="#f4f4f4" strokeWidth={22} fill="none" strokeLinecap="round" />
    <KEye x={-50} y={0} r={30} mood={mood} look={look} blink={blink} side={-1} t={t} iris="#3e6b2f" />
    <KEye x={50} y={0} r={30} mood={mood} look={look} blink={blink} side={1} t={t} iris="#3e6b2f" />
    <Brows x={0} y={-48} gap={54} mood={mood} c="#f5f5f0" w={80} t={t} bushy />
    <Cheeks x={0} y={60} gap={100} o={0.35} />
    <KMouth x={0} y={100 - (big - 1) * 26} w={70 * big} mood={mood} talk={talk} t={t} />
    <path d={`M0 66 Q-50 ${46 - talk * 8} -96 ${82 + Math.sin(t * 7) * 4} Q-50 70 0 84 Q50 70 96 ${82 + Math.sin(t * 7 + 1) * 4} Q50 ${46 - talk * 8} 0 66 Z`} fill="#f5f5f0" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <ellipse cx={0} cy={50} rx={22} ry={18} fill="#d98a5a" stroke={INK} strokeWidth={6} />
  </g>
);

// AGENTY – purple round head, slick hair swoop, sunglasses that slide down, bow tie, gold tooth glint.
export const AgentyHead: React.FC<HeadP & { shades?: number }> = ({ t = 0, talk = 0, mood = "smug", look, blink, big = 1, shades = 0 }) => (
  <g>
    <defs><BallG id="ahH" c="#a78bfa" /><linearGradient id="ahS" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3a3a4a" /><stop offset="0.5" stopColor="#111118" /><stop offset="1" stopColor="#2a2a40" /></linearGradient></defs>
    <path d="M-60 150 L-110 120 L-110 190 Z M60 150 L110 120 L110 190 Z" fill="#ff3d7f" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <circle cx={0} cy={154} r={22} fill="#ff3d7f" stroke={INK} strokeWidth={7} />
    <circle cx={0} cy={0} r={165} fill="url(#ahH)" stroke={INK} strokeWidth={SW} />
    <path d="M-150 -60 Q-140 -175 10 -172 Q150 -168 160 -50 Q120 -120 40 -110 Q60 -150 -20 -140 Q-100 -130 -150 -60 Z" fill="#2a1b4a" stroke={INK} strokeWidth={SW * 0.8} strokeLinejoin="round" />
    <path d="M-60 -150 Q0 -165 60 -140" stroke="#6b5aa8" strokeWidth={8} fill="none" strokeLinecap="round" />
    <Cheeks x={0} y={56} gap={96} o={0.4} />
    <KEye x={-55} y={-6} r={30} mood={mood} look={look} blink={blink} side={-1} t={t} iris="#2a9d8f" />
    <KEye x={55} y={-6} r={30} mood={mood} look={look} blink={blink} side={1} t={t} iris="#2a9d8f" />
    <Brows x={0} y={-54} gap={56} mood={mood} t={t} />
    <KMouth x={0} y={80 - (big - 1) * 26} w={84 * big} mood={mood} talk={talk} t={t} />
    {(talk > 0.2 || mood === "smug") && <g transform={`translate(28,${84 + talk * 6})`}><rect x={-7} y={-8} width={14} height={12} fill="#ffd23f" stroke={INK} strokeWidth={3} />
      <path d={`M14 -18 l4 8 l8 4 l-8 4 l-4 8 l-4 -8 l-8 -4 l8 -4 Z`} fill="#fff" opacity={0.6 + Math.sin(t * 9) * 0.4} /></g>}
    {/* sunglasses slide down the nose (shades: 0 on → 1 slid down to show eyes) */}
    <g transform={`translate(0,${shades * 62})`}>
      <path d="M-128 -36 L-8 -36 Q-10 34 -70 34 Q-124 34 -128 -36 Z M8 -36 L128 -36 Q124 34 70 34 Q10 34 8 -36 Z" fill="url(#ahS)" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M-8 -30 Q0 -40 8 -30" stroke={INK} strokeWidth={8} fill="none" />
      <path d="M-110 -24 L-80 -24 M24 -24 L54 -24" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.65} />
    </g>
  </g>
);

export const HEADS = { pucky: PuckyHead, biscuit: BiscuitHead, zam: ZamHead, helmy: HelmyHead, clubby: ClubbyHead, agenty: AgentyHead };
export type Who = keyof typeof HEADS;

// Bouncer: shadow + hop + squash/stretch + tilt + idle float ------------------
export const Bouncer: React.FC<{ x: number; y: number; s?: number; hop?: number; squash?: number; tilt?: number; t?: number; float?: number; children: React.ReactNode; shadowY?: number; shadowO?: number; shadowC?: string }> =
  ({ x, y, s = 1, hop = 0, squash = 0, tilt = 0, t = 0, float = 1, children, shadowY = 230, shadowO = 0.22, shadowC = "#203a5a" }) => {
    const idle = Math.sin(t * 3.1 + x * 0.01) * 6 * float;
    const lift = hop + idle;
    const sx = 1 + squash * 0.16 - (hop > 20 ? 0.05 : 0), sy = 1 - squash * 0.16 + (hop > 20 ? 0.06 : 0);
    return (
      <g transform={`translate(${x},${y}) scale(${s})`}>
        <ellipse cx={0} cy={shadowY} rx={150 * (1 - clamp(lift / 400) * 0.5)} ry={26 * (1 - clamp(lift / 400) * 0.5)} fill={shadowC} opacity={shadowO * (1 - clamp(lift / 400) * 0.6)} />
        <g transform={`translate(0,${-lift}) translate(0,170) scale(${sx},${sy}) rotate(${tilt}) translate(0,-170)`}>{children}</g>
      </g>
    );
  };

// Candy rink set ----------------------------------------------------------------
export const CandyRink: React.FC<{ t: number; cheer?: number; confetti?: number }> = ({ t, cheer = 0, confetti = 0 }) => {
  const cols = ["#ff7aa2", "#ffd23f", "#7cc8ff", "#9be15d", "#c792ff", "#ffa94d"];
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="crSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5b6cff" /><stop offset="0.55" stopColor="#9a7bff" /><stop offset="1" stopColor="#ffb3d9" /></linearGradient>
        <linearGradient id="crIce" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#dff3ff" /><stop offset="1" stopColor="#b9e2ff" /></linearGradient>
        <radialGradient id="crGlow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#fff" stopOpacity={0.6} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#crSky)" />
      {/* spotlights */}
      {[180, 540, 900].map((x, i) => <path key={x} d={`M${x - 30} -20 L${x + 30} -20 L${x + 260 * Math.sin(t * 0.8 + i * 2)} 900 L${x - 160 + 260 * Math.sin(t * 0.8 + i * 2)} 900 Z`} fill="#fff" opacity={0.08} />)}
      {/* bubble crowd: rows of little round heads */}
      {Array.from({ length: 4 }).map((_, row) => Array.from({ length: 9 }).map((__, i) => {
        const k = row * 9 + i, c = cols[(k * 7) % cols.length];
        const x = i * 130 + (row % 2) * 65 - 20, y = 300 + row * 120;
        const b = Math.abs(Math.sin(t * (cheer ? 9 : 2) + k)) * (cheer ? 24 : 4);
        const r = 44 + row * 8;
        return <g key={k} transform={`translate(${x},${y - b})`} opacity={0.9}>
          <circle r={r} fill={c} stroke={INK} strokeWidth={5} />
          {cheer ? <path d={`M${-r * 0.4} ${-r * 0.05} q${r * 0.15} ${-r * 0.25} ${r * 0.3} 0 M${r * 0.1} ${-r * 0.05} q${r * 0.15} ${-r * 0.25} ${r * 0.3} 0`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
            : <><circle cx={-r * 0.3} cy={-r * 0.1} r={r * 0.13} fill={INK} /><circle cx={r * 0.3} cy={-r * 0.1} r={r * 0.13} fill={INK} /></>}
          <path d={`M${-r * 0.25} ${r * 0.25} Q0 ${r * (cheer ? 0.7 : 0.45)} ${r * 0.25} ${r * 0.25}`} stroke={INK} strokeWidth={5} fill={cheer ? "#5a1630" : "none"} strokeLinecap="round" />
        </g>;
      }))}
      {/* boards */}
      <rect x={-10} y={780} width={1100} height={150} fill="#fff" stroke={INK} strokeWidth={8} />
      {cols.map((c, i) => <rect key={c} x={i * 184 - 10} y={800} width={170} height={110} rx={20} fill={c} stroke={INK} strokeWidth={6} />)}
      <text x={540} y={882} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={70} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke">ZAM HEADS</text>
      <rect x={-10} y={922} width={1100} height={26} fill="#ffd23f" stroke={INK} strokeWidth={6} />
      {/* ice */}
      <rect x={0} y={948} width={1080} height={980} fill="url(#crIce)" />
      <ellipse cx={540} cy={1250} rx={600} ry={180} fill="url(#crGlow)" />
      <circle cx={540} cy={1400} r={260} fill="none" stroke="#7cc8ff" strokeWidth={10} opacity={0.6} />
      <circle cx={540} cy={1400} r={26} fill="#ff5a7a" opacity={0.8} />
      {Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M${(i * 137) % 1080} ${1000 + ((i * 89) % 800)} q90 -14 180 -2`} stroke="#fff" strokeWidth={4} opacity={0.7} fill="none" />)}
      {/* sparkles */}
      {Array.from({ length: 8 }).map((_, i) => { const x = (i * 263) % 1080, y = 980 + ((i * 331) % 860); const s = 0.5 + 0.5 * Math.sin(t * 5 + i); return <path key={i} d={`M${x} ${y - 18 * s} L${x + 5} ${y - 5} L${x + 18 * s} ${y} L${x + 5} ${y + 5} L${x} ${y + 18 * s} L${x - 5} ${y + 5} L${x - 18 * s} ${y} L${x - 5} ${y - 5} Z`} fill="#fff" opacity={0.9} />; })}
      {/* confetti */}
      {confetti > 0 && Array.from({ length: 60 }).map((_, i) => {
        const x = (i * 97 + Math.sin(t * 2 + i) * 40) % 1080, y = ((t * (260 + (i % 7) * 40) + i * 53) % 2000) - 80;
        return <rect key={i} x={x} y={y} width={18} height={28} rx={4} fill={cols[i % cols.length]} transform={`rotate(${t * 300 + i * 40} ${x + 9} ${y + 14})`} opacity={confetti} />;
      })}
    </svg>
  );
};

// speech-pop caption -----------------------------------------------------------
export const KidCaption: React.FC<{ text: string; age: number; color?: string; y?: number }> = ({ text, age, color = "#fff", y = 1500 }) => {
  const s = age < 0.1 ? interpolate(age, [0, 0.1], [0.4, 1.18]) : interpolate(age, [0.1, 0.22], [1.18, 1], { extrapolateRight: "clamp" });
  return <div style={{ position: "absolute", top: y, left: 40, right: 170, textAlign: "center", transform: `scale(${s}) rotate(${Math.sin(age * 20) * (1 - clamp(age / 0.3)) * 6}deg)`,
    fontFamily: KID_FONT, fontWeight: 700, fontSize: 112, lineHeight: 1, color, WebkitTextStroke: "18px #2a1b2e", paintOrder: "stroke fill", textShadow: "0 10px 0 #2a1b2e" }}>{text}</div>;
};

// ====================== CAST REEL (silent style test, 9 s) ======================
type Slot = { who: Who; x: number; y: number; s: number; enter: number; from: [number, number] };
const SLOTS: Slot[] = [
  { who: "helmy", x: 190, y: 1000, s: 0.86, enter: 1.2, from: [-500, 0] },
  { who: "zam", x: 540, y: 975, s: 0.86, enter: 0.9, from: [0, -1400] },
  { who: "clubby", x: 890, y: 1000, s: 0.86, enter: 1.5, from: [600, 0] },
  { who: "agenty", x: 196, y: 1400, s: 0.98, enter: 1.8, from: [-600, 200] },
  { who: "pucky", x: 540, y: 1370, s: 1.1, enter: 0.3, from: [0, -1500] },
  { who: "biscuit", x: 886, y: 1400, s: 0.98, enter: 0.6, from: [700, 0] },
];
// gag timeline: [who, start, end, mood, extra]
const GAGS: [Who, number, number, Mood][] = [
  ["pucky", 2.6, 3.4, "star"], ["biscuit", 3.1, 4.0, "bored"], ["zam", 3.8, 4.8, "dizzy"], ["helmy", 4.6, 5.4, "shock"],
  ["clubby", 5.2, 6.0, "angry"], ["agenty", 5.9, 6.8, "wink"], ["pucky", 6.8, 7.4, "love"],
];
const DEFAULT: Record<Who, Mood> = { pucky: "happy", biscuit: "bored", zam: "happy", helmy: "happy", clubby: "angry", agenty: "smug" };
const NAMES: Record<Who, string> = { pucky: "PUCKY", biscuit: "BISCUIT", zam: "ZAM", helmy: "HELMY", clubby: "CLUBBY", agenty: "AGENTY" };
export const HEADS_REEL_FRAMES = 9 * 60;

export const HeadsReel: React.FC = () => {
  useKidFont();
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const t = frame / fps;
  const finale = t > 7.4;
  const order = [...SLOTS].sort((a, b) => a.y - b.y);
  const gag = GAGS.find(([, a, b]) => t >= a && t < b);
  const zoom = 1 + (gag ? 0.04 : 0) + (finale ? interpolate(t, [7.4, 9], [0, 0.06]) : 0);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#5b6cff" }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})`, transformOrigin: "540px 1150px" }}>
        <CandyRink t={t} cheer={finale ? 1 : 0} confetti={finale ? 1 : 0} />
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {order.map((sl) => {
            const H = HEADS[sl.who] as React.FC<HeadP & { visor?: number; shades?: number }>;
            const k = clamp((t - sl.enter) / 0.45);
            if (t < sl.enter) return null;
            const ease = Easing.out(Easing.back(1.6))(k);
            const x = sl.x + sl.from[0] * (1 - ease), y = sl.y + sl.from[1] * (1 - ease);
            const land = t - sl.enter - 0.45;
            const sq = land > 0 && land < 0.25 ? Math.sin((land / 0.25) * Math.PI) * (1 - land * 2) * 1.6 : 0;
            const g = gag && gag[0] === sl.who ? gag : null;
            const mood: Mood = finale ? "laugh" : g ? g[3] : DEFAULT[sl.who];
            const ga = g ? t - g[1] : 0;
            const hop = finale ? Math.abs(Math.sin(t * 9 + sl.x)) * 50 : g ? Math.sin(clamp(ga / 0.4) * Math.PI) * 90 : 0;
            const tilt = g?.[3] === "dizzy" ? Math.sin(t * 14) * 14 : g?.[3] === "angry" ? Math.sin(t * 40) * 3 : g?.[3] === "bored" ? -8 : Math.sin(t * 2 + sl.x) * 3;
            const blink = (t * 0.8 + sl.x * 0.003) % 3 < 0.08 ? 1 : 0;
            const look: [number, number] = g?.[3] === "bored" ? [0.9, -0.6] : [((540 - sl.x) / 540) * 0.6, -0.1];
            const talk = finale ? 0 : 0;
            return (
              <Bouncer key={sl.who} x={x} y={y} s={sl.s * (g ? 1.08 : 1)} hop={hop} squash={sq + (g && ga < 0.08 ? 1 : 0)} tilt={tilt} t={t}>
                <H t={t} mood={mood} look={look} blink={blink} talk={talk} visor={sl.who === "helmy" && (g || finale) ? clamp(ga / 0.15) : 0} shades={sl.who === "agenty" && (g || finale) ? clamp(ga / 0.2) : 0} />
              </Bouncer>
            );
          })}
        </svg>
      </div>
      {/* pop name tag for each entrance / gag */}
      {(() => {
        const last = [...SLOTS].filter((s) => t >= s.enter && t < s.enter + 0.6).pop();
        const tag = gag ? NAMES[gag[0]] : last && t < 2.4 ? NAMES[last.who] : finale ? "THE ZAM HEADS!" : null;
        const start = gag ? gag[1] : last && t < 2.4 ? last.enter : 7.4;
        return tag ? <KidCaption text={tag} age={t - start} color={finale ? "#ffd23f" : "#fff"} y={finale ? 200 : 1690} /> : null;
      })()}
    </AbsoluteFill>
  );
};

// expression sheet still -----------------------------------------------------------
export const HeadsSheet: React.FC = () => {
  useKidFont();
  const moods: Mood[] = ["happy", "laugh", "shock", "smug", "angry", "sad", "love", "dizzy"];
  const who: Who[] = ["pucky", "biscuit", "zam", "helmy", "clubby", "agenty"];
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#5b6cff,#ffb3d9)" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        {who.map((w, r) => moods.slice(0, 4).map((m, c) => {
          const H = HEADS[w] as React.FC<HeadP>;
          return <g key={w + m} transform={`translate(${150 + c * 260},${200 + r * 290}) scale(0.62)`}><H t={1.3 + c} mood={m} talk={m === "happy" ? 0.6 : 0} /></g>;
        }))}
      </svg>
    </AbsoluteFill>
  );
};

// ====================== NIGHT ARENA (hybrid: Heads cast in the cool 2.0 world) ======================
const SIGNS = ["FREE THE PUCKS!", "HELMY IS RIGHT\n(statistically)", "BISCUIT 0\nPUCKS 1,021", "BRING BACK\nOCTOPUS", "I'M HERE FOR\nTHE ICE", "SIGN HERE →\nAGENTY", "CLUBBY 4\nPRESIDENT"];
export const NeonRink: React.FC<{ t: number; cheer?: number; blur?: number; spotX?: number; signs?: string[]; spotColor?: string }> = ({ t, cheer = 0, blur = 2.5, spotX = 540, signs = SIGNS, spotColor = "#fff6d8" }) => {
  const shirts = ["#e85d75", "#4f8ef7", "#f2b33d", "#3fbf7f", "#a66cff", "#ff8a3d", "#2ec4b6"];
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="nrSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#070617" /><stop offset="0.5" stopColor="#1a1440" /><stop offset="1" stopColor="#2a1f55" /></linearGradient>
        <linearGradient id="nrWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b07a45" /><stop offset="1" stopColor="#6d4524" /></linearGradient>
        <linearGradient id="nrIce" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b9d3ea" /><stop offset="0.3" stopColor="#e7f2fb" /><stop offset="1" stopColor="#9fb8cf" /></linearGradient>
        <linearGradient id="nrCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={spotColor} stopOpacity={0.55} /><stop offset="1" stopColor={spotColor} stopOpacity={0} /></linearGradient>
        <filter id="nrBlur"><feGaussianBlur stdDeviation={blur} /></filter>
        <filter id="nrGlow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="10" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>
      <rect width={1080} height={1920} fill="url(#nrSky)" />
      {/* bokeh lights */}
      {Array.from({ length: 26 }).map((_, i) => <circle key={i} cx={(i * 173) % 1080} cy={40 + ((i * 97) % 300)} r={6 + (i % 4) * 4} fill={shirts[i % 7]} opacity={0.25 + 0.2 * Math.sin(t * 2 + i)} filter="url(#nrBlur)" />)}
      {/* neon sign */}
      <g filter="url(#nrGlow)">
        <text x={780} y={260} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontStyle="italic" fontSize={150} fill="none" stroke="#ff4fd8" strokeWidth={7} opacity={0.85 + 0.15 * Math.sin(t * 13)}>ZAM</text>
        <text x={600} y={330} fontFamily="'Brush Script MT', cursive" fontSize={74} fill="none" stroke="#2fe6ff" strokeWidth={3.5} opacity={0.8}>est. 2026</text>
      </g>
      {/* stands + crowd of little people with signs (blurred = depth of field) */}
      <g filter="url(#nrBlur)">
        {[0, 1, 2, 3].map((r) => <rect key={r} x={0} y={430 + r * 105} width={1080} height={105} fill="url(#nrWood)" opacity={0.9} stroke="#4a2e16" strokeWidth={3} />)}
        {Array.from({ length: 4 }).map((_, r) => Array.from({ length: 12 }).map((__, i) => {
          const k = r * 12 + i, x = i * 92 + (r % 2) * 46 + 20, y = 470 + r * 105;
          const b = cheer ? Math.abs(Math.sin(t * 9 + k)) * 16 : Math.sin(t * 1.5 + k) * 2;
          return <g key={k} transform={`translate(${x},${y - b})`}>
            <rect x={-17} y={2} width={34} height={46} rx={14} fill={shirts[k % 7]} stroke="#1a1020" strokeWidth={3} />
            <circle cx={0} cy={-10} r={16} fill="#fbf7ee" stroke="#1a1020" strokeWidth={3} />
            <circle cx={-5} cy={-11} r={2.4} fill="#1a1020" /><circle cx={5} cy={-11} r={2.4} fill="#1a1020" />
          </g>;
        }))}
      </g>
      {signs.map((s, i) => {
        const x = 70 + ((i * 331) % 940), y = 450 + ((i * 2) % 4) * 105 - 30, rot = ((i % 3) - 1) * 5 + Math.sin(t * 3 + i) * 2;
        return <g key={i} transform={`translate(${x},${y}) rotate(${rot})`}>
          <rect x={-78} y={-34} width={156} height={68} rx={4} fill="#fffdf4" stroke="#1a1020" strokeWidth={3} />
          {s.split("\n").map((l, k) => <text key={k} x={0} y={-6 + k * 24 - (s.includes("\n") ? 6 : -6)} textAnchor="middle" fontFamily="'Comic Sans MS', 'Arial'" fontWeight={700} fontSize={k ? 15 : 19} fill="#1a1020">{l}</text>)}
        </g>;
      })}
      {/* boards */}
      <rect x={0} y={880} width={1080} height={80} fill="#fffdf4" stroke="#1a1020" strokeWidth={5} />
      <text x={30} y={938} fontFamily={KID_FONT} fontWeight={700} fontSize={50} fill="#e8364f">PUCKY'S GYM</text>
      <text x={700} y={938} fontFamily={KID_FONT} fontWeight={700} fontSize={50} fill="#5b6cff">ICE KINGS</text>
      <rect x={0} y={956} width={1080} height={14} fill="#ffd23f" />
      {/* ice with reflections + blue line */}
      <rect x={0} y={970} width={1080} height={950} fill="url(#nrIce)" />
      <rect x={0} y={1520} width={1080} height={22} fill="#3b6fe0" opacity={0.75} />
      <ellipse cx={spotX} cy={1430} rx={330} ry={90} fill="#fff8e0" opacity={0.55} />
      {/* spotlight cones */}
      <path d={`M${spotX - 50} -20 L${spotX + 50} -20 L${spotX + 310} 1440 L${spotX - 310} 1440 Z`} fill="url(#nrCone)" />
      <path d="M140 -20 L180 -20 L300 1000 L20 1000 Z" fill="url(#nrCone)" opacity={0.35} />
      {/* haze */}
      <rect width={1080} height={1920} fill="#7a6cff" opacity={0.06} />
    </svg>
  );
};

export const HeadsNeonStill: React.FC = () => {
  useKidFont();
  const t = 1.7;
  return (
    <AbsoluteFill style={{ background: "#070617", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transform: "scale(1.12)", transformOrigin: "540px 1500px" }}>
        <NeonRink t={t} spotX={540} />
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <Bouncer x={250} y={1080} s={0.8} t={t}><ZamHead t={t} mood="love" /></Bouncer>
          <Bouncer x={540} y={1170} s={1.1} t={t} hop={30}><PuckyHead t={t} mood="star" talk={0.7} /></Bouncer>
          <Bouncer x={840} y={1130} s={0.9} t={t}><BiscuitHead t={t} mood="bored" look={[-0.8, 0]} /></Bouncer>
        </svg>
      </div>
      {/* diegetic LED board */}
      <div style={{ position: "absolute", top: 360, left: 80, width: 400, padding: "14px 18px", background: "linear-gradient(#0d1a2b,#05080f)", border: "6px solid #2b3b55", borderRadius: 14, boxShadow: "0 0 40px #22e3ff66, inset 0 0 30px #000", textAlign: "center", fontFamily: KID_FONT, fontWeight: 700 }}>
        <div style={{ color: "#9fb3c8", fontSize: 26, letterSpacing: 3 }}>DAY WITH THE CUP</div>
        <div style={{ color: "#22e3ff", fontSize: 96, lineHeight: 1, textShadow: "0 0 18px #22e3ff" }}>24 H</div>
        <div style={{ color: "#9fb3c8", fontSize: 22 }}>since 1995</div>
      </div>
      {/* blurred foreground pucks */}
      <div style={{ position: "absolute", left: -60, top: 1700, width: 300, height: 120, background: "#111", borderRadius: "50%", filter: "blur(14px)", opacity: 0.85 }} />
      <div style={{ position: "absolute", left: 820, top: 1760, width: 260, height: 100, background: "#111", borderRadius: "50%", filter: "blur(16px)", opacity: 0.8 }} />
      {/* 2.0 captions: uppercase, cyan keyword */}
      <div style={{ position: "absolute", top: 1560, left: 60, right: 170, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, fontSize: 100, lineHeight: 1.02, color: "#fff", WebkitTextStroke: "14px #111", paintOrder: "stroke fill", textShadow: "0 8px 0 #111" }}>A WHOLE <span style={{ color: "#22e3ff" }}>DAY</span><br />WITH IT!</div>
      <div style={{ position: "absolute", left: 52, top: 132, display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ fontFamily: KID_FONT, fontWeight: 700, fontStyle: "italic", fontSize: 40, color: "#ff2bd6", textShadow: "0 0 16px #ff2bd6" }}>ZAM</div>
        <div style={{ padding: "4px 12px", background: "#ff2bd6", color: "#fff", fontFamily: KID_FONT, fontWeight: 700, fontSize: 22, letterSpacing: 2 }}>CUP DAY</div>
      </div>
    </AbsoluteFill>
  );
};

// Lighting filter for heads ("contrast pass"): saturation + contrast punch, core shadow on the far side,
// coloured rim light on the lit edge and a hard drop shadow. lead=false → dimmer, desaturated supporting role.
export const LitDefs: React.FC<{ id: string; rim: string; lead?: boolean; k?: number }> = ({ id, rim, lead = true, k = 1 }) => {
  const sat = lead ? 1.4 : 0.7, slope = lead ? 1.22 : 0.86, icp = lead ? -0.07 : -0.02;
  return (
    <filter id={id} x="-30%" y="-30%" width="165%" height="170%" colorInterpolationFilters="sRGB">
      <feColorMatrix in="SourceGraphic" type="saturate" values={String(sat)} result="sat" />
      <feComponentTransfer in="sat" result="con">
        <feFuncR type="linear" slope={slope} intercept={icp} /><feFuncG type="linear" slope={slope} intercept={icp} /><feFuncB type="linear" slope={slope} intercept={icp} />
      </feComponentTransfer>
      <feOffset in="SourceAlpha" dx={-38 * k} dy={-46 * k} result="oa" />
      <feComposite in="SourceAlpha" in2="oa" operator="out" result="band" />
      <feGaussianBlur in="band" stdDeviation={16 * k} result="bandB" />
      <feComposite in="bandB" in2="SourceAlpha" operator="in" result="bandIn" />
      <feFlood floodColor="#12062a" floodOpacity={lead ? 0.62 : 0.5} />
      <feComposite in2="bandIn" operator="in" result="core" />
      <feOffset in="SourceAlpha" dx={20 * k} dy={22 * k} result="ob" />
      <feComposite in="SourceAlpha" in2="ob" operator="out" result="rim" />
      <feGaussianBlur in="rim" stdDeviation={4 * k} result="rimB" />
      <feComposite in="rimB" in2="SourceAlpha" operator="in" result="rimIn" />
      <feFlood floodColor={rim} floodOpacity={lead ? 0.95 : 0.35} />
      <feComposite in2="rimIn" operator="in" result="rimC" />
      <feOffset in="SourceAlpha" dx={28 * k} dy={34 * k} result="dso" />
      <feGaussianBlur in="dso" stdDeviation={9 * k} result="dsb" />
      <feFlood floodColor="#05020f" floodOpacity={0.6} />
      <feComposite in2="dsb" operator="in" result="ds" />
      <feMerge><feMergeNode in="ds" /><feMergeNode in="con" /><feMergeNode in="core" /><feMergeNode in="rimC" /></feMerge>
    </filter>
  );
};
