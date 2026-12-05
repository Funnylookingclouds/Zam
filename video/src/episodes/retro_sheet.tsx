// Look test: the ZAM Heads cast in a 1930s rubber-hose cartoon look (owner reference, Dec 2026):
// sepia ink-on-paper, flat posterized greys, pie-cut eyes, toothy grins, film grain + scratches + vignette.
import React from "react";
import { AbsoluteFill } from "remotion";
import { HEADS, HeadP, KID_FONT, RetroCtx, useKidFont, Who } from "../heads/Heads";
import { CELLS, INFO } from "./pucky_sheet";

const rnd = (k: number) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const RetroDefs: React.FC = () => (
  <defs>
    <filter id="retroInk" colorInterpolationFilters="sRGB">
      <feColorMatrix type="saturate" values="0" />
      <feComponentTransfer>
        <feFuncR type="discrete" tableValues="0.05 0.45 0.6 0.72 0.82 0.9 0.96 1" /><feFuncG type="discrete" tableValues="0.05 0.45 0.6 0.72 0.82 0.9 0.96 1" /><feFuncB type="discrete" tableValues="0.05 0.45 0.6 0.72 0.82 0.9 0.96 1" />
      </feComponentTransfer>
      <feColorMatrix type="matrix" values="0.98 0 0 0 0.02  0 0.93 0 0 0.02  0 0 0.82 0 0.02  0 0 0 1 0" result="tone" />
      <feMorphology in="SourceAlpha" operator="dilate" radius="6" result="dil" />
      <feFlood floodColor="#17110b" /><feComposite in2="dil" operator="in" result="outline" />
      <feMerge><feMergeNode in="outline" /><feMergeNode in="tone" /></feMerge>
    </filter>
    <filter id="retroGrain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" /><feColorMatrix type="matrix" values="0 0 0 0 0.2  0 0 0 0 0.16  0 0 0 0 0.1  0 0 0 0.55 0" /></filter>
    <filter id="retroBlot"><feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="9" /><feColorMatrix type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.28  0 0 0 0 0.18  0 0 0 0.35 0" /></filter>
    <radialGradient id="retroVig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#1a120a" stopOpacity={0.75} /></radialGradient>
  </defs>
);
export const FilmOverlay: React.FC<{ seed?: number }> = ({ seed = 1 }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    <RetroDefs />
    <rect width={1080} height={1920} filter="url(#retroBlot)" />
    <rect width={1080} height={1920} filter="url(#retroGrain)" opacity={0.55} />
    {Array.from({ length: 9 }).map((_, i) => { const x = rnd(i + seed * 13) * 1080; return <path key={i} d={`M${x} ${rnd(i + 3) * 600} l${(rnd(i + 5) - 0.5) * 20} ${300 + rnd(i + 7) * 900}`} stroke={i % 2 ? "#fff8e8" : "#3a2a1a"} strokeWidth={1.5 + rnd(i) * 2} opacity={0.16} />; })}
    {Array.from({ length: 30 }).map((_, i) => <circle key={i} cx={rnd(i * 7 + seed) * 1080} cy={rnd(i * 11 + seed) * 1920} r={1 + rnd(i * 3) * 3} fill={i % 3 ? "#3a2a1a" : "#fff8e8"} opacity={0.4} />)}
    <rect width={1080} height={1920} fill="url(#retroVig)" />
  </svg>
);

