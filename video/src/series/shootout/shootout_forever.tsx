/**
 * SHOOTOUT FOREVER – the 20-round shootout (Panthers 2–1 Capitals, Dec 16 2014).
 * Six brand-new 10 s sets: Western duel → nature doc → time-lapse → bedtime storybook
 * → mission control → fireworks finale (loops back into the duel).
 * Running gag: the round counter never stops (1 → 20 → 200).
 */
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, random, staticFile, useCurrentFrame } from "remotion";
import WORDS_RAW from "../../data/shootout_forever_words.json";
import { HEADS, KID_FONT, LitDefs, Mood, useKidFont, Who } from "../../heads/Heads";
import { Watermark } from "../../zam/Arena2";
import { Octo, W } from "../../episodes/heads_cupday";
import { mouthOpen } from "../../mascots/Gang";

const FPS = 60;
const END = 58.0;
export const SHOOTOUT_FRAMES = Math.round(END * FPS);
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const sm = (k: number) => { const x = cl(k); return x * x * (3 - 2 * x); };
const back = (k: number) => Easing.out(Easing.back(1.8))(cl(k));
const SERIF = "Georgia, 'Times New Roman', serif";
const MONO = "'Courier New', monospace";

// ------------------------------------------------------------------ voice placement
const RAW = WORDS_RAW as W[];
const PLACE: Record<string, number> = {
  p_winner: 0.2, b_one: 2.1, h_twenty: 6.5,
  h_dec: 10.4, h_tied: 13.9, z_long: 17.7,
  h_eighteen: 20.4, p_again: 22.6, c_foot: 26.1,
  z_over: 30.5, h_forty: 33.1, h_luongo: 35.8, b_show: 38.95,
  a_sign: 40.5, h_scores: 43.6, z_home: 47.3,
  p_rematch: 51.6, b_hundred: 54.1,
};
const SRC: Record<string, [number, number]> = {};
RAW.forEach((w) => { const s = SRC[w.segment]; SRC[w.segment] = s ? [s[0], w.end] : [w.start, w.end]; });
const WORDS: W[] = RAW.map((w) => { const d = PLACE[w.segment] - SRC[w.segment][0]; return { ...w, start: w.start + d, end: w.end + d }; });
const SEGW: Record<string, W[]> = {}; WORDS.forEach((w) => { (SEGW[w.segment] ??= []).push(w); });
const S = (id: string) => PLACE[id];
const E = (id: string) => SEGW[id][SEGW[id].length - 1].end;
const wIn = (id: string, d: string) => SEGW[id].find((w) => w.word.toLowerCase().replace(/[^a-z0-9]/g, "").startsWith(d))!.start;
const CODE: Record<string, Who> = { p: "pucky", z: "zam", b: "biscuit", h: "helmy", c: "clubby", a: "agenty" };
const speakingSeg = (t: number) => Object.keys(PLACE).find((id) => t >= S(id) - 0.02 && t <= E(id) + 0.05);
const talk = (who: Who, t: number) => { const id = speakingSeg(t); return id && CODE[id[0]] === who ? mouthOpen(SEGW[id], t) : 0; };
const on = (id: string, t: number, pre = 0.25, post = 0.5) => t >= S(id) - pre && t <= E(id) + post;
const CHUNKS: W[][] = (() => {
  const out: W[][] = []; let cur: W[] = [];
  WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (cur.length === 3 || /[.?!,:…—]$/.test(w.display) || !n || n.segment !== w.segment) { out.push(cur); cur = []; } });
  return out;
})();
const BLOCK = (t: number) => Math.min(5, Math.floor(t / 10));

const T = {
  shot1: 3.85, shot2: 5.15, twenty: 0, scores: 0, hundred: 0, sign: 0, again: 0, foot: 0, show: 0,
  luongo: 0, forty: 0, whipHome: 57.45,
};
T.twenty = wIn("h_twenty", "twenty"); T.scores = wIn("h_scores", "scores"); T.hundred = wIn("b_hundred", "two");
T.sign = wIn("a_sign", "sign"); T.again = wIn("p_again", "again"); T.foot = wIn("c_foot", "foot"); T.show = S("b_show");
T.luongo = S("h_luongo"); T.forty = S("h_forty");

/** The running gag: which round are we in? */
const roundAt = (t: number) => {
  if (t < T.shot1) return 1;
  if (t < T.shot2) return 2;
  if (t < 10) return 3;
  if (t < 20) return 1 + Math.floor(cl((t - 15.0) / 5) * 4); // the real one starts: 1..4
  if (t < 30) return 5 + Math.floor(cl((t - 20.3) / 9.4) * 9.99); // time-lapse 5..14
  if (t < 40) return 15 + Math.floor(cl((t - 32.2) / 6.6) * 4.99); // sheep 15..19
  if (t < 50) return 20;
  if (t < T.hundred) return 1;
  return Math.round(lerp(2, 200, Easing.out(Easing.cubic)(cl((t - T.hundred) / 0.9))));
};

