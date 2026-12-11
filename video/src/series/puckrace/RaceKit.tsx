// PUCK RACE series kit – reusable race pieces for "marble race"-style episodes (pick-your-racer hook, satisfying
// physics, one new track section per 10 s block). Episodes live next to this file (puck_race_<n>.tsx).
// Racers are drawn with the Gang mascots: Pucky (modern puck), Glowy (1996 TV glow puck = Pucky + blue glow filter),
// Woody (1875 wooden puck = Pucky + wood filter + grain + moustache), Zam (ice machine).
import React from "react";
import { KID_FONT } from "../../heads/Heads";
import { DRAW, Mood } from "../../mascots/Gang";
import { ease, clamp } from "../../episodes/heads_cupday";
import { Octo } from "../../episodes/retro_puckyday";

export const INK = "#1f1810";
export type RacerKind = "pucky" | "glowy" | "woody" | "zam";
export const RACER: Record<RacerKind, { name: string; color: string; lane: number }> = {
  pucky: { name: "PUCKY", color: "#ef4444", lane: 1 },
  glowy: { name: "GLOWY", color: "#38bdf8", lane: 0 },
  woody: { name: "WOODY", color: "#b45309", lane: 2 },
  zam: { name: "???", color: "#a3a3a3", lane: 3 },
};
export const rnd = (k: number) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export const RaceDefs: React.FC = () => <defs>
  <filter id="glowBlue" x="-60%" y="-60%" width="220%" height="220%">
    <feColorMatrix type="matrix" values="0.2 0.2 0.1 0 0.05  0.3 0.4 0.2 0 0.25  0.4 0.5 0.3 0 0.55  0 0 0 1 0" />
    <feDropShadow dx="0" dy="0" stdDeviation="16" floodColor="#38bdf8" floodOpacity="1" />
    <feDropShadow dx="0" dy="0" stdDeviation="40" floodColor="#0ea5e9" floodOpacity="0.7" /></filter>
  <filter id="woodTone" x="-20%" y="-20%" width="140%" height="140%">
    <feColorMatrix type="matrix" values="0.35 0.5 0.1 0 0.28  0.25 0.38 0.08 0 0.14  0.12 0.2 0.05 0 0.04  0 0 0 1 0" /></filter>
  <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
</defs>;

