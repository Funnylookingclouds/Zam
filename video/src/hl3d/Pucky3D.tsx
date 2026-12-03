/** Pucky in real 3D (Three.js via @remotion/three) – look test. Black rubber puck with knurled edge, red headband with
 *  flapping tails, big googly eyes, brows and a gap-tooth grin on the side. Scene: glossy ice, boards, spotlights, ice spray. */
import React, { useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { FONT } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };

export type Face = { blink?: number; brow?: number; mouth?: number; smile?: number; look?: number; wink?: number };

/** The character. Front of the face = +Z. Units: puck radius 1. */
export const PuckyMesh: React.FC<{ t: number; face?: Face; squash?: number; tilt?: number; tint?: number; frozen?: number; stick?: boolean }> = ({ t, face = {}, squash = 0, tilt = 0, tint = 0, frozen = 0, stick = true }) => {
  const { blink = 0, brow = 0, mouth = 0.3, smile = 1, look = 0, wink = 0 } = face;
  const knurl = useMemo(() => { // vertical grooves on the edge
    const c = document.createElement("canvas"); c.width = 512; c.height = 64; const g = c.getContext("2d")!;
    g.fillStyle = "#151515"; g.fillRect(0, 0, 512, 64); g.fillStyle = "#050505"; for (let i = 0; i < 128; i++) g.fillRect(i * 4, 0, 2, 64);
    const tx = new THREE.CanvasTexture(c); tx.wrapS = THREE.RepeatWrapping; tx.repeat.set(3, 1); return tx;
  }, []);
  const tail = (sd: number) => [...Array(6)].map((_, i) => ({ x: -0.25 * sd - i * 0.16 * sd, y: 0.32 + Math.sin(t * 9 + i * 0.8) * 0.05 * i, z: -0.85 - i * 0.12 }));
  const eyeY = 0.02, eyeZ = 1.0;
  return (
    <group rotation={[0, 0, tilt]} scale={[1 + squash * 0.25, 1 - squash * 0.35, 1 + squash * 0.25]}>
      {/* body */}
      <mesh castShadow receiveShadow><cylinderGeometry args={[1, 1, 0.62, 96, 1]} /><meshStandardMaterial map={knurl} roughness={0.55} metalness={0.05} color="#ffffff" emissive="#ec4899" emissiveIntensity={tint * 0.9} /></mesh>
      {[0.31, -0.31].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[0.97, 0.035, 12, 96]} /><meshStandardMaterial color="#111" roughness={0.4} /></mesh>)}
      <mesh position={[0, 0.312, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.97, 96]} /><meshStandardMaterial color="#1c1c1c" roughness={0.35} metalness={0.1} emissive="#ec4899" emissiveIntensity={tint * 0.9} /></mesh>
      {frozen > 0 && <mesh scale={[0.2 + frozen * 1.1, 0.2 + frozen * 0.85, 0.2 + frozen * 1.1]}><boxGeometry args={[2.4, 1.6, 2.4]} /><meshStandardMaterial color="#bae6fd" transparent opacity={0.5} roughness={0.05} metalness={0.2} emissive="#7dd3fc" emissiveIntensity={0.25} /></mesh>}
      {/* headband around the top edge + knot tails at the back */}
      <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[1.035, 1.035, 0.2, 96, 1, true]} /><meshStandardMaterial color="#d94b3b" roughness={0.6} side={THREE.DoubleSide} /></mesh>
      {[1, -1].map((sd) => tail(sd).map((p, i) => <mesh key={`${sd}${i}`} position={[p.x, p.y, p.z]} rotation={[0.3, sd * 0.5, Math.sin(t * 9 + i) * 0.3]}><boxGeometry args={[0.2, 0.14, 0.04]} /><meshStandardMaterial color="#c73d2e" roughness={0.6} /></mesh>))}
      <mesh position={[0, 0.22, -1.04]}><sphereGeometry args={[0.1, 16, 16]} /><meshStandardMaterial color="#b83426" /></mesh>
      {/* eyes */}
      {[-1, 1].map((sd) => { const closed = sd > 0 ? Math.max(blink, wink) : blink; return (
        <group key={sd} position={[sd * 0.32, eyeY, eyeZ - 0.04]}>
          <mesh scale={[1, Math.max(0.08, 1 - closed), 0.55]}><sphereGeometry args={[0.24, 32, 32]} /><meshStandardMaterial color="#fafafa" roughness={0.2} /></mesh>
          {closed < 0.8 && <mesh position={[look * 0.09, -0.02, 0.12]} scale={[1, 1 - closed, 0.5]}><sphereGeometry args={[0.11, 24, 24]} /><meshStandardMaterial color="#0a0a0a" roughness={0.1} /></mesh>}
          {closed < 0.8 && <mesh position={[look * 0.09 + 0.04, 0.03, 0.18]}><sphereGeometry args={[0.03, 12, 12]} /><meshBasicMaterial color="#ffffff" /></mesh>}
          <mesh position={[0, 0.3 + brow * 0.08, 0.05]} rotation={[0, 0, sd * (-0.25 + brow * 0.35)]}><boxGeometry args={[0.36, 0.07, 0.06]} /><meshStandardMaterial color="#f5f5f5" /></mesh>
        </group>); })}
      {/* arms (black rubber tubes) + white mitts; right hand holds a mini stick */}
      {[-1, 1].map((sd) => <group key={`arm${sd}`} position={[sd * 1.0, -0.02, 0.15]} rotation={[0, 0, sd * (0.9 + Math.sin(t * 6 + sd) * 0.12)]}>
        <mesh position={[0, -0.32, 0]}><cylinderGeometry args={[0.05, 0.05, 0.64, 12]} /><meshStandardMaterial color="#111" roughness={0.5} /></mesh>
        <mesh position={[0, -0.68, 0]}><sphereGeometry args={[0.12, 16, 16]} /><meshStandardMaterial color="#f8fafc" roughness={0.4} /></mesh>
        {sd > 0 && stick && <group position={[0, -0.7, 0.05]} rotation={[0.2, 0, -0.9]}><mesh position={[0, -0.55, 0]}><boxGeometry args={[0.06, 1.1, 0.06]} /><meshStandardMaterial color="#f5f5f4" roughness={0.6} /></mesh><mesh position={[0.14, -1.12, 0]}><boxGeometry args={[0.34, 0.1, 0.06]} /><meshStandardMaterial color="#111" /></mesh></group>}
      </group>)}
      {/* mouth: dark grin with a pink tongue and two front teeth with a gap */}
      <group position={[0, -0.19, eyeZ - 0.01]}>
        <mesh scale={[0.3 + smile * 0.05, 0.05 + mouth * 0.13, 0.09]}><sphereGeometry args={[1, 32, 16]} /><meshStandardMaterial color="#5b1010" roughness={0.7} /></mesh>
        {mouth > 0.25 && <mesh position={[0, -0.05 * mouth, 0.05]} scale={[0.15, 0.05 * mouth, 0.05]}><sphereGeometry args={[1, 16, 8]} /><meshStandardMaterial color="#f472b6" /></mesh>}
        {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.06, 0.02 + mouth * 0.06, 0.085]}><boxGeometry args={[0.085, 0.09, 0.02]} /><meshStandardMaterial color="#ffffff" /></mesh>)}
      </group>
    </group>
  );
};

