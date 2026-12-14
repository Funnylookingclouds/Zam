// ZAM Football crew – same head-only "ZAM Heads" style (big shiny eyes, thick INK outline, candy colours).
// Every head is drawn around (0,0), radius ≈ 160–180, props: t, talk, mood, look, blink, big.
// No real brands: generic boot (lightning stripe), generic glove, plain whistle, generic fan colours.
import React from "react";
import { AbsoluteFill } from "remotion";
import { INK, KEye, Brows, KMouth, BallG, Cheeks, Shine, shade, HeadP, Mood, KID_FONT, useKidFont, PuckyHead, BiscuitHead, LitDefs, Bouncer } from "./Heads";

const SW = 10;

// pentagon helper (football patches)
const pent = (cx: number, cy: number, r: number, rot = 0) =>
  Array.from({ length: 5 }, (_, i) => { const a = -Math.PI / 2 + rot + (i * 2 * Math.PI) / 5; return `${cx + Math.cos(a) * r},${cy + Math.sin(a) * r}`; }).join(" ");

// BOLLEY – the ball. Classic black/white patch ball, little plaster on the forehead, always being kicked around.
export const BolleyHead: React.FC<HeadP & { spin?: number; paint?: number }> = ({ t = 0, talk = 0, mood = "happy", look, blink, big = 1, spin = 0, paint = 0 }) => {
  // patch ring rotates around the face when the ball spins (spin = radians)
  const ring = [0, 1, 2, 3, 4].map((i) => { const a = -Math.PI / 2 + spin + (i * 2 * Math.PI) / 5; return [Math.cos(a) * 150, Math.sin(a) * 150, a] as const; });
  return (
    <g>
      <defs>
        <radialGradient id="boH" cx="0.36" cy="0.3" r="0.85"><stop offset="0" stopColor="#ffffff" /><stop offset="0.55" stopColor="#eef1f6" /><stop offset="1" stopColor="#b9c0cf" /></radialGradient>
        <clipPath id="boC"><circle cx={0} cy={0} r={168} /></clipPath>
      </defs>
      <circle cx={0} cy={0} r={168} fill="url(#boH)" />
      <g clipPath="url(#boC)">
        {/* seams from centre patch to ring patches */}
        {ring.map(([x, y], i) => <path key={"s" + i} d={`M${x * 0.45} ${y * 0.45} L${x * 0.82} ${y * 0.82}`} stroke="#9aa3b5" strokeWidth={4} />)}
        {/* top patch sits on the forehead, the face is drawn on the white area below */}
        <polygon points={pent(0, -118, 44, 0)} fill="#2b2e3f" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {ring.map(([x, y, a], i) => <polygon key={i} points={pent(x * 1.08, y * 1.08, 46, a + Math.PI / 2)} fill="#2b2e3f" stroke={INK} strokeWidth={5} strokeLinejoin="round" opacity={Math.abs(Math.sin(a)) > 0.9 && Math.sin(a) < 0 ? 0 : 1} />)}
        {paint > 0 && <g opacity={paint * 0.92}><rect x={-170} y={-170} width={170} height={340} fill="#18b7a8" /><rect x={0} y={-170} width={170} height={340} fill="#ff8a1f" />
          {[[-120, 90], [110, -120], [60, 130]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={26} fill={i % 2 ? "#18b7a8" : "#ff8a1f"} />)}</g>}
      </g>
      <circle cx={0} cy={0} r={168} fill="none" stroke={INK} strokeWidth={SW} />
      <Shine x={-70} y={-96} rx={46} ry={20} />
      {/* plaster */}
      <g transform="rotate(-24 78 -70)"><rect x={46} y={-84} width={66} height={26} rx={10} fill="#ffc9a8" stroke={INK} strokeWidth={5} /><rect x={70} y={-80} width={18} height={18} rx={3} fill="#f2a882" /></g>
      <Cheeks x={0} y={58} gap={98} o={0.45} />
      <KEye x={-54} y={-8} r={40} mood={mood} look={look} blink={blink} side={-1} t={t} iris="#18a058" />
      <KEye x={54} y={-8} r={40} mood={mood} look={look} blink={blink} side={1} t={t} iris="#18a058" />
      <Brows x={0} y={-60} gap={58} mood={mood} t={t} />
      <KMouth x={0} y={84 - (big - 1) * 26} w={96 * big} mood={mood} talk={talk} t={t} />
    </g>
  );
};

