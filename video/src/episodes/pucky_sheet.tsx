// Character sheets: every ZAM Head in every mood (+ giant talking mouth), Night Arena look with the contrast pass.
import React from "react";
import { AbsoluteFill } from "remotion";
import { HEADS, HeadP, KID_FONT, LitDefs, Mood, useKidFont, Who } from "../heads/Heads";

export const CELLS: { mood: Mood; label: string; talk?: number; big?: number }[] = [
  { mood: "happy", label: "HAPPY" }, { mood: "laugh", label: "LAUGH" }, { mood: "shock", label: "SHOCK" },
  { mood: "smug", label: "SMUG" }, { mood: "angry", label: "ANGRY" }, { mood: "sad", label: "SAD" },
  { mood: "dizzy", label: "DIZZY" }, { mood: "love", label: "LOVE" }, { mood: "star", label: "STAR" },
  { mood: "bored", label: "BORED" }, { mood: "wink", label: "WINK" }, { mood: "happy", label: "GIANT MOUTH", talk: 0.9, big: 1.9 },
];
const ACC = ["#ff4fd8", "#2fe6ff", "#ffd23f", "#ff6a3d"];
export const INFO: Record<Who, { name: string; tag: string; rim: string; dx: number; dy: number; s: number }> = {
  pucky: { name: "PUCKY", tag: "COCKY HYPE KID", rim: "#ff6a3d", dx: -18, dy: 0, s: 0.6 },
  zam: { name: "ZAM", tag: "GOOFY ICE MACHINE", rim: "#2fe6ff", dx: 0, dy: 10, s: 0.6 },
  biscuit: { name: "BISCUIT", tag: "SARCASTIC WALRUS GOALIE", rim: "#ffc23d", dx: 0, dy: -8, s: 0.6 },
  helmy: { name: "HELMY", tag: "STATS NERD", rim: "#9dfff0", dx: 0, dy: 6, s: 0.6 },
  clubby: { name: "CLUBBY", tag: "GRUMPY OLD STICK", rim: "#ffb070", dx: -14, dy: 0, s: 0.6 },
  agenty: { name: "AGENTY", tag: "FAST-TALKING AGENT", rim: "#ffe58a", dx: 0, dy: 4, s: 0.58 },
};

export const CastSheet: React.FC<{ who: Who }> = ({ who }) => {
  useKidFont();
  const I = INFO[who];
  const H = HEADS[who] as React.FC<HeadP & { visor?: number; shades?: number }>;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 30%, #2a1f55, #070617 70%)" }}>
      <div style={{ position: "absolute", top: 60, width: 1080, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700 }}>
        <div style={{ fontSize: 130, color: "#ffd23f", WebkitTextStroke: "14px #05020f", paintOrder: "stroke fill", textShadow: "0 0 34px #ff4fd8" }}>{I.name}</div>
        <div style={{ fontSize: 40, color: "#2fe6ff", letterSpacing: 6, marginTop: -6 }}>{I.tag} · ALL THE FACES</div>
      </div>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <defs><LitDefs id="litS" rim={I.rim} k={0.8} /></defs>
        {CELLS.map((c, i) => {
          const col = i % 3, row = Math.floor(i / 3), x = 190 + col * 350, y = 470 + row * 375, a = ACC[i % 4];
          const last = i === CELLS.length - 1;
          return <g key={i}>
            <rect x={x - 160} y={y - 160} width={320} height={345} rx={34} fill="#120c2a" stroke={a} strokeWidth={5} opacity={0.95} />
            <ellipse cx={x} cy={y + 20} rx={150} ry={135} fill={a} opacity={0.3} />
            <ellipse cx={x} cy={y + 122} rx={105} ry={14} fill="#000" opacity={0.6} />
            <g transform={`translate(${x + I.dx},${y + I.dy}) scale(${I.s})`} filter="url(#litS)">
              <H t={1.2 + i * 0.37} mood={c.mood} talk={c.talk ?? 0} big={c.big ?? 1} visor={last ? 0 : 1.7} shades={last ? 0 : -2.35} />
            </g>
            <text x={x} y={y + 168} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={38} fill="#fff" stroke="#05020f" strokeWidth={8} paintOrder="stroke">{c.label}</text>
          </g>;
        })}
      </svg>
    </AbsoluteFill>
  );
};
export const PuckySheet: React.FC = () => <CastSheet who="pucky" />;
