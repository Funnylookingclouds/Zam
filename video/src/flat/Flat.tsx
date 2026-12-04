// "ZAM Flat 2" – thick-outline cartoon crew in a lit arena:
// cel shading + cylindrical shading, rim light, contact shadows, ice reflections, glass, spotlights,
// depth-of-field layers with parallax camera, squash/stretch, blinks, flutter, crowd reactions, pop captions.
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig, Easing } from "remotion";

export const INK = "#1a1416";
const SW = 9;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.round(k < 1 ? c * k : c + (255 - c) * (k - 1));
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
};

// gradients ---------------------------------------------------------------
// cylinder: dark edge – lit – highlight – shadow edge (light from upper-left)
const Cyl: React.FC<{ id: string; c: string; vertical?: boolean }> = ({ id, c, vertical }) => (
  <linearGradient id={id} x1="0" y1="0" x2={vertical ? "0" : "1"} y2={vertical ? "1" : "0"}>
    <stop offset="0" stopColor={shade(c, 0.78)} />
    <stop offset="0.18" stopColor={shade(c, 1.12)} />
    <stop offset="0.32" stopColor={shade(c, 1.22)} />
    <stop offset="0.55" stopColor={c} />
    <stop offset="0.86" stopColor={shade(c, 0.66)} />
    <stop offset="1" stopColor={shade(c, 0.5)} />
  </linearGradient>
);
// sphere / round face
const Ball: React.FC<{ id: string; c: string }> = ({ id, c }) => (
  <radialGradient id={id} cx="0.36" cy="0.32" r="0.78">
    <stop offset="0" stopColor={shade(c, 1.18)} />
    <stop offset="0.45" stopColor={c} />
    <stop offset="0.85" stopColor={shade(c, 0.8)} />
    <stop offset="1" stopColor={shade(c, 0.66)} />
  </radialGradient>
);

// face parts --------------------------------------------------------------
export const Eye: React.FC<{ x: number; y: number; r?: number; look?: [number, number]; blink?: number; glasses?: boolean; happy?: boolean }> =
  ({ x, y, r = 26, look = [0, 0], blink = 0, glasses, happy }) => {
    if (happy) return <path d={`M${x - r * 0.85} ${y + 6} Q${x} ${y - r} ${x + r * 0.85} ${y + 6}`} fill="none" stroke={INK} strokeWidth={SW * 1.05} strokeLinecap="round" />;
    const lid = clamp(blink);
    const px = x + look[0] * r * 0.38, py = y + look[1] * r * 0.38;
    return (
      <g>
        <circle cx={x} cy={y} r={r} fill="#fdfdfb" />
        <path d={`M${x - r} ${y} A${r} ${r} 0 0 0 ${x + r} ${y} A${r} ${r * 0.55} 0 0 1 ${x - r} ${y}`} fill="#000" opacity={0.08} />
        <circle cx={px} cy={py} r={r * 0.46} fill={INK} />
        <circle cx={px - r * 0.17} cy={py - r * 0.18} r={r * 0.15} fill="#fff" />
        <circle cx={px + r * 0.16} cy={py + r * 0.14} r={r * 0.06} fill="#fff" opacity={0.8} />
        {lid > 0.02 && <path d={`M${x - r - 2} ${y - r - 2} L${x + r + 2} ${y - r - 2} L${x + r + 2} ${y - r + lid * 2 * r} L${x - r - 2} ${y - r + lid * 2 * r} Z`} fill="#e9e2d8" />}
        <circle cx={x} cy={y} r={r} fill="none" stroke={INK} strokeWidth={SW * 0.72} />
        {lid > 0.02 && <path d={`M${x - r * 0.95} ${y - r + lid * 2 * r} L${x + r * 0.95} ${y - r + lid * 2 * r}`} stroke={INK} strokeWidth={SW * 0.7} strokeLinecap="round" />}
        {glasses && <g><circle cx={x} cy={y} r={r * 1.32} fill="#bfe3ff" fillOpacity={0.12} stroke={INK} strokeWidth={SW * 0.6} />
          <path d={`M${x - r * 0.7} ${y - r * 0.6} L${x - r * 0.2} ${y - r * 1.05}`} stroke="#fff" strokeOpacity={0.6} strokeWidth={6} strokeLinecap="round" /></g>}
      </g>
    );
  };

