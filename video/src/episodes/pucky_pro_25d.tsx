/** ZAM 2.0 + 3D – "Pucky Goes Pro". 3D Pucky (Three.js) at the NHL combine run by Agenty. Facts: puck 1 in thick, 3 in wide,
 *  ~6 oz (NHL rules via Wikipedia); NHL pucks are frozen before games to bounce less, kept at 14–20 °F (NHL.com); playoff pucks
 *  have used a colour-changing (thermochromic) coating (2019, Scouting the Refs); hardest recorded shot 108.8 mph, Zdeno
 *  Chara, 2012 All-Star Skills (NHL.com, Guinness). */
import React from "react";
import { AbsoluteFill, interpolate, random } from "remotion";
import words from "../data/pro_words.json";
import { HAND, clamp } from "../presenter/kit";
import { FONT } from "../theme";
import { Cut, Diorama, SplitDepth, dframe } from "../hl3d/Diorama";
import { Octo } from "../hl3d/Camp";
import { Pucky3DLayer, type Face, type P3 } from "../hl3d/Pucky3D";
import { Confetti, FG, Jumbo, LED, Pop, Spot, Sweat, Trail, back, camAt, makeArena2, makeKit, type Shot2, type Wd } from "../zam/Arena2";

const WORDS = words as Wd[];
const { seg, wordAt, talk, G } = makeKit(WORDS);
const S = { pro: seg("p_pro"), scale: seg("a_scale"), size: seg("a_size"), face: seg("p_face"), circle: seg("b_circle"), freeze: seg("a_freeze"), help: seg("z_help"), why: seg("p_why"), bounce: seg("a_bounce"), colour: seg("a_colour"), nervous: seg("p_nervous"), shot: seg("a_shot"), net: seg("b_net"), score: seg("p_score"), usual: seg("b_usual"), signed: seg("a_signed"), player: seg("p_player"), puck: seg("a_puck") };
const cut = (x: { a: number }) => Math.max(0, x.a - 0.15);
const scoreT = wordAt("p_score", 2), helpT = wordAt("z_help", 1), stampT = wordAt("a_puck", 2);
/** Pucky's face: mouth from the voice track, blinks, optional overrides. */
const face = (t: number, o: Face = {}): Face => ({ mouth: Math.min(1, talk("pucky", t) * 1.4 + 0.15), blink: (t % 3.1) < 0.1 ? 1 : 0, ...o });
const P: React.FC<{ t: number } & P3> = (p) => <Pucky3DLayer {...p} />;

