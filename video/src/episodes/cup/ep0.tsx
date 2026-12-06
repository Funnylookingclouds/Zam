// Part 0 – Cold open + start. Flash-forward (Cup sinking in a pool, Pucky skates in) → scratch-film REWIND →
// night shift in the neon arena: Zam drifts in and polishes, Agenty warns, ZOING – the Cup bounces into a time
// portal, Pucky pulls the lever "TIME TRAVEL – DO NOT PULL", VROOOM into the tunnel.
import React from "react";
import RAW from "../../data/cup/ep0_words.json";
import { Bubbles, Cup, W } from "../heads_cupday";
import { Bokeh, NeonArena, PoolTank, SpinCup } from "../pilot_cup_styles";
import { Big, Ctx, CupPart, INK, Octo, PartDef, Portal, Snow, Sparkle, St, camAt, clamp, ease, pop, remap, rnd } from "./kit";

const SHIFT = { h_portal: 1.0 };
const R = remap(RAW as W[], SHIFT);
const S = (id: string) => R.PLACE[id];
const E = (id: string) => R.PLACE[id] + R.SRC[id][1] - R.SRC[id][0];
const REW0 = 4.9, REW1 = 6.6;
const ZOING = E("z_lose") + 0.4, INPORTAL = ZOING + 1.1;
const PULL = E("z_dont") - 0.15;
const TOUT = PULL + 0.75;
const END = TOUT + 0.6;
export const CUP_EP0_FRAMES = Math.round(END * 60);

const scratchDefs = (ffr: number) => <defs>
  <filter id="scrE0" x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={(ffr % 3) + 1} result="n" />
    <feDisplacementMap in="SourceGraphic" in2="n" scale={9} xChannelSelector="R" yChannelSelector="G" result="d" />
    <feColorMatrix in="d" type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 0 1" result="lum" />
    <feConvolveMatrix in="lum" order={3} kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true" result="e" />
    <feColorMatrix in="e" type="matrix" values="0 0 0 0 1  0 0 0 0 0.93  0 0 0 0 0.7  5 0 0 0 0" result="lines" />
    <feGaussianBlur in="lines" stdDeviation={5} result="glow" />
    <feColorMatrix in="glow" type="matrix" values="0 0 0 0 1  0 0 0 0 0.35  0 0 0 0 0.6  0 0 0 1.4 0" result="glow2" />
    <feMerge><feMergeNode in="glow2" /><feMergeNode in="lines" /><feMergeNode in="lines" /></feMerge>
  </filter>
</defs>;