export type MouthKind = "grin" | "open" | "o" | "flat" | "smirk" | "frown";
export const Mouth: React.FC<{ x: number; y: number; w?: number; kind?: MouthKind; open?: number; tooth?: boolean }> =
  ({ x, y, w = 70, kind = "grin", open = 0.6, tooth }) => {
    if (kind === "flat") return <path d={`M${x - w / 2} ${y} Q${x} ${y + 3} ${x + w / 2} ${y - 2}`} fill="none" stroke={INK} strokeWidth={SW} strokeLinecap="round" />;
    if (kind === "frown") return <path d={`M${x - w / 2} ${y + 8} Q${x} ${y - 14} ${x + w / 2} ${y + 8}`} fill="none" stroke={INK} strokeWidth={SW} strokeLinecap="round" />;
    if (kind === "smirk") return <path d={`M${x - w / 2} ${y + 4} Q${x + w * 0.1} ${y + 16} ${x + w / 2} ${y - 12}`} fill="none" stroke={INK} strokeWidth={SW} strokeLinecap="round" />;
    if (kind === "o") return <g><ellipse cx={x} cy={y + 6} rx={w * 0.22} ry={w * 0.3 * (0.5 + open)} fill="#4a1212" stroke={INK} strokeWidth={SW * 0.8} />
      <ellipse cx={x} cy={y + 6 + w * 0.16 * (0.5 + open)} rx={w * 0.12} ry={w * 0.08} fill="#e3615a" /></g>;
    const h = w * 0.5 * (0.25 + clamp(open) * (kind === "open" ? 0.95 : 0.6));
    return (
      <g>
        <path d={`M${x - w / 2} ${y} Q${x} ${y + h * 2.1} ${x + w / 2} ${y} Q${x} ${y + 6} ${x - w / 2} ${y} Z`} fill="#4a1212" />
        <clipPath id={`m${Math.round(x)}_${Math.round(y)}`}><path d={`M${x - w / 2} ${y} Q${x} ${y + h * 2.1} ${x + w / 2} ${y} Z`} /></clipPath>
        <g clipPath={`url(#m${Math.round(x)}_${Math.round(y)})`}>
          <ellipse cx={x} cy={y + h * 1.25} rx={w * 0.3} ry={h * 0.45} fill="#e3615a" />
          <rect x={x - w / 2} y={y - 4} width={w} height={h * 0.38 + 4} fill="#fff" />
          {tooth && <rect x={x - 5} y={y - 4} width={10} height={h * 0.38 + 4} fill="#4a1212" />}
        </g>
        <path d={`M${x - w / 2} ${y} Q${x} ${y + h * 2.1} ${x + w / 2} ${y} Q${x} ${y + 6} ${x - w / 2} ${y} Z`} fill="none" stroke={INK} strokeWidth={SW * 0.8} strokeLinejoin="round" />
      </g>
    );
  };

// limbs: two-segment stick arm with glove -------------------------------
const Arm: React.FC<{ sx: number; sy: number; a1: number; a2: number; L?: number; glove?: string; side: 1 | -1 }> = ({ sx, sy, a1, a2, L = 78, glove = "#2b2b2b", side }) => {
  const r1 = (a1 * Math.PI) / 180, r2 = ((a1 + a2) * Math.PI) / 180;
  const ex = sx + side * Math.cos(r1) * L, ey = sy + Math.sin(r1) * L;
  const hx = ex + side * Math.cos(r2) * L, hy = ey + Math.sin(r2) * L;
  return <g>
    <path d={`M${sx} ${sy} L${ex} ${ey} L${hx} ${hy}`} fill="none" stroke={INK} strokeWidth={SW + 2} strokeLinecap="round" strokeLinejoin="round" />
    <circle cx={hx} cy={hy} r={17} fill={glove} stroke={INK} strokeWidth={6} />
    <circle cx={hx - 5} cy={hy - 6} r={5} fill="#fff" opacity={0.35} />
  </g>;
};

// pill torso + legs + skates; anim: breath / squash / walk ---------------
type BodyP = { id: string; c: string; w?: number; h?: number; arms?: [number, number, number, number]; glove?: string; pads?: boolean; stripe?: string; num?: string };
const Body: React.FC<BodyP> = ({ id, c, w = 150, h = 210, arms = [70, -20, 70, -20], glove, pads, stripe = "#fff", num }) => {
  const legY = h - 24, footY = h + 140;
  return (
    <g>
      <defs><Cyl id={id} c={c} /><Cyl id={id + "p"} c="#efeae0" /></defs>
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M${s * 30} ${legY} L${s * 36} ${footY}`} stroke={INK} strokeWidth={SW + 2} strokeLinecap="round" />
          {pads && <rect x={s * 36 - 36} y={footY - 120} width={72} height={124} rx={24} fill={`url(#${id}p)`} stroke={INK} strokeWidth={SW * 0.8} />}
          {pads && [0, 1, 2].map((k) => <path key={k} d={`M${s * 36 - 26} ${footY - 92 + k * 32} L${s * 36 + 26} ${footY - 92 + k * 32}`} stroke="#c9c2b3" strokeWidth={5} />)}
          {/* skate */}
          <path d={`M${s * 36 - 20} ${footY - 6} Q${s * 36 + s * 10} ${footY - 26} ${s * 36 + s * 46} ${footY - 2} L${s * 36 + s * 46} ${footY + 6} L${s * 36 - 22} ${footY + 6} Z`} fill="#222" stroke={INK} strokeWidth={5} />
          <path d={`M${s * 36 - 26} ${footY + 14} L${s * 36 + s * 54} ${footY + 14}`} stroke="#c8d3dc" strokeWidth={6} strokeLinecap="round" />
        </g>
      ))}
      <Arm side={-1} sx={-w / 2 + 16} sy={56} a1={arms[0]} a2={arms[1]} glove={glove} />
      <Arm side={1} sx={w / 2 - 16} sy={56} a1={arms[2]} a2={arms[3]} glove={glove} />
      <rect x={-w / 2} y={0} width={w} height={h} rx={w / 2} fill={`url(#${id})`} />
      <rect x={-w / 2} y={h * 0.4} width={w} height={22} fill={stripe} opacity={0.9} />
      <rect x={-w / 2} y={h * 0.4 + 30} width={w} height={8} fill={stripe} opacity={0.7} />
      {num && <text x={0} y={h * 0.34} textAnchor="middle" fontFamily="Arial Black" fontSize={58} fill={stripe} stroke={INK} strokeWidth={4} paintOrder="stroke">{num}</text>}
      {/* rim light from the upper-left spot */}
      <path d={`M${-w / 2 + 9} ${h - w / 2} L${-w / 2 + 9} ${w / 2}`} stroke="#fff6dc" strokeOpacity={0.55} strokeWidth={6} strokeLinecap="round" />
      <rect x={-w / 2} y={0} width={w} height={h} rx={w / 2} fill="none" stroke={INK} strokeWidth={SW} />
    </g>
  );
};