const Scale: React.FC<{ v: string }> = ({ v }) => (
  <div style={{ position: "relative", width: 380, height: 200 }}>
    <div style={{ position: "absolute", left: 0, top: 120, width: 380, height: 70, background: "linear-gradient(#e5e7eb,#9ca3af)", border: "7px solid #111", borderRadius: 16 }} />
    <div style={{ position: "absolute", left: 110, top: 0, width: 160, height: 100, background: "#05070f", border: "6px solid #111", borderRadius: 12, color: "#22e3ff", fontFamily: FONT, fontWeight: 900, fontSize: 44, display: "flex", alignItems: "center", justifyContent: "center", textShadow: "0 0 12px #22e3ff" }}>{v}</div>
  </div>
);
const Measure: React.FC<{ t: number }> = ({ t }) => {
  const k = (i: number) => interpolate(t, [wordAt("a_size", [0, 3, 6][i]), wordAt("a_size", [0, 3, 6][i]) + 0.25], [0, 1], back);
  const lab = (txt: string, x: number, y: number, kk: number) => <div style={{ position: "absolute", left: x, top: y, transform: `scale(${kk})`, fontFamily: FONT, fontWeight: 900, fontSize: 64, color: "#22e3ff", WebkitTextStroke: "3px #05070f", paintOrder: "stroke fill", textShadow: "0 0 18px #22e3ff" }}>{txt}</div>;
  return (
    <AbsoluteFill style={{ zIndex: 5, pointerEvents: "none" }}>
      {k(0) > 0 && <><div style={{ position: "absolute", left: 780, top: 840, width: 6, height: 190 * k(0), background: "#22e3ff", boxShadow: "0 0 12px #22e3ff" }} />{lab("1 IN", 800, 880, k(0))}</>}
      {k(1) > 0 && <><div style={{ position: "absolute", left: 300, top: 1110, width: 480 * k(1), height: 6, background: "#22e3ff", boxShadow: "0 0 12px #22e3ff" }} />{lab("3 IN", 470, 1120, k(1))}</>}
      {k(2) > 0 && lab("6 OZ", 330, 690, k(2))}
    </AbsoluteFill>
  );
};
const Freezer: React.FC<{ open?: number }> = ({ open = 0 }) => (
  <div style={{ position: "relative", width: 340, height: 520 }}>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg,#e2e8f0,#f8fafc)", border: "8px solid #111", borderRadius: 24 }}><div style={{ position: "absolute", left: 20, top: 20, right: 20, height: 40, fontFamily: FONT, fontWeight: 900, fontSize: 30, textAlign: "center", color: "#0369a1" }}>PUCK FREEZER</div><div style={{ position: "absolute", left: 30, top: 80, right: 30, bottom: 30, background: "#bae6fd", border: "6px solid #0c4a6e", borderRadius: 12 }} /></div>
    <div style={{ position: "absolute", left: 0, top: 0, width: 340, height: 520, background: "#f1f5f9", border: "8px solid #111", borderRadius: 24, transformOrigin: "0 50%", transform: `perspective(700px) rotateY(${-open * 75}deg)` }}><div style={{ position: "absolute", right: 24, top: 200, width: 18, height: 120, background: "#94a3b8", borderRadius: 9, border: "4px solid #111" }} /></div>
  </div>
);
const Frost: React.FC<{ t: number; at: number }> = ({ t, at }) => { const e = t - at; if (e < 0 || e > 1.4) return null;
  return <AbsoluteFill style={{ zIndex: 5, pointerEvents: "none" }}>{[...Array(40)].map((_, i) => { const k = Math.min(1, e * 1.3 + random(`fr${i}`) * 0.3); return <div key={i} style={{ position: "absolute", left: 880 - k * (420 + random(`fx${i}`) * 200), top: 780 + (random(`fy${i}`) - 0.5) * 300 * k, width: 40 + random(`fs${i}`) * 50, height: 40 + random(`fs${i}`) * 50, borderRadius: "50%", background: "#e0f2fe", boxShadow: "0 0 20px #bae6fd", opacity: (1 - e / 1.4) * 0.85 }} />; })}</AbsoluteFill>; };
const Net: React.FC = () => (
  <svg width={420} height={290} viewBox="0 0 520 354"><path d="M30 350 L30 30 L490 30 L490 350" stroke="#ef4444" strokeWidth={22} fill="none" strokeLinejoin="round" />{[...Array(13)].map((_, i) => <path key={i} d={`M${60 + i * 33} 44 L${60 + i * 33} 346`} stroke="#ffffffcc" strokeWidth={3} />)}{[...Array(9)].map((_, i) => <path key={`h${i}`} d={`M40 ${66 + i * 32} L480 ${66 + i * 32}`} stroke="#ffffffcc" strokeWidth={3} />)}</svg>
);
const Contract: React.FC<{ k: number }> = ({ k }) => (
  <div style={{ width: 300, padding: 18, background: "#fffdf5", border: "6px solid #111", transform: `rotate(-4deg) scale(${k})`, fontFamily: HAND, fontSize: 30, lineHeight: 1.2, boxShadow: "0 12px 0 #0006" }}>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 32 }}>PRO CONTRACT</div>Player: ________<br />Position: ________<br />Signed: <span style={{ color: "#1d4ed8" }}>Pucky ✍</span>
  </div>
);

