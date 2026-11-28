/** ZAM 2.0 – "Pucky Gets a Glow-Up". Fact: Jan 20, 1996 NHL All-Star Game – Fox debuted FoxTrax, a glowing puck: a real puck
 *  cut in half with infrared emitters + battery inside; hard shots got a red comet tail on TV. Widely disliked by many fans;
 *  gone after 1998 when U.S. rights moved to ABC (Wikipedia, ETHW, The Hockey News, theScore). */
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import words from "../data/glow_words.json";
import { clamp } from "../presenter/kit";
import { FONT } from "../theme";
import { Mascot } from "../mascots/Gang";
import { Cut, Diorama, SplitDepth, dframe } from "../hl3d/Diorama";
import { Octo } from "../hl3d/Camp";
import { FG, Jumbo, LED, Pop, Spot, Sweat, Trail, back, camAt, makeArena2, makeKit, type Shot2, type Wd } from "../zam/Arena2";

const WORDS = words as Wd[];
const { seg, wordAt, G } = makeKit(WORDS);
const S = { glow: seg("p_glow"), radio: seg("b_radio"), y96: seg("h_1996"), squint: seg("c_squint"), cut: seg("h_cut"), half: seg("p_half"), comet: seg("h_comet"), shoot: seg("p_shoot"), like: seg("z_like"), gone: seg("h_gone"), haters: seg("p_haters"), cancel: seg("b_cancel") };
const cut = (x: { a: number }) => Math.max(0, x.a - 0.15);
const cancelT = wordAt("b_cancel", 5), cometT = wordAt("h_comet", 4), likeT = wordAt("z_like", 0);

/** Blue FoxTrax-style halo behind Pucky (on = 0..1). */
const Halo: React.FC<{ t: number; on: number; size: number }> = ({ t, on, size }) => on <= 0 ? null : (
  <div style={{ position: "absolute", left: -size * 0.25, top: -size * 0.05, width: size * 1.5, height: size * 1.1, borderRadius: "50%", background: `radial-gradient(ellipse, #60a5fa${Math.round(on * 200).toString(16).padStart(2, "0")} 0%, #2563eb55 40%, #0000 70%)`, boxShadow: `0 0 ${80 * on}px ${30 * on}px #3b82f6aa`, opacity: on * (0.85 + 0.15 * Math.sin(t * 14)) }} />
);
const GlowPucky: React.FC<{ t: number; size: number; mood: React.ComponentProps<typeof Mascot>["mood"]; on?: number; open?: number }> = ({ t, size, mood, on = 1, open = 0 }) => (
  <div style={{ position: "relative" }}><Halo t={t} on={on} size={size} /><div style={{ position: "relative" }}><Mascot who="pucky" size={size} mood={mood} noSticker seed="gp" open={open} talking={open > 0} /></div></div>
);
const CRT: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "relative", width: 480, height: 420 }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 480, height: 360, background: "#57534e", border: "10px solid #1c1917", borderRadius: 40 }}>
      <div style={{ position: "absolute", left: 30, top: 30, width: 330, height: 280, borderRadius: 50, background: "radial-gradient(#e0f2fe,#7dd3fc 60%,#0c4a6e)", overflow: "hidden", border: "8px solid #111" }}>
        <div style={{ position: "absolute", left: 40 + ((t * 160) % 260), top: 140, width: 60, height: 26, borderRadius: "50%", background: "#111", boxShadow: "0 0 30px 16px #3b82f6" }} />
        <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg,#0000 0 3px,#0002 3px 5px)" }} />
        <div style={{ position: "absolute", left: 14, top: 10, fontFamily: FONT, fontWeight: 900, fontSize: 24, color: "#1e3a8a" }}>LIVE · 1996</div>
      </div>
      {[0, 1].map((i) => <div key={i} style={{ position: "absolute", left: 385, top: 60 + i * 80, width: 50, height: 50, borderRadius: 25, background: "#a8a29e", border: "6px solid #1c1917" }} />)}
    </div>
    {[-1, 1].map((sd) => <div key={sd} style={{ position: "absolute", left: 240 + sd * 60, top: -90, width: 8, height: 100, background: "#111", transform: `rotate(${sd * 25}deg)`, transformOrigin: "50% 100%" }} />)}
    <div style={{ position: "absolute", left: 140, top: 360, width: 200, height: 60, background: "#292524", border: "6px solid #111" }} />
  </div>
);
/** Hologram cutaway: puck split in two halves, circuit board, IR emitters, battery. */
const Holo: React.FC<{ t: number; split: number }> = ({ t, split }) => (
  <div style={{ position: "relative", width: 560, height: 420, filter: "drop-shadow(0 0 14px #22e3ff)" }}>
    <div style={{ position: "absolute", inset: 0, border: "4px dashed #22e3ff88", borderRadius: 20, background: "#22e3ff10" }} />
    <div style={{ position: "absolute", left: 80, top: 60 - split * 50, width: 400, height: 90, borderRadius: "50%", border: "6px solid #22e3ff", background: "#22e3ff22" }} />
    <div style={{ position: "absolute", left: 80, top: 250 + split * 50, width: 400, height: 90, borderRadius: "50%", border: "6px solid #22e3ff", background: "#22e3ff22" }} />
    <div style={{ position: "absolute", left: 150, top: 165, width: 260, height: 70, border: "5px solid #4ade80", background: "repeating-linear-gradient(90deg,#4ade8033 0 10px,#0000 10px 20px)", opacity: split }} />
    {[...Array(6)].map((_, i) => <div key={i} style={{ position: "absolute", left: 120 + i * 62, top: 145 + (i % 2) * 105, width: 18, height: 18, borderRadius: 9, background: "#f87171", boxShadow: "0 0 14px #f87171", opacity: split * (0.6 + 0.4 * Math.sin(t * 10 + i)) }} />)}
    <div style={{ position: "absolute", left: 430, top: 175, width: 40, height: 50, background: "#fde047", border: "4px solid #111", opacity: split }} />
    <div style={{ position: "absolute", left: 10, top: 370, fontFamily: FONT, fontWeight: 900, fontSize: 24, color: "#22e3ff", opacity: split }}>IR EMITTERS · BOARD · BATTERY</div>
  </div>
);