// KICKY – the football boot. Neon-orange boot head, white laces on top tied into a bow "quiff",
// lightning-bolt stripe (no brand marks), stud row as a little skirt at the bottom. Show-off.
export const KickyHead: React.FC<HeadP> = ({ t = 0, talk = 0, mood = "smug", look, blink, big = 1 }) => {
  const bow = Math.sin(t * 9) * 8;
  return (
    <g>
      <defs><linearGradient id="kiB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffb347" /><stop offset="0.45" stopColor="#ff7a1a" /><stop offset="1" stopColor="#c94a00" /></linearGradient></defs>
      {/* studs */}
      {[-120, -60, 0, 60, 120].map((x) => <path key={x} d={`M${x - 18} 150 L${x - 12} 186 L${x + 12} 186 L${x + 18} 150 Z`} fill="#e8e8ee" stroke={INK} strokeWidth={6} strokeLinejoin="round" />)}
      {/* body */}
      <path d="M-165 -60 Q-170 -170 -40 -172 L60 -172 Q170 -168 172 -40 L172 100 Q172 158 110 158 L-110 158 Q-170 158 -168 100 Z" fill="url(#kiB)" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      {/* sole */}
      <path d="M-160 120 Q0 140 160 120 L160 128 Q160 158 110 158 L-110 158 Q-160 158 -160 128 Z" fill="#2b2e3f" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {/* lightning stripe */}
      <path d="M118 -120 L80 -30 L118 -36 L84 70" stroke="#fff35c" strokeWidth={14} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      {/* laces across the top */}
      <rect x={-92} y={-176} width={184} height={70} rx={24} fill="#fff4e6" stroke={INK} strokeWidth={7} />
      {[-62, -20, 22, 64].map((x) => <path key={x} d={`M${x - 16} -164 L${x + 16} -122 M${x + 16} -164 L${x - 16} -122`} stroke="#d0c4b4" strokeWidth={7} strokeLinecap="round" />)}
      {/* bow quiff */}
      <g transform={`translate(0,-180) rotate(${bow})`}>
        <path d="M0 0 Q-58 -58 -70 -14 Q-60 18 0 0 Z M0 0 Q58 -58 70 -14 Q60 18 0 0 Z" fill="#ffffff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M-4 2 Q-30 40 -44 60 M4 2 Q24 42 30 64" stroke="#ffffff" strokeWidth={10} fill="none" strokeLinecap="round" />
        <circle cx={0} cy={0} r={12} fill="#fff" stroke={INK} strokeWidth={5} />
      </g>
      <Shine x={-96} y={-74} rx={36} ry={14} />
      <Cheeks x={-6} y={56} gap={100} o={0.4} />
      <KEye x={-58} y={-28} r={36} mood={mood} look={look} blink={blink} side={-1} t={t} iris="#2b6cff" />
      <KEye x={44} y={-28} r={36} mood={mood} look={look} blink={blink} side={1} t={t} iris="#2b6cff" />
      <Brows x={-7} y={-74} gap={52} mood={mood} t={t} />
      <KMouth x={-8} y={74 - (big - 1) * 26} w={100 * big} mood={mood} talk={talk} t={t} />
    </g>
  );
};

