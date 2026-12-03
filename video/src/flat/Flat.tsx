// "ZAM Flat" – thick-outline flat cartoon look (round heads, pill bodies, stick limbs, dot eyes),
// shallow depth of field (blurred crowd / foreground), big centred word captions.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

export const INK = "#141414";
const SW = 9; // outline width

// ---------- face parts ----------
export const Eye: React.FC<{ x: number; y: number; r?: number; look?: [number, number]; closed?: boolean; glasses?: boolean }> =
  ({ x, y, r = 26, look = [0, 0], closed, glasses }) => (
    <g>
      {closed ? (
        <path d={`M${x - r * 0.8} ${y + 4} Q${x} ${y - r * 0.9} ${x + r * 0.8} ${y + 4}`} fill="none" stroke={INK} strokeWidth={SW} strokeLinecap="round" />
      ) : (
        <>
          <circle cx={x} cy={y} r={r} fill="#fff" stroke={INK} strokeWidth={SW * 0.7} />
          <circle cx={x + look[0] * r * 0.35} cy={y + look[1] * r * 0.35} r={r * 0.42} fill={INK} />
          <circle cx={x + look[0] * r * 0.35 - r * 0.15} cy={y + look[1] * r * 0.35 - r * 0.15} r={r * 0.12} fill="#fff" />
        </>
      )}
      {glasses && <circle cx={x} cy={y} r={r * 1.35} fill="none" stroke={INK} strokeWidth={SW * 0.6} />}
    </g>
  );

export type MouthKind = "grin" | "open" | "o" | "flat" | "smirk";
export const Mouth: React.FC<{ x: number; y: number; w?: number; kind?: MouthKind; open?: number; tooth?: boolean }> =
  ({ x, y, w = 70, kind = "grin", open = 0.6, tooth }) => {
    if (kind === "flat") return <path d={`M${x - w / 2} ${y} L${x + w / 2} ${y}`} stroke={INK} strokeWidth={SW} strokeLinecap="round" />;
    if (kind === "smirk") return <path d={`M${x - w / 2} ${y + 4} Q${x + w * 0.1} ${y + 14} ${x + w / 2} ${y - 12}`} fill="none" stroke={INK} strokeWidth={SW} strokeLinecap="round" />;
    if (kind === "o") return <ellipse cx={x} cy={y + 6} rx={w * 0.22} ry={w * 0.3 * (0.5 + open)} fill="#3a0d0d" stroke={INK} strokeWidth={SW * 0.8} />;
    const h = w * 0.55 * (kind === "open" ? 0.4 + open : 0.35 + open * 0.6);
    return (
      <g>
        <path d={`M${x - w / 2} ${y} Q${x} ${y + h * 2} ${x + w / 2} ${y} Z`} fill="#3a0d0d" stroke={INK} strokeWidth={SW * 0.8} strokeLinejoin="round" />
        <path d={`M${x - w * 0.22} ${y + h * 0.95} Q${x} ${y + h * 0.6} ${x + w * 0.22} ${y + h * 0.95} Q${x} ${y + h * 1.05} ${x - w * 0.22} ${y + h * 0.95}`} fill="#e9564f" />
        <path d={`M${x - w * 0.42} ${y + 3} L${x + w * 0.42} ${y + 3} L${x + w * 0.38} ${y + h * 0.3} L${x - w * 0.38} ${y + h * 0.3} Z`} fill="#fff" />
        {tooth && <rect x={x - 5} y={y + 2} width={10} height={h * 0.32} fill="#3a0d0d" />}
      </g>
    );
  };

// soft cel shading on a shape (right/bottom shadow)
const Shade: React.FC<{ id: string; c: string }> = ({ id, c }) => (
  <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stopColor={c} />
    <stop offset="0.55" stopColor={c} />
    <stop offset="1" stopColor={c} stopOpacity={1} style={{ filter: "brightness(0.7)" }} />
  </linearGradient>
);

