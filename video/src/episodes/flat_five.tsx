// ZAM Flat pilot – "Five Seconds" (≈11.7 s). Fact: the fastest goal from the start of an NHL game is 5 s,
// shared by four players (Phillips 1926, Smail 1981, Trottier 1984, Mogilny 1991).
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import WORDS_RAW from "../data/flat_five_words.json";
import { ArenaBack, BigWord, Boards, CrowdMood, FlatBiscuit, FlatHelmy, FlatPucky, FlatZam, Glass, Grade, Ice, OnIce } from "../flat/Flat";
import { Watermark } from "../zam/Arena2";

type W = { word: string; display: string; start: number; end: number; segment: string; keyword: boolean };
const WORDS = WORDS_RAW as W[];
export const FLAT_FIVE_FPS = 60;
export const FLAT_FIVE_FRAMES = Math.round(11.7 * FLAT_FIVE_FPS);
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

// 1–2 word caption chunks, break after punctuation
const CHUNKS: W[][] = (() => {
  const out: W[][] = []; let cur: W[] = [];
  WORDS.forEach((w, i) => {
    cur.push(w);
    const next = WORDS[i + 1];
    if (cur.length === 2 || /[.?!,]$/.test(w.display) || !next || next.segment !== w.segment || next.keyword) { out.push(cur); cur = []; }
  });
  return out;
})();

// mouth openness for a speaker prefix
const talk = (t: number, who: string) => {
  const w = WORDS.find((x) => x.segment.startsWith(who + "_") && t >= x.start - 0.02 && t <= x.end);
  return w ? 0.3 + 0.7 * Math.abs(Math.sin((t - w.start) * 19)) : 0;
};
const speaking = (t: number) => WORDS.find((x) => t >= x.start - 0.05 && t <= x.end + 0.25)?.segment[0] ?? "";

type Cam = { x: number; y: number; z: number };
type Shot = { from: number; a: Cam; b: Cam; whip?: boolean };
const SHOTS: Shot[] = [
  { from: 0, a: { x: 120, y: -520, z: 1.6 }, b: { x: -120, y: 40, z: 1.1 } },            // crowd → Pucky
  { from: 2.32, a: { x: -190, y: 0, z: 1.32 }, b: { x: -200, y: -10, z: 1.38 }, whip: true }, // FIVE SECONDS
  { from: 3.66, a: { x: 240, y: 90, z: 1.42 }, b: { x: 250, y: 100, z: 1.5 }, whip: true },  // Biscuit: tying skates
  { from: 6.12, a: { x: 0, y: 60, z: 1.36 }, b: { x: 0, y: 50, z: 1.44 }, whip: true },    // Helmy: four players
  { from: 8.14, a: { x: -40, y: 0, z: 1.0 }, b: { x: -60, y: -10, z: 1.1 }, whip: true },    // Pucky: in four!
  { from: 9.62, a: { x: 250, y: 100, z: 1.5 }, b: { x: 250, y: 100, z: 1.56 }, whip: true }, // Biscuit: you ARE
  { from: 10.5, a: { x: 0, y: 20, z: 1.12 }, b: { x: 0, y: 10, z: 1.04 } },                  // wide: the puck.
];
const PUNCH = [2.38, 2.71, 8.85, 10.03, 10.44];