export type RacerPose = { kind: RacerKind; x: number; y: number; s?: number; rot?: number; mood?: Mood; open?: number; flip?: boolean; sq?: number; t: number; blink?: boolean; arm?: number };
export const Racer: React.FC<RacerPose> = ({ kind, x, y, s = 0.6, rot = 0, mood = "talk", open = 0, flip, sq = 0, t, blink = false, arm }) => {
  const S = s * 1.55;
  const who = kind === "zam" ? "zam" : "pucky";
  const Dr = DRAW[who];
  const body = <Dr p={{ open, blink, look: 0, arm: arm ?? Math.sin(t * 9 + x) * 18, mood, t }} />;
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${S * (flip ? -1 : 1) * (1 + sq)},${S * (1 - sq)})`}>
    {kind === "glowy" ? <g filter="url(#glowBlue)">{body}</g> : kind === "woody" ? <g>
      <g filter="url(#woodTone)">{body}</g>
      {[-60, -20, 20, 60].map((yy, i) => <path key={i} d={`M-120 ${yy} q60 ${-10 + i * 5} 120 0 t120 0`} stroke="#5b3410" strokeWidth={3} fill="none" opacity={0.45} />)}
      <path d="M-50 40 q25 -18 50 0 q25 -18 50 0 q-25 22 -50 6 q-25 16 -50 -6Z" fill="#e5e5e5" stroke={INK} strokeWidth={5} />
    </g> : body}
  </g>;
};

// glowing comet trail for Glowy (positions = previous frames)
export const Comet: React.FC<{ pts: [number, number][]; r?: number }> = ({ pts, r = 60 }) => <g>
  {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={r * (1 - i / pts.length)} fill={i < 3 ? "#e0f2fe" : "#38bdf8"} opacity={0.5 * (1 - i / pts.length)} />)}
</g>;

// ---------------------------------------------------------------- pick-your-racer banner (HTML)
export const PickYourRacer: React.FC<{ age: number; out: number; kinds?: RacerKind[] }> = ({ age, out, kinds = ["glowy", "pucky", "woody", "zam"] }) => age < 0 || out > 0.3 ? null : (
  <div style={{ position: "absolute", top: 150, left: 40, right: 40, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, opacity: 1 - clamp(out / 0.3), transform: `scale(${ease(age / 0.25, 2)})` }}>
    <div style={{ display: "inline-block", fontSize: 64, color: "#fff", textShadow: "0 0 18px #f0f, 4px 4px 0 #000", letterSpacing: 3 }}>PICK YOUR RACER!</div>
    <div style={{ display: "flex", justifyContent: "center", gap: 14, marginTop: 10 }}>
      {kinds.map((k, i) => <div key={k} style={{ padding: "8px 18px", borderRadius: 16, border: `5px solid ${RACER[k].color}`, background: "#0b0620dd", color: RACER[k].color, fontSize: 40, boxShadow: `0 0 16px ${RACER[k].color}`, transform: `translateY(${(1 - ease((age - 0.1 * i) / 0.25, 2)) * 60}px)` }}>{RACER[k].name}</div>)}
    </div></div>
);

// ---------------------------------------------------------------- 1 · neon start chutes
export const LANE_X = [255, 435, 615, 795];
export const NeonChutes: React.FC<{ t: number; scroll: number; gateOpen: number; lights?: number }> = ({ t, scroll, gateOpen, lights = -1 }) => <g>
  <rect width={1080} height={1920} fill="#0b0620" />
  {/* neon grid */}
  {Array.from({ length: 24 }).map((_, i) => { const y = ((i * 100 - scroll) % 2400 + 2400) % 2400 - 200; return <path key={i} d={`M0 ${y} H1080`} stroke="#7c3aed" strokeWidth={3} opacity={0.35} />; })}
  {[0, 1, 2, 3, 4].map((i) => { const c = ["#f0abfc", "#38bdf8", "#f0abfc", "#38bdf8", "#f0abfc"][i]; return <g key={`l${i}`}><path d={`M${165 + i * 180} -100 V2100`} stroke={c} strokeWidth={34} opacity={0.25} /><path d={`M${165 + i * 180} -100 V2100`} stroke={c} strokeWidth={10} /></g>; })}
  {/* lane bumpers */}
  {Array.from({ length: 10 }).map((_, i) => { const y = ((i * 260 - scroll * 1.0) % 2600 + 2600) % 2600 - 200; return <g key={`b${i}`}>{[0, 1, 2, 3].map((l) => <rect key={l} x={LANE_X[l] - 70} y={y + (l % 2) * 130} width={140} height={10} rx={5} fill="#fde047" opacity={0.5} />)}</g>; })}
  {/* crowd glow sticks on the sides */}
  {Array.from({ length: 14 }).map((_, i) => <circle key={`c${i}`} cx={i % 2 ? 60 : 1020} cy={((i * 160 - scroll * 0.4) % 2240 + 2240) % 2240 - 100} r={14 + 6 * Math.sin(t * 6 + i)} fill={["#f0abfc", "#38bdf8", "#fde047"][i % 3]} opacity={0.8} />)}
  {/* start gate */}
  <g transform={`translate(0,${-scroll})`}>
    <rect x={150} y={180} width={780} height={110} rx={18} fill="#1e1b4b" stroke="#f0abfc" strokeWidth={8} />
    <text x={540} y={258} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={64} fill="#fff" stroke="#000" strokeWidth={6} paintOrder="stroke">START</text>
    {[0, 1, 2].map((i) => <circle key={i} cx={720 + i * 60} cy={235} r={20} fill={lights > i ? (i === 2 ? "#22c55e" : "#ef4444") : "#3f3f46"} stroke="#000" strokeWidth={4} />)}
    {LANE_X.map((x, i) => <g key={i}><rect x={x - 80} y={300} width={160} height={250} fill="#00000066" stroke="#fff" strokeWidth={5} />
      <rect x={x - 80} y={300 + 250 * gateOpen} width={160} height={Math.max(0, 250 * (1 - gateOpen))} fill="#a21caf" stroke="#fff" strokeWidth={5} opacity={0.9} />
      <text x={x} y={590} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={34} fill={RACER[(["glowy", "pucky", "woody", "zam"] as RacerKind[])[i]].color}>{RACER[(["glowy", "pucky", "woody", "zam"] as RacerKind[])[i]].name}</text>
      {i === 3 && <text x={x} y={470} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={140} fill="#a3a3a3" opacity={0.7}>?</text>}</g>)}
  </g>
</g>;

// ---------------------------------------------------------------- 2 · plinko board
export const PEG = { X0: 140, DX: 100, Y0: 360, DY: 92, ROWS: 12, COLS: 9 };
export const pegX = (r: number, c: number) => PEG.X0 + c * PEG.DX + (r % 2 ? PEG.DX / 2 : 0);
export type Hit = [number, number, number];
export const PlinkoBoard: React.FC<{ t: number; hits: Hit[] }> = ({ t, hits }) => <g>
  <defs><linearGradient id="arc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0f766e" /><stop offset="1" stopColor="#134e4a" /></linearGradient></defs>
  <rect width={1080} height={1920} fill="#042f2e" />
  <rect x={60} y={230} width={960} height={1340} rx={40} fill="url(#arc)" stroke="#fde047" strokeWidth={14} />
  {Array.from({ length: 20 }).map((_, i) => <circle key={i} cx={80 + (i % 10) * 102} cy={i < 10 ? 215 : 1585} r={12} fill={Math.floor(t * 6 + i) % 2 ? "#fde047" : "#f97316"} />)}
  {Array.from({ length: PEG.ROWS }).map((_, r) => Array.from({ length: PEG.COLS - (r % 2 ? 1 : 0) }).map((__, c) => {
    const x = pegX(r, c), y = PEG.Y0 + r * PEG.DY;
    const lit = hits.some(([ht, hx, hy]) => Math.abs(hx - x) < 2 && Math.abs(hy - y) < 2 && t >= ht && t < ht + 0.35);
    return <g key={`${r}-${c}`}>{lit && <circle cx={x} cy={y} r={34} fill="#fde047" opacity={0.6} />}<circle cx={x} cy={y} r={14} fill={lit ? "#fff" : "#99f6e4"} stroke={INK} strokeWidth={5} /></g>;
  }))}
  {Array.from({ length: 8 }).map((_, i) => <rect key={`s${i}`} x={110 + i * 110} y={1480} width={14} height={90} fill="#fde047" stroke={INK} strokeWidth={4} />)}
  <Octo x={940} y={1520} t={t} s={0.36} />
</g>;

// ---------------------------------------------------------------- 3 · spiral funnel (top-down)
export const SPIRAL = { cx: 540, cy: 1040, r0: 440, r1: 70, turns: 2.5 };
export const spiralPt = (k: number, extraAng = 0): [number, number] => {
  const a = -Math.PI / 2 + k * SPIRAL.turns * 2 * Math.PI + extraAng, r = lerp(SPIRAL.r0, SPIRAL.r1, k);
  return [SPIRAL.cx + Math.cos(a) * r, SPIRAL.cy + Math.sin(a) * r];
};
export const SpiralFunnel: React.FC<{ t: number }> = ({ t }) => {
  const pts = Array.from({ length: 160 }).map((_, i) => spiralPt(i / 159));
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  return <g>
    <rect width={1080} height={1920} fill="#fef3c7" />
    {Array.from({ length: 30 }).map((_, i) => <path key={i} d={`M0 ${i * 70} H1080`} stroke="#fde68a" strokeWidth={30} />)}
    <circle cx={SPIRAL.cx} cy={SPIRAL.cy} r={SPIRAL.r0 + 70} fill="#d97706" stroke={INK} strokeWidth={10} />
    <g transform={`rotate(${t * 20} ${SPIRAL.cx} ${SPIRAL.cy})`}>
      <path d={d} stroke={INK} strokeWidth={96} fill="none" strokeLinecap="round" />
      <path d={d} stroke="#fef9c3" strokeWidth={80} fill="none" strokeLinecap="round" />
      <path d={d} stroke="#f59e0b" strokeWidth={6} strokeDasharray="20 24" fill="none" />
    </g>
    <circle cx={SPIRAL.cx} cy={SPIRAL.cy} r={56} fill={INK} />
    <circle cx={SPIRAL.cx} cy={SPIRAL.cy} r={40} fill="#000" />
    <Octo x={150} y={1660} t={t} s={0.5} />
  </g>;
};

// ---------------------------------------------------------------- 4 · ice tunnel (perspective)
export const VP: [number, number] = [540, 820];
export const IceTunnel: React.FC<{ t: number; speed: number }> = ({ t, speed }) => <g>
  <rect width={1080} height={1920} fill="#0c4a6e" />
  {Array.from({ length: 14 }).map((_, i) => {
    const z = ((i / 14 - t * speed * 0.25) % 1 + 1) % 1; const k = Math.pow(z, 2.2); const r = 40 + k * 1600;
    return <ellipse key={i} cx={VP[0]} cy={VP[1] + k * 240} rx={r} ry={r * 0.82} fill="none" stroke={i % 2 ? "#7dd3fc" : "#e0f2fe"} strokeWidth={4 + k * 26} opacity={0.25 + 0.6 * k} />;
  })}
  {Array.from({ length: 24 }).map((_, i) => { const a = (i / 24) * Math.PI * 2; const z = ((rnd(i) - t * speed * 0.6) % 1 + 1) % 1; const r0 = 80 + z * 900, r1 = r0 + 120 + z * 300;
    return <path key={`s${i}`} d={`M${VP[0] + Math.cos(a) * r0} ${VP[1] + Math.sin(a) * r0 * 0.82} L${VP[0] + Math.cos(a) * r1} ${VP[1] + Math.sin(a) * r1 * 0.82}`} stroke="#fff" strokeWidth={3 + z * 8} opacity={0.6 * z} />; })}
  <path d={`M0 1920 L${VP[0] - 60} ${VP[1] + 60} L${VP[0] + 60} ${VP[1] + 60} L1080 1920 Z`} fill="#e0f2fe" opacity={0.85} />
  {Array.from({ length: 8 }).map((_, i) => { const z = ((i / 8 - t * speed * 0.3) % 1 + 1) % 1, k = Math.pow(z, 2); const y = VP[1] + 60 + k * 1100;
    return <rect key={`d${i}`} x={VP[0] - 6 - 30 * k} y={y} width={12 + 60 * k} height={20 + 90 * k} fill="#38bdf8" opacity={0.8} />; })}
</g>;

// ---------------------------------------------------------------- 5 · replay finish (side view, goal at the end)
export const ReplayRink: React.FC<{ t: number }> = ({ t }) => <g>
  <rect width={1080} height={1920} fill="#1e293b" />
  {Array.from({ length: 6 }).map((_, r) => Array.from({ length: 9 }).map((__, c) => <circle key={`${r}-${c}`} cx={60 + c * 120 + (r % 2) * 60} cy={360 + r * 90} r={34} fill={["#475569", "#64748b", "#334155"][(r + c) % 3]} />))}
  <rect x={0} y={900} width={1080} height={40} fill="#e2e8f0" stroke={INK} strokeWidth={6} />
  <rect x={0} y={940} width={1080} height={980} fill="#f1f5f9" />
  <path d="M120 940 V1920" stroke="#3b82f6" strokeWidth={22} /><path d="M480 940 V1920" stroke="#ef4444" strokeWidth={18} strokeDasharray="40 20" />
  {/* finish line = goal line */}
  <path d="M760 940 V1920" stroke="#ef4444" strokeWidth={14} />
  <g><path d="M780 1050 h260 v330 h-260" fill="none" stroke="#ef4444" strokeWidth={16} />
    {Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M${790 + i * 32} 1060 v310`} stroke="#cbd5e1" strokeWidth={4} />)}
    {Array.from({ length: 10 }).map((_, i) => <path key={`h${i}`} d={`M790 ${1070 + i * 32} h240`} stroke="#cbd5e1" strokeWidth={4} />)}</g>
  <text x={560} y={1880} fontFamily={KID_FONT} fontWeight={700} fontSize={40} fill="#94a3b8">FINISH</text>
  <Octo x={1000} y={520} t={t} s={0.4} />
