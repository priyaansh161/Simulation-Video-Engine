// Proof that the explainer kit works inside the 3D engine (owner, 2026-12-17: both repos need every skill).
// A lit 3D scene from React Three Fiber with explainer-kit pieces on top, timed by the explainer voice timeline.
// Kit source: src/explainer/ (generated copy; master in ../../Mostly-Unpacked-Explainer-Engine, synced by its
// scripts/sync_to_engine.py). Render: npx remotion still src/index.ts ExplainerKitCheck out/kitcheck.png --frame=75
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { PerspectiveCamera } from "@react-three/drei";
import { makeVoiceTimeline, GlyphNumber, SourceChip, NumberCounter, DriftLight } from "../explainer/math";

// Two fake narration lines in the explainer voice.json shape: [word, start, end] relative to the line.
const voice = [
  { id: "L001", section: "1", mood: "calm", text: "Sixteen models were tested.", dur: 1.6,
    words: [["Sixteen", 0, 0.4], ["models", 0.4, 0.8], ["were", 0.8, 1.0], ["tested.", 1.0, 1.6]] as [string, number, number][] },
  { id: "L002", section: "1", mood: "dry", text: "Most of them lied.", dur: 1.4,
    words: [["Most", 0, 0.3], ["of", 0.3, 0.45], ["them", 0.45, 0.7], ["lied.", 0.7, 1.4]] as [string, number, number][] },
];
const vt = makeVoiceTimeline(voice, { start: 0.3 });
export const KIT_CHECK_SECONDS = 5;

const Cubes: React.FC<{ t: number }> = ({ t }) => {
  const red = vt.cue("L002", "lied");
  return (
    <>
      {Array.from({ length: 16 }, (_, i) => {
        const x = (i % 4) - 1.5, z = Math.floor(i / 4) - 1.5;
        const on = t > vt.cue("L001", "Sixteen") + i * 0.04;
        const isRed = t > red + i * 0.05 && i % 5 !== 0;
        const c = isRed ? "#ff4a4a" : "#7fe9ff";
        return (
          <mesh key={i} position={[x * 1.4, on ? 0.5 : -2, z * 1.4]}>
            <boxGeometry args={[0.8, 0.8, 0.8]} />
            <meshStandardMaterial color={c} emissive={c} emissiveIntensity={on ? 1.4 : 0} />
          </mesh>
        );
      })}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#0b0f16" />
      </mesh>
    </>
  );
};

export const ExplainerKitCheck: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const push = 9 - t * 0.5; // the camera keeps moving (CRAFT C2)
  return (
    <AbsoluteFill style={{ background: "#05070b" }}>
      <ThreeCanvas width={1920} height={1080}>
        <PerspectiveCamera makeDefault position={[0, 5, push]} fov={40} onUpdate={(c) => c.lookAt(0, 0, 0)} />
        <ambientLight intensity={0.15} />
        <pointLight position={[0, 6, 2]} intensity={60} color="#bfe8ff" />
        <Cubes t={t} />
      </ThreeCanvas>
      <DriftLight opacity={0.35} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <GlyphNumber x={960} y={190} value="16" t0={vt.cue("L001", "Sixteen")} size={120} />
        <NumberCounter x={1500} y={900} from={0} to={55} decimals={0} suffix="%" t0={vt.cue("L002", "Most")} t1={vt.cue("L002", "lied", 1, "end")} size={72} anchor="middle" />
        <SourceChip x={160} y={1000} t0={vt.cue("L001", "tested")} text="KIT CHECK · NOT REAL DATA" />
      </svg>
    </AbsoluteFill>
  );
};