const darker = (hex: string, k = 0.72) => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * k), g = Math.round(((n >> 8) & 255) * k), b = Math.round((n & 255) * k);
  return `rgb(${r},${g},${b})`;
};
const Grad: React.FC<{ id: string; c: string }> = ({ id, c }) => (
  <linearGradient id={id} x1="0.2" y1="0" x2="0.9" y2="1">
    <stop offset="0" stopColor={c} /><stop offset="0.6" stopColor={c} /><stop offset="1" stopColor={darker(c)} />
  </linearGradient>
);

// ---------- body: pill torso + stick limbs ----------
const Body: React.FC<{ c: string; id: string; w?: number; h?: number; armL?: number; armR?: number; walk?: number; pads?: boolean }> =
  ({ c, id, w = 150, h = 210, armL = 30, armR = -30, walk = 0, pads }) => {
    const top = 0, cx = 0;
    const leg = (dx: number, a: number) => {
      const x2 = cx + dx + Math.sin(a) * 40, y2 = top + h + 150;
      return <g key={dx}>
        <path d={`M${cx + dx} ${top + h - 20} L${x2} ${y2}`} stroke={INK} strokeWidth={SW + 1} strokeLinecap="round" />
        {pads ? <rect x={x2 - 34} y={y2 - 110} width={68} height={120} rx={22} fill="#f2efe6" stroke={INK} strokeWidth={SW * 0.8} /> : null}
        <path d={`M${x2 - 8} ${y2} L${x2 + 34 * Math.sign(dx || 1)} ${y2 + 4}`} stroke={INK} strokeWidth={SW + 3} strokeLinecap="round" />
      </g>;
    };
    const arm = (side: 1 | -1, deg: number) => {
      const sx = cx + side * (w / 2 - 12), sy = top + 50;
      const r = (deg * Math.PI) / 180, L = 130;
      const ex = sx + side * Math.cos(r) * L, ey = sy - Math.sin(r) * L * -1;
      return <g key={side}>
        <path d={`M${sx} ${sy} L${ex} ${ey}`} stroke={INK} strokeWidth={SW + 1} strokeLinecap="round" />
        <circle cx={ex} cy={ey} r={13} fill={INK} />
      </g>;
    };
    return (
      <g>
        <defs><Grad id={id} c={c} /></defs>
        {leg(-32, walk)}{leg(32, -walk)}
        {arm(-1, armL)}{arm(1, armR)}
        <rect x={cx - w / 2} y={top} width={w} height={h} rx={w / 2} fill={`url(#${id})`} stroke={INK} strokeWidth={SW} />
        <path d={`M${cx - w / 2 + 6} ${top + h * 0.42} L${cx + w / 2 - 6} ${top + h * 0.42}`} stroke="#fff" strokeOpacity={0.85} strokeWidth={16} />
      </g>
    );
  };

// ---------- the crew ----------
export type Face = { mouth?: MouthKind; open?: number; look?: [number, number]; closed?: boolean; brow?: number };

export const FlatPucky: React.FC<{ face?: Face; armL?: number; armR?: number; walk?: number }> = ({ face = {}, armL = 40, armR = -60, walk = 0 }) => (
  <g>
    <g transform="translate(0,190)"><Body id="pk" c="#d94b3b" armL={armL} armR={armR} walk={walk} /></g>
    {/* puck head: chunky cylinder, face on the front side */}
    <path d="M-160 -70 L-160 80 A160 62 0 0 0 160 80 L160 -70" fill="#262626" stroke={INK} strokeWidth={SW} />
    <path d="M-150 30 A150 58 0 0 0 150 30" fill="none" stroke="#fff" strokeOpacity={0.08} strokeWidth={30} />
    <ellipse cx={0} cy={-70} rx={160} ry={62} fill="#3a3a3a" stroke={INK} strokeWidth={SW} />
    <ellipse cx={-50} cy={-88} rx={64} ry={14} fill="#fff" opacity={0.13} />
    {/* red headband on the rim */}
    <path d="M-160 -62 A160 62 0 0 0 160 -62 L160 -30 A160 62 0 0 1 -160 -30 Z" fill="#d94b3b" stroke={INK} strokeWidth={SW * 0.7} />
    <path d="M152 -40 Q205 -60 220 -18 M152 -36 Q196 -16 208 18" stroke="#d94b3b" strokeWidth={16} fill="none" strokeLinecap="round" />
    <Eye x={-52} y={18} r={32} look={face.look} closed={face.closed} />
    <Eye x={52} y={18} r={32} look={face.look} closed={face.closed} />
    <path d={`M-90 ${-28 - (face.brow ?? 0)} L-26 ${-20 + (face.brow ?? 0) * 0.3} M26 ${-20 + (face.brow ?? 0) * 0.3} L90 ${-28 - (face.brow ?? 0)}`} stroke="#fff" strokeWidth={10} strokeLinecap="round" />
    <Mouth x={0} y={72} w={96} kind={face.mouth ?? "grin"} open={face.open ?? 0.5} tooth />
  </g>
);