export type Face = { mouth?: MouthKind; open?: number; look?: [number, number]; blink?: number; brow?: number; happy?: boolean };
export type Rig = { face?: Face; arms?: [number, number, number, number]; t?: number; squash?: number };

// Pucky: black puck head with red headband, gap tooth -------------------
export const FlatPucky: React.FC<Rig> = ({ face = {}, arms = [70, -30, 60, -40], t = 0, squash = 0 }) => {
  const fl = Math.sin(t * 14) * 10, fl2 = Math.sin(t * 14 + 1.3) * 12;
  const b = face.brow ?? 0;
  return (
    <g transform={`scale(${1 + squash * 0.08},${1 - squash * 0.08})`}>
      <defs><Cyl id="pkH" c="#3a3a3e" /><Cyl id="pkB" c="#e04a3c" /><radialGradient id="pkT" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#5a5a60" /><stop offset="1" stopColor="#2a2a2e" /></radialGradient></defs>
      <g transform="translate(0,190)"><Body id="pkBody" c="#d94b3b" arms={arms} num="9" /></g>
      <path d="M-160 -70 L-160 80 A160 62 0 0 0 160 80 L160 -70 Z" fill="url(#pkH)" />
      {/* knurled side texture */}
      {Array.from({ length: 15 }).map((_, i) => { const x = -150 + i * 21.5; return <path key={i} d={`M${x} 98 L${x} 120`} stroke="#000" strokeOpacity={0.25} strokeWidth={4} transform={`translate(0,${-Math.cos((x / 160) * 1.57) * 0})`} />; })}
      <path d="M-160 -70 L-160 80 A160 62 0 0 0 160 80 L160 -70" fill="none" stroke={INK} strokeWidth={SW} />
      <ellipse cx={0} cy={-70} rx={160} ry={62} fill="url(#pkT)" stroke={INK} strokeWidth={SW} />
      <ellipse cx={-48} cy={-92} rx={70} ry={15} fill="#fff" opacity={0.18} />
      <path d="M-160 -60 A160 62 0 0 0 160 -60 L160 -26 A160 62 0 0 1 -160 -26 Z" fill="url(#pkB)" stroke={INK} strokeWidth={SW * 0.7} />
      <path d={`M150 -42 Q${200 + fl * 0.5} ${-70 + fl} ${226 + fl} ${-26 + fl}`} stroke="#c63a2e" strokeWidth={18} fill="none" strokeLinecap="round" />
      <path d={`M150 -36 Q${196 + fl2 * 0.4} ${-12 + fl2} ${214 + fl2} ${22 + fl2}`} stroke="#e04a3c" strokeWidth={16} fill="none" strokeLinecap="round" />
      <Eye x={-54} y={18} r={33} look={face.look} blink={face.blink} happy={face.happy} />
      <Eye x={54} y={18} r={33} look={face.look} blink={face.blink} happy={face.happy} />
      <path d={`M-94 ${-24 - b} L-28 ${-18 + b * 0.4} M28 ${-18 + b * 0.4} L94 ${-24 - b}`} stroke="#fff" strokeWidth={11} strokeLinecap="round" />
      <Mouth x={0} y={74} w={100} kind={face.mouth ?? "grin"} open={face.open ?? 0.5} tooth />
    </g>
  );
};