// GLOVEY – goalkeeper glove. Lime palm-head, four chunky fingers as spiky hair, thumb on the side,
// wrist strap at the bottom. Nervous perfectionist; fingers wiggle when nervous.
export const GloveyHead: React.FC<HeadP & { col?: string; pants?: number }> = ({ t = 0, talk = 0, mood = "shock", look, blink, big = 1, col = "#9be22d", pants = 0 }) => {
  const nerv = mood === "shock" || mood === "sad" ? 1 : 0.35;
  const fingers = [-114, -40, 34, 108];
  return (
    <g>
      <defs><BallG id="glH" c={col} /><BallG id="glF" c={shade(col, 0.9)} /><linearGradient id="glW" x1="0" x2="1"><stop offset="0" stopColor="#1f2a44" /><stop offset="0.4" stopColor="#36507a" /><stop offset="1" stopColor="#18213a" /></linearGradient></defs>
      {fingers.map((x, i) => {
        const w = Math.sin(t * 14 + i * 1.3) * 6 * nerv, h = i === 1 || i === 2 ? 250 : 222;
        return <g key={x} transform={`rotate(${w} ${x + 36} -100)`}>
          <rect x={x} y={-h} width={72} height={h - 40} rx={36} fill="url(#glF)" stroke={INK} strokeWidth={SW * 0.85} />
          <path d={`M${x + 14} ${-h + 50} L${x + 58} ${-h + 50}`} stroke="#5d9c10" strokeWidth={6} strokeLinecap="round" />
          <ellipse cx={x + 24} cy={-h + 28} rx={10} ry={16} fill="#fff" opacity={0.35} />
        </g>;
      })}
      {/* thumb */}
      <g transform={`rotate(${-18 + Math.sin(t * 6) * 4 * nerv} -150 40)`}><rect x={-232} y={-14} width={110} height={70} rx={35} fill="url(#glF)" stroke={INK} strokeWidth={SW * 0.85} /></g>
      {/* grey jogging bottoms worn as a hat */}
      {pants > 0 && <g opacity={pants}>
        <path d={`M-150 -230 Q-250 -150 ${-262 + Math.sin(t * 5) * 6} 40 L-196 52 Q-190 -120 -96 -200 Z`} fill="#a3a8b4" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <path d={`M150 -230 Q250 -150 ${262 + Math.sin(t * 5 + 1) * 6} 40 L196 52 Q190 -120 96 -200 Z`} fill="#a3a8b4" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <path d="M-170 -270 Q0 -300 170 -270 L160 -200 Q0 -226 -160 -200 Z" fill="#b8bdc8" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <path d="M-150 -246 Q0 -270 150 -246" stroke="#8a8f9c" strokeWidth={6} fill="none" strokeDasharray="10 10" />
        <path d="M-20 -214 q-10 40 -26 60 M20 -214 q10 40 26 60" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
      </g>}
      {/* palm */}
      <path d="M-160 -110 Q-160 -150 -110 -150 L120 -150 Q165 -150 165 -100 L165 90 Q165 140 115 140 L-115 140 Q-160 140 -160 90 Z" fill="url(#glH)" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M-120 -128 Q0 -146 120 -128" stroke="#ffffff" strokeOpacity={0.45} strokeWidth={8} fill="none" strokeLinecap="round" />
      {/* wrist strap */}
      <rect x={-170} y={118} width={340} height={62} rx={22} fill="url(#glW)" stroke={INK} strokeWidth={SW * 0.85} />
      <rect x={60} y={126} width={92} height={46} rx={12} fill="#ff3d7f" stroke={INK} strokeWidth={5} />
      <Cheeks x={0} y={52} gap={100} o={0.45} />
      <KEye x={-52} y={-20} r={36} mood={mood} look={look} blink={blink} side={-1} t={t} iris="#7a3cff" />
      <KEye x={52} y={-20} r={36} mood={mood} look={look} blink={blink} side={1} t={t} iris="#7a3cff" />
      <Brows x={0} y={-72} gap={54} mood={mood} t={t} />
      {(mood === "shock" || mood === "sad") && <path d={`M128 ${-80 + ((t * 60) % 40)} q8 14 0 20 q-8 -6 0 -20 Z`} fill="#7fd3ff" stroke={INK} strokeWidth={3} />}
      <KMouth x={0} y={76 - (big - 1) * 26} w={84 * big} mood={mood} talk={talk} t={t} />
    </g>
  );
};

