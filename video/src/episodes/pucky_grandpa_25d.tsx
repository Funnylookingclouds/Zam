/** ZAM 2.0 – "Pucky's Great-Great-Grandpa". Fact: Mar 3, 1875, Victoria Skating Rink, Montreal – first recorded indoor hockey
 *  game; the ball was replaced by a wooden disc (HISTORY.com); the Gazette reported about 40 spectators; it reportedly ended
 *  in a fight ("a little bit of violence"). Sources: HISTORY.com, NHL.com, Wikipedia. */
import React from "react";
import { AbsoluteFill, interpolate, random } from "remotion";
import words from "../data/gpa_words.json";
import { HAND, clamp } from "../presenter/kit";
import { FONT } from "../theme";
import { Mascot } from "../mascots/Gang";
import { Cut, Diorama, SplitDepth, dframe } from "../hl3d/Diorama";
import { Octo } from "../hl3d/Camp";
import { Confetti, Dust, FG, Jumbo, LED, Pop, Spot, Trail, back, camAt, makeArena2, makeKit, type Shot2, type Wd } from "../zam/Arena2";

const WORDS = words as Wd[];
const { seg, wordAt, G } = makeKit(WORDS);
const S = { meet: seg("p_meet"), wood: seg("b_wood"), hand: seg("p_handsome"), y75: seg("h_1875"), disc: seg("h_disc"), why: seg("z_why"), ctrl: seg("h_control"), saved: seg("p_saved"), forty: seg("h_forty"), club: seg("b_club"), fight: seg("h_fight"), did: seg("z_did"), shot: seg("p_shot"), runs: seg("b_runs") };
const cut = (x: { a: number }) => Math.max(0, x.a - 0.15);
const shotT = wordAt("p_shot", 5), discT = wordAt("h_disc", 6), ballT = wordAt("h_control", 1);