// Biscuit: walrus goalie, white mask, tusks, pads, catching glove -------
export const FlatBiscuit: React.FC<Rig> = ({ face = {}, arms = [80, -10, 80, -10], squash = 0 }) => {
  const b = face.brow ?? 0;
  return (
    <g transform={`scale(${1 + squash * 0.06},${1 - squash * 0.06})`}>
      <defs><Ball id="bsH" c="#9a6b4a" /><Cyl id="bsM" c="#f4f1ea" /><Ball id="bsZ" c="#c08e68" /><Ball id="bsG" c="#7a4b2a" /></defs>
      <g transform="translate(0,200)"><Body id="bsBody" c="#e0a526" w={210} h={240} arms={arms} pads stripe="#1f2a44" num="1" glove="#7a4b2a" /></g>
      <circle cx={0} cy={20} r={150} fill="url(#bsH)" stroke={INK} strokeWidth={SW} />
      <path d="M-112 -58 Q0 -152 112 -58 L102 60 Q0 122 -102 60 Z" fill="url(#bsM)" stroke={INK} strokeWidth={SW} />
      <path d="M-70 -104 Q-40 -122 -10 -128" stroke="#fff" strokeWidth={10} strokeLinecap="round" />
      {[-60, 0, 60].map((x) => <path key={x} d={`M${x} ${-112 + Math.abs(x) * 0.1} L${x} -36`} stroke="#d6cfbf" strokeWidth={7} />)}
      {/* little red cracks/stitches of the mask */}
      <path d="M78 -40 l8 10 l-8 8 l8 10" stroke="#c0392b" strokeWidth={4} fill="none" />
      <Eye x={-46} y={-18} r={25} look={face.look} blink={face.blink} happy={face.happy} />
      <Eye x={46} y={-18} r={25} look={face.look} blink={face.blink} happy={face.happy} />
      <path d={`M-80 ${-58 + b} L-18 ${-50 - b * 0.3} M18 ${-50 - b * 0.3} L80 ${-58 + b}`} stroke={INK} strokeWidth={11} strokeLinecap="round" />
      <ellipse cx={0} cy={72} rx={92} ry={50} fill="url(#bsZ)" stroke={INK} strokeWidth={SW * 0.8} />
      {[-50, -30, 30, 50].map((x) => <circle key={x} cx={x} cy={74 + Math.abs(x) * 0.1} r={3.5} fill={INK} opacity={0.6} />)}
      <path d="M-32 112 L-25 182 L-10 112 Z M32 112 L25 182 L10 112 Z" fill="#fffdf6" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M-28 120 L-24 160 M28 120 L24 160" stroke="#d8d0c0" strokeWidth={4} />
      <Mouth x={0} y={90} w={58} kind={face.mouth ?? "flat"} open={face.open ?? 0.3} />
      <ellipse cx={0} cy={52} rx={18} ry={13} fill={INK} /><ellipse cx={-5} cy={48} rx={6} ry={3} fill="#fff" opacity={0.5} />
    </g>
  );
};

// Helmy: helmet with visor face, glasses-nerd -----------------------------
export const FlatHelmy: React.FC<Rig> = ({ face = {}, arms = [70, -20, -40, -60], squash = 0 }) => (
  <g transform={`scale(${1 + squash * 0.08},${1 - squash * 0.08})`}>
    <defs><Ball id="hmH" c="#2a9d8f" /><linearGradient id="hmV" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#e3f6ff" /><stop offset="1" stopColor="#8fcbe6" /></linearGradient></defs>
    <g transform="translate(0,175)"><Body id="hmBody" c="#2a9d8f" arms={arms} num="42" /></g>
    <path d="M-142 62 Q-152 -152 0 -152 Q152 -152 142 62 Z" fill="url(#hmH)" stroke={INK} strokeWidth={SW} />
    <path d="M-30 -150 L-30 -96 M30 -150 L30 -96" stroke={shade("#2a9d8f", 0.7)} strokeWidth={8} />
    <rect x={-114} y={-72} width={228} height={124} rx={42} fill="url(#hmV)" stroke={INK} strokeWidth={SW} />
    <path d="M-92 -56 L-30 -56" stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.8} />
    <Eye x={-42} y={-18} r={24} look={face.look} blink={face.blink} happy={face.happy} glasses />
    <Eye x={42} y={-18} r={24} look={face.look} blink={face.blink} happy={face.happy} glasses />
    <Mouth x={0} y={24} w={56} kind={face.mouth ?? "smirk"} open={face.open ?? 0.4} />
  </g>
);

// Zam: ice machine --------------------------------------------------------
export const FlatZam: React.FC<Rig> = ({ face = {}, t = 0 }) => (
  <g>
    <defs><Cyl id="zmB" c="#3b82f6" vertical /><linearGradient id="zmW" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f0fbff" /><stop offset="1" stopColor="#a9d6f5" /></linearGradient></defs>
    <ellipse cx={0} cy={240} rx={210} ry={30} fill="#000" opacity={0.25} />
    <rect x={-175} y={-40} width={350} height={235} rx={50} fill="url(#zmB)" stroke={INK} strokeWidth={SW} />
    <rect x={-112} y={-172} width={224} height={150} rx={36} fill="#3b82f6" stroke={INK} strokeWidth={SW} />
    <rect x={-86} y={-152} width={172} height={110} rx={24} fill="url(#zmW)" stroke={INK} strokeWidth={SW * 0.8} />
    <path d="M-70 -140 L-40 -140" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
    <Eye x={-36} y={-100} r={30} look={face.look ?? [0.5, 0.3]} blink={face.blink} />
    <Eye x={40} y={-104} r={24} look={face.look ?? [-0.6, 0.6]} blink={face.blink} />
    <Mouth x={0} y={80} w={120} kind={face.mouth ?? "grin"} open={face.open ?? 0.6} />
    {[-110, 110].map((x) => <g key={x} transform={`translate(${x},205) rotate(${t * 200})`}><circle r={42} fill="#222" stroke={INK} strokeWidth={6} /><circle r={16} fill="#888" /><path d="M0 -30 L0 30" stroke="#555" strokeWidth={6} /></g>)}
  </g>
);