export const FlatBiscuit: React.FC<{ face?: Face; armL?: number; armR?: number }> = ({ face = {}, armL = -50, armR = -50 }) => (
  <g>
    <g transform="translate(0,190)"><Body id="bs" c="#e0a526" w={200} h={240} armL={armL} armR={armR} pads /></g>
    {/* walrus head */}
    <circle cx={0} cy={20} r={150} fill="#9a6b4a" stroke={INK} strokeWidth={SW} />
    {/* goalie mask (white plate) */}
    <path d="M-110 -60 Q0 -150 110 -60 L100 60 Q0 120 -100 60 Z" fill="#f4f1ea" stroke={INK} strokeWidth={SW} />
    <path d="M-60 -110 L-60 -20 M0 -128 L0 -30 M60 -110 L60 -20" stroke="#d9d4c6" strokeWidth={7} />
    <Eye x={-45} y={-20} r={24} look={face.look} closed={face.closed} />
    <Eye x={45} y={-20} r={24} look={face.look} closed={face.closed} />
    <path d={`M-78 ${-60 + (face.brow ?? 0)} L-18 ${-48} M18 -48 L78 ${-60 + (face.brow ?? 0)}`} stroke={INK} strokeWidth={10} strokeLinecap="round" />
    {/* muzzle + moustache + tusks */}
    <ellipse cx={0} cy={70} rx={90} ry={48} fill="#b98762" stroke={INK} strokeWidth={SW * 0.8} />
    <path d="M-30 110 L-24 175 L-10 110 M30 110 L24 175 L10 110" fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <Mouth x={0} y={86} w={58} kind={face.mouth ?? "flat"} open={face.open ?? 0.3} />
    <circle cx={0} cy={50} r={14} fill={INK} />
  </g>
);

export const FlatHelmy: React.FC<{ face?: Face; armL?: number; armR?: number }> = ({ face = {}, armL = 20, armR = 70 }) => (
  <g>
    <g transform="translate(0,170)"><Body id="hm" c="#2a9d8f" armL={armL} armR={armR} /></g>
    <path d="M-140 60 Q-150 -150 0 -150 Q150 -150 140 60 Z" fill="#2a9d8f" stroke={INK} strokeWidth={SW} />
    <rect x={-112} y={-70} width={224} height={120} rx={40} fill="#bfe9ff" stroke={INK} strokeWidth={SW} />
    <path d="M-90 -55 L-40 -55" stroke="#fff" strokeWidth={10} strokeLinecap="round" />
    <Eye x={-42} y={-20} r={24} look={face.look} closed={face.closed} glasses />
    <Eye x={42} y={-20} r={24} look={face.look} closed={face.closed} glasses />
    <Mouth x={0} y={22} w={56} kind={face.mouth ?? "smirk"} open={face.open ?? 0.4} />
  </g>
);