const build = ({ t, tq, ffr, draw }: Ctx) => {
  if (t < REW0) {
    // ---------- cold open: flash-forward ----------
    const sink = clamp((t - 0.3) / 4.0);
    const pin = clamp(t / 0.6), px = -260 + 640 * ease(pin, 0);
    const bin = clamp((t - S("b_how") + 0.45) / 0.4), bx = 1340 - 560 * ease(bin, 0);
    return {
      scene: <g transform={camAt(t, [[0, 540, 1100, 1.0], [S("p_pool") + 0.1, 400, 1050, 1.3], [S("b_how") - 0.05, 700, 1060, 1.3], [E("b_how") + 0.1, 540, 1100, 1.05]])}>
        <NeonArena t={tq} spot={t < S("b_how") ? px : bx} />
        <PoolTank t={tq} sink={sink} />
        <g transform={`translate(640,${1150 + sink * 330}) rotate(${sink * 25}) scale(0.5)`}><SpinCup t={tq} spin={t * 7} /></g>
        <g transform={`translate(640,${1250 + sink * 280})`}><Bubbles a={(t * 0.9) % 1.2} /></g>
        <g transform="translate(960,1500)"><Octo t={tq} s={0.45} /></g>
        {draw({ who: "pucky", x: px, y: 1010, s: 1.0, mood: t > 0.7 ? "shock" : "determined", skate: true, speed: pin < 1 ? 1 : 0, rot: pin < 1 ? 12 : t < 0.9 ? -14 : 0, spray: t - 0.6 })}
        {t > S("b_how") - 0.5 && draw({ who: "biscuit", x: bx, y: 1010, s: 0.95, mood: "tired", flip: true, skate: true, speed: bin < 1 ? 0.8 : 0, rot: bin < 1 ? -10 : 0, spray: t - S("b_how") - 0.05 })}
        <Bokeh t={t} seed={3} c={["#ff3fa4", "#3ad7ff", "#ffd23f"]} />
      </g>,
      over: <g>
        <Big x={720} y={1080} text="PLASK!" size={120} fill="#7fd0ff" rot={-8} sc={t > 0.3 && t < 1.2 ? pop(t - 0.3) : 0} />
        <Big x={520} y={980} text="SKRRRT!" size={96} fill="#fff" rot={6} sc={t > 0.6 && t < 1.3 ? pop(t - 0.6) : 0} />
        {t < 3.4 && <g><rect x={170} y={240} width={740} height={160} rx={26} fill="#ffd23f" stroke={INK} strokeWidth={10} transform={`rotate(-2 540 320) scale(${pop(t - 0.05)})`} style={{ transformOrigin: "540px 320px" }} />
          <Big x={540} y={350} text="WHERE'S THE CUP?!" size={84} fill="#fff" sw={12} rot={-2} sc={pop(t - 0.05)} /></g>}
      </g>,
    };
  }
  if (t < REW1) {
    // ---------- scratch-film rewind ----------
    return {
      scene: <g>
        {scratchDefs(ffr)}
        <rect width={1080} height={1920} fill="#050403" />
        {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={18} y={((i * 170 - tq * 900) % 2040 + 2040) % 2040 - 60} width={34} height={70} rx={8} fill="none" stroke="#f2e6c8" strokeWidth={3} opacity={0.5} />)}
        <g transform={`translate(540,700) rotate(${(rnd(ffr) - 0.5) * 3})`} filter="url(#scrE0)">
          <circle r={190} fill="#f2e6c8" /><circle r={172} fill="#050403" />
          {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={-6} y={-162} width={12} height={30} fill="#f2e6c8" transform={`rotate(${i * 30})`} />)}
          <rect x={-8} y={-145} width={16} height={155} fill="#ff4fa0" transform={`rotate(${-tq * 900})`} /><rect x={-10} y={-100} width={20} height={110} fill="#3ad7ff" transform={`rotate(${-tq * 75})`} />
        </g>
        <g filter="url(#scrE0)">
          {draw({ who: "pucky", x: 300 + Math.sin(t * 3) * 40, y: 1200, s: 0.7, mood: "dizzy", rot: -tq * 400 }, "sp")}
          {draw({ who: "biscuit", x: 780, y: 1120 + Math.sin(t * 4) * 40, s: 0.7, mood: "grumpy", rot: tq * 300 }, "sb")}
        </g>
      </g>,
      over: <g transform={`translate(${(rnd(ffr * 2) - 0.5) * 10},0)`}>
        <Big x={540} y={310} text="◀◀ REWIND" size={128} fill="#050403" stroke="#ff4fa0" sw={8} ls={6} />
        <Big x={540} y={400} text="24 HOURS EARLIER" size={56} fill="#050403" stroke="#3ad7ff" sw={5} ls={8} />
        {Array.from({ length: 5 }).map((_, i) => { const x = rnd(ffr * 7 + i) * 1080; return <path key={i} d={`M${x} 0 l${(rnd(i + ffr) - 0.5) * 40} 1920`} stroke="#f2e6c8" strokeWidth={1 + rnd(i * 9 + ffr) * 3} opacity={0.35} />; })}
        {t - REW0 < 0.12 && <rect width={1080} height={1920} fill="#f2e6c8" opacity={1 - (t - REW0) / 0.12} />}
      </g>,
    };
  }
  // ---------- night shift in the arena ----------
  const zin = clamp((t - REW1) / 0.6);
  const zx = -200 + 980 * ease(zin, 0);
  const pulled = t >= PULL;
  const suck = pulled ? clamp((t - PULL - 0.1) / 0.6) : 0;
  const portalK = t >= ZOING + 0.3 ? clamp((t - ZOING - 0.3) / 0.3) : 0;
  const PX = 540, PY = 1050;
  // Cup path: on pedestal → in Zam's glove (z_lose) → ZOING arc → into portal
  let cupX = 540, cupY = 1250 - Math.sin(t * 3) * 10, cupS = 0.5, cupR = 0;
  if (t >= S("z_lose") - 0.2 && t < ZOING) { cupX = 650; cupY = 1180; cupR = Math.sin(t * 8) * 10; }
  if (t >= ZOING) { const k = clamp((t - ZOING) / (INPORTAL - ZOING)); cupX = 650 + (PX - 650) * k + Math.sin(k * 9) * 30; cupY = 1180 - Math.sin(k * Math.PI) * 420 + (PY - 1180) * k; cupR = k * 720; cupS = 0.5 * (1 - k * 0.6); }
  const cupGone = t >= INPORTAL;
  const polish = t >= E("z_night") - 0.3 && t < S("z_lose") - 0.2;
  const sx = (who: string, base: number) => (pulled ? base + (PX - base) * suck : base);
  const sy = (base: number) => (pulled ? base + (PY - base) * suck : base);
  const ss = (s: number) => (pulled ? s * (1 - suck * 0.85) : s);
  const spinR = (r: number) => (pulled ? r + suck * 720 : r);
  const agIn = t >= S("a_final") - 0.4;
  const hIn = t >= S("h_portal") - 0.3, cIn = t >= S("c_back") - 0.3;
  const pk = clamp((t - S("p_lever") + 0.5) / 0.5), pX = 360 + (410 - 360) * ease(pk, 0), pY = 1150 + (1400 - 1150) * ease(pk, 0);
  return {
    scene: <g transform={camAt(t, [[REW1, 540, 1150, 1.0], [S("z_night"), 700, 1250, 1.25], [S("a_final") - 0.05, 330, 1300, 1.3], [S("z_lose") - 0.05, 700, 1250, 1.3], [ZOING, 640, 1150, 1.0], [S("h_portal") - 0.05, 300, 1150, 1.35], [S("c_back") - 0.05, 900, 1150, 1.35], [S("p_lever") - 0.05, 640, 1300, 1.25], [PULL, 640, 1150, 1.0]])}>
      <NeonArena t={tq} spot={zin < 1 ? zx : 650} />
      <rect width={1080} height={920} fill="#05020f" opacity={0.35} />
      {/* pedestal */}
      <rect x={430} y={1240} width={220} height={150} rx={14} fill="#3a2a6e" stroke={INK} strokeWidth={8} />
      <Portal x={PX} y={PY} t={t} w={190} k={pulled ? 1 + suck * 0.6 : portalK} />
      {!cupGone && <g transform={`translate(${cupX},${cupY}) rotate(${cupR}) scale(${cupS})`}><SpinCup t={tq} spin={t * 5} /></g>}
      {polish && <Sparkle x={540} y={1100} t={t} n={7} r={170} />}
      {hIn && draw({ who: "helmy", x: sx("h", 150), y: sy(1150), s: ss(0.62), mood: "shock", hop: pop(t - S("h_portal") + 0.3) * 0, rot: spinR(0), dim: !hIn })}
      {cIn && draw({ who: "clubby", x: sx("c", 940), y: sy(1150), s: ss(0.62), mood: t > E("c_back") - 0.6 ? "proud" : "talk", rot: spinR(0) })}
      {(t >= S("p_lever") - 0.5) && draw({ who: "pucky", x: sx("p", pX), y: sy(pY), s: ss(0.85), mood: pulled ? "laugh" : "wow", skate: true, speed: pk < 1 ? 1 : 0, rot: spinR(pk < 1 ? 12 : 0) })}
      {agIn && draw({ who: "agenty", x: sx("a", 250), y: sy(1420), s: ss(0.88), mood: t >= ZOING ? "shock" : t > E("a_final") - 0.5 ? "angry" : "smug", rot: spinR(0) })}
      {/* Zam with lever */}
      <g>
        {draw({ who: "zam", x: sx("z", zx), y: sy(1400), s: ss(1.0), mood: pulled ? "scared" : t >= S("z_dont") ? "shock" : t >= ZOING ? "sweat" : t >= S("z_lose") ? "laugh" : "talk", rot: spinR(zin < 1 ? -20 + zin * 20 : polish ? Math.sin(t * 6) * 4 : 0), speed: zin < 1 ? 1 : 0, spray: t - REW1 - 0.6 })}
        {!pulled && t >= S("p_lever") - 0.6 && <g transform={`translate(${zx - 210},1310)`}>
          <path d={`M0 60 L${t >= PULL - 0.1 ? 40 : -30} -40`} stroke={INK} strokeWidth={14} strokeLinecap="round" /><circle cx={t >= PULL - 0.1 ? 40 : -30} cy={-46} r={20} fill="#e63946" stroke={INK} strokeWidth={5} />
          <g transform="translate(-40,-170) rotate(-4)"><rect x={-130} y={-50} width={260} height={100} rx={10} fill="#ffd23f" stroke={INK} strokeWidth={6} /><text y={-8} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={34} fill={INK}>TIME TRAVEL</text><text y={32} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={28} fill="#c62828">DO NOT PULL!</text></g>
        </g>}
      </g>
      <Snow x={zx + 60} y={1560} age={t - REW1 - 0.6} n={18} dir={1} />
    </g>,
    over: <g>
      <Big x={540} y={960} text="SKRRRT!" size={100} fill="#fff" rot={-6} sc={t > REW1 + 0.55 && t < REW1 + 1.2 ? pop(t - REW1 - 0.55) : 0} />
      <Big x={540} y={900} text="ZOING!" size={140} fill="#3ad7ff" rot={-8} sc={t >= ZOING && t < ZOING + 0.9 ? pop(t - ZOING) : 0} />
      <Big x={540} y={900} text="VROOOM!" size={150} fill="#ffd23f" rot={6} sc={pulled ? pop(t - PULL) : 0} />
    </g>,
  };
};