// REFFY – the referee whistle. Shiny silver whistle body with mouthpiece, black cap peak,
// a yellow and a red card stuck on as ears, lanyard. Strict but fair.
export const ReffyHead: React.FC<HeadP & { card?: "none" | "yellow" | "red" }> = ({ t = 0, talk = 0, mood = "angry", look, blink, big = 1, card = "none" }) => {
  const up = (c: string) => card === c ? -60 : 0;
  return (
    <g>
      <defs><radialGradient id="reB" cx="0.35" cy="0.3" r="0.85"><stop offset="0" stopColor="#ffffff" /><stop offset="0.35" stopColor="#d7dde8" /><stop offset="0.75" stopColor="#9aa4b8" /><stop offset="1" stopColor="#6b7388" /></radialGradient>
        <linearGradient id="reM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e9edf4" /><stop offset="1" stopColor="#8d96aa" /></linearGradient></defs>
      {/* cards as ears */}
      <g transform={`translate(0,${up("yellow")}) rotate(-14 -170 -40)`}><rect x={-222} y={-110} width={74} height={104} rx={10} fill="#ffd23f" stroke={INK} strokeWidth={7} /></g>
      <g transform={`translate(0,${up("red")}) rotate(14 170 -40)`}><rect x={148} y={-110} width={74} height={104} rx={10} fill="#ff3b3b" stroke={INK} strokeWidth={7} /></g>
      {/* lanyard */}
      <path d="M-120 140 Q0 230 120 140" stroke="#2b2e3f" strokeWidth={12} fill="none" />
      {/* mouthpiece (top) */}
      <path d="M-50 -150 L-44 -230 Q0 -244 44 -230 L50 -150 Z" fill="url(#reM)" stroke={INK} strokeWidth={SW * 0.85} strokeLinejoin="round" />
      <rect x={-46} y={-238} width={92} height={22} rx={10} fill="#2b2e3f" stroke={INK} strokeWidth={6} />
      {/* body */}
      <circle cx={0} cy={0} r={165} fill="url(#reB)" stroke={INK} strokeWidth={SW} />
      {/* black referee cap peak */}
      <path d="M-150 -60 Q-150 -168 0 -168 Q150 -168 150 -60 Q0 -96 -150 -60 Z" fill="#1d1f2b" stroke={INK} strokeWidth={SW * 0.85} strokeLinejoin="round" />
      <path d="M-160 -58 Q0 -100 160 -58 Q120 -36 0 -50 Q-120 -36 -160 -58 Z" fill="#2b2e3f" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M-90 -140 Q-40 -156 10 -150" stroke="#fff" strokeOpacity={0.35} strokeWidth={8} fill="none" strokeLinecap="round" />
      {/* whistle hole */}
      <ellipse cx={134} cy={100} rx={16} ry={11} fill="#2b2e3f" stroke={INK} strokeWidth={5} />
      <Shine x={-80} y={20} rx={22} ry={46} rot={10} />
      <Cheeks x={0} y={60} gap={92} o={0.3} />
      <KEye x={-52} y={4} r={32} mood={mood} look={look} blink={blink} side={-1} t={t} iris="#2a2a2a" />
      <KEye x={52} y={4} r={32} mood={mood} look={look} blink={blink} side={1} t={t} iris="#2a2a2a" />
      <Brows x={0} y={-42} gap={54} mood={mood} t={t} w={56} />
      <KMouth x={-10} y={88 - (big - 1) * 26} w={72 * big} mood={mood} talk={talk} t={t} />
    </g>
  );
};