export const FlatZam: React.FC<{ face?: Face }> = ({ face = {} }) => (
  <g>
    <defs><Grad id="zm" c="#3b82f6" /></defs>
    <rect x={-170} y={-40} width={340} height={230} rx={50} fill="url(#zm)" stroke={INK} strokeWidth={SW} />
    <rect x={-110} y={-170} width={220} height={150} rx={36} fill="#3b82f6" stroke={INK} strokeWidth={SW} />
    <rect x={-85} y={-150} width={170} height={110} rx={24} fill="#dff3ff" stroke={INK} strokeWidth={SW * 0.8} />
    <Eye x={-36} y={-100} r={30} look={face.look ?? [0.5, 0.3]} />
    <Eye x={40} y={-104} r={24} look={face.look ?? [-0.6, 0.6]} />
    <Mouth x={0} y={80} w={120} kind={face.mouth ?? "grin"} open={face.open ?? 0.6} />
    {[-110, 110].map((x) => <circle key={x} cx={x} cy={200} r={40} fill={INK} />)}
  </g>
);

// ---------- generic crowd fan (reference-style people: round head, beanie, glasses) ----------
const HATS = ["#2f8f4e", "#e0a526", "#6b3fa0", "#d94b3b", "#3b82f6", "#f2efe6"];
const SHIRTS = ["#e07a2e", "#2f8f4e", "#e0a526", "#6b3fa0", "#f2efe6", "#7a4b2a", "#3b82f6"];
export const Fan: React.FC<{ seed: number; cheer?: number; t?: number }> = ({ seed, cheer = 0, t = 0 }) => {
  const r = (k: number) => { const x = Math.sin(seed * 91.7 + k * 13.1) * 43758.5; return x - Math.floor(x); };
  const hat = HATS[Math.floor(r(1) * HATS.length)], shirt = SHIRTS[Math.floor(r(2) * SHIRTS.length)];
  const glasses = r(3) > 0.55, beard = r(4) > 0.8, hatKind = Math.floor(r(5) * 3);
  const bob = Math.abs(Math.sin(t * 9 + seed)) * 18 * cheer;
  const happy = cheer > 0.3;
  return (
    <g transform={`translate(0,${-bob})`}>
      <defs><Grad id={`fs${seed}`} c={shirt} /></defs>
      <rect x={-70} y={95} width={140} height={190} rx={60} fill={`url(#fs${seed})`} stroke={INK} strokeWidth={SW * 0.8} />
      <circle cx={0} cy={0} r={100} fill="#fbfbf8" stroke={INK} strokeWidth={SW * 0.8} />
      {happy ? <>
        <path d="M-58 -2 Q-36 -26 -14 -2 M14 -2 Q36 -26 58 -2" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
        <Mouth x={0} y={30} w={64} kind="open" open={0.7} />
      </> : <>
        <Eye x={-34} y={-4} r={18} glasses={glasses} look={[r(6) - 0.5, 0]} />
        <Eye x={34} y={-4} r={18} glasses={glasses} look={[r(6) - 0.5, 0]} />
        <Mouth x={0} y={46} w={40} kind="o" open={0.3} />
      </>}
      {beard && <path d="M-40 60 Q0 100 40 60 Q0 76 -40 60" fill="#3a2a20" />}
      {hatKind === 0 && <path d="M-104 -20 Q-100 -118 0 -118 Q100 -118 104 -20 Z" fill={hat} stroke={INK} strokeWidth={SW * 0.8} />}
      {hatKind === 0 && <circle cx={0} cy={-124} r={20} fill="#fff" stroke={INK} strokeWidth={6} />}
      {hatKind === 1 && <path d="M-90 -50 L0 -190 L90 -50 Z" fill="#2f8f4e" stroke={INK} strokeWidth={SW * 0.8} />}
      {hatKind === 2 && <path d="M-80 -60 Q-70 -110 0 -110 Q70 -110 80 -60 Z M-130 -50 L130 -50" fill="#555" stroke={INK} strokeWidth={SW * 0.8} />}
    </g>
  );
};