const SHOTS: Shot2[] = [
  { from: 0, Comp: ({ t }) => { const cam = camAt(t, 0, cut(S.radio), dframe(0, -270, -800, 760, 800, { rx: -3 }), dframe(0, -270, -800, 600, 785));
    return <><Diorama cam={cam} t={t} cheer={1} pulse={0.5} jumbo={<Jumbo text="GLOW MODE" />}><Cut x={0} z={-800} y={0} cam={cam} size={430} toon><GlowPucky t={t} size={430} mood={t > 0.6 ? "starry" : "wow"} open={t < S.glow.b ? 0.5 + 0.5 * Math.sin(t * 20) : 0} /></Cut><Cut x={-620} z={-1350} y={-180} cam={cam} size={90} shadow={false} toon><Octo t={t} s={90} /></Cut></Diorama><Spot x={540} on={1} color="#93c5fd" /><FG t={t} kind="pucks" /></>; } },
  { from: cut(S.radio), Comp: ({ t }) => { const cam = camAt(t, cut(S.radio), cut(S.y96), dframe(80, -280, -820, 900, 820), dframe(80, -280, -820, 760, 805));
    return <><Diorama cam={cam} t={t} cheer={0.3} jumbo={<Jumbo text="☢ RADIOACTIVE?" />}><Cut x={-260} z={-900} y={0} cam={cam} size={260} toon><GlowPucky t={t} size={260} mood="proud" /></Cut><G who="biscuit" t={t} cam={cam} x={180} z={-800} size={420} mood="smug" lookAt={-8} /></Diorama><Spot x={640} on={1} /></>; } },
  { from: cut(S.y96), whip: 1, Comp: ({ t }) => { const cam = camAt(t, cut(S.y96), cut(S.squint), dframe(0, -320, -820, 1150, 850, { ry: -6 }), dframe(0, -320, -820, 1000, 840, { ry: -3 }));
    return <><Diorama cam={cam} t={t} cheer={0.6} jumbo={<Jumbo text="ALL-STAR 1996" />}><G who="helmy" t={t} cam={cam} x={-340} z={-760} size={320} mood="talk" lookAt={8} /><Cut x={170} z={-900} y={0} cam={cam} size={480} toon><CRT t={t} /></Cut><Cut x={170} z={-980} y={-470} cam={cam} size={420} shadow={false} toon><LED w={420} title="NHL ALL-STAR GAME" value="1996" sub="JAN 20 · ON FOX" color="#60a5fa" flick={t} /></Cut></Diorama><Spot x={330} on={1} /><FG t={t} kind="bottle" /></>; } },
  { from: cut(S.squint), Comp: ({ t }) => { const cam = camAt(t, cut(S.squint), cut(S.cut), dframe(0, -280, -800, 640, 785), dframe(0, -280, -800, 520, 770));
    return <><Diorama cam={cam} t={t} cheer={0.2} jumbo={<Jumbo text="OLD SCHOOL" small="SQUINT-O-VISION" />}><G who="clubby" t={t} cam={cam} x={0} z={-800} size={440} mood={t > wordAt("c_squint", 6) ? "tired" : "grumpy"} /></Diorama><Spot x={540} on={1} /></>; } },
  { from: cut(S.cut), whip: -1, Comp: ({ t }) => { const cam = camAt(t, cut(S.cut), cut(S.half), dframe(0, -320, -820, 1100, 845), dframe(30, -320, -820, 960, 835)); const sp = interpolate(t, [wordAt("h_cut", 1), wordAt("h_cut", 5) + 0.3], [0, 1], back);
    return <><Diorama cam={cam} t={t} cheer={0.3} jumbo={<Jumbo text="TOP SECRET" small="PUCK SURGERY" />}><G who="helmy" t={t} cam={cam} x={-360} z={-760} size={300} mood="talk" lookAt={10} /><Cut x={170} z={-880} y={-40} cam={cam} size={540} shadow={false} toon><Holo t={t} split={sp} /></Cut></Diorama><Spot x={300} on={1} color="#a5f3fc" /></>; } },
  { from: cut(S.half), Comp: ({ t }) => { const cam = camAt(t, cut(S.half), cut(S.comet), dframe(0, -270, -800, 600, 780), dframe(0, -270, -800, 480, 765));
    return <><Diorama cam={cam} t={t} cheer={0} jumbo={<Jumbo text="IN HALF?!" />}><G who="pucky" t={t} cam={cam} x={0} z={-800} size={440} mood="shock" shake={14} /><Cut x={600} z={-1350} y={-200} cam={cam} size={80} shadow={false} toon><Octo t={t} s={80} /></Cut></Diorama><Sweat t={t} x={540} y={600} on /><Pop text="WHAT?!" x={560} y={440} size={120} rot={8} t={t} at={wordAt("p_half", 3)} /></>; } },
  { from: cut(S.comet), whip: 1, Comp: ({ t }) => { // SPLIT DEPTH #1 – red comet streaks across and out of the frame
    const cam = camAt(t, cut(S.comet), cut(S.shoot), dframe(0, -320, -860, 1150, 850), dframe(0, -320, -860, 1050, 845)); const k = interpolate(t, [cometT - 0.2, cometT + 0.9], [0, 1], clamp);
    const pts: [number, number][] = [...Array(14)].map((_, i) => { const kk = Math.max(0, k - (13 - i) * 0.025); return [-150 + kk * 1400, 1100 - kk * 800 + Math.sin(kk * 5) * 40]; });
    return <SplitDepth over={k > 0 && k < 1 ? <><Trail pts={pts} heat={1} size={90} /><div style={{ position: "absolute", left: pts[13][0] - 60, top: pts[13][1] - 50 }}><Mascot who="pucky" size={130} mood="starry" noSticker seed="gp2" /></div></> : null}>
      <Diorama cam={cam} t={t} cheer={1} jumbo={<Jumbo text="COMET MODE" />}><G who="helmy" t={t} cam={cam} x={-320} z={-760} size={320} mood={k > 0.1 ? "wow" : "talk"} lookAt={12} /><Cut x={250} z={-980} y={-60} cam={cam} size={420} shadow={false} toon><LED w={420} title="HARD SHOT" value="RED TAIL" sub="on TV, 1996–98" color="#f87171" flick={t} /></Cut></Diorama></SplitDepth>; } },
  { from: cut(S.shoot), Comp: ({ t }) => { const cam = camAt(t, cut(S.shoot), cut(S.like), dframe(0, -300, -820, 1000, 835, { ry: 6 }), dframe(0, -300, -820, 860, 825, { ry: 6 }));
    return <><Diorama cam={cam} t={t} cheer={0.8} jumbo={<Jumbo text="SHOOT ME!" />}><Cut x={-200} z={-800} y={0} cam={cam} size={380} toon><GlowPucky t={t} size={380} mood="determined" /></Cut><G who="zam" t={t} cam={cam} x={300} z={-900} size={340} mood="determined" flip lookAt={-8} /></Diorama><Spot x={380} on={1} color="#93c5fd" /><FG t={t} kind="stick" /></>; } },
  { from: cut(S.like), whip: -1, Comp: ({ t }) => { const cam = dframe(0, -300, -820, 1050, 840); const mv = Math.max(0, t - likeT) * 60;
    const pts: [number, number][] = [...Array(6)].map((_, i) => [380 - mv + i * 4, 1000]);
    return <><Diorama cam={cam} t={t} cheer={0} jumbo={<Jumbo text="1 MPH" small="COMET?? NO." />}><G who="zam" t={t} cam={cam} x={240 - mv * 0.6} z={-860} size={340} mood="proud" flip /><Cut x={-80 - mv} z={-800} y={0} cam={cam} size={300} toon><GlowPucky t={t} size={300} mood="grumpy" /></Cut><Cut x={-380} z={-1000} y={-200} cam={cam} size={360} shadow={false} toon><LED w={360} title="SHOT SPEED" value="1 MPH" color="#22e3ff" flick={t} /></Cut></Diorama><Trail pts={pts} heat={0} size={30} /></>; } },
  { from: cut(S.gone), whip: 1, Comp: ({ t }) => { const cam = camAt(t, cut(S.gone), cut(S.haters), dframe(0, -320, -820, 1100, 845), dframe(0, -320, -820, 980, 840)); const goneT = wordAt("h_gone", 5);
    return <><Diorama cam={cam} t={t} cheer={0} jumbo={<Jumbo text={t > goneT ? "GONE · 1998" : "BOOOO"} />}><G who="helmy" t={t} cam={cam} x={-330} z={-760} size={330} mood={t > goneT ? "sad" : "talk"} /><Cut x={180} z={-940} y={-40} cam={cam} size={460} shadow={false} toon><LED w={460} title={t > goneT ? "GLOW PUCK" : "FAN REVIEWS"} value={t > goneT ? "OFF" : "👎👎👎"} sub={t > goneT ? "after 1998" : "\"I can't watch this\""} color={t > goneT ? "#94a3b8" : "#f87171"} flick={t} /></Cut></Diorama><FG t={t} kind="pucks" side={-1} /></>; } },
  { from: cut(S.haters), Comp: ({ t }) => { const cam = camAt(t, cut(S.haters), cut(S.cancel), dframe(0, -270, -800, 560, 775), dframe(0, -270, -800, 460, 760));
    return <><Diorama cam={cam} t={t} cheer={0} jumbo={<Jumbo text="HATERS!" />}><Cut x={0} z={-800} y={0} cam={cam} size={440} toon><GlowPucky t={t} size={440} mood="angry" open={t < S.haters.b ? 0.8 : 0} /></Cut></Diorama><Spot x={540} on={1} color="#93c5fd" /></>; } },
  { from: cut(S.cancel), Comp: ({ t }) => { // SPLIT DEPTH #2 – CANCELLED stamp slams over the top bar, Pucky's glow switches off
    const cam = camAt(t, cut(S.cancel), cut(S.cancel) + 2.4, dframe(0, -300, -820, 1050, 840), dframe(0, -300, -820, 900, 830)); const k = interpolate(t, [cancelT, cancelT + 0.25], [0, 1], back); const off = interpolate(t, [cancelT, cancelT + 0.3], [1, 0], clamp);
    return <SplitDepth over={k > 0 ? <div style={{ position: "absolute", left: 230, top: 330, transform: `rotate(-10deg) scale(${2.2 - k * 1.2})`, opacity: k, border: "12px solid #dc2626", color: "#dc2626", fontFamily: FONT, fontWeight: 900, fontSize: 96, padding: "4px 26px", background: "#fff9" }}>CANCELLED</div> : null}>
      <Diorama cam={cam} t={t} cheer={0.6} jumbo={<Jumbo text="GLOW: OFF" />}><G who="biscuit" t={t} cam={cam} x={-280} z={-800} size={400} mood={k > 0 ? "smug" : "tired"} /><Cut x={250} z={-860} y={0} cam={cam} size={330} toon><GlowPucky t={t} size={330} mood={off < 0.5 ? "sad" : "grumpy"} on={off} /></Cut><Cut x={560} z={-1300} y={-170} cam={cam} size={80} shadow={false} toon><Octo t={t} s={80} /></Cut></Diorama></SplitDepth>; } },
];

export const GlowEp = makeArena2({
  WORDS, vo: "ep/glow.mp3", shots: SHOTS, tag: "PUCKY GETS A GLOW-UP",
  punches: [wordAt("b_radio", 1), wordAt("p_half", 5), wordAt("z_like", 1), cancelT],
  sources: [[S.y96.a, S.half.b + 0.2, "Jan 20, 1996 · FoxTrax · Wikipedia / ETHW"], [S.comet.a, S.comet.b + 0.3, "true story · The Hockey News"], [S.gone.a, S.gone.b + 0.3, "FoxTrax ended after 1998 · Wikipedia"]],
  sfx: [[0, "brand/riser.wav", 0.25], [cometT, "whoosh.wav", 0.4], [wordAt("p_half", 3), "brand/boing.wav", 0.3], [cancelT, "brand/rimshot.wav", 0.35]],
});
export const PuckyGlow25D = GlowEp.Comp;
export const GLOW_FRAMES = GlowEp.frames;
