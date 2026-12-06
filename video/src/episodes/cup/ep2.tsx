// Part 2 – Ottawa, 1905 – 1920s newsreel style (sepia, film grain, spinning newspaper).
// Legend (not proven): a player kicked the Cup onto the frozen Rideau Canal; found the next day (Ottawa Citizen / SI Vault).
import React from "react";
import RAW from "../../data/cup/ep2_words.json";
import { Cup, W } from "../heads_cupday";
import { Big, ClubbyPhoto, Ctx, CupPart, INK, Octo, PartDef, Portal, Snow, Zap, camAt, clamp, ease, pop, remap, rnd } from "./kit";

const SHIFT = { h_found: 1.5, p_gotcha: 1.0 };
const R = remap(RAW as W[], SHIFT);
const S = (id: string) => R.PLACE[id];
const E = (id: string) => R.PLACE[id] + R.SRC[id][1] - R.SRC[id][0];
const KICK = S("h_canal") - 0.1, LAND = KICK + 1.6;
const ZAPT = E("p_gotcha") + 0.1;
const TOUT = E("h_road") + 0.35;
const END = TOUT + 0.6;
export const CUP_EP2_FRAMES = Math.round(END * 60);
const DK = "#1f1810";

/** generic old-time player silhouette (no likeness): flat cap, sweater, stick */
const Old: React.FC<{ x: number; y: number; s?: number; arm?: number; leg?: number; t: number; i: number }> = ({ x, y, s = 1, arm = 0, leg = 0, t, i }) => (
  <g transform={`translate(${x},${y - Math.abs(Math.sin(t * 6 + i)) * 10}) scale(${s})`}>
    <rect x={-40} y={-120} width={80} height={130} rx={30} fill="#2a2420" />
    <path d={`M-20 8 L-26 90 M20 8 L${20 + leg * 70} ${90 - leg * 40}`} stroke="#2a2420" strokeWidth={22} strokeLinecap="round" />
    <circle cx={0} cy={-150} r={34} fill="#2a2420" /><path d="M-38 -160 Q0 -200 40 -162 L56 -156 Z" fill="#1a1512" />
    <path d={`M30 -90 L${70 + arm * 20} ${-150 - arm * 60}`} stroke="#2a2420" strokeWidth={18} strokeLinecap="round" />
    <path d="M-34 -80 L-60 60 L-20 70" stroke="#5a4a3a" strokeWidth={10} fill="none" strokeLinecap="round" />
  </g>
);