export const RetroSheet: React.FC<{ who: Who }> = ({ who }) => {
  useKidFont();
  const I = INFO[who];
  const H = HEADS[who] as React.FC<HeadP & { visor?: number; shades?: number }>;
  const ink = "#2a2119";
  return (
    <AbsoluteFill style={{ background: "#0b0805" }}>
      <RetroCtx.Provider value={true}>
        <div style={{ position: "absolute", left: 24, top: 150, width: 1032, height: 1620, borderRadius: 60, background: "radial-gradient(ellipse at 50% 40%, #efe6d3, #cfc2a6)" }} />
        <div style={{ position: "absolute", top: 205, width: 1080, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, color: ink }}>
          <div style={{ fontSize: 120, letterSpacing: 4 }}>{I.name}</div>
          <div style={{ fontSize: 44, letterSpacing: 3, marginTop: -4 }}>ALL THE FACES • ZAM HEADS</div>
        </div>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <RetroDefs />
          {CELLS.map((c, i) => {
            const col = i % 3, row = Math.floor(i / 3), x = 205 + col * 335, y = 560 + row * 330;
            const last = i === CELLS.length - 1;
            return <g key={i}>
              <rect x={x - 150} y={y - 140} width={300} height={305} rx={30} fill="#e7dcc6" stroke={ink} strokeWidth={5} />
              <g transform={`translate(${x + I.dx * 0.9},${y - 12 + I.dy}) scale(${I.s * 0.98})`} filter="url(#retroInk)">
                <H t={1.2 + i * 0.37} mood={c.mood} talk={c.talk ?? 0} big={c.big ?? 1} visor={last ? 0 : 1.7} shades={last ? 0 : -2.35} />
              </g>
              <text x={x} y={y + 140} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={36} fill={ink}>{c.label}</text>
            </g>;
          })}
        </svg>
        <FilmOverlay seed={who.length} />
      </RetroCtx.Provider>
    </AbsoluteFill>
  );
};

// ---- v2: the ORIGINAL ZAM gang designs (mascots/Gang.tsx – Zam = ice machine on wheels, Agenty = clipboard …) in the retro look
import { DRAW, Mood as GMood, Who as GWho } from "../mascots/Gang";
const GCELLS: { label: string; mood: GMood; open?: number }[] = [
  { label: "HAPPY", mood: "talk" }, { label: "LAUGH", mood: "bliss", open: 0.75 }, { label: "SHOCK", mood: "shock" },
  { label: "SMUG", mood: "smug" }, { label: "ANGRY", mood: "angry" }, { label: "SAD", mood: "sad" },
  { label: "DIZZY", mood: "dizzy" }, { label: "LOVE", mood: "love" }, { label: "STAR", mood: "starry" },
  { label: "BORED", mood: "tired" }, { label: "WINK", mood: "wink" }, { label: "GIANT MOUTH", mood: "giant", open: 1 },
];
const GINFO: Record<GWho, { name: string; s: number; dy: number }> = {
  pucky: { name: "PUCKY", s: 0.82, dy: 6 }, zam: { name: "ZAM", s: 0.8, dy: 6 }, biscuit: { name: "BISCUIT", s: 0.88, dy: 0 },
  helmy: { name: "HELMY", s: 0.82, dy: -6 }, clubby: { name: "CLUBBY", s: 0.82, dy: 4 }, agenty: { name: "AGENTY", s: 0.68, dy: 6 },
};
export const RetroGangSheet: React.FC<{ who: GWho }> = ({ who }) => {
  useKidFont();
  const D = DRAW[who]; const I = GINFO[who];
  const ink = "#2a2119";
  return (
    <AbsoluteFill style={{ background: "#0b0805" }}>
      <RetroCtx.Provider value={true}>
        <div style={{ position: "absolute", left: 24, top: 150, width: 1032, height: 1620, borderRadius: 60, background: "radial-gradient(ellipse at 50% 40%, #efe6d3, #cfc2a6)" }} />
        <div style={{ position: "absolute", top: 205, width: 1080, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, color: ink }}>
          <div style={{ fontSize: 120, letterSpacing: 4 }}>{I.name}</div>
          <div style={{ fontSize: 44, letterSpacing: 3, marginTop: -4 }}>ALL THE FACES • ZAM</div>
        </div>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <RetroDefs />
          {GCELLS.map((c, i) => {
            const col = i % 3, row = Math.floor(i / 3), x = 205 + col * 335, y = 560 + row * 330;
            return <g key={i}>
              <rect x={x - 150} y={y - 140} width={300} height={305} rx={30} fill="#e7dcc6" stroke={ink} strokeWidth={5} />
              <g transform={`translate(${x},${y - 6 + I.dy}) scale(${I.s})`} filter="url(#retroInk)">
                <D p={{ open: c.open ?? 0, blink: false, look: 0, arm: i % 2 ? 10 : -6, mood: c.mood, t: 1.3 + i * 0.4 }} />
              </g>
              <text x={x} y={y + 140} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={36} fill={ink}>{c.label}</text>
            </g>;
          })}
        </svg>
        <FilmOverlay seed={who.length + 3} />
      </RetroCtx.Provider>
    </AbsoluteFill>
  );
};