// crowd -------------------------------------------------------------------
const HATS = ["#2f8f4e", "#e0a526", "#6b3fa0", "#d94b3b", "#3b82f6", "#f2efe6", "#e07a2e"];
const SHIRTS = ["#e07a2e", "#2f8f4e", "#e0a526", "#6b3fa0", "#f2efe6", "#7a4b2a", "#3b82f6", "#d94b3b"];
const HAIR = ["#6b4423", "#d9b26a", "#2a2a2a", "#a84f2c", "#9aa0a6"];
export type CrowdMood = "calm" | "cheer" | "gasp" | "laugh";
export const Fan: React.FC<{ seed: number; mood?: CrowdMood; t?: number; sign?: string }> = ({ seed, mood = "calm", t = 0, sign }) => {
  const r = (k: number) => { const x = Math.sin(seed * 91.7 + k * 13.1) * 43758.5; return x - Math.floor(x); };
  const hat = HATS[Math.floor(r(1) * HATS.length)], shirt = SHIRTS[Math.floor(r(2) * SHIRTS.length)], hair = HAIR[Math.floor(r(7) * HAIR.length)];
  const glasses = r(3) > 0.55, beard = r(4) > 0.82, kind = Math.floor(r(5) * 5);
  const ph = r(8) * 6.28;
  const bob = mood === "cheer" ? Math.abs(Math.sin(t * 8 + ph)) * 26 : mood === "laugh" ? Math.abs(Math.sin(t * 16 + ph)) * 8 : Math.sin(t * 1.5 + ph) * 3;
  const blink = (t * 0.7 + r(9) * 3) % 3 < 0.09 ? 1 : 0;
  const up = mood === "cheer" || sign;
  const id = `f${seed}`;
  return (
    <g transform={`translate(0,${-bob})`}>
      <defs><Cyl id={id + "s"} c={shirt} /><Ball id={id + "h"} c="#fbfaf6" /><Cyl id={id + "c"} c={hat} /></defs>
      {up && <><path d={`M-55 130 L-95 ${10 - bob * 0.5} M55 130 L95 ${10 - bob * 0.5}`} stroke={INK} strokeWidth={10} strokeLinecap="round" />
        <circle cx={-95} cy={10 - bob * 0.5} r={14} fill="#fbfaf6" stroke={INK} strokeWidth={5} /><circle cx={95} cy={10 - bob * 0.5} r={14} fill="#fbfaf6" stroke={INK} strokeWidth={5} /></>}
      <rect x={-72} y={92} width={144} height={200} rx={62} fill={`url(#${id}s)`} stroke={INK} strokeWidth={SW * 0.8} />
      {r(10) > 0.5 && <rect x={-72} y={160} width={144} height={18} fill="#fff" opacity={0.7} />}
      <circle cx={0} cy={0} r={100} fill={`url(#${id}h)`} stroke={INK} strokeWidth={SW * 0.8} />
      {mood === "laugh" || mood === "cheer" ? <>
        <Eye x={-34} y={-4} r={18} happy /><Eye x={34} y={-4} r={18} happy />
        <Mouth x={0} y={30} w={66} kind="open" open={0.8} />
      </> : <>
        <Eye x={-34} y={-4} r={18} glasses={glasses} look={[r(6) - 0.5, mood === "gasp" ? -0.3 : 0]} blink={blink} />
        <Eye x={34} y={-4} r={18} glasses={glasses} look={[r(6) - 0.5, mood === "gasp" ? -0.3 : 0]} blink={blink} />
        <Mouth x={0} y={44} w={mood === "gasp" ? 52 : 34} kind={mood === "gasp" ? "o" : "flat"} open={0.4} />
        {mood === "gasp" && <path d="M70 -50 q10 20 0 28 q-10 -8 0 -28" fill="#7cc8ff" stroke={INK} strokeWidth={4} />}
      </>}
      {beard && <path d="M-42 58 Q0 104 42 58 Q0 78 -42 58" fill="#3a2a20" />}
      {kind === 0 && <><path d="M-104 -20 Q-100 -120 0 -120 Q100 -120 104 -20 Z" fill={`url(#${id}c)`} stroke={INK} strokeWidth={SW * 0.8} />
        <path d="M-104 -38 L104 -38" stroke="#fff" strokeWidth={12} opacity={0.8} /><circle cx={0} cy={-126} r={22} fill="#fff" stroke={INK} strokeWidth={6} /></>}
      {kind === 1 && <><path d="M-92 -48 L0 -196 L92 -48 Z" fill="url(#f0treeg)" stroke={INK} strokeWidth={SW * 0.8} /><circle cx={0} cy={-198} r={14} fill="#e0a526" stroke={INK} strokeWidth={5} />
        <circle cx={-30} cy={-80} r={8} fill="#d94b3b" /><circle cx={24} cy={-112} r={8} fill="#e0a526" /></>}
      {kind === 2 && <><path d="M-84 -56 Q-74 -112 0 -112 Q74 -112 84 -56 Z" fill="#555" stroke={INK} strokeWidth={SW * 0.8} /><path d="M-132 -52 Q0 -30 132 -52" stroke={INK} strokeWidth={SW} fill="none" /><path d="M-132 -52 Q0 -30 132 -52" stroke="#666" strokeWidth={4} fill="none" /></>}
      {kind >= 3 && <path d="M-100 -10 Q-108 -110 0 -112 Q108 -110 100 -10 Q70 -70 0 -76 Q-70 -70 -100 -10 Z" fill={hair} stroke={INK} strokeWidth={SW * 0.8} />}
      {sign && <g transform={`translate(0,${-170 - bob * 0.3}) rotate(${Math.sin(t * 6 + ph) * 5})`}>
        <rect x={-120} y={-80} width={240} height={150} rx={10} fill="#fffdf4" stroke={INK} strokeWidth={8} />
        <text x={0} y={40} textAnchor="middle" fontFamily="Arial Black" fontSize={120} fill="#d94b3b" stroke={INK} strokeWidth={5} paintOrder="stroke">{sign}</text></g>}
    </g>
  );
};