// CRAZIE – the super-fan. Face paint in two made-up fan colours (teal | orange, no real team),
// giant jester-style foam hat with bells, wild hair tufts, striped scarf, always shouting.
export const CrazieHead: React.FC<HeadP> = ({ t = 0, talk = 0, mood = "laugh", look, blink, big = 1 }) => {
  const jig = Math.sin(t * 10) * 10;
  return (
    <g>
      <defs><BallG id="crF" c="#ffd9b8" />
        <clipPath id="crC"><circle cx={0} cy={10} r={160} /></clipPath></defs>
      {/* hat flaps with bells */}
      <path d={`M-40 -150 Q-150 -260 ${-230 + jig} ${-170 + jig}`} stroke={INK} strokeWidth={64} fill="none" strokeLinecap="round" />
      <path d={`M-40 -150 Q-150 -260 ${-230 + jig} ${-170 + jig}`} stroke="#18b7a8" strokeWidth={48} fill="none" strokeLinecap="round" />
      <path d={`M40 -150 Q150 -260 ${230 - jig} ${-170 - jig}`} stroke={INK} strokeWidth={64} fill="none" strokeLinecap="round" />
      <path d={`M40 -150 Q150 -260 ${230 - jig} ${-170 - jig}`} stroke="#ff8a1f" strokeWidth={48} fill="none" strokeLinecap="round" />
      <circle cx={-232 + jig} cy={-168 + jig} r={24} fill="#ffd23f" stroke={INK} strokeWidth={6} />
      <circle cx={232 - jig} cy={-168 - jig} r={24} fill="#ffd23f" stroke={INK} strokeWidth={6} />
      {/* head */}
      <circle cx={0} cy={10} r={160} fill="url(#crF)" stroke={INK} strokeWidth={SW} />
      {/* face paint halves */}
      <g clipPath="url(#crC)" opacity={0.85}>
        <rect x={-170} y={-160} width={170} height={340} fill="#18b7a8" />
        <rect x={0} y={-160} width={170} height={340} fill="#ff8a1f" />
        <circle cx={0} cy={150} r={120} fill="url(#crF)" />
      </g>
      <circle cx={0} cy={10} r={160} fill="none" stroke={INK} strokeWidth={SW} />
      {/* hat band */}
      <path d="M-150 -70 Q0 -150 150 -70 L140 -110 Q0 -190 -140 -110 Z" fill="#ffffff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      {[-90, -30, 30, 90].map((x, i) => <circle key={x} cx={x} cy={-118 - (i === 1 || i === 2 ? 22 : 0)} r={10} fill={i % 2 ? "#ff8a1f" : "#18b7a8"} />)}
      {/* wild hair tufts */}
      <path d="M-150 -50 l-36 -6 l22 22 l-30 6 l40 14 M150 -50 l36 -6 l-22 22 l30 6 l-40 14" stroke="#7a4a1e" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <KEye x={-56} y={-6} r={36} mood={mood} look={look} blink={blink} side={-1} t={t} iris="#2b6cff" />
      <KEye x={56} y={-6} r={36} mood={mood} look={look} blink={blink} side={1} t={t} iris="#2b6cff" />
      <Brows x={0} y={-54} gap={58} mood={mood} t={t} />
      <KMouth x={0} y={92 - (big - 1) * 26} w={110 * big} mood={mood} talk={talk} t={t} />
      {/* striped scarf */}
      <path d="M-150 132 Q0 200 150 132 L156 178 Q0 250 -156 178 Z" fill="#18b7a8" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      {[-110, -40, 30, 100].map((x) => <path key={x} d={`M${x} ${150 + Math.abs(x) * 0.0} l22 6 l-6 50 l-22 -6 Z`} fill="#ff8a1f" />)}
      <path d={`M100 186 L${118 + jig * 0.5} 270 L${150 + jig * 0.5} 262 L134 178 Z`} fill="#ff8a1f" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d={`M${116 + jig * 0.5} 270 l-4 18 M${128 + jig * 0.5} 268 l0 18 M${142 + jig * 0.5} 264 l4 18`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
    </g>
  );
};

export const FOOTBALL_HEADS = { bolley: BolleyHead, kicky: KickyHead, glovey: GloveyHead, reffy: ReffyHead, crazie: CrazieHead };
export type FWho = keyof typeof FOOTBALL_HEADS;
const FNAMES: Record<FWho, [string, string, string]> = {
  bolley: ["BOLLEY", "the ball", "#18a058"],
  kicky: ["KICKY", "the boot", "#ff7a1a"],
  glovey: ["GLOVEY", "the keeper glove", "#8bd31f"],
  reffy: ["REFFY", "the ref whistle", "#ffd23f"],
  crazie: ["CRAZIE", "the super-fan", "#18b7a8"],
};

// Pitch background ---------------------------------------------------------------
const Pitch: React.FC = () => (
  <>
    <defs>
      <radialGradient id="ptV" cx="0.5" cy="0.45" r="0.75"><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.55} /></radialGradient>
      <linearGradient id="ptSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0d1b4a" /><stop offset="1" stopColor="#2a3f8f" /></linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#ptSky)" />
    {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={0} y={520 + i * 120} width={1080} height={120} fill={i % 2 ? "#2f9e44" : "#37b24d"} />)}
    <g stroke="#ffffff" strokeOpacity={0.55} strokeWidth={8} fill="none"><path d="M0 1230 L1080 1230" /><circle cx={540} cy={1230} r={190} /></g>
    {Array.from({ length: 9 }).map((_, i) => <circle key={i} cx={60 + i * 120} cy={460} r={30} fill="#fff6c8" opacity={0.25} />)}
    <rect width={1080} height={1920} fill="url(#ptV)" />
  </>
);

const Label: React.FC<{ x: number; y: number; who: FWho; s?: number }> = ({ x, y, who, s = 1 }) => {
  const [n, d, c] = FNAMES[who];
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} fontFamily={KID_FONT} fontWeight={700} textAnchor="middle">
      <text y={0} fontSize={54} fill="#fff" stroke={INK} strokeWidth={12} paintOrder="stroke">{n}</text>
      <text y={42} fontSize={30} fill={c} stroke={INK} strokeWidth={8} paintOrder="stroke">{d}</text>
    </g>
  );
};