const build = ({ t, tq, ffr, draw }: Ctx) => {
  const zapped = t >= ZAPT;
  const canal = t >= E("b_out") + 0.3;
  // Cup path
  let cx = 640, cy = 1060, cr = 0, cs = 0.38;
  if (!canal) { cx = 540; cy = 860 - Math.abs(Math.sin(t * 6)) * 30; cs = 0.42; }
  else if (t < KICK) { cx = 470; cy = 1420; }
  else if (t < LAND) { const k = clamp((t - KICK) / (LAND - KICK)); const kk = ease(k, 0); cx = 470 + 330 * kk; cy = 1420 - Math.sin(k * Math.PI) * 650 - 90 * kk; cr = k * 540; }
  else { const k = clamp((t - LAND) / 4.5); cx = 800 + 140 * Math.sin(k * 2.4); cy = 1330 + Math.sin(k * 6) * 10; cr = k * 300; }
  if (t >= S("h_found") - 0.2 && t < S("p_gotcha") - 1.4) { cx = 900; cy = 1180; cr = -70; }
  // Zam drifting donuts after the cup
  const zk = clamp((t - S("z_ice") - 0.2) / (S("h_found") - S("z_ice") - 0.2));
  const zx = 380 + 300 * zk - Math.cos(zk * Math.PI * 4) * 140, zy = 1380 - Math.sin(zk * Math.PI * 4) * 90;
  const pk = clamp((t - (S("p_gotcha") - 1.4)) / 1.3), px = -200 + 1000 * ease(pk, 0);
  const caught = t >= S("p_gotcha");
  if (caught) { cx = 800; cy = 1180; cr = 0; }
  const cupShow = !zapped;
  return {
    scene: <g transform={camAt(t, [[0, 540, 960, 1.0], [S("b_out") - 0.05, 540, 1000, 1.15], [canal ? E("b_out") + 0.3 : 99, 540, 960, 1.0], [S("h_legend") - 0.05, 420, 1150, 1.25], [KICK - 0.05, 540, 1050, 1.0], [S("z_ice") - 0.05, 540, 1150, 1.0], [S("c_kick") - 0.05, 300, 1200, 1.25], [S("p_gotcha") - 1.4, 540, 1150, 1.0], [S("a_where") - 0.05, 300, 1200, 1.2], [S("h_road") - 0.05, 640, 1150, 1.15]])}>
      <g filter="url(#retroInk)">
        <rect width={1080} height={1920} fill="#cdd6db" />
        <rect y={0} width={1080} height={900} fill="#6f7c88" />
        {Array.from({ length: 30 }).map((_, i) => <circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 3) * 800} r={2 + rnd(i) * 3} fill="#fff" />)}
        {!canal ? <g>
          {/* party hall */}
          <rect x={60} y={420} width={960} height={620} fill="#4a4038" />
          {[0, 1, 2, 3].map((i) => <rect key={i} x={110 + i * 230} y={480} width={170} height={220} fill="#e8d8a8" stroke={DK} strokeWidth={8} />)}
          {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M${80 + i * 80} 440 q40 ${30 + Math.sin(t * 3 + i) * 10} 80 0`} stroke="#d8c890" strokeWidth={6} fill="none" />)}
          <rect y={1040} width={1080} height={880} fill="#8a7a66" />
          {[[160, 1060, 0], [320, 1040, 1], [760, 1040, 2], [920, 1060, 3]].map(([x, y, i]) => <Old key={i} x={x} y={y} s={1.1} t={t} i={i} arm={Math.sin(t * 8 + i)} />)}
          {cupShow && <g transform={`translate(${cx},${cy}) scale(${cs})`}><Cup t={tq} /></g>}
          {draw({ who: "pucky", x: 300, y: 1350, s: 0.95, mood: t > S("b_out") ? "wow" : "laugh", hop: t < S("b_out") ? Math.abs(Math.sin(t * 8)) * 40 : 0 })}
          {draw({ who: "biscuit", x: 790, y: 1350, s: 0.95, mood: t > S("b_out") ? "tired" : "smug", flip: true })}
        </g> : <g>
          {/* buildings + frozen canal at night */}
          {[[60, 520, 170, 380], [250, 600, 130, 300], [420, 470, 220, 430], [700, 560, 140, 340], [860, 500, 180, 400]].map(([x, y, w, h], i) => <g key={i}><rect x={x} y={y} width={w} height={h} fill="#3b434c" />{Array.from({ length: 6 }).map((_, k) => <rect key={k} x={x + 20 + (k % 2) * (w / 2)} y={y + 30 + Math.floor(k / 2) * 80} width={26} height={40} fill={(i + k) % 3 ? "#e8e2c8" : "#3b434c"} />)}</g>)}
          {[200, 880].map((x) => <g key={x}><path d={`M${x} 1100 V880`} stroke={DK} strokeWidth={10} /><circle cx={x} cy={870} r={22} fill="#fff6c8" /></g>)}
          <path d="M0 900 Q540 860 1080 900 V1120 H0 Z" fill="#f4f6f7" />
          <rect y={1100} width={1080} height={420} fill="#dfe8ee" />
          <text x={540} y={1150} textAnchor="middle" fontFamily="Georgia, serif" fontSize={30} letterSpacing={10} fill="#8a98a4">RIDEAU CANAL</text>
          {Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M${(i * 160 - tq * 300) % 1300 - 100} ${1200 + (i % 3) * 100} h120`} stroke="#fff" strokeWidth={8} strokeLinecap="round" />)}
          {zk > 0 && <path d={`M200 1500 ${Array.from({ length: 30 }).map((_, i) => { const k = (i / 29) * zk; return `L${380 + 300 * k - Math.cos(k * Math.PI * 4) * 140} ${1500 - Math.sin(k * Math.PI * 4) * 90}`; }).join(" ")}`} stroke="#9aa9b5" strokeWidth={10} fill="none" />}
          <path d="M0 1500 Q540 1460 1080 1500 V1920 H0 Z" fill="#f4f6f7" />
          <path d="M760 1240 Q900 1120 1080 1150 V1250 Z" fill="#fff" stroke="#9aa9b5" strokeWidth={5} />
          <g transform="translate(1010,1200)"><Octo t={tq} s={0.36} /></g>
          {t < KICK + 0.4 && <Old x={300} y={1330} s={1.0} t={t * 0.2} i={7} leg={t >= KICK - 0.3 ? clamp((t - KICK + 0.3) / 0.3) : -0.2} />}
          {cupShow && <g transform={`translate(${cx},${cy}) rotate(${cr}) scale(${cs})`}><Cup t={tq} /></g>}
          {t >= S("h_legend") - 0.3 && t < S("z_ice") - 0.3 && draw({ who: "helmy", x: 760, y: 1360, s: 0.85, mood: t >= LAND ? "shock" : "talk", flip: true })}
          {t >= S("z_ice") - 0.3 && t < S("h_found") + 0.6 && <g>
            {Array.from({ length: 8 }).map((_, i) => { const a = (tq * 2.4 + i / 8) % 1; return <circle key={i} cx={zx - 120 - a * 200} cy={zy + 110 - a * 80} r={30 + a * 60} fill="#fff" opacity={(1 - a) * 0.9} />; })}
            {draw({ who: "zam", x: zx, y: zy, s: 0.95, mood: zk > 0.85 ? "dizzy" : "laugh", rot: zk * 720 * (zk > 0.85 ? 1 : 0.3) - 20 })}
          </g>}
          {t >= S("h_found") - 0.2 && t < S("c_kick") - 0.3 && draw({ who: "helmy", x: 330, y: 1360, s: 0.85, mood: "talk" }, "h2")}
          {t >= S("c_kick") - 0.3 && t < S("p_gotcha") - 1.4 && draw({ who: "clubby", x: 300, y: 1330, s: 0.75, mood: t > S("c_kick") + 1.4 ? "sweat" : "proud" })}
          {t >= S("p_gotcha") - 1.4 && t < S("a_where") - 0.3 && draw({ who: "pucky", x: caught ? Math.min(px, 760) : px, y: 1380, s: 0.85, mood: caught ? "laugh" : "determined", skate: true, speed: pk < 1 ? 1 : 0, rot: pk < 1 ? 14 : 0, spray: t - S("p_gotcha") })}
          {t >= S("a_where") - 0.3 && draw({ who: "agenty", x: 300, y: 1360, s: 0.85, mood: "shock" })}
          {t >= S("h_road") - 0.3 && draw({ who: "helmy", x: 780, y: 1360, s: 0.85, mood: "talk", flip: true }, "h3")}
          <Portal x={800} y={1250} t={t} w={170} k={t >= ZAPT - 0.1 ? clamp((t - ZAPT + 0.1) / 0.3) : 0} />
          <Snow x={cx} y={cy} age={t - LAND} n={16} />
        </g>}
      </g>
    </g>,
    over: <g>
      {/* spinning newspaper intro */}
      {t < 1.9 && (() => { const sp = clamp(t / 0.5); const out = t > 1.5 ? (t - 1.5) / 0.4 : 0; return <g transform={`translate(540,${900 - out * 1400}) rotate(${(1 - sp) * 720}) scale(${ease(sp, 1.2) * 0.9})`} filter="url(#retroInk)">
        <rect x={-430} y={-560} width={860} height={1120} fill="#f1ead8" stroke={DK} strokeWidth={8} />
        <text y={-440} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={84} fill={DK}>The Daily Puck</text>
        <path d="M-390 -410 H390 M-390 -400 H390" stroke={DK} strokeWidth={4} />
        <text y={-320} textAnchor="middle" fontFamily="Georgia, serif" fontSize={40} fill={DK}>OTTAWA · 1905 · EXTRA!</text>
        <text y={-150} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={900} fontSize={112} fill={DK}>CHAMPIONS</text>
        <text y={-20} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={900} fontSize={112} fill={DK}>CELEBRATE!</text>
        {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={-390 + (i % 3) * 270} y={80 + Math.floor(i / 3) * 140} width={240} height={14} fill={DK} opacity={0.35} />)}
      </g>; })()}
      <Big x={540} y={900} text="BOOOT!" size={150} fill="#efe4cc" stroke={DK} rot={-8} sc={t >= KICK && t < KICK + 0.9 ? pop(t - KICK) : 0} />
      <Big x={800} y={1100} text="KLONK!" size={120} fill="#efe4cc" stroke={DK} rot={8} sc={t >= LAND && t < LAND + 0.8 ? pop(t - LAND) : 0} />
      <Big x={540} y={1000} text="WHEEE!" size={110} fill="#efe4cc" stroke={DK} rot={-6} sc={t > S("z_ice") + 1.8 && t < S("h_found") - 0.2 ? pop(t - S("z_ice") - 1.8) : 0} />
      {t >= S("h_found") - 0.2 && t < S("c_kick") - 0.3 && <g transform={`translate(800,960) rotate(-8) scale(${pop(t - S("h_found") + 0.2)})`}><rect x={-200} y={-60} width={400} height={110} fill="#f1ead8" stroke={DK} strokeWidth={6} /><text y={14} textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontWeight={700} fontSize={54} fill={DK}>Next day…</text></g>}
      <ClubbyPhoto age={t >= S("c_kick") + 0.3 && t < S("p_gotcha") - 1.4 ? t - S("c_kick") - 0.3 : -1} x={760} y={800} t={t} cap="C. Clubby, 1905" prop="boot" s={0.9} />
      <Zap age={t - ZAPT} x={800} y={1150} />
      {t > S("p_gotcha") && t < ZAPT && <Big x={760} y={1000} text="GOTCHA!" size={90} fill="#efe4cc" stroke={DK} sw={10} />}
    </g>,
  };
};

