// "ZAM Heads"-style cast for AI Bounce ("Crazy Idea or Life Changer?"): Gary (70s salesman), Bouncy (AI Bounce ball),
// Snarky (deadpan cat) and Rocky (the Pet Rock). Same rules as Heads.tsx: drawn around (0,0), radius ≈ 160.
import React from "react";
import { BallG, Brows, HeadP, INK, KEye, KMouth, RetroCtx, shade } from "./Heads";

const SW = 10;
const Cheeks: React.FC<{ y: number; gap: number; o?: number }> = ({ y, gap, o = 0.42 }) => React.useContext(RetroCtx) ? null : (
  <g opacity={o}><ellipse cx={-gap} cy={y} rx={26} ry={15} fill="#ff7aa2" /><ellipse cx={gap} cy={y} rx={26} ry={15} fill="#ff7aa2" /></g>
);
const Shine: React.FC<{ x: number; y: number; rx: number; ry: number; rot?: number }> = ({ x, y, rx, ry, rot = -25 }) => React.useContext(RetroCtx) ? null : (
  <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#fff" opacity={0.35} transform={`rotate(${rot} ${x} ${y})`} />
);

// GARY – 70s salesman: big brown hair, sideburns, bushy moustache, orange aviators, pointy disco collar, gold tooth.
export const GaryHead: React.FC<HeadP & { chain?: number }> = ({ t = 0, talk = 0, mood = "smug", look, blink, big = 1, chain = 0 }) => (
  <g>
    <defs><BallG id="gyH" c="#f0b98e" /><radialGradient id="gyHair" cx="0.4" cy="0.3" r="0.8"><stop offset="0" stopColor="#8a5a34" /><stop offset="1" stopColor="#3e2412" /></radialGradient>
      <linearGradient id="gyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffb347" stopOpacity={0.75} /><stop offset="1" stopColor="#ff6a3d" stopOpacity={0.45} /></linearGradient></defs>
    {/* disco collar */}
    <path d="M-30 140 L-140 120 L-90 205 Z M30 140 L140 120 L90 205 Z" fill="#ff8a3d" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M-30 140 L0 175 L30 140 Z" fill="#f0b98e" stroke={INK} strokeWidth={6} />
    {/* hair puff behind */}
    {[[-120, -70, 70], [-60, -130, 80], [20, -145, 85], [95, -115, 75], [140, -50, 60], [-150, -10, 55]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="url(#gyHair)" stroke={INK} strokeWidth={SW * 0.8} />)}
    <circle cx={0} cy={10} r={158} fill="url(#gyH)" stroke={INK} strokeWidth={SW} />
    {/* fringe + sideburns */}
    <path d="M-150 -40 Q-120 -150 0 -150 Q120 -150 152 -40 Q110 -95 40 -88 Q0 -110 -40 -86 Q-110 -96 -150 -40 Z" fill="url(#gyHair)" stroke={INK} strokeWidth={SW * 0.8} strokeLinejoin="round" />
    <path d="M-156 -20 L-128 -20 L-118 80 Q-140 70 -150 40 Z M156 -20 L128 -20 L118 80 Q140 70 150 40 Z" fill="#5a3418" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <Shine x={-50} y={-70} rx={36} ry={10} />
    <Cheeks y={62} gap={92} o={0.35} />
    <KEye x={-52} y={-4} r={30} mood={mood} look={look} blink={blink} side={-1} t={t} iris="#3b6d2a" />
    <KEye x={52} y={-4} r={30} mood={mood} look={look} blink={blink} side={1} t={t} iris="#3b6d2a" />
    {/* tinted aviators */}
    <path d="M-118 -38 L-10 -38 Q-12 30 -62 34 Q-114 32 -118 -38 Z M10 -38 L118 -38 Q114 32 62 34 Q12 30 10 -38 Z" fill="url(#gyG)" stroke="#c9a227" strokeWidth={7} strokeLinejoin="round" />
    <path d="M-10 -32 Q0 -40 10 -32" stroke="#c9a227" strokeWidth={6} fill="none" />
    <path d="M-100 -26 L-76 -26 M28 -26 L52 -26" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.6} />
    <Brows x={0} y={-56} gap={54} mood={mood} t={t} c="#4a2a12" bushy />
    <ellipse cx={0} cy={44} rx={20} ry={15} fill={shade("#f0b98e", 0.8)} stroke={INK} strokeWidth={5} />
    <KMouth x={0} y={92 - (big - 1) * 22} w={78 * big} mood={mood} talk={talk} t={t} />
    {/* moustache */}
    <path d={`M-78 ${74 - talk * 4} Q-40 50 0 64 Q40 50 78 ${74 - talk * 4} Q60 92 30 82 Q0 76 -30 82 Q-60 92 -78 ${74 - talk * 4} Z`} fill="#5a3418" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {talk > 0.25 && <g transform={`translate(-22,${100 + talk * 8})`}><rect x={-8} y={-8} width={16} height={13} fill="#ffd23f" stroke={INK} strokeWidth={3} />
      <path d="M-18 -20 l4 8 l8 4 l-8 4 l-4 8 l-4 -8 l-8 -4 l8 -4 Z" fill="#fff" opacity={0.6 + Math.sin(t * 9) * 0.4} /></g>}
    {/* gold chains */}
    {chain > 0 && <g transform={`translate(0,${150}) scale(${chain})`}>
      <path d="M-120 -20 Q0 110 120 -20" stroke="#ffd23f" strokeWidth={14} fill="none" strokeDasharray="16 6" />
      <path d="M-100 -30 Q0 70 100 -30" stroke="#ffe680" strokeWidth={10} fill="none" strokeDasharray="12 5" />
      <circle cx={0} cy={58} r={34} fill="#ffd23f" stroke={INK} strokeWidth={7} />
      <text x={0} y={74} textAnchor="middle" fontFamily="Fredoka, sans-serif" fontWeight={700} fontSize={46} fill={INK}>$</text>
      <path d={`M30 20 l4 8 l8 4 l-8 4 l-4 8 l-4 -8 l-8 -4 l8 -4 Z`} fill="#fff" opacity={0.5 + Math.sin(t * 8) * 0.5} />
    </g>}
  </g>
);