export const CrowdRows: React.FC<{ rows?: number; mood?: CrowdMood; t?: number; scale?: number; signAt?: number[]; sign?: string; cols?: number }> =
  ({ rows = 3, mood = "calm", t = 0, scale = 0.8, signAt = [], sign, cols = 9 }) => (
    <g>
      <defs><Cyl id="f0treeg" c="#2f8f4e" /></defs>
      {Array.from({ length: rows }).map((_, row) =>
        Array.from({ length: cols }).map((__, i) => {
          const s = scale * (0.72 + row * 0.2);
          const x = (i + (row % 2) * 0.5) * (1600 / (cols - 1)) - 300;
          const seed = row * 10 + i + 1;
          return <g key={seed} transform={`translate(${x},${150 + row * 205}) scale(${s})`}><Fan seed={seed} mood={mood} t={t} sign={signAt.includes(seed) ? sign : undefined} /></g>;
        })
      )}
    </g>
  );

// arena set (back → front) -----------------------------------------------
export const ArenaBack: React.FC<{ t: number; mood: CrowdMood; blur: number; sign?: string; flash?: number }> = ({ t, mood, blur, sign, flash = 0 }) => (
  <svg width={1080} height={1120} viewBox="0 0 1080 1120" style={{ position: "absolute", top: -100, left: 0, overflow: "visible" }}>
    <defs>
      <linearGradient id="arBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#14152a" /><stop offset="1" stopColor="#2c2a44" /></linearGradient>
      <filter id="dof" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={blur} /></filter>
    </defs>
    <rect x={-200} y={-200} width={1480} height={1400} fill="url(#arBg)" />
    <g filter={blur > 0.3 ? "url(#dof)" : undefined}><CrowdRows rows={4} mood={mood} t={t} scale={0.82} signAt={[23, 25]} sign={sign} /></g>
    {/* haze + camera flashes */}
    <rect x={-200} y={-200} width={1480} height={1400} fill="#6a6a9a" opacity={0.18} />
    {flash > 0 && [[180, 300], [760, 220], [520, 520], [930, 610]].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r={60} fill="#fff" opacity={clamp(Math.sin(t * 13 + i * 2.1)) * flash * 0.8} style={{ mixBlendMode: "screen" }} />
    ))}
  </svg>
);

export const Glass: React.FC<{ y: number }> = ({ y }) => (
  <svg width={1880} height={340} viewBox="-400 0 1880 340" style={{ position: "absolute", top: y, left: -400 }}>
    {[-2, -1, 0, 1, 2, 3, 4, 5].map((i) => <g key={i}>
      <rect x={i * 280 - 30} y={0} width={276} height={340} fill="#cfe9ff" opacity={0.07} />
      <path d={`M${i * 280 + 20} 300 L${i * 280 + 120} 20`} stroke="#fff" strokeOpacity={0.22} strokeWidth={24} />
      <path d={`M${i * 280 + 70} 310 L${i * 280 + 150} 90`} stroke="#fff" strokeOpacity={0.14} strokeWidth={8} />
      <rect x={i * 280 + 246} y={0} width={8} height={340} fill="#9fb6c8" opacity={0.6} />
    </g>)}
  </svg>
);

export const Boards: React.FC<{ y: number; color?: string }> = ({ y, color = "#5b2d91" }) => (
  <svg width={1880} height={380} viewBox="-400 0 1880 380" style={{ position: "absolute", top: y, left: -400 }}>
    <defs>
      <linearGradient id="bdG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={shade(color, 1.15)} /><stop offset="0.7" stopColor={color} /><stop offset="1" stopColor={shade(color, 0.6)} /></linearGradient>
      <linearGradient id="bdR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5a5f6e" /><stop offset="1" stopColor="#23252e" /></linearGradient>
      <radialGradient id="bdL" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stopColor="#ffd75e" /><stop offset="1" stopColor="#d99a12" /></radialGradient>
    </defs>
    <rect x={-420} y={0} width={1920} height={34} fill="url(#bdR)" stroke={INK} strokeWidth={6} />
    <rect x={-420} y={34} width={1920} height={290} fill="url(#bdG)" stroke={INK} strokeWidth={6} />
    <circle cx={270} cy={178} r={128} fill="#fffdf4" stroke={INK} strokeWidth={6} />
    <circle cx={270} cy={178} r={100} fill="url(#bdL)" />
    <path d="M200 205 L215 140 L245 175 L270 125 L295 175 L325 140 L340 205 Z" fill="#fffdf4" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <text x={720} y={200} textAnchor="middle" fontFamily="Arial Black" fontStyle="italic" fontSize={76} fill="#fffdf4" stroke={INK} strokeWidth={5} paintOrder="stroke">ICE KINGS</text>
    <rect x={-420} y={300} width={1920} height={36} fill="#e0a526" stroke={INK} strokeWidth={6} />
    <rect x={-420} y={8} width={1920} height={6} fill="#fff" opacity={0.25} />
  </svg>
);

