/** ZAM 2.0 – "Pucky Gets Kidnapped". Fact: Nov 5, 2025 Alex Ovechkin became the first NHL player to score 900 goals; Blues
 *  goalie Jordan Binnington tucked the puck into his pants, a linesman saw it and he handed it back; he joked he "basically
 *  had an assist" (ESPN, TSN, Washington Times). Generic paper goalie, no crests/logos. */
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import words from "../data/kid_words.json";
import { clamp } from "../presenter/kit";
import { FONT } from "../theme";
import { Mascot } from "../mascots/Gang";
import { Cut, Diorama, SplitDepth, dframe } from "../hl3d/Diorama";
import { Octo } from "../hl3d/Camp";
import { Confetti, FG, Jumbo, LED, Pop, Spot, Sweat, back, camAt, makeArena2, makeKit, type Shot2, type Wd } from "../zam/Arena2";

const WORDS = words as Wd[];
const { seg, wordAt, talk, G } = makeKit(WORDS);
const S = { help: seg("p_help"), where: seg("z_where"), date: seg("h_date"), first: seg("h_first"), famous: seg("p_famous"), pants: seg("h_pants"), stops: seg("b_stops"), dark: seg("p_dark"), back: seg("h_back"), zp: seg("z_pants"), assist: seg("h_assist"), same: seg("b_same"), hall: seg("p_hall"), bath: seg("b_bath") };
const cut = (x: { a: number }) => Math.max(0, x.a - 0.15);
const goalT = wordAt("h_date", 7), scoopT = wordAt("h_pants", 4), tuckT = wordAt("h_pants", 9), handT = wordAt("h_back", 6);