</g>;

// ---------------------------------------------------------------- 6 · podium
export const Podium: React.FC<{ t: number }> = ({ t }) => <g>
  <defs><radialGradient id="podSpot" cx="0.5" cy="0.55" r="0.65"><stop offset="0" stopColor="#4c1d95" /><stop offset="1" stopColor="#0f0524" /></radialGradient></defs>
  <rect width={1080} height={1920} fill="url(#podSpot)" />
  <path d="M440 0 L170 1500 L910 1500 L640 0Z" fill="#fff7d6" opacity={0.14} />
  <rect x={0} y={1480} width={1080} height={440} fill="#1e1b4b" />
  {[[380, 1220, 1, 320, "#facc15"], [100, 1310, 2, 230, "#cbd5e1"], [700, 1360, 3, 180, "#d97706"]].map(([x, y, n, h, c]) => <g key={n as number}>
    <rect x={x as number} y={y as number} width={300} height={h as number} fill={c as string} stroke={INK} strokeWidth={8} />
    <text x={(x as number) + 150} y={(y as number) + 110} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={100} fill={INK}>{n}</text></g>)}
  {Array.from({ length: 60 }).map((_, i) => { const y = ((rnd(i) * 1900 + t * 300 * (0.6 + rnd(i + 2))) % 1900); const x = rnd(i + 5) * 1080 + Math.sin(t * 3 + i) * 30;
    return <rect key={i} x={x} y={y} width={18} height={30} fill={["#f43f5e", "#38bdf8", "#facc15", "#22c55e", "#a855f7"][i % 5]} transform={`rotate(${t * 200 + i * 40} ${x} ${y})`} />; })}
  <Octo x={950} y={1430} t={t} s={0.4} />