/** Grandpa: a wooden disc with a handlebar moustache and a monocle. */
const Grandpa: React.FC<{ s?: number; band?: boolean }> = ({ s = 200, band }) => (
  <svg width={s} height={s * 0.7} viewBox="0 0 200 140">
    <ellipse cx={100} cy={86} rx={92} ry={44} fill="#92400e" stroke="#2b2622" strokeWidth={6} />
    <ellipse cx={100} cy={70} rx={92} ry={44} fill="#b45309" stroke="#2b2622" strokeWidth={6} />
    {[0, 1, 2].map((i) => <ellipse key={i} cx={100} cy={70} rx={70 - i * 20} ry={32 - i * 9} fill="none" stroke="#78350f" strokeWidth={3} opacity={0.6} />)}
    <circle cx={72} cy={58} r={9} fill="#111" /><circle cx={128} cy={58} r={14} fill="none" stroke="#fde047" strokeWidth={4} /><circle cx={128} cy={58} r={8} fill="#111" />
    <path d="M60 86 Q80 70 100 82 Q120 70 140 86 Q120 80 100 90 Q80 80 60 86 Z" fill="#e5e7eb" stroke="#2b2622" strokeWidth={4} />
    {band && <rect x={40} y={34} width={60} height={16} fill="#fff" stroke="#111" strokeWidth={3} transform="rotate(-18 70 42)" />}
  </svg>
);
const Portrait: React.FC<{ w?: number; glow?: boolean; band?: boolean }> = ({ w = 340, glow, band }) => (
  <div style={{ width: w, height: w * 1.15, background: "linear-gradient(135deg,#fde047,#a16207)", border: "8px solid #2b2622", borderRadius: 18, padding: w * 0.08, boxSizing: "border-box", boxShadow: glow ? "0 0 70px #facc15" : "0 14px 0 #0006" }}>
    <div style={{ width: "100%", height: "100%", background: "radial-gradient(#f5e6c4,#c8a46a)", border: "6px solid #2b2622", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", filter: "sepia(0.4)" }}>
      <Grandpa s={w * 0.62} band={band} /><div style={{ fontFamily: HAND, fontSize: w * 0.09, color: "#5b4636", marginTop: 6 }}>Grandpa · 1875</div>
    </div>
  </div>
);
const Flashback: React.FC<{ t: number; at: number; year: string; src: string; children: React.ReactNode }> = ({ t, at, year, src, children }) => {
  const k = interpolate(t, [at, at + 0.35], [0, 1], back);
  return (
    <div style={{ position: "absolute", left: 100, top: 380, width: 880, height: 760, transform: `rotate(${-3 + (1 - k) * 20}deg) scale(${k})`, zIndex: 4, background: "#f3e7c9", padding: 24, boxSizing: "border-box", boxShadow: "0 30px 60px #000a", border: "4px solid #2b2622" }}>
      <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", filter: "sepia(0.65)", border: "4px solid #2b2622", background: "#e7e5e4" }}>{children}</div>
      <div style={{ position: "absolute", right: -30, top: -40, background: "#ef4444", color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 64, padding: "4px 22px", transform: "rotate(8deg)", border: "5px solid #2b2622" }}>{year}</div>
      <div style={{ position: "absolute", left: 24, bottom: -4, fontFamily: HAND, fontSize: 32, color: "#5b4636" }}>true story · source: {src}</div>
    </div>
  );
};
const Skater: React.FC<{ x: number; y: number; c: string; flip?: boolean }> = ({ x, y, c, flip }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 90, height: 200, transform: flip ? "scaleX(-1)" : undefined }}>
    <div style={{ position: "absolute", left: 20, top: 0, width: 50, height: 56, borderRadius: "48%", background: "#f1c9a5", border: "4px solid #111" }}><div style={{ position: "absolute", left: -4, top: -12, width: 56, height: 20, background: "#111", borderRadius: 6 }} /></div>
    <div style={{ position: "absolute", left: 10, top: 54, width: 70, height: 90, background: c, border: "4px solid #111", borderRadius: "18px 18px 6px 6px" }} />
    <div style={{ position: "absolute", left: 20, top: 140, width: 18, height: 56, background: "#111" }} /><div style={{ position: "absolute", left: 52, top: 140, width: 18, height: 56, background: "#111" }} />
    <div style={{ position: "absolute", left: 70, top: 90, width: 10, height: 120, background: "#a16207", border: "3px solid #111", transform: "rotate(-30deg)", transformOrigin: "50% 0" }} />
  </div>
);
const Rink1875: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#78716c 0 44%,#f5f5f4 44%)" }}>
    {[...Array(5)].map((_, i) => <div key={i} style={{ position: "absolute", left: 40 + i * 170, top: 30, width: 120, height: 240, borderRadius: "60px 60px 0 0", border: "8px solid #44403c", background: "#a8a29e" }} />)}
    {[...Array(4)].map((_, i) => <div key={i} style={{ position: "absolute", left: 120 + i * 190, top: 270, width: 22, height: 22, borderRadius: 11, background: "#fde68a", boxShadow: "0 0 30px 10px #fde68a" }} />)}
    <div style={{ position: "absolute", left: 180, top: 300, width: 460, height: 64, background: "#292524", border: "5px solid #111", color: "#fde68a", fontFamily: FONT, fontWeight: 900, fontSize: 34, display: "flex", alignItems: "center", justifyContent: "center", whiteSpace: "nowrap" }}>VICTORIA SKATING RINK</div>
    <Skater x={140} y={400} c="#b91c1c" /><Skater x={560} y={410} c="#1e3a8a" flip /><Skater x={350} y={440} c="#b91c1c" />
    <div style={{ position: "absolute", left: 440 + Math.sin(t * 3) * 80, top: 600 }}><Grandpa s={90} /></div>
  </div>
);
const Brawl: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "relative", width: 600, height: 420 }}>
    {[...Array(9)].map((_, i) => <div key={i} style={{ position: "absolute", left: 60 + (i % 3) * 150 + Math.sin(t * 7 + i) * 30, top: 60 + Math.floor(i / 3) * 90 + Math.cos(t * 6 + i) * 20, width: 220, height: 180, borderRadius: "50%", background: "#e7e5e4", border: "6px solid #78716c" }} />)}
    {[...Array(6)].map((_, i) => <div key={`l${i}`} style={{ position: "absolute", left: 100 + random(`bl${i}`) * 380, top: 40 + random(`bt${i}`) * 300, width: 60, height: 14, background: "#111", borderRadius: 7, transform: `rotate(${t * 300 + i * 60}deg)` }} />)}
    {["POW", "BAM", "!!"].map((w, i) => <div key={w} style={{ position: "absolute", left: 40 + i * 200, top: 20 + (i % 2) * 300, fontFamily: FONT, fontWeight: 900, fontSize: 64, color: "#fde047", WebkitTextStroke: "6px #111", paintOrder: "stroke fill", transform: `rotate(${(i - 1) * 14}deg) scale(${1 + 0.15 * Math.sin(t * 12 + i)})` }}>{w}</div>)}
  </div>
);
const Crowd40: React.FC = () => (
  <div style={{ display: "flex", flexWrap: "wrap", width: 520, gap: 6 }}>{[...Array(40)].map((_, i) => <div key={i} style={{ width: 46, height: 46, borderRadius: "50% 50% 8px 8px", background: ["#ef4444", "#3b82f6", "#a855f7", "#10b981", "#f59e0b"][i % 5], border: "3px solid #111" }} />)}</div>
);

