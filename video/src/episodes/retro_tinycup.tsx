// 8 s retro pilot "The Tiny Cup": the ORIGINAL ZAM gang (mascots/Gang.tsx) in a 1930s rubber-hose film look.
// Fact: the original 1892 Stanley Cup bowl was only ~7 in. tall (NHL.com).
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import WORDS_RAW from "../data/retro_tinycup_words.json";
import ENV from "../data/retro_tinycup_env.json";
import { KID_FONT, RetroCtx, useKidFont } from "../heads/Heads";
import { DRAW, Mood } from "../mascots/Gang";
import { Bowl, W, clamp, ease } from "./heads_cupday";
import { FilmOverlay, RetroDefs } from "./retro_sheet";

const FPS = 60, O = 0.55; // VO offset (title card first)
const WORDS = (WORDS_RAW as W[]).map((w) => ({ ...w, start: w.start + O, end: w.end + O }));
const ENVS = ENV as Record<string, number[]>;
const seg = (id: string) => WORDS.find((w) => w.segment === id)!.start;
const wIn = (id: string, d: string) => WORDS.find((w) => w.segment === id && w.display.toLowerCase().replace(/[^a-z0-9']/g, "").startsWith(d))!.start;
const VO_END = WORDS[WORDS.length - 1].end;
const T = { tiny: seg("p_tiny"), tinyW: wIn("p_tiny", "tiny"), how: seg("z_how"), bowl: seg("b_bowl"), bowlTiny: wIn("b_bowl", "tiny"), fit: seg("p_fit"), fitW: wIn("p_fit", "fit"), irisOut: VO_END + 0.05 };
export const RETRO_TINYCUP_FRAMES = Math.round((T.irisOut + 0.95) * FPS);
const DUR = RETRO_TINYCUP_FRAMES / FPS;
const INK = "#1f1810";
const BOWL = { x: 540, y: 1330 };
const rnd = (k: number) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const CHUNKS: W[][] = (() => {
  const out: W[][] = []; let cur: W[] = [];
  WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (cur.length === 3 || /[.?!,]$/.test(w.display) || !n || n.segment !== w.segment) { out.push(cur); cur = []; } });
  return out;
})();

const Stage: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect width={1080} height={1920} fill="#e8dcc2" />
    {/* wallpaper stripes + wainscot */}
    {Array.from({ length: 14 }).map((_, i) => <rect key={i} x={i * 80} y={0} width={36} height={1080} fill="#d8caa9" />)}
    <rect x={0} y={1040} width={1080} height={60} fill="#b9a681" stroke={INK} strokeWidth={6} />
    {/* rink boards + ice */}
    <rect x={0} y={1100} width={1080} height={820} fill="#f2ead8" />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M${-40 + i * 300} ${1180 + i * 90} q160 -14 320 0`} stroke="#c9b993" strokeWidth={5} fill="none" />)}
    {/* framed pictures on the wall – one is the hidden octopus */}
    <g transform="translate(170,640) rotate(-4)"><rect x={-90} y={-110} width={180} height={220} fill="#efe4cc" stroke={INK} strokeWidth={8} />
      <g transform="translate(0,10) scale(1.1)">{[-30, -15, 0, 15, 30].map((x, i) => <path key={i} d={`M${x} 16 q${8 + Math.sin(t * 5 + i) * 6} 20 0 38`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />)}
        <ellipse cx={0} cy={0} rx={40} ry={34} fill="#cbbd9c" stroke={INK} strokeWidth={6} /><circle cx={-13} cy={-4} r={6} fill={INK} /><circle cx={13} cy={-4} r={6} fill={INK} /></g></g>
    <g transform="translate(900,600) rotate(3)"><rect x={-100} y={-80} width={200} height={160} fill="#efe4cc" stroke={INK} strokeWidth={8} />
      <text x={0} y={-10} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={44} fill={INK}>EST.</text><text x={0} y={44} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={60} fill={INK}>1892</text></g>
    {/* pedestal for the bowl */}
    <path d={`M${BOWL.x - 50} ${BOWL.y + 70} L${BOWL.x + 50} ${BOWL.y + 70} L${BOWL.x + 70} ${BOWL.y + 250} L${BOWL.x - 70} ${BOWL.y + 250} Z`} fill="#cdbd98" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <rect x={BOWL.x - 80} y={BOWL.y + 50} width={160} height={26} rx={8} fill="#b9a681" stroke={INK} strokeWidth={8} />
    <ellipse cx={BOWL.x} cy={BOWL.y + 262} rx={110} ry={20} fill={INK} opacity={0.25} />
  </g>
);

export const RetroTinyCup: React.FC = () => {
  useKidFont();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const tq = Math.floor(t * 12) / 12; // animate "on twos" like a 1930s cartoon
  const fq = Math.round(tq * FPS);
  const ffr = Math.floor(t * 12); // film frame index (jitter / flicker)
  const cur = WORDS.find((w) => t >= w.start - 0.04 && t <= w.end + 0.12);
  const spk = cur ? cur.segment[0] : null;
  const env = (k: string) => ENVS[k]?.[Math.max(0, fq - Math.round(O * FPS))] ?? 0;

  // character placements
  const pIn = ease((tq - 0.45) / 0.35, 2);
  const zIn = ease((tq - (T.how - 0.45)) / 0.4, 1.6);
  const jump = clamp((tq - (T.fit + 0.05)) / 0.35);
  const stuck = tq >= T.fit + 0.4;
  const pBase = { x: interpolate(pIn, [0, 1], [-260, 270]), y: 1240 };
  const pJ = { x: pBase.x + (BOWL.x - pBase.x) * jump, y: pBase.y + (BOWL.y - 120 - pBase.y) * jump - Math.sin(jump * Math.PI) * 420 };
  const P = stuck ? { x: BOWL.x, y: BOWL.y - 60 } : pJ;
  const Z = { x: interpolate(zIn, [0, 1], [1360, 820]), y: 1270 };
  const B = { x: 830, y: 930 };

  // camera (also on twos)
  const shots: { from: number; x: number; y: number; z: number }[] = [
    { from: 0, x: 540, y: 1120, z: 1.0 },
    { from: T.tiny + 0.15, x: 420, y: 1200, z: 1.25 },
    { from: T.how - 0.1, x: 700, y: 1220, z: 1.3 },
    { from: T.bowl - 0.05, x: B.x - 30, y: B.y + 30, z: 1.75 },
    { from: T.bowlTiny + 0.05, x: BOWL.x + 40, y: BOWL.y - 20, z: 1.9 },
    { from: T.fit - 0.1, x: 480, y: 1180, z: 1.15 },
    { from: T.fitW + 0.25, x: BOWL.x + 60, y: BOWL.y - 80, z: 1.6 },
  ];
  const S = shots.reduce((s, x) => (tq >= x.from ? x : s), shots[0]);
  const jx = (rnd(ffr) - 0.5) * 6, jy = (rnd(ffr + 99) - 0.5) * 8; // gate weave
  const cz = S.z, cx = Math.min(Math.max(S.x, 540 / cz), 1080 - 540 / cz), cy = Math.min(Math.max(S.y, 960 / cz), 1920 - 960 / cz);
  const cam = `translate(${540 - cx * cz + jx}, ${960 - cy * cz + jy}) scale(${cz})`;

  const draw = (who: "pucky" | "zam" | "biscuit", x: number, y: number, s: number, mood: Mood, opts: { rot?: number; sx?: number; hop?: number; open?: number; look?: number } = {}) => {
    const D = DRAW[who];
    const talk = spk === who[0];
    const open = opts.open ?? (talk ? env(who[0]) : 0);
    const bounce = talk ? Math.abs(Math.sin(tq * 14)) * 18 : Math.abs(Math.sin(tq * 5 + x)) * 6;
    const sq = talk ? open * 0.08 : 0;
    const arm = talk ? Math.sin(tq * 16) * 26 : Math.sin(tq * 4 + x) * 8;
    return <g transform={`translate(${x},${y - bounce - (opts.hop ?? 0)}) rotate(${opts.rot ?? 0}) scale(${s * (opts.sx ?? 1) * (1 + sq)},${s * (1 - sq)})`}>
      <ellipse cx={0} cy={150} rx={120} ry={14} fill={INK} opacity={0.3} />
      <D p={{ open, blink: (ffr + x) % 37 === 0, look: opts.look ?? 0, arm, mood, t: tq }} />
    </g>;
  };

  const pMood: Mood = tq < T.how ? "talk" : tq < T.bowlTiny ? "proud" : tq < T.fit ? "shock" : stuck ? "laugh" : "determined";
  const zMood: Mood = tq < T.bowl ? "wow" : tq < T.fitW + 0.3 ? "talk" : "laugh";
  const bMood: Mood = stuck ? "smug" : "tired";
  const tape = tq >= T.bowlTiny ? ease((tq - T.bowlTiny) / 0.25, 1.4) : 0;
  const iris = tq < 0.35 ? interpolate(tq, [0, 0.35], [0, 1400]) : tq < T.irisOut ? 1400 : interpolate(tq, [T.irisOut, T.irisOut + 0.5], [1400, 170], { extrapolateRight: "clamp" });
  const irisC = tq >= T.irisOut ? { x: 540 + (BOWL.x - cx) * cz, y: 960 + (BOWL.y - 40 - cy) * cz } : { x: 540, y: 960 };
  const title = tq < 0.75;
  const flick = 0.06 + rnd(ffr * 3) * 0.08;
  const chunk = CHUNKS.find((c, k) => t >= c[0].start - 0.04 && t < (CHUNKS[k + 1]?.[0].start ?? 99) - 0.04 && t <= c[c.length - 1].end + 0.4);

  return (
    <AbsoluteFill style={{ background: "#0b0805", overflow: "hidden" }}>
      <Sequence from={Math.round(O * FPS)}><Audio src={staticFile("ep/retro_tinycup.mp3")} /></Sequence>
      <Audio src={staticFile("music_retro.mp3")} volume={0.16} />
      <Audio src={staticFile("sfx/film_crackle.wav")} volume={0.35} />
      <Sequence from={Math.round(0.5 * FPS)} durationInFrames={40}><Audio src={staticFile("sfx/boing.wav")} volume={0.35} /></Sequence>
      <Sequence from={Math.round((T.bowlTiny + 0.02) * FPS)} durationInFrames={40}><Audio src={staticFile("pop.wav")} volume={0.45} /></Sequence>
      <Sequence from={Math.round((T.fit + 0.05) * FPS)} durationInFrames={40}><Audio src={staticFile("sfx/boing.wav")} volume={0.45} /></Sequence>
      <Sequence from={Math.round((T.fitW + 0.35) * FPS)} durationInFrames={40}><Audio src={staticFile("sfx/honk.wav")} volume={0.4} /></Sequence>

      <RetroCtx.Provider value={true}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <RetroDefs />
          <g transform={cam}>
            <g filter="url(#retroInk)">
              <Stage t={tq} />
              {draw("biscuit", B.x, B.y, 1.05, bMood, { look: -10 })}
              {/* bowl (Pucky drops in behind the front lip) */}
              {stuck && draw("pucky", BOWL.x, BOWL.y - 22, 0.5, "sweat", { sx: 0.85, open: 0, hop: Math.abs(Math.sin(tq * 10)) * 8 })}
              <g transform={`translate(${BOWL.x},${BOWL.y + (stuck ? Math.sin(tq * 20) * 4 : 0)}) scale(0.55)`}><Bowl k={1} silver /></g>
              {tq > T.tiny && tq < T.how && <path d={`M${BOWL.x - 90} ${BOWL.y - 50} l-26 -26 M${BOWL.x + 90} ${BOWL.y - 50} l26 -26 M${BOWL.x} ${BOWL.y - 80} l0 -36`} stroke={INK} strokeWidth={8} strokeLinecap="round" />}
              {tape > 0 && <g transform={`translate(${BOWL.x + 90},${BOWL.y + 50})`}>
                <rect x={-12} y={-110 * tape} width={46} height={110 * tape} fill="#efe1b8" stroke={INK} strokeWidth={6} />
                {Array.from({ length: 5 }).map((_, i) => i / 5 < tape ? <path key={i} d={`M-12 ${-i * 22} h${i % 2 ? 14 : 24}`} stroke={INK} strokeWidth={4} /> : null)}
                <rect x={-30} y={-6} width={80} height={46} rx={10} fill="#bfae8a" stroke={INK} strokeWidth={6} />
                <text x={-330} y={-50 * tape} fontFamily={KID_FONT} fontWeight={700} fontSize={64} fill={INK} opacity={tape}>7 in.</text>
              </g>}
              {!stuck && draw("pucky", P.x, P.y, 1.0, pMood, { rot: jump > 0 ? jump * 160 : 0, look: 12 })}
              {draw("zam", Z.x, Z.y, 1.0, zMood, { look: -12 })}
              {stuck && tq > T.fitW + 0.35 && tq < T.fitW + 0.8 && <text x={Z.x - 150} y={Z.y - 220} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={80} fill={INK} transform={`rotate(-8 ${Z.x} ${Z.y - 220})`}>HONK!</text>}
              {tq > T.fit + 0.38 && tq < T.fit + 0.8 && <text x={BOWL.x} y={BOWL.y - 330} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={110} fill={INK}>SQUISH!</text>}
            </g>
          </g>
        </svg>
      </RetroCtx.Provider>

      {/* intertitle caption */}
      {!title && chunk && tq < T.irisOut && <div style={{ position: "absolute", top: 1530, left: 60, right: 170, textAlign: "center" }}>
        <span style={{ display: "inline-block", padding: "10px 28px", background: "#1a130b", border: "5px solid #efe4cc", borderRadius: 16, fontFamily: KID_FONT, fontWeight: 700, fontSize: 70, color: "#efe4cc", letterSpacing: 2 }}>
          {chunk.map((w) => w.display.replace(/^…/, "")).join(" ").toUpperCase()}</span></div>}

      {/* title card */}
      {title && <div style={{ position: "absolute", inset: 0, background: "radial-gradient(#efe4cc, #b9a681)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: KID_FONT, fontWeight: 700, color: INK }}>
        <div style={{ border: `10px double ${INK}`, borderRadius: 40, padding: "40px 40px", margin: "0 60px", textAlign: "center" }}>
          <div style={{ fontSize: 70, letterSpacing: 6 }}>ZAM in</div>
          <div style={{ fontSize: 104, lineHeight: 1.05 }}>"THE TINY CUP"</div>
          <div style={{ fontSize: 60, marginTop: 20, letterSpacing: 10 }}>· 1892 ·</div>
        </div></div>}

      <FilmOverlay seed={ffr} />
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: flick }} />
      {/* iris */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs><mask id="irisM"><rect width={1080} height={1920} fill="#fff" /><circle cx={irisC.x} cy={irisC.y} r={iris} fill="#000" /></mask></defs>
        <rect width={1080} height={1920} fill="#0b0805" mask="url(#irisM)" />
      </svg>
      {/* THE END */}
      {tq > T.irisOut + 0.4 && <div style={{ position: "absolute", top: 1450, width: 1080, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700, color: "#efe4cc", fontSize: 120, letterSpacing: 8, transform: `scale(${ease((tq - T.irisOut - 0.4) / 0.2, 2)})` }}>
        <span style={{ borderTop: "6px solid #efe4cc", borderBottom: "6px solid #efe4cc", padding: "0 30px" }}>THE END</span></div>}

      {/* watermark */}
      <div style={{ position: "absolute", top: 60, left: 50, padding: "6px 16px", border: "4px solid #efe4cc", borderRadius: 12, fontFamily: KID_FONT, fontWeight: 700, fontSize: 30, color: "#efe4cc", background: "#1a130bcc", letterSpacing: 2 }}>ZAM · THE TINY CUP</div>
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: interpolate(t, [DUR - 0.15, DUR], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
    </AbsoluteFill>
  );
};