</g>;

// trophy (generic gold cup, NOT any real trophy)
export const Trophy: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <path d="M-70 -120 H70 Q70 0 0 20 Q-70 0 -70 -120Z" fill="#facc15" stroke={INK} strokeWidth={8} />
  <path d="M-70 -100 q-50 0 -40 40 q10 30 45 30 M70 -100 q50 0 40 40 q-10 30 -45 30" fill="none" stroke={INK} strokeWidth={8} />
  <rect x={-14} y={18} width={28} height={40} fill="#eab308" stroke={INK} strokeWidth={6} /><rect x={-50} y={56} width={100} height={26} rx={6} fill="#a16207" stroke={INK} strokeWidth={6} />
  <path d="M-30 -100 q10 40 0 80" stroke="#fff" strokeWidth={10} opacity={0.6} fill="none" /></g>;

// split-flap board text (HTML)
export const SplitFlap: React.FC<{ text: string; age: number; size?: number }> = ({ text, age, size = 70 }) => {
  const CH = "ABCDEFGHIJKLMNOPQRSTUVWXYZ!?0123456789";
  return <div style={{ display: "flex", gap: 6, justifyContent: "center" }}>
    {text.split("").map((c, i) => { const settle = age > 0.08 * i + 0.4; const ch = c === " " ? " " : settle ? c : CH[Math.floor(rnd(i + Math.floor(age * 20)) * CH.length)];
      return <div key={i} style={{ width: size * 0.72, height: size * 1.15, background: "#111", color: "#fde047", fontFamily: "monospace", fontWeight: 900, fontSize: size, lineHeight: `${size * 1.15}px`, textAlign: "center", borderRadius: 6, borderBottom: "3px solid #444", visibility: c === " " ? "hidden" : "visible" }}>{ch}</div>; })}
  </div>;
};