const SHOTS: Shot2[] = [
  { from: 0, Comp: ({ t }) => { const cam = camAt(t, 0, cut(S.wood), dframe(0, -300, -820, 950, 830, { rx: -3 }), dframe(0, -300, -820, 780, 815));
    return <><Diorama cam={cam} t={t} cheer={0.8} jumbo={<Jumbo text="FAMILY TREE" />}><G who="pucky" t={t} cam={cam} x={-220} z={-800} size={380} mood="proud" /><Cut x={220} z={-820} y={-20} cam={cam} size={330} toon><div style={{ transform: `rotate(${Math.sin(t * 2) * 3}deg) scale(${interpolate(t, [0.2, 0.5], [0.4, 1], back)})` }}><Portrait w={330} glow /></div></Cut><Cut x={-620} z={-1350} y={-180} cam={cam} size={90} shadow={false} toon><Octo t={t} s={90} /></Cut></Diorama><Spot x={620} on={1} color="#fde68a" /><FG t={t} kind="pucks" /></>; } },
  { from: cut(S.wood), Comp: ({ t }) => { const cam = camAt(t, cut(S.wood), cut(S.hand), dframe(0, -280, -820, 640, 780), dframe(0, -280, -820, 530, 770));
    return <><Diorama cam={cam} t={t} cheer={0.1} jumbo={<Jumbo text="IT'S WOOD." />}><G who="biscuit" t={t} cam={cam} x={0} z={-820} size={440} mood="tired" /></Diorama><Spot x={540} on={1} /></>; } },
  { from: cut(S.hand), Comp: ({ t }) => { const cam = camAt(t, cut(S.hand), cut(S.y75), dframe(60, -280, -800, 720, 790), dframe(60, -280, -800, 580, 778));
    return <><Diorama cam={cam} t={t} cheer={0.6} jumbo={<Jumbo text="HANDSOME" small="(DEBATABLE)" />}><G who="pucky" t={t} cam={cam} x={-120} z={-800} size={400} mood="love" /><Cut x={230} z={-820} y={-40} cam={cam} size={260} toon><Portrait w={260} glow /></Cut></Diorama><Spot x={480} on={1} color="#fbcfe8" /></>; } },
  { from: cut(S.y75), whip: 1, Comp: ({ t }) => { const cam = dframe(0, -300, -800, 1300, 860);
    return <><Diorama cam={cam} t={t} jumbo={<Jumbo text="MARCH 3, 1875" />}><G who="helmy" t={t} cam={cam} x={-320} z={-800} size={340} mood="talk" /></Diorama><AbsoluteFill style={{ background: "#0007" }} /><Flashback t={t} at={cut(S.y75) + 0.15} year="1875" src="HISTORY.com / NHL.com"><Rink1875 t={t} /></Flashback></>; } },
  { from: cut(S.disc), Comp: ({ t }) => { // SPLIT DEPTH #1 – the ball bounces out of the frame, Grandpa slides in
    const cam = camAt(t, cut(S.disc), cut(S.why), dframe(0, -300, -820, 1100, 845), dframe(0, -300, -820, 980, 838)); const b = interpolate(t, [wordAt("h_disc", 3), wordAt("h_disc", 3) + 0.9], [0, 1], clamp); const g = interpolate(t, [discT, discT + 0.45], [0, 1], back);
    const pts: [number, number][] = [...Array(10)].map((_, i) => { const kk = Math.max(0, b - (9 - i) * 0.03); return [540 + kk * 520, 900 - Math.abs(Math.sin(kk * 9)) * 300 + kk * 500]; });
    return <SplitDepth over={b > 0 && b < 1 ? <><Trail pts={pts} heat={0.2} size={50} /><div style={{ position: "absolute", left: pts[9][0] - 50, top: pts[9][1] - 50, width: 100, height: 100, borderRadius: 50, background: "radial-gradient(circle at 35% 30%,#fff,#f97316 60%)", border: "6px solid #111" }} /></> : null}>
      <Diorama cam={cam} t={t} cheer={0.5} jumbo={<Jumbo text="BALL → DISC" />}><G who="helmy" t={t} cam={cam} x={-330} z={-760} size={320} mood="talk" lookAt={10} /><Cut x={-400 + g * 560} z={-860} y={0} cam={cam} size={240} toon><Grandpa s={240} /></Cut></Diorama><Pop text="BOING!" x={600} y={1160} size={90} t={t} at={wordAt("h_disc", 3)} /></SplitDepth>; } },
  { from: cut(S.why), Comp: ({ t }) => { const cam = camAt(t, cut(S.why), cut(S.ctrl), dframe(0, -260, -800, 560, 770), dframe(0, -260, -800, 470, 755));
    return <><Diorama cam={cam} t={t} cheer={0} jumbo={<Jumbo text="WHY?" />}><G who="zam" t={t} cam={cam} x={0} z={-800} size={440} mood="talk" tilt={6} /></Diorama><Spot x={540} on={1} /></>; } },
  { from: cut(S.ctrl), whip: -1, Comp: ({ t }) => { const cam = dframe(0, -300, -820, 1050, 840); const k = interpolate(t, [ballT, ballT + 0.55], [0, 1], clamp); const hit = k >= 1;
    const bx = -500 + k * 760, by = -100 - Math.abs(Math.sin(k * 7)) * 160;
    return <><Diorama cam={cam} t={t} cheer={hit ? 0.8 : 0.2} jumbo={<Jumbo text={hit ? "BONK." : "OUT OF CONTROL"} />}><G who="helmy" t={t} cam={cam} x={-330} z={-760} size={300} mood={hit ? "sweat" : "talk"} /><G who="zam" t={t} cam={cam} x={300} z={-820} size={360} mood={hit ? "dizzy" : "wow"} flip lookAt={-8} tilt={hit ? 8 : 0} />{!hit && <Cut x={bx} z={-800} y={by} cam={cam} size={90} shadow={false} toon><div style={{ width: 90, height: 90, borderRadius: 45, background: "radial-gradient(circle at 35% 30%,#fff,#f97316 60%)", border: "6px solid #111" }} /></Cut>}</Diorama><Pop text="BONK!" x={560} y={500} size={130} rot={8} t={t} at={ballT + 0.55} /></>; } },
  { from: cut(S.saved), Comp: ({ t }) => { const cam = camAt(t, cut(S.saved), cut(S.forty), dframe(0, -300, -820, 900, 825, { rx: -3 }), dframe(0, -300, -820, 760, 812, { rx: -3 }));
    return <><Diorama cam={cam} t={t} cheer={1} pulse={0.5} jumbo={<Jumbo text="HERO GRANDPA" />}><G who="pucky" t={t} cam={cam} x={-200} z={-800} size={380} mood="starry" /><Cut x={230} z={-820} y={-40} cam={cam} size={280} toon><Portrait w={280} glow /></Cut></Diorama><Confetti t={t} at={wordAt("p_saved", 2)} /><Spot x={620} on={1} color="#fde68a" /></>; } },
  { from: cut(S.forty), whip: 1, Comp: ({ t }) => { const cam = camAt(t, cut(S.forty), cut(S.club), dframe(0, -320, -820, 1100, 845), dframe(0, -320, -820, 980, 838));
    return <><Diorama cam={cam} t={t} cheer={0.6} jumbo={<Jumbo text="CROWD: 40" />}><G who="helmy" t={t} cam={cam} x={-340} z={-760} size={310} mood="proud" /><Cut x={170} z={-920} y={-30} cam={cam} size={470} shadow={false} toon><LED w={470} title="ATTENDANCE · 1875" value="40" sub="per the Montreal Gazette" color="#fde047" flick={t} /></Cut><Cut x={170} z={-900} y={60} cam={cam} size={420} shadow={false} toon><Crowd40 /></Cut></Diorama><FG t={t} kind="bottle" /></>; } },
  { from: cut(S.club), Comp: ({ t }) => { const cam = camAt(t, cut(S.club), cut(S.fight), dframe(80, -300, -820, 900, 820), dframe(80, -300, -820, 770, 808));
    return <><Diorama cam={cam} t={t} cheer={0} jumbo={<Jumbo text="FAN CLUB: 3" small="(2 ARE HIS MOM)" />}><G who="biscuit" t={t} cam={cam} x={-120} z={-820} size={420} mood="sad" /><Cut x={250} z={-960} y={-60} cam={cam} size={330} shadow={false} toon><LED w={330} title="BISCUIT FAN CLUB" value="3" color="#f87171" flick={t} /></Cut><Cut x={300} z={-900} y={60} cam={cam} size={80} shadow={false} toon><Octo t={t} s={80} /></Cut></Diorama><Spot x={420} on={1} /></>; } },
  { from: cut(S.fight), whip: -1, Comp: ({ t }) => { const cam = camAt(t, cut(S.fight), cut(S.did), dframe(0, -320, -820, 1100, 845), dframe(0, -320, -820, 960, 835));
    return <><Diorama cam={cam} t={t} cheer={1} jumbo={<Jumbo text="1875: BRAWL" small="(REPORTEDLY)" />}><G who="helmy" t={t} cam={cam} x={-360} z={-760} size={290} mood="scared" /><Cut x={170} z={-900} y={0} cam={cam} size={560} shadow={false} toon><Brawl t={t} /></Cut></Diorama><Dust t={t} x={640} y={900} at={wordAt("h_fight", 3)} /></>; } },
  { from: cut(S.did), Comp: ({ t }) => { const cam = camAt(t, cut(S.did), cut(S.shot), dframe(0, -260, -800, 560, 770), dframe(0, -260, -800, 460, 755));
    return <><Diorama cam={cam} t={t} cheer={0.2} jumbo={<Jumbo text="GRANDPA??" />}><G who="zam" t={t} cam={cam} x={0} z={-800} size={440} mood="wow" /></Diorama><Spot x={540} on={1} /></>; } },
  { from: cut(S.shot), Comp: ({ t }) => { // SPLIT DEPTH #2 – Grandpa gets slapped across the frame, over the top bar
    const cam = camAt(t, cut(S.shot), cut(S.runs), dframe(0, -290, -800, 800, 805), dframe(0, -290, -800, 680, 795)); const k = interpolate(t, [shotT, shotT + 0.6], [0, 1], clamp);
    const pts: [number, number][] = [...Array(12)].map((_, i) => { const kk = Math.max(0, k - (11 - i) * 0.03); return [-120 + kk * 1300, 900 - kk * 760]; });
    return <SplitDepth over={k > 0 && k < 1 ? <><Trail pts={pts} heat={0.9} size={80} /><div style={{ position: "absolute", left: pts[11][0] - 90, top: pts[11][1] - 60, transform: `rotate(${k * 720}deg)` }}><Grandpa s={180} /></div></> : null}>
      <Diorama cam={cam} t={t} cheer={k > 0 ? 1 : 0.3} jumbo={<Jumbo text={k > 0 ? "SLAPSHOT!" : "FAMILY HISTORY"} />}><G who="pucky" t={t} cam={cam} x={0} z={-800} size={420} mood={k > 0 ? "sweat" : "determined"} lookAt={k > 0 ? 12 : 0} /></Diorama><Pop text="THWACK!" x={140} y={560} size={120} t={t} at={shotT} /></SplitDepth>; } },
  { from: cut(S.runs), Comp: ({ t }) => { const cam = camAt(t, cut(S.runs), cut(S.runs) + 2.2, dframe(0, -300, -820, 1050, 840), dframe(0, -300, -820, 900, 830));
    return <><Diorama cam={cam} t={t} cheer={0.8} jumbo={<Jumbo text="RUNS IN THE FAMILY" />}><G who="biscuit" t={t} cam={cam} x={-300} z={-800} size={390} mood="smug" /><G who="pucky" t={t} cam={cam} x={180} z={-840} size={320} mood="dizzy" flip /><Cut x={380} z={-880} y={-40} cam={cam} size={200} toon><Portrait w={200} band /></Cut><Cut x={560} z={-1300} y={-170} cam={cam} size={80} shadow={false} toon><Octo t={t} s={80} /></Cut></Diorama><Spot x={300} on={1} /></>; } },
];

export const GpaEp = makeArena2({
  WORDS, vo: "ep/gpa.mp3", shots: SHOTS, tag: "PUCKY'S GRANDPA",
  punches: [wordAt("b_wood", 4), wordAt("b_club", 4), shotT, wordAt("b_runs", 3)],
  sources: [[S.y75.a, S.disc.b + 0.3, "Mar 3, 1875 · first indoor game · HISTORY.com / NHL.com"], [S.forty.a, S.forty.b + 0.3, "40 spectators · Montreal Gazette via HISTORY.com"], [S.fight.a, S.fight.b + 0.3, "\"a little bit of violence\" · HISTORY.com"]],
  sfx: [[wordAt("h_disc", 3), "brand/boing.wav", 0.3], [ballT + 0.55, "brand/impact.wav", 0.3], [shotT, "whoosh.wav", 0.4], [wordAt("b_runs", 3), "brand/rimshot.wav", 0.35]],
});
export const PuckyGrandpa25D = GpaEp.Comp;
export const GPA_FRAMES = GpaEp.frames;
