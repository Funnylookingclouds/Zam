/** ZAM Ink – flat vector cartoon look (thick ink outlines, big heads on stick limbs, warm cozy light), inspired by the owner's
 *  reference. Scene: a neighbourhood rink at sunset – big windows with skyline, hanging lamps with light pools, wooden boards,
 *  perspective ice. Characters: InkPucky (redesigned) and generic InkPlayers (plain team colours, no crests/logos). */
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT } from "../theme";

export const INK = "#1f1a17";
const SW = 9; // stroke width
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const back = { ...clamp, easing: Easing.out(Easing.back(1.7)) };

// ------------------------------------------------------------------ perspective helpers
/** Ice-plane projection: x in [-1,1] (left/right), z in [0,1] (near → far). Returns screen x/y and scale. */
export const proj = (x: number, z: number, _cam?: Cam) => { const s = 1.35 - z * 0.7; return { sx: 540 + x * 520 * s, sy: 1600 - z * 560, s }; };
export type Cam = { x: number; zoom: number; shake?: number };

// ------------------------------------------------------------------ scene
const Skyline: React.FC = () => (
  <svg width={1080} height={420} viewBox="0 0 1080 420" style={{ position: "absolute", left: 0, top: 0 }}>
    {[[0, 210, 90], [80, 160, 70], [150, 240, 110], [270, 130, 80], [350, 200, 120], [480, 110, 90], [580, 230, 100], [690, 150, 80], [780, 190, 130], [920, 140, 90], [1000, 220, 90]].map(([x, h, w], i) => (
      <g key={i}><rect x={x} y={420 - h} width={w} height={h} fill="#6b5aa6" />{[...Array(Math.floor(h / 40))].map((_, r) => [...Array(Math.floor(w / 30))].map((__, c) => random(`w${i}${r}${c}`) > 0.55 ? <rect key={`${r}${c}`} x={x + 10 + c * 30} y={420 - h + 14 + r * 40} width={12} height={16} fill="#ffd28a" opacity={0.9} /> : null))}</g>
    ))}
  </svg>
);
const Lamp: React.FC<{ x: number; t: number; on?: number }> = ({ x, t, on = 1 }) => (
  <div style={{ position: "absolute", left: x - 70, top: 0 }}>
    <div style={{ position: "absolute", left: 66, top: 0, width: 8, height: 120, background: INK }} />
    <svg width={140} height={80} style={{ position: "absolute", top: 110 }} viewBox="0 0 140 80"><path d="M10 70 Q70 -20 130 70 Z" fill="#3f8f6f" stroke={INK} strokeWidth={SW} strokeLinejoin="round" /><ellipse cx={70} cy={72} rx={30} ry={10} fill="#fff4c2" stroke={INK} strokeWidth={6} /></svg>
    <svg width={700} height={1500} style={{ position: "absolute", left: -280, top: 175, mixBlendMode: "screen", opacity: 0.32 * on * (0.95 + 0.05 * Math.sin(t * 7 + x)) }} viewBox="0 0 700 1500"><defs><linearGradient id={`lc${x}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe9b0" /><stop offset="1" stopColor="#ffe9b0" stopOpacity={0} /></linearGradient></defs><path d="M320 0 L380 0 L700 1500 L0 1500 Z" fill={`url(#lc${x})`} /></svg>
  </div>
);
export const InkRink: React.FC<{ t: number; cam: Cam; goal?: number; children?: React.ReactNode; board?: React.ReactNode }> = ({ t, cam, goal = 0, children, board }) => {
  const par = (k: number) => `translateX(${cam.x * (1 - k)}px)`;
  const sh = cam.shake ? `translate(${Math.sin(t * 91) * cam.shake}px, ${Math.cos(t * 77) * cam.shake}px)` : "";
  return (
    <AbsoluteFill style={{ background: "#2b2140", overflow: "hidden" }}><AbsoluteFill style={{ transform: `${sh} scale(${cam.zoom}) translateX(${-cam.x}px)`, transformOrigin: "540px 1150px" }}>
      {/* back wall + windows */}
      <AbsoluteFill style={{ transform: par(0.35), transformOrigin: "50% 40%" }}>
        <div style={{ position: "absolute", left: -300, right: -300, top: 0, height: 1100, background: "linear-gradient(#f3d9b8,#e8c7a0)" }} />
        {[-1, 0, 1].map((i) => (
          <div key={i} style={{ position: "absolute", left: 240 + i * 420, top: 250, width: 380, height: 620, border: `${SW + 4}px solid #7a4a2b`, borderRadius: 10, overflow: "hidden", background: "linear-gradient(#9a86d6 0%,#e7a3b5 45%,#ffc48a 75%,#ffd9a0 100%)", boxShadow: `0 0 0 ${SW}px ${INK}` }}>
            <div style={{ position: "absolute", left: 120 - i * 140, top: 300, width: 160, height: 160, borderRadius: 80, background: "#ffe08a", boxShadow: "0 0 80px #ffd27a" }} />
            {[0, 1].map((k) => <div key={k} style={{ position: "absolute", left: 30 + k * 170 + ((t * 8) % 60), top: 70 + k * 50, width: 140, height: 28, borderRadius: 14, background: "#f6e6ff", opacity: 0.8 }} />)}
            <div style={{ position: "absolute", left: -i * 420 - 240, top: 200, width: 1080 }}><Skyline /></div>
            <div style={{ position: "absolute", left: 186, top: 0, width: 10, height: 620, background: "#7a4a2b" }} /><div style={{ position: "absolute", left: 0, top: 300, width: 380, height: 10, background: "#7a4a2b" }} />
          </div>
        ))}
        {/* banners */}
        {[["#d94b3b", "ZAM"], ["#2a9d8f", "1952"], ["#e0a526", "21 SEC"]].map(([c, txt], i) => (
          <div key={i} style={{ position: "absolute", left: 150 + i * 330, top: 120, width: 120, height: 150, background: c, border: `${SW - 2}px solid ${INK}`, clipPath: "polygon(0 0,100% 0,100% 80%,50% 100%,0 80%)", display: "flex", justifyContent: "center", paddingTop: 30, boxSizing: "border-box", fontFamily: FONT, fontWeight: 900, fontSize: txt.length > 4 ? 24 : 34, color: "#fff8e8", transform: `rotate(${Math.sin(t * 2 + i) * 2}deg)`, transformOrigin: "50% 0" }}>{txt}</div>
        ))}
        {/* scoreboard */}
        <div style={{ position: "absolute", left: 380, top: 40, width: 320, height: 64, background: "#262033", border: `${SW - 2}px solid ${INK}`, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "space-around", fontFamily: FONT, fontWeight: 900, fontSize: 34, color: goal > 0 ? "#ff6b6b" : "#ffd28a" }}>{board ?? <>HOME 0 · AWAY 0</>}</div>
      </AbsoluteFill>
      {/* lamps */}
      <AbsoluteFill style={{ transform: par(0.6) }}>{[160, 540, 920].map((x) => <Lamp key={x} x={x} t={t} on={goal > 0 ? 1 + 0.6 * Math.abs(Math.sin(t * 20)) : 1} />)}</AbsoluteFill>
      {/* boards */}
      <AbsoluteFill style={{ transform: par(0.8), transformOrigin: "50% 60%" }}>
        <div style={{ position: "absolute", left: -400, right: -400, top: 930, height: 150, background: "#fff8ec", borderTop: `${SW + 3}px solid ${INK}`, borderBottom: `22px solid #e0a526` }} />
        <div style={{ position: "absolute", left: -400, right: -400, top: 905, height: 30, background: "repeating-linear-gradient(90deg,#c6e7f5 0 140px,#b3dcef 140px 280px)", opacity: 0.7, borderTop: `4px solid ${INK}` }} />
        {[["ZAM ICE", "#3b82f6"], ["PUCKY'S GYM", "#d94b3b"], ["FRESH FISH · BISCUIT", "#e0a526"], ["HELMY STATS", "#2a9d8f"]].map(([txt, c], i) => <div key={i} style={{ position: "absolute", left: -120 + i * 360, top: 960, width: 320, height: 80, border: `${SW - 3}px solid ${INK}`, borderRadius: 10, background: c, color: "#fff8ec", fontFamily: FONT, fontWeight: 900, fontSize: txt.length > 12 ? 26 : 38, display: "flex", alignItems: "center", justifyContent: "center" }}>{txt}</div>)}
        {/* goal lamp */}
        <div style={{ position: "absolute", left: 880, top: 860, width: 60, height: 60, borderRadius: "30px 30px 6px 6px", background: goal > 0 ? "#ff3b3b" : "#7f1d1d", border: `${SW - 3}px solid ${INK}`, boxShadow: goal > 0 ? `0 0 ${60 + 40 * Math.sin(t * 25)}px #ff3b3b` : undefined }} />
      </AbsoluteFill>
      {/* ice */}
      <AbsoluteFill style={{ transform: par(1), transformOrigin: "50% 70%" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs><linearGradient id="ice" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#dff1fb" /><stop offset="1" stopColor="#f8fdff" /></linearGradient></defs>
          <path d="M-600 1060 L1680 1060 L2600 1920 L-1520 1920 Z" fill="url(#ice)" />
          <path d="M-500 1110 L1580 1110 L1630 1140 L-550 1140 Z" fill="#3b6fd8" opacity={0.85} />
          <path d="M-800 1300 L1880 1300 L1950 1338 L-870 1338 Z" fill="#e5484d" opacity={0.85} />
          <ellipse cx={540} cy={1320} rx={320} ry={80} fill="none" stroke="#3b6fd8" strokeWidth={10} opacity={0.7} />
          {[...Array(10)].map((_, i) => <path key={i} d={`M${random(`sx${i}`) * 1080} ${1100 + random(`sy${i}`) * 700} q60 -8 120 0`} stroke="#b9dcef" strokeWidth={5} fill="none" />)}
        </svg>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1060, height: 260, background: "linear-gradient(#ffe9b044,transparent)" }} />
      </AbsoluteFill>
      {children}
      </AbsoluteFill>
      {/* warm grade + vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 55%, #2b1a3a99 100%)", pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ characters
export type PMood = "talk" | "scared" | "scream" | "dizzy" | "smug" | "happy" | "angry";
/** Redesigned Pucky: flat ink puck seen from slightly above, big eyes with lids, brows, gap tooth, red headband, stick limbs + sneakers. */
export const InkPucky: React.FC<{ size?: number; mood?: PMood; open?: number; t: number; spin?: number; legs?: boolean; squash?: number; look?: number }> = ({ size = 300, mood = "talk", open = 0, t, spin = 0, legs = true, squash = 0, look = 0 }) => {
  const dizzy = mood === "dizzy"; const scream = mood === "scream" || mood === "scared";
  const mo = scream ? 0.9 : open;
  const lid = mood === "smug" ? 0.45 : mood === "angry" ? 0.3 : 0;
  const run = legs ? Math.sin(t * 18) : 0;
  return (
    <svg width={size} height={size * 1.15} viewBox="-150 -150 300 345" style={{ overflow: "visible" }}>
      <g transform={`rotate(${spin}) scale(${1 + squash * 0.3}, ${1 - squash * 0.35})`}>
        {legs && [-1, 1].map((sd) => <g key={sd}><path d={`M${sd * 40} 40 L${sd * (46 + run * sd * 14)} 120`} stroke={INK} strokeWidth={SW} strokeLinecap="round" /><path d={`M${sd * (46 + run * sd * 14) - 22} 128 q22 -22 48 0 z`} fill="#f8fafc" stroke={INK} strokeWidth={7} strokeLinejoin="round" /></g>)}
        {[-1, 1].map((sd) => { const up = scream ? -70 : mood === "happy" ? -50 : 10; return <g key={`a${sd}`}><path d={`M${sd * 120} -10 Q${sd * 160} ${up / 2} ${sd * (150 + Math.sin(t * 9 + sd) * 8)} ${up}`} stroke={INK} strokeWidth={SW} fill="none" strokeLinecap="round" /><circle cx={sd * (150 + Math.sin(t * 9 + sd) * 8)} cy={up} r={15} fill="#f8fafc" stroke={INK} strokeWidth={7} /></g>; })}
        {/* body: side band + top ellipse */}
        <path d="M-128 -40 L-128 30 Q0 90 128 30 L128 -40 Z" fill="#2a2522" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <ellipse cx={0} cy={-40} rx={128} ry={48} fill="#3a3430" stroke={INK} strokeWidth={SW} />
        <ellipse cx={-30} cy={-50} rx={60} ry={14} fill="#5a524c" opacity={0.7} />
        {/* headband */}
        <path d="M-130 -30 Q0 25 130 -30 L130 -6 Q0 50 -130 -6 Z" fill="#e5484d" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d={`M120 -20 q30 -10 ${50 + Math.sin(t * 12) * 8} ${-30 + Math.sin(t * 10) * 10} M120 -14 q34 4 ${56 + Math.sin(t * 11) * 8} ${-4 + Math.sin(t * 9) * 10}`} stroke="#e5484d" strokeWidth={16} fill="none" strokeLinecap="round" />
        {/* eyes */}
        {[-1, 1].map((sd) => (
          <g key={`e${sd}`} transform={`translate(${sd * 44} -2)`}>
            <ellipse cx={0} cy={0} rx={scream ? 34 : 30} ry={scream ? 38 : 34} fill="#fffdf6" stroke={INK} strokeWidth={7} />
            {dizzy ? <path d={`M0 0 m-12 0 a12 12 0 1 1 24 0 a8 8 0 1 1 -16 0 a4 4 0 1 1 8 0`} stroke={INK} strokeWidth={4} fill="none" transform={`rotate(${t * 600 * sd})`} />
              : <><circle cx={look * 10 + sd * 2} cy={4} r={scream ? 8 : 13} fill={INK} /><circle cx={look * 10 + sd * 2 + 5} cy={-2} r={4} fill="#fff" /></>}
            {lid > 0 && <path d={`M-32 ${-36 + lid * 40} L32 ${-36 + lid * 40} L32 -40 L-32 -40 Z`} fill="#2a2522" stroke={INK} strokeWidth={5} />}
            <path d={`M-26 ${-44 - (scream ? 10 : 0)} L26 ${-44 + (mood === "angry" ? sd * -12 : mood === "smug" ? sd * 6 : -4) - (scream ? 10 : 0)}`} stroke={INK} strokeWidth={9} strokeLinecap="round" transform={sd < 0 ? "scale(-1,1)" : undefined} />
          </g>
        ))}
        {/* blush */}
        {[-1, 1].map((sd) => <ellipse key={`b${sd}`} cx={sd * 88} cy={30} rx={16} ry={9} fill="#f28b9b" opacity={0.75} />)}
        {/* mouth with gap tooth */}
        <path d={`M-30 38 Q0 ${44 + mo * 46} 30 38 Q0 ${46 + mo * 10} -30 38 Z`} fill="#7a1f2b" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {mo > 0.2 && <ellipse cx={0} cy={40 + mo * 30} rx={12} ry={6 * mo} fill="#f28b9b" />}
        <rect x={-15} y={37} width={12} height={12} fill="#fff" stroke={INK} strokeWidth={3} /><rect x={3} y={37} width={12} height={12} fill="#fff" stroke={INK} strokeWidth={3} />
      </g>
    </svg>
  );
};
export type Pose = "idle" | "windup" | "slap" | "cheer" | "skate";
/** Generic hockey player: big round head in a caged helmet, stick limbs, plain jersey with a number, skates and a stick. */
export const InkPlayer: React.FC<{ size?: number; jersey: string; num: number; pose?: Pose; t: number; flip?: boolean; skin?: string; face?: "grin" | "focus" | "shock" }> = ({ size = 320, jersey, num, pose = "idle", t, flip, skin = "#f6d3b5", face = "grin" }) => {
  const stickA = pose === "windup" ? -150 : pose === "slap" ? 30 : pose === "cheer" ? -110 : -10;
  const glide = pose === "skate" ? Math.sin(t * 8) * 14 : 0;
  return (
    <svg width={size} height={size * 1.6} viewBox="-160 -230 320 512" style={{ overflow: "visible", transform: flip ? "scaleX(-1)" : undefined }}>
      {/* legs + skates */}
      {[-1, 1].map((sd) => <g key={sd}><path d={`M${sd * 26} 130 L${sd * 34 + glide * sd} 230`} stroke={INK} strokeWidth={SW} strokeLinecap="round" /><path d={`M${sd * 34 + glide * sd - 30} 238 L${sd * 34 + glide * sd + 36} 238 M${sd * 34 + glide * sd - 26} 252 L${sd * 34 + glide * sd + 40} 252`} stroke={INK} strokeWidth={7} strokeLinecap="round" /><rect x={sd * 34 + glide * sd - 26} y={222} width={56} height={18} rx={8} fill="#2a2522" stroke={INK} strokeWidth={6} /></g>)}
      <path d="M-56 96 L56 96 L60 140 L-60 140 Z" fill="#2a2522" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      {/* jersey */}
      <path d="M-70 -10 Q0 -40 70 -10 L82 100 L-82 100 Z" fill={jersey} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M-78 70 L78 70 L80 86 L-80 86 Z" fill="#fff8ec" opacity={0.9} />
      <text x={0} y={52} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={52} fill="#fff8ec" stroke={INK} strokeWidth={3}>{num}</text>
      {/* arms + stick */}
      <g transform={`rotate(${stickA} 60 10)`}><path d="M60 10 L120 60" stroke={INK} strokeWidth={SW} strokeLinecap="round" /><circle cx={124} cy={64} r={16} fill={jersey} stroke={INK} strokeWidth={6} /><path d="M118 40 L150 250" stroke="#c98b4b" strokeWidth={14} strokeLinecap="round" /><path d="M118 40 L150 250" stroke={INK} strokeWidth={3} fill="none" /><path d="M150 250 L210 258" stroke={INK} strokeWidth={18} strokeLinecap="round" /></g>
      <path d={`M-60 10 L${pose === "cheer" ? -110 : -100} ${pose === "cheer" ? -70 : 70}`} stroke={INK} strokeWidth={SW} strokeLinecap="round" /><circle cx={pose === "cheer" ? -112 : -102} cy={pose === "cheer" ? -76 : 74} r={16} fill={jersey} stroke={INK} strokeWidth={6} />
      {/* head + helmet + cage */}
      <circle cx={0} cy={-110} r={92} fill={skin} stroke={INK} strokeWidth={SW} />
      <path d="M-94 -120 Q0 -230 94 -120 L94 -140 Q0 -250 -94 -140 Z" fill={jersey} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M-92 -128 Q0 -236 92 -128" fill={jersey} stroke={INK} strokeWidth={SW} />
      {[-1, 1].map((sd) => <g key={`e${sd}`}><ellipse cx={sd * 34} cy={-108} rx={22} ry={face === "shock" ? 28 : 24} fill="#fffdf6" stroke={INK} strokeWidth={6} /><circle cx={sd * 34 + (face === "focus" ? 8 : 0)} cy={-104} r={face === "shock" ? 6 : 10} fill={INK} /><path d={`M${sd * 14} ${face === "focus" ? -138 : -142} L${sd * 56} ${face === "focus" ? -130 : -144}`} stroke={INK} strokeWidth={8} strokeLinecap="round" /></g>)}
      {face === "shock" ? <ellipse cx={0} cy={-56} rx={18} ry={22} fill="#7a1f2b" stroke={INK} strokeWidth={5} /> : <path d={face === "focus" ? "M-22 -58 L22 -58" : "M-34 -66 Q0 -28 34 -66 Z"} fill="#7a1f2b" stroke={INK} strokeWidth={6} strokeLinejoin="round" />}
      <ellipse cx={-58} cy={-76} rx={14} ry={8} fill="#f28b9b" opacity={0.7} /><ellipse cx={58} cy={-76} rx={14} ry={8} fill="#f28b9b" opacity={0.7} />
      {[-60, -30, 0, 30, 60].map((x) => <path key={x} d={`M${x} -130 L${x * 1.1} -30`} stroke="#9ca3af" strokeWidth={4} />)}
      <path d="M-80 -60 Q0 -10 80 -60" stroke="#9ca3af" strokeWidth={4} fill="none" />
    </svg>
  );
};
export const InkNet: React.FC<{ w?: number; shake?: number }> = ({ w = 360, shake = 0 }) => (
  <svg width={w} height={w * 0.8} viewBox="0 0 360 290" style={{ overflow: "visible", transform: `translateX(${shake}px)` }}>
    <path d="M30 280 L30 40 Q180 10 330 40 L330 280" fill="#ffffff55" stroke="#e5484d" strokeWidth={18} strokeLinejoin="round" />
    {[...Array(9)].map((_, i) => <path key={i} d={`M${60 + i * 30} 40 L${70 + i * 28} 270`} stroke={INK} strokeWidth={2.5} opacity={0.5} />)}
    {[...Array(7)].map((_, i) => <path key={`h${i}`} d={`M40 ${70 + i * 32} L320 ${70 + i * 32}`} stroke={INK} strokeWidth={2.5} opacity={0.5} />)}
    <path d="M30 280 L30 40 Q180 10 330 40 L330 280" fill="none" stroke={INK} strokeWidth={4} />
  </svg>
);
/** Red rubber-stamp label like the reference ("NO IMPACT · …"). */
export const Stamp: React.FC<{ text: string; sub?: string; k: number; rot?: number }> = ({ text, sub, k, rot = -6 }) => (
  <div style={{ transform: `rotate(${rot}deg) scale(${k})`, display: "inline-block", padding: "8px 22px", background: "#fff6f2", border: "7px solid #e5484d", borderRadius: 10, color: "#e5484d", fontFamily: FONT, fontWeight: 900, fontSize: 52, lineHeight: 1, boxShadow: `0 8px 0 ${INK}33`, textAlign: "center" }}>{text}{sub && <div style={{ fontSize: 22, color: "#a16b6b", marginTop: 6, fontWeight: 700 }}>{sub}</div>}</div>
);
export const Speed: React.FC<{ t: number; dir?: number; y?: number }> = ({ t, dir = 1, y = 900 }) => <>{[...Array(12)].map((_, i) => <div key={i} style={{ position: "absolute", left: ((random(`sl${i}`) * 1400 - t * 2600 * dir) % 1400 + 1400) % 1400 - 200, top: y - 300 + random(`sy${i}`) * 600, width: 200 + random(`sw${i}`) * 260, height: 10, borderRadius: 5, background: INK, opacity: 0.6 }} />)}</>;

// ------------------------------------------------------------------ look test (12 s, SFX only)
export const InkTest: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const S1 = 0, S2 = 2.2, S3 = 3.4, S4 = 6.4, S5 = 8.6;
  const hit = 3.0; // the slap
  let content: React.ReactNode = null;
  if (t < S2) { // Pucky at centre ice, nervous; player skates in behind
    const cam: Cam = { x: 0, zoom: interpolate(t, [0, S2], [1.05, 1.18]) };
    const pl = proj(interpolate(t, [0, 2], [-1.6, -0.55], clamp), 0.55, cam); const pk = proj(0.1, 0.35, cam);
    content = <InkRink t={t} cam={cam}>
      <div style={{ position: "absolute", left: pl.sx - 210 * pl.s, top: pl.sy - 590 * pl.s, transform: `scale(${pl.s})`, transformOrigin: "0 0" }}><InkPlayer size={420} jersey="#3b6fd8" num={9} pose="skate" t={t} face="grin" /></div>
      <div style={{ position: "absolute", left: pk.sx - 260 * pk.s, top: pk.sy - 420 * pk.s, transform: `scale(${pk.s})`, transformOrigin: "0 0" }}><InkPucky size={520} mood={t > 1.2 ? "scared" : "talk"} open={Math.abs(Math.sin(t * 14)) * 0.7} t={t} look={-1} /></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 420, textAlign: "center" }}><Stamp text="FASTEST HAT TRICK EVER" sub="Mosienko · 1952 · 21 seconds" k={interpolate(t, [0.6, 0.9], [0, 1], back)} /></div>
    </InkRink>;
  } else if (t < S4) { // windup → SLAP → Pucky pinballs across the rink → goal
    const cam: Cam = { x: interpolate(t, [S3, S4], [0, 120], clamp), zoom: t < S3 ? 1.4 : 1.05, shake: t > hit && t < hit + 0.3 ? 16 : 0 };
    const pose: Pose = t < hit - 0.1 ? "windup" : t < hit + 0.5 ? "slap" : "cheer";
    const pl = proj(-0.35, 0.45, cam);
    const k = interpolate(t, [hit, S4 - 0.6], [0, 1], clamp);
    const px = interpolate(k, [0, 0.3, 0.55, 0.8, 1], [-0.1, 1.1, -0.9, 0.9, 0.55]); const pz = interpolate(k, [0, 0.3, 0.55, 0.8, 1], [0.38, 0.6, 0.75, 0.9, 0.95]);
    const pk = t < hit ? proj(0.0, 0.38, cam) : proj(px, pz, cam); const net = proj(0.55, 0.97, cam);
    const bonk = [0.3, 0.55, 0.8].some((b) => Math.abs(k - b) < 0.04);
    content = <InkRink t={t} cam={cam} goal={k >= 1 ? 1 : 0} board={k >= 1 ? <>HOME 1 · AWAY 0</> : undefined}>
      <div style={{ position: "absolute", left: net.sx - 180 * net.s, top: net.sy - 270 * net.s, transform: `scale(${net.s})`, transformOrigin: "0 0" }}><InkNet shake={k >= 1 && t < S4 - 0.2 ? Math.sin(t * 80) * 10 : 0} /></div>
      <div style={{ position: "absolute", left: pl.sx - 210 * pl.s, top: pl.sy - 590 * pl.s, transform: `scale(${pl.s})`, transformOrigin: "0 0" }}><InkPlayer size={420} jersey="#3b6fd8" num={9} pose={pose} t={t} face={t < hit ? "focus" : "grin"} /></div>
      {k > 0 && k < 1 && [...Array(8)].map((_, i) => { const kk = Math.max(0, k - i * 0.025); const q = proj(interpolate(kk, [0, 0.3, 0.55, 0.8, 1], [-0.1, 1.1, -0.9, 0.9, 0.55]), interpolate(kk, [0, 0.3, 0.55, 0.8, 1], [0.38, 0.6, 0.75, 0.9, 0.95]), cam); return <div key={i} style={{ position: "absolute", left: q.sx - 50 * q.s, top: q.sy - 60 * q.s, width: 100 * q.s, height: 40 * q.s, borderRadius: "50%", background: INK, opacity: 0.35 - i * 0.04 }} />; })}
      <div style={{ position: "absolute", left: pk.sx - 210 * pk.s, top: pk.sy - 330 * pk.s, transform: `scale(${pk.s})`, transformOrigin: "0 0" }}><InkPucky size={420} mood={t < hit ? "scared" : k >= 1 ? "dizzy" : "scream"} t={t} spin={k > 0 && k < 1 ? t * 900 : 0} legs={t < hit} squash={bonk ? 0.8 : 0} /></div>
      {t > hit && t < hit + 0.5 && <div style={{ position: "absolute", left: 120, top: 560 }}><Stamp text="SLAP!" k={interpolate(t, [hit, hit + 0.12], [0, 1.4], back)} rot={-10} /></div>}
      {bonk && <div style={{ position: "absolute", left: pk.sx - 100, top: pk.sy - 360 }}><Stamp text="BONK" k={1} rot={8} /></div>}
      {k >= 1 && <div style={{ position: "absolute", left: 0, right: 0, top: 440, textAlign: "center" }}><Stamp text="GOAL #1 · 0:00" sub="clock is ticking…" k={interpolate(t, [S4 - 0.6, S4 - 0.4], [0, 1], back)} /></div>}
    </InkRink>;
  } else if (t < S5) { // close-up: dizzy Pucky in the net, "two more?!"
    const cam: Cam = { x: 80, zoom: interpolate(t, [S4, S5], [1.35, 1.45]) };
    const pk = proj(0.25, 0.4, cam);
    content = <InkRink t={t} cam={cam} goal={1} board={<>HOME 1 · AWAY 0</>}>
      <div style={{ position: "absolute", left: pk.sx - 290, top: pk.sy - 600 }}><InkPucky size={560} mood={t < 7.3 ? "dizzy" : "scared"} open={t > 7.3 ? Math.abs(Math.sin(t * 14)) : 0} t={t} legs={false} /></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 440, textAlign: "center" }}><Stamp text="TWO MORE?!" k={interpolate(t, [7.3, 7.5], [0, 1], back)} rot={5} /></div>
    </InkRink>;
  } else { // goals #2 and #3 in a blur, scoreboard flips, players cheer
    const cam: Cam = { x: 0, zoom: 1.05, shake: (Math.floor(t * 2) % 2 === 0 && t < 10.5) ? 10 : 0 };
    const n = t < 9.6 ? 1 : t < 10.6 ? 2 : 3;
    content = <InkRink t={t} cam={cam} goal={1} board={<>HOME {n} · 0:{n === 3 ? "21" : n === 2 ? "11" : "00"}</>}>
      {[[-0.6, 0.55, "#3b6fd8", 9], [0.6, 0.5, "#3b6fd8", 17]].map(([x, z, c, num], i) => { const p = proj(x as number, z as number, cam); return <div key={i} style={{ position: "absolute", left: p.sx - 210 * p.s, top: p.sy - 590 * p.s - (n === 3 ? Math.abs(Math.sin(t * 9 + i)) * 60 : 0), transform: `scale(${p.s})`, transformOrigin: "0 0" }}><InkPlayer size={420} jersey={c as string} num={num as number} pose={n === 3 ? "cheer" : "slap"} t={t} flip={i === 1} face="grin" /></div>; })}
      {n < 3 && <Speed t={t} />}
      {n < 3 && <div style={{ position: "absolute", left: ((t * 2200) % 1500) - 300, top: 1080 }}><InkPucky size={300} mood="scream" t={t} spin={t * 1100} legs={false} /></div>}
      {n === 3 && <div style={{ position: "absolute", left: 290, top: 960 }}><InkPucky size={500} mood="dizzy" t={t} legs={false} squash={0.2} /></div>}
      <div style={{ position: "absolute", left: 0, right: 0, top: 430, textAlign: "center" }}><Stamp text={n === 3 ? "3 GOALS · 21 SECONDS" : `GOAL #${n}`} sub={n === 3 ? "NHL record since March 23, 1952" : undefined} k={1} rot={n % 2 ? -6 : 6} /></div>
    </InkRink>;
  }
  const word = t < S2 ? (t < 1.2 ? "okay…" : "gentle?") : t < S4 ? (t < hit ? "wait—" : "AAAH!") : t < S5 ? "two more?!" : (t < 10.6 ? "again!" : "21 seconds");
  return (
    <AbsoluteFill style={{ fontFamily: FONT, background: "#2b2140", overflow: "hidden" }}>
      {content}
      <div style={{ position: "absolute", left: 60, right: 170, top: 1500, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 104, color: "#fffdf6", WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill", textShadow: `0 8px 0 ${INK}` }}>{word}</div>
      <div style={{ position: "absolute", left: 52, top: 132, fontFamily: FONT, fontWeight: 900, fontStyle: "italic", fontSize: 40, color: "#e5484d", WebkitTextStroke: `2px ${INK}`, paintOrder: "stroke fill" }}>ZAM · INK LOOK TEST</div>
      <Sequence from={Math.round(1.4 * fps)} durationInFrames={fps}><Audio src={staticFile("whoosh.wav")} volume={0.3} /></Sequence>
      <Sequence from={Math.round(hit * fps)} durationInFrames={fps}><Audio src={staticFile("brand/impact.wav")} volume={0.5} /></Sequence>
      {[0.3, 0.55, 0.8].map((b, i) => <Sequence key={i} from={Math.round((hit + b * (S4 - 0.6 - hit)) * fps)} durationInFrames={fps}><Audio src={staticFile("brand/boing.wav")} volume={0.35} /></Sequence>)}
      <Sequence from={Math.round((S4 - 0.6) * fps)} durationInFrames={2 * fps}><Audio src={staticFile("sfx/horn.wav")} volume={0.35} /></Sequence>
      <Sequence from={Math.round(9.6 * fps)} durationInFrames={2 * fps}><Audio src={staticFile("sfx/horn.wav")} volume={0.3} /></Sequence>
      <Sequence from={Math.round(10.6 * fps)} durationInFrames={2 * fps}><Audio src={staticFile("sfx/horn.wav")} volume={0.35} /></Sequence>
      <Sequence from={Math.round(10.6 * fps)} durationInFrames={2 * fps}><Audio src={staticFile("sfx/crowd.wav")} volume={0.4} /></Sequence>
    </AbsoluteFill>
  );
};
