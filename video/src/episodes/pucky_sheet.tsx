// Character sheet: Pucky in every mood (+ giant talking mouth), Night Arena look with the contrast pass.
import React from "react";
import { AbsoluteFill } from "remotion";
import { HeadP, INK, KID_FONT, LitDefs, Mood, PuckyHead, useKidFont } from "../heads/Heads";

const CELLS: { mood: Mood; label: string; talk?: number; big?: number }[] = [
  { mood: "happy", label: "HAPPY" }, { mood: "laugh", label: "LAUGH" }, { mood: "shock", label: "SHOCK" },
  { mood: "smug", label: "SMUG" }, { mood: "angry", label: "ANGRY" }, { mood: "sad", label: "SAD" },
  { mood: "dizzy", label: "DIZZY" }, { mood: "love", label: "LOVE" }, { mood: "star", label: "STAR" },
  { mood: "bored", label: "BORED" }, { mood: "wink", label: "WINK" }, { mood: "happy", label: "GIANT MOUTH", talk: 0.9, big: 1.9 },
];
const ACC = ["#ff4fd8", "#2fe6ff", "#ffd23f", "#ff6a3d"];

export const PuckySheet: React.FC = () => {
  useKidFont();
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 30%, #2a1f55, #070617 70%)" }}>
      <div style={{ position: "absolute", top: 60, width: 1080, textAlign: "center", fontFamily: KID_FONT, fontWeight: 700 }}>
        <div style={{ fontSize: 130, color: "#ffd23f", WebkitTextStroke: "14px #05020f", paintOrder: "stroke fill", textShadow: "0 0 34px #ff4fd8" }}>PUCKY</div>
        <div style={{ fontSize: 40, color: "#2fe6ff", letterSpacing: 6, marginTop: -6 }}>ALL THE FACES · ZAM HEADS</div>
      </div>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <defs><LitDefs id="litP" rim="#ff6a3d" k={0.8} /></defs>
        {CELLS.map((c, i) => {
          const col = i % 3, row = Math.floor(i / 3), x = 190 + col * 350, y = 470 + row * 375, a = ACC[i % 4];
          return <g key={i}>
            <rect x={x - 160} y={y - 160} width={320} height={345} rx={34} fill="#120c2a" stroke={a} strokeWidth={5} opacity={0.95} />
            <ellipse cx={x} cy={y + 20} rx={150} ry={135} fill={a} opacity={0.3} />
            <ellipse cx={x} cy={y + 122} rx={105} ry={14} fill="#000" opacity={0.6} />
            <g transform={`translate(${x - 18},${y}) scale(0.6)`} filter="url(#litP)"><PuckyHead t={1.2 + i * 0.37} mood={c.mood} talk={c.talk ?? 0} big={c.big ?? 1} {...({} as HeadP)} /></g>
            <text x={x} y={y + 168} textAnchor="middle" fontFamily={KID_FONT} fontWeight={700} fontSize={38} fill="#fff" stroke="#05020f" strokeWidth={8} paintOrder="stroke">{c.label}</text>
          </g>;
        })}
      </svg>
    </AbsoluteFill>
  );
};