// ------------------------------------------------------------------ heads
const RIM: Record<Who, string> = { pucky: "#ff6a3d", zam: "#2fe6ff", biscuit: "#ffc23d", helmy: "#9dfff0", clubby: "#ffe08a", agenty: "#ff7ad9" };
type HP = { who: Who; x: number; y: number; s: number; t: number; mood: Mood; tk?: number; kx?: number; ky?: number; tilt?: number; look?: [number, number]; big?: number; blink?: number; extra?: Record<string, number> };
const Head: React.FC<HP> = ({ who, x, y, s, t, mood, tk = 0, kx = 1, ky = 1, tilt = 0, look, big, blink, extra = {} }) => {
  const Hd = HEADS[who] as React.FC<Record<string, unknown>>;
  return <g transform={`translate(${x},${y}) scale(${s}) scale(${kx},${ky}) rotate(${tilt}) translate(0,-160)`}>
    <g filter={`url(#lit-${who})`}><Hd t={t} talk={tk} mood={mood} look={look} big={big} blink={blink} {...extra} /></g>
  </g>;
};
const HeadDefs: React.FC = () => <defs>{(Object.keys(RIM) as Who[]).map((w) => <LitDefs key={w} id={`lit-${w}`} rim={RIM[w]} lead />)}</defs>;
const popK = (t: number, a: number, b = 99) => back((t - a) / 0.3) * (1 - sm((t - b) / 0.25));
const Shadow2D: React.FC<{ x: number; y: number; s: number; o?: number }> = ({ x, y, s, o = 0.55 }) => <ellipse cx={x} cy={y + 6} rx={150 * s} ry={24 * s} fill="#000" opacity={o} />;
/** Head with hop-in, talk squash, shadow. */
const Actor: React.FC<HP & { inAt?: number; outAt?: number; shadow?: number }> = (p) => {
  const k = popK(p.t, p.inAt ?? -1, p.outAt ?? 99);
  if (k <= 0.01) return null;
  const tk = p.tk ?? talk(p.who, p.t);
  const sq = 1 + tk * 0.05;
  return <>
    <Shadow2D x={p.x} y={p.y} s={p.s * k} o={p.shadow ?? 0.55} />
    <Head {...p} y={p.y + (1 - k) * 500} tk={tk} kx={(p.kx ?? 1) / Math.sqrt(sq)} ky={(p.ky ?? 1) * sq} />
  </>;
};
const Svg: React.FC<{ children: React.ReactNode; z?: number }> = ({ children, z = 2 }) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible", zIndex: z }}><HeadDefs />{children}</svg>;
const Pop: React.FC<{ t: number; at: number; until?: number; x: number; y: number; rot?: number; children: React.ReactNode; z?: number }> = ({ t, at, until = 99, x, y, rot = 0, children, z = 4 }) => {
  const k = popK(t, at, until); if (k <= 0.01) return null;
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${k})`, zIndex: z }}>{children}</div>;
};
const Burst: React.FC<{ t: number; at: number; text: string; x: number; y: number; c1: string; c2: string; rot?: number; dur?: number }> = ({ t, at, text, x, y, c1, c2, rot = -8, dur = 0.9 }) => {
  if (t < at || t > at + dur) return null;
  const k = back((t - at) / 0.18) * (1 - sm((t - at - dur + 0.2) / 0.2));
  const pts = [...Array(24)].map((_, i) => { const a = (i / 24) * Math.PI * 2, r = i % 2 ? 120 : 200; return `${Math.cos(a) * r * 1.3},${Math.sin(a) * r}`; }).join(" ");
  return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, zIndex: 6 }}><g transform={`translate(${x},${y}) rotate(${rot}) scale(${k})`}>
    <polygon points={pts} fill={c2} stroke="#2a1b2e" strokeWidth={10} />
    <text x={0} y={22} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={84} fill={c1} stroke="#2a1b2e" strokeWidth={12} paintOrder="stroke">{text}</text>
  </g></svg>;
};

// ------------------------------------------------------------------ B0 Western duel
const Tumbleweed: React.FC<{ x: number; y: number; r: number; rot: number }> = ({ x, y, r, rot }) => (
  <g transform={`translate(${x},${y}) rotate(${rot})`}>
    {[...Array(9)].map((_, i) => <ellipse key={i} rx={r} ry={r * 0.55} transform={`rotate(${i * 20})`} fill="none" stroke="#8a5a2b" strokeWidth={5} />)}
    <circle r={r * 0.9} fill="none" stroke="#6b4220" strokeWidth={4} />
  </g>
);
const Cactus: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke="#2a1b2e" strokeWidth={8}>
    <rect x={-30} y={-260} width={60} height={260} rx={30} fill="#4f9a45" />
    <path d="M-30 -120 h-50 a25 25 0 0 1 -25 -25 v-60 a25 25 0 0 1 50 0 v35 h25" fill="#4f9a45" />
    <path d="M30 -150 h45 a25 25 0 0 0 25 -25 v-50 a25 25 0 0 0 -50 0 v25 h-20" fill="#4f9a45" />
  </g>
);
const Net: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-170 0 V-190 H170 V0" fill="none" stroke="#e23b3b" strokeWidth={18} strokeLinejoin="round" />
    {[...Array(9)].map((_, i) => <line key={i} x1={-150 + i * 37} y1={-180} x2={-130 + i * 30} y2={-10} stroke="#fff" strokeOpacity={0.6} strokeWidth={4} />)}
    {[...Array(5)].map((_, i) => <line key={i} x1={-160} y1={-160 + i * 35} x2={160} y2={-160 + i * 35} stroke="#fff" strokeOpacity={0.5} strokeWidth={4} />)}
  </g>
);
const WesternBlock: React.FC<{ t: number }> = ({ t }) => {
  // Pucky gets "shot" into Biscuit twice and bounces back
  const shotArc = (at: number) => { const k = (t - at) / 0.55; if (k < 0 || k > 1) return 0; return k < 0.45 ? Easing.in(Easing.quad)(k / 0.45) : 1 - Easing.out(Easing.quad)((k - 0.45) / 0.55); };
  const a = Math.max(shotArc(T.shot1), shotArc(T.shot2));
  const px = lerp(290, 690, a), py = 1360 - Math.sin(a * Math.PI) * 120;
  const dizzy = (t > T.shot1 + 0.3 && t < T.shot1 + 1.1) || (t > T.shot2 + 0.3 && t < S("h_twenty"));
  const stare = t < T.shot1 - 0.3;
  const tw = ((t * 260) % 1700) - 300;
  const twentyHit = t > T.twenty;
  return <AbsoluteFill style={{ background: "linear-gradient(#ffb35c 0%, #ffd79a 45%, #e8a35a 62%, #c98445 100%)" }}>
    <Svg z={1}>
      <circle cx={540} cy={640} r={230} fill="#fff1c9" opacity={0.85} />
      <path d="M0 1010 L120 860 L260 880 L330 790 L470 800 L520 1010 Z" fill="#b5602e" />
      <path d="M620 1010 L700 830 L860 840 L930 760 L1080 780 L1080 1010 Z" fill="#a4532a" />
      <rect x={0} y={1000} width={1080} height={920} fill="#d99a57" />
      {[...Array(14)].map((_, i) => <ellipse key={i} cx={random(`pb${i}`) * 1080} cy={1080 + random(`pc${i}`) * 700} rx={20 + random(`pr${i}`) * 30} ry={6} fill="#b97a3e" />)}
      <Cactus x={120} y={1180} s={0.9} />
      <Cactus x={980} y={1130} s={0.7} />
      {/* hidden octopus on the cactus */}
      <g transform="translate(1010,955)"><Octo t={t} s={0.45} /></g>
      <Net x={800} y={1370} s={1.05} />
      {/* hanging round sign */}
      <g transform={`translate(540,${250 + Math.sin(t * 2) * 6}) rotate(${Math.sin(t * 1.6) * 2.5})`}>
        <line x1={-180} y1={-100} x2={-180} y2={0} stroke="#5a3a1a" strokeWidth={10} /><line x1={180} y1={-100} x2={180} y2={0} stroke="#5a3a1a" strokeWidth={10} />
        <rect x={-300} y={0} width={600} height={250} rx={18} fill="#8a5a2b" stroke="#2a1b2e" strokeWidth={10} />
        {[0, 1, 2, 3].map((i) => <line key={i} x1={-290} y1={50 + i * 55} x2={290} y2={52 + i * 55} stroke="#6b4220" strokeWidth={5} />)}
        <text x={0} y={78} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={58} fill="#ffe7a3" letterSpacing={6}>SHOOTOUT</text>
        <text x={0} y={205} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={twentyHit ? 86 : 120} fill={twentyHit ? "#ff3b2f" : "#fff"} stroke="#2a1b2e" strokeWidth={8} paintOrder="stroke">{twentyHit ? "ROUND 20?!" : `ROUND ${roundAt(t)}`}</text>
      </g>
      <Tumbleweed x={tw} y={1250 - Math.abs(Math.sin(t * 5)) * 60} r={55} rot={t * 300} />
      <Actor who="biscuit" x={800} y={1400} s={1.0} t={t} mood={t > T.shot1 && t < T.shot1 + 0.6 ? "shock" : t > S("b_one") && t < E("b_one") + 0.3 ? "smug" : stare ? "angry" : "bored"} look={[-1, 0]} />
      <Actor who="pucky" x={px} y={py} s={1.02} t={t} mood={twentyHit ? "shock" : dizzy ? "dizzy" : stare ? "angry" : "laugh"} tilt={a * 30 + (dizzy ? Math.sin(t * 9) * 8 : 0)} kx={a > 0.9 ? 0.75 : 1} ky={a > 0.9 ? 1.25 : 1} look={[1, 0]} big={twentyHit ? 1.3 : 1} />
      <Actor who="helmy" x={540} y={960} s={0.62} t={t} inAt={S("h_twenty") - 0.3} outAt={10.2} mood={twentyHit ? "shock" : "happy"} extra={{ visor: twentyHit ? 1 : 0 }} shadow={0.3} />
    </Svg>
    {/* sepia film grain */}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #0000 55%, #5a2a0a99 100%)", zIndex: 3 }} />
    {[...Array(6)].map((_, i) => <div key={i} style={{ position: "absolute", left: random(`fl${i}${Math.floor(t * 12)}`) * 1080, top: 0, width: 2, height: 1920, background: "#3a200a33", zIndex: 3 }} />)}
    <Burst t={t} at={T.shot1 + 0.24} text="SAVE!" x={760} y={1060} c1="#fff" c2="#ff3b2f" />
    <Burst t={t} at={T.shot2 + 0.24} text="SAVE!" x={740} y={1040} c1="#fff" c2="#ff8a00" rot={8} />
  </AbsoluteFill>;
};

// ------------------------------------------------------------------ B1 nature documentary
const Leaf: React.FC<{ x: number; y: number; s: number; r: number; c: string }> = ({ x, y, s, r, c }) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}><path d="M0 0 C60 -80 200 -80 280 0 C200 80 60 80 0 0 Z" fill={c} stroke="#0b2a12" strokeWidth={6} /><line x1={0} y1={0} x2={270} y2={0} stroke="#0b2a12" strokeWidth={5} /></g>
);
const Snail: React.FC<{ x: number; y: number; t: number; n: number }> = ({ x, y, t, n }) => (
  <g transform={`translate(${x},${y})`}>
    <path d={`M-90 0 Q-100 -22 -60 -24 L90 -24 Q120 -24 120 0 Z`} fill="#f2c9a0" stroke="#2a1b2e" strokeWidth={6} />
    <line x1={100} y1={-20} x2={115 + Math.sin(t * 3) * 4} y2={-62} stroke="#2a1b2e" strokeWidth={5} /><circle cx={115 + Math.sin(t * 3) * 4} cy={-64} r={7} fill="#2a1b2e" />
    <circle cx={0} cy={-70} r={62} fill="#c77b3a" stroke="#2a1b2e" strokeWidth={7} />
    <path d="M0 -70 m-40 0 a40 40 0 1 1 40 40 a25 25 0 1 1 -25 -25" fill="none" stroke="#8a4a1a" strokeWidth={5} />
    <text x={0} y={-52} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={44} fill="#fff" stroke="#2a1b2e" strokeWidth={8} paintOrder="stroke">{n}</text>
  </g>
);
const JungleBlock: React.FC<{ t: number }> = ({ t }) => {
  const lt = t - 10;
  const sway = (i: number) => Math.sin(t * 1.4 + i) * 4;
  const card1 = popK(t, wIn("h_dec", "panthers") - 0.1, 13.75), card2 = popK(t, wIn("h_tied", "tied") - 0.05, 20);
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, #4f9b3f 0%, #1f5a25 55%, #0b2a12 100%)" }}>
    <Svg z={1}>
      {[...Array(18)].map((_, i) => <circle key={i} cx={(random(`ff${i}`) * 1080 + Math.sin(t + i) * 30)} cy={300 + random(`fy${i}`) * 1100 + Math.cos(t * 1.3 + i) * 20} r={5} fill="#f6ff8a" opacity={0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i))} />)}
      {[...Array(5)].map((_, i) => <Leaf key={i} x={-40} y={300 + i * 260} s={1.1} r={-20 + i * 12 + sway(i)} c={i % 2 ? "#2f7a2e" : "#3c8f33"} />)}
      {[...Array(5)].map((_, i) => <Leaf key={`r${i}`} x={1120} y={380 + i * 240} s={1.1} r={200 - i * 10 + sway(i + 3)} c={i % 2 ? "#2f7a2e" : "#3c8f33"} />)}
      {/* the wild shootout in the clearing */}
      <ellipse cx={600} cy={1010} rx={420} ry={70} fill="#6fbf5a" opacity={0.7} />
      <Net x={820} y={1000} s={0.6} />
      <Actor who="biscuit" x={820} y={1030} s={0.55} t={t} mood={lt > 5 ? "bored" : "smug"} look={[-1, 0]} tk={0} shadow={0.35} />
      <Actor who="pucky" x={430 + Math.sin(t * 2) * 30} y={1030} s={0.55} t={t} mood={lt > 5 ? "angry" : "happy"} look={[1, 0]} tk={0} shadow={0.35} />
      {lt > 5 && <Snail x={lerp(120, 520, cl((lt - 5) / 5))} y={1180} t={t} n={roundAt(t)} />}
      {/* Helmy peeking from the bush, whispering */}
      <Actor who="helmy" x={240} y={1450} s={0.82} t={t} inAt={10.15} mood={on("h_tied", t) && t > wIn("h_tied", "then") ? "shock" : "wink"} extra={{ visor: 0 }} />
      {[0, 1, 2].map((i) => <Leaf key={`f${i}`} x={60 + i * 120} y={1480} s={0.9} r={-60 - i * 25 + sway(i)} c="#24692a" />)}
      <Actor who="zam" x={830} y={1450} s={0.82} t={t} inAt={S("z_long") - 0.25} mood={on("z_long", t, 0.3, 2) ? "shock" : "happy"} />
      <g transform="translate(870,1150)">{/* octopus in the leaves */}<Octo t={t} s={0.35} /></g>
    </Svg>
    {/* binocular mask */}
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, zIndex: 3 }}>
      <defs><mask id="bino"><rect width={1080} height={1920} fill="#fff" /><circle cx={360} cy={900} r={420} fill="#000" /><circle cx={720} cy={900} r={420} fill="#000" /></mask></defs>
      <rect width={1080} height={1920} fill="#04140a" opacity={lt < 4.5 ? 0.9 * (1 - sm((lt - 3.5) / 1)) : 0} mask="url(#bino)" />
    </svg>
    {/* documentary lower thirds */}
    <div style={{ position: "absolute", left: 60, top: 220, zIndex: 4, fontFamily: SERIF, fontStyle: "italic", fontSize: 38, color: "#eaffd8", opacity: sm(lt / 0.4), letterSpacing: 3 }}>WILD HOCKEY · <b>Episode 2014</b></div>
    <Pop t={t} at={wIn("h_dec", "panthers") - 0.1} until={13.75} x={540} y={470} z={4}>
      <div style={{ whiteSpace: "nowrap", padding: "18px 40px", background: "#0b2a12e6", borderLeft: "14px solid #f6ff8a", fontFamily: SERIF, color: "#fff", textAlign: "left", transform: `translateX(${(1 - card1) * -80}px)` }}>
        <div style={{ fontSize: 40, color: "#f6ff8a", fontStyle: "italic" }}>Dec 16, 2014</div>
        <div style={{ fontSize: 76, fontWeight: 900 }}>PANTHERS vs CAPITALS</div>
        <div style={{ fontSize: 28, color: "#cfe9c0" }}>source: NHL.com</div>
      </div>
    </Pop>
    <Pop t={t} at={wIn("h_tied", "tied") - 0.05} x={540} y={470} z={4}>
      <div style={{ whiteSpace: "nowrap", padding: "18px 40px", background: "#0b2a12e6", borderLeft: "14px solid #ffd23f", fontFamily: SERIF, color: "#fff", transform: `translateX(${(1 - card2) * -80}px)` }}>
        <div style={{ fontSize: 96, fontWeight: 900 }}>1 – 1 <span style={{ fontSize: 50, fontStyle: "italic", color: "#ffd23f" }}>after OT</span></div>
        <div style={{ fontSize: 44, fontStyle: "italic", color: "#eaffd8", opacity: t > wIn("h_tied", "shootout") ? 1 : 0 }}>…and then: THE SHOOTOUT</div>
      </div>
    </Pop>
  </AbsoluteFill>;
};

// ------------------------------------------------------------------ B2 time-lapse
const TimeBlock: React.FC<{ t: number }> = ({ t }) => {
  const lt = t - 20;
  const day = (Math.sin(lt * 2.2) + 1) / 2;
  const sky = `rgb(${Math.round(lerp(20, 120, day))},${Math.round(lerp(18, 170, day))},${Math.round(lerp(60, 255, day))})`;
  const hand1 = lt * 720, hand2 = lt * 60;
  const lit = Math.floor(cl((t - S("h_eighteen") - 0.3) / 1.6) * 18.99);
  const lit2 = Math.floor(cl((t - T.again) / 1.4) * 18.99);
  const stache = 40 + 230 * Easing.in(Easing.quad)(cl((t - 23.2) / 4.6));
  return <AbsoluteFill style={{ background: sky }}>
    <Svg z={1}>
      {/* sun/moon arc */}
      <g transform={`rotate(${lt * 126} 540 1300)`}><circle cx={540} cy={500} r={70} fill="#ffe27a" /><circle cx={540} cy={2100} r={60} fill="#f4f4ff" /></g>
      {[...Array(30)].map((_, i) => <circle key={i} cx={random(`st${i}`) * 1080} cy={random(`sy${i}`) * 900} r={3} fill="#fff" opacity={1 - day} />)}
      {/* flying calendar pages */}
      {[...Array(7)].map((_, i) => { const k = ((lt * 0.9 + i / 7) % 1); return <g key={i} transform={`translate(${lerp(80 + i * 120, 1150, k)},${lerp(820, 120, k) + Math.sin(k * 9 + i) * 40}) rotate(${k * 520})`} opacity={0.9}><rect x={-55} y={-60} width={110} height={120} rx={8} fill="#fff" stroke="#2a1b2e" strokeWidth={5} /><rect x={-55} y={-60} width={110} height={30} fill="#e23b3b" /><text x={0} y={40} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={48} fill="#2a1b2e">{(i * 3 + Math.floor(lt * 4)) % 31 + 1}</text></g>; })}
      {/* giant clock */}
      <g transform="translate(540,560)">
        <circle r={250} fill="#fff8e6" stroke="#2a1b2e" strokeWidth={14} />
        {[...Array(12)].map((_, i) => <line key={i} x1={0} y1={-215} x2={0} y2={-185} stroke="#2a1b2e" strokeWidth={10} transform={`rotate(${i * 30})`} />)}
        <line x1={0} y1={0} x2={0} y2={-120} stroke="#2a1b2e" strokeWidth={16} strokeLinecap="round" transform={`rotate(${hand2})`} />
        <line x1={0} y1={0} x2={0} y2={-195} stroke="#e23b3b" strokeWidth={10} strokeLinecap="round" transform={`rotate(${hand1})`} />
        <circle r={18} fill="#2a1b2e" />
        <text x={0} y={110} textAnchor="middle" fontFamily={MONO} fontWeight={900} fontSize={54} fill="#2a1b2e">ROUND {roundAt(t)}</text>
      </g>
      {/* 18 shooters x2 */}
      <g transform="translate(0,880)" opacity={t > S("h_eighteen") ? 1 : 0}>
        <rect x={60} y={-10} width={960} height={lit2 > 0 ? 250 : 140} rx={24} fill="#05020fcc" stroke="#ffd23f" strokeWidth={6} />
        <text x={90} y={40} fontFamily={MONO} fontWeight={900} fontSize={36} fill="#ffd23f">EACH TEAM: 18 SHOOTERS</text>
        {[...Array(18)].map((_, i) => <circle key={i} cx={110 + i * 50} cy={95} r={19} fill={i < lit ? "#ffd23f" : "#3a3550"} stroke="#2a1b2e" strokeWidth={4} />)}
        {lit2 > 0 && <><text x={90} y={170} fontFamily={MONO} fontWeight={900} fontSize={36} fill="#ff7ad9">…THEN AGAIN!</text>
          {[...Array(18)].map((_, i) => <circle key={i} cx={110 + i * 50} cy={210} r={19} fill={i < lit2 ? "#ff7ad9" : "#3a3550"} stroke="#2a1b2e" strokeWidth={4} />)}</>}
      </g>
      <Actor who="helmy" x={200} y={1440} s={0.72} t={t} inAt={20.1} mood={on("h_eighteen", t) ? "happy" : "bored"} extra={{ visor: 1 }} />
      <Actor who="clubby" x={860} y={1440} s={0.82} t={t} inAt={20.15} mood={t > T.foot ? "shock" : t > 24 ? "angry" : "bored"} tilt={t > T.foot ? Math.sin(t * 20) * 3 : 0} />
      {/* Clubby's moustache grows a foot (or ten) */}
      <g transform="translate(860,1365)">{[-1, 1].map((d) => <path key={d} d={`M${d * 30} 0 C${d * 80} ${stache * 0.3} ${d * 20} ${stache * 0.6} ${d * 60 + Math.sin(t * 3) * 10} ${stache}`} stroke="#f4f4f4" strokeWidth={36} fill="none" strokeLinecap="round" />)}</g>
      <Actor who="pucky" x={520} y={1460} s={0.95} t={t} inAt={20.05} mood={on("p_again", t) ? (t > T.again ? "dizzy" : "shock") : "bored"} tilt={Math.sin(t * 6) * (t > T.again ? 10 : 3)} />
    </Svg>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #0000 60%, #05020f88 100%)", zIndex: 3 }} />
    <div style={{ position: "absolute", right: 200, top: 225, zIndex: 4, fontFamily: MONO, fontWeight: 900, fontSize: 40, color: "#fff", background: "#e23b3b", padding: "4px 16px", opacity: Math.floor(t * 3) % 2 ? 1 : 0.5 }}>▶▶ ×1000</div>
    <Pop t={t} at={T.foot + 0.05} until={30} x={560} y={1220} rot={-6} z={5}>
      <div style={{ padding: "8px 26px", background: "#ffd23f", border: "8px solid #2a1b2e", borderRadius: 18, fontFamily: KID_FONT, fontWeight: 700, fontSize: 56, color: "#2a1b2e" }}>+1 FOOT!</div>
    </Pop>
  </AbsoluteFill>;
};

// ------------------------------------------------------------------ B3 bedtime storybook
const NightCap: React.FC<{ x: number; y: number; s: number; t: number; c?: string }> = ({ x, y, s, t, c = "#5b6cff" }) => (
  <g transform={`translate(${x},${y}) scale(${s}) rotate(${-14 + Math.sin(t * 2) * 4})`}>
    <path d="M-150 0 Q-40 -60 0 -230 Q60 -120 150 0 Z" fill={c} stroke="#2a1b2e" strokeWidth={10} />
    <rect x={-160} y={-20} width={320} height={44} rx={22} fill="#fff" stroke="#2a1b2e" strokeWidth={8} />
    <circle cx={0} cy={-235} r={32} fill="#fff" stroke="#2a1b2e" strokeWidth={8} />
  </g>
);
const Sheep: React.FC<{ x: number; y: number; n: number }> = ({ x, y, n }) => (
  <g transform={`translate(${x},${y})`}>
    {[...Array(7)].map((_, i) => <circle key={i} cx={Math.cos(i) * 50} cy={-60 + Math.sin(i * 2) * 20} r={42} fill="#fff" stroke="#2a1b2e" strokeWidth={6} />)}
    <ellipse cx={80} cy={-70} rx={30} ry={36} fill="#2a1b2e" /><circle cx={90} cy={-78} r={6} fill="#fff" />
    <rect x={-40} y={-20} width={14} height={40} fill="#2a1b2e" /><rect x={30} y={-20} width={14} height={40} fill="#2a1b2e" />
    <text x={-8} y={-50} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={48} fill="#5b3cff">{n}</text>
  </g>
);
const BedBlock: React.FC<{ t: number }> = ({ t }) => {
  const nf = Math.floor(cl((t - T.forty) / 0.25) * 1) + (t > wIn("h_forty", "eleven") ? 1 : 0) + (t > wIn("h_forty", "record") ? 1 : 0);
  const saves = Math.floor(cl((t - wIn("h_luongo", "stopped")) / 1.4) * 15.99);
  const sheepN = roundAt(t);
  const jump = ((t - 32.2) * 0.75) % 1; // one sheep per ~1.3 s
  return <AbsoluteFill style={{ background: "linear-gradient(#0b1240, #1d2a6b 60%, #2c3a85)" }}>
    <Svg z={1}>
      {[...Array(40)].map((_, i) => <path key={i} d="M0 -10 L3 -3 L10 0 L3 3 L0 10 L-3 3 L-10 0 L-3 -3 Z" transform={`translate(${random(`bs${i}`) * 1080},${random(`by${i}`) * 1000}) scale(${0.6 + 0.6 * Math.abs(Math.sin(t * 2 + i))})`} fill="#fff6c4" />)}
      <g transform="translate(900,250)"><circle r={90} fill="#fff6c4" /><circle cx={40} cy={-20} r={80} fill="#0b1240" /></g>
      <g transform="translate(150,215)"><Octo t={t} s={0.3} /></g>
      {/* open storybook */}
      <g transform="translate(540,600)">
        <path d="M-470 -230 Q-240 -270 0 -220 Q240 -270 470 -230 L470 230 Q240 190 0 240 Q-240 190 -470 230 Z" fill="#fff4dc" stroke="#2a1b2e" strokeWidth={12} />
        <line x1={0} y1={-220} x2={0} y2={240} stroke="#c9b48a" strokeWidth={8} />
        <text x={-235} y={-150} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={36} fill="#7a5a2a">Once upon a shootout…</text>
        {nf >= 1 && <text x={-235} y={-40} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={86} fill="#2a1b2e">40 <tspan fontSize={44}>SHOTS</tspan></text>}
        {nf >= 2 && <text x={-235} y={60} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={86} fill="#e23b3b">11 <tspan fontSize={44}>GOALS</tspan></text>}
        {nf >= 3 && <g transform={`translate(-235,150) rotate(-8) scale(${back((t - wIn("h_forty", "record")) / 0.3)})`}><rect x={-140} y={-42} width={280} height={74} rx={12} fill="none" stroke="#e23b3b" strokeWidth={8} /><text x={0} y={18} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={52} fill="#e23b3b">RECORD!</text></g>}
        {t > T.luongo && <><text x={235} y={-150} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={36} fill="#7a5a2a">Goalie Roberto Luongo</text>
          <text x={235} y={-60} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={70} fill="#2a1b2e">{saves} SAVES</text>
          {[...Array(15)].map((_, i) => i < saves && <path key={i} d="M0 -16 L5 -5 L16 -4 L8 4 L10 16 L0 10 L-10 16 L-8 4 L-16 -4 L-5 -5 Z" transform={`translate(${115 + (i % 5) * 60},${10 + Math.floor(i / 5) * 55})`} fill="#ffc23d" stroke="#2a1b2e" strokeWidth={3} />)}
          <text x={235} y={200} textAnchor="middle" fontFamily={KID_FONT} fontSize={26} fill="#7a5a2a">15 of 20 · source: NHL.com</text></>}
      </g>
      {/* counting sheep = counting rounds */}
      <rect x={430} y={1010} width={220} height={16} fill="#8a5a2b" /><rect x={450} y={970} width={14} height={90} fill="#8a5a2b" /><rect x={616} y={970} width={14} height={90} fill="#8a5a2b" />
      <rect x={0} y={1060} width={1080} height={20} fill="#1a245a" />
      {t > 32.0 && <Sheep x={lerp(120, 960, jump)} y={1060 - Math.sin(jump * Math.PI) * 170} n={sheepN} />}
      <Actor who="zam" x={210} y={1450} s={0.86} t={t} inAt={30.05} mood={on("z_over", t) && t < wIn("z_over", "is") ? "bored" : on("z_over", t) ? "sad" : "bored"} blink={t < wIn("z_over", "is") || t > E("z_over") + 0.4 ? 1 : 0} tilt={Math.sin(t * 1.5) * 6} />
      <NightCap x={225} y={1240} s={0.55} t={t} />
      <Actor who="helmy" x={530} y={1430} s={0.68} t={t} inAt={S("h_forty") - 0.25} mood={on("h_luongo", t) ? "star" : "happy"} extra={{ visor: 1 }} />
      <Actor who="biscuit" x={870} y={1450} s={0.9} t={t} inAt={30.1} mood={on("b_show", t, 0.4, 1) ? "smug" : t > T.luongo ? "angry" : "bored"} look={[-1, 0]} />
      <NightCap x={880} y={1220} s={0.58} t={t} c="#ff7ad9" />
    </Svg>
    {t < wIn("z_over", "is") + 0.2 && [0, 1, 2].map((i) => { const k = ((t * 0.8 + i / 3) % 1); return <div key={i} style={{ position: "absolute", left: 300 + k * 120, top: 1150 - k * 200, fontFamily: KID_FONT, fontWeight: 700, fontSize: 50 + k * 40, color: "#cfd8ff", opacity: 1 - k, zIndex: 4 }}>Z</div>; })}
  </AbsoluteFill>;
};

// ------------------------------------------------------------------ B4 mission control
const MissionBlock: React.FC<{ t: number }> = ({ t }) => {
  const lt = t - 40;
  const launch = cl((t - (T.scores - 0.55)) / 0.6);
  const won = t > T.scores + 0.05;
  const cd = t < S("a_sign") ? 3 : t < wIn("a_sign", "nick") ? 2 : t < T.sign ? 1 : 0;
  return <AbsoluteFill style={{ background: "#020c1a" }}>
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(#0f3a5a55 2px, transparent 2px), linear-gradient(90deg, #0f3a5a55 2px, transparent 2px)", backgroundSize: "60px 60px" }} />
    <Svg z={1}>
      {/* main screen */}
      <rect x={70} y={230} width={940} height={640} rx={24} fill="#031a2e" stroke="#36f2a0" strokeWidth={8} />
      <text x={100} y={290} fontFamily={MONO} fontWeight={900} fontSize={34} fill="#36f2a0">SHOOTOUT CONTROL · ROUND {roundAt(t)} · SHOT 40</text>
      {!won && <Net x={820} y={760} s={1.0} />}
      {!won && t < T.scores - 0.55 && <text x={400} y={650} textAnchor="middle" fontFamily={MONO} fontWeight={900} fontSize={cd ? 260 : 120} fill={cd ? "#36f2a0" : "#ffd23f"}>{cd ? cd : "GO!"}</text>}
      {/* Pucky rocket */}
      {launch > 0 && !won && <g transform={`translate(${lerp(220, 790, launch)},${lerp(800, 720, launch) - Math.sin(launch * Math.PI) * 160}) rotate(${lerp(-30, 20, launch)})`}>
        {[...Array(6)].map((_, i) => <ellipse key={i} cx={-90 - i * 30} cy={-60} rx={40 - i * 5} ry={22 - i * 3} fill={i % 2 ? "#ff6a00" : "#ffd23f"} opacity={0.8} />)}
        <Head who="pucky" x={0} y={0} s={0.42} t={t} mood="star" tk={0.6} />
      </g>}
      {won && <g transform={`translate(540,560) scale(${back((t - T.scores) / 0.3)})`}>
        <text x={0} y={-80} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={150} fill="#ffd23f" stroke="#2a1b2e" strokeWidth={14} paintOrder="stroke">GOAL!</text>
        <text x={0} y={40} textAnchor="middle" fontFamily={MONO} fontWeight={900} fontSize={64} fill="#fff">PANTHERS 2 – 1</text>
        <text x={0} y={110} textAnchor="middle" fontFamily={MONO} fontWeight={900} fontSize={34} fill="#36f2a0">Nick Bjugstad · round 20 · source: NHL.com</text>
      </g>}
      {won && [...Array(40)].map((_, i) => { const k = t - T.scores; return <rect key={i} x={540 + (random(`cx${i}`) - 0.5) * 1000 * Math.min(1, k * 1.5)} y={300 + random(`cy${i}`) * 200 + k * 260 * (0.5 + random(`cv${i}`))} width={16} height={26} fill={["#ffd23f", "#36f2a0", "#ff7ad9", "#2fe6ff"][i % 4]} transform={`rotate(${k * 300 + i * 40} ${540 + (random(`cx${i}`) - 0.5) * 1000 * Math.min(1, k * 1.5)} ${300 + random(`cy${i}`) * 200})`} />; })}
      {/* side monitors */}
      {[0, 1, 2].map((i) => <g key={i} transform={`translate(${110 + i * 300},920)`}><rect width={260} height={150} rx={14} fill="#031a2e" stroke="#2fe6ff" strokeWidth={5} />
        <polyline points={[...Array(12)].map((_, j) => `${15 + j * 21},${80 + Math.sin(t * 4 + j + i * 2) * 40 * random(`m${i}${j}`)}`).join(" ")} fill="none" stroke="#36f2a0" strokeWidth={5} /></g>)}
      <g transform="translate(940,1000)"><Octo t={t} s={0.3} /></g>
      {/* contract */}
      {t > S("a_sign") && t < T.scores && <g transform={`translate(540,1150) rotate(-4) scale(${back((t - S("a_sign")) / 0.3)})`}>
        <rect x={-170} y={-80} width={340} height={150} rx={8} fill="#fffbe8" stroke="#2a1b2e" strokeWidth={6} />
        <text x={0} y={-30} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={32} fill="#2a1b2e">LAST SHOT</text>
        <text x={0} y={10} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={26} fill="#555">round 20 · signed by Agenty</text>
        {t > T.sign && <g transform={`rotate(-12) scale(${back((t - T.sign) / 0.2)})`}><rect x={-120} y={20} width={240} height={50} rx={8} fill="none" stroke="#e23b3b" strokeWidth={6} /><text x={0} y={58} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={40} fill="#e23b3b">SIGNED!</text></g>}
      </g>}
      <Actor who="agenty" x={220} y={1450} s={0.86} t={t} inAt={40.05} outAt={47.2} mood={won ? "laugh" : "smug"} extra={{ shades: on("a_sign", t) ? 0 : 1 }} />
      <Actor who="helmy" x={540} y={1460} s={0.7} t={t} inAt={S("h_scores") - 0.3} mood={won ? "star" : "happy"} extra={{ visor: 1 }} />
      <Actor who="zam" x={860} y={1450} s={0.88} t={t} inAt={40.1} mood={t > S("z_home") ? (t > wIn("z_home", "can") ? "love" : "laugh") : won ? "happy" : "shock"} tilt={t > S("z_home") ? Math.sin(t * 8) * 6 : 0} />
    </Svg>
    <div style={{ position: "absolute", left: 80, top: 205, zIndex: 4, fontFamily: MONO, fontWeight: 900, fontSize: 26, color: "#36f2a0", opacity: Math.floor(t * 2) % 2 ? 1 : 0.4 }}>● LIVE · T+{(lt * 1000).toFixed(0)}</div>
  </AbsoluteFill>;
};

// ------------------------------------------------------------------ B5 fireworks finale
const Firework: React.FC<{ t: number; at: number; x: number; y: number; c: string }> = ({ t, at, x, y, c }) => {
  const k = (t - at) / 1.3; if (k < 0 || k > 1) return null;
  const r = Easing.out(Easing.cubic)(k) * 230;
  return <g transform={`translate(${x},${y})`} opacity={1 - k * k}>{[...Array(16)].map((_, i) => { const a = (i / 16) * Math.PI * 2; return <g key={i}><line x1={Math.cos(a) * r * 0.5} y1={Math.sin(a) * r * 0.5} x2={Math.cos(a) * r} y2={Math.sin(a) * r + k * 40} stroke={c} strokeWidth={8} strokeLinecap="round" /><circle cx={Math.cos(a) * r} cy={Math.sin(a) * r + k * 40} r={8} fill="#fff" /></g>; })}</g>;
};
const FinaleBlock: React.FC<{ t: number }> = ({ t }) => {
  const fws = [[50.1, 280, 420, "#ff7ad9"], [50.6, 800, 360, "#ffd23f"], [51.3, 540, 520, "#2fe6ff"], [52.2, 240, 640, "#36f2a0"], [53.0, 860, 600, "#ff6a3d"], [53.9, 520, 330, "#ffd23f"], [54.8, 300, 450, "#ff7ad9"], [55.5, 780, 470, "#2fe6ff"], [56.2, 540, 600, "#ffd23f"]] as const;
  const spin = t > T.hundred;
  return <AbsoluteFill style={{ background: "linear-gradient(#090321, #24105a 70%, #3b1a7a)" }}>
    <Svg z={1}>
      {fws.map(([at, x, y, c], i) => <Firework key={i} t={t} at={at} x={x} y={y} c={c} />)}
      {[...Array(30)].map((_, i) => <rect key={i} x={i * 38 - 10} y={1080 - Math.abs(Math.sin(t * 6 + i)) * 26} width={34} height={140} rx={16} fill="#150a35" />)}
      <g transform={`translate(540,${870}) scale(${spin ? 1 + 0.06 * Math.sin(t * 30) : 1})`}>
        <rect x={-330} y={-90} width={660} height={170} rx={26} fill="#05020f" stroke={spin ? "#ff3b2f" : "#ffd23f"} strokeWidth={10} />
        <text x={0} y={42} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={110} fill={spin ? "#ff3b2f" : "#ffd23f"}>{t < S("p_rematch") ? "PANTHERS WIN!" : `ROUND ${roundAt(t)}`}</text>
      </g>
      <Actor who="pucky" x={300} y={1440} s={1.05} t={t} inAt={50.05} mood={spin ? "shock" : on("p_rematch", t) ? "laugh" : "happy"} tilt={Math.sin(t * 5) * 5} look={[1, 0]} big={spin ? 1.3 : 1} />
      <Actor who="biscuit" x={790} y={1440} s={1.0} t={t} inAt={50.15} mood={on("b_hundred", t, 0.2, 0.6) ? "smug" : t > S("p_rematch") ? "bored" : "happy"} look={[-1, 0]} />
      <Actor who="clubby" x={540} y={1130} s={0.5} t={t} inAt={50.3} mood="laugh" tk={0} shadow={0.3} />
      <Actor who="zam" x={130} y={1120} s={0.45} t={t} inAt={50.4} mood="love" tk={0} shadow={0.3} />
      <Actor who="agenty" x={950} y={1120} s={0.45} t={t} inAt={50.5} mood="wink" tk={0} shadow={0.3} />
    </Svg>
  </AbsoluteFill>;
};

// ------------------------------------------------------------------ captions per block
const CAP = [
  { color: "#fff3d6", kw: "#ffb020", font: SERIF, stroke: "#3a1a05", size: 82 },
  { color: "#ffffff", kw: "#f6ff8a", font: SERIF, stroke: "#06210c", size: 80 },
  { color: "#ffffff", kw: "#ffd23f", font: MONO, stroke: "#05020f", size: 78 },
  { color: "#e9e6ff", kw: "#ffc23d", font: KID_FONT, stroke: "#1a1450", size: 92 },
  { color: "#c9ffe6", kw: "#36f2a0", font: MONO, stroke: "#02121f", size: 78 },
  { color: "#ffffff", kw: "#ffd23f", font: KID_FONT, stroke: "#2a1b2e", size: 92 },
];
const Caption: React.FC<{ t: number }> = ({ t }) => {
  const k = CHUNKS.findIndex((q, i) => t >= q[0].start - 0.04 && t < (CHUNKS[i + 1]?.[0].start ?? 99) - 0.04 && t <= q[q.length - 1].end + 0.4);
  if (k < 0) return null;
  const q = CHUNKS[k]; const age = t - q[0].start; const st = CAP[BLOCK(q[0].start)];
  const s = age < 0.1 ? lerp(0.5, 1.15, age / 0.1) : lerp(1.15, 1, cl((age - 0.1) / 0.12));
  return <div style={{ position: "absolute", top: 1545, left: 40, right: 170, textAlign: "center", transform: `scale(${s})`, fontFamily: st.font, fontWeight: 900, fontSize: st.size, lineHeight: 1, color: st.color, WebkitTextStroke: `16px ${st.stroke}`, paintOrder: "stroke fill", textShadow: `0 8px 0 ${st.stroke}`, zIndex: 8 }}>
    {q.map((w, i) => <span key={i} style={{ color: w.keyword ? st.kw : st.color, borderBottom: t >= w.start && t <= w.end + 0.05 ? `8px solid ${st.kw}` : "8px solid transparent" }}>{w.display.toUpperCase()}{i < q.length - 1 ? " " : ""}</span>)}
  </div>;
};

/** Block stingers: film burn, leaf wipe, clock iris, page turn, glitch. */
const Stinger: React.FC<{ t: number }> = ({ t }) => {
  const at = [10, 20, 30, 40, 50].find((x) => t > x - 0.22 && t < x + 0.22);
  if (at === undefined) return null;
  const k = (t - at + 0.22) / 0.44; const m = 1 - Math.abs(k * 2 - 1);
  if (at === 10) return <AbsoluteFill style={{ zIndex: 9, background: `radial-gradient(circle at 50% 50%, #fff6d0 ${m * 40}%, #ff8a00 ${m * 70}%, #3a1a05 ${m * 100}%)`, opacity: m }} />;
  if (at === 20) return <AbsoluteFill style={{ zIndex: 9, background: `linear-gradient(90deg, #1f5a25 ${k * 140 - 40}%, #3c8f33 ${k * 140 - 20}%, transparent ${k * 140}%)`, opacity: m * 1.6 }} />;
  if (at === 30) return <AbsoluteFill style={{ zIndex: 9, background: `conic-gradient(#0b1240 ${m * 360}deg, transparent ${m * 360}deg)`, opacity: Math.min(1, m * 1.5) }} />;
  if (at === 40) return <AbsoluteFill style={{ zIndex: 9, background: "#fff4dc", clipPath: `polygon(0 0, ${m * 140}% 0, ${m * 100}% 100%, 0 100%)`, opacity: Math.min(1, m * 1.4) }} />;
  return <AbsoluteFill style={{ zIndex: 9 }}>{[...Array(14)].map((_, i) => <div key={i} style={{ position: "absolute", left: (random(`g${i}${Math.floor(t * 40)}`) - 0.5) * 200 * m, top: i * 137, width: 1080, height: 137, background: i % 2 ? "#36f2a0" : "#ff2bd6", opacity: m * 0.85 }} />)}</AbsoluteFill>;
};