// commentary booth bug (HTML wrapper around an SVG with two small heads)
export const Booth: React.FC<{ t: number; talk: string | null; open: number; empty?: "biscuit"; label?: string }> = ({ t, talk, open, empty, label = "LIVE · PUCK RACE" }) => <div style={{ position: "absolute", left: 36, top: 1330, width: 330, height: 200, borderRadius: 20, border: "5px solid #fde047", background: "#111827ee", overflow: "hidden", fontFamily: KID_FONT, fontWeight: 700 }}>
  <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 40, background: "#ef4444", color: "#fff", fontSize: 26, lineHeight: "40px", paddingLeft: 12, letterSpacing: 1 }}>● {label}</div>
  <svg width={330} height={200} viewBox="0 0 330 200" style={{ position: "absolute", inset: 0 }}>
    {(["helmy", "biscuit"] as const).map((w, i) => { const Dr = DRAW[w]; const on = talk === w; const x = 85 + i * 160;
      if (empty === w) return <g key={w}><rect x={x - 60} y={95} width={120} height={60} fill="#fde047" stroke="#000" strokeWidth={4} transform={`rotate(-6 ${x} 125)`} /><text x={x} y={135} textAnchor="middle" fontSize={34} fill="#000" fontFamily={KID_FONT} fontWeight={700} transform={`rotate(-6 ${x} 125)`}>BRB</text></g>;
      return <g key={w} transform={`translate(${x},${140 - (on ? Math.abs(Math.sin(t * 14)) * 8 : 0)}) scale(${0.38 * (on ? 1.15 : 1)})`}><Dr p={{ open: on ? open : 0, blink: Math.floor(t * 12 + i * 7) % 41 === 0, look: 0, arm: 0, mood: on ? "talk" : w === "biscuit" ? "smug" : "wow", t }} /></g>; })}
    <rect x={0} y={170} width={330} height={30} fill="#1f2937" /><text x={85} y={193} textAnchor="middle" fontSize={20} fill="#fde047" fontFamily={KID_FONT} fontWeight={700}>HELMY</text><text x={245} y={193} textAnchor="middle" fontSize={20} fill="#fde047" fontFamily={KID_FONT} fontWeight={700}>BISCUIT</text>
  </svg></div>;