/** Generic paper goalie: plain blue sweater, no crest; big glove; pads. `hold` = puck visible in glove. */
const Goalie: React.FC<{ glove?: number; tuck?: number }> = ({ glove = 0, tuck = 0 }) => (
  <div style={{ position: "relative", width: 300, height: 440 }}>
    <div style={{ position: "absolute", left: 40, top: 150, width: 220, height: 180, background: "#1d4ed8", border: "7px solid #111", borderRadius: "40px 40px 12px 12px" }}><div style={{ position: "absolute", left: 0, right: 0, top: 70, height: 26, background: "#fde047" }} /></div>
    <div style={{ position: "absolute", left: 60, top: 320, width: 180, height: 50, background: "#1e3a8a", border: "6px solid #111" }} />
    <div style={{ position: "absolute", left: 50, top: 360, width: 85, height: 80, background: "#f8fafc", border: "7px solid #111", borderRadius: 12 }} /><div style={{ position: "absolute", left: 165, top: 360, width: 85, height: 80, background: "#f8fafc", border: "7px solid #111", borderRadius: 12 }} />
    <div style={{ position: "absolute", left: 90, top: 20, width: 120, height: 140, borderRadius: "46%", background: "#f8fafc", border: "7px solid #111" }}>{[0, 1, 2, 3].map((i) => <div key={i} style={{ position: "absolute", left: 18 + i * 22, top: 50, width: 6, height: 70, background: "#111" }} />)}</div>
    <div style={{ position: "absolute", left: 230 - glove * 40 - tuck * 60, top: 200 - glove * 60 + tuck * 120, width: 110, height: 100, background: "#fde047", border: "7px solid #111", borderRadius: "50% 50% 30% 30%" }} />
  </div>
);
const Ref: React.FC<{ whistle?: boolean }> = ({ whistle }) => (
  <div style={{ position: "relative", width: 220, height: 420 }}>
    <div style={{ position: "absolute", left: 50, top: 0, width: 110, height: 120, borderRadius: "48%", background: "#f1c9a5", border: "6px solid #111" }}><div style={{ position: "absolute", left: 26, top: 46, width: 12, height: 12, borderRadius: 6, background: "#111" }} /><div style={{ position: "absolute", left: 64, top: 46, width: 12, height: 12, borderRadius: 6, background: "#111" }} /><div style={{ position: "absolute", left: 40, top: 80, width: 34, height: 18, borderRadius: 8, background: whistle ? "#94a3b8" : "#111", border: "4px solid #111" }} /></div>
    <div style={{ position: "absolute", left: 20, top: 115, width: 170, height: 200, background: "repeating-linear-gradient(90deg,#fff 0 26px,#111 26px 52px)", border: "6px solid #111", borderRadius: "30px 30px 10px 10px" }} />
    <div style={{ position: "absolute", left: 30, top: 315, width: 150, height: 100, background: "#111" }} />
  </div>
);
/** Inside the pants: dark fabric folds, Pucky lit by a tiny glow. */
const PantsDark: React.FC<{ t: number; mood: "scared" | "sad" | "shock"; stink?: boolean }> = ({ t, mood, stink }) => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 46%, #1e3a8a 0 14%, #0b1430 34%, #020617 70%)", transform: `translate(${Math.sin(t * 37) * 6}px, ${Math.cos(t * 29) * 5}px)` }}>
    {[...Array(9)].map((_, i) => <div key={i} style={{ position: "absolute", left: -200 + i * 170, top: -100, width: 70, height: 2200, background: "linear-gradient(90deg,#0000,#ffffff10,#0000)", transform: `rotate(${12 + Math.sin(i) * 8}deg)` }} />)}
    <div style={{ position: "absolute", left: 280, top: 520 }}><Mascot who="pucky" size={520} mood={mood} noSticker seed="kidp" open={talk("pucky", t)} talking={talk("pucky", t) > 0} /></div>
    {stink && [0, 1, 2].map((i) => <svg key={i} width={80} height={220} style={{ position: "absolute", left: 300 + i * 190, top: 380 - ((t * 120 + i * 60) % 160) }} viewBox="0 0 80 220"><path d="M40 210 C0 170 80 130 40 90 C0 50 80 30 40 0" stroke="#84cc16" strokeWidth={10} fill="none" opacity={0.8} /></svg>)}
    <div style={{ position: "absolute", left: 120, top: 380, fontFamily: FONT, fontWeight: 900, fontSize: 56, color: "#93c5fd", opacity: 0.55, transform: "rotate(-6deg)" }}>*muffled*</div>
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 46%, transparent 30%, #000 75%)" }} />
  </AbsoluteFill>
);
const Tub: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "relative", width: 520, height: 300 }}>
    {[...Array(9)].map((_, i) => <div key={i} style={{ position: "absolute", left: 30 + i * 52 + Math.sin(t * 3 + i) * 8, top: 20 - Math.abs(Math.sin(t * 2 + i)) * 30, width: 80, height: 80, borderRadius: 40, background: "#fff", border: "4px solid #93c5fd" }} />)}
    <div style={{ position: "absolute", left: 0, top: 70, width: 520, height: 200, background: "#f8fafc", border: "8px solid #111", borderRadius: "20px 20px 120px 120px" }} />
    <div style={{ position: "absolute", left: 400, top: 10, fontSize: 70, transform: `rotate(${Math.sin(t * 4) * 10}deg)` }}>🦆</div>
  </div>
);