export const Ice: React.FC<{ y: number }> = ({ y }) => (
  <svg width={1880} height={1920 - y + 400} viewBox={`-400 0 1880 ${1920 - y + 400}`} style={{ position: "absolute", top: y, left: -400 }}>
    <defs><linearGradient id="iceG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c7d4de" /><stop offset="0.25" stopColor="#eef4f8" /><stop offset="1" stopColor="#d5e1ea" /></linearGradient></defs>
    <rect x={-400} width={1880} height={2000} fill="url(#iceG)" />
    {/* reflected boards + spotlight sheen + skate scratches */}
    <rect x={-400} width={1880} height={60} fill="#5b2d91" opacity={0.12} />
    <ellipse cx={540} cy={330} rx={520} ry={130} fill="#fff" opacity={0.55} />
    {Array.from({ length: 18 }).map((_, i) => { const a = (i * 37) % 100, b = (i * 53) % 100; return <path key={i} d={`M${a * 10} ${120 + b * 6} q${120 + b} ${-30 + a * 0.4} ${260 + a} ${-10}`} stroke="#9fb3c2" strokeOpacity={0.35} strokeWidth={2.5} fill="none" />; })}
    <path d="M-420 538 L1500 452" stroke="#c0392b" strokeOpacity={0.55} strokeWidth={22} />
  </svg>
);

// big centred word caption with pop ---------------------------------------
export const BigWord: React.FC<{ text: string; age: number; y?: number; color?: string }> = ({ text, age, y = 1240, color = "#fff" }) => {
  const s = age < 0.12 ? interpolate(age, [0, 0.12], [0.55, 1.12]) : interpolate(age, [0.12, 0.24], [1.12, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{
      position: "absolute", top: y, left: 0, width: 1080, textAlign: "center", transform: `scale(${s}) rotate(${(1 - clamp(age / 0.2)) * -4}deg)`,
      fontFamily: "'Arial Rounded MT Bold','Nunito','Arial Black',sans-serif", fontWeight: 900, fontSize: 124, letterSpacing: -2,
      color, WebkitTextStroke: "16px #000", paintOrder: "stroke fill", textShadow: "0 10px 0 rgba(0,0,0,0.35)",
    }}>{text}</div>
  );
};

// character on the ice with contact shadow + reflection --------------------
export const OnIce: React.FC<{ x: number; y: number; s: number; children: React.ReactNode; hop?: number; footY: number }> = ({ x, y, s, children, hop = 0, footY }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={footY + 16} rx={170 - hop * 0.6} ry={30} fill="#1c2836" opacity={0.28 - hop * 0.001} />
    <g transform={`translate(0,${2 * footY + 32 + hop}) scale(1,-1)`} opacity={0.13}>{children}</g>
    <g transform={`translate(0,${-hop})`}>{children}</g>
  </g>
);