// BOUNCY – the AI Bounce ball: cyan→purple→pink gradient, glow ring, speed trails, big eyes.
export const BouncyHead: React.FC<HeadP> = ({ t = 0, talk = 0, mood = "happy", look, blink, big = 1 }) => (
  <g>
    <defs><radialGradient id="byH" cx="0.32" cy="0.28" r="0.85"><stop offset="0" stopColor="#7df3ff" /><stop offset="0.45" stopColor="#a855f7" /><stop offset="1" stopColor="#ff4fa8" /></radialGradient></defs>
    {[0, 1, 2].map((i) => <path key={i} d={`M${150 + i * 6} ${-60 + i * 50} l${70 + Math.sin(t * 9 + i) * 16} ${-6}`} stroke={["#2fe6ff", "#a855f7", "#ff4fd8"][i]} strokeWidth={14} strokeLinecap="round" opacity={0.75} />)}
    <circle cx={0} cy={0} r={172} fill="none" stroke="#2fe6ff" strokeWidth={6} opacity={0.35 + 0.2 * Math.sin(t * 5)} />
    <circle cx={0} cy={0} r={158} fill="url(#byH)" stroke={INK} strokeWidth={SW} />
    <Shine x={-60} y={-90} rx={52} ry={20} />
    <circle cx={-96} cy={-104} r={10} fill="#fff" opacity={0.7} />
    <Cheeks y={58} gap={98} o={0.5} />
    <KEye x={-56} y={-10} r={40} mood={mood} look={look} blink={blink} side={-1} t={t} iris="#5b21b6" />
    <KEye x={56} y={-10} r={40} mood={mood} look={look} blink={blink} side={1} t={t} iris="#5b21b6" />
    <Brows x={0} y={-66} gap={58} mood={mood} t={t} c="#2a1b4a" />
    <KMouth x={0} y={80 - (big - 1) * 24} w={96 * big} mood={mood} talk={talk} t={t} />
  </g>
);