const SHOTS: Shot2[] = [
  { from: 0, Comp: ({ t }) => { const cam = camAt(t, 0, cut(S.scale), dframe(0, -300, -820, 1100, 840, { rx: -3 }), dframe(0, -300, -820, 950, 830)); const x = interpolate(t, [0, 0.55], [-300, 540], { ...clamp, easing: (k) => 1 - Math.pow(1 - k, 3) });
    const sq = t > 0.55 && t < 1.0 ? Math.sin(((t - 0.55) / 0.45) * Math.PI) * 0.6 : 0;
    return <><Diorama cam={cam} t={t} cheer={1} pulse={0.4} jumbo={<Jumbo text="GOING PRO" />}><Cut x={0} z={-1150} y={-300} cam={cam} size={560} shadow={false} toon><LED w={560} title="NHL" value="COMBINE" sub="tryouts today" color="#fde047" flick={t} /></Cut><Cut x={-640} z={-1350} y={-180} cam={cam} size={90} shadow={false} toon><Octo t={t} s={90} /></Cut></Diorama>
      <Spot x={540} on={1} /><P t={t} px={x} py={980} size={560} rotY={t < 0.55 ? -0.9 : interpolate(t, [0.55, 0.9], [-0.9, 0], clamp)} tilt={t < 0.55 ? -0.2 : 0} squash={sq} spray={0.5} face={face(t, { brow: t > 0.6 ? 1 : 0 })} /><FG t={t} kind="pucks" /></>; } },
  { from: cut(S.scale), whip: 1, Comp: ({ t }) => { const cam = camAt(t, cut(S.scale), cut(S.face), dframe(0, -300, -820, 1100, 845, { ry: -6 }), dframe(0, -300, -820, 980, 838, { ry: -4 })); const hop = interpolate(t, [wordAt("a_scale", 1), wordAt("a_scale", 1) + 0.5], [0, 1], clamp);
    return <><Diorama cam={cam} t={t} cheer={0.5} jumbo={<Jumbo text="STATION 1" small="MEASUREMENTS" />}><G who="agenty" t={t} cam={cam} x={-360} z={-760} size={330} mood={t > S.size.a ? "proud" : "smug"} shades lookAt={10} /><Cut x={170} z={-860} y={40} cam={cam} size={400} toon><Scale v={t > wordAt("a_size", 6) ? "6 OZ" : hop >= 1 ? "…" : "0.0"} /></Cut></Diorama>
      <Measure t={t} /><P t={t} px={640 - (1 - hop) * 200} py={930 - Math.sin(hop * Math.PI) * 220} size={420} rotY={-0.15} face={face(t, { look: -0.6 })} squash={hop >= 1 && hop < 1.2 ? 0.3 : 0} /><FG t={t} kind="bottle" /></>; } },
  { from: cut(S.face), Comp: ({ t }) => { const cam = camAt(t, cut(S.face), cut(S.circle), dframe(0, -300, -820, 900, 825), dframe(0, -300, -820, 780, 815));
    return <><Diorama cam={cam} t={t} cheer={0.8} jumbo={<Jumbo text="PERFECT 10" />}></Diorama><Spot x={540} on={1} color="#fde68a" /><P t={t} px={540} py={930} size={700} rotY={0.25} face={face(t, { brow: 1, wink: t > wordAt("p_face", 3) ? 1 : 0, smile: 1.4 })} /></>; } },
  { from: cut(S.circle), Comp: ({ t }) => { const cam = camAt(t, cut(S.circle), cut(S.freeze), dframe(0, -280, -820, 640, 780), dframe(0, -280, -820, 530, 770));
    return <><Diorama cam={cam} t={t} cheer={0.2} jumbo={<Jumbo text="IT'S A CIRCLE" small="(GEOMETRY)" />}><G who="biscuit" t={t} cam={cam} x={0} z={-820} size={440} mood={t > wordAt("b_circle", 4) ? "smug" : "tired"} /></Diorama><Spot x={540} on={1} /></>; } },
  { from: cut(S.freeze), whip: -1, Comp: ({ t }) => { const cam = camAt(t, cut(S.freeze), cut(S.help), dframe(0, -300, -820, 1100, 845, { ry: 6 }), dframe(0, -300, -820, 980, 838, { ry: 4 }));
    return <><Diorama cam={cam} t={t} cheer={0.4} jumbo={<Jumbo text="STATION 2" small="FREEZER" />}><G who="agenty" t={t} cam={cam} x={-360} z={-760} size={320} mood="talk" shades /><Cut x={220} z={-950} y={0} cam={cam} size={330} toon><Freezer open={interpolate(t, [wordAt("a_freeze", 2), wordAt("a_freeze", 2) + 0.5], [0, 1], back)} /></Cut><Cut x={620} z={-1350} y={-200} cam={cam} size={80} shadow={false} toon><Octo t={t} s={80} /></Cut></Diorama>
      <P t={t} px={560} py={1020} size={300} rotY={0.6} face={face(t, { look: 0.8 })} /></>; } },
  { from: cut(S.help), Comp: ({ t }) => { const cam = dframe(0, -300, -820, 1050, 840); const fz = interpolate(t, [helpT, helpT + 0.7], [0, 1], clamp);
    return <><Diorama cam={cam} t={t} cheer={0.3} jumbo={<Jumbo text="ZAM HELPS" small="(UH OH)" />}><G who="zam" t={t} cam={cam} x={300} z={-820} size={360} mood="determined" flip /></Diorama><Frost t={t} at={helpT} /><P t={t} px={380} py={980} size={400} rotY={0.4} frozen={fz} face={face(t, { blink: fz > 0.6 ? 0 : undefined, brow: 1 })} /></>; } },
  { from: cut(S.why), Comp: ({ t }) => { const cam = camAt(t, cut(S.why), cut(S.bounce), dframe(0, -280, -820, 700, 790), dframe(0, -280, -820, 580, 778));
    return <><Diorama cam={cam} t={t} cheer={0} jumbo={<Jumbo text="BRRRR" />}></Diorama><Spot x={540} on={1} color="#bae6fd" /><P t={t} px={540 + Math.sin(t * 80) * 8} py={930} size={620} rotY={0.1} frozen={1} face={face(t, { brow: -0.6, look: Math.sin(t * 9) })} /><Pop text="CHATTER!" x={560} y={470} size={100} rot={8} t={t} at={S.why.a} /></>; } },
  { from: cut(S.bounce), whip: 1, Comp: ({ t }) => { const cam = camAt(t, cut(S.bounce), cut(S.colour), dframe(0, -320, -820, 1100, 845), dframe(0, -320, -820, 980, 838));
    return <><Diorama cam={cam} t={t} cheer={0.4} jumbo={<Jumbo text="ICE COLD" />}><G who="agenty" t={t} cam={cam} x={-360} z={-760} size={310} mood="proud" shades /><Cut x={170} z={-900} y={-120} cam={cam} size={520} shadow={false} toon><LED w={520} title="GAME PUCKS KEPT AT" value="14–20°F" sub="less bounce · NHL.com" color="#7dd3fc" flick={t} /></Cut></Diorama><P t={t} px={680} py={1080} size={260} rotY={-0.3} frozen={1} face={face(t)} /></>; } },
  { from: cut(S.colour), whip: -1, Comp: ({ t }) => { const cam = camAt(t, cut(S.colour), cut(S.nervous), dframe(0, -320, -820, 1100, 845, { ry: -5 }), dframe(0, -320, -820, 980, 838)); const tn = (Math.sin(t * 4) + 1) / 2 * interpolate(t, [wordAt("a_colour", 3), wordAt("a_colour", 4)], [0, 1], clamp);
    return <><Diorama cam={cam} t={t} cheer={0.6} jumbo={<Jumbo text="MAGIC PUCKS" small="PLAYOFFS 2019" />}><G who="agenty" t={t} cam={cam} x={-360} z={-760} size={310} mood="talk" shades /><Cut x={200} z={-980} y={-330} cam={cam} size={440} shadow={false} toon><LED w={440} title="PLAYOFF PUCKS" value="COLOR CHANGE" sub="when they warm up" color="#f472b6" flick={t} /></Cut></Diorama><P t={t} px={640} py={1030} size={360} rotY={-0.2} tint={tn} face={face(t, { look: -0.5 })} /></>; } },
  { from: cut(S.nervous), Comp: ({ t }) => { const cam = camAt(t, cut(S.nervous), cut(S.shot), dframe(0, -280, -820, 700, 790), dframe(0, -280, -820, 580, 778));
    return <><Diorama cam={cam} t={t} cheer={0.5} jumbo={<Jumbo text="BLUSH MODE" />}></Diorama><Spot x={540} on={1} color="#fbcfe8" /><P t={t} px={540} py={930} size={640} rotY={-0.15} tint={interpolate(t, [S.nervous.a, wordAt("p_nervous", 5)], [0, 1], clamp)} face={face(t, { brow: 0.6, smile: 1.3 })} /><Sweat t={t} x={540} y={640} on /></>; } },
  { from: cut(S.shot), whip: 1, Comp: ({ t }) => { const cam = camAt(t, cut(S.shot), cut(S.net), dframe(0, -320, -820, 1150, 850), dframe(0, -320, -820, 1000, 840)); const v = interpolate(t, [wordAt("a_shot", 2), wordAt("a_shot", 5) + 0.2], [0, 108.8], clamp);
    return <><Diorama cam={cam} t={t} cheer={1} pulse={0.5} jumbo={<Jumbo text="STATION 3" small="HARDEST SHOT" />}><G who="agenty" t={t} cam={cam} x={-360} z={-760} size={310} mood="proud" shades /><Cut x={170} z={-900} y={-80} cam={cam} size={540} shadow={false} toon><LED w={540} title="HARDEST SHOT EVER" value={`${v.toFixed(1)}`} sub="MPH · Zdeno Chara, 2012" color="#f87171" flick={t} /></Cut></Diorama><FG t={t} kind="stick" /></>; } },
  { from: cut(S.net), Comp: ({ t }) => { const cam = camAt(t, cut(S.net), cut(S.score), dframe(0, -290, -900, 900, 820), dframe(0, -290, -900, 780, 810));
    return <><Diorama cam={cam} t={t} cheer={0.5} jumbo={<Jumbo text="BISCUIT IN NET" small="GOOD LUCK" />}><Cut x={0} z={-1000} y={0} cam={cam} size={460} toon><Net /></Cut><G who="biscuit" t={t} cam={cam} x={0} z={-900} size={380} mood="smug" /></Diorama><Spot x={540} on={1} /></>; } },
  { from: cut(S.score), Comp: ({ t }) => { // SPLIT DEPTH #1 – 3D Pucky rockets past Biscuit with a red trail
    const cam = dframe(0, -300, -900, 1000, 835, { ry: 8 }); const k = interpolate(t, [scoreT - 0.15, scoreT + 0.45], [0, 1], clamp);
    const pts: [number, number][] = [...Array(14)].map((_, i) => { const kk = Math.max(0, k - (13 - i) * 0.03); return [-100 + kk * 760, 1250 - kk * 300]; });
    return <SplitDepth over={k > 0 && k < 1 ? <Trail pts={pts} heat={1} size={110} /> : null}><Diorama cam={cam} t={t} cheer={k >= 1 ? 1 : 0.6} pulse={k >= 1 ? 1 : 0} jumbo={<Jumbo text={k >= 1 ? "GOAL!" : "SHOOT!"} />}><Cut x={120} z={-1000} y={0} cam={cam} size={460} toon><Net /></Cut><G who="biscuit" t={t} cam={cam} x={120} z={-900} size={360} mood={k > 0.5 ? "shock" : "determined"} lookAt={-8} /></Diorama>
      {k < 1 ? <P t={t} px={-100 + k * 760} py={1250 - k * 300} size={280} rotY={-1.2} tilt={-0.4} face={face(t, { brow: 1 })} stick={false} /> : <P t={t} px={660} py={950} size={200} rotY={0.3} face={face(t, { smile: 1.5 })} stick={false} />}
      <Confetti t={t} at={scoreT + 0.45} /><Pop text="108.8!" x={560} y={500} size={120} rot={8} t={t} at={scoreT + 0.4} /></SplitDepth>; } },
  { from: cut(S.usual), Comp: ({ t }) => { const cam = camAt(t, cut(S.usual), cut(S.signed), dframe(0, -290, -900, 760, 805), dframe(0, -290, -900, 640, 795));
    return <><Diorama cam={cam} t={t} cheer={0.3} jumbo={<Jumbo text="AS USUAL" small="BISCUIT 0 · PUCKS 4,022" />}><Cut x={0} z={-1000} y={0} cam={cam} size={460} toon><Net /></Cut><G who="biscuit" t={t} cam={cam} x={0} z={-880} size={400} mood="sad" /></Diorama><Spot x={540} on={1} /></>; } },
  { from: cut(S.signed), whip: -1, Comp: ({ t }) => { const cam = camAt(t, cut(S.signed), cut(S.player), dframe(0, -300, -820, 1050, 840), dframe(0, -300, -820, 920, 830)); const k = interpolate(t, [S.signed.a, S.signed.a + 0.35], [0, 1], back);
    return <><Diorama cam={cam} t={t} cheer={1} jumbo={<Jumbo text="SIGNED!" />}><G who="agenty" t={t} cam={cam} x={-340} z={-760} size={330} mood="laugh" shades /><Cut x={-80} z={-720} y={-240} cam={cam} size={300} shadow={false} toon><Contract k={k} /></Cut></Diorama><P t={t} px={720} py={1020} size={360} rotY={-0.4} face={face(t, { brow: 1, smile: 1.5 })} /><Confetti t={t} at={S.signed.a + 0.4} n={30} /></>; } },
  { from: cut(S.player), Comp: ({ t }) => { const cam = camAt(t, cut(S.player), cut(S.puck), dframe(0, -280, -820, 700, 790), dframe(0, -280, -820, 590, 780));
    return <><Diorama cam={cam} t={t} cheer={0.2} jumbo={<Jumbo text="AS A PLAYER?" />}></Diorama><Spot x={540} on={1} color="#fde68a" /><P t={t} px={540} py={930} size={640} rotY={0.1} face={face(t, { brow: 1, look: 0 })} /></>; } },
  { from: cut(S.puck), Comp: ({ t }) => { // SPLIT DEPTH #2 – the "POSITION: PUCK" stamp slams over the top bar
    const cam = camAt(t, cut(S.puck), cut(S.puck) + 2.2, dframe(0, -300, -820, 1050, 840), dframe(0, -300, -820, 900, 830)); const k = interpolate(t, [stampT, stampT + 0.25], [0, 1], back);
    return <SplitDepth over={k > 0 ? <div style={{ position: "absolute", left: 170, top: 330, transform: `rotate(-9deg) scale(${2.2 - k * 1.2})`, opacity: k, border: "12px solid #dc2626", color: "#dc2626", fontFamily: FONT, fontWeight: 900, fontSize: 84, padding: "4px 24px", background: "#fff9", lineHeight: 1, textAlign: "center" }}>POSITION:<br />PUCK</div> : null}>
      <Diorama cam={cam} t={t} cheer={0.8} jumbo={<Jumbo text="WELCOME TO THE NHL" />}><G who="agenty" t={t} cam={cam} x={-330} z={-780} size={330} mood="smug" shades /><Cut x={560} z={-1300} y={-170} cam={cam} size={80} shadow={false} toon><Octo t={t} s={80} /></Cut></Diorama>
      <P t={t} px={650} py={1030} size={360} rotY={-0.3} face={face(t, { brow: k > 0 ? -0.8 : 0.5, mouth: k > 0 ? 0.6 : undefined })} /></SplitDepth>; } },
];

export const ProEp = makeArena2({
  WORDS, vo: "ep/pro.mp3", shots: SHOTS, tag: "PUCKY GOES PRO",
  punches: [wordAt("b_circle", 4), wordAt("p_why", 0), wordAt("b_usual", 1), stampT],
  sources: [[S.size.a, S.size.b + 0.3, "puck size per NHL rules · Wikipedia"], [S.bounce.a, S.bounce.b + 0.3, "frozen pucks · NHL.com"], [S.colour.a, S.colour.b + 0.3, "colour-changing playoff pucks · 2019"], [S.shot.a, S.shot.b + 0.3, "108.8 mph · Chara 2012 · NHL.com / Guinness"]],
  sfx: [[0.5, "sfx/scrape.wav", 0.4], [helpT, "whoosh.wav", 0.35], [scoreT, "whoosh.wav", 0.45], [scoreT + 0.45, "sfx/horn.wav", 0.25], [stampT, "brand/rimshot.wav", 0.35]],
});
export const PuckyPro25D = ProEp.Comp;
export const PRO_FRAMES = ProEp.frames;