// Sheet 1: line-up (the five new heads + Pucky & Biscuit crossover) ---------------
export const FootballLineup: React.FC = () => {
  useKidFont();
  const H = FOOTBALL_HEADS;
  const lead: [FWho, number, number, Mood][] = [["bolley", 540, 560, "happy"], ["kicky", 210, 640, "smug"], ["glovey", 870, 640, "shock"], ["reffy", 290, 1110, "angry"], ["crazie", 790, 1120, "laugh"]];
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <Pitch />
        <defs>{lead.map(([w]) => <LitDefs key={w} id={"lit-" + w} rim={FNAMES[w][2]} />)}<LitDefs id="lit-pucky" rim="#ff5a5f" lead={false} /><LitDefs id="lit-biscuit" rim="#ffd23f" lead={false} /></defs>
        <text x={540} y={170} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={92} fill="#ffd23f" stroke={INK} strokeWidth={18} paintOrder="stroke">ZAM FOOTBALL CREW</text>
        <text x={540} y={240} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={40} fill="#fff" stroke={INK} strokeWidth={10} paintOrder="stroke">new heads · reference sheet</text>
        {lead.map(([w, x, y, m], i) => {
          const C = H[w] as React.FC<HeadP>;
          return <g key={w}>
            <Bouncer x={x} y={y} s={w === "bolley" ? 0.95 : 0.78} t={1.2 + i} shadowO={0.6} shadowC="#05020f" shadowY={215}><g filter={`url(#lit-${w})`}><C t={1.2 + i} mood={m} talk={0} /></g></Bouncer>
            <Label x={x} y={y + (w === "bolley" ? 250 : 220)} who={w} s={w === "bolley" ? 1 : 0.85} />
          </g>;
        })}
        {/* crossover row */}
        <text x={540} y={1440} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={40} fill="#fff" stroke={INK} strokeWidth={10} paintOrder="stroke" dy={40}>+ guest stars from ZAM hockey</text>
        <Bouncer x={380} y={1640} s={0.55} t={2} shadowO={0.6} shadowC="#05020f"><g filter="url(#lit-pucky)"><PuckyHead t={2} mood="star" /></g></Bouncer>
        <Bouncer x={700} y={1640} s={0.55} t={3} shadowO={0.6} shadowC="#05020f"><g filter="url(#lit-biscuit)"><BiscuitHead t={3} mood="bored" /></g></Bouncer>
        <text x={380} y={1820} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={40} fill="#fff" stroke={INK} strokeWidth={10} paintOrder="stroke">PUCKY</text>
        <text x={700} y={1820} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={40} fill="#fff" stroke={INK} strokeWidth={10} paintOrder="stroke">BISCUIT</text>
      </svg>
    </AbsoluteFill>
  );
};

// Sheet 2: expressions (5 heads × 4 moods) -------------------------------------------
export const FootballExpressions: React.FC = () => {
  useKidFont();
  const moods: Mood[] = ["happy", "shock", "angry", "love"];
  const who: FWho[] = ["bolley", "kicky", "glovey", "reffy", "crazie"];
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <Pitch />
        <text x={540} y={130} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={64} fill="#ffd23f" stroke={INK} strokeWidth={14} paintOrder="stroke">EXPRESSIONS</text>
        {moods.map((m, c) => <text key={m} x={270 + c * 215} y={215} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={32} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke">{m.toUpperCase()}</text>)}
        {who.map((w, r) => {
          const C = FOOTBALL_HEADS[w] as React.FC<HeadP>;
          return <g key={w}>
            <text x={70} y={370 + r * 330} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={30} fill={FNAMES[w][2]} stroke={INK} strokeWidth={8} paintOrder="stroke" transform={`rotate(-90 70 ${370 + r * 330})`}>{FNAMES[w][0]}</text>
            {moods.map((m, c) => <g key={m} transform={`translate(${270 + c * 215},${370 + r * 330}) scale(0.5)`}><C t={1.3 + c} mood={m} talk={m === "happy" ? 0.5 : m === "angry" ? 0.6 : 0} /></g>)}
          </g>;
        })}
      </svg>
    </AbsoluteFill>
  );
};