// SNARKY – deadpan grey cat: pointy ears, whiskers, half-lidded eyes by default.
export const SnarkyHead: React.FC<HeadP> = ({ t = 0, talk = 0, mood = "bored", look, blink, big = 1 }) => {
  const tw = Math.sin(t * 7) > 0.92 ? 8 : 0;
  return (
    <g>
      <defs><BallG id="skH" c="#8f8a9e" /></defs>
      <path d={`M-150 -40 L-120 ${-200 - tw} L-40 -130 Z M150 -40 L120 -200 L40 -130 Z`} fill="url(#skH)" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <path d={`M-128 -70 L-116 ${-168 - tw} L-70 -122 Z M128 -70 L116 -168 L70 -122 Z`} fill="#ff9bb8" />
      <ellipse cx={0} cy={10} rx={170} ry={150} fill="url(#skH)" stroke={INK} strokeWidth={SW} />
      <path d="M-30 -130 L-20 -80 M0 -138 L0 -84 M30 -130 L20 -80" stroke="#5f5a6e" strokeWidth={9} strokeLinecap="round" />
      <Shine x={-70} y={-80} rx={40} ry={12} />
      <ellipse cx={0} cy={70} rx={80} ry={52} fill="#e7e3ee" stroke={INK} strokeWidth={6} />
      <KEye x={-58} y={-4} r={32} mood={mood} look={look} blink={blink} side={-1} t={t} iris="#c9a227" />
      <KEye x={58} y={-4} r={32} mood={mood} look={look} blink={blink} side={1} t={t} iris="#c9a227" />
      <Brows x={0} y={-52} gap={58} mood={mood} t={t} c="#3a3546" w={40} />
      <path d="M-14 42 L14 42 L0 58 Z" fill="#ff7aa2" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {[-1, 1].map((s) => [0, 1, 2].map((i) => <path key={`${s}${i}`} d={`M${s * 70} ${62 + i * 14} L${s * (170 + i * 6)} ${52 + i * 22}`} stroke={INK} strokeWidth={4} strokeLinecap="round" />))}
      <KMouth x={0} y={80 - (big - 1) * 20} w={60 * big} mood={mood} talk={talk} t={t} />
    </g>
  );
};

// ROCKY – the Pet Rock: lumpy grey stone, speckles, googly eyes, tiny smile. Never talks.
export const RockyHead: React.FC<HeadP> = ({ t = 0, mood = "happy", look, blink }) => (
  <g>
    <defs><radialGradient id="rkH" cx="0.35" cy="0.3" r="0.85"><stop offset="0" stopColor="#c9c3b8" /><stop offset="0.55" stopColor="#9b958c" /><stop offset="1" stopColor="#5f5a52" /></radialGradient></defs>
    <path d="M-170 70 C-185 -20 -120 -130 -20 -140 C90 -150 175 -80 172 20 C170 110 110 150 0 150 C-100 150 -160 130 -170 70 Z" fill="url(#rkH)" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M-100 -80 C-70 -110 -20 -118 20 -114" stroke="#eee8dc" strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.7} />
    {[[-110, 80, 7], [120, 90, 8], [140, 0, 5], [-60, 120, 5], [60, -90, 6]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#6f6a62" />)}
    <Cheeks y={60} gap={84} o={0.38} />
    <KEye x={-46} y={0} r={34} mood={mood} look={look} blink={blink} side={-1} t={t} iris="#222" />
    <KEye x={46} y={0} r={34} mood={mood} look={look} blink={blink} side={1} t={t} iris="#222" />
    <KMouth x={0} y={70} w={54} mood={mood} talk={0} t={t} />
  </g>
);

export const IDEA_HEADS = { gary: GaryHead, bouncy: BouncyHead, snarky: SnarkyHead, rocky: RockyHead };
export type IdeaWho = keyof typeof IDEA_HEADS;