/** Ice-spray particles (hockey stop). */
const Spray: React.FC<{ t: number; at: number; x: number }> = ({ t, at, x }) => {
  const e = t - at; if (e < 0 || e > 1.2) return null;
  return <>{[...Array(60)].map((_, i) => { const a = -0.4 + random(`a${i}`) * 1.6; const v = 2 + random(`v${i}`) * 3; const px = x + Math.cos(a) * v * e * (i % 2 ? 1 : -0.4); const py = -0.3 + Math.sin(Math.PI * Math.min(1, e / 0.9)) * (0.4 + random(`h${i}`) * 1.2); const pz = 0.4 + Math.sin(a) * v * e * 0.6;
    return <mesh key={i} position={[px, py, pz]}><sphereGeometry args={[0.04 + random(`s${i}`) * 0.05, 6, 6]} /><meshStandardMaterial color="#e0f2fe" emissive="#7dd3fc" emissiveIntensity={0.4} transparent opacity={1 - e / 1.2} /></mesh>; })}</>;
};

export const Pucky3DTest: React.FC = () => {
  const f = useCurrentFrame(); const { fps, width, height } = useVideoConfig(); const t = f / fps;
  const x = interpolate(t, [0, 1.1], [-9, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const stop = 1.0;
  const turn = interpolate(t, [0, 1.0, 1.4], [-Math.PI / 2, -Math.PI / 2.2, 0], ease);
  const squash = t > stop && t < stop + 0.5 ? Math.sin(((t - stop) / 0.5) * Math.PI) * (1 - (t - stop) / 0.5) : 0;
  const hop = t > 2.6 && t < 3.2 ? Math.sin(((t - 2.6) / 0.6) * Math.PI) * 0.9 : 0;
  const land = t > 3.2 && t < 3.5 ? Math.sin(((t - 3.2) / 0.3) * Math.PI) * 0.8 : 0;
  const face: Face = { blink: t > 1.9 && t < 2.0 ? 1 : 0, brow: t > 2.0 && t < 2.6 ? 1 : 0, mouth: t > 3.3 ? 0.9 : 0.35, look: t < 1.6 ? -1 : 0, wink: t > 4.3 && t < 4.9 ? 1 : 0 };
  const camA = interpolate(t, [0, 6], [0.45, -0.3]); const camR = interpolate(t, [0, 6], [8.2, 6.4]);
  return (
    <AbsoluteFill style={{ background: "#0b0716" }}>
      <ThreeCanvas width={width} height={height} shadows camera={{ fov: 38, position: [Math.sin(camA) * camR, 1.9, Math.cos(camA) * camR] }} onCreated={({ camera }) => camera.lookAt(0, 0.6, 0)}>
        <color attach="background" args={["#120a24"]} />
        <fog attach="fog" args={["#120a24", 8, 22]} />
        <ambientLight intensity={0.35} />
        <spotLight position={[2, 7, 4]} angle={0.45} penumbra={0.6} intensity={180} castShadow color="#fff3d6" />
        <pointLight position={[-4, 2, -2]} intensity={40} color="#ff2bd6" />
        <pointLight position={[4, 1.5, -1]} intensity={35} color="#22e3ff" />
        {/* ice */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.31, 0]} receiveShadow><planeGeometry args={[40, 40]} /><meshStandardMaterial color="#cfe9f7" roughness={0.12} metalness={0.15} /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.305, -1.8]}><planeGeometry args={[40, 0.25]} /><meshStandardMaterial color="#e11d48" roughness={0.3} /></mesh>
        {/* boards */}
        <mesh position={[0, 0.4, -6]}><boxGeometry args={[30, 1.4, 0.2]} /><meshStandardMaterial color="#ffffff" roughness={0.5} /></mesh>
        <mesh position={[0, 1.05, -5.88]}><boxGeometry args={[30, 0.12, 0.05]} /><meshStandardMaterial color="#facc15" emissive="#facc15" emissiveIntensity={0.6} /></mesh>
        <group position={[x, 0.31 + hop - land * 0.1, 0]} rotation={[0, turn, 0]}><PuckyMesh t={t} face={face} squash={squash + land * 0.6 - hop * 0.15} tilt={t < stop ? -0.25 : 0} /></group>
        <Spray t={t} at={stop - 0.05} x={0.8} />
      </ThreeCanvas>
      <div style={{ position: "absolute", left: 52, top: 132, fontFamily: FONT, fontWeight: 900, fontStyle: "italic", fontSize: 40, color: "#ff2bd6", textShadow: "0 0 14px #ff2bd6" }}>ZAM · PUCKY 3D LOOK TEST</div>
    </AbsoluteFill>
  );
};