// ------------------------------------------------------------------ composition
export const ShootoutForever: React.FC = () => {
  useKidFont();
  const f = useCurrentFrame(); const t = f / FPS; const b = BLOCK(t);
  // loop: last half-second whips back into the Western duel at t≈0
  const home = t >= T.whipHome;
  const whip = t > T.whipHome - 0.15 && t < T.whipHome + 0.15 ? 1 - Math.abs(t - T.whipHome) / 0.15 : 0;

  const sfx: [string, number, number][] = [
    ["sfx/tick.wav", 0.05, 0.6], ["whoosh.wav", T.shot1, 0.8], ["pop.wav", T.shot1 + 0.25, 0.9], ["sfx/boing.wav", T.shot1 + 0.3, 0.6],
    ["whoosh.wav", T.shot2, 0.8], ["pop.wav", T.shot2 + 0.25, 0.9], ["sfx/boing.wav", T.shot2 + 0.3, 0.6], ["pop.wav", S("h_twenty") - 0.3, 0.6], ["sfx/horn.wav", T.twenty, 0.5],
    ["sfx/film_crackle.wav", 9.8, 0.5], ["whoosh.wav", 9.85, 0.7], ["sfx/crickets.wav", 10.2, 0.35], ["sfx/chime.wav", wIn("h_dec", "panthers"), 0.6], ["sfx/chime.wav", wIn("h_tied", "tied"), 0.6], ["pop.wav", S("z_long") - 0.2, 0.6], ["sfx/scrape.wav", 15.0, 0.25],
    ["whoosh.wav", 19.85, 0.8], ["sfx/tick.wav", 20.3, 0.5], ["sfx/tick.wav", 20.8, 0.5], ["sfx/tick.wav", 21.3, 0.5], ["sfx/chime.wav", S("h_eighteen") + 0.3, 0.5], ["sfx/boing.wav", T.again, 0.7], ["sfx/scrape.wav", 23.2, 0.35], ["pop.wav", T.foot + 0.05, 0.9], ["sfx/crowd.wav", T.foot + 0.2, 0.35],
    ["sfx/tape_rip.wav", 29.8, 0.3], ["sfx/snore.wav", 30.1, 0.6], ["sfx/chime.wav", wIn("h_forty", "forty"), 0.5], ["sfx/chime.wav", wIn("h_forty", "eleven"), 0.5], ["pop.wav", wIn("h_forty", "record"), 0.9], ["sfx/tick.wav", wIn("h_luongo", "stopped"), 0.5], ["sfx/crowd.wav", S("b_show") + 0.3, 0.4],
    ["sfx/vhs.wav", 39.8, 0.4], ["sfx/beep.mp3", 40.1, 0.6], ["sfx/beep.mp3", wIn("a_sign", "nick"), 0.6], ["pop.wav", T.sign, 1.0], ["sfx/beep.mp3", T.scores - 0.6, 0.7], ["whoosh.wav", T.scores - 0.55, 0.9], ["sfx/horn.wav", T.scores + 0.05, 0.7], ["sfx/crowd.wav", T.scores + 0.1, 0.6],
    ["sfx/vhs.wav", 49.8, 0.5], ["pop.wav", 50.1, 0.6], ["pop.wav", 51.3, 0.5], ["pop.wav", 53.0, 0.5], ["sfx/boing.wav", T.hundred, 0.6], ["sfx/tick.wav", T.hundred + 0.1, 0.5], ["sfx/crowd.wav", T.hundred + 0.9, 0.5], ["whoosh.wav", T.whipHome - 0.1, 0.9],
  ];

  return (
    <AbsoluteFill style={{ background: "#05020f", overflow: "hidden" }}>
      {(b === 0 || home) && <WesternBlock t={home ? 0 : t} />}
      {!home && b === 1 && <JungleBlock t={t} />}
      {!home && b === 2 && <TimeBlock t={t} />}
      {!home && b === 3 && <BedBlock t={t} />}
      {!home && b === 4 && <MissionBlock t={t} />}
      {!home && b === 5 && <FinaleBlock t={t} />}
      {!home && <Caption t={t} />}
      <Stinger t={t} />
      {whip > 0 && <AbsoluteFill style={{ zIndex: 9, background: "linear-gradient(90deg, transparent, #fff 40%, #ffb35c 60%, transparent)", opacity: whip }} />}
      <Watermark t={t} tag="ROUND 20" />

      {Object.keys(PLACE).map((id) => <Sequence key={id} from={Math.round(PLACE[id] * FPS)}><Audio src={staticFile("ep/shootout-forever.mp3")} startFrom={Math.max(0, Math.round((SRC[id][0] - 0.03) * FPS))} endAt={Math.round((SRC[id][1] + 0.08) * FPS)} /></Sequence>)}
      <Audio src={staticFile("music_shootout_forever.mp3")} volume={0.2} />
      {sfx.map(([s, at, v], i) => <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={150}><Audio src={staticFile(s)} volume={v} /></Sequence>)}
    </AbsoluteFill>
  );
};