export const DEF2: PartDef = {
  id: "ep2", words: RAW as W[], shift: SHIFT, audio: "ep/cup_ep2.mp3", music: "music_cup_ep2.mp3", end: END, chapter: 2, octoBefore: 2, octoAt: E("b_out") + 0.4,
  style: "news", build, tunnelIn: true, tunnelOut: TOUT, title: "LOST THE CUP · 3",
  quiz: { at: E("h_legend") + 0.3, q: "WHERE DID IT LAND?", dur: S("h_canal") - E("h_legend") - 0.45 },
  cards: [{ from: S("h_found") + 0.4, to: S("c_kick") - 0.2, big: "LEGEND: KICKED ONTO THE CANAL", small: "Ottawa · 1905 · found the next day", src: "Ottawa Citizen", top: 300 }],
  sfx: [["sfx/horn.wav", 0.1, 0.35], ["sfx/film_crackle_long.wav", 0, 0.25, 2000], ["sfx/crowd.wav", 1.6, 0.3],
    ["brand/impact.wav", KICK, 0.6], ["brand/riser.wav", KICK + 0.1, 0.3], ["brand/impact.wav", LAND, 0.5], ["sfx/scrape.wav", LAND + 0.1, 0.4],
    ["sfx/honk.wav", S("z_ice") + 0.3, 0.35], ["sfx/scrape.wav", S("z_ice") + 0.5, 0.45, 120], ["sfx/boing.wav", S("h_found") - 0.5, 0.35],
    ["sfx/shutter.mp3", S("c_kick") + 0.3, 0.45], ["brand/rimshot.wav", E("c_kick") + 0.05, 0.35], ["sfx/scrape.wav", S("p_gotcha") - 1.4, 0.5], ["brand/impact.wav", ZAPT, 0.6]],
};
export const CupEp2: React.FC = () => <CupPart def={DEF2} />;