export const FlatFive: React.FC = () => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const t = frame / fps;
  const si = SHOTS.reduce((k, s, i) => (t >= s.from ? i : k), 0);
  const S = SHOTS[si], end = SHOTS[si + 1]?.from ?? 11.7;
  const e = Easing.bezier(0.3, 0, 0.2, 1);
  const p = si === 0 ? interpolate(t, [0, 0.95], [0, 1], { easing: e, extrapolateRight: "clamp" }) : clamp((t - S.from) / (end - S.from));
  const cam: Cam = { x: S.a.x + (S.b.x - S.a.x) * p, y: S.a.y + (S.b.y - S.a.y) * p, z: S.a.z + (S.b.z - S.a.z) * p + (si === 0 ? Math.max(0, t - 0.95) * 0.03 : 0) };
  const whip = SHOTS.reduce((m, s) => (s.whip ? Math.max(m, clamp(1 - Math.abs(t - s.from) / 0.08)) : m), 0);
  const punch = PUNCH.reduce((m, s) => Math.max(m, t > s && t < s + 0.22 ? Math.sin(((t - s) / 0.22) * Math.PI) * 0.05 : 0), 0);
  const layer = (d: number): React.CSSProperties => {
    const z = 1 + (cam.z + punch - 1) * d;
    return { position: "absolute", inset: 0, transformOrigin: "540px 960px", transform: `scale(${z}) translate(${-cam.x * d}px, ${-cam.y * d}px)` };
  };

  // crowd reactions
  const mood: CrowdMood = t < 2.35 ? "calm" : t < 3.66 ? "cheer" : t < 5.3 ? "calm" : t < 6.1 ? "laugh" : t < 8.15 ? "calm" : t < 9.62 ? "cheer" : t < 10.46 ? "gasp" : "laugh";
  const sign = t >= 2.35 && t < 3.66 ? "5" : t >= 6.22 && t < 8.15 ? "4" : undefined;
  const flash = (t > 2.4 && t < 3.6) || (t > 8.85 && t < 9.6) ? 1 : 0;
  const blur = si === 0 ? interpolate(t, [0, 0.95], [1, 7], { extrapolateRight: "clamp" }) : si === 4 || si === 6 ? 6 : 9;

  // character rigs
  const tp = talk(t, "p"), tb = talk(t, "b"), th = talk(t, "h");
  const breath = Math.sin(t * 3) * 0.012;
  const pHop = t > 2.38 && t < 2.75 ? Math.sin(((t - 2.38) / 0.37) * Math.PI) * 60 : t > 8.85 && t < 9.3 ? Math.sin(((t - 8.85) / 0.45) * Math.PI) * 110 : Math.abs(Math.sin(t * 6)) * (tp > 0 ? 8 : 3);
  const pSq = (t > 2.33 && t < 2.4) || (t > 8.78 && t < 8.86) ? 1 : (t > 2.75 && t < 2.84) || (t > 9.3 && t < 9.4) ? 0.8 : 0;
  const pArms: [number, number, number, number] = t > 8.6 && t < 10.4 ? [-110, -30, -110, -30] : t > 2.35 && t < 3.7 ? [60, -40, -110, -30] : t >= 10.46 ? [40, -110, 40, -110] : [70, -30, 40 + Math.sin(t * 8) * 20, -60];
  const pFace = t >= 10.46
    ? { mouth: "o" as const, open: 0.8, look: [0.6, 0] as [number, number], brow: -8 }
    : { mouth: tp > 0.1 ? ("open" as const) : ("grin" as const), open: tp, look: (t > 3.7 && t < 6.1 ? [0.9, 0] : t > 6.1 && t < 8.1 ? [0.7, -0.2] : [0.2, -0.2]) as [number, number], brow: t > 2.35 && t < 3.7 ? 14 : t > 8.2 && t < 9.7 ? 16 : 4, blink: t % 2.6 > 2.5 ? 1 : 0 };
  const lookDown = t > 4.5 && t < 5.75;
  const bFace = { mouth: tb > 0.1 ? ("open" as const) : t > 10.9 ? ("smirk" as const) : ("flat" as const), open: tb * 0.75, look: (lookDown ? [0, 1] : si === 2 || si === 5 ? [0, 0] : [-0.9, 0]) as [number, number], blink: t % 2.2 > 2.1 ? 1 : lookDown ? 0.2 : 0.38, brow: si === 2 || si === 5 ? -6 : 8 };
  const bArms: [number, number, number, number] = lookDown ? [110, 30, 110, 30] : t > 9.7 && t < 10.9 ? [80, -10, -20, -90] : [80, -10, 80, -10];
  const helmX = t < 7.9 ? interpolate(t, [5.7, 6.15], [1500, 540], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.4)) }) : interpolate(t, [7.9, 8.3], [540, 1600], { extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
  const hFace = { mouth: th > 0.1 ? ("open" as const) : ("smirk" as const), open: th * 0.8, look: (t < 8.1 ? [0, 0] : [-0.8, 0]) as [number, number], blink: t % 3 > 2.9 ? 1 : 0 };
  const hArms: [number, number, number, number] = t > 6.2 && t < 8.1 ? [70, -20, -60, -80] : [70, -20, 70, -20];
  const zamX = interpolate(t, [6.0, 10.0], [-350, 1450], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // speaker spotlight (screen space)
  const who = speaking(t);
  const worldX = who === "b" ? 760 : who === "h" ? helmX : 330;
  const spotX = 540 + (worldX - 540 - cam.x) * cam.z;

  const ci = CHUNKS.findIndex((c, k) => t >= c[0].start - 0.04 && t < (CHUNKS[k + 1]?.[0].start ?? 99) - 0.04);
  const chunk = ci >= 0 && t <= CHUNKS[ci][CHUNKS[ci].length - 1].end + 0.6 ? CHUNKS[ci] : null;
  const sweat = t >= 10.5;

  return (
    <AbsoluteFill style={{ background: "#14152a", overflow: "hidden" }}>
      <Audio src={staticFile("ep/flat_five.mp3")} />
      <Audio src={staticFile("music_happy.mp3")} volume={0.2} />
      <Sequence from={0}><Audio src={staticFile("sfx/crowd.wav")} volume={0.35} /></Sequence>
      {SHOTS.filter((s) => s.whip).map((s) => <Sequence key={s.from} from={Math.round((s.from - 0.06) * fps)} durationInFrames={40}><Audio src={staticFile("whoosh.wav")} volume={0.45} /></Sequence>)}
      {[2.38, 8.85, 10.44].map((s) => <Sequence key={s} from={Math.round(s * fps)} durationInFrames={30}><Audio src={staticFile("pop.wav")} volume={0.6} /></Sequence>)}
      <Sequence from={Math.round(10.5 * fps)}><Audio src={staticFile("sfx/crowd.wav")} volume={0.55} /></Sequence>

      <div style={{ ...layer(0.55), filter: whip ? `blur(${whip * 12}px)` : undefined }}>
        <ArenaBack t={t} mood={mood} blur={blur} sign={sign} flash={flash} />
        <Glass y={560} />
      </div>
      <div style={{ ...layer(0.85), filter: whip ? `blur(${whip * 8}px)` : undefined }}>
        <Boards y={860} />
        <Ice y={1190} />
        {/* Zam cameo: drives across the back of the ice */}
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <g transform={`translate(${zamX},1130) scale(0.42)`}><FlatZam t={t} face={{ mouth: "grin", open: 0.8 }} /></g>
        </svg>
      </div>
      <div style={{ ...layer(1), filter: whip ? `blur(${whip * 6}px)` : undefined }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <OnIce x={760} y={1010} s={0.9} footY={580} hop={t > 10.9 ? Math.abs(Math.sin(t * 10)) * 5 : 0}>
            <FlatBiscuit squash={breath * 4 + (lookDown ? 0.4 : 0)} face={bFace} arms={bArms} />
          </OnIce>
          <OnIce x={330} y={880} s={1.1} footY={570} hop={pHop}>
            <g transform={`rotate(${(t > 2.35 && t < 3.7) || (t > 8.8 && t < 9.6) ? -6 : Math.sin(t * 4) * 2}) scale(1,${1 + breath})`}>
              <FlatPucky t={t} squash={pSq} arms={pArms} face={pFace} />
              {sweat && <path d={`M150 ${-110 + ((t - 10.5) % 0.6) * 120} q16 30 0 44 q-16 -14 0 -44`} fill="#7cc8ff" stroke="#1a1416" strokeWidth={5} />}
            </g>
          </OnIce>
          <OnIce x={helmX} y={950} s={0.95} footY={575} hop={th > 0 ? Math.abs(Math.sin(t * 7)) * 8 : 0}>
            <FlatHelmy face={hFace} arms={hArms} squash={breath * 3} />
          </OnIce>
        </svg>
      </div>
      <div style={{ ...layer(1.5), pointerEvents: "none" }}>
        <div style={{ position: "absolute", left: -90, top: 1150, width: 230, height: 900, background: "linear-gradient(90deg,#dde6ee,#aab8c6)", borderRadius: 30, filter: "blur(16px)", opacity: 0.9 }} />
        <div style={{ position: "absolute", left: 860, top: 1700, width: 260, height: 110, background: "#111", borderRadius: "50%", filter: "blur(14px)", opacity: 0.8 }} />
      </div>
      <Grade spotX={spotX} />
      {chunk && <BigWord text={chunk.map((w) => w.display).join(" ")} age={t - chunk[0].start} color={chunk.some((w) => w.keyword) ? "#ffd23f" : "#fff"} />}
      <Watermark t={t} tag="5 SECONDS" />
      {whip > 0 && <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: whip * 0.22 }} />}
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: interpolate(t, [11.35, 11.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
    </AbsoluteFill>
  );
};