export const Crowd: React.FC<{ rows?: number; cheer?: number; t?: number; scale?: number; y?: number; blur?: number }> =
  ({ rows = 3, cheer = 0, t = 0, scale = 0.8, y = 0, blur = 0 }) => (
    <svg width={1080} height={1000} viewBox="0 0 1080 1000" style={{ position: "absolute", top: y, left: 0, filter: blur ? `blur(${blur}px)` : undefined }}>
      {Array.from({ length: rows }).map((_, row) =>
        Array.from({ length: 6 }).map((__, i) => {
          const s = scale * (0.75 + row * 0.18);
          const x = (i + (row % 2) * 0.5) * 200 - 40;
          return <g key={`${row}-${i}`} transform={`translate(${x},${160 + row * 210}) scale(${s})`}><Fan seed={row * 10 + i + 1} cheer={cheer} t={t} /></g>;
        })
      )}
    </svg>
  );

// ---------- big centred word caption (reference: rounded heavy white + black outline) ----------
export const BigWord: React.FC<{ text: string; y?: number; color?: string; pop?: number }> = ({ text, y = 1260, color = "#fff", pop = 1 }) => (
  <div style={{
    position: "absolute", top: y, left: 0, width: 1080, textAlign: "center", transform: `scale(${pop})`,
    fontFamily: "'Arial Rounded MT Bold','Nunito','Arial Black',sans-serif", fontWeight: 900, fontSize: 118, letterSpacing: -2,
    color, WebkitTextStroke: "14px #000", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,0.35)",
  }}>{text}</div>
);

// ---------- boards ----------
export const Boards: React.FC<{ y: number; color?: string }> = ({ y, color = "#6b3fa0" }) => (
  <svg width={1080} height={700} viewBox="0 0 1080 700" style={{ position: "absolute", top: y, left: 0 }}>
    <rect x={-20} y={0} width={1120} height={40} fill="#2b2b33" stroke={INK} strokeWidth={8} />
    <rect x={-20} y={40} width={1120} height={420} fill={color} stroke={INK} strokeWidth={8} />
    <circle cx={260} cy={250} r={190} fill="#fff" opacity={0.95} />
    <circle cx={260} cy={250} r={150} fill="#e0a526" />
    <text x={260} y={300} textAnchor="middle" fontFamily="Arial Black" fontWeight={900} fontSize={150} fill="#fff" stroke={INK} strokeWidth={8}>Z</text>
    <rect x={-20} y={460} width={1120} height={240} fill="#eef3f7" />
  </svg>
);

// ---------- style still ----------
export const FlatStill: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#3a3d47", overflow: "hidden" }}>
      <Crowd rows={3} y={-60} blur={7} cheer={0} />
      <div style={{ position: "absolute", top: 0, left: 0, width: 1080, height: 820, background: "linear-gradient(#0000 60%, #3a3d4799)" }} />
      <div style={{ position: "absolute", top: 1180, left: 0, width: 1080, height: 740, background: "linear-gradient(#eef3f7, #cfdbe4)" }} />
      <Boards y={720} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <g transform="translate(780,1010) scale(0.95)"><FlatBiscuit face={{ mouth: "flat", look: [-0.8, 0], brow: 10 }} /></g>
        <g transform="translate(360,880) scale(1.15) rotate(-4)"><FlatPucky face={{ mouth: "open", open: 0.9, look: [0.2, -0.2], brow: 12 }} armR={-150} armL={20} /></g>
      </svg>
      {/* blurred foreground glass edge */}
      <div style={{ position: "absolute", left: -60, top: 1300, width: 260, height: 700, background: "#e9eef2", borderRadius: 30, filter: "blur(14px)", opacity: 0.85 }} />
      <BigWord text="five seconds" />
      <div style={{ position: "absolute", top: 60, left: 40, padding: "10px 22px", background: "#000a", color: "#fff", borderRadius: 14, fontFamily: "Arial Black", fontSize: 34 }}>ZAM <span style={{ color: "#ff3fb4" }}>PILOT</span></div>
      <span style={{ display: "none" }}>{f}</span>
    </AbsoluteFill>
  );
};