const SHOTS: Shot2[] = [
  { from: 0, Comp: ({ t }) => <PantsDark t={t} mood={t > 1.2 ? "shock" : "scared"} /> },
  { from: cut(S.where), whip: 1, Comp: ({ t }) => { const cam = camAt(t, cut(S.where), cut(S.date), dframe(0, -280, -800, 1000, 830, { ry: -6 }), dframe(0, -280, -800, 820, 820, { ry: -2 }));
    return <><Diorama cam={cam} t={t} cheer={0.2} jumbo={<Jumbo text="MISSING: PUCKY" />}><Cut x={280} z={-1050} y={-220} cam={cam} size={420} shadow={false} toon><LED w={420} title="MISSING" value="1 PUCK" color="#f87171" flick={t} /></Cut><G who="zam" t={t} cam={cam} x={-60} z={-800} size={430} mood="scared" lookAt={Math.sin(t * 4) * 12} /><Cut x={-620} z={-1350} y={-180} cam={cam} size={90} shadow={false} toon><Octo t={t} s={90} /></Cut></Diorama><Spot x={480} on={1} /><FG t={t} kind="pucks" /></>; } },
  { from: cut(S.date), Comp: ({ t }) => { const cam = camAt(t, cut(S.date), cut(S.first), dframe(0, -320, -800, 1150, 850), dframe(40, -320, -800, 1000, 840)); const v = Math.round(interpolate(t, [wordAt("h_date", 3), goalT + 0.2], [880, 900], clamp));
    return <><Diorama cam={cam} t={t} cheer={t > goalT ? 1 : 0.4} pulse={t > goalT ? 1 : 0} jumbo={<Jumbo text="GOAL!" />}><G who="helmy" t={t} cam={cam} x={-330} z={-760} size={330} mood={t > goalT ? "wow" : "talk"} lookAt={8} /><Cut x={150} z={-860} y={-80} cam={cam} size={580} shadow={false} toon><LED w={580} title="CAREER GOALS" value={`${v}`} sub={t > goalT ? "NOV 5, 2025" : "OVECHKIN"} color={t > goalT ? "#fde047" : "#22e3ff"} flick={t} /></Cut></Diorama><Spot x={300} on={1} /><Confetti t={t} at={goalT} /><FG t={t} kind="bottle" /></>; } },
  { from: cut(S.first), whip: -1, Comp: ({ t }) => { const cam = camAt(t, cut(S.first), cut(S.famous), dframe(0, -420, -900, 1500, 880, { rx: -6 }), dframe(0, -400, -900, 1250, 870, { rx: -5 }));
    return <><Diorama cam={cam} t={t} cheer={1} pulse={0.6} jumbo={<Jumbo text="1ST EVER" small="900 GOALS" />}><Cut x={0} z={-1100} y={-200} cam={cam} size={640} shadow={false} toon><LED w={640} title="NHL HISTORY" value="1ST · 900" sub="no one had ever done it" color="#fde047" flick={t} /></Cut><G who="helmy" t={t} cam={cam} x={-400} z={-800} size={300} mood="proud" /><G who="pucky" t={t} cam={cam} x={380} z={-860} size={300} mood="starry" /><Cut x={700} z={-1500} y={-220} cam={cam} size={80} shadow={false} toon><Octo t={t} s={80} /></Cut></Diorama><Confetti t={t} at={cut(S.first)} n={30} /></>; } },
  { from: cut(S.famous), Comp: ({ t }) => { const cam = camAt(t, cut(S.famous), cut(S.pants), dframe(0, -270, -800, 700, 790), dframe(0, -270, -800, 540, 775)); const flash = (Math.floor(t * 7) % 3 === 0) && t > wordAt("p_famous", 5);
    return <><Diorama cam={cam} t={t} cheer={1} jumbo={<Jumbo text="FAMOUS PUCK" />}><G who="pucky" t={t} cam={cam} x={0} z={-800} size={440} mood={t > wordAt("p_famous", 5) ? "starry" : "proud"} /></Diorama><Spot x={540} on={1} color="#fde68a" />{flash && <AbsoluteFill style={{ background: "#fff", opacity: 0.35 }} />}</>; } },
  { from: cut(S.pants), whip: 1, Comp: ({ t }) => { const cam = dframe(0, -300, -850, 1150, 845, { ry: 8 }); const g = interpolate(t, [scoopT, scoopT + 0.4], [0, 1], back); const tk = interpolate(t, [tuckT, tuckT + 0.4], [0, 1], clamp);
    return <><Diorama cam={cam} t={t} cheer={0.5} jumbo={<Jumbo text="WAIT…" small="WHERE'S THE PUCK?" />}><Cut x={170} z={-950} y={0} cam={cam} size={360} toon><Goalie glove={g} tuck={tk} /></Cut>
      {tk < 1 && <Cut x={420 - g * 170} z={-900} y={-60 - g * 120 + tk * 140} cam={cam} size={110 * (1 - tk * 0.7)} shadow={false} toon><Mascot who="pucky" size={110} mood={g > 0.5 ? "scared" : "talk"} noSticker seed="kp2" /></Cut>}
      <G who="helmy" t={t} cam={cam} x={-380} z={-760} size={300} mood={tk > 0.5 ? "shock" : "talk"} lookAt={10} /></Diorama><Pop text="SNATCH!" x={480} y={520} size={110} t={t} at={scoopT} /><Pop text="…TUCK." x={420} y={620} size={110} rot={6} t={t} at={tuckT + 0.2} /><FG t={t} kind="pucks" side={-1} /></>; } },
  { from: cut(S.stops), Comp: ({ t }) => { const cam = camAt(t, cut(S.stops), cut(S.dark), dframe(0, -280, -820, 640, 780), dframe(0, -280, -820, 520, 770));
    return <><Diorama cam={cam} t={t} cheer={0.3} jumbo={<Jumbo text="SAVE OF THE YEAR" />}><G who="biscuit" t={t} cam={cam} x={0} z={-820} size={440} mood={t > wordAt("b_stops", 3) ? "smug" : "tired"} /></Diorama><Spot x={540} on={1} /></>; } },
  { from: cut(S.dark), whip: -1, Comp: ({ t }) => <><PantsDark t={t} mood="sad" stink /><Sweat t={t} x={540} y={600} on /></> },
  { from: cut(S.back), whip: 1, Comp: ({ t }) => { const cam = dframe(0, -300, -850, 1200, 845, { ry: -6 }); const h = interpolate(t, [handT, handT + 0.4], [0, 1], back);
    const fl = interpolate(t, [handT, handT + 0.7], [0, 1], clamp);
    return <SplitDepth over={fl > 0 && fl < 1 ? <div style={{ position: "absolute", left: 380 + fl * 120, top: 760 - Math.sin(fl * Math.PI) * 520 - fl * 100, transform: `rotate(${fl * 540}deg)` }}><Mascot who="pucky" size={240} mood="dizzy" noSticker seed="kp5" /></div> : null}><Diorama cam={cam} t={t} cheer={h > 0.5 ? 1 : 0.3} jumbo={<Jumbo text={h > 0.5 ? "RETURNED" : "WHISTLE!"} />}><Cut x={-330} z={-860} y={0} cam={cam} size={320} toon><Ref whistle={t < handT} /></Cut><Cut x={260} z={-950} y={0} cam={cam} size={330} toon><Goalie glove={h} /></Cut>
      {fl >= 1 && <Cut x={60} z={-860} y={-200} cam={cam} size={150} shadow={false} toon><Mascot who="pucky" size={150} mood="dizzy" noSticker seed="kp3" /></Cut>}</Diorama><Pop text="TWEEET!" x={110} y={560} size={110} t={t} at={S.back.a + 0.2} /><Pop text="POP!" x={560} y={560} size={120} rot={8} t={t} at={handT} /></SplitDepth>; } },
  { from: cut(S.zp), Comp: ({ t }) => { const cam = camAt(t, cut(S.zp), cut(S.assist), dframe(0, -260, -800, 560, 770), dframe(0, -260, -800, 440, 755));
    return <><Diorama cam={cam} t={t} cheer={0} jumbo={<Jumbo text="FROM HIS PANTS" />}><G who="zam" t={t} cam={cam} x={0} z={-800} size={440} mood="shock" tilt={-5} /></Diorama><Spot x={540} on={1} /></>; } },
  { from: cut(S.assist), whip: -1, Comp: ({ t }) => { const cam = camAt(t, cut(S.assist), cut(S.same), dframe(0, -320, -800, 1100, 845), dframe(0, -320, -800, 980, 840));
    return <><Diorama cam={cam} t={t} cheer={0.4} jumbo={<Jumbo text="ASSIST?" small="(HE JOKED)" />}><G who="helmy" t={t} cam={cam} x={-330} z={-760} size={330} mood="laugh" /><Cut x={150} z={-880} y={-60} cam={cam} size={540} shadow={false} toon><LED w={540} title="GOALIE ASSISTS" value="1 (?)" sub="his joke, not the stats" color="#a78bfa" flick={t} /></Cut></Diorama><FG t={t} kind="bottle" side={-1} /></>; } },
  { from: cut(S.same), Comp: ({ t }) => { const cam = camAt(t, cut(S.same), cut(S.hall), dframe(80, -300, -820, 900, 820), dframe(80, -300, -820, 760, 805));
    return <><Diorama cam={cam} t={t} cheer={1} jumbo={<Jumbo text="BISCUIT: 4,021" small="ASSISTS (TO SHOOTERS)" />}><G who="biscuit" t={t} cam={cam} x={-120} z={-820} size={420} mood="proud" /><Cut x={240} z={-940} y={-80} cam={cam} size={420} shadow={false} toon><LED w={420} title="GOALS LET IN" value="4,021" color="#f87171" flick={t} /></Cut></Diorama><Spot x={420} on={1} /></>; } },
  { from: cut(S.hall), whip: 1, Comp: ({ t }) => { const cam = camAt(t, cut(S.hall), cut(S.bath), dframe(0, -300, -850, 1050, 840, { rx: -3 }), dframe(0, -300, -850, 880, 830, { rx: -3 }));
    return <><Diorama cam={cam} t={t} cheer={1} pulse={0.4} jumbo={<Jumbo text="HALL OF FAME?" />}><Cut x={160} z={-1050} y={0} cam={cam} size={360} shadow={false} toon><div style={{ width: 360, height: 420, background: "linear-gradient(180deg,#fde047,#ca8a04)", border: "10px solid #111", borderRadius: "180px 180px 0 0", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 52, textAlign: "center", lineHeight: 1, boxShadow: "0 0 80px #facc15" }}>HALL<br />OF<br />FAME</div></Cut><G who="pucky" t={t} cam={cam} x={-200} z={-800} size={380} mood="determined" /></Diorama><Spot x={640} on={1} color="#fde68a" /></>; } },
  { from: cut(S.bath), Comp: ({ t }) => { const cam = camAt(t, cut(S.bath), cut(S.bath) + 2.5, dframe(0, -300, -820, 1000, 835), dframe(0, -300, -820, 860, 825));
    return <SplitDepth over={t > wordAt("b_bath", 2) ? <div style={{ position: "absolute", left: 640, top: 360 - interpolate(t, [wordAt("b_bath", 2), wordAt("b_bath", 2) + 0.5], [0, 120], back), fontSize: 140 }}>🫧</div> : null}><Diorama cam={cam} t={t} cheer={0.8} jumbo={<Jumbo text="SCRUB TIME" />}><G who="biscuit" t={t} cam={cam} x={-300} z={-800} size={380} mood="smug" /><Cut x={230} z={-860} y={0} cam={cam} size={380} shadow={false} toon><Tub t={t} /></Cut><Cut x={210} z={-840} y={-140} cam={cam} size={170} shadow={false} toon><Mascot who="pucky" size={170} mood="grumpy" noSticker seed="kp4" /></Cut><Cut x={330} z={-830} y={-130} cam={cam} size={80} shadow={false} toon><Octo t={t} s={80} /></Cut></Diorama><Pop text="SCRUB!" x={480} y={500} size={110} t={t} at={wordAt("b_bath", 2)} /></SplitDepth>; } },
];

export const KidEp = makeArena2({
  WORDS, vo: "ep/kid.mp3", shots: SHOTS, tag: "PUCKY GETS KIDNAPPED",
  punches: [wordAt("b_stops", 4), wordAt("z_pants", 2), wordAt("b_same", 4), wordAt("b_bath", 2)],
  sources: [[S.date.a, S.first.b + 0.3, "Nov 5, 2025 · Ovechkin's 900th goal · NHL.com / NBC"], [S.pants.a, S.back.b + 0.3, "true story · ESPN / TSN"], [S.assist.a, S.assist.b + 0.3, "\"basically had an assist\" · Washington Times"]],
  sfx: [[goalT, "sfx/horn.wav", 0.2], [scoopT, "brand/boing.wav", 0.3], [handT, "brand/ding.wav", 0.3], [wordAt("b_bath", 2), "brand/rimshot.wav", 0.35]],
});
export const PuckyKidnapped25D = KidEp.Comp;
export const KID_FRAMES = KidEp.frames;