// lighting / grade overlays -------------------------------------------------
export const Grade: React.FC<{ spotX?: number; warm?: number }> = ({ spotX = 360, warm = 1 }) => (
  <>
    <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse 700px 900px at ${spotX}px 900px, rgba(255,236,190,${0.18 * warm}), transparent 70%)`, mixBlendMode: "screen" }} />
    <div style={{ position: "absolute", left: spotX - 380, top: -200, width: 760, height: 1300, background: "linear-gradient(rgba(255,244,214,0.20), rgba(255,244,214,0))", clipPath: "polygon(42% 0, 58% 0, 100% 100%, 0 100%)" }} />
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 760px 1200px at 50% 48%, transparent 60%, rgba(8,6,20,0.55))" }} />
  </>
);

// ---------------------------------------------------------------------------
// Motion look test (silent, 4 s): crowd push → Pucky hype → Biscuit deadpan → crowd laugh
// ---------------------------------------------------------------------------
const WORDS: { w: string; s: number }[] = [
  { w: "fastest goal?", s: 0.35 }, { w: "five seconds!", s: 1.25 }, { w: "you ARE", s: 2.45 }, { w: "the puck.", s: 2.95 },
];
export const FLAT_MOTION_FRAMES = 240;

export const FlatMotion: React.FC = () => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const t = frame / fps;
  const shot2 = t >= 2.3; // Biscuit close
  // camera: push from crowd down onto Pucky, whip to Biscuit
  const e = Easing.bezier(0.3, 0, 0.2, 1);
  const zoom = shot2 ? interpolate(t, [2.3, 4], [1.42, 1.5]) : interpolate(t, [0, 0.9], [1.6, 1.08], { easing: e, extrapolateRight: "clamp" }) + Math.max(0, t - 0.9) * 0.03;
  const camY = shot2 ? 90 : interpolate(t, [0, 0.9], [-520, 40], { easing: e, extrapolateRight: "clamp" });
  const camX = shot2 ? 240 : interpolate(t, [0, 0.9], [120, -120], { easing: e, extrapolateRight: "clamp" });
  const whip = clamp(1 - Math.abs(t - 2.3) / 0.09);
  const punch = t > 1.25 && t < 1.5 ? Math.sin(((t - 1.25) / 0.25) * Math.PI) * 0.06 : 0;
  const crowdMood: CrowdMood = t < 1.2 ? "calm" : t < 2.3 ? "cheer" : t < 3.05 ? "gasp" : "laugh";
  const blurBack = shot2 ? 9 : interpolate(t, [0, 0.9], [1, 7], { extrapolateRight: "clamp" });
  const layer = (depth: number): React.CSSProperties => {
    const z = 1 + (zoom + punch - 1) * depth;
    return { position: "absolute", inset: 0, transformOrigin: "540px 960px", transform: `scale(${z}) translate(${-camX * depth}px, ${-camY * depth}px)` };
  };
  // Pucky anim
  const talkP = !shot2 ? clamp(Math.abs(Math.sin(t * 17)) * (t > 0.3 && t < 2.1 ? 1 : 0)) : 0;
  const hopP = t > 1.2 && t < 1.55 ? Math.sin(((t - 1.2) / 0.35) * Math.PI) * 70 : Math.abs(Math.sin(t * 6)) * 6;
  const sqP = t > 1.15 && t < 1.25 ? 1 : t > 1.55 && t < 1.65 ? 0.8 : 0;
  const armsP: [number, number, number, number] = t > 1.2 ? [60, -40, -110, -30] : [70, -30, 40 + Math.sin(t * 8) * 20, -60];
  const breath = Math.sin(t * 3) * 0.012;
  // Biscuit anim
  const talkB = t > 2.45 && t < 3.4 ? clamp(Math.abs(Math.sin(t * 15))) * 0.7 : 0;
  const blinkB = t % 2.2 > 2.1 || (t > 3.5 && t < 3.6) ? 1 : t > 2.3 && t < 2.45 ? 0.45 : 0.35; // heavy-lidded deadpan
  const cur = [...WORDS].reverse().find((w) => t >= w.s);
  return (
    <AbsoluteFill style={{ background: "#14152a", overflow: "hidden" }}>
      <div style={{ ...layer(0.55), filter: whip ? `blur(${whip * 12}px)` : undefined }}>
        <ArenaBack t={t} mood={crowdMood} blur={blurBack} sign={t > 2.3 ? undefined : "5"} flash={t > 1.2 && t < 2.3 ? 1 : 0} />
        <Glass y={560} />
      </div>
      <div style={{ ...layer(0.85) }}>
        <Boards y={860} />
        <Ice y={1190} />
      </div>
      <div style={{ ...layer(1) }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <OnIce x={760} y={1010} s={0.9} footY={580} hop={t > 3.1 ? Math.abs(Math.sin(t * 10)) * 6 : 0}>
            <FlatBiscuit squash={breath * 4} face={{ mouth: talkB > 0.1 ? "open" : t > 3.3 ? "smirk" : "flat", open: talkB, look: shot2 ? [0, 0] : [-0.9, 0], blink: blinkB, brow: shot2 ? -6 : 8 }} arms={t > 2.45 && t < 3.3 ? [80, -10, -20, -90] : [80, -10, 80, -10]} />
          </OnIce>
          <OnIce x={330} y={880} s={1.1} footY={570} hop={hopP}>
            <g transform={`rotate(${t > 1.2 && t < 2.3 ? -6 : Math.sin(t * 4) * 2}) scale(1,${1 + breath})`}>
              <FlatPucky t={t} squash={sqP} arms={armsP}
                face={{ mouth: shot2 ? (t > 3.0 ? "o" : "grin") : talkP > 0.15 ? "open" : "grin", open: shot2 ? 0.5 : talkP, look: shot2 ? [0.9, -0.1] : [0.2, -0.2], brow: t > 1.2 ? 14 : 4, blink: (t % 2.6 > 2.5) ? 1 : 0 }} />
            </g>
          </OnIce>
        </svg>
      </div>
      {/* foreground DOF: blurred glass post + puck */}
      <div style={{ ...layer(1.5), pointerEvents: "none" }}>
        <div style={{ position: "absolute", left: -90, top: 1150, width: 230, height: 900, background: "linear-gradient(90deg,#dde6ee,#aab8c6)", borderRadius: 30, filter: "blur(16px)", opacity: 0.9 }} />
        <div style={{ position: "absolute", left: 860, top: 1700, width: 260, height: 110, background: "#111", borderRadius: "50%", filter: "blur(14px)", opacity: 0.8 }} />
      </div>
      <Grade spotX={shot2 ? 620 : 380} />
      {cur && <BigWord text={cur.w} age={t - cur.s} />}
      <div style={{ position: "absolute", top: 70, left: 40, padding: "10px 22px", background: "#000a", color: "#fff", borderRadius: 14, fontFamily: "Arial Black", fontSize: 34 }}>ZAM <span style={{ color: "#ff3fb4" }}>PILOT</span></div>
      {whip > 0 && <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: whip * 0.25 }} />}
    </AbsoluteFill>
  );
};

// static style frame (kept for comparison) – the motion test at 1.4 s
export const FlatStill: React.FC = () => <FlatMotion />;