const styleAt = (t: number): St => (t >= REW0 && t < REW1 ? "scratch" : "arena");
export const DEF0: PartDef = {
  id: "ep0", words: RAW as W[], shift: SHIFT, audio: "ep/cup_ep0.mp3", music: "music_cup_ep0.mp3", end: END, chapter: 0, octoBefore: 0, octoAt: 1.6,
  style: styleAt, build, tunnelOut: TOUT, title: "LOST THE CUP · 1",
  musicVol: (t, sp) => (t >= REW0 && t < REW1 ? 0.5 : sp ? 0.4 : 0.75),
  sfx: [["sfx/scrape.wav", 0.4, 0.5], ["sfx/splash.wav", 0.3, 0.5], ["sfx/scrape.wav", S("b_how") - 0.1, 0.4],
    ["sfx/scratch.wav", REW0, 0.55], ["sfx/film_crackle.wav", REW0, 0.35, 100], ["sfx/scrape.wav", REW1 + 0.4, 0.5], ["sfx/chime.wav", E("z_night") - 0.2, 0.4],
    ["sfx/boing.wav", ZOING, 0.55], ["sfx/boing.wav", ZOING + 0.45, 0.4], ["brand/riser.wav", ZOING + 0.3, 0.3], ["brand/impact.wav", INPORTAL, 0.5],
    ["sfx/honk.wav", PULL, 0.45], ["brand/riser.wav", PULL, 0.4]],
};
export const CupEp0: React.FC = () => <CupPart def={DEF0} />;