/** Screen-space 3D Pucky layer (transparent WebGL canvas over the 2.5D arena). px/py = screen position of Pucky's centre,
 *  size = approx. width in px. */
export type P3 = { px: number; py: number; size: number; rotY?: number; tilt?: number; face?: Face; squash?: number; tint?: number; frozen?: number; spray?: number; stick?: boolean; hop?: number };
export const Pucky3DLayer: React.FC<{ t: number } & P3> = ({ t, px, py, size, rotY = 0, tilt = 0, face, squash = 0, tint = 0, frozen = 0, spray, stick = true, hop = 0 }) => {
  const { width, height } = useVideoConfig();
  const U = 305; // px per world unit at z=0 (fov 35, camera z 10, 1920 px)
  const wx = (px - 540) / U, wy = -(py - hop - 960) / U, s = size / U / 2.1;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 4 }}>
      <div style={{ position: "absolute", left: px - size * 0.55, top: py + size * 0.22, width: size * 1.1, height: size * 0.22, borderRadius: "50%", background: "radial-gradient(#000a, #0000 70%)", opacity: Math.max(0.2, 1 - hop / 300) }} />
      <ThreeCanvas width={width} height={height} gl={{ alpha: true, antialias: true }} camera={{ fov: 35, position: [0, 0, 10] }}>
        <ambientLight intensity={0.5} />
        <spotLight position={[3, 8, 8]} angle={0.5} penumbra={0.6} intensity={260} color="#fff3d6" />
        <pointLight position={[-5, 2, 3]} intensity={60} color="#ff2bd6" />
        <pointLight position={[5, 1, 3]} intensity={55} color="#22e3ff" />
        <group position={[wx, wy, 0]} scale={[s, s, s]} rotation={[0.28, rotY, 0]}>
          <PuckyMesh t={t} face={face} squash={squash} tilt={tilt} tint={tint} frozen={frozen} stick={stick} />
          {spray !== undefined && <Spray t={t} at={spray} x={0.8} />}
        </group>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
